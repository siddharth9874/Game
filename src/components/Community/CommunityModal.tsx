import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowUpRight,
  Building2,
  Check,
  ExternalLink,
  Flame,
  Plus,
  Search,
  Sparkles,
  Star,
  Users,
  X,
} from 'lucide-react';
import {
  COMPANY_SECTORS,
  COMPANY_TYPES,
  CommunityCompanyRecord,
  fetchCommunityCompanies,
  getLogoCandidates,
  getVibedCompanyIds,
  sendCompanyVibe,
} from '../../services/communityStore';

interface CommunityModalProps {
  open: boolean;
  onClose: () => void;
  onJoinWaitlist?: () => void;
}

type SortOption = 'score' | 'newest' | 'vibes';

const ROUND_LABELS = ['Tech', 'Market', 'Investment', 'Current Affairs'] as const;

function CompanyLogo({
  company,
  sizeClass = 'h-12 w-12',
}: {
  company: CommunityCompanyRecord;
  sizeClass?: string;
}) {
  const [fallbackIdx, setFallbackIdx] = useState(0);
  const candidates = useMemo(() => {
    const list: string[] = [];
    if (company.logoUrl) list.push(company.logoUrl);
    for (const c of getLogoCandidates(company.domain)) {
      if (!list.includes(c)) list.push(c);
    }
    return list;
  }, [company.logoUrl, company.domain]);

  const activeSrc = candidates[fallbackIdx];

  if (!activeSrc) {
    return (
      <div
        className={`${sizeClass} shrink-0 rounded-2xl border-2 border-[#111111] bg-[#111111] text-[#FFD479] font-black text-lg flex items-center justify-center`}
      >
        {company.companyName.charAt(0).toUpperCase()}
      </div>
    );
  }

  return (
    <img
      src={activeSrc}
      alt={`${company.companyName} logo`}
      onError={() => setFallbackIdx((idx) => idx + 1)}
      className={`${sizeClass} shrink-0 rounded-2xl border-2 border-[#111111] bg-white object-contain p-1.5`}
    />
  );
}

