export const COMPANY_SECTORS = [
  'SaaS',
  'AI & Data',
  'Marketing & Agency',
  'FinTech',
  'D2C / E-Commerce',
  'DevTools',
  'Media',
  'HealthTech',
  'Consumer',
  'Other',
] as const;

export type CompanySector = (typeof COMPANY_SECTORS)[number];

export const COMPANY_TYPES = [
  'Startup',
  'Scale-Up',
  'Agency',
  'Enterprise',
  'Solo Founder',
] as const;

export type CompanyType = (typeof COMPANY_TYPES)[number];

export interface CommunityMemberEntry {
  name: string;
  role: string;
  archetype: string;
  vibeScore: number;
  joinedAt: string;
}

export interface CommunityCompanyRecord {
  id: string;
  companyName: string;
  domain: string | null;
  websiteUrl: string;
  logoUrl: string;
  sector: CompanySector;
  companyType: CompanyType;
  tagline: string;
  vibeScore: number;
  totalStars: number;
  roundStars: [number, number, number, number];
  chosenBadges: string[];
  vibesCount: number;
  members: CommunityMemberEntry[];
  createdAt: string;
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

export function isPersonalEmail(email: string): boolean {
  const parts = email.trim().toLowerCase().split('@');
  if (parts.length !== 2) return false;
  const domain = parts[1].replace(/^www\./i, '');
  return PERSONAL_EMAIL_DOMAINS.has(domain);
}

export function extractDomainFromEmail(email: string): string | null {
  const parts = email.trim().toLowerCase().split('@');
  if (parts.length !== 2) return null;
  const domain = parts[1].replace(/^www\./i, '');
  if (!domain.includes('.') || PERSONAL_EMAIL_DOMAINS.has(domain)) return null;
  return domain;
}

export function normalizeWebsiteDomain(websiteInput: string): string | null {
  const raw = websiteInput.trim();
  if (!raw) return null;
  try {
    const withProto = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    const host = new URL(withProto).hostname.replace(/^www\./i, '').toLowerCase();
    return host.includes('.') ? host : null;
  } catch {
    return null;
  }
}

export function inferCompanyNameFromDomain(domain: string): string {
  const stem = domain.split('.')[0] || domain;
  return stem
    .split(/[-_]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function getLogoCandidates(domain: string | null | undefined): string[] {
  if (!domain) return [];
  const encoded = encodeURIComponent(domain);
  return [
    `/api/logo?domain=${encoded}`,
    `https://www.google.com/s2/favicons?domain=${encoded}&sz=128`,
    `https://icons.duckduckgo.com/ip3/${encoded}.ico`,
  ];
}

const STORAGE_KEY = 'jammie_community_companies_v1';
const VIBED_IDS_KEY = 'jammie_community_vibed_ids_v1';

const SEED_COMPANIES: CommunityCompanyRecord[] = [
  {
    id: 'jammie-ai',
    companyName: 'Jammie',
    domain: 'jammie.ai',
    websiteUrl: 'https://jammie.ai',
    logoUrl: '/api/logo?domain=jammie.ai',
    sector: 'AI & Data',
    companyType: 'Startup',
    tagline: 'AI marketing team that ships campaigns while you jam.',
    vibeScore: 96,
    totalStars: 12,
    roundStars: [3, 3, 3, 3],
    chosenBadges: ['🏏 Cricket', '🌆 City', '🍕 Italian', '⚡ Thor'],
    vibesCount: 48,
    members: [
      { name: 'Siddharth', role: 'FOUNDER', archetype: 'The Scale Architect', vibeScore: 96, joinedAt: '2026-12-10T10:00:00Z' },
    ],
    createdAt: '2026-12-10T10:00:00Z',
  },
  {
    id: 'linear-app',
    companyName: 'Linear',
    domain: 'linear.app',
    websiteUrl: 'https://linear.app',
    logoUrl: '/api/logo?domain=linear.app',
    sector: 'DevTools',
    companyType: 'Scale-Up',
    tagline: 'Purpose-built tool for modern product development.',
    vibeScore: 92,
    totalStars: 11,
    roundStars: [3, 3, 2, 3],
    chosenBadges: ['⚽ Football', '⛰️ Hills', '🍜 Chinese', '🤖 Iron Man'],
    vibesCount: 34,
    members: [
      { name: 'Alex', role: 'FOUNDER', archetype: 'The Product Whisperer', vibeScore: 92, joinedAt: '2026-12-11T09:00:00Z' },
    ],
    createdAt: '2026-12-11T09:00:00Z',
  },
  {
    id: 'figma-com',
    companyName: 'Figma',
    domain: 'figma.com',
    websiteUrl: 'https://figma.com',
    logoUrl: '/api/logo?domain=figma.com',
    sector: 'SaaS',
    companyType: 'Enterprise',
    tagline: 'Collaborative interface design for fast-moving teams.',
    vibeScore: 89,
    totalStars: 10,
    roundStars: [3, 3, 2, 2],
    chosenBadges: ['🏏 Cricket', '🏖️ Beaches', '🍛 Indian', '🛡️ Captain America'],
    vibesCount: 29,
    members: [
      { name: 'Maya', role: 'MARKETER', archetype: 'The Culture Catalyst', vibeScore: 89, joinedAt: '2026-12-11T14:30:00Z' },
    ],
    createdAt: '2026-12-11T14:30:00Z',
  },
  {
    id: 'zeptonow-com',
    companyName: 'Zepto',
    domain: 'zeptonow.com',
    websiteUrl: 'https://zeptonow.com',
    logoUrl: '/api/logo?domain=zeptonow.com',
    sector: 'D2C / E-Commerce',
    companyType: 'Scale-Up',
    tagline: '10-minute neighborhood delivery built on dense hubs.',
    vibeScore: 86,
    totalStars: 10,
    roundStars: [2, 3, 3, 2],
    chosenBadges: ['🏏 Cricket', '🌆 City', '🍛 Indian', '💚 Hulk'],
    vibesCount: 24,
    members: [
      { name: 'Rohan', role: 'FOUNDER', archetype: 'The Revenue Catalyst', vibeScore: 86, joinedAt: '2026-12-12T08:15:00Z' },
    ],
    createdAt: '2026-12-12T08:15:00Z',
  },
];

function getFirebaseConfig() {
  const projectId = (import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined)?.trim();
  const apiKey = (import.meta.env.VITE_FIREBASE_API_KEY as string | undefined)?.trim();
  return projectId ? { projectId, apiKey } : null;
}

function loadLocalCompanies(): CommunityCompanyRecord[] {
  if (typeof window === 'undefined') return [...SEED_COMPANIES];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_COMPANIES));
      return [...SEED_COMPANIES];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [...SEED_COMPANIES];
  } catch {
    return [...SEED_COMPANIES];
  }
}

