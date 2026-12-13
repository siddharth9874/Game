import { QuizCategory, StageAttemptRecord } from '../../game/GameState';
import { getFlavorOption, JammieCustomization } from '../../game/JammieCharacterConfig';
import {
  CUISINE_OPTIONS,
  DESTINATION_OPTIONS,
  PersonalizationConfig,
  SPORT_OPTIONS,
  SUPERHERO_OPTIONS,
} from '../../game/PersonalizationConfig';
import { POINTS_PER_CORRECT } from '../../game/ScoringSystem';

export interface PitchCardSection {
  id: string;
  label: string;
  roundIndex: number;
  accentHex: string;
  pillBgHex: string;
}

export const PITCH_CARD_SECTIONS: readonly PitchCardSection[] = [
  { id: 'tech', label: 'Tech', roundIndex: 0, accentHex: '#146EF5', pillBgHex: '#EEF4FD' },
  { id: 'market', label: 'Market', roundIndex: 1, accentHex: '#F06418', pillBgHex: '#FDF2EA' },
  { id: 'investment', label: 'Investment', roundIndex: 2, accentHex: '#109E5B', pillBgHex: '#ECF7F1' },
  { id: 'current-affairs', label: 'Current Affairs', roundIndex: 3, accentHex: '#6B2FA0', pillBgHex: '#F4EEF9' },
] as const;

export const VIBE_AVATARS = [
  'assets/mascot.png',
  'assets/avatars/jammie-green.png',
  'assets/avatars/jammie-red.png',
  'assets/avatars/jammie-gold.png',
  'assets/avatars/jammie-orange.png',
  'assets/avatars/jammie-pink.png',
] as const;

export function pickRandomVibeAvatar(): string {
  const index = Math.floor(Math.random() * VIBE_AVATARS.length);
  return VIBE_AVATARS[index];
}

export const ARCHETYPE_GROUPS = {
  strategy: [
    'The Scale Architect',
    'The Category Creator',
    'The Revenue Catalyst',
    'The Systems Builder',
    'The Asymmetric Operator',
    'The Empire Architect',
  ],
  product: [
    'The Venture Pioneer',
    'The Product Whisperer',
    'The Tech Catalyst',
    'The Experience Designer',
    'The Paradigm Shifter',
    'The Disruption Engineer',
  ],
  brand: [
    'The Narrative Architect',
    'The Culture Catalyst',
    'The Demand Engine',
    'The Attention Merchant',
    'The Story Weaver',
    'The Movement Builder',
  ],
  capital: [
    'The Deal Maker',
    'The Venture Alchemist',
    'The Value Hunter',
    'The Risk Navigator',
    'The Syndicate Builder',
    'The Wealth Architect',
  ],
} as const;

export const VIBE_ARCHETYPES = [
  ...ARCHETYPE_GROUPS.strategy,
  ...ARCHETYPE_GROUPS.product,
  ...ARCHETYPE_GROUPS.brand,
  ...ARCHETYPE_GROUPS.capital,
] as const;

export type VibeArchetype = (typeof VIBE_ARCHETYPES)[number];

interface ArchetypeProfile {
  tagline: string;
  superpower: string;
  quote: string;
}

