import { User } from "@prisma/client";

export interface AuthContext {
  user: User;
}

export interface AppErrorShape {
  status: number;
  code: string;
  message: string;
  details?: unknown;
}
