import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import { QueryProvider } from "@/providers/query-provider";
import { SocketProvider } from "@/providers/socket-provider";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CareGiverNG Worker",
  description: "CareGiverNG healthcare worker & student platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`dark ${inter.variable}`}>
      <body className="antialiased">
        <QueryProvider>
          <SocketProvider>{children}</SocketProvider>
        </QueryProvider>
        <Toaster theme="dark" position="top-center" richColors />
      </body>
    </html>
  );
}
