import { redirect } from "next/navigation"

// The studio opens on the Design System, whose first tab is the Overview (design lead, 2026-12-01).
export default function Home() {
  redirect("/design-system")
}
