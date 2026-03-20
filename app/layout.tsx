
import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Container Monitoring System",
  description: "Test deployment for container monitoring system",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
