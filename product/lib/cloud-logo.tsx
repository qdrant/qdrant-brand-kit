import { cn } from "@qdrant/design-system/lib/utils"

import { PRODUCT_ASSETS } from "./assets"

const names = { aws: "AWS", "google-cloud": "Google Cloud", azure: "Azure" }

// A cloud provider's logo, as in the Console: square, 24px at full size. The Figma draws the
// AWS wordmark white for dark screens, so on light it switches to aws-on-light.svg, the same file with the
// wordmark in AWS's dark ink (#232F3E). Pass `alt=""` when the control around it already has the name.
export function CloudLogo({
  provider,
  alt = names[provider],
  className,
}: {
  provider: keyof typeof names
  alt?: string
  className?: string
}) {
  const classes = cn("size-6 shrink-0", className)
  if (provider !== "aws") {
    return (
      <img
        src={`${PRODUCT_ASSETS}/logos/${provider}.svg`}
        alt={alt}
        width={24}
        height={24}
        className={classes}
      />
    )
  }
  return (
    <>
      <img
        src={`${PRODUCT_ASSETS}/logos/aws.svg`}
        alt={alt}
        width={24}
        height={24}
        className={cn(classes, "light:hidden")}
      />
      <img
        src={`${PRODUCT_ASSETS}/logos/aws-on-light.svg`}
        alt={alt}
        width={24}
        height={24}
        className={cn(classes, "hidden light:block")}
      />
    </>
  )
}

// K3s's logo (logos/k3s.svg), for a Hybrid Cloud environment, as the Console shows it (design lead, 2026-12-03):
// the official icon from the CNCF's artwork (cncf/artwork, projects/k3s/icon/color), unchanged, K3s's yellow with
// its strokes cut out, so they show the screen behind. Its use falls under the Linux Foundation's trademark policy.
// 20px by default, as a provider's mark in a list. Pass `alt=""` when the name is beside it.
export function K3sLogo({
  alt = "K3s",
  className,
}: {
  alt?: string
  className?: string
}) {
  return (
    <img
      src={`${PRODUCT_ASSETS}/logos/k3s.svg`}
      alt={alt}
      width={20}
      height={20}
      className={cn("size-5 shrink-0 object-contain", className)}
    />
  )
}