function saveLocalCompanies(list: CommunityCompanyRecord[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore quota errors
  }
}

export function getVibedCompanyIds(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(VIBED_IDS_KEY);
    return raw ? new Set(JSON.parse(raw) as string[]) : new Set();
  } catch {
    return new Set();
  }
}

function markCompanyVibed(id: string) {
  if (typeof window === 'undefined') return;
  const current = getVibedCompanyIds();
  current.add(id);
  try {
    window.localStorage.setItem(VIBED_IDS_KEY, JSON.stringify([...current]));
  } catch {
    // Ignore
  }
}

function toFirestoreFields(record: CommunityCompanyRecord) {
  return {
    fields: {
      payload: { stringValue: JSON.stringify(record) },
      vibeScore: { integerValue: String(record.vibeScore) },
      vibesCount: { integerValue: String(record.vibesCount) },
      createdAt: { stringValue: record.createdAt },
    },
  };
}

export async function fetchCommunityCompanies(): Promise<CommunityCompanyRecord[]> {
  const local = loadLocalCompanies();
  const fb = getFirebaseConfig();
  if (!fb) return local;

  try {
    const keyParam = fb.apiKey ? `?key=${encodeURIComponent(fb.apiKey)}` : '';
    const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(fb.projectId)}/databases/(default)/documents/jammie_companies${keyParam}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return local;
    const data = (await res.json()) as { documents?: Array<{ fields?: { payload?: { stringValue?: string } } }> };
    const remote = (data.documents ?? [])
      .map((doc) => {
        const raw = doc.fields?.payload?.stringValue;
        if (!raw) return null;
        try {
          return JSON.parse(raw) as CommunityCompanyRecord;
        } catch {
          return null;
        }
      })
      .filter((item): item is CommunityCompanyRecord => item !== null);

    if (remote.length === 0) return local;
    const mergedMap = new Map<string, CommunityCompanyRecord>();
    for (const item of [...local, ...remote]) {
      mergedMap.set(item.id, item);
    }
    const merged = [...mergedMap.values()];
    saveLocalCompanies(merged);
    return merged;
  } catch {
    return local;
  }
}

