# GeoGuessr Free Edition

**APIキー不要・完全無料**で今すぐ遊べる、Next.js (App Router) + TypeScript + Tailwind CSS + Leaflet + Wikimedia Commons 製の5ラウンド制 GeoGuessr 風 Web アプリです。

## 主な機能

- **APIキー完全不要・即プレイ**: `.env.local` の設定なしで `npm install && npm run dev` すればすぐに遊べます。
- **トップメニュー画面**: 世界モード／日本限定モード選択カード、遊び方モーダル、`localStorage` 保存の自己ベストスコア（世界・日本別）を搭載。
- **実在する風景＆360°パノラマ（Wikimedia Commons）**:
  - **世界モード**: 世界各地の GPS 付き実在風景写真（`src/data/worldLocations.json`）から5地点を出題。
  - **日本限定モード**: 47都道府県すべてを網羅した200地点（`src/data/japanLocations.json`）から5地点を出題。
  - 画像読み込み失敗時は自動で別地点を引き直すフォールバック付き。
- **クラシック GeoGuessr 風プレイ画面**:
  - 上部スリムヘッダー（`Menu` / `Help` / `Restart`）
  - 全面ビューア（左上の視点操作＆ズームコントロール、ドラッグ＆ホイール対応）
  - 右上の白枠解答マップパネル（拡大縮小、折りたたみトグル `▲`、`Make guess` ボタン・スペースキー確定、`Last round points` / `Total points` / `Round: X/5` 表示）
- **詳細な無料地図（Leaflet）**:
  - 日本限定モードは **国土地理院 標準地図タイル** をデフォルト採用（OpenStreetMap との切替ボタン付き）
  - 世界モードは **OpenStreetMap 標準タイル** を採用
  - 結果画面は推測ピン・正解旗アイコン・破線を自動ズーム表示

## セットアップ

```bash
npm install
npm run dev
```

ブラウザで `http://localhost:3000` を開くだけでそのまま遊べます。

## 地点データの再収集（任意）

Wikimedia Commons API から実在する GPS 付き写真データを再収集する場合は以下を実行します：

```bash
node scripts/fetch-wikimedia-locations.mjs
```
