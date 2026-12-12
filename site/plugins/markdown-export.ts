import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { LoadedContent } from "@docusaurus/plugin-content-docs";
import type { LoadContext, Plugin } from "@docusaurus/types";
import { markdownPath } from "../src/utils/markdown-path";

/**
 * Publie chaque note en Markdown à côté de sa page HTML (« /maths/algebra » → « /maths/algebra.md »),
 * plus un index « /llms.txt » (https://llmstxt.org) qui les liste dans l'ordre de la barre latérale.
 *
 * Pourquoi : une page HTML pèse jusqu'à 600 Ko pour 23 Ko de texte, car KaTeX écrit chaque formule
 * trois fois (MathML, source LaTeX, HTML). Un assistant IA qui lit l'URL ne reçoit que le début de
 * la page et des formules en triple. Le Markdown source, avec le LaTeX en clair, tient en 25 Ko.
 *
 * Les fichiers sont écrits au build uniquement (postBuild) : en `pnpm start`, les liens .md sont en 404.
 */

type Doc = LoadedContent["loadedVersions"][number]["docs"][number];

/** Sous-ensemble des éléments de barre latérale dont on a besoin (le type complet n'est pas exporté) */
type SidebarItem =
  | { type: "doc" | "ref"; id: string }
  | { type: "category"; label: string; items: SidebarItem[] }
  | { type: "link" | "html" };

const FRONT_MATTER = /^---\n[\s\S]*?\n---\n/;
const MDX_IMPORT = /^import\s.+\sfrom\s+["'].+["'];?$/;
const MD_LINK = /\]\(([^)\s#]+\.mdx?)(#[^)\s]*)?\)/g;

export default function markdownExport(context: LoadContext): Plugin {
  const { siteDir, siteConfig, baseUrl } = context;
  let docs: Doc[] = [];
  let sidebars: Record<string, SidebarItem[]> = {};

  /** URL absolue de la version Markdown d'une note */
  const markdownUrl = (doc: Doc) => new URL(markdownPath(doc.permalink), siteConfig.url).href;
  const sourcePath = (doc: Doc) => path.resolve(siteDir, doc.source.replace(/^@site\//, ""));

  /** Corps de la note : sans front matter ni imports MDX, liens .md relatifs rendus absolus */
  function renderDoc(doc: Doc, raw: string, bySource: Map<string, Doc>): string {
    const source = sourcePath(doc);
    let inFence = false;
    const body = raw
      .replace(/\r\n/g, "\n")
      .replace(FRONT_MATTER, "")
      .split("\n")
      .filter((line) => {
        if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
        return inFence || !MDX_IMPORT.test(line);
      })
      .join("\n")
      .replace(MD_LINK, (match, target: string, hash = "") => {
        if (/^[a-z]+:/i.test(target)) return match;
        const linked = bySource.get(path.resolve(path.dirname(source), decodeURI(target)));
        return linked ? `](${markdownUrl(linked)}${hash})` : match;
      })
      .trim();

    const header = [`# ${doc.title}`, ""];
    if (doc.description) header.push(`> ${doc.description}`, "");
    header.push(`Version Markdown de ${new URL(doc.permalink, siteConfig.url).href}`, "");
    return `${header.join("\n")}\n${body}\n`;
  }

  /** Index llms.txt : une section par catégorie de premier niveau, dans l'ordre de la barre latérale */
  function renderIndex(): string {
    const byId = new Map(docs.map((doc) => [doc.id, doc]));
    const listed = new Set<string>();
    const sections: { title: string; docs: Doc[] }[] = [];

    const collect = (items: SidebarItem[], into: Doc[]) => {
      for (const item of items) {
        if (item.type === "doc" || item.type === "ref") {
          const doc = byId.get(item.id);
          if (doc && !listed.has(doc.id)) {
            listed.add(doc.id);
            into.push(doc);
          }
        } else if (item.type === "category") {
          collect(item.items, into);
        }
      }
    };

    for (const sidebar of Object.values(sidebars)) {
      const loose: Doc[] = [];
      for (const item of sidebar) {
        if (item.type === "category") {
          const section = { title: item.label, docs: [] as Doc[] };
          collect(item.items, section.docs);
          sections.push(section);
        } else {
          collect([item], loose);
        }
      }
      if (loose.length > 0) sections.unshift({ title: "Accueil", docs: loose });
    }
    const orphans = docs.filter((doc) => !listed.has(doc.id));
    if (orphans.length > 0) sections.push({ title: "Autres notes", docs: orphans });

    const lines = [
      `# ${siteConfig.title}`,
      "",
      `> ${siteConfig.tagline}`,
      "",
      "Chaque note existe en Markdown : ajouter `.md` à l'adresse de la page.",
      "Les formules sont en LaTeX : `$…$` en ligne, `$$…$$` en bloc.",
    ];
    for (const section of sections) {
      if (section.docs.length === 0) continue;
      lines.push("", `## ${section.title}`, "");
      for (const doc of section.docs) {
        const description = doc.description ? `: ${doc.description}` : "";
        lines.push(`- [${doc.title}](${markdownUrl(doc)})${description}`);
      }
    }
    return `${lines.join("\n")}\n`;
  }

  return {
    name: "markdown-export",

    allContentLoaded({ allContent }) {
      const content = allContent["docusaurus-plugin-content-docs"]?.default as LoadedContent | undefined;
      const versions = content?.loadedVersions ?? [];
      docs = versions.flatMap((version) => version.docs).filter((doc) => !doc.unlisted);
      sidebars = Object.assign({}, ...versions.map((version) => version.sidebars));
    },

    async postBuild({ outDir }) {
      const bySource = new Map(docs.map((doc) => [sourcePath(doc), doc]));
      await Promise.all(
        docs.map(async (doc) => {
          const raw = await readFile(sourcePath(doc), "utf8");
          const file = path.join(outDir, markdownPath(doc.permalink.slice(baseUrl.length - 1)));
          await mkdir(path.dirname(file), { recursive: true });
          await writeFile(file, renderDoc(doc, raw, bySource));
        }),
      );
      await writeFile(path.join(outDir, "llms.txt"), renderIndex());
    },
  };
}
