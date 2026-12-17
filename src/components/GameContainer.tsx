"use client";

import { APIProvider } from "@vis.gl/react-google-maps";
import { Compass } from "lucide-react";
import FinalResultView from "@/components/FinalResultView";
import GameHud from "@/components/GameHud";
import GuessMap from "@/components/GuessMap";
import RoundResultView from "@/components/RoundResultView";
import StreetViewPanorama from "@/components/StreetViewPanorama";
import { useGameState } from "@/hooks/useGameState";

export default function GameContainer() {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim() ?? "";
  const hasApiKey = apiKey.length > 0;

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
    replaceCurrentLocation,
    snapCurrentLocation,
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

  const content = (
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
            key={`${mode}-${gameKey}-${currentRoundNumber}`}
            location={currentLocation}
            roundNumber={currentRoundNumber}
            hasApiKey={hasApiKey}
            onFallbackLocation={replaceCurrentLocation}
            onSnapLocation={snapCurrentLocation}
          />
          <GuessMap
            key={`${mode}-${gameKey}-${currentRoundNumber}`}
            mode={mode}
            hasApiKey={hasApiKey}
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

  if (!hasApiKey) {
    return content;
  }

  return (
    <APIProvider apiKey={apiKey} language="ja" region="JP">
      {content}
    </APIProvider>
  );
}
