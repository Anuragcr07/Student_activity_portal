import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
// TypeScript may complain about CSS module side-effect imports in some setups.
// @ts-ignore: Allow importing global CSS
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Student Activity Portal",
  description: "Your College Journey, Documented.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${outfit.variable} h-full antialiased hidden-scrollbar`}
    >
      <body className="min-h-full flex flex-col font-sans text-foreground bg-background">
        {children}
      </body>
    </html>
  );
}
