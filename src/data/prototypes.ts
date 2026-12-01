/**
 * Prototype journeys: the core flows of each product, in the order a person meets them.
 *
 * Each step is an app screen (asset name, see src/lib/screens.ts) with:
 * - `caption`: one short line in the user's voice
 * - `tap`: the control that leads on, [left, top, width, height] in % of the screen
 * - `enter`: how the screen arrives, like the real app would animate it
 *     push  a new page slides in from the right (the default)
 *     sheet a bottom sheet slides up over the dimmed screen; `y` is where the sheet starts (%)
 *     tab   the content under fixed tabs swaps in, rows staggered; `y` is where content starts,
 *           `nav` keeps the bottom tab bar still
 *     pop   a result screen builds up row by row
 */

export type Enter = { kind: 'push' | 'sheet' | 'tab' | 'pop'; y?: number; nav?: boolean };
export type Step = { s: string; caption: string; tap?: [number, number, number, number]; enter?: Enter };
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
          { s: 'g_home', tap: [34, 91.5, 12, 7], caption: 'Home suggests things to do with your friends.' },
          { s: 'g_explore', enter: tab(0, true), tap: [85, 11.5, 11, 6.5], caption: 'Explore what’s on around Lagos.' },
          { s: 'g_filters', enter: sheet(37), tap: [37, 90.5, 59, 7.5], caption: 'Filter by budget, area and day.' },
          { s: 'g_exp', enter: push, tap: [20, 90, 76, 7.5], caption: 'Price, time and who it suits, at a glance.' },
        ],
      },
      {
        title: 'Plan it with friends',
        steps: [
          { s: 'g_newplan', enter: push, tap: [4, 46, 92, 7], caption: 'Name the plan. Everything else can wait.' },
          { s: 'g_date', enter: sheet(44), tap: [4, 90, 92, 7.5], caption: 'Pick a time. Gadar knows when the place is open.' },
          { s: 'g_invite', enter: sheet(16), tap: [4, 90, 92, 7.5], caption: 'Invite friends, or share a link.' },
          { s: 'g_ws3', enter: push, tap: [52, 90, 44, 7.5], caption: 'One workspace: the options, the time and the people.' },
        ],
      },
      {
        title: 'Vote and decide',
        steps: [
          { s: 'g_vote', enter: push, tap: [4, 86, 92, 7], caption: 'Friends vote with one tap.' },
          { s: 'g_results', enter: tab(17), tap: [4, 82, 92, 7], caption: 'The results guide you. You make the call.' },
          { s: 'g_conflict', enter: sheet(40), tap: [4, 88.5, 92, 7.5], caption: 'It closes before 2 PM. Gadar catches it now, not at the door.' },
          { s: 'g_confirmed', enter: pop, tap: [28, 91.5, 44, 5.5], caption: 'Moved to 11 AM. It’s a plan, and everyone’s told.' },
        ],
      },
      {
        title: 'Keep track of plans',
        steps: [
          { s: 'g_planning', enter: push, tap: [4, 16.5, 28, 6], caption: 'Each plan says what it’s waiting on.' },
          { s: 'g_upcoming', enter: tab(24, true), tap: [5, 24, 90, 30], caption: 'Confirmed plans, ready to go.' },
          { s: 'g_wsconf', enter: push, tap: [0, 10.5, 13, 6], caption: 'When, where and who’s coming.' },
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
          { s: 'r_value1', tap: [80, 86, 14, 8], caption: 'See what Reva does before you hand anything over.' },
          { s: 'r_creator', enter: push, tap: [4, 88.5, 92, 7.5], caption: 'Tell Reva how you earn.' },
          { s: 'r_connect', enter: push, tap: [73, 40, 21, 6], caption: 'Connect platforms one at a time.' },
          { s: 'r_authorize', enter: sheet(35), tap: [4, 84, 92, 7], caption: 'Read-only access, with exactly what Reva will read.' },
          { s: 'r_sync', enter: pop, tap: [20, 16, 60, 28], caption: 'Reva says what it’s doing while it syncs.' },
        ],
      },
      {
        title: 'See what’s earning',
        steps: [
          { s: 'r_home', enter: pop, tap: [52, 91, 16, 7], caption: 'Total revenue, and one sentence on why it moved.' },
          { s: 'r_revenue', enter: tab(0, true), tap: [7, 18, 28, 6], caption: 'Revenue broken down by source.' },
          { s: 'r_growth', enter: tab(24, true), tap: [67, 18, 28, 6], caption: 'What drove your growth.' },
          { s: 'r_audience', enter: tab(24, true), tap: [53, 77, 42, 10], caption: 'Who’s watching, and who keeps coming back.' },
        ],
      },
      {
        title: 'Know what to post next',
        steps: [
          { s: 'r_actions', enter: push, tap: [10, 69.5, 80, 6.5], caption: 'Recommendations, ranked by estimated impact.' },
          { s: 'r_rec', enter: push, tap: [22, 89, 74, 7.5], caption: 'The evidence behind it, and a short playbook.' },
        ],
      },
      {
        title: 'Find your best posts',
        steps: [
          { s: 'r_crevenue', enter: tab(0, true), tap: [26, 23, 23, 5.5], caption: 'Every post, ranked by the money it made.' },
          { s: 'r_cengage', enter: tab(31, true), tap: [4, 46, 92, 9], caption: 'Or by engagement, to see what people love.' },
          { s: 'r_cdetail', enter: push, tap: [1, 8, 13, 7], caption: 'Revenue, views and conversion for one post.' },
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
          { s: 'v_home', tap: [32, 36, 13, 8], caption: 'Every balance at a glance. Tap Send.' },
          { s: 'v_newrec', enter: push, tap: [4, 90, 92, 7], caption: 'The bank confirms the recipient’s name first.' },
          { s: 'v_amount', enter: push, tap: [4, 64, 92, 7], caption: 'See what they’ll receive as you type.' },
          { s: 'v_review', enter: push, tap: [4, 86.5, 92, 7], caption: 'Every number before you tap: rate, fee, arrival.' },
          { s: 'v_authorize', enter: sheet(47), tap: [37, 69, 26, 6.5], caption: 'Approve with your PIN.' },
          { s: 'v_status', enter: pop, tap: [4, 81, 92, 7], caption: 'Follow it until it lands.' },
        ],
      },
      {
        title: 'Exchange currencies',
        steps: [
          { s: 'v_home', enter: pop, tap: [55, 36, 13, 8], caption: 'From home, tap Exchange.' },
          { s: 'v_exchange', enter: push, tap: [4, 90, 92, 7], caption: 'The rate, the fee and exactly what you’ll get.' },
          { s: 'v_exreview', enter: push, tap: [4, 88.5, 92, 7], caption: 'The rate is locked for 30 seconds, with a visible timer.' },
          { s: 'v_excomplete', enter: pop, tap: [4, 81, 92, 7], caption: 'Done, with both balances updated.' },
        ],
      },
      {
        title: 'Split a payment',
        steps: [
          { s: 'v_home', enter: pop, tap: [77, 36, 13, 8], caption: 'Tap Split to plan what each payment is for.' },
          { s: 'v_split', enter: push, tap: [80, 47, 17, 5.5], caption: 'Every payment splits into categories, automatically.' },
          { s: 'v_editrules', enter: push, tap: [65, 36, 9, 6], caption: 'Set the percentages. It won’t let you go over 100%.' },
          { s: 'v_splitreview', enter: push, tap: [4, 90, 92, 7], caption: 'Review the split before it’s confirmed.' },
          { s: 'v_essentials', enter: push, tap: [4, 38.5, 45, 5.5], caption: 'Spend straight from a category.' },
        ],
      },
      {
        title: 'Check your money',
        steps: [
          { s: 'v_home', enter: pop, tap: [77, 43, 19, 6], caption: 'Tap Manage to see every wallet.' },
          { s: 'v_wallets', enter: push, tap: [56, 90, 13, 7], caption: 'Available and pending, always kept apart.' },
          { s: 'v_insights', enter: tab(0, true), tap: [52, 37, 42, 9], caption: 'Where your money came from, and where it went.' },
        ],
      },
    ],
  },
};
