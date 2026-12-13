import { ChevronDown, ChevronUp, Crosshair } from 'lucide-react';
import { AnswerIndex, GameSnapshot, ProjectedTargetPoint, QuizQuestion, StageConfig } from '../../game/GameState';

interface AnswerTargetsProps {
  question: QuizQuestion;
  stageConfig: StageConfig;
  snapshot: GameSnapshot;
  projectedTargets: ProjectedTargetPoint[];
  controlsCollapsed: boolean;
  onToggleControls: () => void;
  onAimTarget: (index: AnswerIndex) => void;
  onFireTarget: (index: AnswerIndex) => void;
}

export function AnswerTargets({
  question,
  stageConfig,
  snapshot,
  projectedTargets,
  controlsCollapsed,
  onToggleControls,
  onAimTarget,
  onFireTarget,
}: AnswerTargetsProps) {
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
            'bg-[#F5F3EE] border-2 border-[#111111] text-[#111111] shadow-[0_8px_22px_rgba(0,0,0,0.42)]';
          let letterClasses = 'text-[#DF1F14]';

          if (isBest) {
            containerClasses =
              'bg-[#109E5B] border-2 border-[#F5F3EE] text-[#F5F3EE] shadow-[0_12px_30px_rgba(16,158,91,0.5)]';
            letterClasses = 'text-[#F5F3EE]';
          } else if (isMidSelected) {
            containerClasses =
              'bg-[#146EF5] border-2 border-[#F5F3EE] text-[#F5F3EE] shadow-[0_12px_30px_rgba(20,110,245,0.5)]';
            letterClasses = 'text-[#F5F3EE]';
          } else if (isAvgSelected) {
            containerClasses =
              'bg-[#E8A812] border-2 border-[#111111] text-[#111111] shadow-[0_12px_30px_rgba(232,168,18,0.45)]';
            letterClasses = 'text-[#111111]';
          } else if (showResultState) {
            containerClasses =
              'bg-[#F5F3EE]/90 border-2 border-[#111111]/40 text-[#111111]/75 shadow-[0_6px_16px_rgba(0,0,0,0.3)]';
            letterClasses = 'text-[#111111]/60';
          } else if (isAimed) {
            containerClasses =
              'bg-[#111111] text-[#F5F3EE] border-2 border-[#F5F3EE] shadow-[0_12px_32px_rgba(0,0,0,0.6)]';
            letterClasses = 'text-[#DF1F14]';
          }

          const closestNeighborDistance = projectedTargets.reduce(
            (distance, candidate) =>
              candidate.visible && candidate.index !== pt.index
                ? Math.min(distance, Math.abs(candidate.x - pt.x))
                : distance,
            window.innerWidth,
          );
          const cardWidth = Math.max(
            84,
            Math.min(232, window.innerWidth * 0.3 - 8, closestNeighborDistance - 16),
          );
          const clampedX = Math.max(
            cardWidth / 2 + 8,
            Math.min(window.innerWidth - cardWidth / 2 - 8, pt.x),
          );
          const bottomClearance = window.innerWidth < 640 ? 190 : 165;
          const clampedY = Math.max(
            window.innerHeight * 0.48,
            Math.min(window.innerHeight - bottomClearance, pt.y - 18),
          );

          return (
            <button
              key={`${question.id}-target-${pt.index}`}
              type="button"
              disabled={!canInteract && !showResultState}
              aria-disabled={!canInteract}
              onMouseEnter={() => {
                if (canInteract) onAimTarget(pt.index);
              }}
              onClick={() => {
                if (canInteract) onFireTarget(pt.index);
              }}
              onFocus={() => {
                if (canInteract) onAimTarget(pt.index);
              }}
              style={{
                transform: `translate3d(${clampedX}px, ${clampedY}px, 0) translate(-50%, -100%)`,
                width: `${cardWidth}px`,
                zIndex: isAimed ? 30 : 1,
              }}
              className={`absolute top-0 left-0 max-h-[18vh] overflow-y-auto overscroll-contain pointer-events-auto transition-[transform,background-color,border-color,box-shadow] duration-150 rounded-xl px-2 py-1.5 sm:px-3 sm:py-2 md:px-4 md:py-2.5 min-w-[84px] max-w-[232px] text-left cursor-pointer disabled:cursor-default focus-visible:z-30 focus-visible:outline-2 focus-visible:outline-[#F5F3EE] ${containerClasses}`}
            >
              <div className="flex items-start gap-1.5 sm:gap-2">
                <span className={`font-display text-base sm:text-lg md:text-xl font-black leading-none shrink-0 ${letterClasses}`}>
                  {opt.letter}
                </span>
                <span className="min-w-0 flex-1 whitespace-normal break-words text-[10px] sm:text-xs md:text-sm font-bold leading-tight">
                  {opt.label}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Collapsible Bottom Control & Instruction Dock — Jammie Warm Cream Capsule */}
      {snapshot.phase !== 'RESULT' && (
        <div className="fixed bottom-2.5 sm:bottom-3.5 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center w-[min(760px,calc(100vw-1rem))] pointer-events-none">
          <button
            type="button"
            onClick={onToggleControls}
            className="pointer-events-auto mb-1 px-3.5 py-1 rounded-t-xl bg-black text-[11px] font-bold text-white border-2 border-b-0 border-white/85 hover:bg-white hover:text-black inline-flex items-center gap-1 cursor-pointer"
          >
            {controlsCollapsed ? (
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

          {!controlsCollapsed && (
            <div className="pointer-events-auto w-full bg-black/85 text-white border-2 border-white/85 rounded-2xl px-3 sm:px-4 py-2.5 sm:py-3 shadow-[0_14px_36px_rgba(0,0,0,0.65)]">
              {/* Charge bar while holding pointer down */}
              {snapshot.chargeLevel > 0.02 && (
                <div className="mb-2.5 flex items-center gap-3">
                  <span className="text-xs font-extrabold text-white whitespace-nowrap">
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
                <div className="grid grid-cols-3 gap-1 sm:gap-2">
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
                        className={`min-w-0 px-1.5 sm:px-3 py-2 rounded-xl border-2 text-left transition-colors cursor-pointer disabled:opacity-50 ${
                          active
                            ? 'bg-white text-black border-white'
                            : 'bg-black text-white border-white/60 hover:border-white'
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
                          <span className="text-[9px] sm:text-[11px] font-semibold opacity-70 truncate">
                            {stageConfig.actionVerb}
                          </span>
                        </div>
                        <p className="text-[10px] sm:text-xs font-bold whitespace-normal break-words mt-1">{opt.label}</p>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2 text-xs text-white">
                  <div className="flex items-start sm:items-center gap-2 font-semibold min-w-0">
                    <Crosshair className="w-4 h-4 shrink-0 text-[#DF1F14]" aria-hidden="true" />
                    <span className="hidden sm:inline text-white/90">{stageConfig.instructionDesktop}</span>
                    <span className="sm:hidden text-white/90">{stageConfig.instructionMobile}</span>
                  </div>
                  <span className="font-mono-tabular text-[10px] sm:text-[11px] font-bold text-white/70 whitespace-normal sm:whitespace-nowrap pl-6 sm:pl-0">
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
