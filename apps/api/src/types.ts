export interface AuthContext {
  user: {
    id: string;
    telegramId: string;
    username: string | null;
    firstName: string | null;
    lastName: string | null;
    isAdmin: boolean;
  };
}

export interface AppErrorShape {
  status: number;
  code: string;
  message: string;
  details?: unknown;
}
