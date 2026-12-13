import { AnimatePresence, motion } from 'motion/react';
import { ArrowDown, ArrowRight, Check, CheckCircle2, Home, Play, RotateCcw, Sparkles, TrendingUp } from 'lucide-react';
import { AnswerQuality, GameSnapshot, QuizQuestion, StageConfig } from '../../game/GameState';
import { JammieCustomization } from '../../game/JammieCharacterConfig';
import {
  CUISINE_OPTIONS,
  DESTINATION_OPTIONS,
  PersonalizationConfig,
  SUPERHERO_OPTIONS,
  ThemeOption,
} from '../../game/PersonalizationConfig';
import { JammieAvatarSvg } from '../JammieCrew/JammieAvatarSvg';

interface ResultOverlayProps {
  snapshot: GameSnapshot;
  question: QuizQuestion;
  stageConfig: StageConfig;
  isFinalStage: boolean;
  isRoundEnd: boolean;
  onNextStage: () => void;
}

const TIER_STYLES: Record<
  AnswerQuality,
  {
    strip: string;
    headline: string;
    iconColor: string;
  }
> = {
  best: {
    strip: 'bg-[#109E5B]',
    headline: 'BULLSEYE · CORRECT',
    iconColor: 'text-[#109E5B]',
  },
  mid: {
    strip: 'bg-[#146EF5]',
    headline: 'STRONG TRY',
    iconColor: 'text-[#146EF5]',
  },
  avg: {
    strip: 'bg-[#E8A812]',
    headline: 'KEEP PRACTICING',
    iconColor: 'text-[#E8A812]',
  },
};

