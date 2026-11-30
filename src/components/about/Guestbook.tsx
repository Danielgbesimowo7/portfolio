import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { dur, ease } from '../../lib/motion';

/* ── Guestbook: sign the canvas ───────────────────────────────────────────
 * Visitors leave their name and a short note, which appears as a Figma-style comment pin on
 * the wall. Notes are saved by /api/guestbook (a Vercel Function backed by Upstash Redis),
 * so Daniel can see who stopped by and later visitors see who came before them.
 *
 * States: loading → open (store connected) or closed (not set up yet, or unreachable).
 * In local development there is no API, so it runs a demo that keeps notes in this browser.
 * The visitor's own notes are remembered on their device so their pin is marked "You".
 */

type Entry = { id: string; name: string; note: string; color: string; at: number };
type Phase = 'loading' | 'open' | 'closed' | 'demo';

const COLORS = ['#f24800', '#0d99ff', '#1fa35b', '#9747ff', '#111111'];
const MINE = 'guestbook:mine';
const DEMO = 'guestbook:demo';
const SHOW = 6;

const ago = (t: number) => {
  const s = Math.max(1, Math.round((Date.now() - t) / 1000));
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 86400 * 7) return `${Math.floor(s / 86400)}d ago`;
  return new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
};

const readJSON = <T,>(key: string, fallback: T): T => {
  try {
    return JSON.parse(localStorage.getItem(key) || '') as T;
  } catch {
    return fallback;
  }
};

/** a stable, slightly scattered spot on the wall for the n-th newest note */
const spot = (n: number) => {
  const col = n % 2;
  const row = Math.floor(n / 2);
  const jx = ((n * 37) % 9) - 4;
  const jy = ((n * 53) % 11) - 5;
  return { left: `calc(${col * 50}% + ${10 + jx}px)`, top: `calc(${row * 33.3}% + ${12 + jy}px)`, rotate: ((n * 29) % 5) - 2 };
};

