import { Home, RotateCcw, Trophy } from 'lucide-react';
import type { Team } from '../game/types';

interface VictoryModalProps {
  winner: Team;
  redName: string;
  blueName: string;
  redRemaining: number;
  blueRemaining: number;
  turnCount: number;
  onPlayAgain: () => void;
  onBackHome: () => void;
}

export function VictoryModal({
  winner,
  redName,
  blueName,
  redRemaining,
  blueRemaining,
  turnCount,
  onPlayAgain,
  onBackHome,
}: VictoryModalProps) {
  const isRed = winner === 'red';
  const winnerName = isRed ? redName : blueName;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-3xl border-2 border-amber-400/50 bg-gradient-to-b from-[#331a11] via-[#23110b] to-[#160a06] text-amber-50 shadow-2xl p-6 text-center">
        <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-gradient-to-br from-amber-300 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/30 animate-bounce">
          <Trophy className="w-8 h-8 text-amber-950" />
        </div>

        <div className="text-xs uppercase tracking-[0.25em] text-amber-300/80 font-semibold">
          Victory in the Chaupal
        </div>
        <h2
          className={`mt-1 text-2xl sm:text-3xl font-extrabold ${
            isRed ? 'text-red-400' : 'text-blue-400'
          }`}
        >
          {winnerName} Wins!
        </h2>
        <p className="mt-1 text-sm text-amber-200/75">
          All opponent gotis have been captured in {turnCount} turns.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl bg-black/35 border border-amber-500/20 p-4">
          <div className="flex flex-col items-center">
            <span className="text-xs text-red-300 font-semibold truncate max-w-full">{redName}</span>
            <span className="mt-1 text-2xl font-bold text-red-400">{redRemaining}</span>
            <span className="text-[11px] text-amber-200/60">Gotis Left</span>
          </div>
          <div className="flex flex-col items-center border-l border-amber-500/20">
            <span className="text-xs text-blue-300 font-semibold truncate max-w-full">{blueName}</span>
            <span className="mt-1 text-2xl font-bold text-blue-400">{blueRemaining}</span>
            <span className="text-[11px] text-amber-200/60">Gotis Left</span>
          </div>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button
            onClick={onPlayAgain}
            className="flex-1 flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-amber-950 font-bold shadow-lg transition active:scale-95"
          >
            <RotateCcw className="w-4 h-4" />
            Play Again
          </button>
          <button
            onClick={onBackHome}
            className="flex-1 flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-amber-950/80 hover:bg-amber-900/80 border border-amber-500/30 text-amber-100 font-semibold transition active:scale-95"
          >
            <Home className="w-4 h-4" />
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}
