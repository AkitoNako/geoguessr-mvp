"use client";

import { useState } from "react";
import { Map, type MapMouseEvent } from "@vis.gl/react-google-maps";
import {
  AlertTriangle,
  Map as MapIcon,
  Maximize2,
  Minimize2,
  MapPin,
  X,
} from "lucide-react";
import MapPinMarker from "@/components/MapPinMarker";
import type { GameMode, LatLng } from "@/types/game";

interface GuessMapProps {
  mode: GameMode;
  hasApiKey: boolean;
  guess: LatLng | null;
  onSelectGuess: (coords: LatLng) => void;
  onSubmitGuess: () => void;
}

export default function GuessMap({
  mode,
  hasApiKey,
  guess,
  onSelectGuess,
  onSubmitGuess,
}: GuessMapProps) {
  const [isExpandedDesktop, setIsExpandedDesktop] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const defaultCenter =
    mode === "japan" ? { lat: 36.5, lng: 138.0 } : { lat: 20, lng: 10 };
  const defaultZoom = mode === "japan" ? 5 : 2;

  const handleMapClick = (event: MapMouseEvent) => {
    const latLng = event.detail.latLng;
    if (!latLng) return;
    onSelectGuess({ lat: latLng.lat, lng: latLng.lng });
  };

  return (
    <>
      {/* スマホ用: 地図を開くフローティングボタン */}
      {!isMobileOpen && (
        <button
          type="button"
          onClick={() => setIsMobileOpen(true)}
          className="fixed right-4 bottom-5 z-20 flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-xl shadow-emerald-500/25 transition hover:bg-emerald-400 active:scale-95 sm:hidden"
        >
          <MapIcon className="h-4 w-4" />
          {guess ? "ピン位置を変更 / Guess" : "地図を開いて推測"}
        </button>
      )}

      {/* 地図パネル（PC: 右下フローティング / スマホ: モーダル風ボトムシート） */}
      <div
        className={[
          "fixed z-30 flex flex-col overflow-hidden border border-white/15 bg-slate-900/95 shadow-2xl backdrop-blur-md transition-all duration-200",
          isMobileOpen
            ? "inset-x-3 bottom-3 h-[68vh] rounded-2xl"
            : "pointer-events-none invisible opacity-0 sm:pointer-events-auto sm:visible sm:opacity-100",
          "sm:inset-auto sm:right-5 sm:bottom-5 sm:rounded-2xl",
          isExpandedDesktop
            ? "sm:h-[480px] sm:w-[620px] lg:h-[520px] lg:w-[700px]"
            : "sm:h-[260px] sm:w-[340px] hover:sm:h-[320px] hover:sm:w-[420px]",
        ].join(" ")}
      >
        {/* ヘッダーバー */}
        <div className="flex items-center justify-between border-b border-white/10 bg-slate-900/90 px-3 py-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
            <MapPin className="h-3.5 w-3.5 text-blue-400" />
            <span>地図をクリックして推測ピンを配置</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setIsExpandedDesktop((prev) => !prev)}
              title={isExpandedDesktop ? "地図を小さくする" : "地図を大きくする"}
              className="hidden rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white sm:inline-flex"
            >
              {isExpandedDesktop ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setIsMobileOpen(false)}
              title="地図を閉じる"
              className="inline-flex rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white sm:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Google Maps 領域 */}
        <div className="relative min-h-0 flex-1 w-full">
          {hasApiKey ? (
            <Map
              mapId="DEMO_MAP_ID"
              mapTypeId="roadmap"
              internalUsageAttributionIds={["gmp_git_agentskills_v1"]}
              defaultCenter={defaultCenter}
              defaultZoom={defaultZoom}
              minZoom={2}
              gestureHandling="greedy"
              disableDefaultUI={true}
              zoomControl={true}
              clickableIcons={false}
              onClick={handleMapClick}
              className="h-full w-full"
            >
              {guess && (
                <MapPinMarker
                  position={guess}
                  color="#3b82f6"
                  title="あなたの推測地点"
                />
              )}
            </Map>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-slate-950/90 p-4 text-center text-xs text-slate-300">
              <AlertTriangle className="h-5 w-5 text-amber-400" />
              <p className="font-semibold text-white">Google Maps APIキー未設定</p>
              <p className="text-slate-400">
                .env.local に NEXT_PUBLIC_GOOGLE_MAPS_API_KEY を設定すると地図が表示されます
              </p>
            </div>
          )}
        </div>

        {/* Guess 確定ボタン */}
        <div className="border-t border-white/10 bg-slate-900/95 p-2.5">
          <button
            type="button"
            disabled={!guess}
            onClick={() => {
              setIsMobileOpen(false);
              onSubmitGuess();
            }}
            className="w-full rounded-xl bg-emerald-500 py-2.5 text-sm font-bold tracking-wide text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400 disabled:shadow-none"
          >
            {guess ? "Guess（推測を確定）" : "地図上にピンを立ててください"}
          </button>
        </div>
      </div>
    </>
  );
}
