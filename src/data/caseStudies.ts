/**
 * Case-study content, transcribed from the redesigned Figma pages. Screens are referenced
 * by their asset name (e.g. 'g_home'); see `src/lib/screens.ts`.
 */

export type Shot = { s: string; caption: string };

export type Decision = {
  solves: string;
  title: string;
  body: string;
  insteadOf: string;
  tradeOff: string;
  howKnow: string;
  screens: [Shot, Shot];
};

export type Swatch = { name: string; hex: string; use: string; outlined?: boolean };

export type CaseStudy = {
  slug: 'gadar' | 'reva' | 'vanta';
  num: string;
  name: string;
  accent: string;
  category: string;
  desc: string;
  meta: { role: string; type: string; platform: string; scope: string };
  hero: string[];
  short: { idea: string; problem: string; did: string; stands: string };
  problems: { title: string; body: string; link: string; target: number }[];
  assumptions: { assumed: string; test: string }[];
  flow: { title: string; desc: string; screens: Shot[] };
  decisions: Decision[];
  edge: { title: string; desc: string; screens: Shot[] };
  system: { title: string; desc: string; swatches: Swatch[]; facts: string[] };
  lookingBack: string;
  more: { title: string; desc: string; screens: Shot[] };
  next: CaseStudy['slug'] | 'campusshelf';
};

import { CAMPUS_LIVE } from './campusShelf';

/** case numbers shift by one while CampusShelf leads the list */
const num = (n: number) => String(n + (CAMPUS_LIVE ? 1 : 0)).padStart(2, '0');

