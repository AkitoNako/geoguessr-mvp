"use client";

import { Fragment, useMemo, useState } from "react";
import { Map } from "@vis.gl/react-google-maps";
import { Award, RotateCcw, Trophy } from "lucide-react";
import GoogleMapPolyline from "@/components/GoogleMapPolyline";
import MapBoundsFitter from "@/components/MapBoundsFitter";
import MapPinMarker from "@/components/MapPinMarker";
import { formatDistance } from "@/lib/geo";
import {
  MAX_SCORE_PER_ROUND,
  MAX_TOTAL_SCORE,
  type GameMode,
  type LatLng,
  type RoundResult,
} from "@/types/game";

interface FinalResultViewProps {
  mode: GameMode;
  results: RoundResult[];
  totalScore: number;
  onRestart: () => void;
}

function getRankLabel(totalScore: number): { label: string; color: string } {
  const ratio = totalScore / MAX_TOTAL_SCORE;
  if (ratio >= 0.9) return { label: "S ランク（地球マスター）", color: "text-amber-300" };
  if (ratio >= 0.75) return { label: "A ランク（世界トラベラー）", color: "text-emerald-300" };
  if (ratio >= 0.55) return { label: "B ランク（地理探検家）", color: "text-sky-300" };
  if (ratio >= 0.35) return { label: "C ランク（見習い旅人）", color: "text-indigo-300" };
  return { label: "D ランク（まずは世界地図から！）", color: "text-slate-300" };
}

export default function FinalResultView({
  mode,
  results,
  totalScore,
  onRestart,
}: FinalResultViewProps) {
  const [selectedRound, setSelectedRound] = useState<number | null>(null);
  const [focusTrigger, setFocusTrigger] = useState(0);

  const focusPoints = useMemo<LatLng[]>(() => {
    if (selectedRound !== null) {
      const target = results.find((r) => r.roundNumber === selectedRound);
      if (target) {
        return [
          { lat: target.location.lat, lng: target.location.lng },
          target.guess,
        ];
      }
    }
    return results.flatMap((r) => [
      { lat: r.location.lat, lng: r.location.lng },
      r.guess,
    ]);
  }, [results, selectedRound]);

  const handleFocusRound = (result: RoundResult) => {
    setSelectedRound(result.roundNumber);
    setFocusTrigger((prev) => prev + 1);
  };

  const totalPercent = Math.round((totalScore / MAX_TOTAL_SCORE) * 100);
  const rank = getRankLabel(totalScore);
  const defaultCenter =
    mode === "japan" ? { lat: 36.5, lng: 138.0 } : { lat: 20, lng: 0 };

  return (
    <div className="flex h-full w-full flex-col overflow-y-auto bg-slate-950 px-4 pt-20 pb-8 sm:px-6">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-5">
        {/* 合計スコアヘッダー */}
        <section className="rounded-2xl border border-white/10 bg-slate-900/90 p-5 shadow-2xl sm:p-6">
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
                  {mode === "japan" ? "日本国内限定モード" : "世界モード"}
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-white sm:text-4xl">
                  {totalScore.toLocaleString()}
                </span>
                <span className="text-sm font-medium text-slate-400">
                  / {MAX_TOTAL_SCORE.toLocaleString()} pts
                </span>
              </div>
              <div
                className={`inline-flex items-center gap-1.5 text-sm font-semibold ${rank.color}`}
              >
                <Award className="h-4 w-4" />
                {rank.label}
              </div>
            </div>

            <button
              type="button"
              onClick={onRestart}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400 active:scale-[0.98]"
            >
              <RotateCcw className="h-4 w-4" />
              もう一度遊ぶ
            </button>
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
          {/* 全5ラウンドのサマリーマップ */}
          <section className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900 shadow-xl lg:col-span-7">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 text-xs text-slate-300">
              <span className="font-semibold text-white">全ラウンドの軌跡マップ</span>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  正解
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-blue-500" />
                  推測
                </span>
              </div>
            </div>
            <div className="h-[300px] w-full sm:h-[380px]">
              <Map
                mapId="DEMO_MAP_ID"
                mapTypeId="roadmap"
                internalUsageAttributionIds={["gmp_git_agentskills_v1"]}
                defaultCenter={defaultCenter}
                defaultZoom={mode === "japan" ? 5 : 2}
                gestureHandling="greedy"
                disableDefaultUI={true}
                zoomControl={true}
                className="h-full w-full"
              >
                {results.map((r) => {
                  const actual = { lat: r.location.lat, lng: r.location.lng };
                  return (
                    <Fragment key={r.roundNumber}>
                      <MapPinMarker
                        position={actual}
                        color="#10b981"
                        label={`${r.roundNumber}`}
                        title={`Round ${r.roundNumber} 正解: ${r.location.name}（${r.location.country}）`}
                      />
                      <MapPinMarker
                        position={r.guess}
                        color="#3b82f6"
                        label={`${r.roundNumber}`}
                        title={`Round ${r.roundNumber} 推測（誤差: ${formatDistance(r.distanceKm)}）`}
                      />
                      <GoogleMapPolyline
                        from={r.guess}
                        to={actual}
                        weight={2.5}
                      />
                    </Fragment>
                  );
                })}
                <MapBoundsFitter
                  points={focusPoints}
                  padding={48}
                  maxZoom={selectedRound !== null ? 12 : 10}
                  fitTrigger={focusTrigger}
                />
              </Map>
            </div>
          </section>

          {/* 各ラウンド結果一覧 */}
          <section className="flex flex-col rounded-2xl border border-white/10 bg-slate-900/90 p-4 shadow-xl lg:col-span-5">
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
                          ? "border-emerald-400/70 bg-emerald-500/10"
                          : "border-white/10 bg-slate-950/60 hover:border-white/25 hover:bg-slate-800/70",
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
