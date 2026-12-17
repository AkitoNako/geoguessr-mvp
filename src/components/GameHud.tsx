"use client";

import { Globe2, MapPinned, Trophy } from "lucide-react";
import { MAX_TOTAL_SCORE, type GameMode } from "@/types/game";

interface GameHudProps {
  mode: GameMode;
  onChangeMode: (mode: GameMode) => void;
  currentRound: number;
  totalRounds: number;
  totalScore: number;
}

export default function GameHud({
  mode,
  onChangeMode,
  currentRound,
  totalRounds,
  totalScore,
}: GameHudProps) {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-wrap items-center justify-between gap-2 p-3 sm:p-5">
      {/* ロゴ & モード切替 */}
      <div className="pointer-events-auto flex items-center gap-2">
        <div className="flex items-center gap-2 rounded-full border border-white/15 bg-slate-900/85 px-3.5 py-2 shadow-lg backdrop-blur-md">
          <Globe2 className="h-4 w-4 text-emerald-400 sm:h-5 sm:w-5" />
          <span className="text-xs font-bold tracking-wider text-white sm:text-sm">
            GEO<span className="text-emerald-400">GUESSR</span> MVP
          </span>
        </div>

        {/* 世界 / 日本限定 モード切替 */}
        <div
          role="group"
          aria-label="ゲームモード切替"
          className="flex items-center rounded-full border border-white/15 bg-slate-900/85 p-1 shadow-lg backdrop-blur-md"
        >
          <button
            type="button"
            onClick={() => mode !== "world" && onChangeMode("world")}
            aria-pressed={mode === "world"}
            className={[
              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition sm:px-3",
              mode === "world"
                ? "bg-emerald-500 text-slate-950 shadow-sm"
                : "text-slate-300 hover:text-white",
            ].join(" ")}
          >
            <Globe2 className="h-3.5 w-3.5" />
            世界
          </button>
          <button
            type="button"
            onClick={() => mode !== "japan" && onChangeMode("japan")}
            aria-pressed={mode === "japan"}
            className={[
              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition sm:px-3",
              mode === "japan"
                ? "bg-rose-500 text-white shadow-sm"
                : "text-slate-300 hover:text-white",
            ].join(" ")}
          >
            <MapPinned className="h-3.5 w-3.5" />
            日本限定
          </button>
        </div>
      </div>

      {/* ラウンド数 & 合計スコア */}
      <div className="pointer-events-auto flex items-center gap-2 sm:gap-3">
        <div className="rounded-full border border-white/15 bg-slate-900/85 px-3.5 py-2 text-xs font-semibold text-slate-200 shadow-lg backdrop-blur-md sm:px-4 sm:text-sm">
          <span className="text-slate-400">Round </span>
          <span className="font-bold text-white">{currentRound}</span>
          <span className="text-slate-400"> / {totalRounds}</span>
        </div>

        <div className="flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-slate-900/85 px-3.5 py-2 text-xs font-semibold shadow-lg backdrop-blur-md sm:px-4 sm:text-sm">
          <Trophy className="h-3.5 w-3.5 text-amber-400 sm:h-4 sm:w-4" />
          <span className="font-bold text-emerald-300">
            {totalScore.toLocaleString()}
          </span>
          <span className="hidden text-xs text-slate-400 sm:inline">
            / {MAX_TOTAL_SCORE.toLocaleString()}
          </span>
        </div>
      </div>
    </header>
  );
}
