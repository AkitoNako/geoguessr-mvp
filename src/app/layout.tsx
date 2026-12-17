import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GeoGuessr MVP - 世界風景推測ゲーム",
  description:
    "Google Street View と OpenStreetMap を使った5ラウンド制の地理推測Webアプリ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="bg-slate-950 text-slate-100 antialiased selection:bg-emerald-500/30">
        {children}
      </body>
    </html>
  );
}
