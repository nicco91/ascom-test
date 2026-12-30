import { Toaster } from "@ascom/ui";
import "@ascom/ui/styles.css";
import type { ReactNode } from "react";
import { QueryProvider } from "./query-provider";

export const metadata = { title: "Patient management" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-muted/60">
        <QueryProvider>{children}</QueryProvider>
        <Toaster />
      </body>
    </html>
  );
}
