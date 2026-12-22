# Armada Docs

Documentation for [Armada](https://armada.buzz) — how it works, and how to
self-host it. A static [Astro](https://astro.build) +
[Starlight](https://starlight.astro.build) site: every page is HTML on disk at
build time, with no server and no client-side routing.

## Commands

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # -> dist/
npm run preview  # serve dist/ exactly as it will be deployed
npm run deploy   # build, then publish to Nostr as an nsite
```

`npm run build` is the check: Astro validates the content collection against its
schema, so bad frontmatter fails the build rather than shipping.

## Layout

| Path | What |
|------|------|
| `src/consts.ts` | The deployed origin, the site copy, and every off-site link. Change a URL here, not in a page. |
| `src/pages/index.astro` | The homepage. Not a Starlight page — its own layout and full-bleed hero. |
| `src/pages/robots.txt.ts` | Generated from `SITE_URL`, so the sitemap line can't point at the wrong host. |
| `src/layouts/Landing.astro` | The shell for non-docs pages: head, SEO tags, top bar, footer. |
| `src/content/docs/` | The documentation itself. |
| `src/manual.ts` | The pages in order, with each one's icon and the hue of its sea. Feeds the sidebar, header and banners. |
| `src/lib/icons.ts` | Every icon by name: Lucide (`key`), brand marks (`si:discord`) and the app's own (`app:hub`). |
| `src/styles/theme.css` | Armada's design tokens, lifted from the app. |
| `src/styles/controls.css` | The app's buttons, shared by the homepage and the docs. |
| `src/styles/starlight.css` | Starlight restyled as the app: channel list, header bar, panels, tabs, rows, code. |
| `src/styles/mock.css` | The drawings of the app. |
| `src/components/starlight/` | The header, search, sidebar, page banner and footer that replace Starlight's. |
| `src/components/docs/` | `Rows`, `Row`, `Hint` and `Distros`, for use in `.mdx` pages. |
| `src/components/mock/` | Drawings of the app in real markup, using its own labels and marks. Update them when the app changes. |
| `scripts/externalize-inline-scripts.mjs` | Moves inline scripts into files at build time, since the nsite host's CSP blocks them. |
| `src/components/` | Brand surfaces ported from the app: the crest, the wordmark, the ASCII sea. |

## Writing docs

Add a Markdown file under `src/content/docs/`, then list it in `src/manual.ts`.

`[i/key]` draws an icon in Markdown, `[i/si/discord]` a brand mark. Give every
section heading one. Name settings as the app does, by path and icon:
`**[i/settings] Settings › [i/waypoints] Relays**`.

Every page needs a `description` — it becomes the meta description and the
social card text, and without one the page competes for search results with a
snippet the crawler picked itself.

## Deploying

`npm run deploy` builds and then publishes `dist/` to Nostr as an nsite, live at

```
https://03xkhxfn0gy0yig1qoxkzkbstyssj8kaqkpp6xcdum78yedihparmada-docs.nsite.lol/
```

Everything identifying that deploy lives in `.nsite/config.json`, which is
gitignored — it names a remote signer by pubkey, which is an account on one
machine rather than a property of the site. `"id": "armada-docs"` is what makes
this a *named* site (kind 35128) instead of the signing account's root site
(kind 15128), which there is only one of per key and which a stray deploy would
overwrite. `publishRelayList` and `publishServerList` are both `false` for a
related reason: they rewrite the signer's account-wide NIP-65 and Blossom lists,
which has nothing to do with this site.

The script pins nsyte to an exact version and runs it through `deno run` rather
than an installed binary — an unpinned install has been observed landing on a
build old enough to publish the previous, incompatible event kind, which
deploys "successfully" and is invisible on every gateway.

Gateways cache for an hour, so a fresh deploy may not be visible immediately.
Verify from the manifest instead: it should be kind 35128 with `d=armada-docs`,
and its `/index.html` hash should equal `sha256sum dist/index.html`.

`dist/` is also a plain static directory, if it is served over HTTP instead.
Two things such a host must get right:

- **`SITE_URL` in `src/consts.ts` must be the real origin.** It feeds canonical
  links, `sitemap-index.xml` and the absolute `og:image` URLs. A wrong value
  does not fail the build — it silently ships a sitemap for a host that isn't
  serving the site.
- **Build from full git history.** `lastUpdated` reads the git log, so a shallow
  CI clone (`fetch-depth: 1`) makes every page claim the same date.

URLs are directory-style with a trailing slash (`/self-hosting/relay/`). Serve
`404.html` for misses and don't rewrite unknown paths to `index.html` — a static
site has no router to recover them.
