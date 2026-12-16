/**
 * Chemin de la version Markdown d'une note, à partir de son permalien :
 * « /maths/algebra » → « /maths/algebra.md », « / » → « /index.md ».
 *
 * Utilisé au build (plugins/markdown-export.ts, qui écrit les fichiers) et dans le thème
 * (lien « Version Markdown » et <link rel="alternate">) : les deux doivent donner le même chemin.
 */
export function markdownPath(permalink: string): string {
  const path = permalink.replace(/\/+$/, "");
  return `${path || "/index"}.md`;
}
