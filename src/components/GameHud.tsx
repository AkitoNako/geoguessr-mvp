"use client";

import { Globe2, Trophy } from "lucide-react";
import { MAX_TOTAL_SCORE } from "@/types/game";

interface GameHudProps {
  currentRound: number;
  totalRounds: number;
  totalScore: number;
}

export default function GameHud({
  currentRound,
  totalRounds,
  totalScore,
}: GameHudProps) {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-center justify-between p-3 sm:p-5">
      {/* ロゴ / タイトル */}
      <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-white/15 bg-slate-900/85 px-3.5 py-2 shadow-lg backdrop-blur-md">
        <Globe2 className="h-4 w-4 text-emerald-400 sm:h-5 sm:w-5" />
        <span className="text-xs font-bold tracking-wider text-white sm:text-sm">
          GEO<span className="text-emerald-400">GUESSR</span> MVP
        </span>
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
