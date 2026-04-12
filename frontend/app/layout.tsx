import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "StudentHub — IT Department Portal",
  description: "Student Activity Portal for the Department of Information Technology",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
