import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(4000),
  DATABASE_URL: z.string().min(1),
  TELEGRAM_BOT_TOKEN: z.string().min(1),
  ADMIN_API_KEY: z.string().min(1),
  JWT_SECRET: z.string().min(12).default("replace_this_with_long_secret"),
  WEB_ORIGIN: z.string().url().default("http://localhost:3000")
});

export const env = envSchema.parse(process.env);
