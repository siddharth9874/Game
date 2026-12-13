import { AlertTriangle, Bot, CheckCircle2, Mail, Sparkles } from 'lucide-react';
import { VisualCardKind } from '../../game/GameState';

interface VisualMiniGameCardProps {
  kind: VisualCardKind;
}

export function VisualMiniGameCard({ kind }: VisualMiniGameCardProps) {
  switch (kind) {
    case 'launch-alerts':
      return (
        <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-left">
          <div className="rounded-xl border border-[#111111]/20 bg-white px-2.5 py-2">
            <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wide text-[#109E5B]">
              <span className="h-2 w-2 rounded-full bg-[#109E5B] animate-pulse" />
              Can undo tonight
            </div>
            <p className="mt-0.5 text-xs font-bold text-[#111111]">Checkout Button Color Test</p>
          </div>
          <div className="rounded-xl border border-[#DF1F14]/40 bg-[#DF1F14]/8 px-2.5 py-2">
            <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wide text-[#DF1F14]">
              <span className="h-2 w-2 rounded-full bg-[#DF1F14] animate-pulse" />
              Still unsigned
            </div>
            <p className="mt-0.5 text-xs font-bold text-[#111111]">Co-Founder Equity Agreement</p>
          </div>
          <div className="rounded-xl border border-[#F06418]/40 bg-[#F06418]/10 px-2.5 py-2">
            <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wide text-[#F06418]">
              <span className="h-2 w-2 rounded-full bg-[#F06418] animate-pulse" />
              Trending on social
            </div>
            <p className="mt-0.5 text-xs font-bold text-[#111111]">Customer Refund Glitch</p>
          </div>
        </div>
      );

    case 'reel-compare':
      return (
        <div className="mt-2 grid grid-cols-2 gap-2 text-left">
          <div className="rounded-xl border border-[#111111]/20 bg-[#1B1924] text-[#F5F3EE] p-2.5">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#E8A812]">Reel Left · 9:16</p>
            <p className="mt-1 text-xs font-semibold leading-snug text-white/90">
              Spinning 3D brand logo, moody studio lighting, sleek bulleted ingredient spec list.
            </p>
          </div>
          <div className="rounded-xl border border-[#6B2FA0]/35 bg-[#6B2FA0]/10 text-[#111111] p-2.5">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#6B2FA0]">Reel Right · 9:16</p>
            <p className="mt-1 text-xs font-semibold leading-snug text-[#111111]/90">
              Bright bathroom lighting, creator holding a leaky competitor bottle, handwritten sticky note.
            </p>
          </div>
        </div>
      );

    case 'ai-shopping-split':
      return (
        <div className="mt-2 grid grid-cols-2 gap-2 text-left">
          <div className="rounded-xl border border-[#111111]/20 bg-white p-2.5">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#146EF5]">Your Storefront</p>
            <p className="mt-1 text-xs font-semibold text-[#111111]/85">
              Poetic copy, large lifestyle photos, zero spec tables or FAQs.
            </p>
          </div>
          <div className="rounded-xl border border-[#146EF5]/35 bg-[#146EF5]/8 p-2.5">
            <p className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-[#146EF5]">
              <Bot className="w-3 h-3" /> AI Top 3 Picks
            </p>
            <p className="mt-1 text-xs font-semibold text-[#111111]/85">
              Plainer rivals with spec tags, verified reviews &amp; roundup pills—your brand skipped.
            </p>
          </div>
        </div>
      );

    case 'logo-mistake':
      return (
        <div className="mt-2 flex items-center justify-center gap-3 rounded-xl border border-[#F06418]/35 bg-[#F06418]/8 px-3 py-2 text-left">
          <svg viewBox="0 0 64 64" className="h-11 w-11 shrink-0" aria-label="Gift box seal with subtle inverted curve">
            <rect x="6" y="6" width="52" height="52" rx="14" fill="#F06418" stroke="#111111" strokeWidth="2.5" />
            <path d="M20 38 C24 24, 40 24, 44 38" fill="none" stroke="#F5F3EE" strokeWidth="4" strokeLinecap="round" />
            <circle cx="24" cy="24" r="3" fill="#111111" />
            <circle cx="40" cy="25" r="3.5" fill="#111111" />
          </svg>
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#F06418]">
              Zoomed Gift-Box Seal
            </p>
            <p className="text-xs font-semibold text-[#111111]/85">
              Primary curve is subtly inverted and wordmark weight is slightly off-balance.
            </p>
          </div>
        </div>
      );

    case 'email-headers':
      return (
        <div className="mt-2 grid grid-cols-3 gap-1.5 text-center">
          <div className="rounded-xl border border-[#111111]/20 bg-white p-2">
            <div className="h-2 rounded-full bg-[#E8A812]" />
            <Mail className="mx-auto mt-1.5 h-4 w-4 text-[#111111]/70" />
            <p className="mt-1 text-[10px] font-bold text-[#111111]/75">Founder Note</p>
          </div>
          <div className="rounded-xl border border-[#E8A812] bg-[#E8A812]/15 p-2">
            <div className="flex gap-1">
              <div className="h-2 flex-1 rounded-full bg-[#DF1F14]" />
              <div className="h-2 flex-1 rounded-full bg-[#E8A812]" />
              <div className="h-2 flex-1 rounded-full bg-[#109E5B]" />
            </div>
            <Sparkles className="mx-auto mt-1.5 h-4 w-4 text-[#E8A812]" />
            <p className="mt-1 text-[10px] font-bold text-[#111111]">Playful Card</p>
          </div>
          <div className="rounded-xl border border-[#111111]/20 bg-white p-2">
            <div className="mx-auto h-3 w-14 rounded-full bg-[#111111] text-[8px] font-bold text-white leading-3">
              TRACK
            </div>
            <CheckCircle2 className="mx-auto mt-1.5 h-4 w-4 text-[#109E5B]" />
            <p className="mt-1 text-[10px] font-bold text-[#111111]/75">Action CTA</p>
          </div>
        </div>
      );

    case 'onboarding-pipeline':
      return (
        <div className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-[#111111]/20 bg-white px-3 py-2 text-left">
          <div className="text-[11px] font-bold text-[#111111]">
            <span className="inline-block rounded bg-[#146EF5]/15 px-1.5 py-0.5 text-[#146EF5]">Buyers Queue</span>
          </div>
          <div className="flex items-center gap-1 text-[11px] font-extrabold text-[#DF1F14]">
            <AlertTriangle className="h-3.5 w-3.5 animate-pulse" />
            <span>Email Engine Break</span>
          </div>
          <div className="text-[11px] font-bold text-[#109E5B]">
            <span className="inline-block rounded bg-[#109E5B]/15 px-1.5 py-0.5">3 Recovery Paths</span>
          </div>
        </div>
      );

    case 'tiny-logos':
      return (
        <div className="mt-2 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl border border-[#111111]/20 bg-white p-2">
            <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-[#111111]">
              <div className="h-5 w-5 rounded-full border-[5px] border-[#E8A812] opacity-80" />
            </div>
            <p className="mt-1 text-[10px] font-bold text-[#111111]/75">Mark A (Blurry)</p>
          </div>
          <div className="rounded-xl border border-[#109E5B] bg-[#109E5B]/10 p-2">
            <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-[#111111]">
              <div className="h-4 w-4 rotate-45 rounded-sm border-2 border-[#F5F3EE]" />
            </div>
            <p className="mt-1 text-[10px] font-extrabold text-[#109E5B]">Mark B (Crisp)</p>
          </div>
          <div className="rounded-xl border border-[#111111]/20 bg-white p-2">
            <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-[#111111]">
              <div className="h-3 w-5 translate-x-1 rounded-full bg-[#DF1F14]" />
            </div>
            <p className="mt-1 text-[10px] font-bold text-[#111111]/75">Mark C (Skewed)</p>
          </div>
        </div>
      );
  }
}
