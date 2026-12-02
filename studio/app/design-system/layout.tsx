import { DesignSystemTabs } from "@/components/design-system-tabs"

// Every Design System page has the Overview, Components and Variations tabs on top.
export default function DesignSystemLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <DesignSystemTabs />
      {children}
    </>
  )
}
