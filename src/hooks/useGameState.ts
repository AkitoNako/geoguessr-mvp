"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  pickRandomLocations,
  pickReplacementLocation,
} from "@/data/locations";
import { calculateDistanceKm, calculateScore } from "@/lib/geo";
import { loadBestScores, saveBestScoreIfHigher } from "@/lib/storage";
import {
  TOTAL_ROUNDS,
  type BestScores,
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
  const [phase, setPhase] = useState<GamePhase>("menu");
  const [gameKey, setGameKey] = useState(0);
  const [bestScores, setBestScores] = useState<BestScores>({
    world: 0,
    japan: 0,
  });
  const [isNewRecord, setIsNewRecord] = useState(false);

  const usedLocationIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    setBestScores(loadBestScores());
  }, []);

  const startGame = useCallback((targetMode: GameMode) => {
    const picked = pickRandomLocations(TOTAL_ROUNDS, targetMode);
    usedLocationIdsRef.current = new Set(picked.map((loc) => loc.id));
    setMode(targetMode);
    setLocations(picked);
    setCurrentRoundIndex(0);
    setGuess(null);
    setResults([]);
    setIsNewRecord(false);
    setPhase("playing");
    setGameKey((prev) => prev + 1);
  }, []);

  const goToMenu = useCallback(() => {
    setPhase("menu");
    setGuess(null);
  }, []);

  const currentLocation = locations[currentRoundIndex] ?? null;
  const currentRoundNumber = currentRoundIndex + 1;
  const latestResult = results[results.length - 1] ?? null;
  const lastRoundScore = latestResult ? latestResult.score : 0;

  const totalScore = useMemo(
    () => results.reduce((sum, r) => sum + r.score, 0),
    [results]
  );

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
      const saved = saveBestScoreIfHigher(mode, totalScore);
      setBestScores(saved.scores);
      setIsNewRecord(saved.isNewRecord);
      setPhase("final_result");
      return;
    }

    setCurrentRoundIndex((prev) => prev + 1);
    setGuess(null);
    setPhase("playing");
  }, [currentRoundIndex, mode, totalScore]);

  const restartGame = useCallback(() => {
    startGame(mode);
  }, [mode, startGame]);

  return {
    mode,
    setMode,
    gameKey,
    phase,
    currentRoundNumber,
    totalRounds: TOTAL_ROUNDS,
    currentLocation,
    guess,
    setGuess,
    results,
    latestResult,
    lastRoundScore,
    totalScore,
    bestScores,
    isNewRecord,
    startGame,
    goToMenu,
    submitGuess,
    nextRound,
    restartGame,
    replaceCurrentLocation,
  };
}
