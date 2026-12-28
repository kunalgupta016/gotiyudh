import { X } from 'lucide-react';
import { useState } from 'react';

interface HowToPlayModalProps {
  onClose: () => void;
}

export function HowToPlayModal({ onClose }: HowToPlayModalProps) {
  const [lang, setLang] = useState<'en' | 'hinglish'>('en');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-6">
      <div className="relative w-full max-w-xl max-h-[90dvh] overflow-y-auto rounded-2xl border border-amber-500/35 bg-gradient-to-b from-[#2b1710] to-[#1a0d09] text-amber-50 shadow-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/20 pb-3 mb-4">
          <h2 className="text-xl sm:text-2xl font-bold tracking-wide text-amber-300">
            {lang === 'en' ? 'How to Play Goti Yudh' : 'Goti Yudh Kaise Khelein'}
          </h2>

          <div className="flex items-center gap-2">
            {/* Language Toggle */}
            <div className="flex rounded-full bg-black/45 border border-amber-500/30 p-0.5 text-xs font-bold">
              <button
                onClick={() => setLang('en')}
                className={`px-3 py-1 rounded-full transition ${
                  lang === 'en' ? 'bg-amber-500 text-amber-950' : 'text-amber-200/75 hover:text-amber-100'
                }`}
              >
                English
              </button>
              <button
                onClick={() => setLang('hinglish')}
                className={`px-3 py-1 rounded-full transition ${
                  lang === 'hinglish'
                    ? 'bg-amber-500 text-amber-950'
                    : 'text-amber-200/75 hover:text-amber-100'
                }`}
              >
                Hinglish
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-full bg-amber-950/70 hover:bg-amber-900/80 text-amber-200 transition active:scale-95"
              aria-label="Close rules"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {lang === 'en' ? (
          <div className="space-y-5 text-sm sm:text-base text-amber-100/90 leading-relaxed">
            {/* 1. Setup */}
            <section className="rounded-xl bg-black/25 border border-amber-500/15 p-4">
              <h3 className="font-semibold text-amber-300 mb-1.5">1. Setup &amp; Objective</h3>
              <p>
                Each player begins with <strong>9 gotis</strong> (Red at the top, Blue at the bottom) on the 21-point wooden board. The 3 middle intersections start empty.
              </p>
              <p className="mt-1.5 text-amber-200/80">
                <strong>Goal:</strong> Capture all 9 of your opponent&apos;s gotis to win!
              </p>
            </section>

            {/* 2. Normal Movement */}
            <section className="rounded-xl bg-black/25 border border-amber-500/15 p-4 flex flex-col sm:flex-row gap-4 items-center">
              <div className="flex-1">
                <h3 className="font-semibold text-emerald-400 mb-1.5">2. Normal Movement</h3>
                <p>
                  Players take turns moving <strong>one goti</strong> by <strong>one step</strong> along any engraved line to an adjacent <strong>empty</strong> intersection (forward, backward, sideways, or diagonal where a line exists).
                </p>
                <p className="mt-1 text-xs text-amber-200/70">
                  You cannot skip intersections or land on occupied points during a normal move.
                </p>
              </div>
              <RuleMoveDiagram />
            </section>

            {/* 3. Capture & Multi-Capture */}
            <section className="rounded-xl bg-black/25 border border-amber-500/15 p-4 flex flex-col sm:flex-row gap-4 items-center">
              <div className="flex-1">
                <h3 className="font-semibold text-amber-400 mb-1.5">3. Capturing &amp; Chain Jumps</h3>
                <p>
                  Jump over an adjacent opponent goti along a <strong>straight connected line</strong> to land on the empty point immediately beyond it. The jumped goti is removed!
                </p>
                <ul className="mt-2 list-disc list-inside space-y-1 text-xs sm:text-sm text-amber-100/85">
                  <li><strong>Capturing is optional</strong> — you may always choose a normal move instead.</li>
                  <li>If another capture is available after landing, you may <strong>chain multiple captures</strong> in the same turn, or press <strong>End Turn</strong> to stop.</li>
                  <li>You cannot jump over your own gotis.</li>
                </ul>
              </div>
              <RuleCaptureDiagram />
            </section>

            {/* 4. Winning */}
            <section className="rounded-xl bg-black/25 border border-amber-500/15 p-4">
              <h3 className="font-semibold text-amber-300 mb-1">4. Winning</h3>
              <p>
                The first player to capture all 9 opponent gotis wins the match. No kings, promotions, or special powers exist.
              </p>
            </section>
          </div>
        ) : (
          <div className="space-y-5 text-sm sm:text-base text-amber-100/90 leading-relaxed">
            {/* 1. Setup */}
            <section className="rounded-xl bg-black/25 border border-amber-500/15 p-4">
              <h3 className="font-semibold text-amber-300 mb-1.5">1. Shuruat aur Maqsad (Setup)</h3>
              <p>
                Har player ke paas <strong>9 gotiyan</strong> hoti hain — Red upar ki taraf aur Blue neeche ki taraf. Beech ke 3 points khali rehte hain.
              </p>
              <p className="mt-1.5 text-amber-200/80">
                <strong>Jeetne ka tareeka:</strong> Opponent ki saari 9 gotiyon ko capture (kaatna) karke khatam karna!
              </p>
            </section>

            {/* 2. Normal Movement */}
            <section className="rounded-xl bg-black/25 border border-amber-500/15 p-4 flex flex-col sm:flex-row gap-4 items-center">
              <div className="flex-1">
                <h3 className="font-semibold text-emerald-400 mb-1.5">2. Normal Chaal (Movement)</h3>
                <p>
                  Bari-bari se ek player apni <strong>ek goti</strong> ko <strong>sirf 1 kadam</strong> aage, peeche, daayein, baayein ya tirchi (diagonal) line par aage wale <strong>khali point</strong> par chal sakta hai — sirf wahan jahan board par line bani ho.
                </p>
                <p className="mt-1 text-xs text-amber-200/70">
                  Normal chaal mein kisi point ko jump nahi kar sakte aur bhari hui jagah par nahi ja sakte.
                </p>
              </div>
              <RuleMoveDiagram />
            </section>

            {/* 3. Capture & Multi-Capture */}
            <section className="rounded-xl bg-black/25 border border-amber-500/15 p-4 flex flex-col sm:flex-row gap-4 items-center">
              <div className="flex-1">
                <h3 className="font-semibold text-amber-400 mb-1.5">3. Goti Kaatna (Capture &amp; Chain Jump)</h3>
                <p>
                  Agar aapki goti ke bilkul bagal mein opponent ki goti hai aur uske turant baad wali seedhi line ka point khali hai, toh aap uske upar se <strong>jump</strong> karke use kaat sakte hain!
                </p>
                <ul className="mt-2 list-disc list-inside space-y-1 text-xs sm:text-sm text-amber-100/85">
                  <li><strong>Kaatna optional hai</strong> — zaroori nahi! Aap chahein toh normal chaal bhi chal sakte hain.</li>
                  <li>Ek baar kaatne ke baad agar usi goti se aage aur kaatne ka mauka ho, toh <strong>ek hi turn mein lagatar kai gotiyan</strong> kaat sakte hain (ya <strong>End Turn</strong> daba kar ruk sakte hain).</li>
                  <li>Apni hi team ki goti ke upar se jump nahi kar sakte.</li>
                </ul>
              </div>
              <RuleCaptureDiagram />
            </section>

            {/* 4. Winning */}
            <section className="rounded-xl bg-black/25 border border-amber-500/15 p-4">
              <h3 className="font-semibold text-amber-300 mb-1">4. Jeet (Winning)</h3>
              <p>
                Jis player ke opponent ki saari 9 gotiyan khatam ho jaati hain, woh match jeet jaata hai. Is game mein koi King ya special power nahi hoti.
              </p>
            </section>
          </div>
        )}

        <button
          onClick={onClose}
          className="mt-5 w-full py-3 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-amber-950 font-bold text-base shadow-lg transition active:scale-[0.98]"
        >
          {lang === 'en' ? 'Got It' : 'Samajh Aa Gaya'}
        </button>
      </div>
    </div>
  );
}

