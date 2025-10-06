/**
 * Utilities for generating embed snippets.
 */

export type EmbedTheme = 'light' | 'dark';

export function buildEmbedSnippet(baseUrl: string, theme: EmbedTheme = 'light', lang: string = 'en') {
  const src = `${baseUrl.replace(/\/$/, '')}/embed?theme=${encodeURIComponent(theme)}&lang=${encodeURIComponent(lang)}`;
  return `<iframe src="${src}" width="320" height="180" style="border:0;" loading="lazy"></iframe>`;
}