function Pin({ e, mine, n, wall }: { e: Entry; mine: boolean; n: number; wall: boolean }) {
  const s = spot(n);
  return (
    <motion.li
      layout
      initial={{ opacity: 0, scale: 0.6, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0, rotate: wall ? s.rotate : 0 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ type: 'spring', stiffness: 380, damping: 24 }}
      className={wall ? 'absolute w-[46%]' : 'relative'}
      style={wall ? { left: s.left, top: s.top } : undefined}
    >
      <div className="flex items-start gap-2">
        <span
          aria-hidden
          className="grid size-7 shrink-0 place-items-center rounded-full rounded-bl-[4px] text-[12px] font-semibold text-white shadow-[0_4px_10px_-4px_rgba(0,0,0,0.35)]"
          style={{ backgroundColor: e.color }}
        >
          {e.name.slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0 rounded-[12px] rounded-tl-[4px] border border-line bg-white px-3 py-2 shadow-[0_8px_20px_-14px_rgba(0,0,0,0.35)]">
          <p className="flex items-center gap-1.5 text-[12px] font-semibold leading-tight text-text">
            <span className="truncate">{e.name}</span>
            {mine && <span className="shrink-0 rounded-full bg-select px-1.5 py-px text-[9px] font-medium text-white">You</span>}
          </p>
          {e.note && <p className="mt-0.5 break-words text-[12px] leading-snug text-sub">{e.note}</p>}
          <p className="mt-1 font-gmono text-[9px] text-hint">{ago(e.at)}</p>
        </div>
      </div>
    </motion.li>
  );
}

export function Guestbook({ canvas }: { canvas: boolean }) {
  const [phase, setPhase] = useState<Phase>('loading');
  const [entries, setEntries] = useState<Entry[]>([]);
  const [total, setTotal] = useState(0);
  const [mine, setMine] = useState<string[]>(() => readJSON<string[]>(MINE, []));
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [color, setColor] = useState(COLORS[0]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const honey = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let live = true;
    fetch('/api/guestbook', { headers: { accept: 'application/json' } })
      .then(async (r) => {
        const isJson = (r.headers.get('content-type') || '').includes('application/json');
        if (!isJson) throw new Error('no api');
        const data = (await r.json()) as { configured?: boolean; total?: number; entries?: Entry[] };
        if (!live) return;
        if (r.ok && data.configured) {
          setEntries(data.entries ?? []);
          setTotal(data.total ?? 0);
          setPhase('open');
        } else setPhase('closed');
      })
      .catch(() => {
        if (!live) return;
        // local development has no API: run a demo that keeps notes in this browser
        if (import.meta.env.DEV) {
          const demo = readJSON<Entry[]>(DEMO, []);
          setEntries(demo);
          setTotal(demo.length);
          setPhase('demo');
        } else setPhase('closed');
      });
    return () => {
      live = false;
    };
  }, []);

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (busy) return;
    if (!name.trim()) return setMsg({ ok: false, text: 'Add your name so I know who stopped by.' });
    setBusy(true);
    setMsg(null);
    try {
      let entry: Entry;
      if (phase === 'demo') {
        entry = { id: crypto.randomUUID(), name: name.trim().slice(0, 24), note: note.trim().slice(0, 90), color, at: Date.now() };
        localStorage.setItem(DEMO, JSON.stringify([entry, ...entries].slice(0, 50)));
      } else {
        const r = await fetch('/api/guestbook', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ name, note, color, website: honey.current?.value ?? '' }),
        });
        const data = (await r.json().catch(() => ({}))) as { entry?: Entry; error?: string };
        if (!r.ok || !data.entry) throw new Error(data.error || 'Something went wrong. Try again?');
        entry = data.entry;
      }
      setEntries((list) => [entry, ...list]);
      setTotal((t) => t + 1);
      const next = [entry.id, ...mine].slice(0, 20);
      setMine(next);
      localStorage.setItem(MINE, JSON.stringify(next));
      setMsg({ ok: true, text: `Pinned. Thanks for stopping by, ${entry.name.split(' ')[0]}!` });
      setName('');
      setNote('');
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : 'Something went wrong. Try again?' });
    } finally {
      setBusy(false);
    }
  };

  const shown = entries.slice(0, SHOW);
  const signed = mine.length > 0;
  const field =
    'h-11 min-w-0 rounded-full border border-line bg-white px-4 text-[14px] text-text outline-none transition-colors placeholder:text-hint focus:border-select @[600px]:h-12 @[600px]:text-[15px]';

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <p className="font-gmono text-[11px] tracking-[0.06em] text-hint @[600px]:text-[13px]">GUESTBOOK</p>
        {(phase === 'open' || phase === 'demo') && (
          <p className="rounded-full border border-line bg-white px-3 py-1 font-gmono text-[11px] text-sub">
            {total} {total === 1 ? 'person has' : 'people have'} signed
          </p>
        )}
      </div>
      <p className="mt-2 text-[22px] font-medium leading-[1.15] tracking-[-0.03em] text-text @[600px]:text-[30px]">
        {signed ? 'Thanks for signing.' : 'Sign the canvas before you go.'}
      </p>

      {/* the wall of notes */}
      <div
        className={`relative mt-5 rounded-[18px] border border-line bg-[#fbfbfa] bg-[radial-gradient(#e4e4e1_1px,transparent_1px)] bg-[length:16px_16px] ${
          canvas ? 'h-[300px] overflow-hidden' : 'p-4'
        }`}
      >
        {phase === 'loading' && <p className="p-6 font-gmono text-[11px] text-hint">Loading notes…</p>}
        {phase === 'closed' && (
          <p className="p-6 text-[14px] leading-relaxed text-sub">
            The guestbook opens soon. Until then, <span className="text-text">say hi by email</span>.
          </p>
        )}
        {(phase === 'open' || phase === 'demo') && shown.length === 0 && (
          <p className="p-6 text-[14px] text-sub">No notes yet. Be the first to sign.</p>
        )}
        <ul className={canvas ? 'contents' : 'flex flex-col gap-3'}>
          <AnimatePresence initial={false}>
            {shown.map((e, n) => (
              <Pin key={e.id} e={e} n={n} wall={canvas} mine={mine.includes(e.id)} />
            ))}
          </AnimatePresence>
        </ul>
      </div>

      {/* sign it */}
      {(phase === 'open' || phase === 'demo') && (
        <form onSubmit={submit} className="mt-4" aria-label="Sign the guestbook">
          <div className="flex flex-col gap-2 @[600px]:flex-row">
            <label className="sr-only" htmlFor="gb-name">
              Your name
            </label>
            <input id="gb-name" className={`${field} @[600px]:w-[38%]`} placeholder="Your name" maxLength={24} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
            <label className="sr-only" htmlFor="gb-note">
              A short note
            </label>
            <input id="gb-note" className={`${field} @[600px]:flex-1`} placeholder="A short note (optional)" maxLength={90} value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
          {/* bots fill this in; people never see it */}
          <input ref={honey} name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] size-px opacity-0" />
          <div className="mt-3 flex items-center justify-between gap-3">
            <div role="radiogroup" aria-label="Pin colour" className="flex gap-1.5">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  role="radio"
                  aria-checked={color === c}
                  aria-label={`Colour ${c}`}
                  onClick={() => setColor(c)}
                  className={`size-6 rounded-full border-2 transition-transform ${color === c ? 'scale-110 border-text' : 'border-white'}`}
                  style={{ backgroundColor: c, boxShadow: '0 0 0 1px #e8e8e6' }}
                />
              ))}
            </div>
            <button
              type="submit"
              disabled={busy}
              className="h-11 shrink-0 rounded-full bg-text px-5 text-[14px] font-medium text-white transition-transform active:scale-[0.97] disabled:opacity-60 @[600px]:h-12 @[600px]:px-6 @[600px]:text-[15px]"
            >
              {busy ? 'Pinning…' : 'Pin it'}
            </button>
          </div>
          <div className="mt-2 min-h-[20px]" aria-live="polite">
            <AnimatePresence mode="wait">
              {msg && (
                <motion.p
                  key={msg.text}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: dur.fast, ease }}
                  className={`text-[13px] ${msg.ok ? 'text-live' : 'text-brand'}`}
                >
                  {msg.text}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
          {phase === 'demo' && <p className="font-gmono text-[10px] text-hint">DEMO MODE · notes stay in this browser until the store is connected</p>}
        </form>
      )}
    </div>
  );
}
