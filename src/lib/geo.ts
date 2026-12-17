import type { GameMode, LatLng } from "@/types/game";
import { MAX_SCORE_PER_ROUND } from "@/types/game";

const EARTH_RADIUS_KM = 6371;
const PERFECT_DISTANCE_THRESHOLD_KM = 0.15; // 150m以内は5,000点満点
const WORLD_SCORE_DECAY_SCALE_KM = 2000;
const JAPAN_SCORE_DECAY_SCALE_KM = 400;

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * Haversine公式を用いて2点間の球面距離（km）を算出する
 */
export function calculateDistanceKm(pointA: LatLng, pointB: LatLng): number {
  const dLat = toRadians(pointB.lat - pointA.lat);
  const dLng = toRadians(pointB.lng - pointA.lng);

  const lat1 = toRadians(pointA.lat);
  const lat2 = toRadians(pointB.lat);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);

  const a =
    sinDLat * sinDLat +
    Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return EARTH_RADIUS_KM * c;
}

/**
 * 距離（km）からスコア（0〜5,000点）を算出する
 * 日本国内限定モードでは国土スケールに合わせた減衰係数を使用
 */
export function calculateScore(
  distanceKm: number,
  mode: GameMode = "world"
): number {
  if (distanceKm <= PERFECT_DISTANCE_THRESHOLD_KM) {
    return MAX_SCORE_PER_ROUND;
  }

  const decayScaleKm =
    mode === "japan" ? JAPAN_SCORE_DECAY_SCALE_KM : WORLD_SCORE_DECAY_SCALE_KM;

  const raw = Math.round(
    MAX_SCORE_PER_ROUND * Math.exp(-distanceKm / decayScaleKm)
  );
  return Math.max(0, Math.min(MAX_SCORE_PER_ROUND, raw));
}

/**
 * 距離を見やすい文字列にフォーマットする
 */
export function formatDistance(distanceKm: number): string {
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000).toLocaleString()} m`;
  }
  if (distanceKm < 10) {
    return `${distanceKm.toFixed(2)} km`;
  }
  return `${Math.round(distanceKm).toLocaleString()} km`;
}