const ARCHETYPE_PROFILES: Record<VibeArchetype, ArchetypeProfile> = {
  // Strategy & Scale
  'The Scale Architect': {
    tagline: 'Structured, sharp, turning small wins into repeatable engines.',
    superpower: 'Designing systems that grow 10x without breaking.',
    quote: 'Build the engine once and watch momentum compound.',
  },
  'The Category Creator': {
    tagline: 'Original, fearless, defining new markets instead of chasing rivals.',
    superpower: 'Making competition irrelevant with bold positioning.',
    quote: 'New categories reward the boldest early believers.',
  },
  'The Revenue Catalyst': {
    tagline: 'Commercial, fast-moving, turning attention directly into cash flow.',
    superpower: 'Finding the fastest path from product to paying buyers.',
    quote: 'Real customer revenue solves almost every startup problem.',
  },
  'The Systems Builder': {
    tagline: 'Methodical, calm, connecting every moving piece into flow.',
    superpower: 'Turning messy chaos into crisp, scalable operations.',
    quote: 'Great systems quietly outlast noisy bursts of luck.',
  },
  'The Asymmetric Operator': {
    tagline: 'Clever, selective, betting small where upside can explode.',
    superpower: 'Spotting high-leverage moves others completely overlook.',
    quote: 'Smart leverage beats brute effort every single day.',
  },
  'The Empire Architect': {
    tagline: 'Visionary, relentless, building durable moats built to endure.',
    superpower: 'Seeing five moves ahead across markets and timing.',
    quote: 'Play long-term games with bold, compounding conviction.',
  },

  // Product & Innovation
  'The Venture Pioneer': {
    tagline: 'Curious, hands-on, always shipping the next bold prototype.',
    superpower: 'Spotting what’s next before everyone else.',
    quote: 'Ship fast, listen closely, own the new frontier.',
  },
  'The Product Whisperer': {
    tagline: 'Empathetic, intuitive, feeling user friction before anyone says it.',
    superpower: 'Turning clunky workflows into effortless magic.',
    quote: 'Obsess over user delight and growth follows naturally.',
  },
  'The Tech Catalyst': {
    tagline: 'Sharp, builder-first, turning raw code into unfair advantage.',
    superpower: 'Solving hard engineering bottlenecks with clean simplicity.',
    quote: 'Clean architecture today unlocks unstoppable speed tomorrow.',
  },
  'The Experience Designer': {
    tagline: 'Craft-obsessed, warm, making every click feel unforgettable.',
    superpower: 'Making complex tools feel playful, simple, and human.',
    quote: 'Craft is the moat nobody can copy overnight.',
  },
  'The Paradigm Shifter': {
    tagline: 'Contrarian, bold, rethinking old industry rules from zero.',
    superpower: 'Replacing legacy habits with 10x simpler defaults.',
    quote: 'Question every old rule until the future clicks.',
  },
  'The Disruption Engineer': {
    tagline: 'Technical, fearless, rebuilding slow markets with automation.',
    superpower: 'Turning manual bottlenecks into instant software.',
    quote: 'Automate the friction and unlock a brand-new market.',
  },

  // Brand & Influence
  'The Narrative Architect': {
    tagline: 'Articulate, magnetic, framing ideas people instantly repeat.',
    superpower: 'Turning complex products into crystal-clear stories.',
    quote: 'The clearest story always wins the loudest market.',
  },
  'The Culture Catalyst': {
    tagline: 'Playful, resonant, sparking organic buzz everywhere you launch.',
    superpower: 'Building brands customers genuinely love wearing and sharing.',
    quote: 'Culture turns everyday buyers into lifelong fans.',
  },
  'The Demand Engine': {
    tagline: 'Energetic, creative, keeping pipelines full with smart hooks.',
    superpower: 'Turning cold scrolls into high-intent conversations.',
    quote: 'Great hooks earn attention; real value keeps it.',
  },
  'The Attention Merchant': {
    tagline: 'Instinctive, punchy, knowing what stops thumbs in three seconds.',
    superpower: 'Capturing organic reach without burning ad budgets.',
    quote: 'Earn attention honestly and distribution becomes your superpower.',
  },
  'The Story Weaver': {
    tagline: 'Warm, human, connecting emotion directly to product craft.',
    superpower: 'Making every launch feel personal and unforgettable.',
    quote: 'People forget features, never how a brand felt.',
  },
  'The Movement Builder': {
    tagline: 'Inspiring, community-first, rallying users around a shared mission.',
    superpower: 'Turning early adopters into vocal brand evangelists.',
    quote: 'Build with your community and you never launch alone.',
  },

  // Capital & Deal-Making
  'The Deal Maker': {
    tagline: 'Decisive, persuasive, closing win-win partnerships on the spot.',
    superpower: 'Structuring deals where every side walks away winning.',
    quote: 'Great deals start by understanding the other side.',
  },
  'The Venture Alchemist': {
    tagline: 'Resourceful, sharp, turning lean capital into outsized returns.',
    superpower: 'Stretching every rupee for maximum growth leverage.',
    quote: 'Constraint breeds creativity and sharper unit economics.',
  },
  'The Value Hunter': {
    tagline: 'Analytical, grounded, spotting real margins behind noisy hype.',
    superpower: 'Seeing true unit economics long before the crowd.',
    quote: 'Real value always outlives passing market hype.',
  },
  'The Risk Navigator': {
    tagline: 'Steady, calculated, moving fast while protecting the downside.',
    superpower: 'Making bold bets with clean, reversible guardrails.',
    quote: 'Protect the downside and swing boldly at upside.',
  },
  'The Syndicate Builder': {
    tagline: 'Connected, trusted, rallying top backers and operators fast.',
    superpower: 'Bringing the right capital and people around one table.',
    quote: 'Trust compounds faster than any spreadsheet metric.',
  },
  'The Wealth Architect': {
    tagline: 'Disciplined, long-range, compounding equity and cash flow cleanly.',
    superpower: 'Balancing bold growth with rock-solid capital discipline.',
    quote: 'Compound cash flow and ownership with calm discipline.',
  },
};