function RuleMoveDiagram() {
  return (
    <svg viewBox="0 0 120 90" className="w-28 h-24 shrink-0 rounded-lg bg-[#3b2112] border border-amber-600/30 p-1">
      <line x1="20" y1="70" x2="100" y2="20" stroke="#d6b16a" strokeWidth="2.5" />
      <line x1="20" y1="70" x2="100" y2="70" stroke="#d6b16a" strokeWidth="2.5" />
      <circle cx="20" cy="70" r="10" fill="#dc2626" stroke="#fde047" strokeWidth="2" />
      <circle cx="60" cy="45" r="7" fill="#22c55e" opacity="0.85" />
      <circle cx="100" cy="70" r="7" fill="#22c55e" opacity="0.85" />
      <path d="M 32 62 L 50 51" stroke="#4ade80" strokeWidth="2" strokeDasharray="3 2" />
    </svg>
  );
}

function RuleCaptureDiagram() {
  return (
    <svg viewBox="0 0 120 90" className="w-28 h-24 shrink-0 rounded-lg bg-[#3b2112] border border-amber-600/30 p-1">
      <line x1="18" y1="45" x2="102" y2="45" stroke="#d6b16a" strokeWidth="2.5" />
      <circle cx="18" cy="45" r="10" fill="#dc2626" stroke="#fde047" strokeWidth="2" />
      <circle cx="60" cy="45" r="10" fill="#2563eb" opacity="0.75" />
      <line x1="53" y1="38" x2="67" y2="52" stroke="#fca5a5" strokeWidth="2.5" />
      <line x1="67" y1="38" x2="53" y2="52" stroke="#fca5a5" strokeWidth="2.5" />
      <circle cx="102" cy="45" r="9" fill="#f59e0b" opacity="0.9" />
      <path d="M 24 32 Q 60 6 96 32" fill="none" stroke="#fbbf24" strokeWidth="2" strokeDasharray="3 2" />
    </svg>
  );
}
