import {
  ArrowLeft,
  Bot,
  Swords,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import type { BotDifficulty } from '../game/botAI';
import type { Team } from '../game/types';

export type MatchModeConfig =
  | {
      mode: 'local';
      redName: string;
      blueName: string;
      startingTurn: Team;
    }
  | {
      mode: 'bot';
      playerName: string;
      playerTeam: Team;
      difficulty: BotDifficulty;
    };

export interface OnlineLobbyState {
  status: 'idle' | 'connecting' | 'searching' | 'waiting_room' | 'error';
  roomCode: string | null;
  errorMessage: string | null;
}

interface GameModeScreenProps {
  initialRedName: string;
  initialBlueName: string;
  onlineState: OnlineLobbyState;
  onStartLocalOrBot: (config: MatchModeConfig) => void;
  onFindPublicMatch: (playerName: string) => void;
  onCancelPublicSearch: () => void;
  onCreatePrivateRoom: (playerName: string) => void;
  onJoinPrivateRoom: (playerName: string, roomCode: string) => void;
  onBack: () => void;
}

export function GameModeScreen({
  initialRedName,
  initialBlueName,
  onlineState,
  onStartLocalOrBot,
  onFindPublicMatch,
  onCancelPublicSearch,
  onCreatePrivateRoom,
  onJoinPrivateRoom,
  onBack,
}: GameModeScreenProps) {
  const [tab, setTab] = useState<'local' | 'bot' | 'online'>('local');

  // Local 2P state
  const [redName, setRedName] = useState(initialRedName);
  const [blueName, setBlueName] = useState(initialBlueName);
  const [startingTurn, setStartingTurn] = useState<Team>('red');

  // vs Computer state
  const [botPlayerName, setBotPlayerName] = useState(initialRedName.replace(' (Red)', '') || 'Player');
  const [playerTeam, setPlayerTeam] = useState<Team>('red');
  const [difficulty, setDifficulty] = useState<BotDifficulty>('medium');

  // Online multiplayer tab temporarily disabled for static Vercel deployment
  // const [onlineName, setOnlineName] = useState(initialRedName.replace(' (Red)', '') || 'Villager');
  // const [joinCode, setJoinCode] = useState('');
  // const [copied, setCopied] = useState(false);

  // const handleCopyCode = async () => { ... };
  void onlineState;
  void onFindPublicMatch;
  void onCancelPublicSearch;
  void onCreatePrivateRoom;
  void onJoinPrivateRoom;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/65 backdrop-blur-md p-3 sm:p-4">
      <div className="w-full max-w-md max-h-[92dvh] overflow-y-auto rounded-3xl border border-amber-500/35 bg-gradient-to-b from-[#2e1810] to-[#1a0d09] text-amber-50 shadow-2xl p-5 sm:p-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <button
            onClick={onBack}
            className="p-2.5 rounded-xl bg-amber-950/70 hover:bg-amber-900/80 text-amber-200 transition active:scale-95"
            aria-label="Back to home"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-xl font-bold text-amber-300">Select Game Mode</h2>
            <p className="text-xs text-amber-200/70">Local 2-Player or vs Computer</p>
          </div>
        </div>

        {/* Mode Tabs */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-black/40 border border-amber-500/20 mb-5">
          <button
            onClick={() => setTab('local')}
            className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-bold transition ${
              tab === 'local'
                ? 'bg-amber-500 text-amber-950 shadow'
                : 'text-amber-200/75 hover:text-amber-100'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>2 Player</span>
          </button>
          <button
            onClick={() => setTab('bot')}
            className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-bold transition ${
              tab === 'bot'
                ? 'bg-amber-500 text-amber-950 shadow'
                : 'text-amber-200/75 hover:text-amber-100'
            }`}
          >
            <Bot className="w-4 h-4" />
            <span>vs Bot</span>
          </button>
          {/* Online Multiplayer tab disabled for static deployment
          <button onClick={() => setTab('online')}>Online</button>
          */}
        </div>

        {/* TAB 1: LOCAL 2-PLAYER */}
        {tab === 'local' && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-red-300 mb-1.5">
                Red Team Name
              </label>
              <input
                type="text"
                maxLength={20}
                value={redName}
                onChange={(e) => setRedName(e.target.value)}
                placeholder="Red Player"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-red-500/40 focus:border-red-400 focus:outline-none text-amber-50 font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-blue-300 mb-1.5">
                Blue Team Name
              </label>
              <input
                type="text"
                maxLength={20}
                value={blueName}
                onChange={(e) => setBlueName(e.target.value)}
                placeholder="Blue Player"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-blue-500/40 focus:border-blue-400 focus:outline-none text-amber-50 font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-amber-300 mb-1.5">
                First Move
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setStartingTurn('red')}
                  className={`py-2.5 rounded-xl font-semibold text-sm border transition ${
                    startingTurn === 'red'
                      ? 'bg-red-600/85 border-red-400 text-white shadow'
                      : 'bg-black/30 border-amber-500/20 text-amber-200/70'
                  }`}
                >
                  Red First
                </button>
                <button
                  type="button"
                  onClick={() => setStartingTurn('blue')}
                  className={`py-2.5 rounded-xl font-semibold text-sm border transition ${
                    startingTurn === 'blue'
                      ? 'bg-blue-600/85 border-blue-400 text-white shadow'
                      : 'bg-black/30 border-amber-500/20 text-amber-200/70'
                  }`}
                >
                  Blue First
                </button>
              </div>
            </div>

            <button
              onClick={() =>
                onStartLocalOrBot({
                  mode: 'local',
                  redName: redName.trim() || 'Red Player',
                  blueName: blueName.trim() || 'Blue Player',
                  startingTurn,
                })
              }
              className="mt-2 w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-amber-950 font-extrabold text-base shadow-xl transition active:scale-[0.98]"
            >
              <Swords className="w-5 h-5" />
              Start Local Match
            </button>
          </div>
        )}

        {/* TAB 2: VS COMPUTER (BOT) */}
        {tab === 'bot' && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-amber-300 mb-1.5">
                Your Name
              </label>
              <input
                type="text"
                maxLength={20}
                value={botPlayerName}
                onChange={(e) => setBotPlayerName(e.target.value)}
                placeholder="Player"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-amber-500/35 focus:border-amber-400 focus:outline-none text-amber-50 font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-amber-300 mb-1.5">
                Bot Difficulty
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'easy', label: 'Easy', desc: 'Casual' },
                    { id: 'medium', label: 'Medium', desc: 'Balanced' },
                    { id: 'hard', label: 'Hard', desc: 'Master' },
                  ] as const
                ).map((lvl) => (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => setDifficulty(lvl.id)}
                    className={`py-2.5 px-2 rounded-xl border text-center transition ${
                      difficulty === lvl.id
                        ? 'bg-amber-500 border-amber-300 text-amber-950 shadow'
                        : 'bg-black/35 border-amber-500/20 text-amber-100 hover:bg-amber-950/50'
                    }`}
                  >
                    <div className="font-bold text-sm">{lvl.label}</div>
                    <div
                      className={`text-[10px] ${
                        difficulty === lvl.id ? 'text-amber-900' : 'text-amber-200/60'
                      }`}
                    >
                      {lvl.desc}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-amber-300 mb-1.5">
                Choose Your Team
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPlayerTeam('red')}
                  className={`py-2.5 rounded-xl font-semibold text-sm border transition ${
                    playerTeam === 'red'
                      ? 'bg-red-600/85 border-red-400 text-white shadow'
                      : 'bg-black/30 border-amber-500/20 text-amber-200/70'
                  }`}
                >
                  Play as Red (1st)
                </button>
                <button
                  type="button"
                  onClick={() => setPlayerTeam('blue')}
                  className={`py-2.5 rounded-xl font-semibold text-sm border transition ${
                    playerTeam === 'blue'
                      ? 'bg-blue-600/85 border-blue-400 text-white shadow'
                      : 'bg-black/30 border-amber-500/20 text-amber-200/70'
                  }`}
                >
                  Play as Blue (2nd)
                </button>
              </div>
            </div>

            <button
              onClick={() =>
                onStartLocalOrBot({
                  mode: 'bot',
                  playerName: botPlayerName.trim() || 'Player',
                  playerTeam,
                  difficulty,
                })
              }
              className="mt-2 w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-amber-950 font-extrabold text-base shadow-xl transition active:scale-[0.98]"
            >
              <Bot className="w-5 h-5" />
              Play vs Computer
            </button>
          </div>
        )}

        {/* TAB 3: ONLINE MULTIPLAYER (temporarily commented out for static deployment)
        {tab === 'online' && ( ... )}
        */}
      </div>
    </div>
  );
}
