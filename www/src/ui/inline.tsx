import type { ReactNode } from "react";

// Renders the inline Markdown used in release notes (`code`, **bold** and
// [links](https://...)) as React elements, so nothing from a release body is
// ever inserted as HTML.
export function renderInline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const pattern = /`([^`]+)`|\*\*(.+?)\*\*|\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g;
  let last = 0;
  let key = 0;
  for (let match = pattern.exec(text); match; match = pattern.exec(text)) {
    if (match.index > last) out.push(text.slice(last, match.index));
    if (match[1] !== undefined) {
      out.push(
        <code key={key++} className="code-inline">
          {match[1]}
        </code>
      );
    } else if (match[2] !== undefined) {
      out.push(
        <strong key={key++} className="font-semibold text-on-surface">
          {renderInline(match[2])}
        </strong>
      );
    } else {
      out.push(
        <a key={key++} href={match[4]} target="_blank" rel="noreferrer" className="link">
          {match[3]}
        </a>
      );
    }
    last = pattern.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
