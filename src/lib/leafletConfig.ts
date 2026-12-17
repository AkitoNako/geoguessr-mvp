import L from "leaflet";
import type { MapTileStyle } from "@/types/game";

export const TILE_LAYERS: Record<
  MapTileStyle,
  { url: string; attribution: string; maxZoom: number; label: string }
> = {
  gsi: {
    url: "https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png",
    attribution:
      '<a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noopener noreferrer">地理院タイル</a>',
    maxZoom: 18,
    label: "地理院地図",
  },
  osm: {
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
    maxZoom: 19,
    label: "OSM",
  },
};

/**
 * 推測用の青いピンアイコンを生成する
 */
export function createGuessPinIcon(label?: string): L.DivIcon {
  const inner = label
    ? `<text x="16" y="18" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="700" font-family="system-ui, sans-serif">${label}</text>`
    : `<circle cx="16" cy="14" r="4.5" fill="#ffffff" />`;

  return L.divIcon({
    className: "custom-pin-icon",
    html: `
      <svg xmlns="http://www.w3.org/2000/svg" width="30" height="40" viewBox="0 0 32 42" style="filter: drop-shadow(0 2px 4px rgba(0,0,0,0.45));">
        <path d="M16 1C8.268 1 2 7.268 2 15c0 9.6 12.1 24.1 13.25 25.45a1 1 0 0 0 1.5 0C17.9 39.1 30 24.6 30 15 30 7.268 23.732 1 16 1z" fill="#2563eb" stroke="#ffffff" stroke-width="2" />
        ${inner}
      </svg>
    `,
    iconSize: [30, 40],
    iconAnchor: [15, 39],
    popupAnchor: [0, -34],
  });
}

/**
 * 正解地点用の旗（Flag）アイコンを生成する
 */
export function createFlagPinIcon(label?: string): L.DivIcon {
  const badge = label
    ? `<text x="20" y="16" text-anchor="middle" fill="#ffffff" font-size="10" font-weight="800" font-family="system-ui, sans-serif">${label}</text>`
    : "";

  return L.divIcon({
    className: "custom-pin-icon",
    html: `
      <svg xmlns="http://www.w3.org/2000/svg" width="34" height="40" viewBox="0 0 34 40" style="filter: drop-shadow(0 2px 4px rgba(0,0,0,0.5));">
        <line x1="7" y1="4" x2="7" y2="38" stroke="#111827" stroke-width="3" stroke-linecap="round" />
        <line x1="7" y1="4" x2="7" y2="38" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round" />
        <path d="M8 5 L31 11.5 L8 20 Z" fill="#10b981" stroke="#ffffff" stroke-width="1.6" stroke-linejoin="round" />
        ${badge}
      </svg>
    `,
    iconSize: [34, 40],
    iconAnchor: [7, 38],
    popupAnchor: [8, -32],
  });
}
