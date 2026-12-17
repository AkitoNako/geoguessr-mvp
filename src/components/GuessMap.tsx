"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { ChevronDown, ChevronUp, Layers, Maximize2, Minimize2 } from "lucide-react";
import { createGuessPinIcon, TILE_LAYERS } from "@/lib/leafletConfig";
import type { GameMode, LatLng, MapTileStyle } from "@/types/game";

interface GuessMapProps {
  mode: GameMode;
  guess: LatLng | null;
  lastRoundScore: number;
  totalScore: number;
  currentRound: number;
  totalRounds: number;
  onSelectGuess: (coords: LatLng) => void;
  onSubmitGuess: () => void;
}

export default function GuessMap({
  mode,
  guess,
  lastRoundScore,
  totalScore,
  currentRound,
  totalRounds,
  onSelectGuess,
  onSubmitGuess,
}: GuessMapProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [tileStyle, setTileStyle] = useState<MapTileStyle>(
    mode === "japan" ? "gsi" : "osm"
  );

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const onSelectGuessRef = useRef(onSelectGuess);
  const onSubmitGuessRef = useRef(onSubmitGuess);

  useEffect(() => {
    onSelectGuessRef.current = onSelectGuess;
  }, [onSelectGuess]);

  useEffect(() => {
    onSubmitGuessRef.current = onSubmitGuess;
  }, [onSubmitGuess]);

  // スペースキーで Make guess を実行（ピン配置済み時のみ）
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code !== "Space" || !guess) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "BUTTON") return;
      e.preventDefault();
      onSubmitGuessRef.current();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [guess]);

  // Leaflet マップの初期化
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapRef.current) return;

    const initialCenter: L.LatLngExpression =
      mode === "japan" ? [36.5, 138.0] : [20, 10];
    const initialZoom = mode === "japan" ? 5 : 2;

    const map = L.map(container, {
      center: initialCenter,
      zoom: initialZoom,
      minZoom: 1,
      maxZoom: 18,
      worldCopyJump: true,
      zoomControl: false,
      scrollWheelZoom: true,
    });

    L.control.zoom({ position: "bottomright" }).addTo(map);

    map.on("click", (e: L.LeafletMouseEvent) => {
      const wrapped = e.latlng.wrap();
      onSelectGuessRef.current({ lat: wrapped.lat, lng: wrapped.lng });
    });

    mapRef.current = map;

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
    });
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      markerRef.current = null;
    };
  }, [mode]);

  // タイルレイヤーの切り替え（地理院地図 / OpenStreetMap）
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      tileLayerRef.current.remove();
    }

    const cfg = TILE_LAYERS[tileStyle];
    tileLayerRef.current = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: cfg.maxZoom,
    }).addTo(map);
  }, [tileStyle]);

  // 推測ピンの更新
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!guess) {
      if (markerRef.current) {
        markerRef.current.remove();
        markerRef.current = null;
      }
      return;
    }

    if (!markerRef.current) {
      markerRef.current = L.marker([guess.lat, guess.lng], {
        icon: createGuessPinIcon(),
      }).addTo(map);
    } else {
      markerRef.current.setLatLng([guess.lat, guess.lng]);
    }
  }, [guess]);

  // パネルサイズ変更・展開後に地図サイズを再計算
  useEffect(() => {
    if (isCollapsed) return;
    const timer = setTimeout(() => {
      mapRef.current?.invalidateSize({ animate: false });
    }, 200);
    return () => clearTimeout(timer);
  }, [isExpanded, isCollapsed]);

  return (
    <aside
      className={[
        "absolute top-3 right-3 z-20 flex flex-col overflow-hidden rounded-md border-2 border-white bg-white text-slate-900 shadow-2xl transition-all duration-200",
        isCollapsed
          ? "w-[220px] sm:w-[250px]"
          : isExpanded
            ? "w-[calc(100vw-24px)] sm:w-[540px] lg:w-[640px]"
            : "w-[250px] sm:w-[320px] md:w-[360px]",
      ].join(" ")}
    >
      {/* パネル上部: 解答用マップ */}
      <div
        className={[
          "relative w-full overflow-hidden bg-slate-200 transition-all duration-200",
          isCollapsed
            ? "h-0"
            : isExpanded
              ? "h-[320px] sm:h-[400px] lg:h-[440px]"
              : "h-[180px] sm:h-[220px]",
        ].join(" ")}
      >
        <div ref={mapContainerRef} className="h-full w-full cursor-crosshair" />

        {/* マップ左上: 拡大／縮小ボタン */}
        {!isCollapsed && (
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            title={isExpanded ? "地図を縮小" : "地図を拡大"}
            aria-label={isExpanded ? "地図を縮小" : "地図を拡大"}
            className="absolute top-2 left-2 z-[400] flex h-7 w-7 items-center justify-center rounded border border-slate-300 bg-white/95 text-slate-700 shadow transition hover:bg-slate-100"
          >
            {isExpanded ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </button>
        )}

        {/* マップ右上: 日本モード時は 地理院地図 / OSM 切替ボタン */}
        {!isCollapsed && mode === "japan" && (
          <button
            type="button"
            onClick={() =>
              setTileStyle((prev) => (prev === "gsi" ? "osm" : "gsi"))
            }
            title="地図タイルを切り替え（地理院地図 / OpenStreetMap）"
            className="absolute top-2 right-2 z-[400] inline-flex items-center gap-1 rounded border border-slate-300 bg-white/95 px-2 py-1 text-[11px] font-bold text-slate-700 shadow transition hover:bg-slate-100"
          >
            <Layers className="h-3 w-3 text-emerald-600" />
            {TILE_LAYERS[tileStyle].label}
          </button>
        )}
      </div>

      {/* マップ下端の折りたたみトグル ▲ / ▼ */}
      <button
        type="button"
        onClick={() => setIsCollapsed((prev) => !prev)}
        title={isCollapsed ? "地図を展開する" : "地図を折りたたむ"}
        aria-label={isCollapsed ? "地図を展開する" : "地図を折りたたむ"}
        className="flex h-5 w-full items-center justify-center border-y border-slate-200 bg-slate-100 text-slate-600 transition hover:bg-slate-200"
      >
        {isCollapsed ? (
          <ChevronDown className="h-3.5 w-3.5" />
        ) : (
          <ChevronUp className="h-3.5 w-3.5" />
        )}
      </button>

      {/* マップ直下: Make guess ボタン */}
      <div className="bg-white px-2.5 pt-2 pb-1.5">
        <button
          type="button"
          disabled={!guess}
          onClick={onSubmitGuess}
          className="w-full rounded bg-emerald-600 py-2 text-xs font-extrabold tracking-wide text-white shadow-xs transition hover:bg-emerald-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 sm:text-sm"
        >
          Make guess
        </button>
      </div>

      {/* ボタン直下: 白背景スコア表示エリア */}
      <div className="space-y-0.5 bg-white px-3 pt-1 pb-2.5 text-xs text-slate-700">
        <div className="flex items-center justify-between">
          <span className="text-slate-500">Last round points:</span>
          <strong className="font-bold text-slate-900">
            {lastRoundScore.toLocaleString()}
          </strong>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-slate-500">Total points:</span>
          <strong className="font-bold text-slate-900">
            {totalScore.toLocaleString()}
          </strong>
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 pt-1">
          <span className="font-semibold text-slate-600">
            Round: {currentRound}/{totalRounds}
          </span>
          {guess && (
            <span className="text-[10px] text-slate-400">Spaceキーでも確定可</span>
          )}
        </div>
      </div>
    </aside>
  );
}
