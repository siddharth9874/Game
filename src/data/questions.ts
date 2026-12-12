import { QuizQuestion } from '../game/GameState';

/**
 * Configurable 12-stage Founder & Marketing Team question bank.
 * Every option is a real, valid growth/marketing play graded into 3 impact tiers:
 *   - 'best' (100 pts): Highest-leverage #1 founder/marketing move
 *   - 'mid'  (70 pts):  Strong tactical play with clear impact
 *   - 'avg'  (40 pts):  Solid baseline move that helps, but lower leverage alone
 */
export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q01-archery',
    stageNumber: 1,
    sport: 'archery',
    question: 'Your paid acquisition campaign is burning spend with flat conversions. Where do you focus first?',
    options: [
      {
        letter: 'A',
        label: 'Sharpen ICP & Pain Messaging',
        quality: 'best',
        points: 100,
        feedback: 'Best move! Tightening your Ideal Customer Profile and pain-point angle fixes conversion leverage across every channel at once.',
      },
      {
        letter: 'B',
        label: 'Reallocate Spend to Top Ad Sets',
        quality: 'mid',
        points: 70,
        feedback: 'Strong play! Shifting budget to winning ad sets stops immediate bleed, though sharpening ICP messaging unlocks the biggest upside.',
      },
      {
        letter: 'C',
        label: 'Refresh Visuals & Button Colors',
        quality: 'avg',
        points: 40,
        feedback: 'Solid start! Fresh creative styling helps fight ad fatigue, but audience-message fit drives far bigger conversion jumps.',
      },
    ],
    correctIndex: 0,
    explanation:
      'Every option helps campaign hygiene, but nailing ICP and urgent pain-point messaging is the #1 multiplier for paid ROI.',
    points: 100,
  },
  {
    id: 'q02-javelin',
    stageNumber: 2,
    sport: 'javelin',
    question: 'You are launching a short-form social ad on TikTok and Reels. What drives the biggest lift in watch time?',
    options: [
      {
        letter: 'A',
        label: 'Crisp Captions & Fast Cuts',
        quality: 'mid',
        points: 70,
        feedback: 'Strong play! Kinetic editing and captions hold mid-video retention well, right behind nailing the opening 3 seconds.',
      },
      {
        letter: 'B',
        label: 'A Pattern-Interrupt 3s Hook',
        quality: 'best',
        points: 100,
        feedback: 'Best move! Stopping the scroll in the first 3 seconds with a bold visual or curiosity hook earns the entire rest of the view.',
      },
      {
        letter: 'C',
        label: 'Clear Product Demo Mid-Clip',
        quality: 'avg',
        points: 40,
        feedback: 'Solid start! Showing the product clearly builds buyer confidence, provided your opening hook stops them from scrolling past first.',
      },
    ],
    correctIndex: 1,
    explanation:
      'Pacing and product demos matter, but the first 3-second hook decides whether anyone stays long enough to see them.',
    points: 100,
  },
  {
    id: 'q03-football',
    stageNumber: 3,
    sport: 'football',
    question: 'Your board asks how to strengthen your LTV-to-CAC unit economics this quarter. Which lever compounds fastest?',
    options: [
      {
        letter: 'A',
        label: 'Trim Low-Intent Paid Keywords',
        quality: 'avg',
        points: 40,
        feedback: 'Solid start! Cutting wasted clicks trims CAC right away, though retention and expansion compound LTV much further.',
      },
      {
        letter: 'B',
        label: 'Bundle Annual Plans & Upsells',
        quality: 'mid',
        points: 70,
        feedback: 'Strong play! Annual commitments and smart add-ons immediately boost cash flow and average order value.',
      },
      {
        letter: 'C',
        label: 'Fix Onboarding & 90-Day Churn',
        quality: 'best',
        points: 100,
        feedback: 'Best move! Lifting early activation and retention multiplies customer lifetime value across every future cohort you acquire.',
      },
    ],
    correctIndex: 2,
    explanation:
      'Lowering CAC and offering annual plans both help, but reducing early churn is the strongest long-term LTV:CAC multiplier.',
    points: 100,
  },
  {
    id: 'q04-cricket',
    stageNumber: 4,
    sport: 'cricket',
    question: 'High-intent traffic is landing on your homepage, but signups are lagging. What above-the-fold upgrade wins first?',
    options: [
      {
        letter: 'A',
        label: 'Outcome Headline + Single CTA',
        quality: 'best',
        points: 100,
        feedback: 'Best move! Visitors decide in seconds if you solve their problem—a crystal-clear outcome headline with one CTA removes friction fast.',
      },
      {
        letter: 'B',
        label: 'Customer Logos & Social Proof',
        quality: 'mid',
        points: 70,
        feedback: 'Strong play! Recognizable customer proof builds instant credibility right after your headline communicates the core value.',
      },
      {
        letter: 'C',
        label: 'Faster Page Speed & Hero Polish',
        quality: 'avg',
        points: 40,
        feedback: 'Solid start! Snappy load times keep visitors from bouncing, though clear value-prop copy closes the signup.',
      },
    ],
    correctIndex: 0,
    explanation:
      'Speed and social proof reinforce trust, while an unmistakable outcome headline paired with a single CTA converts first.',
    points: 100,
  },
  {
    id: 'q05-basketball',
    stageNumber: 5,
    sport: 'basketball',
    question: 'Your lifecycle team has one week to build an automated email flow for immediate revenue. Which do you ship first?',
    options: [
      {
        letter: 'A',
        label: 'Post-Purchase Cross-Sell Flow',
        quality: 'avg',
        points: 40,
        feedback: 'Solid start! Cross-sells lift repeat order value nicely, though recovering ready-to-buy abandoners prints faster revenue.',
      },
      {
        letter: 'B',
        label: 'Abandoned Cart / Checkout Flow',
        quality: 'best',
        points: 100,
        feedback: 'Best move! Reaching high-intent buyers minutes after checkout drop-off consistently delivers the highest revenue per recipient.',
      },
      {
        letter: 'C',
        label: 'Welcome Series With Founder Note',
        quality: 'mid',
        points: 70,
        feedback: 'Strong play! A sharp welcome sequence converts warm new leads reliably, second only to high-intent checkout recovery.',
      },
    ],
    correctIndex: 1,
    explanation:
      'Welcome and post-purchase flows both generate steady revenue, while abandoned checkout recovery captures the hottest buying intent.',
    points: 100,
  },
  {
    id: 'q06-bowling',
    stageNumber: 6,
    sport: 'bowling',
    question: 'CPMs on Meta and TikTok climbed 25% this month. How does a top growth team protect CPA?',
    options: [
      {
        letter: 'A',
        label: 'Tighten Retargeting Windows',
        quality: 'avg',
        points: 40,
        feedback: 'Solid start! Focusing spend on recent warm visitors helps short-term efficiency, though scale requires fresh prospecting.',
      },
      {
        letter: 'B',
        label: 'Test New Offer & Bundle Angles',
        quality: 'mid',
        points: 70,
        feedback: 'Strong play! Stronger offers raise conversion rate and AOV directly, pairing great with steady new ad creative.',
      },
      {
        letter: 'C',
        label: 'Ship Weekly Creative Variations',
        quality: 'best',
        points: 100,
        feedback: 'Best move! Modern ad algorithms optimize targeting automatically—high-velocity creative testing is the #1 lever to beat rising CPMs.',
      },
    ],
    correctIndex: 2,
    explanation:
      'Offer tweaks and tighter retargeting help protect margins, while consistent weekly creative testing unlocks scalable lower CPAs.',
    points: 100,
  },
  {
    id: 'q07-golf',
    stageNumber: 7,
    sport: 'golf',
    question: 'Before pouring $50k/mo into paid growth, what gives founders the clearest signal of true Product-Market Fit?',
    options: [
      {
        letter: 'A',
        label: 'Flat Retention + 40% PMF Score',
        quality: 'best',
        points: 100,
        feedback: 'Best move! Flattening cohort retention plus 40%+ "very disappointed" users proves durable pull before scaling paid spend.',
      },
      {
        letter: 'B',
        label: 'Steady Organic Word-of-Mouth',
        quality: 'mid',
        points: 70,
        feedback: 'Strong play! Unprompted referrals are a healthy pull indicator—combining them with cohort retention seals the proof.',
      },
      {
        letter: 'C',
        label: 'Rising Waitlist & Demo Requests',
        quality: 'avg',
        points: 40,
        feedback: 'Solid start! Top-of-funnel interest validates your hook, though repeat usage and retention confirm lasting product-market fit.',
      },
    ],
    correctIndex: 0,
    explanation:
      'Waitlists and organic buzz show exciting demand, while cohort retention plus the 40% PMF benchmark confirm you are ready to scale.',
    points: 100,
  },
  {
    id: 'q08-tennis',
    stageNumber: 8,
    sport: 'tennis',
    question: 'You want founder-led LinkedIn and X content to drive qualified pipeline. What approach compounds fastest?',
    options: [
      {
        letter: 'A',
        label: 'Consistent 4x/Week Cadence',
        quality: 'avg',
        points: 40,
        feedback: 'Solid start! Showing up consistently builds familiarity, and pairing that rhythm with candid stories multiplies inbound reach.',
      },
      {
        letter: 'B',
        label: 'Candid Build-in-Public & POVs',
        quality: 'best',
        points: 100,
        feedback: 'Best move! Buyers trust real founders sharing honest lessons, customer wins, and bold category POVs—creating warm inbound demand.',
      },
      {
        letter: 'C',
        label: 'Comment Daily on ICP Posts',
        quality: 'mid',
        points: 70,
        feedback: 'Strong play! Thoughtful replies put you right in front of buyers daily and amplify your own original POV posts.',
      },
    ],
    correctIndex: 1,
    explanation:
      'Cadence and community engagement keep momentum going, while authentic founder POVs and build-in-public stories earn real buyer trust.',
    points: 100,
  },
  {
    id: 'q09-baseball',
    stageNumber: 9,
    sport: 'baseball',
    question: 'Attribution dashboards disagree across Meta, Google, and email. What metric anchors your weekly executive review?',
    options: [
      {
        letter: 'A',
        label: 'Last-Click Platform ROAS',
        quality: 'avg',
        points: 40,
        feedback: 'Solid start! Platform ROAS helps compare ads within one channel, though blended MER reveals true company-wide efficiency.',
      },
      {
        letter: 'B',
        label: 'Post-Purchase "How Heard" Survey',
        quality: 'mid',
        points: 70,
        feedback: 'Strong play! Self-reported attribution uncovers dark social and podcast wins that pixels miss, complementing blended MER.',
      },
      {
        letter: 'C',
        label: 'Blended MER (Total Rev / Spend)',
        quality: 'best',
        points: 100,
        feedback: 'Best move! Marketing Efficiency Ratio cuts through cross-channel pixel noise to show true bottom-line return on total ad spend.',
      },
    ],
    correctIndex: 2,
    explanation:
      'Platform ROAS and customer surveys add helpful channel color, while blended MER is the executive north star for real efficiency.',
    points: 100,
  },
  {
    id: 'q10-disc-throw',
    stageNumber: 10,
    sport: 'disc-throw',
    question: 'Your team wants organic referral loops to lower blended CAC. Which growth loop scales best?',
    options: [
      {
        letter: 'A',
        label: 'Built-In Product Share Value',
        quality: 'best',
        points: 100,
        feedback: 'Best move! When sharing makes the product better for both sender and recipient, every cohort fuels compounding free growth.',
      },
      {
        letter: 'B',
        label: 'Give-Get Double-Sided Credits',
        quality: 'mid',
        points: 70,
        feedback: 'Strong play! Mutual rewards motivate happy customers to invite peers, especially right after an "aha" moment.',
      },
      {
        letter: 'C',
        label: 'Affiliate & Creator Partner Links',
        quality: 'avg',
        points: 40,
        feedback: 'Solid start! Partner links open up fresh audiences on performance payouts, while native product loops compound without commissions.',
      },
    ],
    correctIndex: 0,
    explanation:
      'Creator partners and give-get credits both expand reach, while native product-embedded share value compounds at zero marginal cost.',
    points: 100,
  },
  {
    id: 'q11-table-tennis',
    stageNumber: 11,
    sport: 'table-tennis',
    question: 'Your growth squad is planning a high-impact A/B test on the pricing page. What sets the experiment up to win?',
    options: [
      {
        letter: 'A',
        label: 'Test Bold Visual Layout Shifts',
        quality: 'avg',
        points: 40,
        feedback: 'Solid start! Big swings can produce noticeable lifts, as long as you isolate the core hypothesis so you know why it won.',
      },
      {
        letter: 'B',
        label: 'One Clear Hypothesis + Full Sample',
        quality: 'best',
        points: 100,
        feedback: 'Best move! Isolating one customer-backed hypothesis until statistical significance gives your team a clean, repeatable growth win.',
      },
      {
        letter: 'C',
        label: 'Review Session Replays Beforehand',
        quality: 'mid',
        points: 70,
        feedback: 'Strong play! Watching where real buyers hesitate fuels smarter hypotheses before you lock in a disciplined A/B test.',
      },
    ],
    correctIndex: 1,
    explanation:
      'Replays and bold ideas fuel great test ideas, while isolating one hypothesis to full statistical power ensures trustworthy results.',
    points: 100,
  },
  {
    id: 'q12-final',
    stageNumber: 12,
    sport: 'final-championship',
    question: 'Final Championship Play: What builds the most durable moat for a breakout brand in a crowded category?',
    options: [
      {
        letter: 'A',
        label: 'Fast Execution & Trend Jacking',
        quality: 'avg',
        points: 40,
        feedback: 'Solid start! Speed sparks viral moments and fresh awareness, while distinct positioning and retention turn spikes into a moat.',
      },
      {
        letter: 'B',
        label: 'Multi-Channel Paid & SEO Scale',
        quality: 'mid',
        points: 70,
        feedback: 'Strong play! Diversified acquisition protects you from single-channel swings, supercharged when paired with standout brand retention.',
      },
      {
        letter: 'C',
        label: 'Unmistakable Brand + Retention',
        quality: 'best',
        points: 100,
        feedback: 'Best move! Memorable brand positioning lowers acquisition cost over time while high repeat retention compounds LTV into an uncopyable moat.',
      },
    ],
    correctIndex: 2,
    explanation:
      'Speed and channel diversification power momentum, while unmistakable brand positioning plus loyal retention wins the category.',
    points: 100,
  },
];
