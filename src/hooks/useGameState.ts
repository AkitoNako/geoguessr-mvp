"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { pickRandomLocations } from "@/data/locations";
import { calculateDistanceKm, calculateScore } from "@/lib/geo";
import {
  TOTAL_ROUNDS,
  type GamePhase,
  type LatLng,
  type LocationItem,
  type RoundResult,
} from "@/types/game";

export function useGameState() {
  const [locations, setLocations] = useState<LocationItem[]>([]);
  const [currentRoundIndex, setCurrentRoundIndex] = useState(0);
  const [guess, setGuess] = useState<LatLng | null>(null);
  const [results, setResults] = useState<RoundResult[]>([]);
  const [phase, setPhase] = useState<GamePhase>("playing");
  const [gameKey, setGameKey] = useState(0);

  // Hydration mismatchを避けるためクライアント側で初期ランダム出題を行う
  useEffect(() => {
    setLocations(pickRandomLocations(TOTAL_ROUNDS));
  }, []);

  const currentLocation = locations[currentRoundIndex] ?? null;
  const currentRoundNumber = currentRoundIndex + 1;
  const latestResult = results[results.length - 1] ?? null;

  const totalScore = useMemo(
    () => results.reduce((sum, r) => sum + r.score, 0),
    [results]
  );

  const submitGuess = useCallback(() => {
    if (!currentLocation || !guess || phase !== "playing") return;

    const distanceKm = calculateDistanceKm(
      { lat: currentLocation.lat, lng: currentLocation.lng },
      guess
    );
    const score = calculateScore(distanceKm);

    const roundResult: RoundResult = {
      roundNumber: currentRoundIndex + 1,
      location: currentLocation,
      guess,
      distanceKm,
      score,
    };

    setResults((prev) => [...prev, roundResult]);
    setPhase("round_result");
  }, [currentLocation, guess, phase, currentRoundIndex]);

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
    setLocations(pickRandomLocations(TOTAL_ROUNDS));
    setCurrentRoundIndex(0);
    setGuess(null);
    setResults([]);
    setPhase("playing");
    setGameKey((prev) => prev + 1);
  }, []);

  return {
    isReady: locations.length === TOTAL_ROUNDS,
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
  };
}
