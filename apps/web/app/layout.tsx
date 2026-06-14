import "./globals.css";
import { type Metadata } from "next";
import { TRPCProvider } from "@/lib/trpc/client";

export const metadata: Metadata = {
  title: { default: "Commonplace", template: "%s | Commonplace" },
  description: "Your personal collection of quotes, proverbs, and wisdom.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <TRPCProvider>{children}</TRPCProvider>
      </body>
    </html>
  );
}
