import { useCallback, useEffect, useState } from 'react';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { GameBoard } from './components/GameBoard';
import { GameOverModal } from './components/GameOverModal';
import { HomeScreen } from './components/HomeScreen';
import { LeaderboardModal } from './components/LeaderboardModal';
import { MonetagAdOverlay } from './components/MonetagAdOverlay';
import { ThemeModal } from './components/ThemeModal';
import { TracksStatsModal } from './components/TracksStatsModal';
import { audioEngine } from './game/audio';
import { applyRevive, createInitialStats } from './game/engine';
import { initMonetagSdk, tryShowLiveMonetagAd, type MonetagAdType } from './game/monetag';
import { loadProgress, recordRunResult, saveProgress } from './game/storage';
import type { GameMode, GameState, PersistedProgress, RunStats, ThemeId } from './types/game';

export default function App() {
  const [progress, setProgress] = useState<PersistedProgress>(() => {
    const loaded = loadProgress();
    audioEngine.setMuted(loaded.muted);
    return loaded;
  });

  const [gameState, setGameState] = useState<GameState>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('autostart') === '1' ? 'playing' : 'title';
  });

  const [runKey, setRunKey] = useState(1);
  const [reviveTrigger, setReviveTrigger] = useState(0);
  const [stats, setStats] = useState<RunStats>(() =>
    createInitialStats(progress.bestScore, progress.selectedMode)
  );

  const [themesOpen, setThemesOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [activeAd, setActiveAd] = useState<MonetagAdType | null>(null);

  useEffect(() => {
    initMonetagSdk();
  }, []);

  useEffect(() => {
    document.body.dataset.state = gameState;
  }, [gameState]);

  const startNewGame = useCallback(() => {
    audioEngine.playUiClick();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setThemesOpen(false);
    setStatsOpen(false);
    setLeaderboardOpen(false);
    setActiveAd(null);
    setStats(createInitialStats(progress.bestScore, progress.selectedMode));
    setRunKey((k) => k + 1);
    setGameState('playing');
  }, [progress.bestScore, progress.selectedMode]);

  const handleGoHome = useCallback(() => {
    audioEngine.playUiClick();
    setThemesOpen(false);
    setStatsOpen(false);
    setLeaderboardOpen(false);
    setActiveAd(null);
    setGameState('title');
  }, []);

  const handleGameOver = useCallback((finalStats: RunStats) => {
    setStats(finalStats);
    setGameState('gameover');
    setProgress((prev) =>
      recordRunResult(prev, prev.selectedTheme, finalStats.score, finalStats.hits, finalStats.maxCombo)
    );
  }, []);

  const executeRevive = useCallback(() => {
    setStats((prev) => applyRevive(prev));
    setReviveTrigger((c) => c + 1);
    setGameState('playing');
  }, []);

  const handleReviveRequest = useCallback(() => {
    if (stats.revivedUsed) return;
    audioEngine.playUiClick();
    void tryShowLiveMonetagAd('rewarded').then((handledByLiveSdk) => {
      if (handledByLiveSdk) {
        executeRevive();
      } else {
        setActiveAd('rewarded');
      }
    });
  }, [executeRevive, stats.revivedUsed]);

  const handleAdComplete = useCallback(
    (rewarded: boolean) => {
      const finishedType = activeAd;
      setActiveAd(null);
      if (finishedType === 'rewarded' && rewarded) {
        executeRevive();
      }
    },
    [activeAd, executeRevive]
  );

  const handleSelectTheme = useCallback((themeId: ThemeId) => {
    audioEngine.playUiClick();
    setProgress((prev) => {
      const next = { ...prev, selectedTheme: themeId };
      saveProgress(next);
      return next;
    });
    setThemesOpen(false);
  }, []);

  const handleSelectMode = useCallback((mode: GameMode) => {
    audioEngine.playUiClick();
    setProgress((prev) => {
      const next = { ...prev, selectedMode: mode };
      saveProgress(next);
      return next;
    });
  }, []);

  const handlePlayerNameChange = useCallback((playerName: string) => {
    setProgress((prev) => {
      const next = { ...prev, playerName };
      saveProgress(next);
      return next;
    });
  }, []);

  const handleToggleMute = useCallback(() => {
    setProgress((prev) => {
      const muted = !prev.muted;
      audioEngine.setMuted(muted);
      if (!muted) audioEngine.playUiClick();
      const next = { ...prev, muted };
      saveProgress(next);
      return next;
    });
  }, []);

  const handleOpenThemes = useCallback(() => {
    audioEngine.playUiClick();
    if (gameState === 'playing') {
      setGameState('paused');
    }
    setThemesOpen(true);
  }, [gameState]);

  const handlePauseToggle = useCallback(() => {
    audioEngine.playUiClick();
    setGameState((prev) => (prev === 'playing' ? 'paused' : prev === 'paused' ? 'playing' : prev));
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (activeAd) return;
      if (themesOpen || statsOpen || leaderboardOpen) {
        if (e.key === 'Escape') {
          setThemesOpen(false);
          setStatsOpen(false);
          setLeaderboardOpen(false);
        }
        return;
      }

      if (gameState === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        startNewGame();
      } else if ((gameState === 'playing' || gameState === 'paused') && (e.key === 'Escape' || e.key.toLowerCase() === 'p')) {
        e.preventDefault();
        handlePauseToggle();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeAd, gameState, handlePauseToggle, leaderboardOpen, startNewGame, statsOpen, themesOpen]);

  return (
    <div className="relative h-dvh w-full overflow-hidden">
      <AmbientBackdrop themeId={progress.selectedTheme} isHome={gameState === 'title'} />

      {gameState === 'title' ? (
        <HomeScreen
          themeId={progress.selectedTheme}
          bestScore={progress.bestScore}
          mode={progress.selectedMode}
          muted={progress.muted}
          onStart={startNewGame}
          onOpenThemes={handleOpenThemes}
          onOpenLeaderboard={() => {
            audioEngine.playUiClick();
            setLeaderboardOpen(true);
          }}
          onOpenStats={() => {
            audioEngine.playUiClick();
            setStatsOpen(true);
          }}
          onToggleMute={handleToggleMute}
        />
      ) : (
        <GameBoard
          themeId={progress.selectedTheme}
          gameState={gameState}
          stats={stats}
          runKey={runKey}
          reviveTrigger={reviveTrigger}
          muted={progress.muted}
          onStatsChange={setStats}
          onGameOver={handleGameOver}
          onPauseToggle={handlePauseToggle}
          onRestart={startNewGame}
          onGoHome={handleGoHome}
          onOpenThemes={handleOpenThemes}
          onToggleMute={handleToggleMute}
        />
      )}

      {gameState === 'gameover' && !activeAd && (
        <GameOverModal
          stats={stats}
          themeId={progress.selectedTheme}
          initialPlayerName={progress.playerName}
          onPlayAgain={startNewGame}
          onRevive={handleReviveRequest}
          onGoHome={handleGoHome}
          onOpenThemes={handleOpenThemes}
          onOpenLeaderboard={() => {
            audioEngine.playUiClick();
            setLeaderboardOpen(true);
          }}
          onPlayerNameChange={handlePlayerNameChange}
        />
      )}

      <MonetagAdOverlay
        open={activeAd !== null}
        adType={activeAd ?? 'interstitial'}
        onComplete={handleAdComplete}
      />

      <LeaderboardModal
        open={leaderboardOpen}
        initialFilter="all"
        onClose={() => setLeaderboardOpen(false)}
      />

      <ThemeModal
        open={themesOpen}
        selectedTheme={progress.selectedTheme}
        themeBestScores={progress.themeBestScores}
        onSelectTheme={handleSelectTheme}
        onClose={() => setThemesOpen(false)}
      />

      <TracksStatsModal
        open={statsOpen}
        progress={progress}
        onSelectMode={handleSelectMode}
        onClose={() => setStatsOpen(false)}
      />
    </div>
  );
}
