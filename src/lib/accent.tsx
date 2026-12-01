import { Fragment, type ReactNode } from 'react';

/** Renders *word* in a string as an accent word (serif italic), for plain headings. */
export function accent(text: string): ReactNode {
  return text.split(/(\*[^*]+\*)/).filter(Boolean).map((t, i) =>
    t.startsWith('*') && t.endsWith('*') ? (
      <span key={i} className="accent">
        {t.slice(1, -1)}
      </span>
    ) : (
      <Fragment key={i}>{t}</Fragment>
    ),
  );
}