const gadar: CaseStudy = {
  slug: 'gadar',
  num: num(1),
  name: 'Gadar',
  accent: '#ff5a43',
  category: 'SOCIAL PLANNING · CONCEPT',
  desc: 'A social planning app that turns “we should hang out” into a plan with a time, a place and everyone told.',
  meta: {
    role: 'Solo product designer',
    type: 'Self-initiated product',
    platform: 'iOS',
    scope: '9 flows · 60+ screens · design system',
  },
  hero: ['g_home', 'g_exp', 'g_ws3', 'g_results', 'g_confirmed'],
  short: {
    idea: 'An app that turns “we should hang out” into a real plan: pick something to do, agree on a time, get everyone in, and confirm it.',
    problem:
      'Plans with friends usually die in the group chat. Someone suggests Saturday, a few people react, nobody decides, and the weekend passes.',
    did: 'Sole designer across product, UX and UI: 9 flows and 60+ screens covering every error, empty and loading state, a component library, and a 30-second product film.',
    stands:
      'Pre-launch. Every decision is tied to a hypothesis and a success metric, with a validation plan ready to run with real friend groups.',
  },
  problems: [
    { title: 'Nobody owns the decision', body: 'In a group chat anyone can suggest, but nobody has to choose.', link: '→ DECISION 01', target: 1 },
    { title: 'The plan gets buried', body: 'Options, votes and the final choice scroll away under memes and voice notes.', link: '→ DECISION 02', target: 2 },
    { title: 'The pick doesn’t fit the time', body: 'The place the group wants might not be open when the group is free.', link: '→ DECISION 03', target: 3 },
    { title: '“Is this still on?”', body: 'A half-made plan and a confirmed one look exactly the same in a chat.', link: '→ DECISION 04', target: 4 },
  ],
  assumptions: [
    {
      assumed: 'Most group plans are small outings with 3 to 8 friends.',
      test: 'Ask 10 people about the last three plans their group actually made, and how many people went.',
    },
    {
      assumed: 'One person usually starts and pushes a plan.',
      test: 'In the same conversations, ask who started each plan. If it’s rarely one person, the organiser role needs a rethink.',
    },
    {
      assumed: 'Friends will vote if it takes one tap.',
      test: 'Give 5 friend groups a clickable prototype for one real Saturday and count how many members vote without being reminded.',
    },
  ],
  flow: {
    title: 'From an idea to a confirmed plan, in six screens.',
    desc: 'Start from something on Home, turn it into a plan, pick a time, bring friends in, and confirm.',
    screens: [
      { s: 'g_home', caption: 'Home' },
      { s: 'g_exp', caption: 'Experience' },
      { s: 'g_newplan', caption: 'New plan' },
      { s: 'g_date', caption: 'Pick a time' },
      { s: 'g_invite', caption: 'Invite friends' },
      { s: 'g_confirmed', caption: 'Confirmed' },
    ],
  },
  decisions: [
    {
      solves: 'SOLVES P1',
      title: 'The organiser decides. The vote only advises.',
      body: 'Friends vote on the options, and the results show percentages and a “most popular” label. But the organiser makes the final pick, and the screen says so: “Results are a guide. You make the final call.”',
      insteadOf: 'Majority wins automatically.',
      tradeOff:
        'It gives one person more power. If they ignore the vote, friends may feel overruled, so the results stay visible to everyone after the choice.',
      howKnow: 'How many plans reach “confirmed” after a vote, and how often the organiser picks something other than the top option.',
      screens: [
        { s: 'g_vote', caption: 'Friends vote' },
        { s: 'g_results', caption: 'The organiser chooses' },
      ],
    },
    {
      solves: 'SOLVES P2',
      title: 'One plan, one screen.',
      body: 'Each plan has a single workspace that updates in place: the options, the vote, the choice, then the confirmation. Nobody has to scroll back to find out what was agreed.',
      insteadOf: 'A chat thread for every plan.',
      tradeOff: 'There’s no free-form chat, so side conversations stay in WhatsApp. Gadar handles the decision, not the banter.',
      howKnow: 'Time from the first option to a confirmed plan, and how often people drop out halfway.',
      screens: [
        { s: 'g_ws3', caption: 'Three options, one place' },
        { s: 'g_wsconf', caption: 'The same screen, confirmed' },
      ],
    },
    {
      solves: 'SOLVES P3',
      title: 'Catch the time clash before Saturday.',
      body: 'Pottery Workshop won the vote, but its sessions run 10 AM to 1 PM and the plan said 2 PM. Instead of letting the group find out at the door, Gadar explains the clash and offers three fixes, leading with the smallest one: same day, 11 AM.',
      insteadOf: 'Letting them confirm anyway, or blocking them with an error.',
      tradeOff: 'It only works when Gadar knows the opening hours. When it doesn’t, it can’t warn anyone.',
      howKnow: 'How many confirmed plans get edited or cancelled because of the time.',
      screens: [
        { s: 'g_conflict', caption: 'Gadar spots the clash' },
        { s: 'g_confirmed', caption: 'Fixed, then confirmed' },
      ],
    },
    {
      solves: 'SOLVES P4',
      title: 'Status in words, not just colour.',
      body: 'Every plan shows a dot, a state and a short detail, like “Planning · Waiting for 2 people.” Yellow means planning, coral means confirmed and green means done, but the words carry the meaning on their own.',
      insteadOf: 'Coloured pills with no explanation.',
      tradeOff: 'Longer labels in tight list rows, so some details get cut short.',
      howKnow: 'In a test, can people point to the plans that need their action, without help?',
      screens: [
        { s: 'g_planning', caption: 'Plans in progress' },
        { s: 'g_upcoming', caption: 'Confirmed and coming up' },
      ],
    },
  ],
  edge: {
    title: 'Every state, designed.',
    desc: 'No results, no connection, nothing planned yet. Each one says what happened and gives a way forward.',
    screens: [
      { s: 'g_noresults', caption: 'No results' },
      { s: 'g_offline', caption: 'Offline' },
      { s: 'g_loading', caption: 'Loading' },
      { s: 'g_empty', caption: 'Nothing planned yet' },
      { s: 'g_cancel', caption: 'Cancelling a plan' },
    ],
  },
  system: {
    title: 'Coral is only for things that matter.',
    desc: 'Coral marks state: a selection, a confirmed plan, the Create button. Everything else stays quiet, so those moments stand out.',
    swatches: [
      { name: 'Coral', hex: '#FF5A43', use: 'State only' },
      { name: 'Charcoal', hex: '#222222', use: 'Actions & text' },
      { name: 'Surface', hex: '#F6F6F7', use: 'Flat cards', outlined: true },
      { name: 'Line', hex: '#EAEAEA', use: 'Inputs & chips', outlined: true },
    ],
    facts: ['Inter, one family', '56 Iconsax icons', '30+ components', 'No outlined cards'],
  },
  lookingBack:
    'The riskiest bet is the vote: the whole product depends on friends tapping it instead of replying in the chat. That is the first thing to validate, with a single-screen prototype in front of three real friend groups, before anything goes to build.',
  more: {
    title: 'The rest of Gadar.',
    desc: 'Ten more screens, from first launch to the places you save for later.',
    screens: [
      { s: 'g_splash', caption: 'Splash' },
      { s: 'g_discover', caption: 'Onboarding' },
      { s: 'g_interests', caption: 'Pick your interests' },
      { s: 'g_explore', caption: 'Explore' },
      { s: 'g_filters', caption: 'Filters' },
      { s: 'g_addexp', caption: 'Add experiences' },
      { s: 'g_completed', caption: 'Completed plan' },
      { s: 'g_profile', caption: 'Profile' },
      { s: 'g_saved', caption: 'Saved places' },
      { s: 'g_notifs', caption: 'Notifications' },
    ],
  },
  next: 'reva',
};

