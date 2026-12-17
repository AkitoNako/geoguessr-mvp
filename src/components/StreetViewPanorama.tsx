"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useMapsLibrary } from "@vis.gl/react-google-maps";
import { AlertTriangle, Compass, RefreshCw, RotateCcw } from "lucide-react";
import type { LatLng, LocationItem } from "@/types/game";

const MAX_AUTO_FALLBACK_RETRIES = 5;

interface StreetViewPanoramaProps {
  location: LocationItem;
  roundNumber: number;
  hasApiKey: boolean;
  onFallbackLocation: () => boolean;
  onSnapLocation: (coords: LatLng) => void;
}

function StreetViewCanvas({
  location,
  onFallbackLocation,
  onSnapLocation,
}: {
  location: LocationItem;
  onFallbackLocation: () => boolean;
  onSnapLocation: (coords: LatLng) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const panoramaRef = useRef<google.maps.StreetViewPanorama | null>(null);
  const retryCountRef = useRef(0);
  const snappedPositionRef = useRef<LatLng>({
    lat: location.lat,
    lng: location.lng,
  });
  const streetViewLib = useMapsLibrary("streetView");

  const [status, setStatus] = useState<"loading" | "fallback" | "ready" | "error">(
    "loading"
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const onFallbackRef = useRef(onFallbackLocation);
  const onSnapRef = useRef(onSnapLocation);
  const locationRef = useRef(location);

  useEffect(() => {
    onFallbackRef.current = onFallbackLocation;
  }, [onFallbackLocation]);

  useEffect(() => {
    onSnapRef.current = onSnapLocation;
  }, [onSnapLocation]);

  useEffect(() => {
    locationRef.current = location;
  }, [location]);

  const loadPanorama = useCallback(
    (targetLocationId: string) => {
      if (!streetViewLib || !containerRef.current || !targetLocationId) return;

      const currentLoc = locationRef.current;
    setStatus("loading");
    setErrorMessage(null);

    let cancelled = false;
    const svService = new streetViewLib.StreetViewService();
    const target = { lat: currentLoc.lat, lng: currentLoc.lng };

    const mountPanorama = (panoLatLng: google.maps.LatLng) => {
      if (cancelled || !containerRef.current) return;

      retryCountRef.current = 0;
      const snapped = { lat: panoLatLng.lat(), lng: panoLatLng.lng() };
      snappedPositionRef.current = snapped;
      onSnapRef.current(snapped);

      if (!panoramaRef.current) {
        panoramaRef.current = new streetViewLib.StreetViewPanorama(
          containerRef.current,
          {
            position: panoLatLng,
            pov: {
              heading: currentLoc.heading ?? 0,
              pitch: currentLoc.pitch ?? 0,
            },
            zoom: 1,
            // 移動・回転・ズームは許可
            linksControl: true,
            clickToGo: true,
            panControl: true,
            zoomControl: true,
            scrollwheel: true,
            // ネタバレ防止（住所・道路名ラベル等を非表示）
            addressControl: false,
            showRoadLabels: false,
            enableCloseButton: false,
            fullscreenControl: false,
            motionTracking: false,
            motionTrackingControl: false,
          }
        );
      } else {
        panoramaRef.current.setPosition(panoLatLng);
        panoramaRef.current.setPov({
          heading: currentLoc.heading ?? 0,
          pitch: currentLoc.pitch ?? 0,
        });
        panoramaRef.current.setZoom(1);
      }

      setStatus("ready");
    };

    const handleMissingPanorama = () => {
      if (cancelled) return;

      if (retryCountRef.current < MAX_AUTO_FALLBACK_RETRIES) {
        retryCountRef.current += 1;
        setStatus("fallback");
        const replaced = onFallbackRef.current();
        if (replaced) {
          return;
        }
      }

      setStatus("error");
      setErrorMessage(
        "周辺のストリートビューが見つかりませんでした。APIキーの設定（Maps JavaScript API の有効化）を確認するか、別の地点を引き直してください。"
      );
    };

    // 1段階目: 半径150m以内の屋外パノラマを検索
    svService.getPanorama(
      {
        location: target,
        radius: 150,
        preference: streetViewLib.StreetViewPreference.NEAREST,
        source: streetViewLib.StreetViewSource.OUTDOOR,
      },
      (data, svStatus) => {
        if (cancelled) return;
        if (
          svStatus === streetViewLib.StreetViewStatus.OK &&
          data?.location?.latLng
        ) {
          mountPanorama(data.location.latLng);
          return;
        }

        // 2段階目: 半径500m以内の最寄りパノラマを検索
        svService.getPanorama(
          {
            location: target,
            radius: 500,
            preference: streetViewLib.StreetViewPreference.NEAREST,
          },
          (fallbackData, fallbackStatus) => {
            if (cancelled) return;
            if (
              fallbackStatus === streetViewLib.StreetViewStatus.OK &&
              fallbackData?.location?.latLng
            ) {
              mountPanorama(fallbackData.location.latLng);
            } else {
              // 500m以内でも見つからなければ自動で別の地点を引き直す
              handleMissingPanorama();
            }
          }
        );
      }
    );

    return () => {
      cancelled = true;
    };
  }, [streetViewLib]);

  useEffect(() => {
    const cleanup = loadPanorama(location.id);
    return () => {
      cleanup?.();
    };
  }, [loadPanorama, location.id]);

  const handleResetPosition = () => {
    if (!panoramaRef.current) return;
    panoramaRef.current.setPosition(snappedPositionRef.current);
    panoramaRef.current.setPov({
      heading: location.heading ?? 0,
      pitch: location.pitch ?? 0,
    });
    panoramaRef.current.setZoom(1);
  };

  const handleManualFallback = () => {
    retryCountRef.current = 0;
    onFallbackRef.current();
  };

  return (
    <div className="relative h-full w-full bg-slate-950">
      <div ref={containerRef} className="h-full w-full" />

      {(status === "loading" || status === "fallback") && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-950/80 backdrop-blur-xs">
          <div className="flex flex-col items-center gap-3 text-slate-200">
            <Compass className="h-8 w-8 animate-spin text-emerald-400" />
            <p className="text-sm font-medium">
              {status === "fallback"
                ? "ストリートビュー未対応地点のため、別の地点を自動で検索中..."
                : "ストリートビューを読み込み中..."}
            </p>
          </div>
        </div>
      )}

      {status === "error" && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950/90 p-6">
          <div className="max-w-md rounded-2xl border border-amber-500/40 bg-slate-900 p-6 text-center shadow-2xl">
            <AlertTriangle className="mx-auto mb-3 h-10 w-10 text-amber-400" />
            <h2 className="mb-2 text-lg font-bold text-white">
              ストリートビューを表示できません
            </h2>
            <p className="mb-4 text-sm text-slate-300">{errorMessage}</p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => loadPanorama(location.id)}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-600"
              >
                <RotateCcw className="h-4 w-4" />
                再読み込み
              </button>
              <button
                type="button"
                onClick={handleManualFallback}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
              >
                <RefreshCw className="h-4 w-4" />
                別の地点を引く
              </button>
            </div>
          </div>
        </div>
      )}

      {status === "ready" && (
        <button
          type="button"
          onClick={handleResetPosition}
          title="スタート地点に戻る"
          className="absolute bottom-6 left-4 z-10 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-900/85 px-3.5 py-2 text-xs font-medium text-slate-100 shadow-lg backdrop-blur-md transition hover:bg-slate-800 sm:bottom-6 sm:left-6"
        >
          <RotateCcw className="h-3.5 w-3.5 text-emerald-400" />
          開始地点へ戻る
        </button>
      )}
    </div>
  );
}

