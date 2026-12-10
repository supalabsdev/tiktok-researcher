/**
 * / — there is no Home. The root goes to the Setup page of the default app
 * (/app/<slug>/setup). With no app yet, it says so.
 */

import { redirect } from "next/navigation";

import { defaultApp } from "@/lib/apps";

export const dynamic = "force-dynamic";

export default function Root() {
  const app = defaultApp();
  if (app) redirect(`/app/${encodeURIComponent(app.slug)}/setup`);
  return (
    <div className="page stack">
      <header className="prod__head"><div><h1 className="prod__title">Setup</h1><p className="prod__counts">No app yet</p></div></header>
    </div>
  );
}
