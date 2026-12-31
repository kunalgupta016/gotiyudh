import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { soundEngine } from './audio/soundEngine';
import { GameHUD } from './components/GameHUD';
import {
  GameModeScreen,
  type MatchModeConfig,
  type OnlineLobbyState,
} from './components/GameModeScreen';
import { HomeScreen } from './components/HomeScreen';
import { HowToPlayModal } from './components/HowToPlayModal';
import { SettingsModal } from './components/SettingsModal';
import { TutorialOverlay } from './components/TutorialOverlay';
import { VictoryModal } from './components/VictoryModal';
import { chooseBotStep, type BotDifficulty } from './game/botAI';
import {
  createInitialGameState,
  endTurn,
  executeMove,
  getOpponent,
  getPieceAt,
  getRemainingCount,
  getValidMovesForNode,
  selectNode,
} from './game/engine';
import type { GameState, NodeId, Team } from './game/types';
import { MultiplayerClient, type ServerMessage } from './multiplayer/multiplayerClient';
import { GotiYudhScene } from './three/GotiYudhScene';
import { loadSettings, saveSettings, type UserSettings } from './utils/storage';

type Screen = 'home' | 'mode' | 'game';
type ActiveMode = 'local' | 'bot' | 'online';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [settings, setSettings] = useState<UserSettings>(() => loadSettings());
  const [gameState, setGameState] = useState<GameState>(() => createInitialGameState('red'));
  const [startingTurn, setStartingTurn] = useState<Team>('red');
  const [isPaused, setIsPaused] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [resetCameraTrigger, setResetCameraTrigger] = useState(0);
  const [feedbackText, setFeedbackText] = useState<string | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  // Match mode state
  const [activeMode, setActiveMode] = useState<ActiveMode>('local');
  const [matchRedName, setMatchRedName] = useState(settings.redPlayerName);
  const [matchBlueName, setMatchBlueName] = useState(settings.bluePlayerName);
  const [botTeam, setBotTeam] = useState<Team>('blue');
  const [botDifficulty, setBotDifficulty] = useState<BotDifficulty>('medium');

  // Online multiplayer state
  const mpClientRef = useRef<MultiplayerClient | null>(null);
  const [onlineLobby, setOnlineLobby] = useState<OnlineLobbyState>({
    status: 'idle',
    roomCode: null,
    errorMessage: null,
  });
  const [onlineRoomCode, setOnlineRoomCode] = useState<string | null>(null);
  const [myOnlineTeam, setMyOnlineTeam] = useState<Team | null>(null);
  const [opponentLeft, setOpponentLeft] = useState(false);

  // Sync audio settings
  useEffect(() => {
    soundEngine.setSfxEnabled(settings.sfxEnabled);
    soundEngine.setMusicEnabled(settings.musicEnabled);
    saveSettings(settings);
  }, [settings]);

  // Listen for PWA install prompt
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // Unlock Web Audio on first user interaction
  useEffect(() => {
    const unlock = () => {
      soundEngine.unlock();
      window.removeEventListener('pointerdown', unlock);
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    return () => window.removeEventListener('pointerdown', unlock);
  }, []);

  const showFeedback = useCallback((msg: string) => {
    setFeedbackText(msg);
    if (feedbackTimerRef.current !== null) {
      clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setFeedbackText(null);
    }, 2200);
  }, []);

  const applyMoveWithAudio = useCallback(
    (state: GameState, from: NodeId, to: NodeId): GameState => {
      const selected = state.selectedNodeId === from ? state : selectNode(state, from);
      const { nextState, move } = executeMove(selected, to);
      if (!move) return state;

      if (move.type === 'capture') {
        soundEngine.playCapture();
        if (nextState.winner) {
          soundEngine.playVictory();
        } else if (nextState.activeMultiCaptureNodeId) {
          showFeedback('Captured! Chain jump!');
        } else {
          showFeedback('Goti Captured!');
          soundEngine.playTurnChange();
        }
      } else {
        soundEngine.playMove();
        soundEngine.playTurnChange();
      }
      return nextState;
    },
    [showFeedback]
  );

  // Bot AI turn effect
  const isBotThinking =
    screen === 'game' &&
    activeMode === 'bot' &&
    !isPaused &&
    !gameState.winner &&
    gameState.currentTurn === botTeam;

  useEffect(() => {
    if (!isBotThinking) return;

    const timer = window.setTimeout(() => {
      const decision = chooseBotStep(gameState, botDifficulty);
      if (!decision) return;

      if (decision.action === 'endTurn') {
        setGameState((prev) => endTurn(prev));
        soundEngine.playTurnChange();
        return;
      }

      setGameState((prev) => applyMoveWithAudio(prev, decision.from, decision.to));
    }, 520);

    return () => clearTimeout(timer);
  }, [isBotThinking, gameState, botDifficulty, applyMoveWithAudio]);

  // Handle incoming WebSocket messages
  const handleServerMessage = useCallback(
    (msg: ServerMessage) => {
      if (msg.type === 'searching_public') {
        setOnlineLobby({ status: 'searching', roomCode: null, errorMessage: null });
        return;
      }
      if (msg.type === 'search_cancelled') {
        setOnlineLobby({ status: 'idle', roomCode: null, errorMessage: null });
        return;
      }
      if (msg.type === 'room_created') {
        setOnlineLobby({ status: 'waiting_room', roomCode: msg.roomCode, errorMessage: null });
        return;
      }
      if (msg.type === 'match_started') {
        setActiveMode('online');
        setOnlineRoomCode(msg.roomCode);
        setMyOnlineTeam(msg.yourTeam);
        setMatchRedName(msg.redName);
        setMatchBlueName(msg.blueName);
        setStartingTurn('red');
        setGameState(createInitialGameState('red'));
        setOpponentLeft(false);
        setIsPaused(false);
        setFeedbackText(null);
        setOnlineLobby({ status: 'idle', roomCode: null, errorMessage: null });
        setScreen('game');
        setResetCameraTrigger((n) => n + 1);
        soundEngine.playTurnChange();
        return;
      }
      if (msg.type === 'move') {
        setGameState((prev) => applyMoveWithAudio(prev, msg.from, msg.to));
        return;
      }
      if (msg.type === 'end_turn') {
        setGameState((prev) => endTurn(prev));
        soundEngine.playTurnChange();
        return;
      }
      if (msg.type === 'restart') {
        setGameState(createInitialGameState('red'));
        showFeedback('Match restarted!');
        soundEngine.playTurnChange();
        return;
      }
      if (msg.type === 'opponent_left') {
        setOpponentLeft(true);
        showFeedback('Opponent disconnected.');
        return;
      }
      if (msg.type === 'error') {
        setOnlineLobby((prev) => ({
          ...prev,
          status: 'error',
          errorMessage: msg.message,
        }));
      }
    },
    [applyMoveWithAudio, showFeedback]
  );

  const ensureConnectedAndSend = useCallback(
    async (payload: Record<string, unknown>) => {
      if (!mpClientRef.current) {
        mpClientRef.current = new MultiplayerClient();
      }
      setOnlineLobby((prev) => ({ ...prev, status: 'connecting', errorMessage: null }));
      try {
        await mpClientRef.current.connect(handleServerMessage, () => {
          setOnlineLobby((prev) =>
            prev.status === 'searching' || prev.status === 'waiting_room'
              ? { status: 'error', roomCode: null, errorMessage: 'Connection lost.' }
              : prev
          );
        });
        mpClientRef.current.send(payload);
      } catch (err) {
        setOnlineLobby({
          status: 'error',
          roomCode: null,
          errorMessage:
            err instanceof Error ? err.message : 'Unable to reach multiplayer server.',
        });
      }
    },
    [handleServerMessage]
  );

  const validMoves = useMemo(() => {
    if (!gameState.selectedNodeId) return [];
    if (activeMode === 'bot' && gameState.currentTurn === botTeam) return [];
    if (activeMode === 'online' && myOnlineTeam !== gameState.currentTurn) return [];
    return getValidMovesForNode(gameState, gameState.selectedNodeId);
  }, [gameState, activeMode, botTeam, myOnlineTeam]);

  const redRemaining = useMemo(
    () => getRemainingCount(gameState.pieces, 'red'),
    [gameState.pieces]
  );
  const blueRemaining = useMemo(
    () => getRemainingCount(gameState.pieces, 'blue'),
    [gameState.pieces]
  );

  const handleNodeClick = useCallback(
    (nodeId: NodeId) => {
      if (isPaused || gameState.winner || screen !== 'game') return;
      if (activeMode === 'bot' && gameState.currentTurn === botTeam) return;
      if (activeMode === 'online' && (opponentLeft || myOnlineTeam !== gameState.currentTurn)) return;

      soundEngine.unlock();

      // Check if clicking a valid destination for the currently selected piece
      if (gameState.selectedNodeId) {
        const valid = getValidMovesForNode(gameState, gameState.selectedNodeId);
        const isDestination = valid.some((m) => m.to === nodeId);
        if (isDestination) {
          const fromNode = gameState.selectedNodeId;
          const nextState = applyMoveWithAudio(gameState, fromNode, nodeId);
          setGameState(nextState);
          if (activeMode === 'online') {
            mpClientRef.current?.send({ type: 'move', from: fromNode, to: nodeId });
          }
          return;
        }
      }

      // Otherwise try selecting a piece of the current turn
      const clickedPiece = getPieceAt(gameState.pieces, nodeId);
      if (clickedPiece && clickedPiece.team === gameState.currentTurn) {
        const next = selectNode(gameState, nodeId);
        if (next.selectedNodeId !== gameState.selectedNodeId) {
          soundEngine.playSelect();
        }
        setGameState(next);
      }
    },
    [
      gameState,
      isPaused,
      screen,
      activeMode,
      botTeam,
      myOnlineTeam,
      opponentLeft,
      applyMoveWithAudio,
    ]
  );

  const handleStartLocalOrBot = (config: MatchModeConfig) => {
    soundEngine.unlock();
    setOpponentLeft(false);
    setOnlineRoomCode(null);
    setMyOnlineTeam(null);

    if (config.mode === 'local') {
      setActiveMode('local');
      setMatchRedName(config.redName);
      setMatchBlueName(config.blueName);
      setSettings((prev) => ({
        ...prev,
        redPlayerName: config.redName,
        bluePlayerName: config.blueName,
      }));
      setStartingTurn(config.startingTurn);
      setGameState(createInitialGameState(config.startingTurn));
    } else {
      setActiveMode('bot');
      const botLabel = `Bot (${config.difficulty[0].toUpperCase()}${config.difficulty.slice(1)})`;
      const isPlayerRed = config.playerTeam === 'red';
      setBotTeam(getOpponent(config.playerTeam));
      setBotDifficulty(config.difficulty);
      setMatchRedName(isPlayerRed ? config.playerName : botLabel);
      setMatchBlueName(isPlayerRed ? botLabel : config.playerName);
      setStartingTurn('red');
      setGameState(createInitialGameState('red'));
    }

    setIsPaused(false);
    setFeedbackText(null);
    setScreen('game');
    setResetCameraTrigger((n) => n + 1);
    if (!settings.hasSeenTutorial) {
      setShowTutorial(true);
    }
  };

  const handleRestart = () => {
    setGameState(createInitialGameState(startingTurn));
    setFeedbackText('Match restarted!');
    soundEngine.playTurnChange();
    if (activeMode === 'online') {
      mpClientRef.current?.send({ type: 'restart' });
    }
  };

  const handleEndMultiCapture = () => {
    const next = endTurn(gameState);
    setGameState(next);
    soundEngine.playTurnChange();
    showFeedback('Turn ended');
    if (activeMode === 'online') {
      mpClientRef.current?.send({ type: 'end_turn' });
    }
  };

  const handleBackHome = () => {
    setIsPaused(false);
    mpClientRef.current?.send({ type: 'leave_room' });
    mpClientRef.current?.disconnect();
    setOnlineLobby({ status: 'idle', roomCode: null, errorMessage: null });
    setOnlineRoomCode(null);
    setMyOnlineTeam(null);
    setOpponentLeft(false);
    setScreen('home');
  };

  const handleInstallPWA = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setInstallPrompt(null);
    }
  };

  return (
    <main className="relative w-full h-[100dvh] overflow-hidden bg-[#1a0d09]">
      {/* Live 3D Village & Board Scene */}
      <GotiYudhScene
        gameState={gameState}
        validMoves={validMoves}
        onNodeClick={handleNodeClick}
        resetCameraTrigger={resetCameraTrigger}
        graphicsQuality={settings.graphicsQuality}
        isMenuBackground={screen !== 'game'}
      />

      {/* Home Screen */}
      {screen === 'home' && (
        <HomeScreen
          onPlay={() => {
            soundEngine.unlock();
            setScreen('mode');
          }}
          onHowToPlay={() => setShowRules(true)}
          onWatchTutorial={() => setShowTutorial(true)}
          onSettings={() => setShowSettings(true)}
          canInstallPWA={installPrompt !== null}
          onInstallPWA={handleInstallPWA}
        />
      )}

      {/* Game Mode Setup Screen */}
      {screen === 'mode' && (
        <GameModeScreen
          initialRedName={settings.redPlayerName}
          initialBlueName={settings.bluePlayerName}
          onlineState={onlineLobby}
          onStartLocalOrBot={handleStartLocalOrBot}
          onFindPublicMatch={(playerName) =>
            void ensureConnectedAndSend({ type: 'find_public', playerName })
          }
          onCancelPublicSearch={() => {
            mpClientRef.current?.send({ type: 'cancel_public' });
            mpClientRef.current?.send({ type: 'leave_room' });
            setOnlineLobby({ status: 'idle', roomCode: null, errorMessage: null });
          }}
          onCreatePrivateRoom={(playerName) =>
            void ensureConnectedAndSend({ type: 'create_private', playerName })
          }
          onJoinPrivateRoom={(playerName, roomCode) =>
            void ensureConnectedAndSend({ type: 'join_private', playerName, roomCode })
          }
          onBack={handleBackHome}
        />
      )}

      {/* In-Game HUD */}
      {screen === 'game' && (
        <GameHUD
          gameState={gameState}
          redName={matchRedName}
          blueName={matchBlueName}
          redRemaining={redRemaining}
          blueRemaining={blueRemaining}
          feedbackText={feedbackText}
          isPaused={isPaused}
          sfxEnabled={settings.sfxEnabled}
          isBotThinking={isBotThinking}
          onlineRoomCode={onlineRoomCode}
          myOnlineTeam={myOnlineTeam}
          opponentLeft={opponentLeft}
          onTogglePause={() => setIsPaused((p) => !p)}
          onRestart={handleRestart}
          onResetCamera={() => setResetCameraTrigger((n) => n + 1)}
          onToggleSound={() =>
            setSettings((prev) => ({
              ...prev,
              sfxEnabled: !prev.sfxEnabled,
              musicEnabled: !prev.sfxEnabled,
            }))
          }
          onOpenRules={() => setShowRules(true)}
          onOpenTutorial={() => setShowTutorial(true)}
          onOpenSettings={() => setShowSettings(true)}
          onBackHome={handleBackHome}
          onEndMultiCaptureTurn={handleEndMultiCapture}
        />
      )}

      {/* Victory Modal */}
      {screen === 'game' && gameState.winner && (
        <VictoryModal
          winner={gameState.winner}
          redName={matchRedName}
          blueName={matchBlueName}
          redRemaining={redRemaining}
          blueRemaining={blueRemaining}
          turnCount={gameState.turnCount}
          onPlayAgain={handleRestart}
          onBackHome={handleBackHome}
        />
      )}

      {/* Modals */}
      {showTutorial && (
        <TutorialOverlay
          onClose={(dontShowAgain) => {
            setShowTutorial(false);
            if (dontShowAgain && !settings.hasSeenTutorial) {
              setSettings((prev) => ({ ...prev, hasSeenTutorial: true }));
            }
          }}
        />
      )}
      {showRules && <HowToPlayModal onClose={() => setShowRules(false)} />}
      {showSettings && (
        <SettingsModal
          settings={settings}
          onUpdate={setSettings}
          onClose={() => setShowSettings(false)}
        />
      )}

      {/* Vercel Web Analytics */}
      <Analytics />
    </main>
  );
}

export default App;
