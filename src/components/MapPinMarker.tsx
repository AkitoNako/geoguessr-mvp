"use client";

import { AdvancedMarker } from "@vis.gl/react-google-maps";
import type { LatLng } from "@/types/game";

interface MapPinMarkerProps {
  position: LatLng;
  color: string;
  label?: string;
  title?: string;
}

export default function MapPinMarker({
  position,
  color,
  label,
  title,
}: MapPinMarkerProps) {
  return (
    <AdvancedMarker position={position} title={title}>
      <div className="pointer-events-none -translate-y-0.5 select-none">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="32"
          height="42"
          viewBox="0 0 32 42"
          style={{ filter: "drop-shadow(0 3px 4px rgba(0,0,0,0.45))" }}
        >
          <path
            d="M16 1C8.268 1 2 7.268 2 15c0 9.6 12.1 24.1 13.25 25.45a1 1 0 0 0 1.5 0C17.9 39.1 30 24.6 30 15 30 7.268 23.732 1 16 1z"
            fill={color}
            stroke="#ffffff"
            strokeWidth="2"
          />
          {label ? (
            <text
              x="16"
              y="18"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="11"
              fontWeight="700"
              fontFamily="system-ui, sans-serif"
            >
              {label}
            </text>
          ) : (
            <circle cx="16" cy="14" r="4.5" fill="#ffffff" />
          )}
        </svg>
      </div>
    </AdvancedMarker>
  );
}
