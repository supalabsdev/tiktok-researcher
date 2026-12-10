/**
 * The strategy's files on disk, for the Strategy page and the Setup page:
 * apps/<slug>/STRATEGY.md and apps/<slug>/HOOKS.tsv, parsed by lib/strategy.ts,
 * and the proof posts' rows. Every number a chip shows is read here, from the
 * post's own row (the niche searches, the batch tables, the competitor corpus,
 * then the hook bank), never from the strategy's text.
 */

import { join } from "node:path";

import { getPost } from "./data";
import { getNiche, listBatches } from "./niche";
import { nichePostHref } from "./niche-posts";
import { appDir, mtimeOf, readText } from "./root";
import { parseHookBank, parseStrategy, type BankRow, type Proof, type Strategy } from "./strategy";

export const strategyPath = (slug: string) => join(appDir(slug), "STRATEGY.md");
export const hooksPath = (slug: string) => join(appDir(slug), "HOOKS.tsv");

/** The parsed STRATEGY.md and its time, or null before the strategy is written. */
export function readStrategy(slug: string): { strategy: Strategy; at: number } | null {
  if (!/^[\w.-]+$/.test(slug)) return null;
  const text = readText(strategyPath(slug));
  if (text === null || !text.trim()) return null;
  return { strategy: parseStrategy(text), at: mtimeOf(strategyPath(slug)) };
}

export function readHookBank(slug: string): BankRow[] {
  if (!/^[\w.-]+$/.test(slug)) return [];
  return parseHookBank(readText(hooksPath(slug)) ?? "");
}

/** What a proof chip shows: the handle, the views and one rate, and where it leads. */
export type Chip = { label: string; handle: string; views: number | null; saves: string; shares: string; href: string | null; missing: boolean };

const rate = (a: number | null | undefined, v: number | null | undefined) => (a != null && v ? `${((100 * a) / v).toFixed(2)}%` : "");

/** The proof posts of one app, by id: one lookup built per page view. */
export function chipsFor(slug: string): (p: Proof) => Chip {
  const s = encodeURIComponent(slug);
  const rows = new Map<string, Omit<Chip, "label" | "missing">>();
  for (const b of listBatches(slug)) for (const p of b.posts) {
    if (!rows.has(p.id) && p.views) rows.set(p.id, { handle: `@${p.handle}`, views: p.views, saves: rate(p.saves, p.views), shares: rate(p.shares, p.views), href: nichePostHref(slug, "tiktok", p.id) });
  }
  for (const p of getNiche(slug)?.posts ?? []) {
    if ((p.platform ?? "tiktok") !== "tiktok" || rows.has(p.id)) continue;
    rows.set(p.id, { handle: `@${p.handle}`, views: p.views, saves: rate(p.saves, p.views), shares: rate(p.shares, p.views), href: nichePostHref(slug, "tiktok", p.id) });
  }
  let bank: Map<string, BankRow> | null = null;
  return (proof: Proof): Chip => {
    if (proof.kind === "app") return { label: proof.slug, handle: proof.slug, views: null, saves: "", shares: "", href: `/brand/${encodeURIComponent(proof.slug)}`, missing: false };
    const id = proof.id;
    const hit = rows.get(id);
    if (hit) return { label: hit.handle, ...hit, missing: false };
    const corpus = getPost(id);
    if (corpus) {
      const p = corpus.post;
      return { label: `@${p.handle}`, handle: `@${p.handle}`, views: p.views, saves: rate(p.bookmarks, p.views), shares: rate(p.shares, p.views), href: `/post/${encodeURIComponent(id)}`, missing: false };
    }
    bank ??= new Map(readHookBank(slug).map((r) => [r.id, r]));
    const b = bank.get(id);
    if (b) return { label: b.handle, handle: b.handle, views: b.views || null, saves: b.savesView, shares: b.sharesView, href: b.source === "niche" ? `/app/${s}/niche/post/tiktok/${id}` : null, missing: false };
    return { label: `tiktok:${id}`, handle: "", views: null, saves: "", shares: "", href: null, missing: true };
  };
}