export default function StreetViewPanorama({
  location,
  roundNumber,
  hasApiKey,
  onFallbackLocation,
  onSnapLocation,
}: StreetViewPanoramaProps) {
  if (!hasApiKey) {
    return (
      <div className="relative flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950/40 p-6">
        <div className="max-w-lg rounded-2xl border border-slate-700/80 bg-slate-900/90 p-6 text-slate-100 shadow-2xl backdrop-blur-md sm:p-8">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
            <AlertTriangle className="h-3.5 w-3.5" />
            APIキー未設定（セットアップ案内）
          </div>
          <h2 className="mb-2 text-xl font-bold text-white">
            Google Maps APIキーを設定してください
          </h2>
          <p className="mb-4 text-sm leading-relaxed text-slate-300">
            プロジェクト直下に{" "}
            <code className="rounded bg-slate-800 px-1.5 py-0.5 text-emerald-300">
              .env.local
            </code>{" "}
            を作成し、以下を設定して開発サーバーを再起動すると、ストリートビューと Google マップ（解答用地図）が表示されます。
          </p>
          <pre className="mb-4 overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-emerald-300">
            NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=あなたのAPIキー
          </pre>
          <p className="text-xs text-slate-400">
            現在 Round {roundNumber} の準備が完了しています。Google Cloud Console で Maps JavaScript API を有効化したキーを設定してください。
          </p>
        </div>
      </div>
    );
  }

  return (
    <StreetViewCanvas
      location={location}
      onFallbackLocation={onFallbackLocation}
      onSnapLocation={onSnapLocation}
    />
  );
}
