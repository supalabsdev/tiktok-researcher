/**
 * The phase tracker: one small row at the top of each page of an app (Niche,
 * All posts, Competitors, and the Strategy page before it is written) while the
 * five research phases are not all done; the strategy is the fifth. Each
 * phase shows in order with its state (lib/setup.ts, read from the files);
 * the row links to the Setup page, and each phase to its card there. When
 * every phase is done, the tracker is gone.
 */

import Link from "next/link";

import { setupOf } from "@/lib/setup";
import { MarkRow, type MarkState } from "./Bits";

export function PhaseTracker({ slug }: { slug: string }) {
  const setup = setupOf(slug);
  if (setup.done === setup.phases.length) return null;
  const s = encodeURIComponent(slug);
  return (
    <nav className="phasebar" aria-label="Research phases">
      <Link className="phasebar__lead" href={`/app/${s}/setup`}>Setup · {setup.done} of {setup.phases.length} done</Link>
      <ol className="phasebar__row">
        {setup.phases.map((p) => {
          const you = p.state === "now" && !!p.ask;
          const mark: MarkState = p.state === "done" ? "approved" : you ? "waiting" : p.state === "now" ? "inhand" : "open";
          const word = p.state === "done" ? "done" : you ? "waiting on you" : p.state === "now" ? "in progress" : "not started";
          return (
            <li key={p.key}>
              <Link className={`phasebar__step is-${p.state}`} href={`/app/${s}/setup#phase-${p.n}`} title={`Phase ${p.n}, ${p.title}: ${word}`}>
                <MarkRow states={[mark]} label={word} />
                <span>{p.title}</span>
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
