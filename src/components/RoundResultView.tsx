"use client";

import { useMemo } from "react";
import { Map } from "@vis.gl/react-google-maps";
import { ArrowRight, Flag, MapPin, Navigation } from "lucide-react";
import GoogleMapPolyline from "@/components/GoogleMapPolyline";
import MapBoundsFitter from "@/components/MapBoundsFitter";
import MapPinMarker from "@/components/MapPinMarker";
import { formatDistance } from "@/lib/geo";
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
  const actual = useMemo(
    () => ({ lat: result.location.lat, lng: result.location.lng }),
    [result.location.lat, result.location.lng]
  );

  const fitPoints = useMemo(() => [actual, result.guess], [actual, result.guess]);

  const scorePercent = Math.round((result.score / MAX_SCORE_PER_ROUND) * 100);
  const isLastRound = result.roundNumber >= TOTAL_ROUNDS;

  return (
    <div className="flex h-full w-full flex-col bg-slate-950">
      {/* 上部: Google Maps 結果マップ */}
      <div className="relative min-h-0 flex-1 w-full pt-16 sm:pt-20">
        <Map
          mapId="DEMO_MAP_ID"
          mapTypeId="roadmap"
          internalUsageAttributionIds={["gmp_git_agentskills_v1"]}
          defaultCenter={actual}
          defaultZoom={4}
          gestureHandling="greedy"
          disableDefaultUI={true}
          zoomControl={true}
          className="h-full w-full"
        >
          <MapPinMarker
            position={actual}
            color="#10b981"
            label="★"
            title={`正解: ${result.location.name}（${result.location.country}）`}
          />
          <MapPinMarker
            position={result.guess}
            color="#3b82f6"
            title="あなたの推測地点"
          />
          <GoogleMapPolyline from={result.guess} to={actual} />
          <MapBoundsFitter points={fitPoints} padding={64} maxZoom={13} />
        </Map>

        {/* 凡例バッジ */}
        <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex flex-wrap gap-2">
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
