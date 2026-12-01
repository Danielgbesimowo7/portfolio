/**
 * Prototype journeys: the core flows of each product, in the order a person meets them.
 *
 * Each step is an app screen (asset name, see src/lib/screens.ts) with:
 * - `caption`: one short line in the user's voice
 * - `tap`: the control that leads on, [left, top, width, height] in % of the screen, plus an
 *   optional corner radius in design px for rounded rectangles (pills and circles need none)
 * - `enter`: how the screen arrives, like the real app would animate it
 *     push  a new page slides in from the right (the default)
 *     sheet a bottom sheet slides up over the dimmed screen; `y` is where the sheet starts (%)
 *     tab   the content under fixed tabs swaps in, rows staggered; `y` is where content starts,
 *           `nav` keeps the bottom tab bar still
 *     pop   a result screen builds up row by row
 */

export type Enter = { kind: 'push' | 'sheet' | 'tab' | 'pop'; y?: number; nav?: boolean };
export type Step = { s: string; caption: string; tap?: [number, number, number, number, number?]; enter?: Enter };
export type Journey = { title: string; steps: Step[] };
export type Prototype = { name: string; accent: string; dark?: boolean; journeys: Journey[] };

const push: Enter = { kind: 'push' };
const pop: Enter = { kind: 'pop' };
const sheet = (y: number): Enter => ({ kind: 'sheet', y });
const tab = (y: number, nav = false): Enter => ({ kind: 'tab', y, nav });

