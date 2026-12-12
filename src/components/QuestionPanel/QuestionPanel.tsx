import { motion, AnimatePresence } from 'motion/react';
import { QuizQuestion, StageConfig } from '../../game/GameState';

interface QuestionPanelProps {
  question: QuizQuestion;
  stageConfig: StageConfig;
  visible: boolean;
}

export function QuestionPanel({ question, stageConfig, visible }: QuestionPanelProps) {
  return (
    <AnimatePresence mode="wait">
      {visible && (
        <motion.section
          key={question.id}
          initial={{ y: -14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -10, opacity: 0 }}
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className="fixed top-[4.4rem] md:top-[4.85rem] left-1/2 -translate-x-1/2 z-20 w-[min(740px,92vw)] pointer-events-none text-center"
        >
          <div className="bg-[#F5F3EE] text-[#111111] border-2 border-[#111111] rounded-2xl px-5 py-3 md:px-7 md:py-3.5 shadow-[0_14px_36px_rgba(0,0,0,0.48)]">
            <p
              className="text-[11px] font-extrabold lowercase tracking-wide mb-1"
              style={{ color: stageConfig.palette.primary === '#F5F3EE' ? '#DF1F14' : stageConfig.palette.primary }}
            >
              stage {String(stageConfig.stageNumber).padStart(2, '0')} · {stageConfig.title.toLowerCase()} · {question.points} pts
            </p>
            <h2 className="text-base sm:text-xl md:text-2xl font-extrabold leading-snug text-[#111111] text-balance">
              {question.question}
            </h2>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
