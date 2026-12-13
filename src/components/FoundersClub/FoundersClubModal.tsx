import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Award,
  Building2,
  Calendar,
  Check,
  Copy,
  Crown,
  Globe,
  Linkedin,
  Lock,
  Mail,
  Megaphone,
  MessageCircle,
  Presentation,
  Share2,
  Sparkles,
  Upload,
  User,
  Users,
  X,
} from 'lucide-react';
import {
  CommunityCompanyRecord,
  extractDomainFromEmail,
  fetchCommunityCompanies,
  getLogoCandidates,
  inferCompanyNameFromDomain,
  isPersonalEmail,
  registerCompanyVibe,
} from '../../services/communityStore';

interface FoundersClubModalProps {
  open: boolean;
  onClose: () => void;
  onClubJoined?: () => void;
}

const TOTAL_FOUNDING_SPOTS = 250;

const EXCLUSIVE_BENEFITS = [
  {
    number: '01',
    title: 'Exclusive Founders Networking Club',
    summary:
      'A private company-to-company network to connect with ambitious founders, exchange ideas, and spark real partnerships.',
    Icon: Crown,
  },
  {
    number: '02',
    title: 'Exclusive Online Community',
    summary:
      'Verified founder & company profiles, official logos, industry-based discovery, discussions, and collaboration threads.',
    Icon: Users,
  },
  {
    number: '03',
    title: 'Exclusive Offline Founders Meetups',
    summary:
      'Curated in-person founder gatherings to trade growth strategies, meet the Jammie team, and build lasting relationships.',
    Icon: Calendar,
  },
  {
    number: '04',
    title: 'Free Ad & Growth Seminars',
    summary:
      'Practical interactive workshops on creating ads, building brand awareness, and scaling with lean startup budgets.',
    Icon: Presentation,
  },
  {
    number: '05',
    title: 'Five Free Advertisements After Launch',
    summary:
      'Experience Jammie firsthand with 5 complimentary ad deliverables post-launch (1 ad = 1 single-channel creative + copy package; standard platform ad-spend excluded).',
    Icon: Megaphone,
  },
] as const;

const JOIN_STEPS = [
  'Visit Jammie & explore the club',
  'Join the official waitlist',
  'Register your company details',
  'Auto-fetch or upload company logo',
  'Optionally share "I\'m joining Jammie"',
  'Reviewed for 1 of 250 founding spots',
] as const;

