"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { Map as MapIcon, Maximize2, Minimize2, MapPin, X } from "lucide-react";
import {
  createPinIcon,
  OSM_ATTRIBUTION,
  OSM_TILE_URL,
} from "@/lib/leafletIcons";
import type { GameMode, LatLng } from "@/types/game";

interface GuessMapProps {
  mode: GameMode;
  guess: LatLng | null;
  onSelectGuess: (coords: LatLng) => void;
  onSubmitGuess: () => void;
}

export default function GuessMap({
  mode,
  guess,
  onSelectGuess,
  onSubmitGuess,
}: GuessMapProps) {
  const [isExpandedDesktop, setIsExpandedDesktop] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const onSelectGuessRef = useRef(onSelectGuess);

  useEffect(() => {
    onSelectGuessRef.current = onSelectGuess;
  }, [onSelectGuess]);

  // Leaflet マップの初期化
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapRef.current) return;

    const initialCenter: L.LatLngExpression =
      mode === "japan" ? [36.5, 138.0] : [20, 10];
    const initialZoom = mode === "japan" ? 5 : 2;

    const map = L.map(container, {
      center: initialCenter,
      zoom: initialZoom,
      minZoom: 1,
      maxZoom: 18,
      worldCopyJump: true,
      zoomControl: true,
    });

    L.tileLayer(OSM_TILE_URL, {
      attribution: OSM_ATTRIBUTION,
      maxZoom: 19,
    }).addTo(map);

    map.on("click", (e: L.LeafletMouseEvent) => {
      const wrapped = e.latlng.wrap();
      onSelectGuessRef.current({ lat: wrapped.lat, lng: wrapped.lng });
    });

    mapRef.current = map;

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
    });
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [mode]);

  // 推測ピンの更新
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!guess) {
      if (markerRef.current) {
        markerRef.current.remove();
        markerRef.current = null;
      }
      return;
    }

    if (!markerRef.current) {
      markerRef.current = L.marker([guess.lat, guess.lng], {
        icon: createPinIcon("#3b82f6"),
      }).addTo(map);
    } else {
      markerRef.current.setLatLng([guess.lat, guess.lng]);
    }
  }, [guess]);

  // モバイル開閉やデスクトップサイズ切替後にサイズ再計算
  useEffect(() => {
    const timer = setTimeout(() => {
      mapRef.current?.invalidateSize({ animate: false });
    }, 220);
    return () => clearTimeout(timer);
  }, [isExpandedDesktop, isMobileOpen]);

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
          // モバイル時の表示制御
          isMobileOpen
            ? "inset-x-3 bottom-3 h-[68vh] rounded-2xl"
            : "pointer-events-none invisible opacity-0 sm:pointer-events-auto sm:visible sm:opacity-100",
          // デスクトップ時の右下配置 & 拡大サイズ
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
            {/* デスクトップ拡大/縮小トグル */}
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
            {/* モバイル閉じるボタン */}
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

        {/* Leaflet 地図領域 */}
        <div ref={mapContainerRef} className="relative min-h-0 flex-1 w-full cursor-crosshair" />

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
