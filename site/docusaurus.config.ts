import type * as Preset from "@docusaurus/preset-classic";
import type { Config } from "@docusaurus/types";
import type { PrismTheme } from "prism-react-renderer";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

/**
 * rehype-katex rattrape les erreurs de KaTeX (y compris celles levées par
 * `strict: "error"`) et n'en fait qu'un message sur le fichier, que Docusaurus
 * n'affiche pas. Ce plugin, placé juste après, les rend bloquantes.
 */
const rehypeKatexStrict =
  () =>
  (
    _tree: unknown,
    file: {
      path?: string;
      messages: {
        source?: string | null;
        reason: string;
        line?: number | null;
        cause?: unknown;
      }[];
    },
  ) => {
    const errors = file.messages.filter(
      (message) => message.source === "rehype-katex",
    );
    if (errors.length > 0) {
      const details = errors
        .map(
          (error) =>
            `  l. ${error.line ?? "?"} : ${error.cause instanceof Error ? error.cause.message : error.reason}`,
        )
        .join("\n");
      throw new Error(
        `Formule KaTeX invalide dans ${file.path ?? "un document"} :\n${details}`,
      );
    }
  };

/**
 * Les polices KaTeX n'ont pas de chiffre ajouré : `\mathbb{1}` s'afficherait
 * comme un 1 ordinaire. On le réécrit en U+1D7D9 (𝟙) avant KaTeX, rendu par
 * la police mathématique du système.
 */
const BB_ONE = "\u{1D7D9}";
type HastNode = {
  type: string;
  value?: string;
  properties?: { className?: unknown };
  children?: HastNode[];
};
const rehypeMathbbOne = () => (tree: HastNode) => {
  const isMath = (node: HastNode) =>
    Array.isArray(node.properties?.className) &&
    node.properties.className.some((name) =>
      ["language-math", "math-inline", "math-display"].includes(String(name)),
    );
  const walk = (node: HastNode, inMath: boolean) => {
    if (inMath && node.type === "text" && node.value) {
      node.value = node.value.replace(
        /\\mathbb\s*\{\s*1\s*\}/g,
        `\\text{${BB_ONE}}`,
      );
    }
    node.children?.forEach((child) => walk(child, inMath || isMath(node)));
  };
  walk(tree, false);
};

/** Mode strict de KaTeX, sauf pour le 𝟙 introduit par rehypeMathbbOne. */
const katexStrict = (
  code: string,
  _message: string,
  token?: { text?: string },
) => (code === "unknownSymbol" && token?.text === BB_ONE ? "ignore" : "error");

/**
 * Coloration du code selon la charte v2 : le bloc de code est un « bloc noir »
 * (encre en clair, papier en sombre). Palette réduite : orange texte pour les
 * mots-clés, gris pour les commentaires, graisse pour les noms. Pas d'italique.
 */
const erCodeTheme = (c: {
  bg: string;
  fg: string;
  body: string;
  muted: string;
  signal: string;
}): PrismTheme => ({
  plain: { color: c.fg, backgroundColor: c.bg },
  styles: [
    {
      types: ["comment", "prolog", "doctype", "cdata"],
      style: { color: c.muted, fontStyle: "normal" },
    },
    { types: ["punctuation", "operator"], style: { color: c.body } },
    {
      types: [
        "keyword",
        "atrule",
        "important",
        "selector",
        "tag",
        "builtin",
        "deleted",
      ],
      style: { color: c.signal },
    },
    {
      types: ["string", "char", "attr-value", "regex", "url", "inserted"],
      style: { color: c.body },
    },
    {
      types: ["function", "class-name", "attr-name", "property"],
      style: { color: c.fg, fontWeight: "700" },
    },
    {
      types: ["number", "boolean", "constant", "symbol", "variable"],
      style: { color: c.fg, fontWeight: "700" },
    },
    { types: ["namespace"], style: { opacity: 0.8 } },
  ],
});

const erCodeLight = erCodeTheme({
  bg: "#0B0C0E",
  fg: "#E7E5DF",
  body: "#C4C6CB",
  muted: "#A2A5AD",
  signal: "#FF8A57",
});

const erCodeDark = erCodeTheme({
  bg: "#EEECE6",
  fg: "#0E0F12",
  body: "#2E3138",
  muted: "#4A4D55",
  signal: "#B53C0B",
});

