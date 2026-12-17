"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  pickRandomLocations,
  pickReplacementLocation,
} from "@/data/locations";
import { calculateDistanceKm, calculateScore } from "@/lib/geo";
import {
  TOTAL_ROUNDS,
  type GameMode,
  type GamePhase,
  type LatLng,
  type LocationItem,
  type RoundResult,
} from "@/types/game";

export function useGameState() {
  const [mode, setMode] = useState<GameMode>("world");
  const [locations, setLocations] = useState<LocationItem[]>([]);
  const [currentRoundIndex, setCurrentRoundIndex] = useState(0);
  const [guess, setGuess] = useState<LatLng | null>(null);
  const [results, setResults] = useState<RoundResult[]>([]);
  const [phase, setPhase] = useState<GamePhase>("playing");
  const [gameKey, setGameKey] = useState(0);

  // そのゲーム内で選出・試行済みの地点IDを記録（重複・無限ループ防止）
  const usedLocationIdsRef = useRef<Set<string>>(new Set());

  const startFreshGame = useCallback((targetMode: GameMode) => {
    const picked = pickRandomLocations(TOTAL_ROUNDS, targetMode);
    usedLocationIdsRef.current = new Set(picked.map((loc) => loc.id));
    setLocations(picked);
    setCurrentRoundIndex(0);
    setGuess(null);
    setResults([]);
    setPhase("playing");
    setGameKey((prev) => prev + 1);
  }, []);

  // Hydration mismatchを避けるためクライアント側で初期ランダム出題を行う
  useEffect(() => {
    startFreshGame("world");
  }, [startFreshGame]);

  const currentLocation = locations[currentRoundIndex] ?? null;
  const currentRoundNumber = currentRoundIndex + 1;
  const latestResult = results[results.length - 1] ?? null;

  const totalScore = useMemo(
    () => results.reduce((sum, r) => sum + r.score, 0),
    [results]
  );

  /**
   * Street View パノラマが存在しない場合に、未使用プールから別地点を自動引き直しする
   */
  const replaceCurrentLocation = useCallback((): boolean => {
    const replacement = pickReplacementLocation(
      mode,
      usedLocationIdsRef.current
    );
    if (!replacement) return false;

    usedLocationIdsRef.current.add(replacement.id);
    setLocations((prev) =>
      prev.map((loc, idx) => (idx === currentRoundIndex ? replacement : loc))
    );
    setGuess(null);
    return true;
  }, [mode, currentRoundIndex]);

  /**
   * StreetViewService が返した実パノラマ座標に現在ラウンドの正解座標をスナップする
   */
  const snapCurrentLocation = useCallback(
    (snapped: LatLng) => {
      setLocations((prev) =>
        prev.map((loc, idx) =>
          idx === currentRoundIndex
            ? { ...loc, lat: snapped.lat, lng: snapped.lng }
            : loc
        )
      );
    },
    [currentRoundIndex]
  );

  const submitGuess = useCallback(() => {
    if (!currentLocation || !guess || phase !== "playing") return;

    const distanceKm = calculateDistanceKm(
      { lat: currentLocation.lat, lng: currentLocation.lng },
      guess
    );
    const score = calculateScore(distanceKm, mode);

    const roundResult: RoundResult = {
      roundNumber: currentRoundIndex + 1,
      location: currentLocation,
      guess,
      distanceKm,
      score,
    };

    setResults((prev) => [...prev, roundResult]);
    setPhase("round_result");
  }, [currentLocation, guess, phase, currentRoundIndex, mode]);

  const nextRound = useCallback(() => {
    if (currentRoundIndex + 1 >= TOTAL_ROUNDS) {
      setPhase("final_result");
      return;
    }

    setCurrentRoundIndex((prev) => prev + 1);
    setGuess(null);
    setPhase("playing");
  }, [currentRoundIndex]);

  const restartGame = useCallback(() => {
    startFreshGame(mode);
  }, [mode, startFreshGame]);

  const changeMode = useCallback(
    (nextMode: GameMode) => {
      setMode(nextMode);
      startFreshGame(nextMode);
    },
    [startFreshGame]
  );

  return {
    isReady: locations.length === TOTAL_ROUNDS,
    mode,
    changeMode,
    gameKey,
    phase,
    currentRoundNumber,
    totalRounds: TOTAL_ROUNDS,
    currentLocation,
    guess,
    setGuess,
    results,
    latestResult,
    totalScore,
    submitGuess,
    nextRound,
    restartGame,
    replaceCurrentLocation,
    snapCurrentLocation,
  };
}
