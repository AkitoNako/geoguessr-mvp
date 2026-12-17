import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GeoGuessr Free Edition - 世界・日本 風景推測ゲーム",
  description:
    "APIキー不要・完全無料。Wikimedia Commons の実在風景写真と国土地理院地図・OpenStreetMap で遊べる5ラウンド制地理推測Webアプリ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="bg-[#09081a] text-slate-100 antialiased selection:bg-emerald-500/30">
        {children}
      </body>
    </html>
  );
}
