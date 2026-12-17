"use client";

import { Globe2, HelpCircle, Home, RotateCcw } from "lucide-react";
import type { GameMode } from "@/types/game";

interface GameHeaderProps {
  mode: GameMode;
  onMenu: () => void;
  onHelp: () => void;
  onRestart: () => void;
}

export default function GameHeader({
  mode,
  onMenu,
  onHelp,
  onRestart,
}: GameHeaderProps) {
  return (
    <header className="z-30 flex h-12 shrink-0 items-center justify-between border-b border-black/60 bg-gradient-to-b from-[#2c2c2e] to-[#1a1a1c] px-3 text-white shadow-md sm:px-5">
      {/* 左: ロゴ & サブタイトル */}
      <div className="flex items-center gap-2.5 overflow-hidden">
        <button
          type="button"
          onClick={onMenu}
          className="flex items-center gap-1.5 text-left transition hover:opacity-85"
        >
          <Globe2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span className="text-sm font-black tracking-wider text-white italic sm:text-base">
            Geo<span className="text-emerald-400">Guessr</span>
          </span>
        </button>
        <span className="hidden truncate text-xs text-slate-400 sm:inline">
          —{" "}
          {mode === "japan"
            ? "Japan Mode（47都道府県・地理院地図）"
            : "World Mode — Let's explore the world!"}
        </span>
      </div>

      {/* 右寄り: Menu / Help / Restart */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={onMenu}
          className="inline-flex items-center gap-1 rounded border border-white/15 bg-white/10 px-2.5 py-1 text-xs font-semibold text-slate-100 transition hover:bg-white/20"
        >
          <Home className="h-3.5 w-3.5" />
          Menu
        </button>
        <button
          type="button"
          onClick={onHelp}
          className="inline-flex items-center gap-1 rounded border border-white/15 bg-white/10 px-2.5 py-1 text-xs font-semibold text-slate-100 transition hover:bg-white/20"
        >
          <HelpCircle className="h-3.5 w-3.5" />
          Help
        </button>
        <button
          type="button"
          onClick={onRestart}
          className="inline-flex items-center gap-1 rounded border border-white/15 bg-white/10 px-2.5 py-1 text-xs font-semibold text-slate-100 transition hover:bg-white/20"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Restart
        </button>
      </div>
    </header>
  );
}