const LEVEL_UP_BY_WEAKEST: Record<number, string> = {
  0: 'Great vision — sharpening your Tech & Product instincts will multiply your speed.',
  1: 'Strong builder — pairing craft with sharper Market distribution will amplify reach.',
  2: 'Solid momentum — tightening Investment & unit math will compound every win.',
  3: 'Great execution — tracking Current Affairs & AI shifts will keep you ahead.',
};

export function getRoundThreeStars(history: StageAttemptRecord[], roundIndex: number): number {
  const startStage = roundIndex * 3 + 1;
  const endStage = startStage + 2;
  const attempts = history.filter((a) => a.stageNumber >= startStage && a.stageNumber <= endStage);
  if (attempts.length === 0) return 0;

  const earned = attempts.reduce((sum, a) => sum + a.pointsEarned, 0);
  const pct = (earned / (attempts.length * POINTS_PER_CORRECT)) * 100;
  if (pct >= 88) return 3;
  if (pct >= 66) return 2;
  return 1;
}

export function getEarnedCroreLabel(avgStars: number): string {
  if (avgStars >= 2.75) return 'You Earned 10 Crore';
  if (avgStars >= 2.25) return 'You Earned 4 Crore';
  if (avgStars >= 1.75) return 'You Earned 3 Crore';
  if (avgStars >= 1.25) return 'You Earned 2 Crore';
  return 'You Earned 1 Crore';
}

export function getVibeArchetype(starCounts: number[]): VibeArchetype {
  const [tech = 1, market = 1, investment = 1, ca = 1] = starCounts;
  const totalStars = tech + market + investment + ca;
  // Map total stars (4..12) to tier index (0..5)
  const tier = Math.max(0, Math.min(5, Math.floor(((totalStars - 4) / 8) * 5.99)));

  const maxVal = Math.max(tech, market, investment, ca);
  if (ca === maxVal && totalStars >= 9) {
    return ARCHETYPE_GROUPS.strategy[tier];
  }
  if (tech === maxVal) {
    return ARCHETYPE_GROUPS.product[tier];
  }
  if (market === maxVal) {
    return ARCHETYPE_GROUPS.brand[tier];
  }
  if (investment === maxVal) {
    return ARCHETYPE_GROUPS.capital[tier];
  }
  return ARCHETYPE_GROUPS.strategy[tier];
}

export function getArchetypeProfile(archetype: VibeArchetype): ArchetypeProfile {
  return ARCHETYPE_PROFILES[archetype];
}

