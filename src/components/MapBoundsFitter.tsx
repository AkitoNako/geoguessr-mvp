"use client";

import { useEffect } from "react";
import { useMap, useMapsLibrary } from "@vis.gl/react-google-maps";
import type { LatLng } from "@/types/game";

interface MapBoundsFitterProps {
  points: LatLng[];
  padding?: number;
  maxZoom?: number;
  fitTrigger?: number | string | null;
}

/**
 * 指定された座標群がすべて収まるように Google Maps の表示領域を自動調整する
 */
export default function MapBoundsFitter({
  points,
  padding = 64,
  maxZoom = 13,
  fitTrigger,
}: MapBoundsFitterProps) {
  const map = useMap();
  const coreLib = useMapsLibrary("core");

  useEffect(() => {
    if (!map || !coreLib || points.length === 0) return;

    const bounds = new coreLib.LatLngBounds();
    points.forEach((pt) => bounds.extend(pt));

    map.fitBounds(bounds, padding);

    const listener = coreLib.event.addListenerOnce(map, "idle", () => {
      const currentZoom = map.getZoom();
      if (currentZoom !== undefined && currentZoom > maxZoom) {
        map.setZoom(maxZoom);
      }
    });

    return () => {
      coreLib.event.removeListener(listener);
    };
  }, [map, coreLib, points, padding, maxZoom, fitTrigger]);

  return null;
}
