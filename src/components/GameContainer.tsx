"use client";

import dynamic from "next/dynamic";
import { Compass } from "lucide-react";
import GameHud from "@/components/GameHud";
import StreetViewPanorama from "@/components/StreetViewPanorama";
import { useGameState } from "@/hooks/useGameState";

const GuessMap = dynamic(() => import("@/components/GuessMap"), {
  ssr: false,
});

const RoundResultView = dynamic(() => import("@/components/RoundResultView"), {
  ssr: false,
});

const FinalResultView = dynamic(() => import("@/components/FinalResultView"), {
  ssr: false,
});

export default function GameContainer() {
  const {
    isReady,
    mode,
    changeMode,
    gameKey,
    phase,
    currentRoundNumber,
    totalRounds,
    currentLocation,
    guess,
    setGuess,
    results,
    latestResult,
    totalScore,
    submitGuess,
    nextRound,
    restartGame,
  } = useGameState();

  if (!isReady || !currentLocation) {
    return (
      <main className="flex h-dvh w-screen items-center justify-center bg-slate-950 text-slate-200">
        <div className="flex flex-col items-center gap-3">
          <Compass className="h-9 w-9 animate-spin text-emerald-400" />
          <p className="text-sm font-medium">ゲームを準備しています...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-slate-950">
      <GameHud
        mode={mode}
        onChangeMode={changeMode}
        currentRound={currentRoundNumber}
        totalRounds={totalRounds}
        totalScore={totalScore}
      />

      {phase === "playing" && (
        <>
          <StreetViewPanorama
            key={`${mode}-${gameKey}-${currentLocation.id}`}
            location={currentLocation}
            roundNumber={currentRoundNumber}
          />
          <GuessMap
            key={`${mode}-${gameKey}-${currentRoundNumber}`}
            mode={mode}
            guess={guess}
            onSelectGuess={setGuess}
            onSubmitGuess={submitGuess}
          />
        </>
      )}

      {phase === "round_result" && latestResult && (
        <RoundResultView result={latestResult} onNext={nextRound} />
      )}

      {phase === "final_result" && (
        <FinalResultView
          mode={mode}
          results={results}
          totalScore={totalScore}
          onRestart={restartGame}
        />
      )}
    </main>
  );
}