export function getArchetypeQuote(archetype: VibeArchetype): string {
  return ARCHETYPE_PROFILES[archetype].quote;
}

export function getLevelUpTip(starCounts: number[]): string {
  let minIdx = 0;
  for (let i = 1; i < starCounts.length; i++) {
    if (starCounts[i] < starCounts[minIdx]) minIdx = i;
  }
  return LEVEL_UP_BY_WEAKEST[minIdx] ?? LEVEL_UP_BY_WEAKEST[1];
}

export function getChosenThemeBadges(config: PersonalizationConfig) {
  const sport = SPORT_OPTIONS.find((o) => o.id === config.sport) ?? SPORT_OPTIONS[0];
  const dest = DESTINATION_OPTIONS.find((o) => o.id === config.destination) ?? DESTINATION_OPTIONS[0];
  const food = CUISINE_OPTIONS.find((o) => o.id === config.cuisine) ?? CUISINE_OPTIONS[0];
  const hero = SUPERHERO_OPTIONS.find((o) => o.id === config.superhero) ?? SUPERHERO_OPTIONS[0];
  return [sport, dest, food, hero] as const;
}

const SPORT_TITLE: Record<PersonalizationConfig['sport'], string> = {
  cricket: 'Cricket',
  football: 'Striker',
};

const DEST_TITLE: Record<PersonalizationConfig['destination'], string> = {
  hills: 'Frost',
  city: 'Metro',
  village: 'Desi',
  beaches: 'Coastal',
};

const FOOD_TITLE: Record<PersonalizationConfig['cuisine'], string> = {
  indian: 'Spice',
  chinese: 'Wok',
  italian: 'Piazza',
};

const HERO_TITLE: Record<PersonalizationConfig['superhero'], string> = {
  thor: 'Thor',
  hulk: 'Hulk',
  'iron-man': 'Iron',
  'captain-america': 'Captain',
};

export function getPersonalizedVibeName(config: PersonalizationConfig): string {
  return `${DEST_TITLE[config.destination]} ${FOOD_TITLE[config.cuisine]} ${SPORT_TITLE[config.sport]} ${HERO_TITLE[config.superhero]}`;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  filled: boolean,
) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = filled ? '#F5A623' : '#DDD2BF';
  ctx.fill();
}

function drawCheckBadge(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, big = false) {
  drawRoundedRect(ctx, x, y, size, size, Math.round(size * 0.28));
  ctx.fillStyle = '#BFE6C4';
  ctx.fill();

  ctx.strokeStyle = '#186A3B';
  ctx.lineWidth = big ? 4 : 3.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x + size * 0.24, y + size * 0.54);
  ctx.lineTo(x + size * 0.44, y + size * 0.72);
  ctx.lineTo(x + size * 0.77, y + size * 0.30);
  ctx.stroke();
}

