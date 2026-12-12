import { motion } from 'motion/react';
import {
  getFlavorOption,
  JammieCustomization,
  JammieExpressionId,
  JammieFlavorId,
  JammieHeadgearId,
} from '../../game/JammieCharacterConfig';

interface JammieAvatarSvgProps {
  flavor: JammieFlavorId;
  expression?: JammieExpressionId;
  headgear?: JammieHeadgearId;
  className?: string;
}

/**
 * Exact authentic Jammie.ai vector mascot matching the brand artwork:
 * - Floating ribbed cream screw-cap hovering above the open jar rim with EYES ON THE CAP!
 * - Chunky glossy jam jar below with a jam drip and giant happy toothy smile (no eyes on the jar!).
 */
export function JammieAvatarSvg({
  flavor,
  expression = 'grin',
  headgear = 'jar-lid',
  className = 'w-14 h-14',
}: JammieAvatarSvgProps) {
  const f = getFlavorOption(flavor);

  return (
    <svg viewBox="0 0 140 145" className={className} aria-hidden="true">
      {/* FLOATING CAP GROUP (hovering just slightly above the open jar rim!) */}
      <g transform="translate(70, 44) rotate(-4) translate(-70, -38)">
        {/* Headphones arching over the floating cap (matching Jammie #5!) */}
        {headgear === 'cap' && (
          <g>
            <path
              d="M27 42 C27 6, 113 6, 113 42"
              fill="none"
              stroke="#111111"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <path
              d="M27 42 C27 6, 113 6, 113 42"
              fill="none"
              stroke="#F06418"
              strokeWidth="6.5"
              strokeLinecap="round"
            />
            <rect x="19" y="30" width="13" height="24" rx="6" fill="#F06418" stroke="#111111" strokeWidth="3.8" />
            <rect x="108" y="30" width="13" height="24" rx="6" fill="#F06418" stroke="#111111" strokeWidth="3.8" />
          </g>
        )}

        {/* Golden Champ Crown atop the floating cap */}
        {headgear === 'crown' && (
          <path
            d="M44 24 L48 6 L61 17 L70 4 L79 17 L92 6 L96 24 Z"
            fill="#E8A812"
            stroke="#111111"
            strokeWidth="4"
            strokeLinejoin="round"
          />
        )}

        {/* Ribbed Cream Screw-Cap Body (where the eyes live!) */}
        <rect
          x="32"
          y="22"
          width="76"
          height="32"
          rx="10"
          fill="#F5F3EE"
          stroke="#111111"
          strokeWidth="4.5"
        />
        {/* Subtle vertical lid ribs on left & right edges */}
        <line x1="40" y1="25" x2="40" y2="51" stroke="#111111" strokeWidth="2.5" opacity="0.3" />
        <line x1="100" y1="25" x2="100" y2="51" stroke="#111111" strokeWidth="2.5" opacity="0.3" />

        {/* Red-and-White Striped Shop Awning perched on top of the cap (matching Jammie #4!) */}
        {headgear === 'headband' && (
          <g>
            <path
              d="M26 24 L36 6 L104 6 L114 24 Z"
              fill="#F5F3EE"
              stroke="#111111"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <path d="M40 6 L34 24 L48 24 L52 6 Z" fill="#DF1F14" />
            <path d="M64 6 L63 24 L77 24 L76 6 Z" fill="#DF1F14" />
            <path d="M88 6 L92 24 L106 24 L100 6 Z" fill="#DF1F14" />
            <path
              d="M26 24 L36 6 L104 6 L114 24 Z"
              fill="none"
              stroke="#111111"
              strokeWidth="4"
              strokeLinejoin="round"
            />
          </g>
        )}

        {/* EYES RIGHT ON THE FLOATING CAP! */}
        {expression === 'shades' ? (
          <g>
            <line x1="64" y1="37" x2="76" y2="37" stroke="#111111" strokeWidth="3.5" />
            {/* Left Heart Shade */}
            <path
              d="M54 47 C42 39, 42 27, 54 33 C66 27, 66 39, 54 47 Z"
              fill="#DF1F14"
              stroke="#111111"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            {/* Right Heart Shade */}
            <path
              d="M86 47 C74 39, 74 27, 86 33 C98 27, 98 39, 86 47 Z"
              fill="#DF1F14"
              stroke="#111111"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
          </g>
        ) : expression === 'hyped' ? (
          <g>
            {/* 4-Point Sparkle Star Eyes on the cap (matching Jammie #8!) */}
            <circle cx="56" cy="38" r="11.5" fill="#FFFFFF" stroke="#111111" strokeWidth="3.5" />
            <circle cx="84" cy="38" r="11.5" fill="#FFFFFF" stroke="#111111" strokeWidth="3.5" />
            <path
              d="M56 29 L58.5 35.5 L65 38 L58.5 40.5 L56 47 L53.5 40.5 L47 38 L53.5 35.5 Z"
              fill="#111111"
            />
            <path
              d="M84 29 L86.5 35.5 L93 38 L86.5 40.5 L84 47 L81.5 40.5 L75 38 L81.5 35.5 Z"
              fill="#111111"
            />
            <circle cx="56" cy="38" r="2.2" fill="#E8A812" />
            <circle cx="84" cy="38" r="2.2" fill="#E8A812" />
          </g>
        ) : expression === 'focused' ? (
          <g>
            {/* Playful Fierce Focused Eyes on the cap */}
            <circle cx="56" cy="39" r="11" fill="#FFFFFF" stroke="#111111" strokeWidth="3.5" />
            <circle cx="84" cy="39" r="11" fill="#FFFFFF" stroke="#111111" strokeWidth="3.5" />
            <circle cx="58" cy="40" r="4.8" fill="#111111" />
            <circle cx="82" cy="40" r="4.8" fill="#111111" />
            <line x1="44" y1="31" x2="67" y2="36" stroke="#111111" strokeWidth="4.2" strokeLinecap="round" />
            <line x1="96" y1="31" x2="73" y2="36" stroke="#111111" strokeWidth="4.2" strokeLinecap="round" />
          </g>
        ) : (
          <g>
            {/* Classic Wide Cartoon Eyes on the cap (matching Jammie #3 & #6!) */}
            <ellipse cx="56" cy="38" rx="11" ry="12" fill="#FFFFFF" stroke="#111111" strokeWidth="3.8" />
            <ellipse cx="84" cy="38" rx="11" ry="12" fill="#FFFFFF" stroke="#111111" strokeWidth="3.8" />
            <circle cx="58" cy="39" r="5" fill="#111111" />
            <circle cx="82" cy="39" r="5" fill="#111111" />
            <circle cx="60" cy="36" r="2" fill="#FFFFFF" />
            <circle cx="84" cy="36" r="2" fill="#FFFFFF" />
          </g>
        )}
      </g>

      {/* OPEN JAR NECK COLLAR (with floating space between cap and jar!) */}
      <rect
        x="38"
        y="65"
        width="64"
        height="13"
        rx="6"
        fill="#F5F3EE"
        stroke="#111111"
        strokeWidth="4.2"
      />
      <ellipse cx="70" cy="69" rx="24" ry="3.5" fill={f.bodyHex} />

      {/* CHUNKY GLOSSY JAM JAR BODY */}
      <rect
        x="24"
        y="74"
        width="92"
        height="62"
        rx="24"
        fill={f.bodyHex}
        stroke="#111111"
        strokeWidth="4.8"
      />

      {/* Glossy left reflection highlight */}
      <rect x="33" y="84" width="8" height="40" rx="4" fill="rgba(255,255,255,0.34)" />

      {/* Iconic Glossy Jam Drip oozing over the right neck rim */}
      <path
        d="M90 73 L90 92 C90 97, 98 97, 98 92 L98 73"
        fill={f.bodyHex}
        stroke="#111111"
        strokeWidth="3.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* GIANT HAPPY TOOTHY GRIN ON THE JAR BODY (NO EYES ON THE JAR!) */}
      {expression === 'hyped' ? (
        <g>
          <path
            d="M44 96 Q70 94 96 96 Q98 126 70 127 Q42 126 44 96 Z"
            fill="#2B1114"
            stroke="#111111"
            strokeWidth="4.2"
            strokeLinejoin="round"
          />
          <path d="M46 97 Q70 96 94 97 L93 107 Q70 110 47 107 Z" fill="#FFFFFF" />
          <path d="M56 123 Q70 112 84 123 Q70 126 56 123 Z" fill="#F472B6" />
        </g>
      ) : (
        <g>
          <path
            d="M42 97 Q70 95 98 97 Q99 124 70 125 Q41 124 42 97 Z"
            fill="#FFFFFF"
            stroke="#111111"
            strokeWidth="4.2"
            strokeLinejoin="round"
          />
          <path d="M43 110 Q70 115 97 110" fill="none" stroke="#111111" strokeWidth="2.8" />
          <line x1="56" y1="97" x2="56" y2="123" stroke="#111111" strokeWidth="2.6" />
          <line x1="70" y1="96" x2="70" y2="124" stroke="#111111" strokeWidth="2.6" />
          <line x1="84" y1="97" x2="84" y2="123" stroke="#111111" strokeWidth="2.6" />
        </g>
      )}
    </svg>
  );
}

