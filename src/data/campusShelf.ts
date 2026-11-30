/**
 * CampusShelf case study: a paid client redesign of a live web marketplace. Unlike the three
 * app concepts, it is shown in browser frames and phones side by side, so it has its own page
 * (`src/pages/CampusShelfCase.tsx`). Screens are `src/assets/cs/*.webp`, referenced as 'cs_<name>'.
 */

/**
 * Hidden for now (waiting on the founder's OK). Set to true to bring the case study back: it
 * returns to the Work list as 01, /work/campusshelf works again, and Vanta links on to it.
 */
export const CAMPUS_LIVE = false;

export const CAMPUS = {
  slug: 'campusshelf',
  num: '01',
  name: 'CampusShelf',
  accent: '#880603',
  category: 'CLIENT WORK · MARKETPLACE · WEB',
  desc: 'I redesigned a live campus book marketplace end to end: one account instead of a role picker, one home instead of two, and money you can follow from checkout to payout.',
  meta: [
    ['ROLE', 'Sole product designer, audit to handoff'],
    ['CLIENT', 'CampusShelf, a founder-led marketplace'],
    ['TIMELINE', '5 weeks · Oct – Nov 2026'],
    ['SCOPE', 'Website, web app for 4 roles, admin console'],
  ],
  url: 'campus-shelf.com',
  scale: [
    ['~240', 'screens, each on desktop and mobile'],
    ['16', 'product areas, from checkout to admin'],
    ['4', 'roles: buyers, vendors, riders, admins'],
    ['5', 'weeks from audit to handoff'],
  ],
  short: [
    ['THE PRODUCT', 'A marketplace for academic books. Students, bookshops and publishers sell, buyers order, riders deliver on campus, and one founder runs the whole operation.'],
    ['THE PROBLEM', 'The product worked, but it lost people at every handover: at sign-up, after sign-in, and after payment, where money went in and nothing explained what happened to it.'],
    ['MY ROLE', 'Sole product designer. I audited the live site, made the open product calls, built the design system and designed every flow for four roles on desktop and mobile.'],
    ['THE OUTCOME', 'A build-ready handoff in five weeks: about 240 screens, a spec card beside every one, and a file a solo founder-developer can build from on his own.'],
  ],
  problems: [
    {
      title: 'Choose who you are before you’ve seen a book',
      body: 'Sign-up opened with “Select your role below”, and every role needed its own email. People had to decide before they knew what they were deciding.',
      link: '→ DECISION 01',
    },
    {
      title: 'Two homes, no map',
      body: 'Signed-in buyers landed on a second home that repeated the shop, next to nav items like “Shop Textbooks” that led nowhere new.',
      link: '→ DECISION 02',
    },
    {
      title: 'Money went silent',
      body: 'Checkout took payment and said nothing more. No escrow, no payout timing, no route for an order that went wrong.',
      link: '→ DECISION 03',
    },
    {
      title: 'An admin held together by hand',
      body: 'Tables expanded inline, “Requests” meant two different things, and whole parts of operations had no screens at all.',
      link: '→ THE DETAILS',
    },
  ],
  decisions: [
    {
      solves: 'SOLVES P1',
      title: 'One account. A role is something you do, not who you are.',
      body: 'I replaced the role picker with two account types. A personal account covers buying, selling your old books and delivering, with riding as an “Apply to ride” step inside it rather than a separate identity. Bookshops and publishers get a vendor account.',
      why: 'A role picker asks for commitment before it has shown any value. One email per person also ends duplicate accounts for the same human.',
      tradeOff: 'Riders now pass a review after signing up, one more step before their first delivery. I took that trade: vetting riders is a trust feature anyway.',
      before: { s: 'cs_b_signup', caption: 'Live: pick a role, one email per role' },
      after: { s: 'cs_d_acc', caption: 'Redesign: two ways in, one account' },
    },
    {
      solves: 'SOLVES P2',
      title: 'One signed-in Shop. Every nav item has to earn its place.',
      body: 'The signed-in home was the shop again with a greeting on top. I moved its two useful parts, “Continue reading” and “Trending near you”, into the signed-in Shop, cut the nav to four links and removed everything that didn’t do a job.',
      why: 'The founder named signed-in navigation as the most confusing part of his own product. Removing a layer fixed it faster than polishing one.',
      tradeOff: 'No personalised welcome screen. The shop does the welcoming instead, with your reading and what’s trending nearby at the top.',
      before: { s: 'cs_b_home', caption: 'Live: a second home that repeats the shop' },
      after: { s: 'cs_d_shop', caption: 'Redesign: one Shop that knows you' },
    },
    {
      solves: 'SOLVES P3',
      title: 'Money you can follow, from checkout to payout.',
      body: 'Payment now sits in escrow until the buyer confirms the book arrived. It releases automatically two days after delivery, sellers are paid within 24 hours, and reporting a problem freezes the release until admin decides.',
      why: 'A marketplace sells trust before it sells books. Buyers, sellers and riders each needed one honest answer to the same question: where is my money right now?',
      tradeOff: 'Many more states to design and build: escrow, payouts, refunds and disputes, each seen from three sides. It’s the most expensive call in the file, and the first one I’d defend.',
      before: { s: 'cs_b_checkout', caption: 'Live: pay, then silence' },
      after: { s: 'cs_d_rule7', caption: 'Redesign: held in escrow, release on your say' },
    },
  ],
  rules: [
    'Held in escrow until the buyer confirms',
    'Auto-release 2 days after delivery',
    'Sellers paid within 24 hours',
    'Seller has 24 hours to answer a dispute',
    'Release frozen while a case is open',
    'Vendors can sell without CAC registration',
  ],
  highlights: [
    {
      title: 'Search that adapts to where you are',
      body: 'Anywhere on the site, search opens a panel of books, course codes and sellers. On the Shop page it takes over the shop’s own field and turns the grid into results, so two search boxes never compete.',
      note: 'Prototyped in HTML to get the behaviour right, not just the look.',
      desktop: 'cs_d_search',
      phone: 'cs_m_search',
    },
    {
      title: 'Reviews on the reader’s schedule',
      body: 'Asking at delivery catches people before they’ve opened the book. Reviews wait in a Pending reviews list with no deadline, open in a quick sheet with half-star ratings, and get exactly one reminder.',
      note: 'The pattern Nigerian shoppers already know from Jumia, so there’s nothing to learn.',
      desktop: 'cs_d_pending',
      phone: 'cs_m_rate',
    },
    {
      title: 'An admin console for a team of one',
      body: 'The founder runs operations alone, so the console triages for him. The dashboard leads with what needs attention, orders open in a side panel with the money split, and every action lands in a read-only audit log.',
      note: '“Requests” used to mean two things. Now each has its own name and page.',
      desktop: 'cs_d_admin',
      phone: 'cs_m_admin',
    },
    {
      title: 'Bulk import for real bookshops',
      body: 'Bookshops keep stock in spreadsheets, not forms. Vendors upload the file, covers are matched automatically, rows that need attention are flagged, and one field can be filled for many books at once. On a phone, they photograph the books instead.',
      note: 'Built for shelves of hundreds of books, not one form per title.',
      desktop: 'cs_d_bulk',
      phone: 'cs_m_cam',
    },
  ],
  phone: [
    { s: 'cs_m_home', caption: 'Home' },
    { s: 'cs_m_store', caption: 'Store page' },
    { s: 'cs_m_chk', caption: 'Checkout' },
    { s: 'cs_m_placed', caption: 'Order placed' },
    { s: 'cs_m_sellpub', caption: 'Sell your book' },
  ],
  rider: [
    { s: 'cs_m_ride', caption: 'A new request' },
    { s: 'cs_m_pickup', caption: 'Pickup, with a counter code' },
    { s: 'cs_m_earn', caption: 'Earnings' },
  ],
  swatches: [
    { name: 'Maroon', hex: '#880603', use: 'Brand · the original, kept' },
    { name: 'Amber', hex: '#FA9F1F', use: 'Accent' },
    { name: 'Ink', hex: '#222222', use: 'Text' },
    { name: 'Blush', hex: '#FFEDED', use: 'Brand, subtle', outlined: true },
    { name: 'Line', hex: '#EAEAEA', use: 'Borders', outlined: true },
  ],
  facts: ['Manrope, one family', 'Hugeicons only', 'Fully rounded buttons', '178 colour variables', 'Semantic tokens over primitives', 'One illustration style for empty states'],
  handoff: [
    ['Start here', 'One entry point: every area, its screen ID range and a link to each desktop and mobile frame.'],
    ['A spec card beside every screen', 'What it is, where it’s reached from, where it leads, its other states and notes.'],
    ['A flow map', 'Lanes per role, showing how the screens connect.'],
    ['A changelog and decisions log', 'What changed and why, so nothing gets argued twice.'],
    ['Two prototypes', 'Clickable in Figma, plus an HTML prototype of the shop, search and the buyer view.'],
    ['Fictional data only', 'Every real customer from the live admin was replaced with a fictional one.'],
  ],
  lookingBack:
    'The highest-leverage work on this project wasn’t a screen. It was writing the money rules down before drawing anything, because they shaped nearly every flow that followed. I made the open product calls myself, recorded the reasoning, and settled the rest with the founder in short calls. That is how five weeks covered four roles.',
  measure: 'At launch: sign-up completion, weekly orders and dispute rate, measured against the old build.',
} as const;
