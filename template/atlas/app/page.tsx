/**
 * / — there is no Home. The root goes to the Atlas tab of the first app
 * (the Atlas tab picks the first app itself when none is named).
 */

import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default function Root() {
  redirect("/atlas");
}
