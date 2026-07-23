/**
 * Converts a string into a URL-friendly lowercase kebab-case slug.
 * Example: "B-Tree Indexing and Storage! " -> "b-tree-indexing-and-storage"
 */
export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-') // Replace spaces with -
    .replace(/[^\w\-]+/g, '') // Remove all non-word chars except dashes
    .replace(/\-\-+/g, '-') // Replace multiple consecutive - with a single -
    .replace(/^-+/, '') // Trim - from start of text
    .replace(/-+$/, ''); // Trim - from end of text
}

/**
 * Escapes common HTML special characters to mitigate basic XSS vectors.
 */
export function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
    '/': '&#x2F;',
  };
  const reg = /[&<>"'/]/g;
  return text.replace(reg, (match) => map[match]);
}

/**
 * Truncates a string to a specific length and appends a suffix if truncated.
 */
export function truncate(text: string, maxLength: number, suffix = '...'): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - suffix.length) + suffix;
}
