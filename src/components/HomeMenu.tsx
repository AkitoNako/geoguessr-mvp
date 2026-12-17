"use client";

import {
  CheckCircle2,
  Globe2,
  HelpCircle,
  MapPinned,
  Play,
  Sparkles,
  Trophy,
} from "lucide-react";
import {
  JAPAN_PRESET_LOCATIONS,
  PRESET_LOCATIONS,
} from "@/data/locations";
import {
  MAX_TOTAL_SCORE,
  type BestScores,
  type GameMode,
} from "@/types/game";

interface HomeMenuProps {
  selectedMode: GameMode;
  bestScores: BestScores;
  onSelectMode: (mode: GameMode) => void;
  onStartGame: (mode: GameMode) => void;
  onOpenHelp: () => void;
}

export default function HomeMenu({
  selectedMode,
  bestScores,
  onSelectMode,
  onStartGame,
  onOpenHelp,
}: HomeMenuProps) {
  const worldCount = PRESET_LOCATIONS.length;
  const japanCount = JAPAN_PRESET_LOCATIONS.length;

  return (
    <div className="relative flex h-dvh w-screen flex-col overflow-y-auto bg-[radial-gradient(ellipse_at_top,_#2b1e66_0%,_#110f2d_48%,_#09081a_100%)] text-white">
      {/* 背景の淡い光演出 */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-24 left-1/2 h-96 w-[44rem] -translate-x-1/2 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute right-0 bottom-0 h-80 w-80 rounded-full bg-emerald-500/10 blur-3xl" />
      </div>

      {/* トップナビゲーション */}
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 text-slate-950 shadow-lg shadow-emerald-500/30">
            <Globe2 className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-black tracking-wider text-white italic">
              GEO<span className="text-emerald-400">GUESSR</span>
            </span>
            <span className="ml-2 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold tracking-wide text-emerald-300 uppercase">
              Free Edition
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenHelp}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-slate-100 backdrop-blur-md transition hover:bg-white/20 sm:text-sm"
        >
          <HelpCircle className="h-4 w-4 text-emerald-300" />
          遊び方
        </button>
      </header>

      {/* メインコンテンツ */}
      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-5 pt-4 pb-12 text-center sm:px-8">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-4 py-1.5 text-xs font-semibold text-indigo-200">
          <Sparkles className="h-3.5 w-3.5 text-amber-300" />
          APIキー不要・完全無料・5ラウンド制（時間無制限）
        </div>

        <h1 className="max-w-3xl text-3xl font-black tracking-tight text-white sm:text-5xl">
          世界の風景から、
          <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-sky-300 bg-clip-text text-transparent">
            いま居る場所
          </span>
          を当てよう。
        </h1>

        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
          Wikimedia Commons の実在する風景・360°パノラマ写真から撮影場所を推測する地理探索ゲーム。
          日本限定モードでは国土地理院の詳細な地図で国道・県道番号まで確認できます。
        </p>

        {/* モード選択カード */}
        <div className="mt-8 grid w-full max-w-3xl grid-cols-1 gap-4 sm:grid-cols-2">
          {/* 世界モードカード */}
          <button
            type="button"
            onClick={() => onSelectMode("world")}
            aria-pressed={selectedMode === "world"}
            className={[
              "group relative flex flex-col justify-between rounded-2xl border p-6 text-left transition-all duration-200",
              selectedMode === "world"
                ? "border-emerald-400 bg-gradient-to-br from-emerald-500/20 via-[#1a1742] to-[#12102b] shadow-xl shadow-emerald-500/15 ring-2 ring-emerald-400/40"
                : "border-white/15 bg-white/5 hover:border-white/30 hover:bg-white/10",
            ].join(" ")}
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
                  <Globe2 className="h-6 w-6" />
                </div>
                {selectedMode === "world" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2.5 py-0.5 text-[11px] font-bold text-slate-950">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    選択中
                  </span>
                )}
              </div>

              <h2 className="mt-4 text-xl font-extrabold text-white">
                世界モード
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
                アジア・欧州・南北アメリカ・オセアニアなど世界各地の風景から出題。OpenStreetMap で解答します。
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3.5 text-xs">
              <span className="text-slate-400">収録地点: {worldCount}地点</span>
              <span className="inline-flex items-center gap-1 font-bold text-amber-300">
                <Trophy className="h-3.5 w-3.5" />
                Best: {bestScores.world.toLocaleString()} / {MAX_TOTAL_SCORE.toLocaleString()}
              </span>
            </div>
          </button>

          {/* 日本限定モードカード */}
          <button
            type="button"
            onClick={() => onSelectMode("japan")}
            aria-pressed={selectedMode === "japan"}
            className={[
              "group relative flex flex-col justify-between rounded-2xl border p-6 text-left transition-all duration-200",
              selectedMode === "japan"
                ? "border-rose-400 bg-gradient-to-br from-rose-500/20 via-[#1f1640] to-[#12102b] shadow-xl shadow-rose-500/15 ring-2 ring-rose-400/40"
                : "border-white/15 bg-white/5 hover:border-white/30 hover:bg-white/10",
            ].join(" ")}
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/20 text-rose-300">
                  <MapPinned className="h-6 w-6" />
                </div>
                {selectedMode === "japan" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-500 px-2.5 py-0.5 text-[11px] font-bold text-white">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    選択中
                  </span>
                )}
              </div>

              <h2 className="mt-4 text-xl font-extrabold text-white">
                日本限定モード
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
                北海道から沖縄まで47都道府県を網羅。国土地理院の標準地図（OSM切替可）で詳細に探索できます。
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3.5 text-xs">
              <span className="text-slate-400">収録地点: {japanCount}地点</span>
              <span className="inline-flex items-center gap-1 font-bold text-amber-300">
                <Trophy className="h-3.5 w-3.5" />
                Best: {bestScores.japan.toLocaleString()} / {MAX_TOTAL_SCORE.toLocaleString()}
              </span>
            </div>
          </button>
        </div>

        {/* 今すぐプレイ CTA */}
        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => onStartGame(selectedMode)}
            className="inline-flex min-w-[240px] items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-emerald-400 to-green-500 px-8 py-4 text-base font-black tracking-wide text-slate-950 shadow-xl shadow-emerald-500/30 transition hover:scale-[1.02] hover:brightness-110 active:scale-[0.98]"
          >
            <Play className="h-5 w-5 fill-current" />
            今すぐプレイ
          </button>
        </div>
      </main>
    </div>
  );
}
