import japanLocationsJson from "@/data/japanLocations.json";
import worldLocationsJson from "@/data/worldLocations.json";
import type { GameMode, LocationItem } from "@/types/game";

/**
 * 世界モード用の座標リスト（300地点）
 */
export const PRESET_LOCATIONS: LocationItem[] =
  worldLocationsJson as LocationItem[];

/**
 * 日本国内限定モード用の座標リスト（47都道府県網羅・200地点）
 */
export const JAPAN_PRESET_LOCATIONS: LocationItem[] =
  japanLocationsJson as LocationItem[];

export function getLocationPool(mode: GameMode): LocationItem[] {
  return mode === "japan" ? JAPAN_PRESET_LOCATIONS : PRESET_LOCATIONS;
}

/**
 * Fisher-Yatesシャッフルで重複なく指定件数の地点をランダム抽出する
 */
export function pickRandomLocations(
  count: number,
  mode: GameMode = "world"
): LocationItem[] {
  const pool = [...getLocationPool(mode)];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(count, pool.length));
}

/**
 * Street View 未対応時のフォールバック用に、既出IDを除いた未使用プールから別地点を1件ランダム抽出する
 */
export function pickReplacementLocation(
  mode: GameMode,
  excludeIds: ReadonlySet<string>
): LocationItem | null {
  const candidates = getLocationPool(mode).filter(
    (loc) => !excludeIds.has(loc.id)
  );
  if (candidates.length === 0) return null;
  const idx = Math.floor(Math.random() * candidates.length);
  return candidates[idx] ?? null;
}
