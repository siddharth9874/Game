import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, Play, Sparkles, X } from 'lucide-react';
import {
  CUISINE_OPTIONS,
  DESTINATION_OPTIONS,
  PersonalizationConfig,
  SPORT_OPTIONS,
  SUPERHERO_OPTIONS,
  ThemeOption,
} from '../../game/PersonalizationConfig';

interface PersonalizationWizardProps {
  config: PersonalizationConfig;
  onChange: (next: PersonalizationConfig) => void;
  onPlaySound: () => void;
  onStartChampionship: () => void;
  onClose: () => void;
}

const STEPS = [
  {
    round: 1,
    key: 'sport' as const,
    heading: 'How do you want to play Round 1?',
    badge: 'Round 1 · Choose Your Sport',
    options: SPORT_OPTIONS,
  },
  {
    round: 2,
    key: 'destination' as const,
    heading: 'Where would you love to escape?',
    badge: 'Round 2 · Destination World',
    options: DESTINATION_OPTIONS,
  },
  {
    round: 3,
    key: 'cuisine' as const,
    heading: 'What food makes you happy?',
    badge: 'Round 3 · Cuisine Street',
    options: CUISINE_OPTIONS,
  },
  {
    round: 4,
    key: 'superhero' as const,
    heading: 'Which superhero would you choose?',
    badge: 'Round 4 · Hero Transformation',
    options: SUPERHERO_OPTIONS,
  },
] as const;

