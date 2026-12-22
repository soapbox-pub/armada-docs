/**
 * The pages in reading order, with the icon and the sea each one flies. Feeds
 * the sidebar, the header bar and the page banners.
 */
interface Page {
  id: string;
  icon: string;
  /** Hue of the page's sea, as a community's icon sets it on Discover. */
  hue: number;
}

interface Chapter {
  label: string;
  pages: Page[];
}

export const MANUAL: Chapter[] = [
  {
    label: "How it works",
    pages: [
      { id: "how-it-works", icon: "compass", hue: 330 },
      { id: "how-it-works/privacy", icon: "eye-off", hue: 265 },
      { id: "how-it-works/calls", icon: "phone", hue: 150 },
    ],
  },
  {
    label: "Self-hosting",
    pages: [
      { id: "self-hosting", icon: "server", hue: 190 },
      { id: "self-hosting/armada-stack", icon: "layers", hue: 330 },
      { id: "self-hosting/armada-podman", icon: "si:podman", hue: 280 },
      { id: "self-hosting/configuration", icon: "sliders-horizontal", hue: 45 },
      { id: "self-hosting/operating", icon: "wrench", hue: 20 },
    ],
  },
  {
    label: "Bridges",
    pages: [
      { id: "self-hosting/discord-bridge", icon: "si:discord", hue: 235 },
      { id: "self-hosting/matrix-bridge", icon: "si:matrix", hue: 160 },
    ],
  },
  {
    label: "Separate services",
    pages: [
      { id: "self-hosting/relay", icon: "waypoints", hue: 190 },
      { id: "self-hosting/blossom", icon: "flower-2", hue: 310 },
      { id: "self-hosting/av-server", icon: "mic", hue: 130 },
    ],
  },
];

/** A page's icon, hue and chapter. The 404 page has none of its own. */
export function pageOf(id: string): { icon: string; hue: number; chapter?: string } {
  for (const { label, pages } of MANUAL) {
    const page = pages.find((p) => p.id === id);
    if (page) return { ...page, chapter: label };
  }
  return { icon: "hash", hue: 330 };
}
