export interface LatLng {
  lat: number;
  lng: number;
}

export interface LocationItem {
  id: string;
  name: string;
  country: string;
  region: string;
  lat: number;
  lng: number;
  imageUrl: string;
  commonsPageUrl?: string;
  isPanorama?: boolean;
  attribution?: string;
}

export interface RoundResult {
  roundNumber: number;
  location: LocationItem;
  guess: LatLng;
  distanceKm: number;
  score: number;
}

export type GameMode = "world" | "japan";

export type MapTileStyle = "gsi" | "osm";

export type GamePhase = "menu" | "playing" | "round_result" | "final_result";

export interface BestScores {
  world: number;
  japan: number;
}

export const TOTAL_ROUNDS = 5;
export const MAX_SCORE_PER_ROUND = 5000;
export const MAX_TOTAL_SCORE = TOTAL_ROUNDS * MAX_SCORE_PER_ROUND;
