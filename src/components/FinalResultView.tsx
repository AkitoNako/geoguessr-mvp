"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { Award, Flag, Home, Layers, RotateCcw, Sparkles, Trophy } from "lucide-react";
import { formatDistance } from "@/lib/geo";
import {
  createFlagPinIcon,
  createGuessPinIcon,
  TILE_LAYERS,
} from "@/lib/leafletConfig";
import {
  MAX_SCORE_PER_ROUND,
  MAX_TOTAL_SCORE,
  type GameMode,
  type MapTileStyle,
  type RoundResult,
} from "@/types/game";

interface FinalResultViewProps {
  mode: GameMode;
  results: RoundResult[];
  totalScore: number;
  bestScore: number;
  isNewRecord: boolean;
  onRestart: () => void;
  onMenu: () => void;
}

function getRankLabel(totalScore: number): { label: string; color: string } {
  const ratio = totalScore / MAX_TOTAL_SCORE;
  if (ratio >= 0.9) return { label: "S ランク（地球マスター）", color: "text-amber-300" };
  if (ratio >= 0.75) return { label: "A ランク（世界トラベラー）", color: "text-emerald-300" };
  if (ratio >= 0.55) return { label: "B ランク（地理探検家）", color: "text-sky-300" };
  if (ratio >= 0.35) return { label: "C ランク（見習い旅人）", color: "text-indigo-300" };
  return { label: "D ランク（まずは地図から！）", color: "text-slate-300" };
}

