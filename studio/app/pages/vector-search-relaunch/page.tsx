import { redirect } from "next/navigation"

// The relaunch draft is the page itself since 2026-12-15 (PMM): links to the draft open it.
export default function Page() {
  redirect("/pages/vector-search-engine")
}
