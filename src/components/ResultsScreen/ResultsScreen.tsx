import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  Building2,
  Check,
  Copy,
  Cpu,
  Crown,
  Download,
  Globe,
  Home,
  Instagram,
  Landmark,
  Linkedin,
  Mail,
  MessageCircle,
  RotateCcw,
  Star,
  TrendingUp,
  Upload,
  User,
  Zap,
} from 'lucide-react';
import { QuizCategory, StageAttemptRecord, StageConfig } from '../../game/GameState';
import { JammieCustomization } from '../../game/JammieCharacterConfig';
import { PersonalizationConfig } from '../../game/PersonalizationConfig';
import { ScoringSummary } from '../../game/ScoringSystem';
import {
  extractDomainFromEmail,
  getLogoCandidates,
  inferCompanyNameFromDomain,
  isPersonalEmail,
  registerCompanyVibe,
} from '../../services/communityStore';
import {
  downloadPitchCard,
  extractBrandDomain,
  generatePitchCardBlob,
  getArchetypeProfile,
  getBrandDisplayName,
  getChosenThemeBadges,
  getEarnedCroreLabel,
  getRoundThreeStars,
  getVibeArchetype,
  pickRandomVibeAvatar,
} from './pitchCardGenerator';

interface ResultsScreenProps {
  summary: ScoringSummary;
  history: StageAttemptRecord[];
  stages: StageConfig[];
  category: QuizCategory;
  personalization: PersonalizationConfig;
  characterConfig: JammieCustomization;
  onRestart: () => void;
  onExit: () => void;
  onOpenFoundersClub: () => void;
  onClubJoined: () => void;
}

const ROUND_CARDS = [
  { id: 'tech', label: 'Tech', roundIndex: 0, Icon: Cpu },
  { id: 'market', label: 'Market', roundIndex: 1, Icon: Landmark },
  { id: 'investment', label: 'Investment', roundIndex: 2, Icon: TrendingUp },
  { id: 'current-affairs', label: 'Current Affairs', roundIndex: 3, Icon: Globe },
] as const;

