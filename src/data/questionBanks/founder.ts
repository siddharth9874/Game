import { QuestionDifficulty, QuestionField, QuizQuestionTemplate } from '../../game/GameState';
import { FOUNDER_80_QUESTIONS } from './founder80';
import { createQuestion } from './questionFactory';

interface LogicalQuestionSeed {
  id: string;
  field: QuestionField;
  difficulty: QuestionDifficulty;
  question: string;
  best: string;
  mid: string;
  avg: string;
  explanation: string;
  bestSlot: 0 | 1 | 2;
}

function buildLogicalQuestion(seed: LogicalQuestionSeed): QuizQuestionTemplate {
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

  return createQuestion(seed.id, 'founder', seed.difficulty, seed.question, options, seed.explanation, undefined, seed.field);
}

const EASY_LOGICAL_FOUNDER_SEEDS: LogicalQuestionSeed[] = [
  // ======================== TECH (6) ========================
  {
    id: 'easy-tech-01-slow-step',
    field: 'tech',
    difficulty: 'easy',
    question: 'Your app takes 12 seconds to load: 1s for text, 10s for a huge image, 1s for buttons. What do you fix first?',
    best: 'Shrink the 10s image',
    mid: 'Speed up the 1s buttons',
    avg: 'Remove the 1s text',
    explanation: 'Fixing the biggest 10-second delay makes the biggest difference right away.',
    bestSlot: 0,
  },
  {
    id: 'easy-tech-02-password-bug',
    field: 'tech',
    difficulty: 'easy',
    question: 'Users say "Login is broken!" every morning, and you see 100 people typing the wrong password. What helps most?',
    best: 'Add a "Show Password" button',
    mid: 'Buy a faster server',
    avg: 'Change the app color',
    explanation: 'A "Show Password" toggle fixes typing mistakes immediately.',
    bestSlot: 1,
  },
  {
    id: 'easy-tech-03-backup',
    field: 'tech',
    difficulty: 'easy',
    question: 'A server crashes and deletes today’s data, but you saved a backup 1 hour ago. What is the smartest next step?',
    best: 'Restore the 1-hour-old backup',
    mid: 'Wait and hope it returns',
    avg: 'Rebuild everything from scratch',
    explanation: 'Restoring the recent backup gets you back online with almost nothing lost.',
    bestSlot: 2,
  },
  {
    id: 'easy-tech-04-repeat-question',
    field: 'tech',
    difficulty: 'easy',
    question: '80% of support emails ask "How do I reset my password?". What is the smartest fix?',
    best: 'Put a clear reset link on login',
    mid: 'Hire 5 more support agents',
    avg: 'Turn off support email',
    explanation: 'Solving the root cause on the login screen removes 80% of tickets.',
    bestSlot: 0,
  },
  {
    id: 'easy-tech-05-two-tasks',
    field: 'tech',
    difficulty: 'easy',
    question: 'Task A takes 5 mins and Task B takes 5 mins. If two people do them at the same time, how long does it take?',
    best: '5 minutes total',
    mid: '8 minutes total',
    avg: '10 minutes total',
    explanation: 'Working in parallel means both 5-minute tasks finish together in 5 minutes.',
    bestSlot: 1,
  },
  {
    id: 'easy-tech-06-offline-shop',
    field: 'tech',
    difficulty: 'easy',
    question: 'You build an app for farmers in villages with weak internet. Which feature matters most?',
    best: 'Works offline and syncs later',
    mid: '4K background video',
    avg: 'Live 3D animations',
    explanation: 'If there is no signal, offline support is what keeps the app usable.',
    bestSlot: 2,
  },

  // ======================== MARKET (6) ========================
  {
    id: 'easy-market-01-lemonade',
    field: 'market',
    difficulty: 'easy',
    question: 'You sell ₹50 coffee in a gym vs. outside a college exam hall at 8 AM. Where do you sell more?',
    best: 'Outside the exam hall at 8 AM',
    mid: 'Inside a quiet library',
    avg: 'At a midnight park',
    explanation: 'Tired morning students before an exam have the strongest immediate need for coffee.',
    bestSlot: 0,
  },
  {
    id: 'easy-market-02-rain-umbrella',
    field: 'market',
    difficulty: 'easy',
    question: 'Umbrella sales jump 5x every July. Why?',
    best: 'Monsoon rain starts in July',
    mid: 'People lose umbrellas in summer',
    avg: 'Umbrellas expire after 1 year',
    explanation: 'Seasonal weather drives real demand — timing your stock matters.',
    bestSlot: 1,
  },
  {
    id: 'easy-market-03-free-sample',
    field: 'market',
    difficulty: 'easy',
    question: '100 people walk past your food stall, 20 taste a free sample, and 10 buy a plate. How many bought?',
    best: '10 buyers',
    mid: '20 buyers',
    avg: '30 buyers',
    explanation: 'Only the 10 who paid after tasting count as buyers.',
    bestSlot: 2,
  },
  {
    id: 'easy-market-04-happy-users',
    field: 'market',
    difficulty: 'easy',
    question: 'You only ask your 10 best friends if they like your app, and all 10 say "Yes!". Why might sales still be low?',
    best: 'Friends are polite, strangers are honest',
    mid: '10 friends is too many people',
    avg: 'The app icon is too small',
    explanation: 'Real feedback comes from unbiased strangers paying with their own money.',
    bestSlot: 0,
  },
  {
    id: 'easy-market-05-two-shops',
    field: 'market',
    difficulty: 'easy',
    question: 'Shop A sells 10 items at ₹100 each. Shop B sells 5 items at ₹300 each. Who made more revenue?',
    best: 'Shop B (₹1,500 vs ₹1,000)',
    mid: 'Both made the exact same',
    avg: 'Shop A (sold more items)',
    explanation: '5 × ₹300 = ₹1,500 beats 10 × ₹100 = ₹1,000.',
    bestSlot: 1,
  },
  {
    id: 'easy-market-06-delivery-fee',
    field: 'market',
    difficulty: 'easy',
    question: 'Users add items to cart, then leave at checkout when they see a surprise ₹150 fee. What fixes this?',
    best: 'Show total price clearly upfront',
    mid: 'Make the checkout button bigger',
    avg: 'Send more promo emails',
    explanation: 'Surprise fees break trust at the last second; upfront pricing keeps buyers.',
    bestSlot: 2,
  },

  // ======================== INVESTOR (6) ========================
  {
    id: 'easy-investor-01-profit',
    field: 'investor',
    difficulty: 'easy',
    question: 'You buy a T-shirt for ₹300, spend ₹100 on ads, and sell it for ₹600. What is your profit?',
    best: '₹200 profit',
    mid: '₹300 profit',
    avg: '₹600 profit',
    explanation: '₹600 sale − ₹300 cost − ₹100 ads = ₹200 real profit.',
    bestSlot: 0,
  },
  {
    id: 'easy-investor-02-runway',
    field: 'investor',
    difficulty: 'easy',
    question: 'You have ₹10 Lakh in the bank and spend ₹2 Lakh every month (with ₹0 revenue). When do you run out?',
    best: 'In 5 months',
    mid: 'In 8 months',
    avg: 'In 10 months',
    explanation: '₹10 Lakh ÷ ₹2 Lakh per month = 5 months of runway.',
    bestSlot: 1,
  },
  {
    id: 'easy-investor-03-double-offer',
    field: 'investor',
    difficulty: 'easy',
    question: 'Investor A offers ₹1 Cr for 20% of your company. Investor B offers ₹1 Cr for 10%. Which is a better deal for you?',
    best: 'Investor B (you keep 90%)',
    mid: 'Both are the same',
    avg: 'Investor A (gives away more)',
    explanation: 'Giving away 10% instead of 20% for the same ₹1 Cr lets you keep more ownership.',
    bestSlot: 2,
  },
  {
    id: 'easy-investor-04-repeat-buyer',
    field: 'investor',
    difficulty: 'easy',
    question: 'Customer A buys once for ₹500. Customer B buys ₹300 every month for a year. Who is worth more?',
    best: 'Customer B (₹3,600/year)',
    mid: 'Both are worth ₹500',
    avg: 'Customer A (₹500 at once)',
    explanation: 'Repeat customers (₹300 × 12 = ₹3,600) build much stronger businesses.',
    bestSlot: 0,
  },
  {
    id: 'easy-investor-05-broken-chair',
    field: 'investor',
    difficulty: 'easy',
    question: 'You spent ₹5,000 on a flyer design with the wrong phone number. What should you do before printing 10,000 copies?',
    best: 'Fix the number first',
    mid: 'Print 5,000 now and 5,000 later',
    avg: 'Print all 10,000 anyway',
    explanation: 'Printing 10,000 wrong flyers wastes even more money — fix mistakes before scaling.',
    bestSlot: 1,
  },
  {
    id: 'easy-investor-06-team-split',
    field: 'investor',
    difficulty: 'easy',
    question: 'Two co-founders start a company equally and keep 10% for early employees. How much does each founder own?',
    best: '45% each',
    mid: '50% each',
    avg: '40% each',
    explanation: '100% − 10% employee pool = 90%, split equally = 45% each.',
    bestSlot: 2,
  },

  // ======================== CURRENT AFFAIRS (6) ========================
  {
    id: 'easy-ca-01-ai-assistant',
    field: 'current-affairs',
    difficulty: 'easy',
    question: 'An AI tool writes a draft email in 5 seconds, and you spend 1 minute checking it. Why still check it?',
    best: 'AI can make confident mistakes',
    mid: 'To make the email longer',
    avg: 'Because AI cannot spell',
    explanation: 'AI saves huge time, but a quick human check catches hallucinations or wrong facts.',
    bestSlot: 0,
  },
  {
    id: 'easy-ca-02-upi-speed',
    field: 'current-affairs',
    difficulty: 'easy',
    question: 'Why did QR-code UPI payments grow so fast at small street stalls?',
    best: 'Instant, free, and needs only a phone',
    mid: 'Stalls love complex paperwork',
    avg: 'It requires expensive card machines',
    explanation: 'Zero hardware cost and instant settlement made digital payments effortless for everyone.',
    bestSlot: 1,
  },
  {
    id: 'easy-ca-03-short-video',
    field: 'current-affairs',
    difficulty: 'easy',
    question: 'Why do 30-second vertical product videos often beat 5-minute ads on mobile?',
    best: 'People scroll fast and decide in 3 seconds',
    mid: 'Phones cannot play 5-minute videos',
    avg: 'Longer videos cost more battery',
    explanation: 'Mobile attention spans are short — hooking viewers in the first 3 seconds wins.',
    bestSlot: 2,
  },
  {
    id: 'easy-ca-04-fake-reviews',
    field: 'current-affairs',
    difficulty: 'easy',
    question: 'A product has 500 five-star reviews all posted on the same day with identical text. What does that signal?',
    best: 'Likely fake or bot reviews',
    mid: 'Everyone bought it at the exact second',
    avg: 'It is 100% trustworthy',
    explanation: 'Identical reviews posted at the same time are a classic sign of fake review farms.',
    bestSlot: 0,
  },
  {
    id: 'easy-ca-05-ev-charging',
    field: 'current-affairs',
    difficulty: 'easy',
    question: 'Why do electric scooter brands focus on fast battery swapping for delivery riders?',
    best: 'Riders lose income while waiting to charge',
    mid: 'Swapping makes the scooter heavier',
    avg: 'Batteries only work once',
    explanation: 'For delivery riders, time is money — a 1-minute swap beats waiting hours to charge.',
    bestSlot: 1,
  },
  {
    id: 'easy-ca-06-creator-trust',
    field: 'current-affairs',
    difficulty: 'easy',
    question: 'Why do buyers often trust a creator’s honest demo more than a glossy studio banner?',
    best: 'Real people using the product feels authentic',
    mid: 'Banners have too many colors',
    avg: 'Creators never get paid',
    explanation: 'Seeing a real person test a product in daily life builds instant social proof.',
    bestSlot: 2,
  },
];

export const FOUNDER_QUESTIONS: QuizQuestionTemplate[] = [
  ...EASY_LOGICAL_FOUNDER_SEEDS.map(buildLogicalQuestion),
  ...FOUNDER_80_QUESTIONS,
];
