/* ── Guestbook API (Vercel Function) ─────────────────────────────────────
 * GET  /api/guestbook  → { configured, total, entries: Entry[] }   (newest first, up to 60)
 * POST /api/guestbook  { name, note, color, website? } → { entry }
 *
 * Storage is Upstash Redis over its REST API, so no SDK is needed. Connect it in Vercel:
 * Project → Storage → Upstash for Redis → Connect. That adds KV_REST_API_URL and
 * KV_REST_API_TOKEN (UPSTASH_REDIS_REST_* names work too). Without them, GET reports
 * `configured: false` and POST returns 503, and the page shows the guestbook as not open yet.
 *
 * Because anyone can post, input is kept small and plain: short name and note, no links,
 * a hidden "website" field that only bots fill in, and at most 3 notes per visitor per
 * 10 minutes. Visitors are identified only by a hash of their IP, which expires; the raw
 * IP is never stored.
 */

declare const process: { env: Record<string, string | undefined> };

type Entry = { id: string; name: string; note: string; color: string; at: number };

const KEY = 'guestbook';
const MAX_KEEP = 500;
const COLORS = ['#f24800', '#0d99ff', '#1fa35b', '#9747ff', '#111111'];
const LINK = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|io|xyz|ru|co|app|link|me)\b)/i;

const url = () => process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

async function redis<T = unknown>(cmd: (string | number)[]): Promise<T> {
  const res = await fetch(url()!, { method: 'POST', headers: { Authorization: `Bearer ${token()}` }, body: JSON.stringify(cmd) });
  const data = (await res.json()) as { result?: T; error?: string };
  if (!res.ok || data.error) throw new Error(data.error || `Redis ${res.status}`);
  return data.result as T;
}

/** control characters, zero-width marks and bidi overrides, built from code points so the source stays plain ASCII */
const INVISIBLE = new RegExp(
  `[${[
    [0x00, 0x1f],
    [0x7f, 0x9f],
    [0x200b, 0x200f],
    [0x2028, 0x202e],
  ]
    .map(([a, b]) => `${String.fromCharCode(a)}-${String.fromCharCode(b)}`)
    .join('')}]`,
  'g',
);

/** plain, single-line text: no control characters, collapsed spaces, trimmed to a length */
const clean = (v: unknown, max: number) =>
  String(v ?? '')
    .replace(INVISIBLE, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);

async function hashIp(req: Request) {
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || req.headers.get('x-real-ip') || 'unknown';
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`guestbook:${ip}`));
  return [...new Uint8Array(buf)].slice(0, 12).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function GET() {
  if (!url() || !token()) return json({ configured: false, total: 0, entries: [] });
  try {
    const [raw, total] = await Promise.all([redis<string[]>(['LRANGE', KEY, 0, 59]), redis<number>(['LLEN', KEY])]);
    const entries = raw.flatMap((r) => {
      try {
        return [JSON.parse(r) as Entry];
      } catch {
        return [];
      }
    });
    return json({ configured: true, total, entries });
  } catch {
    return json({ error: 'The guestbook is unavailable right now.' }, 502);
  }
}

export async function POST(req: Request) {
  if (!url() || !token()) return json({ error: 'The guestbook isn’t open yet.' }, 503);

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return json({ error: 'Something went wrong. Try again?' }, 400);
  }

  const name = clean(body.name, 24);
  const note = clean(body.note, 90);
  const color = COLORS.includes(String(body.color)) ? String(body.color) : COLORS[0];

  // bots fill in every field; people never see this one. Pretend it worked.
  if (clean(body.website, 100)) return json({ entry: { id: 'ok', name, note, color, at: Date.now() } }, 201);

  if (!name) return json({ error: 'Add your name so I know who stopped by.' }, 400);
  if (LINK.test(name) || LINK.test(note)) return json({ error: 'No links, please. Just a name and a note.' }, 400);

  try {
    const who = await hashIp(req);
    const count = await redis<number>(['INCR', `guestbook:rl:${who}`]);
    if (count === 1) await redis(['EXPIRE', `guestbook:rl:${who}`, 600]);
    if (count > 3) return json({ error: 'You’ve left a few notes already. Thank you! Try again later.' }, 429);

    const entry: Entry = { id: crypto.randomUUID(), name, note, color, at: Date.now() };
    await redis(['LPUSH', KEY, JSON.stringify(entry)]);
    await redis(['LTRIM', KEY, 0, MAX_KEEP - 1]);
    return json({ entry }, 201);
  } catch {
    return json({ error: 'The guestbook is unavailable right now.' }, 502);
  }
}