export const PROTOTYPES: Record<'gadar' | 'reva' | 'vanta', Prototype> = {
  gadar: {
    name: 'Gadar',
    accent: '#ff5a43',
    journeys: [
      {
        title: 'Find something to do',
        steps: [
          { s: 'g_home', tap: [35.5, 91.2, 8.5, 4.8, 10], caption: 'Home suggests things to do with your friends.' },
          { s: 'g_explore', enter: tab(0, true), tap: [86.0, 12.7, 8.3, 4.8, 10], caption: 'Explore what’s on around Lagos.' },
          { s: 'g_filters', enter: sheet(37), tap: [35.8, 89.8, 60.9, 7.4], caption: 'Filter by budget, area and day.' },
          { s: 'g_exp', enter: push, tap: [18.6, 88.5, 78.4, 7.9], caption: 'Price, time and who it suits, at a glance.' },
        ],
      },
      {
        title: 'Plan it with friends',
        steps: [
          { s: 'g_newplan', enter: push, tap: [3.6, 46.3, 92.8, 6.6, 12], caption: 'Name the plan. Everything else can wait.' },
          { s: 'g_date', enter: sheet(44), tap: [3.0, 88.5, 94.2, 8.0], caption: 'Pick a time. Gadar knows when the place is open.' },
          { s: 'g_invite', enter: sheet(16), tap: [2.8, 88.5, 94.4, 8.0], caption: 'Invite friends, or share a link.' },
          { s: 'g_ws3', enter: push, tap: [50.5, 88.5, 46.3, 7.4], caption: 'One workspace: the options, the time and the people.' },
        ],
      },
      {
        title: 'Vote and decide',
        steps: [
          { s: 'g_vote', enter: push, tap: [2.6, 85.5, 94.7, 8.0], caption: 'Friends vote with one tap.' },
          { s: 'g_results', enter: tab(17), tap: [2.8, 81.7, 94.4, 7.9], caption: 'The results guide you. You make the call.' },
          { s: 'g_conflict', enter: sheet(40), tap: [3.0, 86.3, 94.2, 6.9], caption: 'It closes before 2 PM. Gadar catches it now, not at the door.' },
          { s: 'g_confirmed', enter: pop, tap: [31.0, 88.8, 38.0, 4.4], caption: 'Moved to 11 AM. It’s a plan, and everyone’s told.' },
        ],
      },
      {
        title: 'Keep track of plans',
        steps: [
          { s: 'g_planning', enter: push, tap: [4.5, 14.3, 29.0, 5.2], caption: 'Each plan says what it’s waiting on.' },
          { s: 'g_upcoming', enter: tab(24, true), tap: [4.9, 21.8, 90.0, 24.0], caption: 'Confirmed plans, ready to go.' },
          { s: 'g_wsconf', enter: push, tap: [1.6, 8.2, 6.4, 4.4], caption: 'When, where and who’s coming.' },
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
        title: 'Connect your accounts',
        steps: [
          { s: 'r_value1', tap: [77.9, 87.9, 16.5, 7.6], caption: 'See what Reva does before you hand anything over.' },
          { s: 'r_creator', enter: push, tap: [4.3, 88.4, 91.1, 7.2], caption: 'Tell Reva how you earn.' },
          { s: 'r_connect', enter: push, tap: [71.0, 41.0, 21.1, 4.3], caption: 'Connect platforms one at a time.' },
          { s: 'r_authorize', enter: sheet(35), tap: [4.3, 83.7, 91.1, 7.2], caption: 'Read-only access, with exactly what Reva will read.' },
          { s: 'r_sync', enter: pop, tap: [17.8, 15.4, 64.4, 29.8], caption: 'Reva says what it’s doing while it syncs.' },
        ],
      },
      {
        title: 'See what’s earning',
        steps: [
          { s: 'r_home', enter: pop, tap: [52.5, 90.8, 15.0, 7.0], caption: 'Total revenue, and one sentence on why it moved.' },
          { s: 'r_revenue', enter: tab(0, true), tap: [9.2, 19.0, 22.0, 5.0], caption: 'Revenue broken down by source.' },
          { s: 'r_growth', enter: tab(24, true), tap: [68.3, 19.0, 22.0, 5.0], caption: 'What drove your growth.' },
          { s: 'r_audience', enter: tab(24, true), tap: [53.5, 76.8, 41.5, 10.5], caption: 'Who’s watching, and who keeps coming back.' },
        ],
      },
      {
        title: 'Know what to post next',
        steps: [
          { s: 'r_actions', enter: push, tap: [10.0, 69.4, 80.0, 4.4, 10], caption: 'Recommendations, ranked by estimated impact.' },
          { s: 'r_rec', enter: push, tap: [21.1, 89.3, 74.3, 7.2], caption: 'The evidence behind it, and a short playbook.' },
        ],
      },
      {
        title: 'Find your best posts',
        steps: [
          { s: 'r_crevenue', enter: tab(0, true), tap: [26.3, 23.4, 22.0, 4.3], caption: 'Every post, ranked by the money it made.' },
          { s: 'r_cengage', enter: tab(31, true), tap: [4.0, 46.0, 92.0, 9.0], caption: 'Or by engagement, to see what people love.' },
          { s: 'r_cdetail', enter: push, tap: [4.3, 6.9, 11.5, 5.3], caption: 'Revenue, views and conversion for one post.' },
        ],
      },
    ],
  },

  vanta: {
    name: 'Vanta',
    accent: '#27a936',
    journeys: [
      {
        title: 'Send money abroad',
        steps: [
          { s: 'v_home', tap: [32.1, 33.7, 13.3, 5.4], caption: 'Every balance at a glance. Tap Send.' },
          { s: 'v_newrec', enter: push, tap: [4.0, 91.1, 91.9, 6.5], caption: 'The bank confirms the recipient’s name first.' },
          { s: 'v_amount', enter: push, tap: [4.0, 63.2, 91.9, 6.5], caption: 'See what they’ll receive as you type.' },
          { s: 'v_review', enter: push, tap: [4.0, 86.2, 91.9, 6.5], caption: 'Every number before you tap: rate, fee, arrival.' },
          { s: 'v_authorize', enter: sheet(47), tap: [37.0, 69.0, 26.0, 6.5, 10], caption: 'Approve with your PIN.' },
          { s: 'v_status', enter: pop, tap: [4.0, 81.9, 91.9, 6.5], caption: 'Follow it until it lands.' },
        ],
      },
      {
        title: 'Exchange currencies',
        steps: [
          { s: 'v_home', enter: pop, tap: [54.2, 33.7, 13.3, 5.4], caption: 'From home, tap Exchange.' },
          { s: 'v_exchange', enter: push, tap: [4.0, 89.2, 91.9, 6.5], caption: 'The rate, the fee and exactly what you’ll get.' },
          { s: 'v_exreview', enter: push, tap: [4.0, 86.5, 91.9, 6.2], caption: 'The rate is locked for 30 seconds, with a visible timer.' },
          { s: 'v_excomplete', enter: pop, tap: [4.0, 81.9, 91.9, 6.5], caption: 'Done, with both balances updated.' },
        ],
      },
      {
        title: 'Split a payment',
        steps: [
          { s: 'v_home', enter: pop, tap: [76.0, 33.7, 13.3, 5.4], caption: 'Tap Split to plan what each payment is for.' },
          { s: 'v_split', enter: push, tap: [74.5, 48.3, 22.0, 4.3], caption: 'Every payment splits into categories, automatically.' },
          { s: 'v_editrules', enter: push, tap: [63.0, 34.2, 6.6, 5.2], caption: 'Set the percentages. It won’t let you go over 100%.' },
          { s: 'v_splitreview', enter: push, tap: [4.0, 89.2, 91.9, 6.5], caption: 'Review the split before it’s confirmed.' },
          { s: 'v_essentials', enter: push, tap: [4.0, 36.9, 45.0, 4.5], caption: 'Spend straight from a category.' },
        ],
      },
      {
        title: 'Check your money',
        steps: [
          { s: 'v_home', enter: pop, tap: [77.0, 45.1, 19.0, 4.6], caption: 'Tap Manage to see every wallet.' },
          { s: 'v_wallets', enter: push, tap: [56.0, 90.0, 13.0, 7.0], caption: 'Available and pending, always kept apart.' },
          { s: 'v_insights', enter: tab(0, true), tap: [53.0, 37.0, 39.0, 6.0, 12], caption: 'Where your money came from, and where it went.' },
        ],
      },
    ],
  },
};