function ClubCompanyLogo({ company }: { company: CommunityCompanyRecord }) {
  const [step, setStep] = useState(0);
  const candidates = useMemo(() => {
    const list: string[] = [];
    if (company.logoUrl) list.push(company.logoUrl);
    for (const c of getLogoCandidates(company.domain)) {
      if (!list.includes(c)) list.push(c);
    }
    return list;
  }, [company.logoUrl, company.domain]);

  const src = candidates[step];
  if (!src) {
    return (
      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#111111] text-sm font-black text-[#FFD479]">
        {company.companyName.charAt(0).toUpperCase()}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={`${company.companyName} logo`}
      onError={() => setStep((s) => s + 1)}
      className="h-9 w-9 shrink-0 rounded-xl bg-white object-contain p-1 border border-[#111111]/20"
    />
  );
}

export function FoundersClubModal({ open, onClose, onClubJoined }: FoundersClubModalProps) {
  const [companies, setCompanies] = useState<CommunityCompanyRecord[]>([]);
  const [founderName, setFounderName] = useState('');
  const [email, setEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [companyEdited, setCompanyEdited] = useState(false);
  const [website, setWebsite] = useState('');
  const [customLogoDataUrl, setCustomLogoDataUrl] = useState<string | null>(null);
  const [logoStep, setLogoStep] = useState<{ domain: string; step: number }>({ domain: '', step: 0 });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registeredCompany, setRegisteredCompany] = useState<CommunityCompanyRecord | null>(null);
  const [copyStatus, setCopyStatus] = useState<string | null>(null);

  const formRef = useRef<HTMLFormElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    let active = true;
    fetchCommunityCompanies().then((list) => {
      if (active) setCompanies(list);
    });
    return () => {
      active = false;
    };
  }, [open]);

  const claimedSpots = Math.min(TOTAL_FOUNDING_SPOTS, companies.length);
  const remainingSpots = Math.max(0, TOTAL_FOUNDING_SPOTS - claimedSpots);
  const spotsClosed = remainingSpots === 0;
  const fillPercent = Math.round((claimedSpots / TOTAL_FOUNDING_SPOTS) * 100);

  const directDomain =
    extractDomainFromEmail(email) ||
    (() => {
      const raw = website.trim();
      if (!raw) return null;
      try {
        const withProto = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
        const host = new URL(withProto).hostname.replace(/^www\./i, '').toLowerCase();
        return host.includes('.') ? host : null;
      } catch {
        return null;
      }
    })();

  const logoCandidates = getLogoCandidates(directDomain);
  const currentStep = directDomain && logoStep.domain === directDomain ? logoStep.step : 0;
  const domainLogoSrc = directDomain && currentStep < logoCandidates.length ? logoCandidates[currentStep] : '';
  const activeLogoSrc = customLogoDataUrl || domainLogoSrc;
  const personalEmailDetected = isPersonalEmail(email);

  const displayCompany = companyName.trim() || (directDomain ? inferCompanyNameFromDomain(directDomain) : '');
  const siteUrl = typeof window !== 'undefined' ? window.location.origin : 'https://kinetic-12-3d-sports-quiz.vercel.app';
  const refSlug = (displayCompany || 'founder').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const referralLink = `${siteUrl}/?ref=${encodeURIComponent(refSlug)}`;
  const socialCaption = `I'm joining Jammie. Join me! 🚀\n\n${displayCompany || 'Our team'} just applied for the Jammie Elite Founders Club (only 250 free founding spots — 5 free ads post-launch, founder meetups & growth seminars).\n\nClaim your spot: ${referralLink}`;

  function handleEmailChange(val: string) {
    setEmail(val);
    if (!companyEdited) {
      const d = extractDomainFromEmail(val);
      if (d) setCompanyName(inferCompanyNameFromDomain(d));
    }
  }

  function handleWebsiteChange(val: string) {
    setWebsite(val);
    if (!companyEdited) {
      try {
        const withProto = /^https?:\/\//i.test(val.trim()) ? val.trim() : `https://${val.trim()}`;
        const host = new URL(withProto).hostname.replace(/^www\./i, '').toLowerCase();
        if (host.includes('.')) setCompanyName(inferCompanyNameFromDomain(host));
      } catch {
        // Ignore partial input
      }
    }
  }

  function handleLogoUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setCustomLogoDataUrl(reader.result);
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (spotsClosed) return;
    setIsSubmitting(true);

    const finalCompany = displayCompany || founderName.trim() || 'Founding Member';
    const domainUrl = directDomain ? `https://${directDomain}` : '';

    try {
      const [, saved] = await Promise.all([
        fetch('/api/share', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            workspace: finalCompany,
            email,
            website: website.trim() || domainUrl || undefined,
          }),
        }).catch(() => null),
        registerCompanyVibe({
          founderName: founderName.trim() || 'Founder',
          role: 'FOUNDER',
          companyName: finalCompany,
          domain: directDomain,
          websiteUrl: domainUrl,
          logoUrl: activeLogoSrc,
          sector: 'SaaS',
          companyType: 'Startup',
          tagline: 'Jammie Elite Founders Club Applicant',
          archetype: 'Founding Member Applicant',
          vibeScore: 90,
          roundStars: [3, 3, 3, 3],
          chosenBadges: ['👑 Founders Club'],
        }),
      ]);

      setRegisteredCompany(saved);
      onClubJoined?.();
      const updatedList = await fetchCommunityCompanies();
      setCompanies(updatedList);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleCopyCaption() {
    if (!navigator.clipboard?.writeText) return;
    await navigator.clipboard.writeText(socialCaption).catch(() => {});
    setCopyStatus('Announcement caption & referral link copied!');
    window.setTimeout(() => setCopyStatus(null), 2500);
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-40 flex items-start justify-center p-2.5 sm:p-5 overflow-y-auto overscroll-contain bg-[#111111]/92 pointer-events-auto"
        >
          <motion.div
            initial={{ y: 20, scale: 0.98 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 14, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative my-4 w-full max-w-[960px] rounded-[2rem] bg-[#F5F3EE] text-[#111111] border-[3px] border-[#111111] shadow-[10px_10px_0_#111111] overflow-hidden"
          >
            {/* 1. Dark Exclusive Hero Section */}
            <div className="bg-[#111111] text-[#F5F3EE] p-5 sm:p-8 border-b-[3px] border-[#111111]">
              <div className="flex items-start justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD479]/50 bg-[#FFD479]/15 px-3.5 py-1 text-[11px] font-black uppercase tracking-widest text-[#FFD479]">
                  <Crown className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Jammie Elite Founders Club</span>
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Founders Club"
                  className="h-9 w-9 shrink-0 rounded-full border-2 border-[#F5F3EE]/30 bg-[#1E1B18] hover:bg-[#DF1F14] hover:border-[#DF1F14] text-white inline-flex items-center justify-center cursor-pointer transition-colors"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <h1 className="mt-4 font-display text-3xl sm:text-5xl font-black tracking-tight leading-[1.03] text-white">
                Build Your Business. Find Your People. Grow Together.
              </h1>
              <p className="mt-3 max-w-2xl text-sm sm:text-base font-medium text-[#D9CFC0] leading-relaxed">
                Join 250 founding members building an exclusive community of ambitious founders, entrepreneurs, and
                growing businesses. Connect, learn, collaborate, and unlock exclusive benefits before Jammie officially
                launches.
              </p>

              {/* Live 250 Founding Spots Counter */}
              <div className="mt-5 rounded-2xl border-2 border-[#FFD479]/40 bg-[#1E1B18] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-black uppercase tracking-wider text-[#FFD479]">
                      Limited Early-Adopter Access
                    </p>
                    <p className="mt-0.5 text-lg sm:text-xl font-black text-white">
                      {spotsClosed
                        ? 'All 250 Free Founding Spots Filled'
                        : `${remainingSpots} of ${TOTAL_FOUNDING_SPOTS} Free Founding Spots Remaining`}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#DF1F14] px-3 py-1 text-xs font-black text-white">
                    {claimedSpots} / {TOTAL_FOUNDING_SPOTS} Registered
                  </span>
                </div>
                <div className="mt-2.5 h-2.5 w-full rounded-full bg-white/15 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#FFD479] to-[#DF1F14]"
                    style={{ width: `${Math.max(4, fillPercent)}%` }}
                  />
                </div>
                <p className="mt-2 text-[11px] font-medium text-[#D9CFC0]/85">
                  Eligibility-reviewed selection: joining the waitlist enters your company for 1 of 250 complimentary
                  founding memberships (not automatic).
                </p>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                  className="inline-flex items-center gap-2 rounded-full bg-[#DF1F14] hover:bg-[#C1180E] px-5 py-2.5 text-xs sm:text-sm font-black text-white shadow-[0_4px_0_#FFF8EA] cursor-pointer transition-colors"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>Claim Your Founding Member Opportunity</span>
                </button>
              </div>
            </div>

            {/* 2. Five Exclusive Benefits */}
            <div className="p-5 sm:p-8 space-y-8">
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-[#DF1F14]">
                  Early Adopter Privileges
                </p>
                <h2 className="mt-1 font-display text-2xl sm:text-3xl font-black text-[#111111]">
                  5 Exclusive Benefits for Founding Members
                </h2>

                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {EXCLUSIVE_BENEFITS.map(({ number, title, summary, Icon }) => (
                    <div
                      key={number}
                      className={`rounded-2xl border-2 border-[#111111] bg-white p-4 shadow-[0_4px_0_#111111] ${
                        number === '05' ? 'md:col-span-2 bg-[#FFF8EA]' : ''
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#111111] bg-[#FFD479] text-[#111111]">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div>
                          <p className="text-[10px] font-black uppercase tracking-wider text-[#DF1F14]">
                            Benefit {number}
                          </p>
                          <h3 className="font-display text-base sm:text-lg font-black text-[#111111]">
                            {title}
                          </h3>
                          <p className="mt-1 text-xs sm:text-sm font-medium text-[#111111]/80 leading-relaxed">
                            {summary}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3. How to Join & Before vs. After Launch */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl border-2 border-[#111111] bg-white p-4">
                  <h3 className="font-display text-lg font-black text-[#111111]">How Founders Join</h3>
                  <ol className="mt-3 space-y-2">
                    {JOIN_STEPS.map((step, i) => (
                      <li key={step} className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-[#111111]/85">
                        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#111111] text-[11px] font-black text-[#FFD479]">
                          {i + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="rounded-2xl border-2 border-[#111111] bg-[#111111] text-[#F5F3EE] p-4 flex flex-col justify-between">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-[#FFD479]">
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>After Launch Exclusivity</span>
                    </div>
                    <h3 className="mt-1 font-display text-lg font-black text-white">
                      Milestone-Based Entry After 250 Spots
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm text-[#D9CFC0] leading-relaxed">
                      Once the first 250 free founding spots close, new applicants qualify only through verified
                      company profiles, community contributions, events, or member invitations — while founding
                      members keep their status permanently.
                    </p>
                  </div>
                  <div className="mt-3 pt-3 border-t border-white/15 flex items-center gap-2 text-xs font-bold text-[#8CE09A]">
                    <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Founding Members retain permanent Founding Status</span>
                  </div>
                </div>
              </div>

              {/* 4. Registered Founding Companies Showcase */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h3 className="font-display text-lg sm:text-xl font-black text-[#111111]">
                    Registered Companies in the Network
                  </h3>
                  <span className="text-xs font-extrabold text-[#111111]/65">
                    {companies.length} companies listed
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {companies.slice(0, 8).map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center gap-2 rounded-xl border-2 border-[#111111]/20 bg-white px-2.5 py-2"
                    >
                      <ClubCompanyLogo company={c} />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-black text-[#111111]">{c.companyName}</p>
                        <p className="truncate text-[10px] font-bold text-[#111111]/55">{c.domain || c.sector}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 5. Founding Member Application + "I'm joining Jammie. Join me!" Generator */}
              <form
                ref={formRef}
                onSubmit={handleSubmit}
                className="rounded-3xl border-[3px] border-[#111111] bg-gradient-to-br from-[#FFE08A] to-[#F5BD58] p-4 sm:p-6 shadow-[6px_6px_0_#111111] space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-xl sm:text-2xl font-black text-[#111111]">
                      Apply for Founding Membership
                    </h3>
                    <p className="text-xs font-bold text-[#111111]/75">
                      Register your company &amp; logo to become eligible for 1 of 250 free spots.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1 rounded-full border-2 border-[#111111] bg-[#FFF8EA] px-3 py-1 text-[11px] font-black text-[#111111] cursor-pointer"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{customLogoDataUrl ? 'Change Logo' : 'Upload Logo'}</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </div>

                {spotsClosed ? (
                  <p className="rounded-2xl bg-[#111111] p-4 text-center text-sm font-black text-[#FFD479]">
                    All 250 complimentary founding spots have been filled. Milestone-based applications open at launch!
                  </p>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <label className="relative flex items-center">
                        <User className="pointer-events-none absolute left-3 h-4 w-4 text-[#111111]/50" aria-hidden="true" />
                        <input
                          type="text"
                          required
                          placeholder="Your Name"
                          value={founderName}
                          onChange={(e) => setFounderName(e.target.value)}
                          className="w-full min-h-10 rounded-xl border-2 border-[#111111] bg-white pl-9 pr-3 text-xs font-bold text-[#111111] outline-none"
                        />
                      </label>

                      <label className="relative flex items-center">
                        <Mail className="pointer-events-none absolute left-3 h-4 w-4 text-[#111111]/50" aria-hidden="true" />
                        <input
                          type="email"
                          required
                          placeholder="Work Email"
                          value={email}
                          onChange={(e) => handleEmailChange(e.target.value)}
                          className="w-full min-h-10 rounded-xl border-2 border-[#111111] bg-white pl-9 pr-3 text-xs font-bold text-[#111111] outline-none"
                        />
                      </label>

                      <label className="relative flex items-center">
                        <Building2 className="pointer-events-none absolute left-3 h-4 w-4 text-[#111111]/50" aria-hidden="true" />
                        <input
                          type="text"
                          required
                          placeholder="Company Name"
                          value={companyName}
                          onChange={(e) => {
                            setCompanyEdited(true);
                            setCompanyName(e.target.value);
                          }}
                          className="w-full min-h-10 rounded-xl border-2 border-[#111111] bg-white pl-9 pr-3 text-xs font-bold text-[#111111] outline-none"
                        />
                      </label>
                    </div>

                    {(personalEmailDetected || website) && (
                      <label className="relative flex items-center">
                        <Globe className="pointer-events-none absolute left-3 h-4 w-4 text-[#111111]/50" aria-hidden="true" />
                        <input
                          type="text"
                          placeholder="Company Website (e.g. yourcompany.com)"
                          value={website}
                          onChange={(e) => handleWebsiteChange(e.target.value)}
                          className="w-full min-h-10 rounded-xl border-2 border-[#111111] bg-white pl-9 pr-3 text-xs font-bold text-[#111111] outline-none"
                        />
                      </label>
                    )}

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full min-h-11 rounded-full bg-[#111111] hover:bg-[#27272A] text-[#FFF8EA] font-black text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                    >
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>{isSubmitting ? 'Submitting Application...' : 'Claim Your Founding Member Opportunity'}</span>
                    </button>
                  </>
                )}

                {/* "I'm joining Jammie. Join me!" Social Announcement Template */}
                {registeredCompany && (
                  <div className="mt-3 rounded-2xl border-2 border-[#111111] bg-[#FFF8EA] p-4 space-y-3">
                    <div className="flex items-center gap-3">
                      <ClubCompanyLogo company={registeredCompany} />
                      <div>
                        <p className="text-xs font-black uppercase tracking-wider text-[#186A3B]">
                          Waitlist &amp; Club Application Submitted!
                        </p>
                        <p className="text-sm font-black text-[#111111]">
                          &ldquo;I&apos;m joining Jammie. Join me!&rdquo; — {registeredCompany.companyName}
                        </p>
                      </div>
                    </div>

                    <p className="text-[11px] font-semibold text-[#111111]/75">
                      Optional: share your founding-member announcement to boost visibility during eligibility review and invite fellow founders.
                    </p>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          window.open(
                            `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(referralLink)}`,
                            '_blank',
                            'noopener,noreferrer',
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#111111] bg-white hover:bg-[#EEF4FD] px-3 py-1.5 text-xs font-black text-[#111111] cursor-pointer"
                      >
                        <Linkedin className="h-3.5 w-3.5 text-[#0A66C2]" aria-hidden="true" />
                        <span>Share on LinkedIn</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          window.open(
                            `https://wa.me/?text=${encodeURIComponent(socialCaption)}`,
                            '_blank',
                            'noopener,noreferrer',
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#111111] bg-white hover:bg-[#ECF7F1] px-3 py-1.5 text-xs font-black text-[#111111] cursor-pointer"
                      >
                        <MessageCircle className="h-3.5 w-3.5 text-[#25D366]" aria-hidden="true" />
                        <span>Share on WhatsApp</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleCopyCaption}
                        className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#111111] bg-white hover:bg-[#FFD479] px-3 py-1.5 text-xs font-black text-[#111111] cursor-pointer"
                      >
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy &ldquo;I&apos;m joining Jammie&rdquo; Post</span>
                      </button>

                      {typeof navigator.share === 'function' && (
                        <button
                          type="button"
                          onClick={() =>
                            navigator.share({
                              title: "I'm joining Jammie. Join me!",
                              text: socialCaption,
                              url: referralLink,
                            }).catch(() => {})
                          }
                          className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#111111] bg-white px-3 py-1.5 text-xs font-black text-[#111111] cursor-pointer"
                        >
                          <Share2 className="h-3.5 w-3.5 text-[#DF1F14]" aria-hidden="true" />
                          <span>Share</span>
                        </button>
                      )}
                    </div>

                    {copyStatus && <p className="text-xs font-bold text-[#186A3B]">{copyStatus}</p>}
                  </div>
                )}
              </form>

              {/* Core Long-Term Vision Footer */}
              <p className="text-center text-xs sm:text-sm font-black italic text-[#111111]/80 pb-2">
                &ldquo;Don&apos;t just wait for Jammie to launch. Become part of the community that builds it.&rdquo;
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
