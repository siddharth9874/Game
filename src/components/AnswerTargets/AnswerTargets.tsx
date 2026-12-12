import { useState } from 'react';
import { Check, ChevronDown, ChevronUp, Crosshair } from 'lucide-react';
import { AnswerIndex, GameSnapshot, ProjectedTargetPoint, QuizQuestion, StageConfig } from '../../game/GameState';

interface AnswerTargetsProps {
  question: QuizQuestion;
  stageConfig: StageConfig;
  snapshot: GameSnapshot;
  projectedTargets: ProjectedTargetPoint[];
  onAimTarget: (index: AnswerIndex) => void;
  onFireTarget: (index: AnswerIndex) => void;
}

export function AnswerTargets({
  question,
  stageConfig,
  snapshot,
  projectedTargets,
  onAimTarget,
  onFireTarget,
}: AnswerTargetsProps) {
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const canInteract = !snapshot.isPaused && (snapshot.phase === 'QUESTION' || snapshot.phase === 'AIMING');
  const showResultState = snapshot.phase === 'RESULT' && snapshot.lastAttempt !== null;

  return (
    <>
      {/* World-Projected Answer Labels anchored cleanly above each 3D target */}
      <div className="fixed inset-0 z-10 pointer-events-none overflow-hidden">
        {projectedTargets.map((pt) => {
          if (!pt.visible) return null;
          const opt = question.options[pt.index];
          const isAimed = canInteract && snapshot.hoveredTarget === pt.index;
          const isSelected = snapshot.lastAttempt?.selectedIndex === pt.index;
          const isBest = showResultState && opt.quality === 'best';
          const isMidSelected = showResultState && isSelected && opt.quality === 'mid';
          const isAvgSelected = showResultState && isSelected && opt.quality === 'avg';

          let containerClasses =
            'bg-[#F5F3EE] border-2 border-[#111111] text-[#111111] shadow-[0_8px_22px_rgba(0,0,0,0.42)] hover:scale-105';
          let letterClasses = 'text-[#DF1F14]';
          let badgeText: string | null = null;
          let badgeClasses = '';

          if (isBest) {
            containerClasses =
              'bg-[#109E5B] border-2 border-[#F5F3EE] text-[#F5F3EE] scale-105 shadow-[0_12px_30px_rgba(16,158,91,0.5)]';
            letterClasses = 'text-[#F5F3EE]';
            badgeText = 'BEST +100';
            badgeClasses = 'bg-[#F5F3EE]/20 text-[#F5F3EE]';
          } else if (isMidSelected) {
            containerClasses =
              'bg-[#146EF5] border-2 border-[#F5F3EE] text-[#F5F3EE] scale-105 shadow-[0_12px_30px_rgba(20,110,245,0.5)]';
            letterClasses = 'text-[#F5F3EE]';
            badgeText = 'MID +70';
            badgeClasses = 'bg-[#F5F3EE]/20 text-[#F5F3EE]';
          } else if (isAvgSelected) {
            containerClasses =
              'bg-[#E8A812] border-2 border-[#111111] text-[#111111] scale-105 shadow-[0_12px_30px_rgba(232,168,18,0.45)]';
            letterClasses = 'text-[#111111]';
            badgeText = 'MID-AVG +40';
            badgeClasses = 'bg-[#111111]/15 text-[#111111]';
          } else if (showResultState) {
            containerClasses =
              'bg-[#F5F3EE]/90 border-2 border-[#111111]/40 text-[#111111]/75 shadow-[0_6px_16px_rgba(0,0,0,0.3)]';
            letterClasses = 'text-[#111111]/60';
            badgeText = opt.quality === 'mid' ? 'MID +70' : 'MID-AVG +40';
            badgeClasses = 'bg-[#111111]/10 text-[#111111]/70';
          } else if (isAimed) {
            containerClasses =
              'bg-[#111111] text-[#F5F3EE] border-2 border-[#F5F3EE] scale-105 shadow-[0_12px_32px_rgba(0,0,0,0.6)]';
            letterClasses = 'text-[#DF1F14]';
          }

          // Clamp label inside viewport bounds so mobile screens never clip labels
          const clampedX = Math.max(82, Math.min(window.innerWidth - 82, pt.x));
          const clampedY = Math.max(158, Math.min(window.innerHeight - 130, pt.y));

          return (
            <button
              key={`${question.id}-target-${pt.index}`}
              type="button"
              disabled={!canInteract}
              onMouseEnter={() => onAimTarget(pt.index)}
              onClick={() => onFireTarget(pt.index)}
              style={{
                transform: `translate3d(${clampedX}px, ${clampedY}px, 0) translate(-50%, -100%)`,
              }}
              className={`absolute top-0 left-0 pointer-events-auto transition-colors duration-150 rounded-xl px-3 py-2 md:px-4 md:py-2.5 max-w-[168px] sm:max-w-[232px] text-left cursor-pointer disabled:cursor-default focus-visible:outline-2 focus-visible:outline-[#F5F3EE] ${containerClasses}`}
            >
              <div className="flex items-center gap-2">
                <span className={`font-display text-lg md:text-xl font-black leading-none shrink-0 ${letterClasses}`}>
                  {opt.letter}
                </span>
                <span className="text-xs md:text-sm font-bold leading-tight line-clamp-2">
                  {opt.label}
                </span>
                {(isBest || isMidSelected || isAvgSelected) && (
                  <Check
                    className={`w-4 h-4 shrink-0 ${isAvgSelected ? 'text-[#111111]' : 'text-[#F5F3EE]'}`}
                    aria-label="Selected tier"
                  />
                )}
              </div>
              {badgeText && (
                <div className="mt-1.5 flex items-center gap-1.5">
                  <span className={`font-mono-tabular text-[10px] font-extrabold px-2 py-0.5 rounded-full ${badgeClasses}`}>
                    {badgeText}
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Collapsible Bottom Control & Instruction Dock — Jammie Warm Cream Capsule */}
      {snapshot.phase !== 'RESULT' && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center w-[min(760px,94vw)] pointer-events-none">
          <button
            type="button"
            onClick={() => setDockCollapsed((v) => !v)}
            className="pointer-events-auto mb-1 px-3.5 py-1 rounded-t-xl bg-[#F5F3EE] border-2 border-b-0 border-[#111111] text-[11px] font-bold text-[#111111]/75 hover:text-[#111111] inline-flex items-center gap-1 cursor-pointer"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Show Controls</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Hide Controls</span>
              </>
            )}
          </button>

          {!dockCollapsed && (
            <div className="pointer-events-auto w-full bg-[#F5F3EE] text-[#111111] border-2 border-[#111111] rounded-2xl px-4 py-3 shadow-[0_14px_36px_rgba(0,0,0,0.5)]">
              {/* Charge bar while holding pointer down */}
              {snapshot.chargeLevel > 0.02 && (
                <div className="mb-2.5 flex items-center gap-3">
                  <span className="text-xs font-extrabold text-[#111111] whitespace-nowrap">
                    Power · {stageConfig.actionVerb}
                  </span>
                  <div className="flex-1 h-2.5 bg-[#111111]/12 rounded-full overflow-hidden">
                    <div
                      className="h-full transition-all duration-75 rounded-full"
                      style={{
                        width: `${Math.round(snapshot.chargeLevel * 100)}%`,
                        backgroundColor: '#DF1F14',
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Accessible 1-Tap / Keyboard Launch Mode */}
              {snapshot.accessibleMode ? (
                <div className="grid grid-cols-3 gap-2">
                  {question.options.map((opt, idx) => {
                    const targetIdx = idx as AnswerIndex;
                    const active = snapshot.hoveredTarget === targetIdx;
                    return (
                      <button
                        key={opt.letter}
                        type="button"
                        disabled={!canInteract}
                        onMouseEnter={() => onAimTarget(targetIdx)}
                        onClick={() => onFireTarget(targetIdx)}
                        className={`px-3 py-2.5 rounded-xl border-2 text-left transition-colors cursor-pointer disabled:opacity-50 ${
                          active
                            ? 'bg-[#111111] text-[#F5F3EE] border-[#111111]'
                            : 'bg-white text-[#111111] border-[#111111]/18 hover:border-[#111111]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`font-display text-lg font-black leading-none ${
                              active ? 'text-[#DF1F14]' : 'text-[#DF1F14]'
                            }`}
                          >
                            {opt.letter}
                          </span>
                          <span className="text-[11px] font-semibold opacity-70 truncate">
                            {stageConfig.actionVerb}
                          </span>
                        </div>
                        <p className="text-xs font-bold truncate mt-1">{opt.label}</p>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#111111]">
                  <div className="flex items-center gap-2 font-semibold">
                    <Crosshair className="w-4 h-4 shrink-0 text-[#DF1F14]" aria-hidden="true" />
                    <span className="hidden sm:inline">{stageConfig.instructionDesktop}</span>
                    <span className="sm:hidden">{stageConfig.instructionMobile}</span>
                  </div>
                  <span className="font-mono-tabular text-[11px] font-bold text-[#111111]/60 whitespace-nowrap">
                    Keys: A / B / C or Click Target
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
}
