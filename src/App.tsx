import { useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { AnswerTargets } from './components/AnswerTargets/AnswerTargets';
import { GameHUD } from './components/GameHUD/GameHUD';
import { LandingPage } from './components/LandingPage/LandingPage';
import { QuestionPanel } from './components/QuestionPanel/QuestionPanel';
import { ResultsScreen } from './components/ResultsScreen/ResultsScreen';
import {
  PauseModal,
  ResultOverlay,
  StageTransitionWipe,
} from './components/Transitions/ResultOverlay';
import { STAGE_CONFIGS } from './data/stages';
import { GameEngine } from './game/GameEngine';
import { AnswerIndex, GameSnapshot, ProjectedTargetPoint } from './game/GameState';
import {
  DEFAULT_JAMMIE_CUSTOMIZATION,
  JammieCustomization,
} from './game/JammieCharacterConfig';
import { MAX_TOTAL_SCORE } from './game/ScoringSystem';

const INITIAL_SNAPSHOT: GameSnapshot = {
  phase: 'INTRO',
  stageIndex: 0,
  score: 0,
  maxScore: MAX_TOTAL_SCORE,
  hoveredTarget: 1,
  lockedTarget: null,
  chargeLevel: 0,
  lastAttempt: null,
  history: [],
  isPaused: false,
  accessibleMode: false,
  muted: false,
  groovePlaying: false,
  highScore: 0,
  characterConfig: DEFAULT_JAMMIE_CUSTOMIZATION,
  introScrollProgress: 0,
};

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);

  const [snapshot, setSnapshot] = useState<GameSnapshot>(INITIAL_SNAPSHOT);
  const [projectedTargets, setProjectedTargets] = useState<ProjectedTargetPoint[]>([]);
  const [webglError, setWebglError] = useState<string | null>(null);

  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const engine = new GameEngine(mount, {
      onSnapshot: (next) => setSnapshot(next),
      onTargetsProjected: (pts) => setProjectedTargets(pts),
      onWebGLFallback: (reason) => setWebglError(reason),
    });
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const engine = engineRef.current;
  const currentQuestion = engine
    ? engine.questionManager.getQuestion(snapshot.stageIndex)
    : null;
  const currentStage = engine
    ? engine.questionManager.getStageConfig(snapshot.stageIndex)
    : STAGE_CONFIGS[0];

  const isInArena =
    snapshot.phase !== 'INTRO' && snapshot.phase !== 'COMPLETED';

  const handleStart = () => engineRef.current?.startGame();
  const handleRestart = () => engineRef.current?.restartGame();
  const handleExit = () => engineRef.current?.returnToLanding();
  const handleNextStage = () => engineRef.current?.advanceStage();
  const handleTogglePause = () => engineRef.current?.togglePause();
  const handleToggleMute = () => engineRef.current?.toggleMute();
  const handleToggleGroove = () => engineRef.current?.toggleGroove();
  const handleToggleAccessible = () => engineRef.current?.toggleAccessibleMode();
  const handleAimTarget = (idx: AnswerIndex) => engineRef.current?.aimTargetFromUI(idx);
  const handleFireTarget = (idx: AnswerIndex) => engineRef.current?.fireAtTarget(idx);
  const handleUpdateCharacter = (next: JammieCustomization) =>
    engineRef.current?.updateCharacterCustomization(next);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-black">
      {/* Dedicated isolated WebGL canvas container (never re-created on React UI state changes) */}
      <div
        ref={canvasMountRef}
        className="fixed inset-0 z-0 w-full h-full cursor-crosshair"
        aria-label="Interactive 3D Sports Arena"
      />

      {/* Graceful fallback if WebGL context is unavailable */}
      {webglError && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#DF1F14] p-6 text-center">
          <div className="max-w-md rounded-2xl bg-[#F5F3EE] text-[#111111] border-2 border-[#111111] p-6 shadow-2xl">
            <h1 className="font-display text-4xl font-black">jammie 12</h1>
            <p className="mt-3 text-sm text-[#111111]/75 font-medium">
              Hardware 3D graphics could not be initialized on this device ({webglError}). Please enable WebGL in your browser settings and reload.
            </p>
          </div>
        </div>
      )}

      {/* Step 1: Vermilion Jammie Scroll-To-Enter Hero + Live 3D Character Customizer */}
      <AnimatePresence>
        {snapshot.phase === 'INTRO' && (
          <LandingPage
            highScore={snapshot.highScore}
            introScrollProgress={snapshot.introScrollProgress}
            groovePlaying={snapshot.groovePlaying}
            characterConfig={snapshot.characterConfig}
            onUpdateCharacter={handleUpdateCharacter}
            onToggleGroove={handleToggleGroove}
            onStart={handleStart}
          />
        )}
      </AnimatePresence>

      {/* Active 3D Arena Gameplay Overlays */}
      {isInArena && currentQuestion && (
        <>
          <GameHUD
            snapshot={snapshot}
            stageConfig={currentStage}
            onTogglePause={handleTogglePause}
            onRestart={handleRestart}
            onToggleMute={handleToggleMute}
            onToggleGroove={handleToggleGroove}
            onToggleAccessible={handleToggleAccessible}
          />

          <QuestionPanel
            question={currentQuestion}
            stageConfig={currentStage}
            visible={snapshot.phase !== 'TRANSITION'}
          />

          {snapshot.phase !== 'TRANSITION' && (
            <AnswerTargets
              question={currentQuestion}
              stageConfig={currentStage}
              snapshot={snapshot}
              projectedTargets={projectedTargets}
              onAimTarget={handleAimTarget}
              onFireTarget={handleFireTarget}
            />
          )}

          <ResultOverlay
            snapshot={snapshot}
            question={currentQuestion}
            stageConfig={currentStage}
            isFinalStage={snapshot.stageIndex === STAGE_CONFIGS.length - 1}
            onNextStage={handleNextStage}
          />

          {/* Non-blocking top-center scrolling banner so the 3D Red->Purple->Blue path glides cleanly beneath Jammie */}
          <StageTransitionWipe
            active={snapshot.phase === 'TRANSITION'}
            nextStageConfig={currentStage}
          />

          <PauseModal
            open={snapshot.isPaused}
            stageConfig={currentStage}
            onResume={handleTogglePause}
            onRestart={handleRestart}
            onExit={handleExit}
          />
        </>
      )}

      {/* Step 8: Grand Championship Finale Results Screen */}
      {snapshot.phase === 'COMPLETED' && engine && (
        <ResultsScreen
          summary={engine.scoring.getSummary()}
          history={snapshot.history}
          characterConfig={snapshot.characterConfig}
          onRestart={handleRestart}
          onExit={handleExit}
        />
      )}
    </div>
  );
}
