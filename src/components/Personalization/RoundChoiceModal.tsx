import { motion } from 'motion/react';
import { Check, Play, X } from 'lucide-react';
import { PersonalizationConfig, SPORT_OPTIONS } from '../../game/PersonalizationConfig';

interface RoundChoiceModalProps {
  config: PersonalizationConfig;
  onChange: (next: PersonalizationConfig) => void;
  onPlaySound: () => void;
  onStartRound1: () => void;
  onClose: () => void;
}

const SPORT_SUBLABELS: Record<string, string> = {
  cricket: 'Dhoni #7 · Virat #18 · Rohit #45',
  football: 'Ronaldo #7 · Messi #10 · Neymar Jr #10',
};

export function RoundChoiceModal({
  config,
  onChange,
  onPlaySound,
  onStartRound1,
  onClose,
}: RoundChoiceModalProps) {
  const activeOpt = SPORT_OPTIONS.find((o) => o.id === config.sport) ?? SPORT_OPTIONS[0];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 overflow-y-auto pointer-events-auto"
      style={{
        background: `radial-gradient(circle at 50% 25%, ${activeOpt.primaryHex}55, #0B0B0F 74%)`,
      }}
    >
      <motion.section
        role="dialog"
        aria-modal="true"
        aria-labelledby="round1-choice-heading"
        initial={{ y: 22, scale: 0.95, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        exit={{ y: 14, scale: 0.96, opacity: 0 }}
        transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
        className="relative my-auto w-full max-w-2xl rounded-3xl border-2 border-[#111111] bg-[#F5F3EE] text-[#111111] shadow-[0_28px_80px_rgba(0,0,0,0.78)] overflow-hidden"
      >
        <div
          className="h-2.5 w-full transition-colors duration-300"
          style={{
            background: `linear-gradient(90deg, ${activeOpt.primaryHex}, ${activeOpt.secondaryHex})`,
          }}
        />

        <div className="p-5 sm:p-7">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#DF1F14]">
                Round 1 · Choose Your Arena
              </p>
              <h1 id="round1-choice-heading" className="mt-1 text-2xl sm:text-3xl font-black tracking-tight">
                How do you want to play Round 1?
              </h1>
              <p className="mt-1 text-xs sm:text-sm font-medium text-[#111111]/70">
                Your stadium, jersey, and gameplay adapt to the sport you pick.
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

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SPORT_OPTIONS.map((option) => {
              const selected = config.sport === option.id;
              return (
                <motion.button
                  key={option.id}
                  type="button"
                  whileHover={{ y: -4, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    onPlaySound();
                    onChange({ ...config, sport: option.id });
                  }}
                  aria-pressed={selected}
                  style={{
                    borderColor: selected ? option.primaryHex : undefined,
                    boxShadow: selected ? `0 12px 28px ${option.primaryHex}45` : undefined,
                  }}
                  className={`relative flex flex-col items-center text-center rounded-2xl border-2 p-4 transition-colors cursor-pointer ${
                    selected
                      ? 'bg-white text-[#111111]'
                      : 'bg-white/75 border-[#111111]/15 hover:border-[#111111]/45 text-[#111111]'
                  }`}
                >
                  {selected && (
                    <span
                      className="absolute top-2.5 right-2.5 inline-flex h-5 w-5 items-center justify-center rounded-full text-white"
                      style={{ backgroundColor: option.primaryHex }}
                    >
                      <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />
                    </span>
                  )}
                  <span className="text-4xl" aria-hidden="true">
                    {option.emoji}
                  </span>
                  <span className="mt-2 text-base font-black">{option.label}</span>
                  <span className="mt-1 text-[11px] font-bold text-[#111111]/70">
                    {SPORT_SUBLABELS[option.id] ?? option.tagline}
                  </span>
                </motion.button>
              );
            })}
          </div>

          <div className="mt-6 flex justify-end">
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={onStartRound1}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#DF1F14] hover:bg-[#C41910] px-7 py-3 text-sm font-black text-[#F5F3EE] shadow-[0_10px_28px_rgba(223,31,20,0.38)] cursor-pointer transition-colors"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>Play Round 1 · {activeOpt.label}</span>
            </motion.button>
          </div>
        </div>
      </motion.section>
    </motion.div>
  );
}
