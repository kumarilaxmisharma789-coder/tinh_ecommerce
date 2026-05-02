import jwt from "jsonwebtoken";
import { env } from "../config/env";

export interface SessionPayload {
  sub: string;
  telegramId: string;
}

export function issueSessionToken(payload: SessionPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: "7d" });
}

export function verifySessionToken(token: string): SessionPayload {
  return jwt.verify(token, env.JWT_SECRET) as SessionPayload;
}