export interface RegisterCompanyPayload {
  founderName: string;
  role: 'FOUNDER' | 'MARKETER';
  companyName: string;
  domain: string | null;
  websiteUrl: string;
  logoUrl: string;
  sector: CompanySector;
  companyType: CompanyType;
  tagline: string;
  archetype: string;
  vibeScore: number;
  roundStars: [number, number, number, number];
  chosenBadges: string[];
}

export async function registerCompanyVibe(payload: RegisterCompanyPayload): Promise<CommunityCompanyRecord> {
  const slugBase = (payload.domain || payload.companyName)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || `company-${Date.now()}`;

  const totalStars = payload.roundStars.reduce((s, n) => s + n, 0);
  const now = new Date().toISOString();
  const member: CommunityMemberEntry = {
    name: payload.founderName.trim() || 'Founder',
    role: payload.role,
    archetype: payload.archetype,
    vibeScore: payload.vibeScore,
    joinedAt: now,
  };

  const companies = loadLocalCompanies();
  const existingIdx = companies.findIndex((c) => c.id === slugBase);

  let saved: CommunityCompanyRecord;
  if (existingIdx >= 0) {
    const existing = companies[existingIdx];
    saved = {
      ...existing,
      companyName: payload.companyName || existing.companyName,
      domain: payload.domain ?? existing.domain,
      websiteUrl: payload.websiteUrl || existing.websiteUrl,
      logoUrl: payload.logoUrl || existing.logoUrl,
      sector: payload.sector,
      companyType: payload.companyType,
      tagline: payload.tagline || existing.tagline,
      vibeScore: Math.max(existing.vibeScore, payload.vibeScore),
      totalStars: Math.max(existing.totalStars, totalStars),
      roundStars: payload.roundStars,
      chosenBadges: payload.chosenBadges,
      members: [member, ...existing.members].slice(0, 12),
    };
    companies[existingIdx] = saved;
  } else {
    saved = {
      id: slugBase,
      companyName: payload.companyName,
      domain: payload.domain,
      websiteUrl: payload.websiteUrl,
      logoUrl: payload.logoUrl,
      sector: payload.sector,
      companyType: payload.companyType,
      tagline: payload.tagline,
      vibeScore: payload.vibeScore,
      totalStars,
      roundStars: payload.roundStars,
      chosenBadges: payload.chosenBadges,
      vibesCount: 1,
      members: [member],
      createdAt: now,
    };
    companies.unshift(saved);
  }

  saveLocalCompanies(companies);

  const fb = getFirebaseConfig();
  if (fb) {
    try {
      const keyParam = fb.apiKey ? `?key=${encodeURIComponent(fb.apiKey)}` : '';
      const docUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(fb.projectId)}/databases/(default)/documents/jammie_companies/${encodeURIComponent(saved.id)}${keyParam}`;
      await fetch(docUrl, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(toFirestoreFields(saved)),
        signal: AbortSignal.timeout(5000),
      });
    } catch {
      // Local cache already updated
    }
  }

  return saved;
}

export async function sendCompanyVibe(companyId: string): Promise<CommunityCompanyRecord[]> {
  const companies = loadLocalCompanies();
  const idx = companies.findIndex((c) => c.id === companyId);
  if (idx === -1) return companies;

  const updated = { ...companies[idx], vibesCount: companies[idx].vibesCount + 1 };
  companies[idx] = updated;
  saveLocalCompanies(companies);
  markCompanyVibed(companyId);

  const fb = getFirebaseConfig();
  if (fb) {
    try {
      const keyParam = fb.apiKey ? `?key=${encodeURIComponent(fb.apiKey)}` : '';
      const docUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(fb.projectId)}/databases/(default)/documents/jammie_companies/${encodeURIComponent(updated.id)}${keyParam}`;
      await fetch(docUrl, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(toFirestoreFields(updated)),
        signal: AbortSignal.timeout(5000),
      });
    } catch {
      // Local cache already updated
    }
  }

  return companies;
}
