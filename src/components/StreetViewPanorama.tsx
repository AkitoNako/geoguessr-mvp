"use client";

import { useEffect, useRef, useState } from "react";
import { APIProvider, useMapsLibrary } from "@vis.gl/react-google-maps";
import { AlertTriangle, Compass, RotateCcw } from "lucide-react";
import type { LocationItem } from "@/types/game";

interface StreetViewPanoramaProps {
  location: LocationItem;
  roundNumber: number;
}

function StreetViewCanvas({ location }: { location: LocationItem }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const panoramaRef = useRef<google.maps.StreetViewPanorama | null>(null);
  const streetViewLib = useMapsLibrary("streetView");

  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadPanorama = () => {
    if (!streetViewLib || !containerRef.current) return;

    setStatus("loading");
    setErrorMessage(null);

    const svService = new streetViewLib.StreetViewService();
    const target = { lat: location.lat, lng: location.lng };

    const mountPanorama = (panoPosition: google.maps.LatLngLiteral | google.maps.LatLng) => {
      if (!containerRef.current) return;

      if (!panoramaRef.current) {
        panoramaRef.current = new streetViewLib.StreetViewPanorama(
          containerRef.current,
          {
            position: panoPosition,
            pov: {
              heading: location.heading ?? 0,
              pitch: location.pitch ?? 0,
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
        panoramaRef.current.setPosition(panoPosition);
        panoramaRef.current.setPov({
          heading: location.heading ?? 0,
          pitch: location.pitch ?? 0,
        });
        panoramaRef.current.setZoom(1);
      }

      setStatus("ready");
    };

    svService.getPanorama(
      {
        location: target,
        radius: 150,
        preference: streetViewLib.StreetViewPreference.NEAREST,
        source: streetViewLib.StreetViewSource.OUTDOOR,
      },
      (data, svStatus) => {
        if (
          svStatus === streetViewLib.StreetViewStatus.OK &&
          data?.location?.latLng
        ) {
          mountPanorama(data.location.latLng);
          return;
        }

        // 150mで見つからない場合は1000mまで範囲を広げて再検索
        svService.getPanorama(
          {
            location: target,
            radius: 1000,
            preference: streetViewLib.StreetViewPreference.NEAREST,
          },
          (fallbackData, fallbackStatus) => {
            if (
              fallbackStatus === streetViewLib.StreetViewStatus.OK &&
              fallbackData?.location?.latLng
            ) {
              mountPanorama(fallbackData.location.latLng);
            } else {
              setStatus("error");
              setErrorMessage(
                "この地点のストリートビューを読み込めませんでした。APIキーの設定（Maps JavaScript API の有効化）を確認してください。"
              );
            }
          }
        );
      }
    );
  };

  useEffect(() => {
    loadPanorama();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [streetViewLib, location.id]);

  const handleResetPosition = () => {
    if (!panoramaRef.current) return;
    panoramaRef.current.setPosition({ lat: location.lat, lng: location.lng });
    panoramaRef.current.setPov({
      heading: location.heading ?? 0,
      pitch: location.pitch ?? 0,
    });
    panoramaRef.current.setZoom(1);
  };

  return (
    <div className="relative h-full w-full bg-slate-950">
      <div ref={containerRef} className="h-full w-full" />

      {status === "loading" && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-950/80 backdrop-blur-xs">
          <div className="flex flex-col items-center gap-3 text-slate-200">
            <Compass className="h-8 w-8 animate-spin text-emerald-400" />
            <p className="text-sm font-medium">ストリートビューを読み込み中...</p>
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
            <button
              type="button"
              onClick={loadPanorama}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              <RotateCcw className="h-4 w-4" />
              再読み込み
            </button>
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
}: StreetViewPanoramaProps) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim() ?? "";

  if (!apiKey) {
    return (
      <div className="relative flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950/40 p-6">
        <div className="max-w-lg rounded-2xl border border-slate-700/80 bg-slate-900/90 p-6 text-slate-100 shadow-2xl backdrop-blur-md sm:p-8">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
            <AlertTriangle className="h-3.5 w-3.5" />
            APIキー未設定（プレビューモード）
          </div>
          <h2 className="mb-2 text-xl font-bold text-white">
            Google Maps Street View APIキーを設定してください
          </h2>
          <p className="mb-4 text-sm leading-relaxed text-slate-300">
            プロジェクト直下に{" "}
            <code className="rounded bg-slate-800 px-1.5 py-0.5 text-emerald-300">
              .env.local
            </code>{" "}
            を作成し、以下を設定して開発サーバーを再起動すると、実際のストリートビューが表示されます。
          </p>
          <pre className="mb-4 overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-emerald-300">
            NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=あなたのAPIキー
          </pre>
          <p className="text-xs text-slate-400">
            ※ この状態でも、右下の世界地図にピンを立てて「Guess」ボタンを押すことで、Round{" "}
            {roundNumber} の距離計算・スコア算出・結果表示のフローをそのまま動作確認できます。
          </p>
        </div>
      </div>
    );
  }

  return (
    <APIProvider
      apiKey={apiKey}
      language="ja"
      region="JP"
    >
      <StreetViewCanvas location={location} />
    </APIProvider>
  );
}
