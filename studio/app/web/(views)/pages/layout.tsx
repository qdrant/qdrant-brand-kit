import { PageViewport } from "@/components/web/page-view"

// Every page in the Pages tab, on desktop as it is or in a phone frame (the Web bar's Desktop / Mobile switch,
// 2026-12-01).
export default function PagesLayout({ children }: { children: React.ReactNode }) {
  return <PageViewport>{children}</PageViewport>
}
