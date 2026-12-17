# GeoGuessr MVP

Next.js (App Router) + TypeScript + Tailwind CSS + Google Maps JavaScript API（Street View & Roadmap）で構築した、5ラウンド制の GeoGuessr 風 Web アプリです。

## 主な機能（MVP）

- **1ゲーム5ラウンド制**:
  - **世界モード（通常）**: 世界40地点のプリセットから重複なくランダムに5地点を出題
  - **日本国内限定モード**: 北海道〜沖縄の都道府県・有名スポット20地点のプリセットから重複なく5地点を出題（解答マップも日本列島を中心に自動調整）
- **風景ビューア**: Google Maps Street View API（移動・回転・ズーム可能、住所・道路名ラベルは非表示）
- **解答用マップ**: Google Maps JavaScript API（標準ロードマップ・日本語表示 `language: 'ja', region: 'JP'`）。ズームインで国道・県道番号や細かい地名・施設名を表示。PCは右下フローティング表示（拡大縮小可）、スマホはタップ展開のレスポンシブUI
- **距離・スコア算出**: Haversine公式による距離（km / m）算出と、満点5,000点のスコア計算（150m以内は満点、`5000 * exp(-distanceKm / 2000)`）
- **結果表示**: ラウンドごとの正解・推測ピンと2点間ライン表示、5ラウンド終了後の総合結果・全ラウンド軌跡マップ・「もう一度遊ぶ」リスタート機能

## セットアップ

1. 依存パッケージをインストールします。

```bash
npm install
```

2. `.env.example` をコピーして `.env.local` を作成し、Google Maps API キーを設定します（`.env.local` は `.gitignore` 対象です）。

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_api_key_here
```

> Google Cloud Console で **Maps JavaScript API** を有効にし、HTTP リファラー制限と API 制限を設定してください。

3. 開発サーバーを起動します。

```bash
npm run dev
```

ブラウザで `http://localhost:3000` を開きます。
