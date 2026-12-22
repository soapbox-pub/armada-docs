// @ts-check
import sitemap from "@astrojs/sitemap";
import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";

import externalizeInlineScripts from "./scripts/externalize-inline-scripts.mjs";
import { OG_IMAGE, SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "./src/consts";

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
        "./src/styles/starlight.css",
        "./src/styles/controls.css",
      ],

      components: {
        Header: "./src/components/starlight/Header.astro",
        Sidebar: "./src/components/starlight/Sidebar.astro",
      },

      expressiveCode: {
        styleOverrides: {
          borderWidth: "0",
          codeBackground: "hsl(var(--chrome))",
          codeFontSize: "0.8125rem",
          frames: { terminalBackground: "hsl(var(--chrome))", frameBoxShadowCssValue: "none" },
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

      /** Listed by hand, since one directory feeds three groups. */
      sidebar: [
        {
          label: "How it works",
          items: ["how-it-works", "how-it-works/privacy", "how-it-works/calls"],
        },
        {
          label: "Self-hosting",
          items: [
            "self-hosting",
            "self-hosting/armada-stack",
            "self-hosting/armada-podman",
            "self-hosting/configuration",
            "self-hosting/operating",
          ],
        },
        {
          label: "Bridges",
          items: ["self-hosting/discord-bridge", "self-hosting/matrix-bridge"],
        },
        {
          label: "Separate services",
          items: ["self-hosting/relay", "self-hosting/blossom", "self-hosting/av-server"],
        },
      ],
    }),

    sitemap(),
  ],
});
