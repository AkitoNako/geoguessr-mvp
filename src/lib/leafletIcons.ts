import L from "leaflet";

/**
 * Leafletのデフォルト画像パス問題を避けるため、SVGベースのカスタムピンを生成する
 */
export function createPinIcon(color: string, label?: string): L.DivIcon {
  const badge = label
    ? `<text x="16" y="18" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="700" font-family="system-ui, sans-serif">${label}</text>`
    : `<circle cx="16" cy="14" r="4.5" fill="#ffffff" />`;

  return L.divIcon({
    className: "custom-pin-icon",
    html: `
      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="42" viewBox="0 0 32 42" style="filter: drop-shadow(0 3px 4px rgba(0,0,0,0.45));">
        <path d="M16 1C8.268 1 2 7.268 2 15c0 9.6 12.1 24.1 13.25 25.45a1 1 0 0 0 1.5 0C17.9 39.1 30 24.6 30 15 30 7.268 23.732 1 16 1z" fill="${color}" stroke="#ffffff" stroke-width="2" />
        ${badge}
      </svg>
    `,
    iconSize: [32, 42],
    iconAnchor: [16, 41],
    popupAnchor: [0, -36],
  });
}

export const OSM_TILE_URL = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
export const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
