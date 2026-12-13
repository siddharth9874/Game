import { QuestionDifficulty, QuizQuestionTemplate } from '../../game/GameState';
import { createQuestion } from './questionFactory';

interface MarketingLogicalSeed {
  id: string;
  difficulty: QuestionDifficulty;
  question: string;
  best: string;
  mid: string;
  avg: string;
  explanation: string;
  bestSlot: 0 | 1 | 2;
}

function buildMarketingLogicalQuestion(seed: MarketingLogicalSeed): QuizQuestionTemplate {
  const bestOpt = {
    label: seed.best,
    quality: 'best' as const,
    feedback: `Spot on! ${seed.explanation}`,
  };
  const midOpt = {
    label: seed.mid,
    quality: 'mid' as const,
    feedback: `Close! ${seed.explanation}`,
  };
  const avgOpt = {
    label: seed.avg,
    quality: 'avg' as const,
    feedback: `Not quite — ${seed.explanation}`,
  };

  const options: [typeof bestOpt | typeof midOpt | typeof avgOpt, typeof bestOpt | typeof midOpt | typeof avgOpt, typeof bestOpt | typeof midOpt | typeof avgOpt] =
    seed.bestSlot === 0
      ? [bestOpt, midOpt, avgOpt]
      : seed.bestSlot === 1
        ? [midOpt, bestOpt, avgOpt]
        : [avgOpt, midOpt, bestOpt];

  return createQuestion(seed.id, 'marketing', seed.difficulty, seed.question, options, seed.explanation);
}