const reva: CaseStudy = {
  slug: 'reva',
  num: num(2),
  name: 'Reva',
  accent: '#3d7bff',
  category: 'CREATOR ANALYTICS · CONCEPT',
  desc: 'An analytics app that shows creators which posts actually earn money, and what to post next.',
  meta: {
    role: 'Solo product designer',
    type: 'Self-initiated product',
    platform: 'iOS, dark mode',
    scope: '10 flows · 40 screens · motion prototype',
  },
  hero: ['r_home', 'r_revenue', 'r_actions', 'r_rec', 'r_growth'],
  short: {
    idea: 'An app that connects a creator’s platforms and payouts, shows which content actually earns money, and recommends what to make next.',
    problem:
      'A full-time creator gets paid by TikTok, Instagram, YouTube, Stripe, PayPal and affiliate links. Each reports its own slice, views or payouts, and none connect a post to the money it made.',
    did: 'Sole designer across product, UX and UI: 10 flows and 40 screens, a dark design system, and a motion prototype built natively in Figma.',
    stands:
      'Pre-launch. Attributing revenue to individual posts is a hard data problem, so the interface is designed to be explicit about confidence: every estimate is labelled as one.',
  },
  problems: [
    { title: 'Money and content live apart', body: 'Earnings sit in payout dashboards. Performance sits in platform analytics.', link: '→ DECISION 01', target: 1 },
    { title: 'Numbers without reasons', body: 'A chart can show revenue went up. It can’t tell you why.', link: '→ DECISION 01', target: 1 },
    { title: 'No clear next move', body: 'Even with good data, creators still guess what to post next.', link: '→ DECISION 02', target: 2 },
    { title: 'Connecting feels risky', body: 'Handing over account access is the moment creators hesitate.', link: '→ DECISIONS 03 & 04', target: 3 },
  ],
  assumptions: [
    {
      assumed: 'Full-time creators earn from at least two platforms.',
      test: 'Survey 30 creators on where their income actually comes from, and how often they check it.',
    },
    {
      assumed: 'Creators trust a recommendation more when they can see the evidence.',
      test: 'Show the same recommendation with and without its evidence, and ask which one they’d act on.',
    },
    {
      assumed: 'Read-only access makes creators more willing to connect.',
      test: 'Test two versions of the authorise screen in a prototype and compare how many people continue.',
    },
  ],
  flow: {
    title: 'From connecting accounts to knowing what to post.',
    desc: 'Connect a platform, see what Reva can read, let it sync, then land on revenue that explains itself.',
    screens: [
      { s: 'r_splash', caption: 'Splash' },
      { s: 'r_connect', caption: 'Connect' },
      { s: 'r_authorize', caption: 'Authorise' },
      { s: 'r_sync', caption: 'Sync' },
      { s: 'r_home', caption: 'Home' },
      { s: 'r_actions', caption: 'Actions' },
    ],
  },
  decisions: [
    {
      solves: 'SOLVES P1 + P2',
      title: 'Every number comes with a sentence.',
      body: 'Home leads with total revenue, then one plain-language insight: “Short-form videos generated 72% of your attributed content revenue.” The Insight Engine breaks it down by growth, revenue and audience, over the same date ranges.',
      insteadOf: 'A dashboard of charts the creator has to interpret.',
      tradeOff: 'One insight a week means hiding others. Choosing the right one is an algorithm problem, not a design one.',
      howKnow: 'After 10 seconds on Home, can a creator say what drove their revenue?',
      screens: [
        { s: 'r_home', caption: 'One insight, in words' },
        { s: 'r_revenue', caption: 'The breakdown behind it' },
      ],
    },
    {
      solves: 'SOLVES P3',
      title: 'Recommend actions, ranked by impact.',
      body: 'The Actions tab sorts recommendations into Create, Optimize and Repurpose, each with an estimated impact. Opening one shows the evidence: how each format performed, and a short playbook.',
      insteadOf: 'Insights only, leaving the creator to work out what to do.',
      tradeOff: 'Estimates can be wrong. Every projection is marked “Est.” or “~” so it never reads as a promise.',
      howKnow: 'How many recommendations get added to a plan, and whether creators who act on them come back the next week.',
      screens: [
        { s: 'r_actions', caption: 'Ranked by impact' },
        { s: 'r_rec', caption: 'The evidence' },
      ],
    },
    {
      solves: 'SOLVES P4',
      title: 'Ask for read-only access, and say exactly what Reva reads.',
      body: 'Creators connect one platform at a time. Before authorising, Reva lists exactly what it will read, and the sync screen says what it’s doing while it happens.',
      insteadOf: 'One “connect everything” button.',
      tradeOff: 'More steps during onboarding.',
      howKnow: 'The connection completion rate for each platform.',
      screens: [
        { s: 'r_authorize', caption: 'Exactly what Reva reads' },
        { s: 'r_sync', caption: 'The sync, narrated' },
      ],
    },
    {
      solves: 'SOLVES P4',
      title: 'When a connection fails, say what to do.',
      body: 'If Instagram refuses access, Reva lists the three most likely reasons and offers one clear retry. Creators can also see each platform’s status and disconnect it at any time.',
      insteadOf: '“Something went wrong. Try again.”',
      tradeOff: 'The reasons are educated guesses when a platform returns a vague error.',
      howKnow: 'How often a retry works after the first failure.',
      screens: [
        { s: 'r_failed', caption: 'Couldn’t connect' },
        { s: 'r_manage', caption: 'Platform status' },
      ],
    },
  ],
  edge: {
    title: 'Empty, loading and not-found.',
    desc: 'Reva needs data before it’s useful, so the waiting states had to explain what’s happening.',
    screens: [
      { s: 'r_loading', caption: 'Loading Home' },
      { s: 'r_syncempty', caption: 'Still syncing' },
      { s: 'r_noresults', caption: 'No results' },
    ],
  },
  system: {
    title: 'One accent, and it means something.',
    desc: 'Reva is dark by design and data reads cleanly on near-black. Blue is the only interactive colour; green only appears when something grows.',
    swatches: [
      { name: 'Ink', hex: '#111113', use: 'Canvas' },
      { name: 'Surface', hex: '#1C1C1F', use: 'Cards' },
      { name: 'Blue', hex: '#3D7BFF', use: 'Interaction' },
      { name: 'Green', hex: '#4CC34B', use: 'Growth only' },
    ],
    facts: ['Inter', 'Iconsax icons', 'One insight per card', 'Motion prototype in Figma'],
  },
  lookingBack:
    'The interface is the easy part of Reva; attribution is the hard part. The next phase pairs design with data engineering to model how a post drives a payout, and replaces single-number estimates with confidence ranges.',
  more: {
    title: 'The rest of Reva.',
    desc: 'Ten more screens, from onboarding to the deeper content and audience views.',
    screens: [
      { s: 'r_value1', caption: 'Onboarding' },
      { s: 'r_creator', caption: 'About you' },
      { s: 'r_crevenue', caption: 'Content by revenue' },
      { s: 'r_cengage', caption: 'Content by engagement' },
      { s: 'r_cdetail', caption: 'Content detail' },
      { s: 'r_audience', caption: 'Audience' },
      { s: 'r_optimize', caption: 'Optimize' },
      { s: 'r_repurpose', caption: 'Repurpose' },
      { s: 'r_profile', caption: 'Profile' },
      { s: 'r_platforms', caption: 'Connected platforms' },
    ],
  },
  next: 'vanta',
};

