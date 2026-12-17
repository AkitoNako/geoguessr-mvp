"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import GameHeader from "@/components/GameHeader";
import HelpModal from "@/components/HelpModal";
import HomeMenu from "@/components/HomeMenu";
import PhotoViewer from "@/components/PhotoViewer";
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
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  const {
    mode,
    setMode,
    gameKey,
    phase,
    currentRoundNumber,
    totalRounds,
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
  } = useGameState();

  return (
    <>
      {phase === "menu" ? (
        <HomeMenu
          selectedMode={mode}
          bestScores={bestScores}
          onSelectMode={setMode}
          onStartGame={startGame}
          onOpenHelp={() => setIsHelpOpen(true)}
        />
      ) : (
        <main className="flex h-dvh w-screen flex-col overflow-hidden bg-slate-950">
          <GameHeader
            mode={mode}
            onMenu={goToMenu}
            onHelp={() => setIsHelpOpen(true)}
            onRestart={restartGame}
          />

          <div className="relative min-h-0 flex-1 w-full overflow-hidden">
            {phase === "playing" && currentLocation && (
              <>
                <PhotoViewer
                  key={`${mode}-${gameKey}-${currentRoundNumber}`}
                  location={currentLocation}
                  onFallbackLocation={replaceCurrentLocation}
                />
                <GuessMap
                  key={`${mode}-${gameKey}-${currentRoundNumber}`}
                  mode={mode}
                  guess={guess}
                  lastRoundScore={lastRoundScore}
                  totalScore={totalScore}
                  currentRound={currentRoundNumber}
                  totalRounds={totalRounds}
                  onSelectGuess={setGuess}
                  onSubmitGuess={submitGuess}
                />
              </>
            )}

            {phase === "round_result" && latestResult && (
              <RoundResultView
                mode={mode}
                result={latestResult}
                onNext={nextRound}
              />
            )}

            {phase === "final_result" && (
              <FinalResultView
                mode={mode}
                results={results}
                totalScore={totalScore}
                bestScore={bestScores[mode]}
                isNewRecord={isNewRecord}
                onRestart={restartGame}
                onMenu={goToMenu}
              />
            )}
          </div>
        </main>
      )}

      <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />
    </>
  );
}
