import { ChevronLeft, ChevronRight, Pause, Play, SkipForward, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface TutorialOverlayProps {
  onClose: (dontShowAgain: boolean) => void;
}

interface SceneDef {
  id: number;
  titleEn: string;
  titleHi: string;
  captionEn: string;
  captionHi: string;
  durationMs: number;
}

const SCENES: SceneDef[] = [
  {
    id: 0,
    titleEn: '1. Tap a Goti & Move 1 Step',
    titleHi: '1. Goti Chunein aur 1 Kadam Chalein',
    captionEn: 'Tap any of your gotis, then tap a glowing green dot along a connected line to move.',
    captionHi: 'Apni goti par tap karein, phir hari (green) chamakti jagah par tap karke 1 kadam chalein.',
    durationMs: 3600,
  },
  {
    id: 1,
    titleEn: '2. Jump Over Opponent to Capture',
    titleHi: '2. Opponent Ke Upar Jump Karke Kaatein',
    captionEn: 'When an opponent goti is next to yours with an empty spot behind it, tap the amber ring to jump & capture!',
    captionHi: 'Agar bagal mein opponent ki goti hai aur peeche jagah khali hai, toh peele (amber) ring par tap karke jump maarein!',
    durationMs: 4000,
  },
  {
    id: 2,
    titleEn: '3. Chain Multiple Captures (Optional)',
    titleHi: '3. Ek Turn Mein Kai Gotiyan Kaatein (Optional)',
    captionEn: 'If another jump is available after landing, keep capturing — or press End Turn anytime.',
    captionHi: 'Land karne ke baad aur kaatne ka mauka ho toh lagatar kaatein — ya End Turn daba kar ruk jaayein.',
    durationMs: 4200,
  },
  {
    id: 3,
    titleEn: '4. Capture All 9 Gotis to Win!',
    titleHi: '4. Saari 9 Gotiyan Kaat Kar Jeetein!',
    captionEn: 'The first player to remove all 9 opponent gotis wins the Chaupal match.',
    captionHi: 'Jo player opponent ki saari 9 gotiyan khatam kar dega, woh match jeet jayega!',
    durationMs: 3400,
  },
];

// Exact 21-node board coordinates scaled to 320x320 SVG viewBox
const NODES: Record<string, [number, number]> = {
  A1: [40, 40],
  A2: [160, 40],
  A3: [280, 40],
  A6: [80, 80],
  A5: [160, 80],
  A4: [240, 80],
  A7: [120, 120],
  A8: [160, 120],
  A9: [200, 120],
  ML: [40, 160],
  C: [160, 160],
  MR: [280, 160],
  B7: [120, 200],
  B8: [160, 200],
  B9: [200, 200],
  B6: [80, 240],
  B5: [160, 240],
  B4: [240, 240],
  B1: [40, 280],
  B2: [160, 280],
  B3: [280, 280],
};

const LINES: Array<[string, string]> = [
  ['A1', 'A3'],
  ['A6', 'A4'],
  ['A7', 'A9'],
  ['ML', 'MR'],
  ['B7', 'B9'],
  ['B6', 'B4'],
  ['B1', 'B3'],
  ['A1', 'B1'],
  ['A2', 'B2'],
  ['A3', 'B3'],
  ['A1', 'B3'],
  ['A3', 'B1'],
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

function easeInOut(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

export function TutorialOverlay({ onClose }: TutorialOverlayProps) {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [progress, setProgress] = useState(0); // 0..1 within current scene
  const [isPlaying, setIsPlaying] = useState(true);
  const [lang, setLang] = useState<'en' | 'hinglish'>('en');
  const [dontShowAgain, setDontShowAgain] = useState(true);

  const scene = SCENES[sceneIdx];

  useEffect(() => {
    if (!isPlaying) return;
    let last = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      setProgress((prev) => {
        const next = prev + dt / scene.durationMs;
        if (next >= 1) {
          setSceneIdx((s) => (s + 1) % SCENES.length);
          return 0;
        }
        return next;
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, scene.durationMs]);

  const goToScene = (idx: number) => {
    setSceneIdx(idx);
    setProgress(0);
  };

  // Compute animated piece positions & tap indicator for the active scene
  const renderSceneContent = () => {
    // Scene 0: Red A8 -> C (normal 1-step move)
    if (sceneIdx === 0) {
      const selected = progress > 0.16;
      const moveT = easeInOut((progress - 0.52) / 0.32);
      const rx = lerp(NODES.A8[0], NODES.C[0], moveT);
      const ry = lerp(NODES.A8[1], NODES.C[1], moveT);
      const tap1 = progress > 0.08 && progress < 0.24;
      const tap2 = progress > 0.42 && progress < 0.58;

      return (
        <>
          {/* Show green valid move indicator at C once A8 is selected */}
          {selected && moveT < 0.95 && (
            <g>
              <circle cx={NODES.C[0]} cy={NODES.C[1]} r={16} fill="none" stroke="#22c55e" strokeWidth={3} opacity={0.9} />
              <circle cx={NODES.C[0]} cy={NODES.C[1]} r={7} fill="#22c55e" opacity={0.85} />
            </g>
          )}
          {/* Static neighbor Red pieces */}
          {(['A7', 'A9', 'A5'] as const).map((id) => (
            <GotiDot key={id} x={NODES[id][0]} y={NODES[id][1]} team="red" />
          ))}
          {/* Static Blue piece */}
          <GotiDot x={NODES.B8[0]} y={NODES.B8[1]} team="blue" />
          {/* Moving Red piece */}
          <GotiDot x={rx} y={ry} team="red" selected={selected && moveT < 0.98} />
          {/* Tap ripples */}
          {tap1 && <TapRipple x={NODES.A8[0]} y={NODES.A8[1]} />}
          {tap2 && <TapRipple x={NODES.C[0]} y={NODES.C[1]} />}
        </>
      );
    }

    // Scene 1: Red A7 jumps over Blue C -> B9
    if (sceneIdx === 1) {
      const selected = progress > 0.14;
      const moveT = easeInOut((progress - 0.46) / 0.34);
      const rx = lerp(NODES.A7[0], NODES.B9[0], moveT);
      const ry = lerp(NODES.A7[1], NODES.B9[1], moveT) - Math.sin(moveT * Math.PI) * 18;
      const blueCaptured = moveT > 0.55;
      const tap1 = progress > 0.06 && progress < 0.2;
      const tap2 = progress > 0.38 && progress < 0.52;

      return (
        <>
          {selected && moveT < 0.95 && (
            <g>
              <circle cx={NODES.B9[0]} cy={NODES.B9[1]} r={17} fill="none" stroke="#f59e0b" strokeWidth={3} />
              <circle cx={NODES.B9[0]} cy={NODES.B9[1]} r={12} fill="#f59e0b" opacity={0.45} />
              <path
                d={`M ${NODES.A7[0]} ${NODES.A7[1]} Q 175 135 ${NODES.B9[0]} ${NODES.B9[1]}`}
                fill="none"
                stroke="#fbbf24"
                strokeWidth={2.5}
                strokeDasharray="5 4"
              />
            </g>
          )}
          <GotiDot x={NODES.B3[0]} y={NODES.B3[1]} team="blue" />
          {!blueCaptured ? (
            <GotiDot x={NODES.C[0]} y={NODES.C[1]} team="blue" />
          ) : (
            <CapturePop x={NODES.C[0]} y={NODES.C[1]} age={(moveT - 0.55) * 2.2} />
          )}
          <GotiDot x={rx} y={ry} team="red" selected={selected && moveT < 0.98} />
          {tap1 && <TapRipple x={NODES.A7[0]} y={NODES.A7[1]} />}
          {tap2 && <TapRipple x={NODES.B9[0]} y={NODES.B9[1]} />}
        </>
      );
    }

    // Scene 2: Multi-capture chain A7 -> B9 (over C) -> B3 (over B4)
    if (sceneIdx === 2) {
      const t1 = easeInOut((progress - 0.12) / 0.28);
      const t2 = easeInOut((progress - 0.54) / 0.3);

      let rx = NODES.A7[0];
      let ry = NODES.A7[1];
      if (progress < 0.45) {
        rx = lerp(NODES.A7[0], NODES.B9[0], t1);
        ry = lerp(NODES.A7[1], NODES.B9[1], t1) - Math.sin(t1 * Math.PI) * 16;
      } else {
        rx = lerp(NODES.B9[0], NODES.B3[0], t2);
        ry = lerp(NODES.B9[1], NODES.B3[1], t2) - Math.sin(t2 * Math.PI) * 16;
      }

      const cap1 = progress > 0.28;
      const cap2 = progress > 0.7;

      return (
        <>
          {progress > 0.42 && t2 < 0.95 && (
            <g>
              <circle cx={NODES.B3[0]} cy={NODES.B3[1]} r={17} fill="none" stroke="#f59e0b" strokeWidth={3} />
              <circle cx={NODES.B3[0]} cy={NODES.B3[1]} r={9} fill="#f59e0b" opacity={0.65} />
            </g>
          )}
          {!cap1 ? (
            <GotiDot x={NODES.C[0]} y={NODES.C[1]} team="blue" />
          ) : (
            <CapturePop x={NODES.C[0]} y={NODES.C[1]} age={(progress - 0.28) * 3} />
          )}
          {!cap2 ? (
            <GotiDot x={NODES.B4[0]} y={NODES.B4[1]} team="blue" />
          ) : (
            <CapturePop x={NODES.B4[0]} y={NODES.B4[1]} age={(progress - 0.7) * 3} />
          )}
          <GotiDot x={rx} y={ry} team="red" selected />
          {progress > 0.44 && progress < 0.56 && <TapRipple x={NODES.B3[0]} y={NODES.B3[1]} />}
        </>
      );
    }

    // Scene 3: Victory!
    const t = easeInOut(progress / 0.45);
    const rx = lerp(NODES.C[0], NODES.B8[0], t);
    const ry = lerp(NODES.C[1], NODES.B8[1], t) - Math.sin(t * Math.PI) * 16;
    const won = progress > 0.35;

    return (
      <>
        {!won ? (
          <GotiDot x={NODES.A8[0]} y={NODES.A8[1]} team="blue" />
        ) : null}
        <GotiDot x={rx} y={ry} team="red" />
        <GotiDot x={NODES.A5[0]} y={NODES.A5[1]} team="red" />
        {won && (
          <g>
            <rect x={48} y={120} width={224} height={80} rx={16} fill="#1a0d09" fillOpacity={0.92} stroke="#fbbf24" strokeWidth={2.5} />
            <text x={160} y={154} textAnchor="middle" fill="#fde047" fontSize="16" fontWeight="800">
              RED TEAM WINS!
            </text>
            <text x={160} y={178} textAnchor="middle" fill="#fef3c7" fontSize="11.5" fontWeight="600">
              Opponent Gotis Left: 0
            </text>
          </g>
        )}
      </>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-5">
      <div className="w-full max-w-lg rounded-3xl border border-amber-500/40 bg-gradient-to-b from-[#2c170f] to-[#170b07] text-amber-50 shadow-2xl overflow-hidden">
        {/* Top Header */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-amber-500/20">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/40 text-amber-300 text-[10px] font-bold uppercase tracking-wider">
              Video Guide
            </span>
            <span className="text-sm sm:text-base font-bold text-amber-100">
              {lang === 'en' ? 'How to Play' : 'Khelne Ka Tareeka'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex rounded-full bg-black/45 border border-amber-500/30 p-0.5 text-[11px] font-bold">
              <button
                onClick={() => setLang('en')}
                className={`px-2.5 py-1 rounded-full transition ${
                  lang === 'en' ? 'bg-amber-500 text-amber-950' : 'text-amber-200/75'
                }`}
              >
                EN
              </button>
              <button
                onClick={() => setLang('hinglish')}
                className={`px-2.5 py-1 rounded-full transition ${
                  lang === 'hinglish' ? 'bg-amber-500 text-amber-950' : 'text-amber-200/75'
                }`}
              >
                Hinglish
              </button>
            </div>
            <button
              onClick={() => onClose(dontShowAgain)}
              className="p-1.5 rounded-full bg-amber-950/70 hover:bg-amber-900 text-amber-200 transition"
              aria-label="Close tutorial"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Animated Board Stage */}
        <div className="p-4 sm:p-5 flex flex-col items-center">
          <div className="w-full max-w-[280px] sm:max-w-[300px] aspect-square rounded-2xl bg-gradient-to-br from-[#6e3f1d] to-[#3f210e] border-2 border-amber-500/45 shadow-inner p-2">
            <svg viewBox="0 0 320 320" className="w-full h-full">
              {/* Board lines */}
              {LINES.map(([a, b]) => (
                <line
                  key={`${a}-${b}`}
                  x1={NODES[a][0]}
                  y1={NODES[a][1]}
                  x2={NODES[b][0]}
                  y2={NODES[b][1]}
                  stroke="#d6b16a"
                  strokeWidth={3}
                  strokeLinecap="round"
                  opacity={0.85}
                />
              ))}
              {/* 21 intersection sockets */}
              {Object.entries(NODES).map(([id, [nx, ny]]) => (
                <circle
                  key={id}
                  cx={nx}
                  cy={ny}
                  r={6.5}
                  fill="#2c160a"
                  stroke="#b48a3e"
                  strokeWidth={1.5}
                />
              ))}
              {/* Animated scene */}
              {renderSceneContent()}
            </svg>
          </div>

          {/* Caption */}
          <div className="mt-3.5 text-center min-h-[76px]">
            <h3 className="text-base sm:text-lg font-extrabold text-amber-300">
              {lang === 'en' ? scene.titleEn : scene.titleHi}
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-amber-100/85 leading-relaxed">
              {lang === 'en' ? scene.captionEn : scene.captionHi}
            </p>
          </div>

          {/* Video Timeline Progress Bars */}
          <div className="mt-3 w-full grid grid-cols-4 gap-1.5">
            {SCENES.map((s, idx) => {
              const fill = idx < sceneIdx ? 100 : idx === sceneIdx ? progress * 100 : 0;
              return (
                <button
                  key={s.id}
                  onClick={() => goToScene(idx)}
                  className="h-1.5 rounded-full bg-amber-950 overflow-hidden cursor-pointer"
                  aria-label={`Jump to step ${idx + 1}`}
                >
                  <div
                    className="h-full bg-amber-400 transition-none"
                    style={{ width: `${fill}%` }}
                  />
                </button>
              );
            })}
          </div>

          {/* Player Controls */}
          <div className="mt-3 w-full flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => goToScene((sceneIdx - 1 + SCENES.length) % SCENES.length)}
                className="p-2 rounded-xl bg-amber-950/80 hover:bg-amber-900 text-amber-200 transition"
                aria-label="Previous step"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsPlaying((p) => !p)}
                className="p-2 rounded-xl bg-amber-950/80 hover:bg-amber-900 text-amber-200 transition"
                aria-label={isPlaying ? 'Pause tutorial' : 'Play tutorial'}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
              <button
                onClick={() => goToScene((sceneIdx + 1) % SCENES.length)}
                className="p-2 rounded-xl bg-amber-950/80 hover:bg-amber-900 text-amber-200 transition"
                aria-label="Next step"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={() => onClose(dontShowAgain)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-amber-950 font-extrabold text-sm shadow-lg transition active:scale-95"
            >
              <span>{lang === 'en' ? 'Start Playing' : 'Khel Shuru Karein'}</span>
              <SkipForward className="w-4 h-4" />
            </button>
          </div>

          {/* Don't show again checkbox */}
          <label className="mt-3 flex items-center gap-2 text-xs text-amber-200/70 cursor-pointer">
            <input
              type="checkbox"
              checked={dontShowAgain}
              onChange={(e) => setDontShowAgain(e.target.checked)}
              className="accent-amber-500 rounded"
            />
            <span>Don&apos;t show automatically next time</span>
          </label>
        </div>
      </div>
    </div>
  );
}

function GotiDot({
  x,
  y,
  team,
  selected = false,
}: {
  x: number;
  y: number;
  team: 'red' | 'blue';
  selected?: boolean;
}) {
  const fill = team === 'red' ? '#dc2626' : '#2563eb';
  const stroke = selected ? '#fde047' : team === 'red' ? '#fca5a5' : '#93c5fd';
  return (
    <g>
      {selected && (
        <circle cx={x} cy={y} r={17} fill="none" stroke="#fde047" strokeWidth={2.5} opacity={0.9} />
      )}
      <circle cx={x} cy={y} r={12.5} fill={fill} stroke={stroke} strokeWidth={2.2} />
      <circle cx={x - 3.5} cy={y - 3.5} r={3.5} fill="#ffffff" opacity={0.35} />
    </g>
  );
}

function TapRipple({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={22} fill="none" stroke="#ffffff" strokeWidth={2.5} opacity={0.85} />
      <circle cx={x} cy={y} r={15} fill="#ffffff" opacity={0.22} />
    </g>
  );
}

function CapturePop({ x, y, age }: { x: number; y: number; age: number }) {
  if (age > 1) return null;
  const r = 10 + age * 18;
  return (
    <circle
      cx={x}
      cy={y}
      r={r}
      fill="none"
      stroke="#fbbf24"
      strokeWidth={3}
      opacity={Math.max(0, 1 - age)}
    />
  );
}