const EASY_MARKETING_LOGICAL_SEEDS: MarketingLogicalSeed[] = [
  // ======================== EASY (6) ========================
  {
    id: 'easy-mkt-01-clicks-vs-sales',
    difficulty: 'easy',
    question: 'Ad A gets 100 clicks and 2 sales. Ad B gets 50 clicks and 10 sales. Which ad is better?',
    best: 'Ad B (10 sales vs 2)',
    mid: 'Both are equal',
    avg: 'Ad A (more clicks)',
    explanation: 'Sales matter more than clicks — Ad B brought 5x more buyers.',
    bestSlot: 0,
  },
  {
    id: 'easy-mkt-02-subject-line',
    difficulty: 'easy',
    question: 'You send an email to 10 people and 1 person opens it. Should you pick the winning subject line now?',
    best: 'No — test on more people first',
    mid: 'Yes — 1 open is enough',
    avg: 'Delete the email list',
    explanation: 'A tiny test of 10 people is too small to know what truly works.',
    bestSlot: 1,
  },
  {
    id: 'easy-mkt-03-wrong-link',
    difficulty: 'easy',
    question: 'Thousands click your ad, but zero people buy. What is the first thing to check?',
    best: 'Does the landing page link work?',
    mid: 'Change the logo font',
    avg: 'Spend twice as much on ads',
    explanation: 'If clicks are high and sales are zero, the page or checkout link may be broken.',
    bestSlot: 2,
  },
  {
    id: 'easy-mkt-04-billboard',
    difficulty: 'easy',
    question: 'Drivers pass a highway billboard in 3 seconds. How should the billboard look?',
    best: '5 words max + big clear logo',
    mid: '3 paragraphs explaining features',
    avg: 'Tiny text with 10 bullet points',
    explanation: 'People driving by can only read a short, bold message in 3 seconds.',
    bestSlot: 0,
  },
  {
    id: 'easy-mkt-05-referral',
    difficulty: 'easy',
    question: 'Why does "Give a friend ₹200 off, get ₹200 off" work better than "Refer a friend for ₹0"?',
    best: 'Both friends get a clear reward',
    mid: 'People hate getting discounts',
    avg: 'It makes the button taller',
    explanation: 'A two-sided reward makes sharing feel generous instead of spammy.',
    bestSlot: 1,
  },
  {
    id: 'easy-mkt-06-timing',
    difficulty: 'easy',
    question: 'When is the best time to post lunch-delivery ads?',
    best: '11:30 AM right before lunch',
    mid: '3:00 AM midnight',
    avg: '4:00 PM after lunch',
    explanation: 'Reaching hungry customers right before they decide on lunch drives instant orders.',
    bestSlot: 2,
  },

  // ======================== MEDIUM (6) ========================
  {
    id: 'easy-mkt-med-01-cost-per-sale',
    difficulty: 'medium',
    question: 'You spend ₹1,000 on ads and make ₹3,000 in sales. Did the ad make money?',
    best: 'Yes, 3x return on ad spend',
    mid: 'No, you lost ₹2,000',
    avg: 'Break-even only',
    explanation: 'Spending ₹1,000 to bring ₹3,000 in sales is a positive 3x return.',
    bestSlot: 0,
  },
  {
    id: 'easy-mkt-med-02-free-trial',
    difficulty: 'medium',
    question: 'Users sign up for a free trial, never use it, and leave. What is the real problem?',
    best: 'First-day onboarding is confusing',
    mid: 'The trial was too cheap',
    avg: 'You need more Instagram reels',
    explanation: 'If signups don’t activate on day one, more ads just pour water into a leaky bucket.',
    bestSlot: 1,
  },
  {
    id: 'easy-mkt-med-03-social-proof',
    difficulty: 'medium',
    question: 'Which headline builds more trust on a product page?',
    best: '"Trusted by 12,000+ daily teams"',
    mid: '"We are the best app ever!"',
    avg: '"Please buy our product today"',
    explanation: 'Specific numbers and real customer proof feel much more believable than hype.',
    bestSlot: 2,
  },
  {
    id: 'easy-mkt-med-04-repeat-ad',
    difficulty: 'medium',
    question: 'People see the same ad 15 times in a week and stop clicking. What should you do?',
    best: 'Swap in a fresh ad video',
    mid: 'Show the exact same ad 30 times',
    avg: 'Turn off your website',
    explanation: 'Ad fatigue happens fast — rotating fresh creatives brings clicks back up.',
    bestSlot: 0,
  },
  {
    id: 'easy-mkt-med-05-audience',
    difficulty: 'medium',
    question: 'You sell baby strollers. Which audience wastes less ad budget?',
    best: 'New parents',
    mid: 'Everyone aged 18 to 65',
    avg: 'College gaming clubs',
    explanation: 'Targeting the exact people who need your product avoids paying for irrelevant clicks.',
    bestSlot: 1,
  },
  {
    id: 'easy-mkt-med-06-cta',
    difficulty: 'medium',
    question: 'Which button text is clearer for a free demo?',
    best: '"Book My Free 10-Min Demo"',
    mid: '"Submit Form Now"',
    avg: '"Click Here"',
    explanation: 'Telling the user exactly what happens next increases button clicks.',
    bestSlot: 2,
  },

  // ======================== DIFFICULT (6) ========================
  {
    id: 'easy-mkt-diff-01-word-of-mouth',
    difficulty: 'difficult',
    question: 'You pay ₹500 to get 1 customer, and they happily bring 1 friend for free. What is your real cost per customer?',
    best: '₹250 each (2 customers for ₹500)',
    mid: '₹500 each',
    avg: '₹1,000 each',
    explanation: '₹500 total spend ÷ 2 customers = ₹250 per customer.',
    bestSlot: 0,
  },
  {
    id: 'easy-mkt-diff-02-combo-pack',
    difficulty: 'difficult',
    question: 'Burger = ₹150, Fries = ₹80, Combo = ₹199. Why do most customers buy the Combo?',
    best: 'Saving ₹31 feels like a smart deal',
    mid: 'People cannot add ₹150 + ₹80',
    avg: 'Fries are always free',
    explanation: 'Smart bundles raise average order value while giving buyers a clear discount.',
    bestSlot: 1,
  },
  {
    id: 'easy-mkt-diff-03-unsubscribes',
    difficulty: 'difficult',
    question: 'You email customers 3 times a day and unsubscribes jump 10x. What is the logical fix?',
    best: 'Send fewer, more useful emails',
    mid: 'Hide the unsubscribe button',
    avg: 'Send 5 emails a day instead',
    explanation: 'Respecting your audience’s inbox keeps them subscribed and ready to buy.',
    bestSlot: 2,
  },
  {
    id: 'easy-mkt-diff-04-influencer',
    difficulty: 'difficult',
    question: 'Creator A has 1M random followers. Creator B has 20K loyal tech fans. Who sells more developer tools?',
    best: 'Creator B (20K exact-fit fans)',
    mid: 'Creator A (bigger number always wins)',
    avg: 'Neither can sell anything',
    explanation: 'Audience relevance beats raw follower count every time.',
    bestSlot: 0,
  },
  {
    id: 'easy-mkt-diff-05-brand-search',
    difficulty: 'difficult',
    question: 'If customers already type your brand name into Google, what does that mean?',
    best: 'Your brand awareness is working',
    mid: 'Your website is broken',
    avg: 'You need a new company name',
    explanation: 'Direct brand searches show people remember you from your content or word-of-mouth.',
    bestSlot: 1,
  },
  {
    id: 'easy-mkt-diff-06-keep-vs-find',
    difficulty: 'difficult',
    question: 'Getting a brand-new customer costs 5x more than keeping an existing one. Where is the easiest profit?',
    best: 'Keep current customers happy',
    mid: 'Ignore current buyers completely',
    avg: 'Only chase cold strangers',
    explanation: 'Retaining and delighting existing buyers is the fastest way to grow profit.',
    bestSlot: 2,
  },
];

export const MARKETING_QUESTIONS: QuizQuestionTemplate[] = EASY_MARKETING_LOGICAL_SEEDS.map(buildMarketingLogicalQuestion);
