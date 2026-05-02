import { NextFunction, Request, Response } from "express";
import { env } from "../config/env";
import { AppError } from "../utils/app-error";

export function requireAdminKey(req: Request, _res: Response, next: NextFunction) {
  const apiKey = req.headers["x-admin-key"];
  if (apiKey !== env.ADMIN_API_KEY) {
    return next(new AppError(403, "FORBIDDEN", "Admin API key invalid"));
  }
  next();
}
