/**
 * `[i/key]` in Markdown draws an icon, and `[i/si/discord]` the one `icons.ts`
 * calls `si:discord`: a colon would start one of Starlight's directives. In a
 * heading it is left out of the anchor and the table of contents, having no text.
 */
import type { SatteriProcessorOptions } from "@astrojs/markdown-satteri";

import type { Element, Text } from "hast";

import { iconStyle } from "./icons";

const MARK = /\[i\/([a-z0-9/-]+)\]\s?/g;

type HastPlugin = NonNullable<SatteriProcessorOptions["hastPlugins"]>[number];

export const markdownIcons: HastPlugin = {
  name: "armada-icons",
  text(node, ctx) {
    if (!node.value.includes("[i/")) return;
    const parts: (Text | Element)[] = [];
    let at = 0;
    for (const match of node.value.matchAll(MARK)) {
      if (match.index > at) parts.push({ type: "text" as const, value: node.value.slice(at, match.index) });
      parts.push({
        type: "element" as const,
        tagName: "span",
        properties: { className: ["i"], style: iconStyle(match[1].replace("/", ":")), ariaHidden: "true" },
        children: [],
      });
      at = match.index + match[0].length;
    }
    if (!parts.length) return;
    parts.push({ type: "text" as const, value: node.value.slice(at) });
    // A word joiner keeps a term on its icon's line. A heading lays its icon out in CSS.
    const parent = ctx.parent(node);
    if (!(parent?.type === "element" && /^h\d$/.test(parent.tagName))) {
      parts.forEach((part, n) => {
        if (part.type === "text" && parts[n - 1]?.type === "element") part.value = `\u2060${part.value}`;
      });
    }
    ctx.insertBefore(node, parts);
    ctx.removeNode(node);
  },
};
