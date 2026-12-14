import { VisualsNav } from "@/components/visuals-nav"

// Visuals (design lead, 2026-12-10; the Space page until then): the bar of tabs under the studio's menu, then the tab.
export default function VisualsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <VisualsNav />
      {children}
    </>
  )
}
