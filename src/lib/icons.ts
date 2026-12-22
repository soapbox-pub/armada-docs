/**
 * Every icon on the site, by name:
 *
 *   `key`        Lucide, the app's icon set
 *   `si:discord` a brand mark from Simple Icons, as on the app's downloads page
 *   `app:hub`    a mark the app draws itself (`TransportIcons.tsx`)
 *
 * They are drawn as CSS masks (`.i` in `icons.css`), so one works in a component,
 * in Markdown (`[i/key]`) and on a `::before`, and always takes the text colour.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const svg = (attrs: string, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" ${attrs}>${body}</svg>`;

const APP: Record<string, string> = {
  /** A call carried by the LiveKit server. */
  hub: svg(
    'stroke-width="2.5"',
    '<polygon points="12,8.5 17.63,11.75 17.63,18.25 12,21.5 6.37,18.25 6.37,11.75" stroke-width="2.25"/><circle cx="12" cy="15" r="2" fill="#000" stroke="none"/><path d="M9.2 10.1 6 4.6M14.8 10.1 18 4.6"/>',
  ),
  /** A call carried peer to peer, over iroh. */
  hive: svg(
    'stroke-width="2" stroke-linecap="round" stroke-linejoin="round"',
    '<path d="M12 3.9 16 6.2v4.6l-4 2.3-4-2.3V6.2Z"/><path d="M8 10.8l4 2.3v4.6L8 20l-4-2.3v-4.6Z"/><path d="M16 10.8l4 2.3v4.6L16 20l-4-2.3v-4.6Z"/><circle cx="12" cy="8.5" r="1.25" fill="#000" stroke="none"/><circle cx="8" cy="15.4" r="1.25" fill="#000" stroke="none"/><circle cx="16" cy="15.4" r="1.25" fill="#000" stroke="none"/>',
  ),
};

const cache = new Map<string, string>();

function source(name: string): string {
  if (name.startsWith("app:")) {
    const own = APP[name.slice(4)];
    if (own) return own;
  }
  const file = name.startsWith("si:")
    ? `simple-icons/icons/${name.slice(3)}.svg`
    : `lucide-static/icons/${name}.svg`;
  const full = path.join(process.cwd(), "node_modules", file);
  if (!existsSync(full)) throw new Error(`No icon named "${name}"`);
  return readFileSync(full, "utf8")
    .replace(/<!--[\s\S]*?-->|<title>[\s\S]*?<\/title>/g, "")
    .replace(/currentColor/g, "#000")
    .replace(/\s+/g, " ")
    .replace(/> </g, "><")
    .trim();
}

/** The icon as a CSS `url()`, safe inside a style attribute. */
export function iconUrl(name: string): string {
  let url = cache.get(name);
  if (!url) {
    const data = encodeURIComponent(source(name).replace(/"/g, "'"))
      .replace(/%20/g, " ")
      .replace(/[()']/g, (c) => `%${c.charCodeAt(0).toString(16)}`);
    url = `url('data:image/svg+xml,${data}')`;
    cache.set(name, url);
  }
  return url;
}

export const iconStyle = (name: string) => `--i:${iconUrl(name)}`;
