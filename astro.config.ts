// @ts-check
import { satteri } from "@astrojs/markdown-satteri";
import sitemap from "@astrojs/sitemap";
import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";

import externalizeInlineScripts from "./scripts/externalize-inline-scripts.mjs";
import { OG_IMAGE, SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "./src/consts";
import { iconStyle, iconUrl } from "./src/lib/icons";
import { markdownIcons } from "./src/lib/markdownIcons";
import { MANUAL } from "./src/manual";

export default defineConfig({
  /**
   * Load-bearing for SEO, not cosmetic. `site` is what makes Astro emit
   * absolute canonical links, and it is what `@astrojs/sitemap` writes into
   * every `<loc>`. Leaving it unset ships a sitemap full of `/`-relative URLs
   * that no crawler can use.
   */
  site: SITE_URL,

  /**
   * Directory-style URLs (`/self-hosting/relay/`). One canonical spelling per
   * page and no extension in the path, which is also what Starlight's own
   * internal links assume.
   */
  trailingSlash: "always",

  /** The page moved when armada-stack replaced the Docker build. */
  redirects: { "/self-hosting/web-app/": "/self-hosting/configuration/" },

  /**
   * The host's CSP allows scripts and fonts only from files, so nothing may be
   * inlined. `externalizeInlineScripts` does the same for inline scripts.
   */
  vite: { build: { assetsInlineLimit: 0 } },

  /** Adds `[i/name]` icons to Markdown (`src/lib/markdownIcons.ts`). */
  markdown: { processor: satteri({ hastPlugins: [markdownIcons] }) },

  integrations: [
    externalizeInlineScripts(),
    starlight({
      title: SITE_TITLE,
      description: SITE_DESCRIPTION,
      favicon: "/favicon.svg",

      /**
       * Armada's own tokens, then the Starlight remap on top. Order matters:
       * `starlight.css` reads the variables `theme.css` defines.
       */
      customCss: [
        "./src/styles/theme.css",
        "./src/styles/icons.css",
        "./src/styles/starlight.css",
        "./src/styles/controls.css",
        "./src/styles/mock.css",
      ],

      components: {
        Search: "./src/components/starlight/Search.astro",
        Header: "./src/components/starlight/Header.astro",
        Sidebar: "./src/components/starlight/Sidebar.astro",
        PageTitle: "./src/components/starlight/PageTitle.astro",
        Footer: "./src/components/starlight/Footer.astro",
      },

      expressiveCode: {
        // Long commands wrap, as in the app, so none runs under the copy button.
        defaultProps: { wrap: true },
        styleOverrides: {
          borderWidth: "0",
          codeBackground: "hsl(var(--chrome))",
          codeFontSize: "0.8125rem",
          frames: {
            terminalBackground: "hsl(var(--chrome))",
            frameBoxShadowCssValue: "none",
            copyIcon: iconUrl("copy"),
          },
        },
      },

      /**
       * Starlight emits title/description/canonical and the basic Open Graph
       * and Twitter tags on its own. What it does NOT emit is an image, so a
       * docs page shared anywhere renders as a bare text card — these four
       * tags are the whole difference.
       */
      head: [
        { tag: "meta", attrs: { property: "og:image", content: OG_IMAGE } },
        { tag: "meta", attrs: { property: "og:image:width", content: "1200" } },
        { tag: "meta", attrs: { property: "og:image:height", content: "630" } },
        { tag: "meta", attrs: { name: "twitter:image", content: OG_IMAGE } },
        { tag: "meta", attrs: { name: "twitter:card", content: "summary_large_image" } },
        { tag: "link", attrs: { rel: "apple-touch-icon", href: "/apple-touch-icon.png" } },
        {
          tag: "meta",
          attrs: {
            name: "theme-color",
            content: "#100b15",
            media: "(prefers-color-scheme: dark)",
          },
        },
        {
          tag: "meta",
          attrs: {
            name: "theme-color",
            content: "#f7f5fb",
            media: "(prefers-color-scheme: light)",
          },
        },
      ],

      /**
       * Reads the git log, so it needs real commit history — a shallow clone
       * in CI (`fetch-depth: 1`) makes every page claim the same date. Fetch
       * full history wherever this is built.
       */
      lastUpdated: true,

      sidebar: MANUAL.map(({ label, pages }) => ({
        label,
        items: pages.map(({ id, icon }) => ({ slug: id, attrs: { style: iconStyle(icon) } })),
      })),
    }),

    sitemap(),
  ],
});