export function PersonalizationWizard({
  config,
  onChange,
  onPlaySound,
  onStartChampionship,
  onClose,
}: PersonalizationWizardProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [customizedSteps, setCustomizedSteps] = useState<Set<number>>(() => new Set([0, 1, 2, 3]));

  const currentStep = STEPS[stepIndex];
  const currentSelectedId = config[currentStep.key];
  const activeOption =
    (currentStep.options as readonly ThemeOption<string>[]).find((o) => o.id === currentSelectedId) ??
    currentStep.options[0];

  const previewItems = STEPS.map((step) => {
    const chosenId = config[step.key];
    return (
      (step.options as readonly ThemeOption<string>[]).find((o) => o.id === chosenId) ?? step.options[0]
    );
  });

  function handleSelect(optionId: string) {
    onPlaySound();
    onChange({ ...config, [currentStep.key]: optionId });
    setCustomizedSteps((prev) => new Set(prev).add(stepIndex));
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.28 }}
      className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 overflow-y-auto pointer-events-auto"
      style={{
        background: `radial-gradient(circle at 50% 25%, ${activeOption.primaryHex}55, #0B0B0F 72%)`,
      }}
    >
      <motion.section
        role="dialog"
        aria-modal="true"
        aria-labelledby="personalize-heading"
        initial={{ y: 24, scale: 0.96, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        exit={{ y: 16, scale: 0.96, opacity: 0 }}
        transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
        className="relative my-auto w-full max-w-3xl rounded-3xl border-2 border-[#111111] bg-[#F5F3EE] text-[#111111] shadow-[0_28px_80px_rgba(0,0,0,0.75)] overflow-hidden"
      >
        {/* Dynamic top theme accent bar */}
        <div
          className="h-2.5 w-full transition-colors duration-300"
          style={{
            background: `linear-gradient(90deg, ${activeOption.primaryHex}, ${activeOption.secondaryHex})`,
          }}
        />

        <div className="p-4 sm:p-7">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#DF1F14]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>4-Round World Builder · {customizedSteps.size}/4 customized</span>
              </p>
              <h1 id="personalize-heading" className="mt-1 text-2xl sm:text-3xl font-black tracking-tight">
                Let&apos;s Customize Your Game Experience!
              </h1>
              <p className="mt-1 text-xs sm:text-sm font-medium text-[#111111]/70">
                Choose your favourites, and we&apos;ll build a gaming world just for you.
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Back to title screen"
              className="h-9 w-9 shrink-0 rounded-full border border-[#111111]/20 bg-white hover:bg-[#111111]/8 inline-flex items-center justify-center cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* 4-Round Step Tabs + Progress */}
          <div className="mt-4 grid grid-cols-4 gap-1.5 sm:gap-2">
            {STEPS.map((step, idx) => {
              const isActive = idx === stepIndex;
              const chosen = previewItems[idx];
              return (
                <button
                  key={step.key}
                  type="button"
                  onClick={() => {
                    onPlaySound();
                    setStepIndex(idx);
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border-2 px-2 py-2 text-xs font-extrabold transition-all cursor-pointer ${
                    isActive
                      ? 'border-[#111111] bg-[#111111] text-[#F5F3EE] shadow-md'
                      : 'border-[#111111]/15 bg-white text-[#111111] hover:border-[#111111]/45'
                  }`}
                >
                  <span>{chosen.emoji}</span>
                  <span className="hidden sm:inline truncate">R{step.round}: {chosen.label}</span>
                  <span className="sm:hidden">R{step.round}</span>
                </button>
              );
            })}
          </div>

          {/* Active Round Question + Cards */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep.key}
              initial={{ x: 18, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -18, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5"
            >
              <p
                className="text-xs font-extrabold uppercase tracking-wider"
                style={{ color: activeOption.primaryHex }}
              >
                {currentStep.badge}
              </p>
              <h2 className="mt-0.5 text-xl sm:text-2xl font-black text-[#111111]">
                {currentStep.heading}
              </h2>

              <div
                className={`mt-3.5 grid gap-2.5 ${
                  currentStep.options.length === 3
                    ? 'grid-cols-1 sm:grid-cols-3'
                    : currentStep.options.length === 4
                      ? 'grid-cols-2 sm:grid-cols-4'
                      : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'
                }`}
              >
                {(currentStep.options as readonly ThemeOption<string>[]).map((option) => {
                  const selected = option.id === currentSelectedId;
                  return (
                    <motion.button
                      key={option.id}
                      type="button"
                      whileHover={{ y: -4, scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => handleSelect(option.id)}
                      aria-pressed={selected}
                      style={{
                        borderColor: selected ? option.primaryHex : undefined,
                        boxShadow: selected ? `0 10px 28px ${option.primaryHex}45` : undefined,
                      }}
                      className={`relative flex flex-col items-center text-center rounded-2xl border-2 p-3.5 sm:p-4 transition-colors cursor-pointer ${
                        selected
                          ? 'bg-white text-[#111111]'
                          : 'bg-white/75 border-[#111111]/15 hover:border-[#111111]/45 text-[#111111]'
                      }`}
                    >
                      {selected && (
                        <span
                          className="absolute top-2 right-2 inline-flex h-5 w-5 items-center justify-center rounded-full text-white"
                          style={{ backgroundColor: option.primaryHex }}
                        >
                          <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />
                        </span>
                      )}
                      <span className="text-3xl sm:text-4xl" aria-hidden="true">
                        {option.emoji}
                      </span>
                      <span className="mt-2 text-sm sm:text-base font-black">{option.label}</span>
                      <span className="mt-1 text-[11px] font-medium text-[#111111]/65 leading-snug">
                        {option.tagline}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Live Selected World Preview Strip */}
          <div className="mt-5 rounded-2xl border border-[#111111]/15 bg-white/80 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
            <span className="text-[#111111]/60 uppercase tracking-wider text-[10px] font-extrabold">
              Your World:
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {previewItems.map((item, idx) => (
                <span
                  key={item.id + idx}
                  className="inline-flex items-center gap-1 rounded-full bg-[#F5F3EE] border border-[#111111]/15 px-2.5 py-0.5 text-[11px] font-extrabold"
                >
                  <span>{item.emoji}</span>
                  <span>{item.label}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Navigation + Start Championship CTA */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5">
            <button
              type="button"
              disabled={stepIndex === 0}
              onClick={() => {
                onPlaySound();
                setStepIndex((i) => Math.max(0, i - 1));
              }}
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#111111]/20 bg-white px-4 py-2.5 text-xs sm:text-sm font-extrabold text-[#111111] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Previous</span>
            </button>

            <div className="flex items-center gap-2">
              {stepIndex < STEPS.length - 1 && (
                <button
                  type="button"
                  onClick={() => {
                    onPlaySound();
                    setStepIndex((i) => Math.min(STEPS.length - 1, i + 1));
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] hover:bg-[#27272A] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#F5F3EE] cursor-pointer transition-colors"
                >
                  <span>Next Round</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}

              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={onStartChampionship}
                className="inline-flex items-center gap-2 rounded-full bg-[#DF1F14] hover:bg-[#C41910] px-6 py-2.5 text-xs sm:text-sm font-black text-[#F5F3EE] shadow-[0_10px_28px_rgba(223,31,20,0.38)] cursor-pointer transition-colors"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>Start Championship</span>
              </motion.button>
            </div>
          </div>
        </div>
      </motion.section>
    </motion.div>
  );
}
