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
    codeSpans.push(`<code class="code-inline">${escapeDocsHtml(code)}</code>`);
    return `\u0000CODE_${idx}\u0000`;
  });

  const formatted = escapeDocsHtml(withPlaceholders)
    .replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold text-on-surface">$1</strong>')
    .replace(
      /\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]*)\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer" class="link">$1</a>'
    );

  return formatted.replace(/\u0000CODE_(\d+)\u0000/g, (_m, idxStr: string) => {
    return codeSpans[Number(idxStr)] || "";
  });
}
