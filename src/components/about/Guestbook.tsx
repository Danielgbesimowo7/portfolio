import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import { dur, ease } from '../../lib/motion';

/* ── Guestbook: a wall of pinned notes ────────────────────────────────────
 * Visitors write on a blank note (name + a short line), pick a pin colour and pin it to the
 * wall, where it joins the notes left by people before them. Notes are saved by
 * /api/guestbook (a Vercel Function backed by Upstash Redis).
 *
 * States: loading → open (store connected) or closed (not set up yet, or unreachable).
 * In local development there is no API, so it runs a demo that keeps notes in this browser.
 * The visitor's own notes are remembered on their device so their note is marked "You".
 */

type Entry = { id: string; name: string; note: string; color: string; at: number };
type Phase = 'loading' | 'open' | 'closed' | 'demo';

const COLORS = ['#f24800', '#0d99ff', '#9747ff', '#1fa35b', '#111111'];
const MINE = 'guestbook:mine';
const DEMO = 'guestbook:demo';
const SHOW = 6;
const NOTE_MAX = 90;

const tint = (c: string, p: number) => `color-mix(in srgb, ${c} ${p}%, white)`;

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

/* where each note hangs on the desktop wall: a snake through 3 columns × 2 rows, like a corkboard */
const SLOTS = [
  { col: 0, top: 0, rot: -3 },
  { col: 1, top: 44, rot: 2.5 },
  { col: 2, top: 6, rot: -1.5 },
  { col: 2, top: 318, rot: 2 },
  { col: 1, top: 350, rot: -2.5 },
  { col: 0, top: 300, rot: 3 },
];
const WALL_H = 600;
const COL_W = 30; // % of the wall
const colLeft = (col: number) => col * 35;

/** a glossy push pin */
function Pin({ color, drop = false }: { color: string; drop?: boolean }) {
  return (
    <motion.span
      aria-hidden
      initial={drop ? { y: -26, opacity: 0, scale: 1.3 } : false}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 520, damping: 18, delay: drop ? 0.18 : 0 }}
      className="absolute left-1/2 top-0 z-10 -ml-[11px] -mt-[9px] block size-[22px] rounded-full @[600px]:-ml-[14px] @[600px]:-mt-[12px] @[600px]:size-[28px]"
      style={{
        background: `radial-gradient(circle at 34% 30%, ${tint(color, 45)} 0 14%, ${color} 46%, color-mix(in srgb, ${color} 70%, black) 100%)`,
        boxShadow: `0 7px 12px -4px ${tint(color, 60)}, 0 2px 3px rgba(0,0,0,0.18)`,
      }}
    />
  );
}

/** the paper: a white card holding a tinted sheet, like the notes on a design-team wall */
function Paper({ color, children, className = '', style }: { color: string; children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div
      className={`relative rounded-[20px] bg-white p-2.5 pt-4 shadow-[0_1px_0_#ecece9,0_22px_40px_-22px_rgba(0,0,0,0.3)] @[600px]:rounded-[24px] @[600px]:p-3 @[600px]:pt-5 ${className}`}
      style={style}
    >
      <div
        className="rounded-[14px] border px-4 pb-4 pt-3.5 transition-colors duration-500 @[600px]:rounded-[17px] @[600px]:px-5 @[600px]:pb-5 @[600px]:pt-4"
        style={{ backgroundColor: tint(color, 8), borderColor: tint(color, 20) }}
      >
        {children}
      </div>
    </div>
  );
}