export function ResultOverlay({
  snapshot,
  question,
  stageConfig,
  isFinalStage,
  isRoundEnd,
  onNextStage,
}: ResultOverlayProps) {
  const attempt = snapshot.lastAttempt;
  const visible = snapshot.phase === 'RESULT' && attempt !== null;
  const bestOpt = question.options[question.correctIndex];
  const selectedOpt = attempt ? question.options[attempt.selectedIndex] : null;
  const tier = attempt ? TIER_STYLES[attempt.quality] : TIER_STYLES.best;

  return (
    <AnimatePresence>
      {visible && attempt && selectedOpt && (
        <motion.div
          key={`result-${attempt.questionId}`}
          initial={{ y: 28, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 20, opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-4 sm:bottom-5 left-1/2 -translate-x-1/2 z-30 w-[min(740px,93vw)] pointer-events-auto"
        >
          <div className="rounded-2xl bg-[#F5F3EE] text-[#111111] border-2 border-[#111111] overflow-hidden shadow-[0_20px_54px_rgba(0,0,0,0.62)]">
            {/* Vivid Jammie 3-tier top color strip */}
            <div className={`h-2 w-full ${tier.strip}`} aria-hidden="true" />

            <div className="px-4 py-3.5 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  {attempt.quality === 'best' ? (
                    <Sparkles className={`w-5 h-5 ${tier.iconColor} shrink-0`} aria-hidden="true" />
                  ) : attempt.quality === 'mid' ? (
                    <TrendingUp className={`w-5 h-5 ${tier.iconColor} shrink-0`} aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className={`w-5 h-5 ${tier.iconColor} shrink-0`} aria-hidden="true" />
                  )}
                  <h3 className="font-display text-xl sm:text-2xl md:text-3xl font-black tracking-wide text-[#111111] leading-none">
                    {tier.headline}
                  </h3>
                </div>

                <p className="text-xs sm:text-sm text-[#111111]/85 font-medium leading-relaxed max-w-xl">
                  {selectedOpt.feedback}
                </p>

                {attempt.quality !== 'best' && (
                  <p className="text-xs font-extrabold text-[#109E5B]">
                    Correct answer: {bestOpt.letter}. {bestOpt.label}
                  </p>
                )}
              </div>

              <div className="flex flex-col items-stretch sm:items-end gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={onNextStage}
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 sm:py-3 rounded-full bg-[#DF1F14] hover:bg-[#C41910] text-[#F5F3EE] font-extrabold text-sm transition-colors cursor-pointer whitespace-nowrap shadow-[0_8px_22px_rgba(223,31,20,0.34)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
                >
                  <span>
                    {isFinalStage
                      ? 'Celebrate Final Round'
                      : isRoundEnd
                        ? 'Celebrate Round'
                        : `Scroll to Stage ${stageConfig.stageNumber + 1}`}
                  </span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                {!isFinalStage && (
                  <span className="inline-flex items-center justify-center sm:justify-end gap-1 text-[11px] font-bold text-[#111111]/60">
                    <ArrowDown className="w-3 h-3 text-[#DF1F14]" aria-hidden="true" />
                    <span>scroll down or swipe up to next question · or click next</span>
                  </span>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface RoundCelebrationProps {
  roundNumber: number;
  totalRounds: number;
  characterConfig: JammieCustomization;
  personalization: PersonalizationConfig;
  onUpdatePersonalization: (next: PersonalizationConfig) => void;
  onPlaySelectSound: () => void;
  onContinue: () => void;
}

const NEXT_ROUND_PROMPTS: Record<
  number,
  {
    key: 'destination' | 'cuisine' | 'superhero';
    heading: string;
    options: readonly ThemeOption<string>[];
  }
> = {
  1: {
    key: 'destination',
    heading: 'What place do you want for Round 2?',
    options: DESTINATION_OPTIONS,
  },
  2: {
    key: 'cuisine',
    heading: 'What kind of food do you want for Round 3?',
    options: CUISINE_OPTIONS,
  },
  3: {
    key: 'superhero',
    heading: 'Which superhero would you choose for Round 4?',
    options: SUPERHERO_OPTIONS,
  },
};

export function RoundCelebration({
  roundNumber,
  totalRounds,
  characterConfig,
  personalization,
  onUpdatePersonalization,
  onPlaySelectSound,
  onContinue,
}: RoundCelebrationProps) {
  const isFinalRound = roundNumber === totalRounds;
  const nextPrompt = NEXT_ROUND_PROMPTS[roundNumber];

  return (
    <motion.div
      key={`round-celebration-${roundNumber}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 overflow-y-auto pointer-events-auto"
    >
      <motion.section
        role="dialog"
        aria-modal="true"
        aria-labelledby="round-celebration-title"
        initial={{ y: 22, scale: 0.92, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        exit={{ y: 10, scale: 0.96, opacity: 0 }}
        transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
        className={`relative my-auto w-full ${
          nextPrompt ? 'max-w-xl' : 'max-w-sm'
        } overflow-hidden rounded-3xl border-2 border-[#111111] bg-[#F5F3EE] p-5 text-center text-[#111111] shadow-[0_24px_72px_rgba(0,0,0,0.8)] sm:p-7`}
      >
        <div className="absolute inset-x-0 top-0 flex h-2" aria-hidden="true">
          <div className="flex-1 bg-[#DF1F14]" />
          <div className="flex-1 bg-[#6B2FA0]" />
          <div className="flex-1 bg-[#146EF5]" />
          <div className="flex-1 bg-[#F06418]" />
          <div className="flex-1 bg-[#109E5B]" />
          <div className="flex-1 bg-[#E8A812]" />
        </div>

        <div className="relative mx-auto mt-1 flex h-24 w-36 items-center justify-center">
          <motion.div
            animate={{ y: [0, -10, 0], rotate: [0, 4, -4, 0] }}
            transition={{ repeat: Infinity, duration: 1.15, ease: 'easeInOut' }}
          >
            <JammieAvatarSvg
              flavor={characterConfig.flavor}
              expression="hyped"
              headgear={characterConfig.headgear}
              className="h-22 w-22 drop-shadow-[0_10px_18px_rgba(17,17,17,0.22)]"
            />
          </motion.div>
          <motion.span
            animate={{ scale: [0.8, 1.15, 0.8], rotate: [0, 18, 0] }}
            transition={{ repeat: Infinity, duration: 1.3, ease: 'easeInOut' }}
            className="absolute right-1 top-3 text-[#E8A812]"
            aria-hidden="true"
          >
            <Sparkles className="h-7 w-7" />
          </motion.span>
          <motion.span
            animate={{ scale: [1, 0.75, 1], rotate: [0, -16, 0] }}
            transition={{ repeat: Infinity, duration: 1.1, ease: 'easeInOut', delay: 0.2 }}
            className="absolute left-1 top-8 text-[#DF1F14]"
            aria-hidden="true"
          >
            <Sparkles className="h-5 w-5" />
          </motion.span>
        </div>

        <p className="mt-1 text-xs font-extrabold uppercase tracking-[0.16em] text-[#DF1F14]">
          Round {roundNumber} of {totalRounds} complete
        </p>
        <h2 id="round-celebration-title" className="mt-0.5 font-display text-3xl sm:text-4xl font-black">
          Nice work!
        </h2>

        {nextPrompt ? (
          <div className="mt-4 rounded-2xl border border-[#111111]/12 bg-white/80 p-3.5 sm:p-4 text-left">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#146EF5]">
              Next Up · Round {roundNumber + 1}
            </p>
            <h3 className="mt-0.5 text-base sm:text-lg font-black text-[#111111]">
              {nextPrompt.heading}
            </h3>

            <div
              className={`mt-3 grid gap-2 ${
                nextPrompt.options.length === 3
                  ? 'grid-cols-1 sm:grid-cols-3'
                  : nextPrompt.options.length === 4
                    ? 'grid-cols-2 sm:grid-cols-4'
                    : 'grid-cols-2 sm:grid-cols-5'
              }`}
            >
              {nextPrompt.options.map((opt) => {
                const selected = personalization[nextPrompt.key] === opt.id;
                return (
                  <motion.button
                    key={opt.id}
                    type="button"
                    whileHover={{ y: -2, scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      onPlaySelectSound();
                      onUpdatePersonalization({ ...personalization, [nextPrompt.key]: opt.id });
                    }}
                    aria-pressed={selected}
                    style={{
                      borderColor: selected ? opt.primaryHex : undefined,
                      boxShadow: selected ? `0 8px 20px ${opt.primaryHex}38` : undefined,
                    }}
                    className={`relative flex flex-col items-center justify-center rounded-xl border-2 p-2.5 text-center transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#FFFDF8] text-[#111111]'
                        : 'bg-white border-[#111111]/15 hover:border-[#111111]/40 text-[#111111]'
                    }`}
                  >
                    {selected && (
                      <span
                        className="absolute top-1.5 right-1.5 inline-flex h-4 w-4 items-center justify-center rounded-full text-white"
                        style={{ backgroundColor: opt.primaryHex }}
                      >
                        <Check className="h-2.5 w-2.5 stroke-[3]" aria-hidden="true" />
                      </span>
                    )}
                    <span className="text-2xl sm:text-3xl" aria-hidden="true">
                      {opt.emoji}
                    </span>
                    <span className="mt-1 text-xs font-extrabold">{opt.label}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        ) : (
          <p className="mt-2 text-sm font-medium text-[#111111]/70">
            You made it through all four rounds. Time to see your results!
          </p>
        )}

        <button
          type="button"
          onClick={onContinue}
          className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#DF1F14] px-5 py-3 text-sm font-extrabold text-[#F5F3EE] shadow-[0_8px_22px_rgba(223,31,20,0.34)] transition-colors hover:bg-[#C41910] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
        >
          <span>{isFinalRound ? 'View Championship Results' : `Start Round ${roundNumber + 1}`}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </motion.section>
    </motion.div>
  );
}

interface StageTransitionWipeProps {
  active: boolean;
  nextStageConfig: StageConfig | null;
}

/**
 * Non-blocking top-center Warm Cream banner shown while the continuous 3D Jammie path
 * physically scrolls forward underneath the mascot — zero fullscreen occlusion!
 */
export function StageTransitionWipe({ active, nextStageConfig }: StageTransitionWipeProps) {
  return (
    <AnimatePresence>
      {active && nextStageConfig && (
        <motion.div
          initial={{ y: -18, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -12, opacity: 0 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="fixed top-[4.8rem] left-1/2 -translate-x-1/2 z-30 pointer-events-none"
        >
          <div className="inline-flex items-center gap-2.5 rounded-full bg-[#F5F3EE] text-[#111111] border-2 border-[#111111] px-5 py-2 shadow-[0_12px_30px_rgba(0,0,0,0.5)]">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: nextStageConfig.palette.primary }}
              aria-hidden="true"
            />
            <span className="font-mono-tabular text-xs font-extrabold lowercase tracking-wide whitespace-nowrap">
              scrolling to stage {String(nextStageConfig.stageNumber).padStart(2, '0')} · {nextStageConfig.runwayWord}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface PauseModalProps {
  open: boolean;
  stageConfig: StageConfig;
  onResume: () => void;
  onRestart: () => void;
  onExit: () => void;
}

export function PauseModal({ open, stageConfig, onResume, onRestart, onExit }: PauseModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 pointer-events-auto"
        >
          <div className="w-full max-w-sm rounded-2xl bg-[#F5F3EE] text-[#111111] border-2 border-[#111111] p-6 text-center shadow-[0_24px_64px_rgba(0,0,0,0.7)]">
            <p className="text-xs font-extrabold lowercase text-[#DF1F14]">
              stage {String(stageConfig.stageNumber).padStart(2, '0')} · {stageConfig.title.toLowerCase()}
            </p>
            <h2 className="font-display text-4xl font-black text-[#111111] mt-1">GAME PAUSED</h2>
            <p className="text-sm text-[#111111]/70 font-medium mt-2">
              Catch your breath before your next shot.
            </p>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onResume}
                className="w-full py-3 px-4 rounded-full bg-[#DF1F14] text-[#F5F3EE] font-extrabold text-sm hover:bg-[#C41910] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                <span>Resume Arena</span>
              </button>
              <button
                type="button"
                onClick={onRestart}
                className="w-full py-3 px-4 rounded-full bg-[#111111] text-[#F5F3EE] font-bold text-sm hover:bg-[#27272A] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Restart from Stage 1</span>
              </button>
              <button
                type="button"
                onClick={onExit}
                className="w-full py-3 px-4 rounded-full border-2 border-[#111111]/20 text-[#111111] font-bold text-sm hover:bg-[#111111]/6 inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Home className="w-4 h-4" aria-hidden="true" />
                <span>Return to Title</span>
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