const config: Config = {
  title: "Notes de cours",
  tagline: "Notes de cours d'école d'ingénieur, par Eliott Roussille",
  favicon: "img/favicon.ico",

  headTags: [
    {
      tagName: "link",
      attributes: {
        rel: "icon",
        type: "image/svg+xml",
        href: "/img/favicon.svg",
      },
    },
    {
      tagName: "link",
      attributes: {
        rel: "apple-touch-icon",
        href: "/img/apple-touch-icon.png",
      },
    },
  ],

  url: "https://docs.eliott-roussille.fr",
  baseUrl: "/",

  i18n: {
    defaultLocale: "fr",
    locales: ["fr"],
  },

  future: {
    v4: {
      useCssCascadeLayers: true,
    },
  },

  // Build strict : un lien, une ancre ou un lien Markdown cassé fait échouer le build
  onBrokenLinks: "throw",
  onBrokenAnchors: "throw",
  markdown: {
    hooks: {
      onBrokenMarkdownLinks: "throw",
    },
  },

  presets: [
    [
      "classic",
      {
        docs: {
          sidebarPath: "./sidebars.ts",
          routeBasePath: "/",
          editUrl: "https://github.com/aust-1/lectures-notes/tree/main/site/",
          editLocalizedFiles: true,
          showLastUpdateTime: true,
          // Tout tag doit être déclaré dans docs/tags.yml
          onInlineTags: "throw",
          remarkPlugins: [remarkMath],
          // strict + rehypeKatexStrict : une formule que KaTeX ne comprend pas fait échouer le build
          rehypePlugins: [
            rehypeMathbbOne,
            [rehypeKatex, { strict: katexStrict }],
            rehypeKatexStrict,
          ],
        },
        theme: {
          customCss: "./src/css/custom.css",
        },
      } satisfies Preset.Options,
    ],
  ],

  // Recherche locale : index construit au build, servi par le site, sans service tiers
  themes: [
    [
      "@easyops-cn/docusaurus-search-local",
      {
        hashed: true,
        language: ["fr"],
        docsRouteBasePath: "/",
        indexDocs: true,
        indexBlog: false,
        indexPages: false,
        highlightSearchTermsOnTargetPage: true,
        searchResultLimits: 10,
        // KaTeX rend chaque formule deux fois (MathML + HTML) : on n'indexe que le MathML et la source LaTeX
        ignoreCssSelectors: [".katex-html"],
      },
    ],
  ],

  themeConfig: {
    colorMode: {
      disableSwitch: false,
      respectPrefersColorScheme: true,
    },
    // Monogramme « ER_ » : le « _ » orange est ajouté en CSS (.navbar__title::after)
    navbar: {
      title: "ER",
      items: [
        {
          type: "docSidebar",
          sidebarId: "tutorialSidebar",
          position: "left",
          label: "Notes de cours",
        },
        {
          href: "https://github.com/aust-1/lectures-notes",
          position: "right",
          className: "header-github-link",
          "aria-label": "Dépôt GitHub",
        },
      ],
    },
    tableOfContents: {
      minHeadingLevel: 2,
      maxHeadingLevel: 3,
    },
    footer: {
      links: [
        {
          title: "Contact",
          items: [
            {
              label: "Email",
              href: "mailto:eliottroussille@gmail.com",
            },
            {
              label: "LinkedIn",
              href: "https://www.linkedin.com/in/eliott-roussille/",
            },
            {
              label: "GitHub",
              href: "https://github.com/aust-1/",
            },
          ],
        },
      ],
      // Signature de la charte : une seule ligne, « Eliott Roussille @aust-1 »
      copyright: `<span class="er-signature"><span class="er-mark" aria-hidden="true">ER<span>_</span></span><span class="er-name">Eliott Roussille</span><span class="er-handle">@aust-1</span></span>`,
    },
    prism: {
      theme: erCodeLight,
      darkTheme: erCodeDark,
      additionalLanguages: [
        "bash",
        "c",
        "cpp",
        "csharp",
        "css",
        "json",
        "latex",
        "markdown",
        "powershell",
        "python",
        "rust",
        "sql",
        "typescript",
        "yaml",
      ],
    },
  } satisfies Preset.ThemeConfig,
  plugins: [
    "docusaurus-plugin-sass",
    // La vue d'ensemble (docs/intro.md) est servie à la racine ; l'ancienne adresse /intro y redirige
    [
      "@docusaurus/plugin-client-redirects",
      { redirects: [{ from: "/intro", to: "/" }] },
    ],
  ],

  // Statistiques de visite (Rybbit auto-hébergé, sans cookie) ; l'ID vient du tableau de bord
  scripts: [
    {
      src: "https://analytics.eliott-roussille.fr/api/script.js?siteId=1b1e712f7d86",
      "data-site-id": "2",
      defer: true,
    },
  ],
};

export default config;