export function CommunityModal({ open, onClose, onJoinWaitlist }: CommunityModalProps) {
  const [companies, setCompanies] = useState<CommunityCompanyRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sectorFilter, setSectorFilter] = useState<string>('ALL');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<SortOption>('score');
  const [vibedIds, setVibedIds] = useState<Set<string>>(() => getVibedCompanyIds());
  const [selectedCompany, setSelectedCompany] = useState<CommunityCompanyRecord | null>(null);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setLoading(true);
    fetchCommunityCompanies().then((list) => {
      if (!active) return;
      setCompanies(list);
      setVibedIds(getVibedCompanyIds());
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [open]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = companies.filter((c) => {
      if (sectorFilter !== 'ALL' && c.sector !== sectorFilter) return false;
      if (typeFilter !== 'ALL' && c.companyType !== typeFilter) return false;
      if (!q) return true;
      const inMembers = c.members.some((m) => m.name.toLowerCase().includes(q));
      return (
        c.companyName.toLowerCase().includes(q) ||
        (c.domain ?? '').toLowerCase().includes(q) ||
        c.sector.toLowerCase().includes(q) ||
        c.tagline.toLowerCase().includes(q) ||
        inMembers
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'vibes') return b.vibesCount - a.vibesCount;
      if (sortBy === 'newest') return b.createdAt.localeCompare(a.createdAt) * -1;
      return b.vibeScore - a.vibeScore;
    });
  }, [companies, search, sectorFilter, typeFilter, sortBy]);

  async function handleSendVibe(companyId: string) {
    if (vibedIds.has(companyId)) return;
    const updated = await sendCompanyVibe(companyId);
    setCompanies(updated);
    setVibedIds(getVibedCompanyIds());
    if (selectedCompany?.id === companyId) {
      const nextSelected = updated.find((c) => c.id === companyId) ?? null;
      setSelectedCompany(nextSelected);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-40 flex items-start sm:items-center justify-center p-2.5 sm:p-5 overflow-y-auto overscroll-contain bg-[#111111]/88 pointer-events-auto"
        >
          <motion.div
            initial={{ y: 18, scale: 0.97 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 12, scale: 0.97 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative my-auto w-full max-w-[920px] rounded-[2rem] bg-[#F5F3EE] text-[#111111] border-[3px] border-[#111111] p-4 sm:p-6 shadow-[8px_8px_0_#111111]"
          >
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b-2 border-[#111111]/12">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#DF1F14] px-3 py-1 text-[11px] font-black uppercase tracking-wider text-white">
                  <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Jammie Company Network</span>
                </div>
                <h2 className="mt-2 font-display text-2xl sm:text-3xl font-black tracking-tight text-[#111111]">
                  Founders &amp; Teams Passing the Vibe Check
                </h2>
              </div>

              <div className="flex items-center gap-2">
                {onJoinWaitlist && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onJoinWaitlist();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#111111] bg-[#DF1F14] hover:bg-[#C1180E] px-3.5 py-2 text-xs font-black text-white shadow-[0_3px_0_#111111] cursor-pointer transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />
                    <span>Join Waitlist &amp; Add Company</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Jammie Community"
                  className="h-10 w-10 rounded-full border-2 border-[#111111] bg-white hover:bg-[#111111] hover:text-white inline-flex items-center justify-center cursor-pointer transition-colors"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Search, Filter & Sort Controls */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <label className="relative sm:col-span-5 flex items-center">
                <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[#111111]/45" aria-hidden="true" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search company, domain, sector, or founder..."
                  className="w-full min-h-10 rounded-xl border-2 border-[#111111]/20 bg-white pl-9 pr-3 text-xs sm:text-sm font-semibold text-[#111111] placeholder:text-[#111111]/45 outline-none focus:border-[#111111]"
                />
              </label>

              <select
                aria-label="Filter by Sector"
                value={sectorFilter}
                onChange={(e) => setSectorFilter(e.target.value)}
                className="sm:col-span-3 min-h-10 rounded-xl border-2 border-[#111111]/20 bg-white px-3 text-xs font-bold text-[#111111] outline-none focus:border-[#111111]"
              >
                <option value="ALL">All Sectors</option>
                {COMPANY_SECTORS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by Company Type"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="sm:col-span-2 min-h-10 rounded-xl border-2 border-[#111111]/20 bg-white px-3 text-xs font-bold text-[#111111] outline-none focus:border-[#111111]"
              >
                <option value="ALL">All Stages</option>
                {COMPANY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>

              <select
                aria-label="Sort companies"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="sm:col-span-2 min-h-10 rounded-xl border-2 border-[#111111]/20 bg-white px-3 text-xs font-bold text-[#111111] outline-none focus:border-[#111111]"
              >
                <option value="score">Top Vibe Score</option>
                <option value="vibes">Most Vibes</option>
                <option value="newest">Newest Joined</option>
              </select>
            </div>

            {/* Company Directory Grid */}
            <div className="mt-4 max-h-[56vh] overflow-y-auto overscroll-contain pr-1">
              {loading ? (
                <p className="py-12 text-center text-sm font-bold text-[#111111]/60">
                  Loading Jammie Company Network...
                </p>
              ) : filtered.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-sm font-bold text-[#111111]/70">No companies match your search yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {filtered.map((company) => {
                    const hasVibed = vibedIds.has(company.id);
                    return (
                      <div
                        key={company.id}
                        onClick={() => setSelectedCompany(company)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedCompany(company);
                          }
                        }}
                        className="group rounded-2xl border-2 border-[#111111] bg-white p-3.5 shadow-[0_4px_0_#111111] hover:-translate-y-0.5 transition-transform cursor-pointer text-left"
                      >
                        <div className="flex items-start gap-3">
                          <CompanyLogo company={company} />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="font-display text-base font-black text-[#111111] truncate">
                                {company.companyName}
                              </h3>
                              <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-[#FFD479] border border-[#111111] px-2 py-0.5 text-[11px] font-black text-[#111111]">
                                <Sparkles className="h-3 w-3" aria-hidden="true" />
                                {company.vibeScore}%
                              </span>
                            </div>

                            <div className="mt-1 flex flex-wrap items-center gap-1.5">
                              <span className="rounded-full bg-[#111111]/8 px-2 py-0.5 text-[10px] font-extrabold text-[#111111]">
                                {company.sector}
                              </span>
                              <span className="rounded-full bg-[#DF1F14]/10 px-2 py-0.5 text-[10px] font-extrabold text-[#DF1F14]">
                                {company.companyType}
                              </span>
                              <span className="inline-flex items-center gap-0.5 text-[10px] font-black text-[#B86A00]">
                                <Star className="h-3 w-3 fill-[#F5A623] text-[#F5A623]" aria-hidden="true" />
                                {company.totalStars}/12 ★
                              </span>
                            </div>

                            {company.tagline && (
                              <p className="mt-1.5 text-xs font-medium text-[#111111]/75 line-clamp-2">
                                {company.tagline}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="mt-3 pt-2.5 border-t border-[#111111]/10 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1 text-[11px] font-bold text-[#111111]/70 truncate">
                            {company.websiteUrl ? (
                              <a
                                href={company.websiteUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center gap-1 hover:text-[#DF1F14] underline decoration-[#111111]/25"
                              >
                                <span>{company.domain || company.websiteUrl}</span>
                                <ExternalLink className="h-3 w-3" aria-hidden="true" />
                              </a>
                            ) : (
                              <span className="inline-flex items-center gap-1">
                                <Users className="h-3 w-3" aria-hidden="true" />
                                {company.members.length} member{company.members.length === 1 ? '' : 's'}
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSendVibe(company.id);
                            }}
                            disabled={hasVibed}
                            className={`inline-flex items-center gap-1 rounded-full border-2 border-[#111111] px-2.5 py-1 text-[11px] font-black transition-colors cursor-pointer ${
                              hasVibed
                                ? 'bg-[#BFE6C4] text-[#186A3B] cursor-default'
                                : 'bg-[#FFF8EA] hover:bg-[#FFD479] text-[#111111]'
                            }`}
                          >
                            {hasVibed ? (
                              <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />
                            ) : (
                              <Flame className="h-3 w-3 text-[#DF1F14]" aria-hidden="true" />
                            )}
                            <span>{hasVibed ? 'Vibed' : 'Send Vibe'} · {company.vibesCount}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Company Profile Detail Modal */}
            <AnimatePresence>
              {selectedCompany && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111111]/75"
                  onClick={() => setSelectedCompany(null)}
                >
                  <motion.div
                    initial={{ scale: 0.94, y: 10 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.94, y: 10 }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-w-[520px] rounded-[1.75rem] border-[3px] border-[#111111] bg-[#F5F3EE] p-5 shadow-[8px_8px_0_#111111]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <CompanyLogo company={selectedCompany} sizeClass="h-14 w-14" />
                        <div className="min-w-0">
                          <h3 className="font-display text-xl font-black text-[#111111] truncate">
                            {selectedCompany.companyName}
                          </h3>
                          <p className="text-xs font-bold text-[#111111]/70">
                            {selectedCompany.sector} · {selectedCompany.companyType}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedCompany(null)}
                        aria-label="Close profile"
                        className="h-8 w-8 rounded-full border-2 border-[#111111] bg-white inline-flex items-center justify-center cursor-pointer"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    {selectedCompany.tagline && (
                      <p className="mt-3 text-xs sm:text-sm font-semibold text-[#111111]/85">
                        {selectedCompany.tagline}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {selectedCompany.chosenBadges.map((b) => (
                        <span
                          key={b}
                          className="rounded-full border border-[#111111]/25 bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#111111]"
                        >
                          {b}
                        </span>
                      ))}
                    </div>

                    {/* 4-Round Vibe Check Ratings */}
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      {ROUND_LABELS.map((label, idx) => {
                        const stars = selectedCompany.roundStars[idx] ?? 2;
                        return (
                          <div
                            key={label}
                            className="rounded-xl border-2 border-[#111111] bg-white px-3 py-2 flex items-center justify-between"
                          >
                            <span className="text-xs font-extrabold text-[#111111]">{label}</span>
                            <div className="flex items-center gap-0.5">
                              {[1, 2, 3].map((s) => (
                                <Star
                                  key={s}
                                  className={`h-3.5 w-3.5 ${
                                    s <= stars ? 'fill-[#F5A623] text-[#F5A623]' : 'fill-[#DDD2BF] text-[#DDD2BF]'
                                  }`}
                                  aria-hidden="true"
                                />
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Team Members */}
                    <div className="mt-4">
                      <p className="text-[11px] font-black uppercase tracking-wider text-[#111111]/70 mb-1.5">
                        Team Players ({selectedCompany.members.length})
                      </p>
                      <div className="space-y-1.5 max-h-32 overflow-y-auto">
                        {selectedCompany.members.map((m, idx) => (
                          <div
                            key={`${m.name}-${idx}`}
                            className="flex items-center justify-between rounded-xl border border-[#111111]/15 bg-white px-3 py-1.5 text-xs"
                          >
                            <div>
                              <span className="font-extrabold text-[#111111]">{m.name}</span>{' '}
                              <span className="text-[#111111]/60 font-semibold">· {m.archetype}</span>
                            </div>
                            <span className="font-black text-[#DF1F14]">{m.vibeScore}%</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2">
                      {selectedCompany.websiteUrl ? (
                        <a
                          href={selectedCompany.websiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-extrabold text-[#111111] hover:text-[#DF1F14] underline"
                        >
                          <span>Visit {selectedCompany.domain || 'Website'}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      ) : (
                        <span />
                      )}

                      <button
                        type="button"
                        onClick={() => handleSendVibe(selectedCompany.id)}
                        disabled={vibedIds.has(selectedCompany.id)}
                        className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#111111] bg-[#FFD479] hover:bg-[#F5BD58] disabled:opacity-75 px-4 py-1.5 text-xs font-black text-[#111111] cursor-pointer"
                      >
                        <Flame className="h-3.5 w-3.5 text-[#DF1F14]" aria-hidden="true" />
                        <span>
                          {vibedIds.has(selectedCompany.id) ? 'Vibed!' : 'Send Vibe'} ({selectedCompany.vibesCount})
                        </span>
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
