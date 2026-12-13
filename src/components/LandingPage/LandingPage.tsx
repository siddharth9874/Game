import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowDown, ArrowRight, Crown, Palette, Sparkles, X } from 'lucide-react';
import {
  JAMMIE_EXPRESSIONS,
  JAMMIE_FLAVORS,
  JAMMIE_HEADGEARS,
  JammieCustomization,
} from '../../game/JammieCharacterConfig';
import { QuizCategory } from '../../game/GameState';
import { JammieAvatarSvg } from '../JammieCrew/JammieAvatarSvg';

interface LandingPageProps {
  introScrollProgress: number;
  groovePlaying: boolean;
  characterConfig: JammieCustomization;
  selectedCategory: QuizCategory;
  onUpdateCharacter: (next: JammieCustomization) => void;
  onCategoryChange: (category: QuizCategory) => void;
  onToggleGroove: () => void;
  onStart: () => void;
  showFoundersClub: boolean;
  onOpenFoundersClub: () => void;
}

export function LandingPage({
  introScrollProgress,
  groovePlaying,
  characterConfig,
  selectedCategory,
  onUpdateCharacter,
  onCategoryChange,
  onToggleGroove,
  onStart,
  showFoundersClub,
  onOpenFoundersClub,
}: LandingPageProps) {
  const [customizerOpen, setCustomizerOpen] = useState(false);

  // Real-time 3D perspective scroll-tilt matching jammie.ai (00:00 -> 00:02)
  const p = Math.max(0, Math.min(1, introScrollProgress));
  const heroTiltDeg = p * 44;
  const heroScale = 1 - p * 0.22;
  const heroTranslateY = -p * 44;
  const heroOpacity = Math.max(0, 1 - p * 1.28);
  const domeTranslateY = p * 120;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-20 flex flex-col justify-between overflow-hidden pointer-events-none"
    >
      {/* Signature Jammie Floating Top-Center Warm Cream Capsule Navbar (stays pinned while scrolling!) */}
      <header className="relative z-30 flex items-center justify-center pt-3 sm:pt-5 px-3 pointer-events-auto">
        <div className="flex items-center gap-2 sm:gap-4 bg-[#F5F3EE] text-[#111111] rounded-full pl-2 pr-1.5 py-1 sm:py-1.5 shadow-[0_14px_34px_rgba(0,0,0,0.28)] border border-[#111111]/12 max-w-full">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <JammieAvatarSvg
              flavor={characterConfig.flavor}
              expression={characterConfig.expression}
              headgear={characterConfig.headgear}
              className="w-8 h-8 sm:w-9 sm:h-9 shrink-0"
            />
            <span className="font-display text-lg sm:text-xl font-black tracking-tight text-[#111111] leading-none whitespace-nowrap">
              jammie 12
            </span>
          </div>

          {/* Signature jammie.ai audio-wave equalizer toggle */}
          <button
            type="button"
            onClick={onToggleGroove}
            title={groovePlaying ? 'Pause Jammie Groove' : 'Play Jammie Groove'}
            aria-label={groovePlaying ? 'Pause Jammie Groove' : 'Play Jammie Groove'}
            aria-pressed={groovePlaying}
            className={`h-7 sm:h-8 px-2 sm:px-2.5 rounded-full inline-flex items-end justify-center gap-[3px] pb-1.5 sm:pb-2 transition-colors cursor-pointer ${
              groovePlaying ? 'bg-[#DF1F14]/12' : 'hover:bg-[#111111]/8'
            }`}
          >
            {[0, 1, 2, 3].map((bar) => (
              <motion.span
                key={bar}
                animate={
                  groovePlaying
                    ? {
                        height:
                          bar % 2 === 0 ? ['6px', '14px', '8px', '15px', '6px'] : ['12px', '5px', '14px', '7px', '12px'],
                      }
                    : { height: bar === 1 || bar === 2 ? '10px' : '5px' }
                }
                transition={
                  groovePlaying
                    ? { repeat: Infinity, duration: 0.72 + bar * 0.08, ease: 'easeInOut' }
                    : { duration: 0.2 }
                }
                className={`w-[3px] rounded-full ${groovePlaying ? 'bg-[#DF1F14]' : 'bg-[#111111]'}`}
              />
            ))}
          </button>

          {showFoundersClub && (
            <button
              type="button"
              onClick={onOpenFoundersClub}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-black text-[#111111] bg-[#FFD479]/55 hover:bg-[#FFD479] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Crown className="w-3.5 h-3.5 text-[#DF1F14]" aria-hidden="true" />
              <span>Founders Club</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setCustomizerOpen((v) => !v)}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-[#111111] hover:bg-[#111111]/8 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Palette className="w-3.5 h-3.5 text-[#DF1F14]" aria-hidden="true" />
            <span>{customizerOpen ? 'Hide Studio' : 'Customize Jammie'}</span>
          </button>

          <button
            type="button"
            onClick={onStart}
            className="px-3.5 sm:px-4 py-1.5 rounded-full bg-[#111111] hover:bg-[#27272A] text-[#F5F3EE] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            let&apos;s jam
          </button>
        </div>
      </header>

      {/* Center Hero Typography — compact at top so 3D wordmark + Jammie mascot sit cleanly in the middle */}
      <main
        className="relative z-10 flex-1 flex flex-col items-center justify-start pt-1 sm:pt-2 px-4 sm:px-6 text-center pointer-events-none origin-bottom will-change-transform"
        style={{
          transform: `perspective(1100px) rotateX(${heroTiltDeg}deg) translateY(${heroTranslateY}px) scale(${heroScale})`,
          opacity: heroOpacity,
        }}
      >
        <h1 className="sr-only">jammie 12 — 3D Sports Quiz Arena</h1>

        <motion.p
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="text-base sm:text-2xl md:text-3xl font-extrabold tracking-tight text-[#F5F3EE] max-w-2xl text-balance"
        >
          what if growth marketing was a 3D sport?
        </motion.p>

        <div className="pointer-events-auto mt-2 flex flex-wrap justify-center gap-2">
          {([
            { id: 'founder', label: 'Founder' },
            { id: 'marketing', label: 'Marketing' },
          ] as const).map((category) => {
            const selected = selectedCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onCategoryChange(category.id)}
                aria-pressed={selected}
                className={`rounded-full border-2 px-4 py-1 sm:px-5 sm:py-1.5 text-xs sm:text-sm font-extrabold transition-colors cursor-pointer ${
                  selected
                    ? 'border-[#F5F3EE] bg-[#F5F3EE] text-[#111111]'
                    : 'border-[#F5F3EE]/45 bg-black/25 text-[#F5F3EE] hover:bg-[#F5F3EE]/15'
                }`}
              >
                {category.label}
              </button>
            );
          })}
        </div>
        <p className="mt-1.5 text-[11px] font-semibold text-[#F5F3EE]/80">
          12 challenges · 4 rounds of 3 · randomized each play
        </p>
      </main>

      {/* Live Jammie Character Customizer Panel */}
      <AnimatePresence>
        {customizerOpen && (
          <motion.aside
            initial={{ x: 24, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 24, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="fixed right-3 sm:right-6 top-16 sm:top-22 z-30 w-[min(320px,calc(100vw-1.5rem))] max-h-[68vh] overflow-y-auto rounded-2xl bg-[#F5F3EE] text-[#111111] p-4 sm:p-5 shadow-[0_24px_60px_rgba(0,0,0,0.45)] border-2 border-[#111111] pointer-events-auto"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#111111]/12">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#DF1F14]" aria-hidden="true" />
                <h2 className="font-bold text-sm text-[#111111]">Customize Your Jammie</h2>
              </div>
              <button
                type="button"
                onClick={() => setCustomizerOpen(false)}
                aria-label="Close customizer"
                className="w-7 h-7 rounded-full hover:bg-[#111111]/8 inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Flavor Color Swatches */}
            <div className="mt-4">
              <p className="text-xs font-bold text-[#111111]/65 mb-2">Jar Flavor</p>
              <div className="grid grid-cols-3 gap-1.5">
                {JAMMIE_FLAVORS.map((flav) => {
                  const active = characterConfig.flavor === flav.id;
                  return (
                    <button
                      key={flav.id}
                      type="button"
                      onClick={() => onUpdateCharacter({ ...characterConfig, flavor: flav.id })}
                      className={`flex items-center gap-2 px-2.5 py-2 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-[#111111] text-[#F5F3EE] border-[#111111]'
                          : 'bg-white text-[#111111] border-[#111111]/15 hover:border-[#111111]/45'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-[#111111]/30 shrink-0"
                        style={{ backgroundColor: flav.bodyHex }}
                      />
                      <span className="truncate">{flav.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Expression Picker */}
            <div className="mt-4">
              <p className="text-xs font-bold text-[#111111]/65 mb-2">Expression</p>
              <div className="grid grid-cols-2 gap-1.5">
                {JAMMIE_EXPRESSIONS.map((exp) => {
                  const active = characterConfig.expression === exp.id;
                  return (
                    <button
                      key={exp.id}
                      type="button"
                      onClick={() => onUpdateCharacter({ ...characterConfig, expression: exp.id })}
                      className={`px-3 py-2 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-[#DF1F14] text-[#F5F3EE] border-[#DF1F14]'
                          : 'bg-white text-[#111111] border-[#111111]/15 hover:border-[#111111]/45'
                      }`}
                    >
                      {exp.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Headgear Picker */}
            <div className="mt-4">
              <p className="text-xs font-bold text-[#111111]/65 mb-2">Lid &amp; Headgear</p>
              <div className="grid grid-cols-2 gap-1.5">
                {JAMMIE_HEADGEARS.map((hg) => {
                  const active = characterConfig.headgear === hg.id;
                  return (
                    <button
                      key={hg.id}
                      type="button"
                      onClick={() => onUpdateCharacter({ ...characterConfig, headgear: hg.id })}
                      className={`px-3 py-2 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-[#146EF5] text-[#F5F3EE] border-[#146EF5]'
                          : 'bg-white text-[#111111] border-[#111111]/15 hover:border-[#111111]/45'
                      }`}
                    >
                      {hg.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Lowered Responsive Warm Cream Horizon Dome so the full 3D Jammie character stays 100% visible on mobile & desktop */}
      <div
        className="relative z-10 w-full flex flex-col items-center justify-end pb-3 sm:pb-6 pt-3.5 sm:pt-7 pointer-events-auto will-change-transform"
        style={{
          transform: `translateY(${domeTranslateY}px)`,
          opacity: heroOpacity,
        }}
      >
        <div
          aria-hidden="true"
          className="absolute inset-x-[-20%] bottom-[-76%] sm:bottom-[-64%] h-[160%] sm:h-[180%] rounded-[50%] bg-[#F5F3EE] shadow-[0_-14px_40px_rgba(0,0,0,0.2)]"
        />

        <div className="relative z-10 flex flex-col items-center gap-1.5 sm:gap-2.5 px-4 sm:px-6">
          <div className="flex items-center gap-2 sm:gap-3 justify-center">
            <button
              type="button"
              onClick={onStart}
              className="group inline-flex items-center gap-2 px-5 py-2.5 sm:px-8 sm:py-3.5 rounded-full bg-[#DF1F14] hover:bg-[#C41910] active:scale-[0.98] text-[#F5F3EE] font-extrabold text-sm sm:text-base md:text-lg tracking-wide shadow-[0_10px_24px_rgba(223,31,20,0.36)] transition-all cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111111]"
            >
              <span>let&apos;s jam</span>
              <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setCustomizerOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-4 py-2.5 sm:px-5 sm:py-3.5 rounded-full bg-[#111111] hover:bg-[#27272A] text-[#F5F3EE] font-bold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <Palette className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#E8A812]" aria-hidden="true" />
              <span>Customize</span>
              <span className="hidden sm:inline">Jammie</span>
            </button>
          </div>

          {/* Authentic Jammie Scroll-To-Enter Path Cue */}
          <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-[#111111]/70">
            <motion.span
              animate={{ y: [0, 3, 0] }}
              transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
              className="inline-flex"
            >
              <ArrowDown className="w-3.5 h-3.5 text-[#DF1F14]" aria-hidden="true" />
            </motion.span>
            <span className="sm:hidden">swipe up or tap let&apos;s jam</span>
            <span className="hidden sm:inline">scroll down to drop onto the 3D path · or press let&apos;s jam</span>
          </div>

          {p > 0.02 && (
            <div className="w-40 sm:w-44 h-1.5 rounded-full bg-[#111111]/12 overflow-hidden">
              <div
                className="h-full bg-[#DF1F14] rounded-full transition-all duration-75"
                style={{ width: `${Math.min(100, Math.round((p / 0.82) * 100))}%` }}
              />
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
