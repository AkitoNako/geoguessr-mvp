"use client";

import { useEffect } from "react";
import { useMap, useMapsLibrary } from "@vis.gl/react-google-maps";
import type { LatLng } from "@/types/game";

interface GoogleMapPolylineProps {
  from: LatLng;
  to: LatLng;
  color?: string;
  weight?: number;
}

/**
 * Google Maps 上に2点間を結ぶ大圏破線（geodesic dashed polyline）を描画する
 */
export default function GoogleMapPolyline({
  from,
  to,
  color = "#f59e0b",
  weight = 3,
}: GoogleMapPolylineProps) {
  const map = useMap();
  const mapsLib = useMapsLibrary("maps");

  const fromLat = from.lat;
  const fromLng = from.lng;
  const toLat = to.lat;
  const toLng = to.lng;

  useEffect(() => {
    if (!map || !mapsLib) return;

    const lineSymbol: google.maps.Symbol = {
      path: "M 0,-1 0,1",
      strokeOpacity: 0.95,
      strokeColor: color,
      strokeWeight: weight,
      scale: 3,
    };

    const polyline = new mapsLib.Polyline({
      path: [
        { lat: fromLat, lng: fromLng },
        { lat: toLat, lng: toLng },
      ],
      geodesic: true,
      strokeOpacity: 0,
      icons: [
        {
          icon: lineSymbol,
          offset: "0",
          repeat: "14px",
        },
      ],
      map,
    });

    return () => {
      polyline.setMap(null);
    };
  }, [map, mapsLib, fromLat, fromLng, toLat, toLng, color, weight]);

  return null;
}