const vanta: CaseStudy = {
  slug: 'vanta',
  num: num(3),
  name: 'Vanta',
  accent: '#27a936',
  category: 'FINTECH · CONCEPT',
  desc: 'A multi-currency wallet for freelancers paid from abroad, with every rate and fee shown before you tap.',
  meta: {
    role: 'Solo product designer',
    type: 'Self-initiated product',
    platform: 'iOS + website',
    scope: '11 flows · 61 screens · 31 components',
  },
  hero: ['v_home', 'v_wallets', 'v_exreview', 'v_split', 'v_status'],
  short: {
    idea: 'A wallet for freelancers paid from abroad: hold USD, GBP, EUR and NGN, convert between them, and split every payment into what it’s for.',
    problem:
      'Freelancers get paid in one currency and spend in another. Rates and fees often show up after the money has moved, and planning happens in a spreadsheet, if at all.',
    did: 'Sole designer across product, brand, UX and UI: 11 flows and 61 screens, a 31-component design system, and a responsive marketing site.',
    stands:
      'Pre-launch. Each decision below comes with the hypothesis behind it and the metric that would prove it, ready for validation with remote freelancers.',
  },
  problems: [
    { title: 'Fees show up too late', body: 'People find out what a conversion cost after it’s already done.', link: '→ DECISION 01', target: 1 },
    { title: 'Pending money looks spendable', body: 'One balance mixes money that has arrived with money that hasn’t.', link: '→ DECISION 02', target: 2 },
    { title: 'Income isn’t planned', body: 'Money lands, then gets spent before bills and savings are covered.', link: '→ DECISION 03', target: 3 },
    { title: 'Failures cause panic', body: 'A failed transfer with no context feels like lost money.', link: '→ DECISION 04', target: 4 },
  ],
  assumptions: [
    {
      assumed: 'Most of these freelancers are paid in USD and spend in NGN.',
      test: 'Talk to 10 remote freelancers about how they get paid, which currencies they hold, and how they convert.',
    },
    {
      assumed: 'Seeing the fee upfront matters more than having the lowest fee.',
      test: 'Show two quotes side by side, one cheaper but vaguer, and ask which they’d choose and why.',
    },
    {
      assumed: 'Labels are enough. People don’t need separate locked accounts.',
      test: 'Run a two-week diary study with a prototype and see whether people stick to their own splits.',
    },
  ],
  flow: {
    title: 'Sending money, with no surprises at the end.',
    desc: 'Enter an amount, confirm who it’s going to, see the full breakdown, authorise, and follow it until it lands.',
    screens: [
      { s: 'v_amount', caption: 'Enter amount' },
      { s: 'v_newrec', caption: 'Check recipient' },
      { s: 'v_review', caption: 'Review' },
      { s: 'v_authorize', caption: 'Authorise' },
      { s: 'v_status', caption: 'Track it' },
    ],
  },
  decisions: [
    {
      solves: 'SOLVES P1',
      title: 'Show every number before the tap.',
      body: 'The exchange review shows the rate, the 0.5% fee, the amount converted, exactly what arrives and both balances afterwards. The rate is locked for 30 seconds, with a visible timer.',
      insteadOf: 'Showing the fee on the receipt, after the fact.',
      tradeOff: 'A timer adds pressure. So when it runs out, Vanta simply fetches a new rate. No penalty, no starting over.',
      howKnow: 'Drop-off on the review screen, and how many support questions are about fees.',
      screens: [
        { s: 'v_exreview', caption: 'Rate locked for 30 seconds' },
        { s: 'v_expired', caption: 'When the rate runs out' },
      ],
    },
    {
      solves: 'SOLVES P2',
      title: 'Pending is never shown as spendable.',
      body: 'Each wallet splits its balance into Available, Pending and Allocated. Pending money is labelled with words and an icon, never styled like money you can use.',
      insteadOf: 'One balance number.',
      tradeOff: 'Three numbers are more to read than one.',
      howKnow: 'In a test, can people say how much they can spend today, correctly, on the first try?',
      screens: [
        { s: 'v_wallets', caption: 'Three numbers, not one' },
        { s: 'v_home', caption: 'The total, by currency' },
      ],
    },
    {
      solves: 'SOLVES P3',
      title: 'Split with labels, not transfers.',
      body: 'Smart Split tags each payment by your rules, for example 40% essentials, 25% savings, 20% spending and 15% buffer. The rules have to add up to 100%, and the screen says it plainly: “No money moves between accounts.”',
      insteadOf: 'Separate savings pots you transfer money into.',
      tradeOff: 'Labels are softer than locked pots. Nothing stops you spending your savings.',
      howKnow: 'After a month, do people still have their split rules switched on?',
      screens: [
        { s: 'v_editrules', caption: 'Rules must add up to 100%' },
        { s: 'v_splitreview', caption: 'Every payment, split' },
      ],
    },
    {
      solves: 'SOLVES P4',
      title: 'A failure always shows where the money is.',
      body: 'When a transfer fails, Vanta shows the refund, the amount and what happens next. When one wallet doesn’t have enough, it offers to exchange from another instead of just saying no.',
      insteadOf: 'A generic “Transaction failed”.',
      tradeOff: 'More states to design and maintain for every flow.',
      howKnow: 'Support tickets raised after a failed transfer.',
      screens: [
        { s: 'v_failed', caption: 'The refund, shown' },
        { s: 'v_insufficient', caption: 'A way forward' },
      ],
    },
  ],
  edge: {
    title: 'Offline, empty and loading.',
    desc: 'Even when there’s nothing to show, the screen says why and what to do next.',
    screens: [
      { s: 'v_offline', caption: 'Offline' },
      { s: 'v_actempty', caption: 'No activity yet' },
      { s: 'v_loading', caption: 'Loading Home' },
    ],
  },
  system: {
    title: 'Green means money in.',
    desc: 'White cards on a soft grey canvas, one charcoal balance card, and green kept for money arriving, success and progress. Strokes only appear for focus and errors.',
    swatches: [
      { name: 'Canvas', hex: '#F1F1F3', use: 'Background', outlined: true },
      { name: 'Charcoal', hex: '#222222', use: 'Balance card, actions' },
      { name: 'Green', hex: '#27A936', use: 'Money in, success' },
      { name: 'Card', hex: '#FFFFFF', use: 'Borderless surfaces', outlined: true },
    ],
    facts: ['Geist', '93 Iconsax icons', '31 components', 'Light mode only, for now'],
  },
  lookingBack:
    'Two priorities for the next phase. Dark mode is the next foundation for the system. And Smart Split rests on one deliberate bet, that labels beat locked pots, which is the first thing to validate with real freelancers.',
  more: {
    title: 'The rest of Vanta.',
    desc: 'Ten more screens, from the welcome flow to exchange, activity and subscriptions.',
    screens: [
      { s: 'v_welcome', caption: 'Welcome' },
      { s: 'v_insights', caption: 'Insights' },
      { s: 'v_exchange', caption: 'Exchange' },
      { s: 'v_excomplete', caption: 'Exchange complete' },
      { s: 'v_essentials', caption: 'Smart Split' },
      { s: 'v_activity', caption: 'Activity' },
      { s: 'v_txdetail', caption: 'Transaction details' },
      { s: 'v_subs', caption: 'Subscriptions' },
      { s: 'v_request', caption: 'Request payment' },
      { s: 'v_profile', caption: 'Profile' },
    ],
  },
  next: CAMPUS_LIVE ? 'campusshelf' : 'gadar',
};

export const CASE_STUDIES: Record<CaseStudy['slug'], CaseStudy> = { gadar, reva, vanta };

export function getCaseStudy(slug: string | undefined): CaseStudy | undefined {
  return slug && slug in CASE_STUDIES ? CASE_STUDIES[slug as CaseStudy['slug']] : undefined;
}
