import { motion } from 'motion/react';
import { Accessibility, Volume2, VolumeX } from 'lucide-react';
import { GameSnapshot, StageConfig } from '../../game/GameState';
import { JammieAvatarSvg, JammieSquad } from '../JammieCrew/JammieAvatarSvg';

interface GameHUDProps {
  snapshot: GameSnapshot;
  stageConfig: StageConfig;
  stages: StageConfig[];
  onToggleMute: () => void;
  onToggleGroove: () => void;
  onToggleAccessible: () => void;
}

export function GameHUD({
  snapshot,
  stageConfig,
  stages,
  onToggleMute,
  onToggleGroove,
  onToggleAccessible,
}: GameHUDProps) {
  const stageNumStr = String(stageConfig.stageNumber).padStart(2, '0');
  const totalStr = String(stages.length).padStart(2, '0');

  const squadMood: 'idle' | 'aiming' | 'correct' | 'wrong' =
    snapshot.phase === 'RESULT' && snapshot.lastAttempt
      ? snapshot.lastAttempt.isCorrect
        ? 'correct'
        : 'wrong'
      : snapshot.phase === 'AIMING'
        ? 'aiming'
        : 'idle';

  return (
    <>
      {/* Razor-thin stage progress rail along very top edge */}
      <div
        aria-label={`Stage ${stageConfig.stageNumber} of ${stages.length}`}
        className="fixed top-0 left-0 right-0 z-30 h-1.5 flex gap-0.5 bg-black pointer-events-none"
      >
        {stages.map((st, idx) => {
          const attempt = snapshot.history.find((h) => h.stageNumber === st.stageNumber);
          let bg = 'bg-white/15';
          if (attempt) {
            bg =
              attempt.quality === 'best'
                ? 'bg-[#109E5B]'
                : attempt.quality === 'mid'
                  ? 'bg-[#146EF5]'
                  : 'bg-[#E8A812]';
          } else if (idx === snapshot.stageIndex) {
            bg = 'bg-[#F5F3EE]';
          }
          return <div key={st.sport} className={`flex-1 h-full transition-colors duration-300 ${bg}`} />;
        })}
      </div>

      {/* Signature Jammie Top-Center Floating Warm Cream Capsule HUD */}
      <header className="fixed top-2.5 sm:top-3.5 left-1/2 -translate-x-1/2 z-30 px-2 sm:px-3 pointer-events-none w-full flex justify-center">
        <div className="pointer-events-auto w-auto max-w-[calc(100vw-1rem)] flex items-center justify-center gap-x-2 bg-[#F5F3EE] text-[#111111] rounded-full px-2.5 py-1 sm:px-3 sm:py-1.5 shadow-[0_12px_34px_rgba(0,0,0,0.55)] border border-[#111111]/12">
          {/* Customized Jammie Avatar + Stage Counter */}
          <div className="flex items-center gap-2 pr-1">
            <JammieAvatarSvg
              flavor={snapshot.characterConfig.flavor}
              expression={snapshot.characterConfig.expression}
              headgear={snapshot.characterConfig.headgear}
              className="w-8 h-8 shrink-0"
            />
            <span className="font-mono-tabular text-xs sm:text-sm font-extrabold text-[#DF1F14] whitespace-nowrap">
              {stageNumStr}/{totalStr}
            </span>
            <span className="text-[#111111]/25" aria-hidden="true">
              ·
            </span>
            <span className="font-extrabold text-xs sm:text-sm text-[#111111] whitespace-nowrap">
              {stageConfig.title}
            </span>
          </div>

          {/* Compact functional controls */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onToggleAccessible}
              title={snapshot.accessibleMode ? 'Disable Easy Aim Bar' : 'Enable Easy Aim Bar'}
              aria-pressed={snapshot.accessibleMode}
              className={`h-8 px-2.5 rounded-full text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                snapshot.accessibleMode
                  ? 'bg-[#DF1F14] text-[#F5F3EE]'
                  : 'bg-[#111111]/8 text-[#111111] hover:bg-[#111111]/14'
              }`}
            >
              <Accessibility className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Easy Aim</span>
            </button>

            <button
              type="button"
              onClick={onToggleGroove}
              title={snapshot.groovePlaying ? 'Pause Jammie Groove' : 'Play Jammie Groove'}
              aria-label={snapshot.groovePlaying ? 'Pause Jammie Groove' : 'Play Jammie Groove'}
              aria-pressed={snapshot.groovePlaying}
              className={`h-8 px-2 rounded-full inline-flex items-end justify-center gap-[2.5px] pb-2 transition-colors cursor-pointer ${
                snapshot.groovePlaying
                  ? 'bg-[#DF1F14]/14'
                  : 'bg-[#111111]/8 hover:bg-[#111111]/14'
              }`}
            >
              {[0, 1, 2].map((bar) => (
                <motion.span
                  key={bar}
                  animate={
                    snapshot.groovePlaying
                      ? {
                          height: bar === 1 ? ['12px', '5px', '13px', '6px', '12px'] : ['5px', '12px', '7px', '13px', '5px'],
                        }
                      : { height: bar === 1 ? '10px' : '6px' }
                  }
                  transition={
                    snapshot.groovePlaying
                      ? { repeat: Infinity, duration: 0.68 + bar * 0.1, ease: 'easeInOut' }
                      : { duration: 0.2 }
                  }
                  className={`w-[2.5px] rounded-full ${snapshot.groovePlaying ? 'bg-[#DF1F14]' : 'bg-[#111111]'}`}
                />
              ))}
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={snapshot.muted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
              className="w-8 h-8 rounded-full bg-[#111111]/8 text-[#111111] hover:bg-[#111111]/14 inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              {snapshot.muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>

          </div>
        </div>
      </header>

      {/* Signature Left-Edge Peeking Jammie Crew (exact frame 00:04!) */}
      <JammieSquad playerConfig={snapshot.characterConfig} mood={squadMood} />

      {/* Right-Edge Minimalist Lowercase Stage List (exact frame 00:02 - 00:04) */}
      <aside
        aria-label="Stage progression"
        className="hidden xl:flex fixed right-6 top-1/2 -translate-y-1/2 z-20 flex-col items-end gap-1.5 pointer-events-none select-none"
      >
        {stages.map((st, idx) => {
          const isCurrent = idx === snapshot.stageIndex;
          const attempt = snapshot.history.find((h) => h.stageNumber === st.stageNumber);
          return (
            <div
              key={st.sport}
              className={`flex items-center gap-2 text-[11px] font-mono-tabular lowercase transition-all duration-300 ${
                isCurrent ? 'text-[#F5F3EE] font-bold -translate-x-1' : 'text-[#F5F3EE]/35'
              }`}
            >
              <span>{st.runwayWord}</span>
              <span
                className="w-1.5 h-1.5 rounded-full transition-transform"
                style={{
                  backgroundColor: attempt
                    ? attempt.quality === 'best'
                      ? '#109E5B'
                      : attempt.quality === 'mid'
                        ? '#146EF5'
                        : '#E8A812'
                    : isCurrent
                      ? st.palette.primary
                      : 'rgba(245,243,238,0.28)',
                  transform: isCurrent ? 'scale(1.45)' : 'scale(1)',
                }}
              />
            </div>
          );
        })}
      </aside>
    </>
  );
}
