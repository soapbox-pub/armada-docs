/**
 * Moves every inline `<script>` in the built HTML into its own file.
 *
 * The nsite host serves the site under `script-src 'self'`, so an inline
 * script never runs: no saved theme, no sidebar state, no sea on the homepage.
 * `assetsInlineLimit: 0` keeps Astro's bundled scripts in files, and this
 * handles the `is:inline` ones, Starlight's included.
 *
 * Classic scripts stay parser-blocking, so the theme still applies before the
 * first paint. Names are content hashes: a script on every page is one file.
 */
import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** The attribute part skips quoted values, so a quoted `>` doesn't end the tag. */
const SCRIPT = /<script((?:[^>"']|"[^"]*"|'[^']*')*)>([\s\S]*?)<\/script>/gi;
/** JSON-LD and other data blocks aren't subject to `script-src`, and must stay put. */
const EXECUTABLE = new Set(["", "module", "text/javascript", "application/javascript"]);

export default function externalizeInlineScripts() {
  let assets = "_astro";
  return {
    name: "externalize-inline-scripts",
    hooks: {
      "astro:config:done": ({ config }) => {
        assets = config.build.assets;
      },
      "astro:build:done": async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        await mkdir(path.join(root, assets), { recursive: true });
        const files = new Map();

        for (const entry of await readdir(root, { recursive: true })) {
          if (!entry.endsWith(".html")) continue;
          const file = path.join(root, entry);
          const html = await readFile(file, "utf8");
          const next = html.replace(SCRIPT, (tag, attrs, body) => {
            const type = /\stype\s*=\s*["']?([^"'\s]*)/i.exec(attrs)?.[1] ?? "";
            const code = body.trim();
            if (!code || /\ssrc\s*=/i.test(attrs) || !EXECUTABLE.has(type.toLowerCase())) return tag;
            const hash = createHash("sha256").update(code).digest("hex").slice(0, 12);
            files.set(`inline.${hash}.js`, code);
            return `<script${attrs} src="/${assets}/inline.${hash}.js"></script>`;
          });
          if (next !== html) await writeFile(file, next);
        }

        for (const [name, code] of files) await writeFile(path.join(root, assets, name), code);
        logger.info(`Moved inline scripts into ${files.size} files`);
      },
    },
  };
}