interface JammieSquadProps {
  playerConfig: JammieCustomization;
  mood: 'idle' | 'aiming' | 'correct' | 'wrong';
}

/**
 * Stacked cheering Jammie Jar Crew peeking in from the left edge of the black void —
 * all featuring authentic Jammie floating caps with eyes on the cap!
 */
export function JammieSquad({ playerConfig, mood }: JammieSquadProps) {
  const squad: Array<{
    flavor: JammieFlavorId;
    expression: JammieExpressionId;
    headgear: JammieHeadgearId;
    rot: number;
  }> = [
    {
      flavor: 'strawberry',
      expression: mood === 'correct' ? 'hyped' : 'focused',
      headgear: 'jar-lid',
      rot: 8,
    },
    {
      flavor: 'lime',
      expression: mood === 'wrong' ? 'focused' : 'shades',
      headgear: 'cap',
      rot: -6,
    },
    {
      flavor: playerConfig.flavor,
      expression: mood === 'correct' ? 'hyped' : playerConfig.expression,
      headgear: playerConfig.headgear,
      rot: 6,
    },
  ];

  return (
    <aside
      aria-hidden="true"
      className="hidden lg:flex fixed left-1 xl:left-3 top-1/2 -translate-y-1/2 z-20 flex-col gap-3 pointer-events-none select-none"
    >
      {squad.map((m, idx) => (
        <motion.div
          key={`${m.flavor}-${idx}`}
          animate={{
            x: mood === 'correct' ? 14 : mood === 'aiming' ? 7 : 0,
            y: mood === 'correct' ? [0, -10, 0] : 0,
            rotate: mood === 'correct' ? m.rot + 6 : m.rot,
            scale: mood === 'correct' ? 1.08 : 1,
          }}
          transition={{
            duration: 0.35,
            delay: idx * 0.06,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="drop-shadow-[0_10px_22px_rgba(0,0,0,0.7)]"
        >
          <JammieAvatarSvg
            flavor={m.flavor}
            expression={m.expression}
            headgear={m.headgear}
            className="w-16 h-16 xl:w-20 xl:h-20"
          />
        </motion.div>
      ))}
    </aside>
  );
}
