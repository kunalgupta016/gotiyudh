import {
  BookOpen,
  Compass,
  Film,
  Home,
  Pause,
  Play,
  RotateCcw,
  Settings,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { GameState } from '../game/types';

interface GameHUDProps {
  gameState: GameState;
  redName: string;
  blueName: string;
  redRemaining: number;
  blueRemaining: number;
  feedbackText: string | null;
  isPaused: boolean;
  sfxEnabled: boolean;
  isBotThinking?: boolean;
  onlineRoomCode?: string | null;
  myOnlineTeam?: 'red' | 'blue' | null;
  opponentLeft?: boolean;
  onTogglePause: () => void;
  onRestart: () => void;
  onResetCamera: () => void;
  onToggleSound: () => void;
  onOpenRules: () => void;
  onOpenTutorial: () => void;
  onOpenSettings: () => void;
  onBackHome: () => void;
  onEndMultiCaptureTurn: () => void;
}

export function GameHUD({
  gameState,
  redName,
  blueName,
  redRemaining,
  blueRemaining,
  feedbackText,
  isPaused,
  sfxEnabled,
  isBotThinking = false,
  onlineRoomCode = null,
  myOnlineTeam = null,
  opponentLeft = false,
  onTogglePause,
  onRestart,
  onResetCamera,
  onToggleSound,
  onOpenRules,
  onOpenTutorial,
  onOpenSettings,
  onBackHome,
  onEndMultiCaptureTurn,
}: GameHUDProps) {
  const isRedTurn = gameState.currentTurn === 'red';
  const isMultiCapture = gameState.activeMultiCaptureNodeId !== null;

  return (
    <>
      {/* Top HUD Bar (Non-obstructive) */}
      <div className="fixed top-0 inset-x-0 z-20 pointer-events-none p-2.5 sm:p-4 flex items-start justify-between gap-2">
        {/* Red Team Card */}
        <div
          className={`pointer-events-auto flex items-center gap-2.5 px-3 py-2 rounded-2xl border backdrop-blur-md transition-all ${
            isRedTurn
              ? 'bg-red-950/85 border-red-400 shadow-lg shadow-red-900/40 scale-[1.03]'
              : 'bg-black/55 border-white/15 opacity-80'
          }`}
        >
          <span className="w-3.5 h-3.5 rounded-full bg-red-500 ring-2 ring-red-300/60 shrink-0" />
          <div className="min-w-0">
            <div className="text-[11px] sm:text-xs font-bold text-red-100 truncate max-w-[88px] sm:max-w-[130px]">
              {redName}
            </div>
            <div className="text-xs sm:text-sm font-extrabold text-amber-200">
              {redRemaining} <span className="text-[10px] font-normal text-red-200/75">gotis</span>
            </div>
          </div>
        </div>

        {/* Center Turn Pill */}
        <div className="pointer-events-auto flex flex-col items-center px-3.5 py-1.5 rounded-2xl bg-[#24130d]/85 border border-amber-500/35 backdrop-blur-md shadow-lg">
          <div className="text-[10px] uppercase tracking-widest text-amber-300/80 font-semibold">
            Turn {gameState.turnCount}
            {onlineRoomCode ? ` • ${onlineRoomCode}` : ''}
          </div>
          <div
            className={`text-xs sm:text-sm font-extrabold ${
              isRedTurn ? 'text-red-400' : 'text-blue-400'
            }`}
          >
            {isBotThinking
              ? 'Computer thinking...'
              : isRedTurn
                ? `${redName}'s Turn`
                : `${blueName}'s Turn`}
          </div>
          {myOnlineTeam && (
            <div className="text-[10px] text-amber-200/75 font-medium">
              You: {myOnlineTeam === 'red' ? 'Red' : 'Blue'}
            </div>
          )}
        </div>

        {/* Blue Team Card */}
        <div
          className={`pointer-events-auto flex items-center gap-2.5 px-3 py-2 rounded-2xl border backdrop-blur-md transition-all ${
            !isRedTurn
              ? 'bg-blue-950/85 border-blue-400 shadow-lg shadow-blue-900/40 scale-[1.03]'
              : 'bg-black/55 border-white/15 opacity-80'
          }`}
        >
          <div className="min-w-0 text-right">
            <div className="text-[11px] sm:text-xs font-bold text-blue-100 truncate max-w-[88px] sm:max-w-[130px]">
              {blueName}
            </div>
            <div className="text-xs sm:text-sm font-extrabold text-amber-200">
              {blueRemaining} <span className="text-[10px] font-normal text-blue-200/75">gotis</span>
            </div>
          </div>
          <span className="w-3.5 h-3.5 rounded-full bg-blue-500 ring-2 ring-blue-300/60 shrink-0" />
        </div>
      </div>

      {/* Turn 1 quick hint for new players */}
      {gameState.turnCount === 1 && !feedbackText && !isMultiCapture && !gameState.winner && (
        <div className="fixed top-16 sm:top-20 inset-x-0 z-20 flex justify-center pointer-events-none px-4">
          <div className="px-3.5 py-1 rounded-full bg-black/65 border border-amber-500/30 text-amber-100/90 text-[11px] sm:text-xs font-medium backdrop-blur-md">
            {gameState.selectedNodeId
              ? 'Tap a green circle to move (or amber ring to capture)'
              : 'Tap one of your glowing gotis to see valid moves'}
          </div>
        </div>
      )}

      {/* Floating Feedback / Multi-Capture Banner */}
      {(feedbackText || isMultiCapture) && !gameState.winner && (
        <div className="fixed top-16 sm:top-20 inset-x-0 z-20 flex flex-col items-center gap-2 pointer-events-none px-4">
          {feedbackText && (
            <div className="px-4 py-1.5 rounded-full bg-amber-950/90 border border-amber-400/50 text-amber-200 text-xs sm:text-sm font-semibold shadow-lg backdrop-blur-md">
              {feedbackText}
            </div>
          )}

          {isMultiCapture && !isBotThinking && (!myOnlineTeam || myOnlineTeam === gameState.currentTurn) && (
            <div className="pointer-events-auto flex items-center gap-3 px-4 py-2 rounded-2xl bg-amber-500/95 text-amber-950 font-bold text-xs sm:text-sm shadow-xl">
              <span>Chain capture available!</span>
              <button
                onClick={onEndMultiCaptureTurn}
                className="px-3 py-1 rounded-lg bg-amber-950 text-amber-100 hover:bg-amber-900 transition active:scale-95"
              >
                End Turn
              </button>
            </div>
          )}

          {opponentLeft && (
            <div className="pointer-events-auto flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-red-950/95 border border-red-400/50 text-red-100 font-bold text-xs sm:text-sm shadow-xl">
              <span>Opponent left the match.</span>
              <button
                onClick={onBackHome}
                className="px-3 py-1 rounded-lg bg-amber-500 text-amber-950 hover:bg-amber-400 transition active:scale-95"
              >
                Home
              </button>
            </div>
          )}
        </div>
      )}

      {/* Bottom Control Dock */}
      <div className="fixed bottom-3 sm:bottom-5 inset-x-0 z-20 flex justify-center pointer-events-none px-3">
        <div className="pointer-events-auto flex items-center gap-2 sm:gap-3 px-3 py-2 rounded-2xl bg-[#22110b]/85 border border-amber-500/30 backdrop-blur-md shadow-2xl">
          <button
            onClick={onResetCamera}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-950/70 hover:bg-amber-900/80 text-amber-100 text-xs sm:text-sm font-semibold transition active:scale-95"
            title="Reset Camera"
          >
            <Compass className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">Camera</span>
          </button>

          <button
            onClick={onToggleSound}
            className="p-2.5 rounded-xl bg-amber-950/70 hover:bg-amber-900/80 text-amber-100 transition active:scale-95"
            title="Toggle Sound"
            aria-label="Toggle Sound"
          >
            {sfxEnabled ? (
              <Volume2 className="w-4 h-4 text-amber-400" />
            ) : (
              <VolumeX className="w-4 h-4 text-stone-400" />
            )}
          </button>

          <button
            onClick={onOpenTutorial}
            className="p-2.5 rounded-xl bg-amber-950/70 hover:bg-amber-900/80 text-amber-100 transition active:scale-95"
            title="Video Tutorial"
            aria-label="Video Tutorial"
          >
            <Film className="w-4 h-4 text-amber-400" />
          </button>

          <button
            onClick={onOpenRules}
            className="p-2.5 rounded-xl bg-amber-950/70 hover:bg-amber-900/80 text-amber-100 transition active:scale-95"
            title="How to Play"
            aria-label="How to Play"
          >
            <BookOpen className="w-4 h-4 text-amber-400" />
          </button>

          <button
            onClick={onRestart}
            className="p-2.5 rounded-xl bg-amber-950/70 hover:bg-amber-900/80 text-amber-100 transition active:scale-95"
            title="Restart Match"
            aria-label="Restart Match"
          >
            <RotateCcw className="w-4 h-4 text-amber-400" />
          </button>

          <button
            onClick={onTogglePause}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-amber-950 text-xs sm:text-sm font-bold transition active:scale-95"
          >
            <Pause className="w-4 h-4" />
            <span>Pause</span>
          </button>
        </div>
      </div>

      {/* Pause Overlay */}
      {isPaused && !gameState.winner && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-3xl border border-amber-500/35 bg-gradient-to-b from-[#2e1810] to-[#1a0d09] text-amber-50 shadow-2xl p-6 text-center space-y-3">
            <h2 className="text-2xl font-bold text-amber-300 mb-4">Game Paused</h2>

            <button
              onClick={onTogglePause}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 text-amber-950 font-bold shadow-lg transition active:scale-95"
            >
              <Play className="w-5 h-5 fill-current" />
              Resume Match
            </button>

            <button
              onClick={() => {
                onRestart();
                onTogglePause();
              }}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-amber-950/80 hover:bg-amber-900/80 border border-amber-500/30 text-amber-100 font-semibold transition active:scale-95"
            >
              <RotateCcw className="w-4 h-4 text-amber-400" />
              Restart Match
            </button>

            <button
              onClick={onOpenSettings}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-amber-950/80 hover:bg-amber-900/80 border border-amber-500/30 text-amber-100 font-semibold transition active:scale-95"
            >
              <Settings className="w-4 h-4 text-amber-400" />
              Settings
            </button>

            <button
              onClick={onBackHome}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-black/40 hover:bg-black/60 border border-amber-500/20 text-amber-200 font-semibold transition active:scale-95"
            >
              <Home className="w-4 h-4" />
              Back to Home
            </button>
          </div>
        </div>
      )}
    </>
  );
}
