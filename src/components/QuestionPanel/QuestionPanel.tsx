import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeftRight, ChevronDown, ChevronUp } from 'lucide-react';
import { QUESTIONS_PER_ROUND, QuizQuestion, QUIZ_ROUNDS, StageConfig } from '../../game/GameState';
import { VisualMiniGameCard } from './VisualMiniGameCard';

interface QuestionPanelProps {
  question: QuizQuestion;
  stageConfig: StageConfig;
  visible: boolean;
  isAnswered: boolean;
}

export function QuestionPanel({ question, stageConfig, visible, isAnswered }: QuestionPanelProps) {
  const [questionViewId, setQuestionViewId] = useState<string | null>(null);
  const [collapsedForId, setCollapsedForId] = useState<string | null>(null);
  const swipeStartY = useRef<number | null>(null);

  const showingQuestion = !isAnswered || questionViewId === question.id;
  const isCollapsed = collapsedForId === question.id && !isAnswered;
  const roundNumber = Math.floor((stageConfig.stageNumber - 1) / QUESTIONS_PER_ROUND) + 1;

  const handlePointerDown = (event: React.PointerEvent<HTMLElement>) => {
    swipeStartY.current = event.clientY;
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLElement>) => {
    if (swipeStartY.current === null) return;
    const deltaY = event.clientY - swipeStartY.current;
    swipeStartY.current = null;
    if (deltaY < -28 && !isAnswered) {
      setCollapsedForId(question.id);
    } else if (deltaY > 28) {
      setCollapsedForId(null);
    }
  };

  return (
    <AnimatePresence mode="wait">
      {visible && (
        <motion.section
          key={question.id}
          initial={{ y: -14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -10, opacity: 0 }}
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          className={`fixed top-[3.85rem] sm:top-[4.75rem] left-1/2 -translate-x-1/2 ${
            isAnswered ? 'z-40' : 'z-20'
          } w-[min(740px,92vw)] ${
            isCollapsed ? '' : question.visualCard ? 'max-h-[35vh]' : 'max-h-[28vh]'
          } overflow-y-auto overscroll-contain pointer-events-auto text-center touch-pan-x`}
        >
          <div className="relative overflow-hidden bg-gradient-to-b from-[#FFFDF8] to-[#F5EFE2] text-[#111111] border-[2.5px] border-[#111111] rounded-2xl px-4 py-2.5 sm:px-5 sm:py-3 md:px-7 md:py-3.5 shadow-[0_5px_0_#111111,0_18px_40px_rgba(0,0,0,0.45)]">
            <div
              className="absolute inset-x-0 top-0 h-1.5"
              style={{ backgroundColor: stageConfig.palette.primary === '#F5F3EE' ? '#DF1F14' : stageConfig.palette.primary }}
              aria-hidden="true"
            />
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <span
                className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-white shadow-[0_2px_0_rgba(17,17,17,0.25)]"
                style={{ backgroundColor: stageConfig.palette.primary === '#F5F3EE' ? '#DF1F14' : stageConfig.palette.primary }}
              >
                Round {roundNumber}/{QUIZ_ROUNDS} · Q{String(stageConfig.stageNumber).padStart(2, '0')}
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                {isAnswered ? (
                  <button
                    type="button"
                    onClick={() => setQuestionViewId((current) => (current === question.id ? null : question.id))}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#111111]/20 px-2 py-1 text-[10px] font-bold text-[#111111] hover:bg-[#111111]/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DF1F14]"
                    aria-label={showingQuestion ? 'Show explanation' : 'Show question'}
                  >
                    <ArrowLeftRight className="h-3 w-3" aria-hidden="true" />
                    <span>{showingQuestion ? 'Explanation' : 'Question'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setCollapsedForId((current) => (current === question.id ? null : question.id))}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#111111]/20 px-2 py-0.5 text-[10px] font-bold text-[#111111]/80 hover:bg-[#111111]/8 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DF1F14]"
                    aria-expanded={!isCollapsed}
                    aria-label={isCollapsed ? 'Expand question' : 'Swipe up or hide question'}
                  >
                    <span>{isCollapsed ? 'Show Q' : 'Hide Q'}</span>
                    {isCollapsed ? (
                      <ChevronDown className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <ChevronUp className="h-3 w-3" aria-hidden="true" />
                    )}
                  </button>
                )}
              </div>
            </div>
            {!isCollapsed && (
              <>
                {showingQuestion ? (
                  <>
                    <h2 className="mt-1 max-h-[4.2em] overflow-y-auto overscroll-contain text-base sm:text-xl md:text-2xl font-extrabold leading-snug text-[#111111] text-balance">
                      {question.question}
                    </h2>
                    {question.visualCard && <VisualMiniGameCard kind={question.visualCard} />}
                    <div className="mt-2 flex items-center justify-center gap-1.5 text-[10px] font-bold text-[#111111]/45 select-none">
                      <span className="h-1 w-8 rounded-full bg-[#111111]/20" aria-hidden="true" />
                      <span>swipe up to hide</span>
                    </div>
                  </>
                ) : (
                  <p className="mt-1 max-h-[3.75em] overflow-y-auto overscroll-contain text-sm sm:text-base font-semibold leading-snug text-[#111111]/85">
                    {question.explanation}
                  </p>
                )}
              </>
            )}
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
