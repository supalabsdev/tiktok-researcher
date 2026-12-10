/**
 * The parts Instagram adds to the TikTok Researcher UI, shared by every page:
 * the two drawn platform icons, one account line (icon, then the id), the
 * platform switch, and the small split line under a post (the TikTok figure,
 * then the Instagram one). Server components.
 *
 * The view is the `?platform=` parameter, read on the server, as every filter
 * of the UI is: `tiktok`, `instagram`, or absent for both. A page renders one
 * set of figures. A post with one TikTok leg draws nothing new anywhere.
 */

import Link from "next/link";

import { PLATFORMS, PLATFORM_NAME, type Platform } from "@/lib/platform";

/** The platform view of a page: one platform, or both. */
export type View = Platform | "both";

/** The view a page was asked for: `?platform=tiktok|instagram`, else both. */
export function viewOf(param: string | string[] | undefined): View {
  const v = Array.isArray(param) ? param[0] : param;
  return v === "tiktok" || v === "instagram" ? v : "both";
}

export function PlatformIcon({ p, title }: { p: Platform; title?: string }) {
  const label = title ?? PLATFORM_NAME[p];
  return p === "tiktok" ? (
    <svg className="pf pf--tt" viewBox="0 0 16 16" role="img" aria-label={label}>
      <path d="M8.6 2.2v7.9a2.5 2.5 0 1 1-2.5-2.5" />
      <path d="M8.6 2.2c.35 1.9 1.65 3.15 3.7 3.35" />
    </svg>
  ) : (
    <svg className="pf pf--ig" viewBox="0 0 16 16" role="img" aria-label={label}>
      <rect x="2.3" y="2.3" width="11.4" height="11.4" rx="3.3" />
      <circle cx="8" cy="8" r="2.7" />
      <circle className="pf__dot" cx="11.3" cy="4.7" r="0.75" />
    </svg>
  );
}

/** One account: the platform icon, then the id. */
export function Account({ p, name, className, children }: { p: Platform; name: string; className?: string; children?: React.ReactNode }) {
  return (
    <span className={`acct acct--${p === "tiktok" ? "tt" : "ig"}${className ? ` ${className}` : ""}`}>
      <PlatformIcon p={p} />
      <span>{name}{children}</span>
    </span>
  );
}

/**
 * The switch: both platforms · TikTok · Instagram, each a link that sets
 * `?platform=` on `href` (the page's own address with its other parameters).
 * `counts` puts a number on each side; `words` puts a state word instead (the post page).
 */
export function PlatformSwitch({ href, view, counts, words, note, label = "Show one platform or both" }: {
  href: string;
  view: View;
  counts?: Partial<Record<View, number>>;
  words?: Partial<Record<Platform, { text: string; tone?: "waiting" | "approved" | "out" | "failed" }>>;
  note?: React.ReactNode;
  label?: string;
}) {
  const url = (v: View) => {
    const [path, q = ""] = href.split("?");
    const u = new URLSearchParams(q);
    if (v === "both") u.delete("platform"); else u.set("platform", v);
    const s = u.toString();
    return s ? `${path}?${s}` : path;
  };
  const opt = (v: View, body: React.ReactNode) => (
    <Link key={v} href={url(v)} scroll={false} className={`settoggle__opt${view === v ? " is-on" : ""}`} aria-current={view === v ? "true" : undefined}>
      {body}
      {counts?.[v] !== undefined ? <span className="settoggle__n">{counts[v]}</span> : null}
    </Link>
  );
  return (
    <div className={`pfbar${words ? "" : " pfbar--filter"}`}>
      <div className="settoggle" role="group" aria-label={label}>
        {opt("both", "both platforms")}
        {PLATFORMS.map((p) => opt(p, <><PlatformIcon p={p} /> {PLATFORM_NAME[p]}{words?.[p] ? <span className={`legword${words[p]!.tone ? ` is-${words[p]!.tone}` : ""}`}> · {words[p]!.text}</span> : null}</>))}
      </div>
      {note ? <p className="pfbar__note">{note}</p> : null}
    </div>
  );
}
