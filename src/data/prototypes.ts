/**
 * Prototype journeys for each case study. Each step is an app screen (by asset name, see
 * src/lib/screens.ts) with one short line in the user's voice. Journeys run in the order a
 * person would meet them, ending with what happens when things go wrong.
 */

export type Step = { s: string; caption: string };
export type Journey = { title: string; steps: Step[] };
export type Prototype = { name: string; accent: string; dark?: boolean; journeys: Journey[] };

export const PROTOTYPES: Record<'gadar' | 'reva' | 'vanta', Prototype> = {
  gadar: {
    name: 'Gadar',
    accent: '#ff5a43',
    journeys: [
      {
        title: 'Find something to do',
        steps: [
          { s: 'g_home', caption: 'Open the app to ideas picked for you and your friends.' },
          { s: 'g_explore', caption: 'Browse what’s happening around Lagos.' },
          { s: 'g_filters', caption: 'Narrow it down by budget, area and day.' },
          { s: 'g_exp', caption: 'Open one to see the price, the time it takes and who it suits.' },
        ],
      },
      {
        title: 'Turn it into a plan',
        steps: [
          { s: 'g_exp', caption: 'Found something good? Tap “Plan this with friends”.' },
          { s: 'g_newplan', caption: 'Give the plan a name. Everything else can come later.' },
          { s: 'g_date', caption: 'Pick a day and time. Gadar knows when the place is open.' },
          { s: 'g_invite', caption: 'Bring your friends in, or share a link.' },
          { s: 'g_ws3', caption: 'One workspace holds the options, the people and the time.' },
        ],
      },
      {
        title: 'Vote and decide',
        steps: [
          { s: 'g_vote', caption: 'Friends vote for their favourite with one tap.' },
          { s: 'g_results', caption: 'The organiser sees the results and makes the call.' },
          { s: 'g_conflict', caption: 'The winner closes before 2 PM. Gadar catches it now, not at the door.' },
          { s: 'g_confirmed', caption: 'Moved to 11 AM. It’s a plan, and everyone’s been told.' },
        ],
      },
      {
        title: 'Keep track of plans',
        steps: [
          { s: 'g_planning', caption: 'Plans in progress each say what they’re waiting on.' },
          { s: 'g_upcoming', caption: 'Confirmed plans, ready to go.' },
          { s: 'g_wsconf', caption: 'Open one: when, where and who’s coming.' },
          { s: 'g_notifs', caption: 'Updates when friends join, vote or invite you.' },
        ],
      },
      {
        title: 'When things go wrong',
        steps: [
          { s: 'g_noresults', caption: 'No results: a way out, plus what’s popular right now.' },
          { s: 'g_offline', caption: 'Offline: your plans are safe and sync when you’re back.' },
          { s: 'g_empty', caption: 'Nothing planned yet: one clear way to start.' },
          { s: 'g_cancel', caption: 'Cancelling says exactly who will be told.' },
        ],
      },
    ],
  },

  reva: {
    name: 'Reva',
    accent: '#3d7bff',
    dark: true,
    journeys: [
      {
        title: 'Get set up',
        steps: [
          { s: 'r_value1', caption: 'See what Reva does before you hand anything over.' },
          { s: 'r_creator', caption: 'Tell Reva how you earn.' },
          { s: 'r_connect', caption: 'Connect your platforms one at a time.' },
          { s: 'r_authorize', caption: 'Read-only access, with exactly what Reva will read.' },
          { s: 'r_sync', caption: 'Reva says what it’s doing while your content syncs.' },
        ],
      },
      {
        title: 'Understand your revenue',
        steps: [
          { s: 'r_home', caption: 'Total revenue, and one sentence on why it moved.' },
          { s: 'r_revenue', caption: 'Revenue broken down by source.' },
          { s: 'r_growth', caption: 'Growth momentum and what drove it.' },
          { s: 'r_audience', caption: 'Who’s watching, and who keeps coming back.' },
        ],
      },
      {
        title: 'Know what to post next',
        steps: [
          { s: 'r_actions', caption: 'Recommendations, ranked by estimated impact.' },
          { s: 'r_rec', caption: 'Open one to see the evidence and a short playbook.' },
          { s: 'r_optimize', caption: 'Improve what’s already working.' },
          { s: 'r_repurpose', caption: 'Turn your best posts into new ones.' },
        ],
      },
      {
        title: 'Find your best content',
        steps: [
          { s: 'r_crevenue', caption: 'Every post, ranked by the money it made.' },
          { s: 'r_cengage', caption: 'Or by engagement, to see what people love.' },
          { s: 'r_cdetail', caption: 'Open a post: revenue, views and conversion in one place.' },
        ],
      },
      {
        title: 'When a connection fails',
        steps: [
          { s: 'r_failed', caption: 'Instagram refused access: the likely reasons and one clear retry.' },
          { s: 'r_platforms', caption: 'See every platform’s status at a glance.' },
          { s: 'r_manage', caption: 'Sync or disconnect any platform, any time.' },
          { s: 'r_syncempty', caption: 'Still syncing? Reva says so instead of showing zeros.' },
        ],
      },
    ],
  },

  vanta: {
    name: 'Vanta',
    accent: '#27a936',
    journeys: [
      {
        title: 'Get started',
        steps: [
          { s: 'v_welcome', caption: 'One calm place for money that crosses borders.' },
          { s: 'v_home', caption: 'Every balance and your Smart Split, at a glance.' },
          { s: 'v_wallets', caption: 'Four currencies, with available and pending kept apart.' },
          { s: 'v_insights', caption: 'Where your money came from, and where it went.' },
        ],
      },
      {
        title: 'Send money',
        steps: [
          { s: 'v_newrec', caption: 'Add a recipient. The bank confirms their name first.' },
          { s: 'v_amount', caption: 'Enter an amount and see what they’ll receive.' },
          { s: 'v_review', caption: 'Every number before you tap: rate, fee, arrival.' },
          { s: 'v_authorize', caption: 'Approve with your PIN or Face ID.' },
          { s: 'v_status', caption: 'Follow it until it lands.' },
        ],
      },
      {
        title: 'Exchange currencies',
        steps: [
          { s: 'v_exchange', caption: 'See the rate, the fee and exactly what you’ll get.' },
          { s: 'v_exreview', caption: 'The rate is locked for 30 seconds, with a visible timer.' },
          { s: 'v_expired', caption: 'Ran out of time? Get a fresh rate. No penalty, no restart.' },
          { s: 'v_excomplete', caption: 'Done, with both balances updated.' },
        ],
      },
      {
        title: 'Plan with Smart Split',
        steps: [
          { s: 'v_split', caption: 'Every payment splits into what it’s for, automatically.' },
          { s: 'v_editrules', caption: 'Set the percentages. It won’t let you go over 100%.' },
          { s: 'v_splitreview', caption: 'Review a split before it’s confirmed.' },
          { s: 'v_essentials', caption: 'Spend straight from a category.' },
        ],
      },
      {
        title: 'When things go wrong',
        steps: [
          { s: 'v_insufficient', caption: 'Not enough USD? Exchange from GBP without leaving.' },
          { s: 'v_failed', caption: 'A failed transfer says why, and that your money is back.' },
          { s: 'v_offline', caption: 'Offline: last known balances, and money stays put.' },
          { s: 'v_actempty', caption: 'No activity yet: one clear next step.' },
        ],
      },
    ],
  },
};
