import { PagesNav } from "@/components/pages-nav"
import { PageViewport } from "@/components/web/page-view"

// Pages, in the studio's top menu (design lead, 2026-12-02; it was Web's last tab): the Pages bar, then every page on
// desktop as it is or in a phone frame (the bar's Desktop / Mobile switch, 2026-12-01).
export default function PagesLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-[calc(100svh-3rem)] flex-col">
      <PagesNav />
      <div className="flex min-h-0 flex-1 flex-col">
        <PageViewport>{children}</PageViewport>
      </div>
    </div>
  )
}