function Note({ e, num, mine, slot, wall }: { e: Entry; num: number; mine: boolean; slot: number; wall: boolean }) {
  const s = SLOTS[slot];
  const rot = wall ? s.rot : slot % 2 ? 2 : -2;
  return (
    <motion.li
      layout
      initial={{ opacity: 0, scale: 0.85, y: 14, rotate: 0 }}
      animate={{ opacity: 1, scale: 1, y: 0, rotate: rot }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      className={wall ? 'absolute' : `relative w-[86%] ${slot % 2 ? 'self-end' : 'self-start'}`}
      style={wall ? { left: `${colLeft(s.col)}%`, top: s.top, width: `${COL_W}%` } : undefined}
    >
      <Pin color={e.color} drop />
      <Paper color={e.color}>
        <p className="flex items-center justify-between font-gmono text-[11px] @[600px]:text-[14px]" style={{ color: e.color }}>
          <span>No. {String(num).padStart(2, '0')}</span>
          {mine && <span className="rounded-full bg-select px-2 py-0.5 font-sans text-[10px] font-medium text-white @[600px]:text-[12px]">You</span>}
        </p>
        <p className="mt-1.5 truncate text-[18px] font-medium leading-tight tracking-[-0.02em] text-text @[600px]:mt-2 @[600px]:text-[22px]">{e.name}</p>
        {e.note && <p className="mt-1 break-words text-[14px] leading-[1.45] text-sub @[600px]:text-[16px]">{e.note}</p>}
        <p className="mt-2.5 font-gmono text-[10px] text-hint @[600px]:text-[12px]">{ago(e.at)}</p>
      </Paper>
    </motion.li>
  );
}

/** the empty spot where the visitor's note will go */
function Ghost({ slot, wall, text }: { slot: number; wall: boolean; text: string }) {
  const s = SLOTS[slot];
  return (
    <li
      aria-hidden
      className={wall ? 'absolute' : `relative w-[86%] ${slot % 2 ? 'self-end' : 'self-start'}`}
      style={wall ? { left: `${colLeft(s.col)}%`, top: s.top, width: `${COL_W}%`, rotate: `${s.rot}deg` } : { rotate: slot % 2 ? '2deg' : '-2deg' }}
    >
      <div className="grid h-[120px] place-items-center rounded-[20px] border-2 border-dashed border-[#dcdcd8] px-6 text-center text-[13px] text-hint @[600px]:h-[180px] @[600px]:rounded-[24px] @[600px]:text-[16px]">
        {text}
      </div>
    </li>
  );
}

/** dashed string between the notes on the desktop wall */
function Strings({ count }: { count: number }) {
  const pt = (i: number) => ({ x: colLeft(SLOTS[i].col) + COL_W / 2, y: ((SLOTS[i].top + 90) / WALL_H) * 100 });
  const paths = [];
  for (let i = 0; i < count - 1; i++) {
    const a = pt(i);
    const b = pt(i + 1);
    const sag = Math.max(a.y, b.y) + (a.y === b.y || Math.abs(a.y - b.y) < 10 ? 9 : 0);
    paths.push(`M ${a.x} ${a.y} Q ${(a.x + b.x) / 2} ${sag} ${b.x} ${b.y}`);
  }
  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
      {paths.map((d) => (
        <path key={d} d={d} fill="none" stroke="#cfcfcb" strokeWidth={2} strokeDasharray="7 8" vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );
}

export function Guestbook({ canvas, seen }: { canvas: boolean; seen: boolean }) {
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
  const form = useRef<HTMLFormElement>(null);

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

  const submit = async (ev?: FormEvent) => {
    ev?.preventDefault();
    if (busy) return;
    if (!name.trim()) return setMsg({ ok: false, text: 'Add your name so I know who stopped by.' });
    setBusy(true);
    setMsg(null);
    try {
      let entry: Entry;
      if (phase === 'demo') {
        entry = { id: crypto.randomUUID(), name: name.trim().slice(0, 24), note: note.trim().replace(/\s+/g, ' ').slice(0, NOTE_MAX), color, at: Date.now() };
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

  // Enter pins the note (notes are one line anyway); Shift+Enter is ignored rather than adding a line
  const onNoteKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (!e.shiftKey) form.current?.requestSubmit();
    }
  };

  const open = phase === 'open' || phase === 'demo';
  const shown = entries.slice(0, SHOW);
  const signed = mine.length > 0;
  const reveal = (delay: number) => ({
    initial: false as const,
    animate: seen ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 },
    transition: { duration: dur.slow, ease, delay },
  });

  const ghostText = phase === 'loading' ? 'Loading notes…' : phase === 'closed' ? 'The wall opens soon.' : shown.length === 0 ? 'Be the first to pin a note.' : 'Your note goes here.';

  return (
    <div className="flex h-full flex-col">
      {/* heading */}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <motion.p {...reveal(0)} className="font-gmono text-[11px] tracking-[0.06em] text-hint @[600px]:text-[13px]">
            04 — GUESTBOOK
          </motion.p>
          <motion.h2 {...reveal(0.08)} className="mt-3 text-[32px] font-medium leading-[1.02] tracking-[-0.025em] text-text @[600px]:mt-4 @[600px]:text-[56px]">
            {signed ? 'Thanks for signing.' : 'Leave a note on the wall.'}
          </motion.h2>
          <motion.p {...reveal(0.14)} className="mt-3 max-w-[560px] text-[15px] leading-[1.55] text-sub @[600px]:text-[20px]">
            Write your name and a line, pick a pin, and it stays here for the next visitor to read.
          </motion.p>
        </div>
        {open && (
          <motion.p {...reveal(0.2)} className="rounded-full border border-line bg-white px-3.5 py-1.5 font-gmono text-[11px] text-sub @[600px]:text-[14px]">
            {total} {total === 1 ? 'note' : 'notes'} pinned
          </motion.p>
        )}
      </div>

      <div className="mt-8 flex flex-1 flex-col gap-10 @[600px]:mt-10 @[1000px]:grid @[1000px]:grid-cols-[400px_minmax(0,1fr)] @[1000px]:gap-14">
        {/* the blank note you write on */}
        <motion.div {...reveal(0.22)}>
          {open ? (
            <form ref={form} onSubmit={submit} aria-label="Write a note for the guestbook" className="relative mx-auto max-w-[420px] pt-3 @[1000px]:mx-0 @[1000px]:-rotate-[1.5deg]">
              <Pin color={color} />
              <Paper color={color} className="focus-within:shadow-[0_1px_0_#ecece9,0_26px_50px_-22px_rgba(0,0,0,0.38)]">
                <div className="flex items-center justify-between font-gmono text-[11px] @[600px]:text-[14px]">
                  <span style={{ color }} className="transition-colors duration-500">
                    No. {String(total + 1).padStart(2, '0')}
                  </span>
                  <span className={note.length > NOTE_MAX - 15 ? 'text-brand' : 'text-hint'}>
                    {note.length}/{NOTE_MAX}
                  </span>
                </div>
                <label className="sr-only" htmlFor="gb-name">
                  Your name
                </label>
                <input
                  id="gb-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={24}
                  autoComplete="name"
                  placeholder="Your name"
                  className="mt-2 w-full bg-transparent text-[22px] font-medium leading-tight tracking-[-0.02em] text-text caret-[var(--c)] outline-none placeholder:text-[#b9b9b5] @[600px]:text-[28px]"
                  style={{ '--c': color } as CSSProperties}
                />
                <label className="sr-only" htmlFor="gb-note">
                  Your note
                </label>
                <textarea
                  id="gb-note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  onKeyDown={onNoteKey}
                  maxLength={NOTE_MAX}
                  rows={3}
                  placeholder="Write a short note. What brought you here?"
                  className="mt-2 block w-full resize-none bg-transparent text-[15px] leading-[1.5] text-text caret-[var(--c)] outline-none placeholder:text-[#b9b9b5] @[600px]:text-[18px]"
                  style={{ '--c': color } as CSSProperties}
                />
                <p className="mt-2 font-gmono text-[10px] text-hint @[600px]:text-[12px]">— today</p>
              </Paper>

              {/* bots fill this in; people never see it */}
              <input ref={honey} name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] size-px opacity-0" />

              <div className="mt-4 flex items-center justify-between gap-3 px-1">
                <div role="radiogroup" aria-label="Pin colour" className="flex gap-2">
                  {COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      role="radio"
                      aria-checked={color === c}
                      aria-label={`Pin colour ${c}`}
                      onClick={() => setColor(c)}
                      className={`grid size-8 place-items-center rounded-full transition-transform duration-300 @[600px]:size-10 ${color === c ? 'scale-110 bg-white shadow-[0_0_0_1.5px_#111]' : 'hover:-translate-y-0.5'}`}
                    >
                      <span
                        className="block size-[18px] rounded-full @[600px]:size-[22px]"
                        style={{ background: `radial-gradient(circle at 34% 30%, ${tint(c, 45)} 0 14%, ${c} 46%, color-mix(in srgb, ${c} 70%, black) 100%)` }}
                      />
                    </button>
                  ))}
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="h-11 shrink-0 rounded-full bg-text px-5 text-[14px] font-medium text-white transition-transform active:scale-[0.97] disabled:opacity-60 @[600px]:h-12 @[600px]:px-6 @[600px]:text-[16px]"
                >
                  {busy ? 'Pinning…' : 'Pin it'}
                </button>
              </div>
              <div className="mt-3 min-h-[22px] px-1" aria-live="polite">
                <AnimatePresence mode="wait">
                  {msg && (
                    <motion.p
                      key={msg.text}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: dur.fast, ease }}
                      className={`text-[13px] @[600px]:text-[15px] ${msg.ok ? 'text-live' : 'text-brand'}`}
                    >
                      {msg.text}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
              {phase === 'demo' && <p className="px-1 font-gmono text-[10px] text-hint">DEMO MODE · notes stay in this browser until the store is connected</p>}
            </form>
          ) : (
            <div className="relative mx-auto max-w-[420px] pt-3 @[1000px]:mx-0 @[1000px]:-rotate-[1.5deg]">
              <Pin color="#a1a1a1" />
              <Paper color="#a1a1a1">
                <p className="font-gmono text-[11px] text-hint @[600px]:text-[14px]">{phase === 'loading' ? 'ONE MOMENT' : 'OPENING SOON'}</p>
                <p className="mt-2 text-[16px] leading-[1.5] text-sub @[600px]:text-[19px]">
                  {phase === 'loading' ? 'Fetching the notes…' : 'The guestbook opens soon. Until then, say hi by email.'}
                </p>
              </Paper>
            </div>
          )}
        </motion.div>

        {/* the wall */}
        <motion.div {...reveal(0.3)} className="relative">
          {canvas && <Strings count={Math.min(SHOW, shown.length + (shown.length < SHOW ? 1 : 0))} />}
          <ul aria-label="Notes from visitors" className={canvas ? 'relative' : 'flex flex-col gap-4 pt-3'} style={canvas ? { height: WALL_H } : undefined}>
            <AnimatePresence initial={false}>
              {shown.map((e, n) => (
                <Note key={e.id} e={e} num={Math.max(1, total - n)} slot={n} wall={canvas} mine={mine.includes(e.id)} />
              ))}
            </AnimatePresence>
            {shown.length < SHOW && <Ghost key="ghost" slot={shown.length} wall={canvas} text={ghostText} />}
          </ul>
        </motion.div>
      </div>
    </div>
  );
}
