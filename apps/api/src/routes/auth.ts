import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma";
import { env } from "../config/env";
import { AppError } from "../utils/app-error";
import { verifyTelegramInitData } from "../utils/telegram";
import { issueSessionToken } from "../utils/session";
import { TelegramUserPayload, upsertUserFromTelegramPayload } from "../middleware/auth";

export const authRouter = Router();

const authSchema = z.object({
  initData: z.string().optional()
});

authRouter.post("/telegram", async (req, res, next) => {
  try {
    const { initData } = authSchema.parse(req.body);

    if (!initData && env.NODE_ENV === "development") {
      const user = await prisma.user.upsert({
        where: { telegramId: "dev_telegram_user" },
        update: {},
        create: { telegramId: "dev_telegram_user", username: "dev_user", firstName: "Dev" }
      });

      const token = issueSessionToken({ sub: user.id, telegramId: user.telegramId });
      return res.json({ data: { token, user } });
    }

    if (!initData || !verifyTelegramInitData(initData, env.TELEGRAM_BOT_TOKEN)) {
      throw new AppError(401, "UNAUTHORIZED", "Invalid Telegram initData");
    }

    const userParam = new URLSearchParams(initData).get("user");
    if (!userParam) throw new AppError(401, "UNAUTHORIZED", "Missing Telegram user payload");

    const tgUser = JSON.parse(userParam) as TelegramUserPayload;
    const user = await upsertUserFromTelegramPayload(tgUser);
    const token = issueSessionToken({ sub: user.id, telegramId: user.telegramId });

    res.json({ data: { token, user } });
  } catch (e) {
    next(e);
  }
});