function drawCategoryIcon(ctx: CanvasRenderingContext2D, id: string, cx: number, cy: number) {
  ctx.save();
  ctx.strokeStyle = '#1E1B18';
  ctx.fillStyle = '#1E1B18';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (id === 'tech') {
    drawRoundedRect(ctx, cx - 10, cy - 10, 20, 20, 4);
    ctx.stroke();
    drawRoundedRect(ctx, cx - 4, cy - 4, 8, 8, 2);
    ctx.stroke();
    for (const offset of [-5, 5]) {
      ctx.beginPath();
      ctx.moveTo(cx + offset, cy - 10);
      ctx.lineTo(cx + offset, cy - 15);
      ctx.moveTo(cx + offset, cy + 10);
      ctx.lineTo(cx + offset, cy + 15);
      ctx.moveTo(cx - 10, cy + offset);
      ctx.lineTo(cx - 15, cy + offset);
      ctx.moveTo(cx + 10, cy + offset);
      ctx.lineTo(cx + 15, cy + offset);
      ctx.stroke();
    }
  } else if (id === 'market') {
    ctx.beginPath();
    ctx.moveTo(cx - 13, cy + 11);
    ctx.lineTo(cx - 13, cy + 2);
    ctx.moveTo(cx - 4, cy + 11);
    ctx.lineTo(cx - 4, cy - 3);
    ctx.moveTo(cx + 5, cy + 11);
    ctx.lineTo(cx + 5, cy - 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 14, cy - 2);
    ctx.lineTo(cx - 4, cy - 9);
    ctx.lineTo(cx + 3, cy - 4);
    ctx.lineTo(cx + 13, cy - 13);
    ctx.stroke();
  } else if (id === 'investment') {
    ctx.beginPath();
    ctx.arc(cx, cy + 3, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 5, cy - 9);
    ctx.lineTo(cx + 5, cy - 9);
    ctx.lineTo(cx + 3, cy - 14);
    ctx.lineTo(cx - 3, cy - 14);
    ctx.closePath();
    ctx.stroke();
    ctx.font = '900 15px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('$', cx, cy + 8);
  } else {
    ctx.beginPath();
    ctx.arc(cx, cy, 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx, cy, 6, 13, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 13, cy);
    ctx.lineTo(cx + 13, cy);
    ctx.stroke();
  }
  ctx.restore();
}

function drawStickerJammie(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  characterConfig: JammieCustomization,
) {
  const flavor = getFlavorOption(characterConfig.flavor);

  drawRoundedRect(ctx, cx - 82, cy - 22, 164, 140, 38);
  ctx.fillStyle = flavor.bodyHex;
  ctx.fill();
  ctx.strokeStyle = '#1E1B18';
  ctx.lineWidth = 7;
  ctx.stroke();

  drawRoundedRect(ctx, cx - 70, cy - 46, 140, 32, 14);
  ctx.fillStyle = flavor.bodyHex;
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx - 48, cy + 32);
  ctx.quadraticCurveTo(cx, cy + 22, cx + 48, cy + 32);
  ctx.quadraticCurveTo(cx + 44, cy + 84, cx, cy + 84);
  ctx.quadraticCurveTo(cx - 44, cy + 84, cx - 48, cy + 32);
  ctx.closePath();
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#1E1B18';
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.save();
  ctx.translate(cx, cy - 96);
  ctx.rotate(-0.07);
  drawRoundedRect(ctx, -88, -36, 176, 72, 26);
  ctx.fillStyle = flavor.lidHex;
  ctx.fill();
  ctx.strokeStyle = '#1E1B18';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.restore();
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
) {
  const words = text.split(' ');
  let line = '';
  let cursorY = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cursorY);
      line = word;
      cursorY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, cursorY);
  }
  return cursorY + lineHeight;
}

const PERSONAL_EMAIL_DOMAINS = new Set([
  'gmail.com',
  'googlemail.com',
  'yahoo.com',
  'yahoo.co.in',
  'outlook.com',
  'hotmail.com',
  'live.com',
  'icloud.com',
  'me.com',
  'proton.me',
  'protonmail.com',
  'aol.com',
  'rediffmail.com',
]);

export function extractBrandDomain(websiteInput: string, emailInput: string): string | null {
  const rawSite = websiteInput.trim();
  if (rawSite) {
    try {
      const withProto = /^https?:\/\//i.test(rawSite) ? rawSite : `https://${rawSite}`;
      const host = new URL(withProto).hostname.replace(/^www\./i, '').toLowerCase();
      if (host.includes('.')) return host;
    } catch {
      // Fall through to email extraction
    }
  }

  const emailParts = emailInput.trim().toLowerCase().split('@');
  if (emailParts.length === 2) {
    const emailDomain = emailParts[1].replace(/^www\./i, '');
    if (emailDomain.includes('.') && !PERSONAL_EMAIL_DOMAINS.has(emailDomain)) {
      return emailDomain;
    }
  }
  return null;
}

export function getBrandDisplayName(workspace: string, domain: string | null): string {
  const cleanWorkspace = workspace.trim();
  if (cleanWorkspace) return cleanWorkspace;
  if (domain) return domain;
  return '';
}

