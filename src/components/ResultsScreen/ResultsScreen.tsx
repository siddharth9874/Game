import { motion } from 'motion/react';
import { Home, RotateCcw, Trophy } from 'lucide-react';
import { STAGE_CONFIGS } from '../../data/stages';
import { StageAttemptRecord } from '../../game/GameState';
import { JammieCustomization } from '../../game/JammieCharacterConfig';
import { ScoringSummary } from '../../game/ScoringSystem';
import { JammieAvatarSvg } from '../JammieCrew/JammieAvatarSvg';

interface ResultsScreenProps {
  summary: ScoringSummary;
  history: StageAttemptRecord[];
  characterConfig: JammieCustomization;
  onRestart: () => void;
  onExit: () => void;
}

export function ResultsScreen({ summary, history, characterConfig, onRestart, onExit }: ResultsScreenProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-30 flex items-start sm:items-center justify-center p-3 sm:p-6 md:p-8 overflow-y-auto overscroll-contain touch-pan-y pointer-events-auto bg-black/75"
    >
      <div className="relative my-auto w-full max-w-3xl rounded-2xl sm:rounded-3xl bg-[#F5F3EE] text-[#111111] border-2 border-[#111111] overflow-hidden shadow-[0_24px_72px_rgba(0,0,0,0.8)]">
        {/* Jammie Color-Blocked Top Ribbon (Red -> Plum -> Cobalt -> Tangerine -> Emerald -> Gold) */}
        <div className="h-2 sm:h-2.5 w-full flex" aria-hidden="true">
          <div className="flex-1 bg-[#DF1F14]" />
          <div className="flex-1 bg-[#6B2FA0]" />
          <div className="flex-1 bg-[#146EF5]" />
          <div className="flex-1 bg-[#F06418]" />
          <div className="flex-1 bg-[#109E5B]" />
          <div className="flex-1 bg-[#E8A812]" />
        </div>

        {/* Customized Celebrating Jammie Character anchored cleanly at the TOP-RIGHT CORNER */}
        <motion.div
          initial={{ y: -14, rotate: 10, scale: 0.85, opacity: 0 }}
          animate={{ y: 0, rotate: 6, scale: 1, opacity: 1 }}
          transition={{ delay: 0.12, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="absolute top-3.5 right-3.5 sm:top-6 sm:right-7 z-10 pointer-events-none select-none"
        >
          <JammieAvatarSvg
            flavor={characterConfig.flavor}
            expression="hyped"
            headgear={characterConfig.headgear}
            className="w-[4.5rem] h-[4.5rem] sm:w-28 sm:h-28 md:w-32 md:h-32 drop-shadow-[0_10px_18px_rgba(17,17,17,0.22)]"
          />
        </motion.div>

        <div className="p-4 sm:p-8 md:p-10">
          {/* Championship Title Header — mobile reserves top-right room for Jammie, while copy & score use full width */}
          <div className="border-b border-[#111111]/12 pb-4 sm:pb-6">
            <div className="pr-20 sm:pr-36 min-h-[4.25rem] sm:min-h-0 flex flex-col justify-center">
              <p className="text-[11px] sm:text-xs font-extrabold lowercase text-[#DF1F14] flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#E8A812] shrink-0" aria-hidden="true" />
                <span>championship complete · 12 / 12</span>
              </p>
              <h1 className="kinetic-wordmark text-[clamp(2.1rem,8.5vw,4.8rem)] text-[#111111] mt-1.5 leading-[0.9]">
                {summary.tierTitle}
              </h1>
            </div>

            <p className="text-xs sm:text-sm text-[#111111]/75 font-medium mt-2.5 sm:pr-36 max-w-xl leading-relaxed">
              {summary.summaryCopy}
            </p>

            <div className="mt-3 sm:mt-4 inline-flex items-baseline gap-2 sm:gap-2.5 bg-[#111111] text-[#F5F3EE] rounded-full px-4 py-1.5 sm:px-5 sm:py-2">
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#F5F3EE]/65">
                Total Score
              </span>
              <span className="font-mono-tabular text-xl sm:text-3xl font-black text-[#F5F3EE]">
                {summary.totalScore}
                <span className="text-xs sm:text-sm font-bold text-[#F5F3EE]/50"> / {summary.maxScore}</span>
              </span>
            </div>
          </div>

          {/* 3-Tier Correctness Performance Metrics Strip */}
          <div className="grid grid-cols-4 gap-2 sm:gap-4 py-3.5 sm:py-6 border-b border-[#111111]/12">
            <div>
              <p className="text-[10px] sm:text-xs font-bold text-[#111111]/55">Best (+100)</p>
              <p className="font-mono-tabular text-lg sm:text-2xl font-black text-[#109E5B] mt-0.5 sm:mt-1">
                {summary.bestCount}
              </p>
            </div>
            <div>
              <p className="text-[10px] sm:text-xs font-bold text-[#111111]/55">Mid (+70)</p>
              <p className="font-mono-tabular text-lg sm:text-2xl font-black text-[#146EF5] mt-0.5 sm:mt-1">
                {summary.midCount}
              </p>
            </div>
            <div>
              <p className="text-[10px] sm:text-xs font-bold text-[#111111]/55">Mid-Avg (+40)</p>
              <p className="font-mono-tabular text-lg sm:text-2xl font-black text-[#B88007] mt-0.5 sm:mt-1">
                {summary.avgCount}
              </p>
            </div>
            <div>
              <p className="text-[10px] sm:text-xs font-bold text-[#111111]/55">High Score</p>
              <p className="font-mono-tabular text-lg sm:text-2xl font-black text-[#6B2FA0] mt-0.5 sm:mt-1">
                {summary.highScore}
              </p>
            </div>
          </div>

          {/* 12-Stage Breakdown */}
          <div className="py-3.5 sm:py-6">
            <p className="text-[11px] sm:text-xs font-extrabold lowercase text-[#111111]/60 mb-2.5 sm:mb-3">
              arena scorecard
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1.5 sm:gap-2">
              {STAGE_CONFIGS.map((st) => {
                const rec = history.find((h) => h.stageNumber === st.stageNumber);
                const quality = rec?.quality ?? 'avg';
                const cardClasses =
                  quality === 'best'
                    ? 'bg-[#109E5B]/12 border-[#109E5B]/45 text-[#111111]'
                    : quality === 'mid'
                      ? 'bg-[#146EF5]/10 border-[#146EF5]/40 text-[#111111]'
                      : 'bg-[#E8A812]/16 border-[#E8A812]/55 text-[#111111]';
                const ptsClasses =
                  quality === 'best'
                    ? 'text-[#109E5B]'
                    : quality === 'mid'
                      ? 'text-[#146EF5]'
                      : 'text-[#9A6B05]';

                return (
                  <div
                    key={st.sport}
                    className={`flex items-center justify-between gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-lg sm:rounded-xl border text-[11px] sm:text-xs font-bold ${cardClasses}`}
                  >
                    <span className="truncate">
                      <span className="font-mono-tabular opacity-55 mr-1">
                        {String(st.stageNumber).padStart(2, '0')}
                      </span>
                      {st.title}
                    </span>
                    <span className={`font-mono-tabular text-[10px] sm:text-[11px] font-black shrink-0 ${ptsClasses}`}>
                      +{rec?.pointsEarned ?? 0}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:gap-3 pt-1 sm:pt-2">
            <button
              type="button"
              onClick={onExit}
              className="px-5 py-2.5 sm:py-3 rounded-full border-2 border-[#111111]/20 text-[#111111] hover:bg-[#111111]/6 font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Home className="w-4 h-4" aria-hidden="true" />
              <span>Title Screen</span>
            </button>
            <button
              type="button"
              onClick={onRestart}
              className="px-6 sm:px-7 py-2.5 sm:py-3 rounded-full bg-[#DF1F14] hover:bg-[#C41910] text-[#F5F3EE] font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-[0_10px_28px_rgba(223,31,20,0.38)] whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Play Championship Again</span>
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
