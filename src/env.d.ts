/** Starlight's Pagefind options (`pagefind` in `astro.config.ts`), which it doesn't type for outside use. */
declare module "virtual:starlight/pagefind-config" {
  export const pagefindUserConfig: Record<string, unknown>;
}
