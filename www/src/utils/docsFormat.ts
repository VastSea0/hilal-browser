export function escapeDocsHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Formats inline Markdown (`code`, **bold**, [links](url)) safely.
// Code spans are extracted first so globs inside backticks never trigger bold formatting.
export function formatDocsInline(text: string): string {
  const codeSpans: string[] = [];
  const withPlaceholders = text.replace(/`([^`]+)`/g, (_match, code: string) => {
    const idx = codeSpans.length;
    codeSpans.push(
      `<code class="px-1.5 py-0.5 rounded bg-m3-container-high font-mono text-[12.5px] text-[var(--on-surface)]">${escapeDocsHtml(
        code
      )}</code>`
    );
    return `\u0000CODE_${idx}\u0000`;
  });

  const formatted = escapeDocsHtml(withPlaceholders)
    .replace(
      /\*\*(.+?)\*\*/g,
      '<strong class="font-semibold text-[var(--on-surface)]">$1</strong>'
    )
    .replace(
      /\[([^\]]+)\]\(([^)]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-[var(--primary)] underline underline-offset-4 hover:opacity-80 transition-opacity font-medium">$1</a>'
    );

  return formatted.replace(/\u0000CODE_(\d+)\u0000/g, (_m, idxStr: string) => {
    return codeSpans[Number(idxStr)] || "";
  });
}
