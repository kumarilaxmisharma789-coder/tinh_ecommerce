import { NextFunction, Request, Response } from "express";
import { prisma } from "../config/prisma";
import { env } from "../config/env";
import { AppError } from "../utils/app-error";
import { verifyTelegramInitData } from "../utils/telegram";
import { verifySessionToken } from "../utils/session";

declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

export interface TelegramUserPayload {
  id: number;
  username?: string;
  first_name?: string;
  last_name?: string;
}

export async function upsertUserFromTelegramPayload(tgUser: TelegramUserPayload) {
  return prisma.user.upsert({
    where: { telegramId: String(tgUser.id) },
    update: {
      username: tgUser.username,
      firstName: tgUser.first_name,
      lastName: tgUser.last_name
    },
    create: {
      telegramId: String(tgUser.id),
      username: tgUser.username,
      firstName: tgUser.first_name,
      lastName: tgUser.last_name
    }
  });
}

async function fromDevFallback(req: Request): Promise<boolean> {
  const initData = req.headers["x-telegram-init-data"] as string | undefined;
  if (initData || env.NODE_ENV !== "development") return false;

  const user = await prisma.user.upsert({
    where: { telegramId: "dev_telegram_user" },
    update: {},
    create: { telegramId: "dev_telegram_user", username: "dev_user", firstName: "Dev" }
  });
  req.userId = user.id;
  return true;
}

export async function requireUserAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    if (await fromDevFallback(req)) return next();

    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith("Bearer ")) {
      const token = authHeader.slice("Bearer ".length);
      const payload = verifySessionToken(token);
      req.userId = payload.sub;
      return next();
    }

    const initData = req.headers["x-telegram-init-data"] as string | undefined;
    if (!initData || !verifyTelegramInitData(initData, env.TELEGRAM_BOT_TOKEN)) {
      throw new AppError(401, "UNAUTHORIZED", "Invalid auth data");
    }

    const userParam = new URLSearchParams(initData).get("user");
    if (!userParam) throw new AppError(401, "UNAUTHORIZED", "Missing Telegram user payload");

    const tgUser = JSON.parse(userParam) as TelegramUserPayload;
    const user = await upsertUserFromTelegramPayload(tgUser);
    req.userId = user.id;
    next();
  } catch (error) {
    next(error);
  }
}
