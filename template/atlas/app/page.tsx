/**
 * / — there is no Home. The root goes to the default app's Strategy page once
 * its STRATEGY.md exists (/app/<slug>/strategy), before that to its Setup page
 * (/app/<slug>/setup). With no app yet, it says so.
 */

import { redirect } from "next/navigation";

import { defaultApp } from "@/lib/apps";
import { readStrategy } from "@/lib/strategy-file";

export const dynamic = "force-dynamic";

export default function Root() {
  const app = defaultApp();
  if (app) redirect(`/app/${encodeURIComponent(app.slug)}/${readStrategy(app.slug) ? "strategy" : "setup"}`);
  return (
    <div className="page stack">
      <header className="prod__head"><div><h1 className="prod__title">Setup</h1><p className="prod__counts">No app yet</p></div></header>
    </div>
  );
}
