import { useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { AnswerTargets } from './components/AnswerTargets/AnswerTargets';
import { FoundersClubModal } from './components/FoundersClub/FoundersClubModal';
import { GameHUD } from './components/GameHUD/GameHUD';
import { LandingPage } from './components/LandingPage/LandingPage';
import { RoundChoiceModal } from './components/Personalization/RoundChoiceModal';
import { QuestionPanel } from './components/QuestionPanel/QuestionPanel';
import { ResultsScreen } from './components/ResultsScreen/ResultsScreen';
import {
  PauseModal,
  RoundCelebration,
  ResultOverlay,
  StageTransitionWipe,
} from './components/Transitions/ResultOverlay';
import { GAME_STAGES } from './data/stages';
import { GameEngine } from './game/GameEngine';
import {
  AnswerIndex,
  GameSnapshot,
  ProjectedTargetPoint,
  QUESTIONS_PER_ROUND,
  QUIZ_ROUNDS,
  QuizCategory,
} from './game/GameState';
import {
  DEFAULT_JAMMIE_CUSTOMIZATION,
  JammieCustomization,
} from './game/JammieCharacterConfig';
import {
  DEFAULT_PERSONALIZATION,
  PersonalizationConfig,
  SUPERHERO_OPTIONS,
} from './game/PersonalizationConfig';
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
  const [selectedCategory, setSelectedCategory] = useState<QuizCategory>('founder');
  const [completedRound, setCompletedRound] = useState<number | null>(null);
  const [personalization, setPersonalization] = useState<PersonalizationConfig>(DEFAULT_PERSONALIZATION);
  const [personalizingOpen, setPersonalizingOpen] = useState(false);
  const [heroTransformVisible, setHeroTransformVisible] = useState(false);
  const [controlsCollapsed, setControlsCollapsed] = useState(false);
  const [foundersClubOpen, setFoundersClubOpen] = useState(false);
  const [isClubMember, setIsClubMember] = useState(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem('jammie_founders_club_member_v1') === 'true';
    } catch {
      return false;
    }
  });

  const handleMarkClubMember = () => {
    setIsClubMember(true);
    try {
      window.localStorage.setItem('jammie_founders_club_member_v1', 'true');
    } catch {
      // Ignore storage errors
    }
  };

  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const engine = new GameEngine(mount, {
      onSnapshot: (next) => setSnapshot(next),
      onTargetsProjected: (pts) => setProjectedTargets(pts),
      onWebGLFallback: (reason) => setWebglError(reason),
      onRoundComplete: (roundNumber) => setCompletedRound(roundNumber),
      onRequestPersonalize: () => setPersonalizingOpen(true),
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
    ? engine.getEffectiveStageConfig(snapshot.stageIndex)
    : GAME_STAGES[0];
  const stages = engine ? engine.questionManager.getAllStages() : GAME_STAGES;

  const isInArena =
    snapshot.phase !== 'INTRO' && snapshot.phase !== 'COMPLETED';

  const handleStart = () => {
    setPersonalizingOpen(true);
  };
  const handleStartChampionship = () => {
    setPersonalizingOpen(false);
    setCompletedRound(null);
    setHeroTransformVisible(false);
    engineRef.current?.setPersonalization(personalization);
    engineRef.current?.startGame(selectedCategory);
  };
  const handleCategoryChange = (category: QuizCategory) => {
    setSelectedCategory(category);
    engineRef.current?.setQuizCategory(category);
  };
  const handleRestart = () => {
    setCompletedRound(null);
    setHeroTransformVisible(false);
    engineRef.current?.setPersonalization(personalization);
    engineRef.current?.restartGame();
  };
  const handleExit = () => {
    setCompletedRound(null);
    setHeroTransformVisible(false);
    engineRef.current?.returnToLanding();
  };
  const handleNextStage = () => {
    engineRef.current?.requestAdvanceStage();
  };
  const handleContinueRound = () => {
    const finishedRound = completedRound;
    setCompletedRound(null);
    engineRef.current?.advanceStage();
    if (finishedRound === 3) {
      setHeroTransformVisible(true);
      window.setTimeout(() => setHeroTransformVisible(false), 2100);
    }
  };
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
        {snapshot.phase === 'INTRO' && !personalizingOpen && (
          <LandingPage
            introScrollProgress={snapshot.introScrollProgress}
            groovePlaying={snapshot.groovePlaying}
            characterConfig={snapshot.characterConfig}
            selectedCategory={selectedCategory}
            onUpdateCharacter={handleUpdateCharacter}
            onCategoryChange={handleCategoryChange}
            onToggleGroove={handleToggleGroove}
            onStart={handleStart}
            showFoundersClub={isClubMember}
            onOpenFoundersClub={() => setFoundersClubOpen(true)}
          />
        )}
      </AnimatePresence>

      {/* Pre-Game Round 1 Choice: Cricket, Football, or Volleyball */}
      <AnimatePresence>
        {snapshot.phase === 'INTRO' && personalizingOpen && (
          <RoundChoiceModal
            config={personalization}
            onChange={(next) => {
              setPersonalization(next);
              engineRef.current?.setPersonalization(next);
            }}
            onPlaySound={() => engineRef.current?.playSelectionSound()}
            onStartRound1={handleStartChampionship}
            onClose={() => setPersonalizingOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Active 3D Arena Gameplay Overlays */}
      {isInArena && currentQuestion && (
        <>
          <GameHUD
            snapshot={snapshot}
            stageConfig={currentStage}
            stages={stages}
            onToggleMute={handleToggleMute}
            onToggleGroove={handleToggleGroove}
            onToggleAccessible={handleToggleAccessible}
          />

          <QuestionPanel
            question={currentQuestion}
            stageConfig={currentStage}
            visible={snapshot.phase !== 'TRANSITION'}
            isAnswered={snapshot.phase === 'RESULT'}
          />

          {snapshot.phase !== 'TRANSITION' && (
            <AnswerTargets
              question={currentQuestion}
              stageConfig={currentStage}
              snapshot={snapshot}
              projectedTargets={projectedTargets}
              controlsCollapsed={controlsCollapsed}
              onToggleControls={() => setControlsCollapsed((prev) => !prev)}
              onAimTarget={handleAimTarget}
              onFireTarget={handleFireTarget}
            />
          )}

          {completedRound === null && (
            <ResultOverlay
              snapshot={snapshot}
              question={currentQuestion}
              stageConfig={currentStage}
              isFinalStage={snapshot.stageIndex === (engine?.questionManager.getTotalStages() ?? stages.length) - 1}
              isRoundEnd={(snapshot.stageIndex + 1) % QUESTIONS_PER_ROUND === 0}
              onNextStage={handleNextStage}
            />
          )}

          <AnimatePresence>
            {completedRound !== null && (
              <RoundCelebration
                roundNumber={completedRound}
                totalRounds={QUIZ_ROUNDS}
                characterConfig={snapshot.characterConfig}
                personalization={personalization}
                onUpdatePersonalization={(next) => {
                  setPersonalization(next);
                  engineRef.current?.setPersonalization(next);
                }}
                onPlaySelectSound={() => engineRef.current?.playSelectionSound()}
                onContinue={handleContinueRound}
              />
            )}
          </AnimatePresence>

          {/* Non-blocking top-center scrolling banner so the 3D Red->Purple->Blue path glides cleanly beneath Jammie */}
          <StageTransitionWipe
            active={snapshot.phase === 'TRANSITION' && !heroTransformVisible}
            nextStageConfig={currentStage}
          />

          {/* Cinematic Round 4 Superhero Transformation Overlay */}
          <AnimatePresence>
            {heroTransformVisible && (() => {
              const heroOpt =
                SUPERHERO_OPTIONS.find((h) => h.id === personalization.superhero) ?? SUPERHERO_OPTIONS[0];
              return (
                <div
                  className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
                  style={{
                    background: `radial-gradient(circle, ${heroOpt.primaryHex}66 0%, rgba(0,0,0,0.78) 70%)`,
                  }}
                >
                  <div className="rounded-3xl border-2 border-[#FFF8EA] bg-[#111111]/90 px-8 py-6 text-center text-[#F5F3EE] shadow-[0_0_80px_rgba(255,255,255,0.28)] animate-pulse">
                    <p className="text-4xl sm:text-5xl">{heroOpt.emoji}</p>
                    <p className="mt-2 text-xs font-extrabold uppercase tracking-[0.2em]" style={{ color: heroOpt.accentHex }}>
                      Round 4 Transformation
                    </p>
                    <h2 className="mt-1 font-display text-3xl sm:text-4xl font-black">
                      {heroOpt.label} Mode Activated!
                    </h2>
                  </div>
                </div>
              );
            })()}
          </AnimatePresence>

          <PauseModal
            open={snapshot.isPaused}
            stageConfig={currentStage}
            onResume={handleTogglePause}
            onRestart={handleRestart}
            onExit={handleExit}
          />
        </>
      )}

      {/* Grand Championship Finale Results Screen */}
      {snapshot.phase === 'COMPLETED' && engine && (
        <ResultsScreen
          summary={engine.scoring.getSummary()}
          history={snapshot.history}
          stages={stages}
          category={selectedCategory}
          personalization={personalization}
          characterConfig={snapshot.characterConfig}
          onRestart={handleRestart}
          onExit={handleExit}
          onOpenFoundersClub={() => setFoundersClubOpen(true)}
          onClubJoined={handleMarkClubMember}
        />
      )}

      {/* Jammie Elite Founders Club (250 Founding Spots & Benefits) */}
      <FoundersClubModal
        open={foundersClubOpen}
        onClose={() => setFoundersClubOpen(false)}
        onClubJoined={handleMarkClubMember}
      />
    </div>
  );
}
