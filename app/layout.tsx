import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PC Recommend",
  description: "Rule-based PC configuration recommender"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