export function ResultsScreen({
  summary,
  history,
  category,
  personalization,
  characterConfig,
  onRestart,
  onExit,
  onOpenFoundersClub,
  onClubJoined,
}: ResultsScreenProps) {
  const [founderName, setFounderName] = useState('');
  const [workspace, setWorkspace] = useState('');
  const [workspaceEdited, setWorkspaceEdited] = useState(false);
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [tagline, setTagline] = useState('');
  const [customLogoDataUrl, setCustomLogoDataUrl] = useState<string | null>(null);
  const [geminiBrand, setGeminiBrand] = useState<{ domain: string | null; companyName: string | null }>({
    domain: null,
    companyName: null,
  });
  const [logoFallbackStep, setLogoFallbackStep] = useState<{ domain: string; step: number }>({
    domain: '',
    step: 0,
  });
  const [joinedClub, setJoinedClub] = useState(false);
  const [submissionStatus, setSubmissionStatus] = useState<{ kind: 'success' | 'error'; message: string } | null>(null);
  const [gameShareStatus, setGameShareStatus] = useState<{ kind: 'success' | 'error'; message: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const logoFileInputRef = useRef<HTMLInputElement | null>(null);

  const starCounts = ROUND_CARDS.map((card) => getRoundThreeStars(history, card.roundIndex));
  const avgStars = starCounts.reduce((sum, count) => sum + count, 0) / ROUND_CARDS.length;
  const finalVibeStars = Math.max(1, Math.min(3, Math.round(avgStars)));
  const earnedLabel = getEarnedCroreLabel(avgStars);
  const archetypeName = getVibeArchetype(starCounts);
  const archetypeProfile = getArchetypeProfile(archetypeName);
  const quoteText = archetypeProfile.quote;
  const chosenBadges = getChosenThemeBadges(personalization);
  const roleLabel = category === 'founder' ? 'FOUNDER' : 'MARKETER';
  const baseUrl = import.meta.env.BASE_URL || '/';
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const avatarPath = useMemo(() => pickRandomVibeAvatar(), []);
  const mascotSrc = `${normalizedBase}${avatarPath}`;
  const directBrandDomain = extractBrandDomain(website, email);
  const brandDomain = directBrandDomain || geminiBrand.domain;
  const inferredCompany = brandDomain
    ? inferCompanyNameFromDomain(brandDomain)
    : geminiBrand.companyName || '';
  const effectiveCompany = workspace.trim() || inferredCompany;
  const brandName = getBrandDisplayName(effectiveCompany, brandDomain);
  const personalEmailDetected = isPersonalEmail(email);

  useEffect(() => {
    if (directBrandDomain) return;
    const cleanCompany = workspace.trim();
    const cleanEmail = email.trim();
    if (cleanCompany.length < 2 && !cleanEmail.includes('@')) return;

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch('/api/infer-brand', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ companyName: cleanCompany, email: cleanEmail }),
        });
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as { domain?: string | null; companyName?: string | null };
        if (cancelled) return;
        setGeminiBrand({
          domain: data.domain ?? null,
          companyName: data.companyName ?? null,
        });
        if (!workspaceEdited && data.companyName && !workspace.trim()) {
          setWorkspace(data.companyName);
        }
      } catch {
        // Ignore network errors cleanly
      }
    }, 650);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [directBrandDomain, workspace, email, workspaceEdited]);
  const logoCandidates = getLogoCandidates(brandDomain);
  const currentStep = brandDomain && logoFallbackStep.domain === brandDomain ? logoFallbackStep.step : 0;
  const domainLogoSrc = brandDomain && currentStep < logoCandidates.length ? logoCandidates[currentStep] : '';
  const activeLogoSrc = customLogoDataUrl || domainLogoSrc;
  const showBrandLogo = Boolean(activeLogoSrc);
  const jammieBrandIconSrc = `${normalizedBase}assets/jammie-logo.svg`;
  const gameUrl = typeof window !== 'undefined' ? window.location.href : 'https://kinetic-12-3d-sports-quiz.vercel.app';
  const shareCaption = `I'm "${archetypeName}" on Jammie Vibe Check! ${earnedLabel} · Beat Me: ${summary.scorePercent}% 🔥 Play here: ${gameUrl}`;

  function handleEmailChange(nextEmail: string) {
    setEmail(nextEmail);
    if (!workspaceEdited) {
      const domainFromEmail = extractDomainFromEmail(nextEmail);
      if (domainFromEmail) {
        setWorkspace(inferCompanyNameFromDomain(domainFromEmail));
      }
    }
  }

  function handleWebsiteChange(nextSite: string) {
    setWebsite(nextSite);
    if (!workspaceEdited) {
      const domainFromSite = extractBrandDomain(nextSite, '');
      if (domainFromSite) {
        setWorkspace(inferCompanyNameFromDomain(domainFromSite));
      }
    }
  }

  function handleCustomLogoUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomLogoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmissionStatus(null);
    setIsSubmitting(true);

    const companyToSave = brandName || founderName.trim() || 'Independent Founder';
    const domainUrl = brandDomain ? `https://${brandDomain}` : '';

    try {
      await Promise.all([
        fetch('/api/share', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            workspace: companyToSave,
            email,
            website: website.trim() || domainUrl || undefined,
          }),
        }).catch(() => null),
        registerCompanyVibe({
          founderName: founderName.trim() || 'Founder',
          role: roleLabel,
          companyName: companyToSave,
          domain: brandDomain,
          websiteUrl: domainUrl,
          logoUrl: activeLogoSrc,
          sector: 'SaaS',
          companyType: 'Startup',
          tagline: tagline.trim(),
          archetype: archetypeName,
          vibeScore: summary.scorePercent,
          roundStars: [
            starCounts[0] ?? 2,
            starCounts[1] ?? 2,
            starCounts[2] ?? 2,
            starCounts[3] ?? 2,
          ],
          chosenBadges: chosenBadges.map((b) => `${b.emoji} ${b.label}`),
        }),
      ]);

      setJoinedClub(true);
      onClubJoined();
      setSubmissionStatus({
        kind: 'success',
        message: `${companyToSave} is now in the Jammie Elite Founders Club waitlist!`,
      });
    } catch {
      setJoinedClub(true);
      onClubJoined();
      setSubmissionStatus({
        kind: 'success',
        message: `${companyToSave} is now in the Jammie Elite Founders Club waitlist!`,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleShareCardWithLink(platformHint?: 'instagram' | 'whatsapp') {
    setGameShareStatus(null);
    setIsSharing(true);

    const cardParams = {
      category,
      personalization,
      characterConfig,
      history,
      scorePercent: summary.scorePercent,
      avatarPath,
      brandName,
      brandDomain,
      customLogoDataUrl,
    };

    try {
      const blob = await generatePitchCardBlob(cardParams);

      if (blob && typeof navigator.share === 'function') {
        const file = new File([blob], `jammie-vibe-card-${category}.png`, { type: 'image/png' });
        const canShareFiles =
          typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] });

        if (canShareFiles) {
          await navigator.share({
            files: [file],
            title: `Jammie Vibe Check — ${archetypeName}`,
            text: shareCaption,
            url: gameUrl,
          });
          setGameShareStatus({ kind: 'success', message: 'Shared Vibe Check card & link!' });
          return;
        }
      }

      if (platformHint === 'whatsapp') {
        await downloadPitchCard(cardParams);
        window.open(`https://wa.me/?text=${encodeURIComponent(shareCaption)}`, '_blank', 'noopener,noreferrer');
        setGameShareStatus({
          kind: 'success',
          message: 'Card image downloaded & WhatsApp opened with your link!',
        });
        return;
      }

      if (typeof navigator.share === 'function' && !platformHint) {
        await navigator.share({
          title: `Jammie Vibe Check — ${archetypeName}`,
          text: shareCaption,
          url: gameUrl,
        });
        setGameShareStatus({ kind: 'success', message: 'Shared Vibe Check link!' });
        return;
      }

      await downloadPitchCard(cardParams);
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareCaption).catch(() => {});
      }
      setGameShareStatus({
        kind: 'success',
        message:
          platformHint === 'instagram'
            ? 'Card downloaded & link copied — add both to your Instagram Story!'
            : 'Card downloaded & link copied to clipboard!',
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        setGameShareStatus({ kind: 'error', message: 'Sharing was cancelled.' });
      } else {
        setGameShareStatus({ kind: 'error', message: 'Could not share right now.' });
      }
    } finally {
      setIsSharing(false);
    }
  }

  async function handleLinkedInShare() {
    setGameShareStatus(null);
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(shareCaption).catch(() => {});
    }
    const liUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(gameUrl)}`;
    window.open(liUrl, '_blank', 'noopener,noreferrer');
    setGameShareStatus({ kind: 'success', message: 'Opened LinkedIn & copied your Vibe Check caption!' });
  }

  async function handleCopyLink() {
    setGameShareStatus(null);
    if (!navigator.clipboard?.writeText) {
      setGameShareStatus({ kind: 'error', message: 'Clipboard copy is not available in this browser.' });
      return;
    }
    try {
      await navigator.clipboard.writeText(gameUrl);
      setGameShareStatus({ kind: 'success', message: 'Game link copied to clipboard!' });
    } catch {
      setGameShareStatus({ kind: 'error', message: 'Could not copy the link.' });
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-30 flex items-start sm:items-center justify-center p-3 sm:p-5 overflow-y-auto overscroll-contain touch-pan-y pointer-events-auto bg-[#161311]/90"
    >
      <div className="relative my-auto w-full max-w-[520px] rounded-[2rem] bg-gradient-to-br from-[#F8C86E] via-[#F5BD58] to-[#EFA943] text-[#1E1B18] border-[3px] border-[#1E1B18] p-4 sm:p-6 shadow-[8px_8px_0_#1E1B18,0_24px_72px_rgba(0,0,0,0.85)]">
        {/* Top Header Row: JAMMIE VIBE CHECK + 2026 + [✓] FOUNDER / MARKETER */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full border-2 border-[#1E1B18] bg-[#FFF8EA] px-3.5 py-1 text-xs sm:text-sm font-black tracking-wide text-[#1E1B18]">
            JAMMIE VIBE CHECK
          </span>
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center rounded-full border-2 border-[#1E1B18] bg-[#FFF8EA] px-2.5 py-1 text-[11px] sm:text-xs font-extrabold text-[#1E1B18]">
              2026
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border-2 border-[#1E1B18] bg-[#FFF8EA] px-2.5 py-1 text-[11px] sm:text-xs font-black tracking-wide text-[#1E1B18]">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#22C55E] text-white">
                <Check className="h-2.5 w-2.5 stroke-[3]" aria-hidden="true" />
              </span>
              <span>{roleLabel}</span>
            </span>
          </div>
        </div>

        {/* Hero Row: Random Jammie Avatar | Archetype Name + Solid Divider + Tagline */}
        <div className="mt-4 flex items-center gap-3.5 sm:gap-4">
          <motion.div
            initial={{ y: -8, rotate: -4, scale: 0.88, opacity: 0 }}
            animate={{ y: 0, rotate: 0, scale: 1, opacity: 1 }}
            transition={{ delay: 0.08, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="relative shrink-0 select-none flex items-center justify-center rounded-2xl bg-white p-1.5 border-2 border-[#1E1B18] shadow-[0_4px_0_#1E1B18]"
          >
            <img
              src={mascotSrc}
              alt="Jammie mascot"
              onError={(event) => {
                const fallback = `${normalizedBase}assets/mascot.png`;
                if (event.currentTarget.src !== fallback) {
                  event.currentTarget.src = fallback;
                }
              }}
              className="h-32 w-28 sm:h-36 sm:w-32 object-contain drop-shadow-[0_8px_16px_rgba(30,27,24,0.22)]"
            />
          </motion.div>

          <div className="min-w-0 flex-1">
            <h1 className="text-2xl sm:text-[2.1rem] font-black tracking-tight text-[#1E1B18] leading-[1.04]">
              {archetypeName}
            </h1>
            <div className="my-2.5 h-[3px] w-full rounded-full bg-[#1E1B18]" aria-hidden="true" />

            {/* Big Highlighted Jammie × Company Logo Showcase (Logos Only, No Text) */}
            {brandName && (
              <div className="mt-3 inline-flex items-center justify-center gap-3.5 rounded-2xl border-[2.5px] border-[#1E1B18] bg-[#FFF8EA] px-4 py-2.5 ring-2 ring-[#DF2935]/30 shadow-[0_4px_0_#1E1B18]">
                <img
                  src={jammieBrandIconSrc}
                  alt="Jammie logo"
                  className="h-14 w-14 sm:h-16 sm:w-16 rounded-xl bg-white object-contain p-1.5 border-2 border-[#1E1B18]/20 shrink-0"
                />
                <span className="text-xl sm:text-2xl font-black text-[#DF2935] shrink-0">×</span>
                {showBrandLogo ? (
                  <img
                    src={activeLogoSrc}
                    alt={`${brandName} logo`}
                    onError={() => {
                      if (brandDomain) {
                        setLogoFallbackStep({ domain: brandDomain, step: currentStep + 1 });
                      }
                    }}
                    className="h-14 w-14 sm:h-16 sm:w-16 rounded-xl bg-white object-contain p-1.5 border-2 border-[#1E1B18]/20 shrink-0"
                  />
                ) : (
                  <span className="inline-flex h-14 w-14 sm:h-16 sm:w-16 shrink-0 items-center justify-center rounded-xl bg-[#1E1B18] text-2xl font-black text-[#FFD479]">
                    {brandName.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* PRIMARY FOCUS: 4 Chosen Theme Pills */}
        <div className="mt-4">
          <p className="text-[11px] font-black uppercase tracking-wider text-[#1E1B18] mb-1.5">
            PRIMARY FOCUS:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {chosenBadges.map((b) => (
              <span
                key={b.id}
                className="inline-flex items-center gap-1 rounded-full border-2 border-[#1E1B18] bg-[#FFF8EA] px-2.5 py-0.5 text-[11px] font-extrabold text-[#1E1B18]"
              >
                <span>{b.emoji}</span>
                <span>{b.label}</span>
              </span>
            ))}
          </div>
        </div>

        {/* 2x2 Category Cards Grid (All always checked [✓], 1-3 stars based on answers) */}
        <div className="mt-3.5 grid grid-cols-2 gap-2.5">
          {ROUND_CARDS.map(({ id, label, Icon }, cardIdx) => {
            const stars = starCounts[cardIdx];
            return (
              <div
                key={id}
                className="rounded-2xl border-2 border-[#1E1B18] bg-[#FFF8EA] px-3 py-2.5"
              >
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Icon className="h-4 w-4 shrink-0 text-[#1E1B18]" aria-hidden="true" />
                    <span className="font-extrabold text-xs sm:text-sm text-[#1E1B18] truncate">{label}</span>
                  </div>
                  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#BFE6C4] text-[#186A3B]">
                    <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />
                  </span>
                </div>

                <div className="mt-2 flex items-center justify-center gap-1" aria-label={`${label}: ${stars} out of 3 stars`}>
                  {[1, 2, 3].map((idx) => (
                    <Star
                      key={idx}
                      className={`h-5 w-5 ${
                        idx <= stars ? 'fill-[#F5A623] text-[#F5A623]' : 'fill-[#DDD2BF] text-[#DDD2BF]'
                      }`}
                      aria-hidden="true"
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* SUPERPOWER Card (Solid border, red lightning icon) */}
        <div className="mt-3 flex items-center gap-3 rounded-2xl border-2 border-[#1E1B18] bg-[#FFF8EA] px-3.5 py-2.5">
          <Zap className="h-7 w-7 shrink-0 fill-[#DF2935] text-[#DF2935]" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-[11px] font-black uppercase tracking-wider text-[#1E1B18]">SUPERPOWER:</p>
            <p className="text-xs sm:text-sm font-semibold text-[#1E1B18]/90 leading-snug">
              {archetypeProfile.superpower}
            </p>
          </div>
        </div>

        {/* HIGHLIGHTED VIBE CHECK RESULT BANNER */}
        <div className="mt-3 rounded-2xl border-2 border-[#1E1B18] bg-[#1E1B18] p-3 text-[#FFF8EA]">
          <div className="flex items-center justify-center">
            <span className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#8CE09A]/70 bg-gradient-to-r from-[#1E8E4E] via-[#22C55E] to-[#1E8E4E] px-3 py-1.5 text-xs sm:text-sm font-black tracking-wider text-white shadow-[0_0_20px_rgba(34,197,94,0.4)]">
              <Check className="h-4 w-4 stroke-[3] shrink-0" aria-hidden="true" />
              <span>YOU PASSED THE VIBE CHECK</span>
            </span>
          </div>

          <div className="mt-2.5 grid grid-cols-2 items-center gap-2 border-t border-[#FFF6E0]/15 pt-2">
            <div className="pr-2 border-r border-[#FFF6E0]/15">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#D9CFC0]">Final Vibe</p>
              <div className="mt-0.5 flex items-center gap-1" aria-label={`Final Vibe: ${finalVibeStars} out of 3 stars`}>
                {[1, 2, 3].map((idx) => (
                  <Star
                    key={idx}
                    className={`h-4 w-4 ${
                      idx <= finalVibeStars ? 'fill-[#FFD479] text-[#FFD479]' : 'fill-[#4B443E] text-[#4B443E]'
                    }`}
                    aria-hidden="true"
                  />
                ))}
              </div>
            </div>
            <div className="pl-2 text-right">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#D9CFC0]">Valuation</p>
              <p className="mt-0.5 text-sm sm:text-base font-black text-[#FFD479] leading-tight">
                {earnedLabel}
              </p>
            </div>
          </div>
        </div>

        {/* Zero-Friction Auto-Logo Waitlist & Community Form */}
        <form onSubmit={handleSubmit} className="mt-3 rounded-2xl border-2 border-[#1E1B18]/25 bg-[#FFF8EA]/85 p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs sm:text-sm font-black tracking-wide text-[#1E1B18]">
              Join Waitlist &amp; Jammie Network
            </p>
            <button
              type="button"
              onClick={() => logoFileInputRef.current?.click()}
              className="inline-flex items-center gap-1 text-[10px] font-bold text-[#1E1B18]/65 hover:text-[#1E1B18] underline cursor-pointer"
            >
              <Upload className="h-3 w-3" aria-hidden="true" />
              <span>{customLogoDataUrl ? 'Change logo' : 'Upload logo'}</span>
            </button>
            <input
              ref={logoFileInputRef}
              type="file"
              accept="image/*"
              onChange={handleCustomLogoUpload}
              className="hidden"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <label className="relative flex items-center">
              <User className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#1E1B18]/50" aria-hidden="true" />
              <input
                type="text"
                name="founderName"
                aria-label="Your Name"
                placeholder="Your Name"
                autoComplete="name"
                required
                maxLength={80}
                value={founderName}
                onChange={(event) => setFounderName(event.target.value)}
                className="w-full min-h-9 rounded-xl border border-[#1E1B18]/30 bg-white pl-8 pr-2.5 text-xs font-semibold text-[#1E1B18] placeholder:text-[#1E1B18]/45 outline-none focus:border-[#1E1B18]"
              />
            </label>

            <label className="relative flex items-center">
              <Mail className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#1E1B18]/50" aria-hidden="true" />
              <input
                type="email"
                name="email"
                aria-label="Work Email"
                placeholder="Work Email (auto-pulls logo!)"
                autoComplete="email"
                required
                maxLength={254}
                value={email}
                onChange={(event) => handleEmailChange(event.target.value)}
                className="w-full min-h-9 rounded-xl border border-[#1E1B18]/30 bg-white pl-8 pr-2.5 text-xs font-semibold text-[#1E1B18] placeholder:text-[#1E1B18]/45 outline-none focus:border-[#1E1B18]"
              />
            </label>
          </div>

          {/* Smoothly reveal Company Website input when personal email is used, or allow inline Company Name edit */}
          <div className={`grid gap-2 ${personalEmailDetected || website ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'}`}>
            <label className="relative flex items-center">
              <Building2 className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#1E1B18]/50" aria-hidden="true" />
              <input
                type="text"
                name="workspace"
                aria-label="Company Name"
                placeholder="Company Name (auto-detected)"
                autoComplete="organization"
                maxLength={120}
                value={workspace}
                onChange={(event) => {
                  setWorkspaceEdited(true);
                  setWorkspace(event.target.value);
                }}
                className="w-full min-h-9 rounded-xl border border-[#1E1B18]/30 bg-white pl-8 pr-2.5 text-xs font-semibold text-[#1E1B18] placeholder:text-[#1E1B18]/45 outline-none focus:border-[#1E1B18]"
              />
            </label>

            {(personalEmailDetected || website) && (
              <label className="relative flex items-center">
                <Globe className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#1E1B18]/50" aria-hidden="true" />
                <input
                  type="text"
                  name="website"
                  aria-label="Company Website"
                  placeholder="yourcompany.com (auto-pulls logo)"
                  autoComplete="url"
                  maxLength={200}
                  value={website}
                  onChange={(event) => handleWebsiteChange(event.target.value)}
                  className="w-full min-h-9 rounded-xl border border-[#1E1B18]/30 bg-white pl-8 pr-2.5 text-xs font-semibold text-[#1E1B18] placeholder:text-[#1E1B18]/45 outline-none focus:border-[#1E1B18]"
                />
              </label>
            )}
          </div>

          {/* Optional 1-line What We Build */}
          <input
            type="text"
            name="tagline"
            aria-label="What we build (optional)"
            placeholder="What we build in 1 line (optional)"
            maxLength={140}
            value={tagline}
            onChange={(event) => setTagline(event.target.value)}
            className="w-full min-h-8 rounded-xl border border-[#1E1B18]/25 bg-white px-3 text-xs font-semibold text-[#1E1B18] placeholder:text-[#1E1B18]/45 outline-none focus:border-[#1E1B18]"
          />

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full min-h-9 rounded-full bg-[#1E1B18] hover:bg-[#332E29] disabled:opacity-60 text-[#FFF8EA] font-extrabold text-xs inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:cursor-wait"
          >
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isSubmitting ? 'Joining...' : 'Done · Join Waitlist & Founders Club'}</span>
          </button>

          {submissionStatus && (
            <p className="text-center text-xs font-bold text-[#145A32]" role="status" aria-live="polite">
              {submissionStatus.message}
            </p>
          )}
        </form>

        {/* Jammie Elite Founders Club Button on Vibe Check Card */}
        <button
          type="button"
          onClick={onOpenFoundersClub}
          className={`mt-3 w-full min-h-10 rounded-xl border-2 border-[#1E1B18] font-black text-xs tracking-wide inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            joinedClub
              ? 'bg-[#22C55E] hover:bg-[#16A34A] text-white shadow-[0_4px_0_#1E1B18]'
              : 'bg-[#FFF8EA] hover:bg-white text-[#1E1B18]'
          }`}
        >
          <Crown className={`h-4 w-4 ${joinedClub ? 'text-[#FFD479]' : 'text-[#DF2935]'}`} aria-hidden="true" />
          <span>{joinedClub ? 'In Founders Club · View Benefits (250 Spots)' : 'Jammie Elite Founders Club (250 Spots)'}</span>
        </button>

        {/* Main Red CTA: Share Card Image + Link Together */}
        <button
          type="button"
          disabled={isSharing}
          onClick={() => handleShareCardWithLink()}
          className="mt-3 w-full min-h-11 rounded-xl border-2 border-[#1E1B18] bg-[#DF2935] hover:bg-[#C61F2A] disabled:opacity-65 text-[#FFF8EA] font-black text-xs sm:text-sm tracking-wide inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-[0_4px_0_#1E1B18]"
        >
          <ArrowUpRight className="h-4 w-4 stroke-[2.75]" aria-hidden="true" />
          <span>{isSharing ? 'PREPARING CARD...' : 'BEAT ME'}</span>
        </button>

        {/* Direct Platform Share Options */}
        <div className="mt-2.5 grid grid-cols-5 gap-1.5">
          <button
            type="button"
            onClick={() => handleShareCardWithLink('whatsapp')}
            title="Share card & link to WhatsApp"
            className="flex flex-col items-center justify-center gap-0.5 rounded-xl border border-[#1E1B18]/25 bg-[#FFF8EA] hover:bg-white py-2 text-[10px] font-extrabold text-[#1E1B18] cursor-pointer transition-colors"
          >
            <MessageCircle className="h-4 w-4 text-[#25D366]" aria-hidden="true" />
            <span>WhatsApp</span>
          </button>
          <button
            type="button"
            onClick={() => handleShareCardWithLink('instagram')}
            title="Share card & link to Instagram Story"
            className="flex flex-col items-center justify-center gap-0.5 rounded-xl border border-[#1E1B18]/25 bg-[#FFF8EA] hover:bg-white py-2 text-[10px] font-extrabold text-[#1E1B18] cursor-pointer transition-colors"
          >
            <Instagram className="h-4 w-4 text-[#E1306C]" aria-hidden="true" />
            <span>IG Story</span>
          </button>
          <button
            type="button"
            onClick={handleLinkedInShare}
            title="Share to LinkedIn"
            className="flex flex-col items-center justify-center gap-0.5 rounded-xl border border-[#1E1B18]/25 bg-[#FFF8EA] hover:bg-white py-2 text-[10px] font-extrabold text-[#1E1B18] cursor-pointer transition-colors"
          >
            <Linkedin className="h-4 w-4 text-[#0A66C2]" aria-hidden="true" />
            <span>LinkedIn</span>
          </button>
          <button
            type="button"
            onClick={handleCopyLink}
            title="Copy game link"
            className="flex flex-col items-center justify-center gap-0.5 rounded-xl border border-[#1E1B18]/25 bg-[#FFF8EA] hover:bg-white py-2 text-[10px] font-extrabold text-[#1E1B18] cursor-pointer transition-colors"
          >
            <Copy className="h-4 w-4 text-[#1E1B18]" aria-hidden="true" />
            <span>Copy Link</span>
          </button>
          <button
            type="button"
            onClick={() =>
              downloadPitchCard({
                category,
                personalization,
                characterConfig,
                history,
                scorePercent: summary.scorePercent,
                avatarPath,
                brandName,
                brandDomain,
                customLogoDataUrl,
              })
            }
            title="Download Vibe Card PNG"
            className="flex flex-col items-center justify-center gap-0.5 rounded-xl border border-[#1E1B18]/25 bg-[#FFF8EA] hover:bg-white py-2 text-[10px] font-extrabold text-[#1E1B18] cursor-pointer transition-colors"
          >
            <Download className="h-4 w-4 text-[#146EF5]" aria-hidden="true" />
            <span>Download</span>
          </button>
        </div>

        {gameShareStatus && (
          <p
            className={`mt-2 text-center text-xs font-bold ${
              gameShareStatus.kind === 'error' ? 'text-[#8B1A1A]' : 'text-[#145A32]'
            }`}
            role={gameShareStatus.kind === 'error' ? 'alert' : 'status'}
            aria-live="polite"
          >
            {gameShareStatus.message}
          </p>
        )}

        {/* Replay & Home */}
        <div className="mt-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#1E1B18]/75 hover:text-[#1E1B18] cursor-pointer"
          >
            <Home className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Title Screen</span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#1E1B18]/30 bg-[#FFF8EA] hover:bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#1E1B18] cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Play Championship Again</span>
          </button>
        </div>

        {/* Last Line: Unique 7-8 Word Quote */}
        <p className="mt-3 pt-2.5 border-t border-[#1E1B18]/15 text-center text-xs font-extrabold italic text-[#1E1B18]">
          &ldquo;{quoteText}&rdquo;
        </p>
      </div>
    </motion.div>
  );
}
