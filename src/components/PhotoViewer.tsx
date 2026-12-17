"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  Minus,
  Plus,
  RefreshCw,
  RotateCcw,
} from "lucide-react";
import type { LocationItem } from "@/types/game";

const MAX_FALLBACK_RETRIES = 6;

interface PhotoViewerProps {
  location: LocationItem;
  onFallbackLocation: () => boolean;
}

export default function PhotoViewer({
  location,
  onFallbackLocation,
}: PhotoViewerProps) {
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [zoom, setZoom] = useState(1.15);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const dragStartRef = useRef({ x: 0, y: 0, ox: 0, oy: 0 });
  const retryCountRef = useRef(0);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const onFallbackRef = useRef(onFallbackLocation);

  useEffect(() => {
    onFallbackRef.current = onFallbackLocation;
  }, [onFallbackLocation]);

  // 地点切り替え時に表示位置・ズームをリセット
  useEffect(() => {
    setStatus("loading");
    setZoom(location.isPanorama ? 1.5 : 1.12);
    setOffset({ x: 0, y: 0 });
  }, [location.id, location.isPanorama]);

  const clampZoom = (val: number) => Math.min(4.5, Math.max(1, val));

  const clampOffset = useCallback(
    (nextX: number, nextY: number, currentZoom: number) => {
      const container = containerRef.current;
      if (!container) return { x: nextX, y: nextY };
      const maxX = Math.max(80, (container.clientWidth * (currentZoom - 0.6)) / 2);
      const maxY = Math.max(60, (container.clientHeight * (currentZoom - 0.7)) / 2);

      // 360度パノラマは横方向に広く移動可能にする
      const horizontalLimit = location.isPanorama ? maxX * 2.2 : maxX;
      return {
        x: Math.max(-horizontalLimit, Math.min(horizontalLimit, nextX)),
        y: Math.max(-maxY, Math.min(maxY, nextY)),
      };
    },
    [location.isPanorama]
  );

  const handleZoomBy = useCallback(
    (delta: number) => {
      setZoom((prev) => {
        const next = clampZoom(Number((prev + delta).toFixed(2)));
        setOffset((o) => clampOffset(o.x, o.y, next));
        return next;
      });
    },
    [clampOffset]
  );

  const handlePanBy = useCallback(
    (dx: number, dy: number) => {
      setOffset((prev) => clampOffset(prev.x + dx, prev.y + dy, zoom));
    },
    [clampOffset, zoom]
  );

  const handleResetView = useCallback(() => {
    setZoom(location.isPanorama ? 1.5 : 1.12);
    setOffset({ x: 0, y: 0 });
  }, [location.isPanorama]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      ox: offset.x,
      oy: offset.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setOffset(
      clampOffset(
        dragStartRef.current.ox + dx,
        dragStartRef.current.oy + dy,
        zoom
      )
    );
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.25 : -0.25;
    handleZoomBy(delta);
  };

  const handleImageLoad = () => {
    retryCountRef.current = 0;
    setStatus("ready");
  };

  const handleImageError = () => {
    if (retryCountRef.current < MAX_FALLBACK_RETRIES) {
      retryCountRef.current += 1;
      const replaced = onFallbackRef.current();
      if (replaced) {
        setStatus("loading");
        return;
      }
    }
    setStatus("error");
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onWheel={handleWheel}
      className={[
        "relative h-full w-full overflow-hidden bg-slate-950 select-none touch-none",
        isDragging ? "cursor-grabbing" : "cursor-grab",
      ].join(" ")}
    >
      {/* 風景画像（360°パノラマ時は横長ワイド表示＋シームレスドラッグ、通常写真は全面パン＆ズーム） */}
      <div
        className="flex h-full w-full items-center justify-center transition-transform duration-75 ease-out"
        style={{
          transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${zoom})`,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={location.imageUrl}
          src={location.imageUrl}
          alt="出題地点の風景"
          draggable={false}
          referrerPolicy="no-referrer"
          onLoad={handleImageLoad}
          onError={handleImageError}
          className={[
            "pointer-events-none select-none",
            location.isPanorama
              ? "h-full w-auto max-w-none object-cover"
              : "h-full w-full object-cover",
          ].join(" ")}
        />
      </div>

      {/* 読み込み中オーバーレイ */}
      {status === "loading" && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-slate-950/75 backdrop-blur-xs">
          <div className="flex flex-col items-center gap-3 text-slate-200">
            <Compass className="h-8 w-8 animate-spin text-emerald-400" />
            <p className="text-sm font-medium">風景を読み込み中...</p>
          </div>
        </div>
      )}

      {/* 万一の読み込みエラー時 */}
      {status === "error" && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-950/90 p-6">
          <div className="max-w-sm rounded-xl border border-slate-700 bg-slate-900 p-6 text-center shadow-2xl">
            <p className="mb-4 text-sm text-slate-200">
              画像の読み込みに失敗しました。別の地点を引き直してください。
            </p>
            <button
              type="button"
              onClick={() => {
                retryCountRef.current = 0;
                onFallbackRef.current();
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
            >
              <RefreshCw className="h-4 w-4" />
              別の地点を引く
            </button>
          </div>
        </div>
      )}

      {/* 左上: クラシック風 視点操作 & ズームコントロール */}
      <div
        onPointerDown={(e) => e.stopPropagation()}
        className="absolute top-3 left-3 z-20 flex flex-col items-center gap-2"
      >
        {/* 方向パッド */}
        <div className="grid grid-cols-3 gap-0.5 rounded-lg border border-black/25 bg-white/90 p-1 shadow-md backdrop-blur-xs">
          <div />
          <button
            type="button"
            onClick={() => handlePanBy(0, 90)}
            title="上を見る"
            aria-label="上を見る"
            className="flex h-7 w-7 items-center justify-center rounded text-slate-700 transition hover:bg-slate-200 active:bg-slate-300"
          >
            <ChevronUp className="h-4 w-4" />
          </button>
          <div />
          <button
            type="button"
            onClick={() => handlePanBy(120, 0)}
            title="左を見る"
            aria-label="左を見る"
            className="flex h-7 w-7 items-center justify-center rounded text-slate-700 transition hover:bg-slate-200 active:bg-slate-300"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleResetView}
            title="視点をリセット"
            aria-label="視点をリセット"
            className="flex h-7 w-7 items-center justify-center rounded text-slate-700 transition hover:bg-slate-200 active:bg-slate-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handlePanBy(-120, 0)}
            title="右を見る"
            aria-label="右を見る"
            className="flex h-7 w-7 items-center justify-center rounded text-slate-700 transition hover:bg-slate-200 active:bg-slate-300"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <div />
          <button
            type="button"
            onClick={() => handlePanBy(0, -90)}
            title="下を見る"
            aria-label="下を見る"
            className="flex h-7 w-7 items-center justify-center rounded text-slate-700 transition hover:bg-slate-200 active:bg-slate-300"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
          <div />
        </div>

        {/* ズームコントロール */}
        <div className="flex flex-col overflow-hidden rounded-lg border border-black/25 bg-white/90 shadow-md backdrop-blur-xs">
          <button
            type="button"
            onClick={() => handleZoomBy(0.35)}
            title="ズームイン"
            aria-label="ズームイン"
            className="flex h-8 w-8 items-center justify-center border-b border-slate-200 text-slate-800 transition hover:bg-slate-200 active:bg-slate-300"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => handleZoomBy(-0.35)}
            title="ズームアウト"
            aria-label="ズームアウト"
            className="flex h-8 w-8 items-center justify-center text-slate-800 transition hover:bg-slate-200 active:bg-slate-300"
          >
            <Minus className="h-4 w-4" />
          </button>
        </div>

        {location.isPanorama && (
          <span className="rounded-full border border-white/20 bg-slate-900/80 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-emerald-300 shadow backdrop-blur-xs">
            360° PANO
          </span>
        )}
      </div>

      {/* 左下: Wikimedia Commons クレジット（地名ネタバレなしで帰属表示） */}
      {location.attribution && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute bottom-2 left-2 z-20 max-w-[260px] truncate rounded bg-black/55 px-2 py-0.5 text-[10px] text-slate-200 backdrop-blur-xs"
        >
          Photo:{" "}
          {location.commonsPageUrl ? (
            <a
              href={location.commonsPageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-white"
            >
              {location.attribution}
            </a>
          ) : (
            location.attribution
          )}
        </div>
      )}
    </div>
  );
}
