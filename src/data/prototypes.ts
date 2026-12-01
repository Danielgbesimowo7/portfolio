/**
 * Prototype journeys for each case study. Each step is an app screen (by asset name, see
 * src/lib/screens.ts) with one short line in the user's voice. Journeys run in the order a
 * person would meet them, ending with what happens when things go wrong.
 */

/** `tap` is the control on the screen that leads on: [left, top, width, height] in % of the screen */
export type Step = { s: string; caption: string; tap?: [number, number, number, number] };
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
          { s: 'g_home', tap: [34, 91.5, 12, 7], caption: 'Open the app to ideas picked for you and your friends.' },
          { s: 'g_explore', tap: [85, 11.5, 11, 6.5], caption: 'Browse what’s happening around Lagos.' },
          { s: 'g_filters', tap: [37, 90.5, 59, 7.5], caption: 'Narrow it down by budget, area and day.' },
          { s: 'g_exp', tap: [20, 90, 76, 7.5], caption: 'Open one to see the price, the time it takes and who it suits.' },
        ],
      },
      {
        title: 'Turn it into a plan',
        steps: [
          { s: 'g_exp', tap: [20, 90, 76, 7.5], caption: 'Found something good? Tap “Plan this with friends”.' },
          { s: 'g_newplan', tap: [4, 46, 92, 7], caption: 'Give the plan a name. Everything else can come later.' },
          { s: 'g_date', tap: [4, 90, 92, 7.5], caption: 'Pick a day and time. Gadar knows when the place is open.' },
          { s: 'g_invite', tap: [4, 90, 92, 7.5], caption: 'Bring your friends in, or share a link.' },
          { s: 'g_ws3', tap: [52, 90, 44, 7.5], caption: 'One workspace holds the options, the people and the time.' },
        ],
      },
      {
        title: 'Vote and decide',
        steps: [
          { s: 'g_vote', tap: [4, 86, 92, 7], caption: 'Friends vote for their favourite with one tap.' },
          { s: 'g_results', tap: [4, 82, 92, 7], caption: 'The organiser sees the results and makes the call.' },
          { s: 'g_conflict', tap: [4, 88.5, 92, 7.5], caption: 'The winner closes before 2 PM. Gadar catches it now, not at the door.' },
          { s: 'g_confirmed', tap: [28, 91.5, 44, 5.5], caption: 'Moved to 11 AM. It’s a plan, and everyone’s been told.' },
        ],
      },
      {
        title: 'Keep track of plans',
        steps: [
          { s: 'g_planning', tap: [4, 16.5, 28, 6], caption: 'Plans in progress each say what they’re waiting on.' },
          { s: 'g_upcoming', tap: [5, 24, 90, 30], caption: 'Confirmed plans, ready to go.' },
          { s: 'g_wsconf', tap: [0, 10.5, 13, 6], caption: 'Open one: when, where and who’s coming.' },
          { s: 'g_notifs', tap: [1, 10.5, 12, 6], caption: 'Updates when friends join, vote or invite you.' },
        ],
      },
      {
        title: 'When things go wrong',
        steps: [
          { s: 'g_noresults', tap: [30, 67.5, 40, 6], caption: 'No results: a way out, plus what’s popular right now.' },
          { s: 'g_offline', tap: [32, 67.5, 36, 6], caption: 'Offline: your plans are safe and sync when you’re back.' },
          { s: 'g_empty', tap: [24, 72.5, 52, 4.5], caption: 'Nothing planned yet: one clear way to start.' },
          { s: 'g_cancel', tap: [30, 91, 40, 6], caption: 'Cancelling says exactly who will be told.' },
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
          { s: 'r_value1', tap: [80, 86, 14, 8], caption: 'See what Reva does before you hand anything over.' },
          { s: 'r_creator', tap: [4, 88.5, 92, 7.5], caption: 'Tell Reva how you earn.' },
          { s: 'r_connect', tap: [73, 40, 21, 6], caption: 'Connect your platforms one at a time.' },
          { s: 'r_authorize', tap: [4, 84, 92, 7], caption: 'Read-only access, with exactly what Reva will read.' },
          { s: 'r_sync', tap: [20, 16, 60, 28], caption: 'Reva says what it’s doing while your content syncs.' },
        ],
      },
      {
        title: 'Understand your revenue',
        steps: [
          { s: 'r_home', tap: [52, 91, 16, 7], caption: 'Total revenue, and one sentence on why it moved.' },
          { s: 'r_revenue', tap: [7, 18, 28, 6], caption: 'Revenue broken down by source.' },
          { s: 'r_growth', tap: [67, 18, 28, 6], caption: 'Growth momentum and what drove it.' },
          { s: 'r_audience', tap: [53, 77, 42, 10], caption: 'Who’s watching, and who keeps coming back.' },
        ],
      },
      {
        title: 'Know what to post next',
        steps: [
          { s: 'r_actions', tap: [10, 69.5, 80, 6.5], caption: 'Recommendations, ranked by estimated impact.' },
          { s: 'r_rec', tap: [22, 89, 74, 7.5], caption: 'Open one to see the evidence and a short playbook.' },
          { s: 'r_optimize', tap: [64, 22, 28, 6], caption: 'Improve what’s already working.' },
          { s: 'r_repurpose', tap: [28, 91, 16, 7], caption: 'Turn your best posts into new ones.' },
        ],
      },
      {
        title: 'Find your best content',
        steps: [
          { s: 'r_crevenue', tap: [26, 23, 23, 5.5], caption: 'Every post, ranked by the money it made.' },
          { s: 'r_cengage', tap: [4, 46, 92, 9], caption: 'Or by engagement, to see what people love.' },
          { s: 'r_cdetail', tap: [1, 8, 13, 7], caption: 'Open a post: revenue, views and conversion in one place.' },
        ],
      },
      {
        title: 'When a connection fails',
        steps: [
          { s: 'r_failed', tap: [5, 83, 90, 7], caption: 'Instagram refused access: the likely reasons and one clear retry.' },
          { s: 'r_platforms', tap: [79, 44, 15, 6], caption: 'See every platform’s status at a glance.' },
          { s: 'r_manage', tap: [4, 84, 92, 7], caption: 'Sync or disconnect any platform, any time.' },
          { s: 'r_syncempty', tap: [30, 77.5, 40, 6], caption: 'Still syncing? Reva says so instead of showing zeros.' },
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
          { s: 'v_welcome', tap: [4, 81, 92, 7], caption: 'One calm place for money that crosses borders.' },
          { s: 'v_home', tap: [77, 43, 19, 6], caption: 'Every balance and your Smart Split, at a glance.' },
          { s: 'v_wallets', tap: [56, 90, 13, 7], caption: 'Four currencies, with available and pending kept apart.' },
          { s: 'v_insights', tap: [52, 37, 42, 9], caption: 'Where your money came from, and where it went.' },
        ],
      },
      {
        title: 'Send money',
        steps: [
          { s: 'v_newrec', tap: [4, 90, 92, 7], caption: 'Add a recipient. The bank confirms their name first.' },
          { s: 'v_amount', tap: [4, 64, 92, 7], caption: 'Enter an amount and see what they’ll receive.' },
          { s: 'v_review', tap: [4, 86.5, 92, 7], caption: 'Every number before you tap: rate, fee, arrival.' },
          { s: 'v_authorize', tap: [37, 69, 26, 6.5], caption: 'Approve with your PIN or Face ID.' },
          { s: 'v_status', tap: [4, 81, 92, 7], caption: 'Follow it until it lands.' },
        ],
      },
      {
        title: 'Exchange currencies',
        steps: [
          { s: 'v_exchange', tap: [4, 90, 92, 7], caption: 'See the rate, the fee and exactly what you’ll get.' },
          { s: 'v_exreview', tap: [4, 33.5, 92, 6.5], caption: 'The rate is locked for 30 seconds, with a visible timer.' },
          { s: 'v_expired', tap: [4, 90, 92, 7], caption: 'Ran out of time? Get a fresh rate. No penalty, no restart.' },
          { s: 'v_excomplete', tap: [4, 90.5, 92, 6.5], caption: 'Done, with both balances updated.' },
        ],
      },
      {
        title: 'Plan with Smart Split',
        steps: [
          { s: 'v_split', tap: [80, 47, 17, 5.5], caption: 'Every payment splits into what it’s for, automatically.' },
          { s: 'v_editrules', tap: [65, 36, 9, 6], caption: 'Set the percentages. It won’t let you go over 100%.' },
          { s: 'v_splitreview', tap: [4, 90, 92, 7], caption: 'Review a split before it’s confirmed.' },
          { s: 'v_essentials', tap: [4, 38.5, 45, 5.5], caption: 'Spend straight from a category.' },
        ],
      },
      {
        title: 'When things go wrong',
        steps: [
          { s: 'v_insufficient', tap: [4, 58, 92, 5.5], caption: 'Not enough USD? Exchange from GBP without leaving.' },
          { s: 'v_failed', tap: [4, 85, 92, 6.5], caption: 'A failed transfer says why, and that your money is back.' },
          { s: 'v_offline', tap: [4, 91.5, 92, 6.5], caption: 'Offline: last known balances, and money stays put.' },
          { s: 'v_actempty', tap: [5, 44.5, 90, 7], caption: 'No activity yet: one clear next step.' },
        ],
      },
    ],
  },
};