export interface PitchCardParams {
  category: QuizCategory;
  personalization: PersonalizationConfig;
  characterConfig: JammieCustomization;
  history: StageAttemptRecord[];
  scorePercent: number;
  avatarPath?: string;
  brandName?: string;
  brandDomain?: string | null;
  brandSector?: string;
  customLogoDataUrl?: string | null;
}

function loadMascotImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function renderPitchCardCanvas({
  category,
  personalization,
  characterConfig,
  history,
  avatarPath,
  brandName,
  brandDomain,
  brandSector,
  customLogoDataUrl,
}: PitchCardParams): Promise<HTMLCanvasElement | null> {
  const width = 1000;
  const height = 1400;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const baseUrl = import.meta.env.BASE_URL || '/';
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const chosenAvatar = avatarPath ?? VIBE_AVATARS[0];
  const logoSrc = customLogoDataUrl || (brandDomain ? `/api/logo?domain=${encodeURIComponent(brandDomain)}` : null);
  const [mascotImg, jammieIconImg, brandLogoImg] = await Promise.all([
    loadMascotImage(`${normalizedBase}${chosenAvatar}`),
    loadMascotImage(`${normalizedBase}assets/jammie-logo.svg`),
    logoSrc ? loadMascotImage(logoSrc) : Promise.resolve(null),
  ]);

  // Cream dotted backdrop like collectible card
  ctx.fillStyle = '#FFFDF5';
  ctx.fillRect(0, 0, width, height);

  const pad = 48;
  const cardW = width - pad * 2 - 12;
  const cardH = height - pad * 2 - 12;

  // Offset solid black card shadow
  drawRoundedRect(ctx, pad + 14, pad + 14, cardW, cardH, 44);
  ctx.fillStyle = '#1E1B18';
  ctx.fill();

  // Main Golden Card
  const grad = ctx.createLinearGradient(pad, pad, pad + cardW, pad + cardH);
  grad.addColorStop(0, '#F8C86E');
  grad.addColorStop(1, '#EFA943');

  drawRoundedRect(ctx, pad, pad, cardW, cardH, 44);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = '#1E1B18';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Top Header Row: JAMMIE VIBE CHECK pill + 2026 + FOUNDER/MARKETER
  drawRoundedRect(ctx, pad + 38, pad + 36, 360, 56, 28);
  ctx.fillStyle = '#FFF8EA';
  ctx.fill();
  ctx.strokeStyle = '#1E1B18';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.fillStyle = '#1E1B18';
  ctx.font = '900 24px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('JAMMIE VIBE CHECK', pad + 218, pad + 72);

  const roleLabel = category === 'founder' ? 'FOUNDER' : 'MARKETER';
  drawRoundedRect(ctx, pad + cardW - 310, pad + 36, 102, 56, 28);
  ctx.fillStyle = '#FFF8EA';
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#1E1B18';
  ctx.font = '800 22px system-ui, -apple-system, sans-serif';
  ctx.fillText('2026', pad + cardW - 259, pad + 72);

  drawRoundedRect(ctx, pad + cardW - 196, pad + 36, 158, 56, 28);
  ctx.fillStyle = '#FFF8EA';
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#1E1B18';
  ctx.font = '900 20px system-ui, -apple-system, sans-serif';
  ctx.fillText(`✓ ${roleLabel}`, pad + cardW - 117, pad + 71);

  // Hero Left: Random Jammie Mascot in crisp white sticker frame
  drawRoundedRect(ctx, pad + 48, pad + 132, 264, 290, 28);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#1E1B18';
  ctx.lineWidth = 4;
  ctx.stroke();

  if (mascotImg) {
    const maxW = 236;
    const maxH = 266;
    const scale = Math.min(maxW / (mascotImg.naturalWidth || 200), maxH / (mascotImg.naturalHeight || 220));
    const drawW = (mascotImg.naturalWidth || 200) * scale;
    const drawH = (mascotImg.naturalHeight || 220) * scale;
    const drawX = pad + 180 - drawW / 2;
    const drawY = pad + 277 - drawH / 2;
    ctx.drawImage(mascotImg, drawX, drawY, drawW, drawH);
  } else {
    drawStickerJammie(ctx, pad + 180, pad + 270, characterConfig);
  }

  // Hero Right: Archetype Name + Solid Divider + Tagline
  const starCounts = PITCH_CARD_SECTIONS.map((s) => getRoundThreeStars(history, s.roundIndex));
  const archetype = getVibeArchetype(starCounts);
  const profile = getArchetypeProfile(archetype);

  const textX = pad + 336;
  const textMaxW = cardW - 376;
  ctx.fillStyle = '#1E1B18';
  ctx.font = '900 54px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'left';
  let nextY = drawWrappedText(ctx, archetype, textX, pad + 168, textMaxW, 60);

  ctx.fillStyle = '#1E1B18';
  ctx.fillRect(textX, nextY - 32, textMaxW, 5);

  // Big Highlighted Jammie × Company Logo Showcase (Logos Only, No Text)
  const cleanBrand = (brandName || brandDomain || '').trim();
  if (cleanBrand) {
    const coY = nextY - 6;
    const coW = 264;
    const coH = 104;
    // Tactile offset shadow
    drawRoundedRect(ctx, textX + 5, coY + 6, coW, coH, 24);
    ctx.fillStyle = '#1E1B18';
    ctx.fill();

    drawRoundedRect(ctx, textX, coY, coW, coH, 24);
    ctx.fillStyle = '#FFF8EA';
    ctx.fill();
    ctx.strokeStyle = '#1E1B18';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Big Jammie Logo Box (76x76)
    drawRoundedRect(ctx, textX + 16, coY + 14, 76, 76, 18);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,27,24,0.22)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    if (jammieIconImg) {
      ctx.drawImage(jammieIconImg, textX + 22, coY + 20, 64, 64);
    }

    // Big × separator
    ctx.fillStyle = '#DF2935';
    ctx.font = '900 34px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('×', textX + 132, coY + 63);

    // Big Company Logo Box (76x76)
    const compBoxX = textX + 172;
    drawRoundedRect(ctx, compBoxX, coY + 14, 76, 76, 18);
    if (brandLogoImg) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = 'rgba(30,27,24,0.22)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.drawImage(brandLogoImg, compBoxX + 8, coY + 22, 60, 60);
    } else {
      ctx.fillStyle = '#1E1B18';
      ctx.fill();
      ctx.fillStyle = '#FFD479';
      ctx.font = '900 36px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(cleanBrand.charAt(0).toUpperCase(), compBoxX + 38, coY + 64);
    }
  }

  // PRIMARY FOCUS Row
  const focusY = pad + 444;
  ctx.fillStyle = '#1E1B18';
  ctx.font = '900 20px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('PRIMARY FOCUS:', pad + 38, focusY);

  const badges = getChosenThemeBadges(personalization);
  let bx = pad + 38;
  const by = focusY + 18;
  ctx.font = '800 20px system-ui, -apple-system, sans-serif';
  for (const b of badges) {
    const label = `${b.emoji} ${b.label}`;
    const bw = Math.max(132, ctx.measureText(label).width + 36);
    drawRoundedRect(ctx, bx, by, bw, 44, 22);
    ctx.fillStyle = '#FFF8EA';
    ctx.fill();
    ctx.strokeStyle = '#1E1B18';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#1E1B18';
    ctx.textAlign = 'center';
    ctx.fillText(label, bx + bw / 2, by + 29);
    bx += bw + 12;
  }

  // 2x2 Category Cards Grid
  const gridX = pad + 38;
  const gridY = pad + 536;
  const colGap = 20;
  const rowGap = 18;
  const boxW = (cardW - 76 - colGap) / 2;
  const boxH = 138;

  PITCH_CARD_SECTIONS.forEach((section, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const cardX = gridX + col * (boxW + colGap);
    const cardY = gridY + row * (boxH + rowGap);
    const stars = starCounts[idx];

    drawRoundedRect(ctx, cardX, cardY, boxW, boxH, 24);
    ctx.fillStyle = '#FFF8EA';
    ctx.fill();
    ctx.strokeStyle = '#1E1B18';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    drawCategoryIcon(ctx, section.id, cardX + 34, cardY + 38);

    ctx.fillStyle = '#1E1B18';
    ctx.font = '800 24px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(section.label, cardX + 60, cardY + 46);

    drawCheckBadge(ctx, cardX + boxW - 56, cardY + 20, 34);

    for (let s = 0; s < 3; s++) {
      drawStar(ctx, cardX + 126 + s * 60, cardY + 96, 19, 8.5, s < stars);
    }
  });

  // SUPERPOWER Box (solid border)
  const superY = gridY + boxH * 2 + rowGap + 24;
  drawRoundedRect(ctx, pad + 38, superY, cardW - 76, 134, 24);
  ctx.fillStyle = '#FFF8EA';
  ctx.fill();
  ctx.strokeStyle = '#1E1B18';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.fillStyle = '#DF2935';
  ctx.font = '900 48px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('⚡', pad + 88, superY + 84);

  ctx.fillStyle = '#1E1B18';
  ctx.font = '900 21px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SUPERPOWER:', pad + 136, superY + 44);
  ctx.font = '600 24px system-ui, -apple-system, sans-serif';
  drawWrappedText(ctx, profile.superpower, pad + 136, superY + 82, cardW - 200, 30);

  // Highlighted Dark Banner: YOU PASSED THE VIBE CHECK + Earned
  const bannerY = superY + 158;
  drawRoundedRect(ctx, pad + 38, bannerY, cardW - 76, 126, 26);
  ctx.fillStyle = '#1E1B18';
  ctx.fill();

  const avgStars = starCounts.reduce((sum, s) => sum + s, 0) / PITCH_CARD_SECTIONS.length;
  const finalVibeStars = Math.max(1, Math.min(3, Math.round(avgStars)));
  const earnedLabel = getEarnedCroreLabel(avgStars);

  ctx.fillStyle = '#FFD479';
  ctx.font = '900 32px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(earnedLabel, pad + 68, bannerY + 54);

  ctx.fillStyle = '#D9CFC0';
  ctx.font = '700 20px system-ui, -apple-system, sans-serif';
  ctx.fillText('Final Vibe:', pad + 68, bannerY + 94);
  for (let s = 0; s < 3; s++) {
    drawStar(ctx, pad + 196 + s * 34, bannerY + 88, 12, 5.5, s < finalVibeStars);
  }

  drawRoundedRect(ctx, pad + cardW - 438, bannerY + 34, 370, 58, 16);
  ctx.fillStyle = '#22C55E';
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 21px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('✓ YOU PASSED THE VIBE CHECK', pad + cardW - 253, bannerY + 71);

  // Footer quote (clamped safely inside card width)
  const footerBrand = brandDomain || cleanBrand || 'jammie.ai';
  const footerSuffix = cleanBrand ? `jammie.ai × ${footerBrand}` : 'jammie.ai';
  ctx.fillStyle = '#1E1B18';
  ctx.font = 'italic 800 19px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`"${profile.quote}" · ${footerSuffix}`, pad + cardW / 2, pad + cardH - 34, cardW - 84);

  return canvas;
}

export async function generatePitchCardBlob(params: PitchCardParams): Promise<Blob | null> {
  const canvas = await renderPitchCardCanvas(params);
  if (!canvas) return null;

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}

export async function downloadPitchCard(params: PitchCardParams): Promise<void> {
  const blob = await generatePitchCardBlob(params);
  if (!blob) return;

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `jammie-vibe-card-${params.category}.png`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
