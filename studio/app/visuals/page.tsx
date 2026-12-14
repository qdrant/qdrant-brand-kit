import { redirect } from "next/navigation"

import { spaceTabs } from "@/lib/space"

// The Visuals link opens the first tab, Backgrounds, straight away.
export default function Visuals() {
  redirect(`/visuals/${spaceTabs[0].id}`)
}
