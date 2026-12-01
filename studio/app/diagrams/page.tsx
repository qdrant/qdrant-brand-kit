import { redirect } from "next/navigation"

// The Diagrams link opens the first tab, Kit.
export default function Diagrams() {
  redirect("/diagrams/kit")
}
