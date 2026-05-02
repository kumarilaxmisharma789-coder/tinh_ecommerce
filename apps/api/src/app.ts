import express from "express";
import cors from "cors";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import { env } from "./config/env";
import { requireUserAuth } from "./middleware/auth";
import { requireAdminKey } from "./middleware/admin";
import { errorHandler } from "./middleware/error-handler";
import { authRouter } from "./routes/auth";
import { catalogRouter } from "./routes/catalog";
import { cartRouter } from "./routes/cart";
import { couponRouter } from "./routes/coupon";
import { checkoutRouter } from "./routes/checkout";
import { ordersRouter } from "./routes/orders";
import { adminRouter } from "./routes/admin";

export const app = express();

app.use(cors({ origin: env.WEB_ORIGIN }));
app.use(express.json());
app.use(morgan("combined"));

app.get("/health", (_req, res) => res.json({ ok: true }));
app.use("/api/auth", authRouter);
app.use("/api", catalogRouter);

const userLimiter = rateLimit({ windowMs: 60_000, max: 120 });
app.use("/api/cart", userLimiter, requireUserAuth, cartRouter);
app.use("/api/coupon", userLimiter, requireUserAuth, couponRouter);
app.use("/api/checkout", userLimiter, requireUserAuth, checkoutRouter);
app.use("/api/orders", requireUserAuth, ordersRouter);
app.use("/api/admin", requireAdminKey, adminRouter);

app.use(errorHandler);
