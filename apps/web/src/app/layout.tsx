import "./globals.css";
import { TelegramBridge } from "../components/telegram-bridge";
import { AuthBootstrap } from "../components/auth-bootstrap";

export const metadata = { title: "Mini Shop" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <TelegramBridge />
        <AuthBootstrap>
          <main>{children}</main>
        </AuthBootstrap>
      </body>
    </html>
  );
}
