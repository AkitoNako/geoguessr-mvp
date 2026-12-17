import type { BestScores, GameMode } from "@/types/game";

const STORAGE_KEY = "geoguessr_free_best_scores_v1";

const DEFAULT_BEST_SCORES: BestScores = {
  world: 0,
  japan: 0,
};

export function loadBestScores(): BestScores {
  if (typeof window === "undefined") return DEFAULT_BEST_SCORES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_BEST_SCORES;
    const parsed = JSON.parse(raw) as Partial<BestScores>;
    return {
      world: typeof parsed.world === "number" ? parsed.world : 0,
      japan: typeof parsed.japan === "number" ? parsed.japan : 0,
    };
  } catch {
    return DEFAULT_BEST_SCORES;
  }
}

export function saveBestScoreIfHigher(
  mode: GameMode,
  score: number
): { scores: BestScores; isNewRecord: boolean } {
  const current = loadBestScores();
  const isNewRecord = score > current[mode];
  if (!isNewRecord) {
    return { scores: current, isNewRecord: false };
  }

  const next: BestScores = {
    ...current,
    [mode]: score,
  };

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // localStorage が無効な環境でもアプリを継続動作させる
    }
  }

  return { scores: next, isNewRecord: true };
}