export default function FinalResultView({
  mode,
  results,
  totalScore,
  bestScore,
  isNewRecord,
  onRestart,
  onMenu,
}: FinalResultViewProps) {
  const [tileStyle, setTileStyle] = useState<MapTileStyle>(
    mode === "japan" ? "gsi" : "osm"
  );
  const [selectedRound, setSelectedRound] = useState<number | null>(null);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);

  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || results.length === 0) return;

    const map = L.map(container, {
      center: mode === "japan" ? [36.5, 138.0] : [20, 0],
      zoom: mode === "japan" ? 5 : 2,
      minZoom: 1,
      maxZoom: 18,
      worldCopyJump: true,
      scrollWheelZoom: true,
    });

    const allPoints: L.LatLngExpression[] = [];

    results.forEach((r) => {
      const actual: L.LatLngExpression = [r.location.lat, r.location.lng];
      const guess: L.LatLngExpression = [r.guess.lat, r.guess.lng];
      allPoints.push(actual, guess);

      L.marker(actual, {
        icon: createFlagPinIcon(`${r.roundNumber}`),
      })
        .addTo(map)
        .bindPopup(
          `<strong>Round ${r.roundNumber} 正解</strong><br/>${r.location.name}（${r.location.country}）`
        );

      L.marker(guess, {
        icon: createGuessPinIcon(`${r.roundNumber}`),
      })
        .addTo(map)
        .bindPopup(
          `<strong>Round ${r.roundNumber} 推測</strong><br/>誤差: ${formatDistance(r.distanceKm)} / ${r.score.toLocaleString()} pts`
        );

      L.polyline([guess, actual], {
        color: "#ef4444",
        weight: 2.5,
        dashArray: "6, 6",
        opacity: 0.85,
      }).addTo(map);
    });

    if (allPoints.length > 0) {
      map.fitBounds(L.latLngBounds(allPoints), {
        padding: [40, 40],
        maxZoom: 10,
      });
    }

    mapRef.current = map;

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
    });
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
    };
  }, [results, mode]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      tileLayerRef.current.remove();
    }

    const cfg = TILE_LAYERS[tileStyle];
    tileLayerRef.current = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: cfg.maxZoom,
    }).addTo(map);
  }, [tileStyle]);

  const handleFocusRound = (result: RoundResult) => {
    setSelectedRound(result.roundNumber);
    const map = mapRef.current;
    if (!map) return;

    const bounds = L.latLngBounds([
      [result.location.lat, result.location.lng],
      [result.guess.lat, result.guess.lng],
    ]);
    map.fitBounds(bounds, {
      padding: [56, 56],
      maxZoom: 12,
      animate: true,
    });
  };

  const totalPercent = Math.round((totalScore / MAX_TOTAL_SCORE) * 100);
  const rank = getRankLabel(totalScore);

  return (
    <div className="flex h-full w-full flex-col overflow-y-auto bg-[radial-gradient(ellipse_at_top,_#1e1748_0%,_#0d0b22_60%,_#090817_100%)] px-4 py-6 sm:px-6">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-5">
        {/* 合計スコアヘッダー */}
        <section className="rounded-2xl border border-white/15 bg-[#151233]/90 p-5 shadow-2xl sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-emerald-400 uppercase">
                  <Trophy className="h-4 w-4 text-amber-400" />
                  Game Complete
                </div>
                <span
                  className={[
                    "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                    mode === "japan"
                      ? "bg-rose-500/20 text-rose-300"
                      : "bg-emerald-500/20 text-emerald-300",
                  ].join(" ")}
                >
                  {mode === "japan" ? "日本限定モード" : "世界モード"}
                </span>
                {isNewRecord && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-0.5 text-xs font-bold text-amber-300">
                    <Sparkles className="h-3.5 w-3.5" />
                    NEW BEST!
                  </span>
                )}
              </div>

              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-white sm:text-4xl">
                  {totalScore.toLocaleString()}
                </span>
                <span className="text-sm font-medium text-slate-400">
                  / {MAX_TOTAL_SCORE.toLocaleString()} pts
                </span>
                <span className="ml-2 text-xs text-amber-300/90">
                  （自己ベスト: {bestScore.toLocaleString()} pts）
                </span>
              </div>

              <div
                className={`inline-flex items-center gap-1.5 text-sm font-semibold ${rank.color}`}
              >
                <Award className="h-4 w-4" />
                {rank.label}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onMenu}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-bold text-white transition hover:bg-white/20"
              >
                <Home className="h-4 w-4" />
                メニューへ
              </button>
              <button
                type="button"
                onClick={onRestart}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400 active:scale-[0.98]"
              >
                <RotateCcw className="h-4 w-4" />
                もう一度遊ぶ
              </button>
            </div>
          </div>

          <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-300 transition-all duration-700"
              style={{ width: `${totalPercent}%` }}
            />
          </div>
        </section>

        {/* 地図 & ラウンド別サマリー */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <section className="overflow-hidden rounded-2xl border border-white/15 bg-[#151233] shadow-xl lg:col-span-7">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 text-xs text-slate-300">
              <span className="font-semibold text-white">全ラウンドの軌跡マップ</span>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <Flag className="h-3 w-3 text-emerald-400" />
                  正解
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-blue-500" />
                  推測
                </span>
                {mode === "japan" && (
                  <button
                    type="button"
                    onClick={() =>
                      setTileStyle((prev) => (prev === "gsi" ? "osm" : "gsi"))
                    }
                    className="inline-flex items-center gap-1 rounded border border-white/20 bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-white transition hover:bg-white/20"
                  >
                    <Layers className="h-3 w-3 text-emerald-300" />
                    {TILE_LAYERS[tileStyle].label}
                  </button>
                )}
              </div>
            </div>
            <div ref={mapContainerRef} className="h-[300px] w-full sm:h-[380px]" />
          </section>

          <section className="flex flex-col rounded-2xl border border-white/15 bg-[#151233]/90 p-4 shadow-xl lg:col-span-5">
            <h3 className="mb-3 text-sm font-bold text-white">
              各ラウンドの結果一覧
              <span className="ml-2 text-xs font-normal text-slate-400">
                （クリックで地図にフォーカス）
              </span>
            </h3>
            <ul className="flex flex-col gap-2.5">
              {results.map((r) => {
                const isSelected = selectedRound === r.roundNumber;
                const pct = Math.round((r.score / MAX_SCORE_PER_ROUND) * 100);
                return (
                  <li key={r.roundNumber}>
                    <button
                      type="button"
                      onClick={() => handleFocusRound(r)}
                      className={[
                        "w-full rounded-xl border p-3 text-left transition",
                        isSelected
                          ? "border-emerald-400/70 bg-emerald-500/15"
                          : "border-white/10 bg-black/25 hover:border-white/25 hover:bg-white/10",
                      ].join(" ")}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-emerald-400">
                          Round {r.roundNumber}
                        </span>
                        <span className="text-sm font-bold text-white">
                          {r.score.toLocaleString()}{" "}
                          <span className="text-xs font-normal text-slate-400">
                            pts
                          </span>
                        </span>
                      </div>
                      <div className="mt-0.5 truncate text-sm font-semibold text-slate-100">
                        {r.location.name}
                      </div>
                      <div className="mt-1 flex items-center justify-between text-xs text-slate-400">
                        <span>{r.location.country}</span>
                        <span>誤差: {formatDistance(r.distanceKm)}</span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-emerald-400"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
