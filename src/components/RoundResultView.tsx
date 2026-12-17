"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import { ArrowRight, Flag, MapPin, Navigation } from "lucide-react";
import { formatDistance } from "@/lib/geo";
import {
  createPinIcon,
  OSM_ATTRIBUTION,
  OSM_TILE_URL,
} from "@/lib/leafletIcons";
import {
  MAX_SCORE_PER_ROUND,
  TOTAL_ROUNDS,
  type RoundResult,
} from "@/types/game";

interface RoundResultViewProps {
  result: RoundResult;
  onNext: () => void;
}

export default function RoundResultView({
  result,
  onNext,
}: RoundResultViewProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;

    const map = L.map(container, {
      center: [20, 0],
      zoom: 2,
      minZoom: 1,
      maxZoom: 18,
      worldCopyJump: true,
    });

    L.tileLayer(OSM_TILE_URL, {
      attribution: OSM_ATTRIBUTION,
      maxZoom: 19,
    }).addTo(map);

    const actualLatLng: L.LatLngExpression = [
      result.location.lat,
      result.location.lng,
    ];
    const guessLatLng: L.LatLngExpression = [
      result.guess.lat,
      result.guess.lng,
    ];

    // 正解ピン（緑）
    L.marker(actualLatLng, {
      icon: createPinIcon("#10b981", "★"),
    })
      .addTo(map)
      .bindPopup(
        `<strong>正解: ${result.location.name}</strong><br/>${result.location.country}`
      );

    // 推測ピン（青）
    L.marker(guessLatLng, {
      icon: createPinIcon("#3b82f6"),
    })
      .addTo(map)
      .bindPopup("あなたの推測地点");

    // 2点間を結ぶ破線
    L.polyline([guessLatLng, actualLatLng], {
      color: "#f59e0b",
      weight: 3,
      dashArray: "8, 8",
      opacity: 0.9,
    }).addTo(map);

    const bounds = L.latLngBounds([actualLatLng, guessLatLng]);
    map.fitBounds(bounds, {
      padding: [64, 64],
      maxZoom: 13,
      animate: true,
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
    };
  }, [result]);

  const scorePercent = Math.round((result.score / MAX_SCORE_PER_ROUND) * 100);
  const isLastRound = result.roundNumber >= TOTAL_ROUNDS;

  return (
    <div className="flex h-full w-full flex-col bg-slate-950">
      {/* 上部: 結果マップ */}
      <div className="relative min-h-0 flex-1 w-full pt-16 sm:pt-20">
        <div ref={mapContainerRef} className="h-full w-full" />

        {/* 凡例バッジ */}
        <div className="pointer-events-none absolute bottom-3 left-3 z-[400] flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-900/90 px-3 py-1 text-xs font-medium text-slate-100 shadow-md backdrop-blur-md">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            正解地点
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-900/90 px-3 py-1 text-xs font-medium text-slate-100 shadow-md backdrop-blur-md">
            <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
            あなたの推測
          </span>
        </div>
      </div>

      {/* 下部: スコア & 詳細パネル */}
      <div className="border-t border-white/10 bg-slate-900/95 px-4 py-5 shadow-2xl backdrop-blur-md sm:px-8 sm:py-6">
        <div className="mx-auto flex max-w-4xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-400">
              <span className="rounded-md bg-slate-800 px-2 py-0.5 text-slate-200">
                Round {result.roundNumber} / {TOTAL_ROUNDS}
              </span>
              <span className="inline-flex items-center gap-1 text-emerald-300">
                <Flag className="h-3.5 w-3.5" />
                {result.location.country}（{result.location.region}）
              </span>
            </div>

            <h2 className="text-lg font-bold text-white sm:text-xl">
              {result.location.name}
            </h2>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-sm">
              <div className="flex items-center gap-1.5 text-amber-300">
                <Navigation className="h-4 w-4" />
                <span>誤差:</span>
                <strong className="text-base font-bold text-white">
                  {formatDistance(result.distanceKm)}
                </strong>
              </div>

              <div className="flex items-center gap-1.5 text-emerald-300">
                <MapPin className="h-4 w-4" />
                <span>スコア:</span>
                <strong className="text-base font-bold text-emerald-400">
                  {result.score.toLocaleString()}
                </strong>
                <span className="text-xs text-slate-400">
                  / {MAX_SCORE_PER_ROUND.toLocaleString()} pts
                </span>
              </div>
            </div>

            {/* スコアゲージ */}
            <div className="h-2 w-full max-w-md overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-300 transition-all duration-500"
                style={{ width: `${scorePercent}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={onNext}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400 active:scale-[0.98] sm:w-auto sm:min-w-[200px]"
          >
            {isLastRound ? "最終結果を見る" : "次のラウンドへ"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
