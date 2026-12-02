import {
  AppWindow,
  AudioLines,
  Blocks,
  Bot,
  Box,
  BrainCircuit,
  Building2,
  Check,
  Clock,
  Cloud,
  Code,
  Cpu,
  Database,
  Download,
  File,
  FileText,
  Folder,
  Funnel,
  GitBranch,
  Globe,
  HardDrive,
  Hourglass,
  Image,
  KeyRound,
  Laptop,
  Layers,
  ListOrdered,
  Lock,
  MemoryStick,
  Merge,
  MessageSquare,
  Microchip,
  Minus,
  Network,
  Pause,
  Play,
  Plus,
  RefreshCw,
  ScanSearch,
  Search,
  Server,
  Shield,
  Smartphone,
  Split,
  SquareTerminal,
  Table,
  Tag,
  TriangleAlert,
  Type,
  Upload,
  User,
  Users,
  Video,
  Waypoints,
  Workflow,
  X,
  Zap,
  type IconNode,
} from "lucide"

import type { Palette } from "../runtime"

// Icons in diagrams are Lucide's, the brand's only icon set (design lead, 2026-12-01; root AGENTS.md, "Never"): drawn
// on the canvas from Lucide's own shapes, in the diagram's colors, never redrawn by hand. `icons` names the objects and
// concepts diagrams show most, so every medium picks the same one for the same thing (and dist/diagrams.js carries
// them); any other Lucide icon can be passed as is, `icon(ctx, p, Rocket, x, y)` with `import { Rocket } from
// "lucide"`.

export const icons = {
  // Data and inputs.
  document: FileText,
  file: File,
  text: Type,
  image: Image,
  video: Video,
  audio: AudioLines,
  table: Table,
  folder: Folder,
  tag: Tag,
  // People and apps.
  person: User,
  people: Users,
  app: AppWindow,
  laptop: Laptop,
  phone: Smartphone,
  agent: Bot,
  message: MessageSquare,
  company: Building2,
  // Models and compute.
  model: BrainCircuit,
  cpu: Cpu,
  gpu: Microchip,
  memory: MemoryStick,
  disk: HardDrive,
  server: Server,
  cloud: Cloud,
  network: Network,
  globe: Globe,
  // Storage and search.
  database: Database,
  collection: Layers,
  blocks: Blocks,
  box: Box,
  search: Search,
  scan: ScanSearch,
  filter: Funnel,
  ranking: ListOrdered,
  route: Waypoints,
  workflow: Workflow,
  branch: GitBranch,
  merge: Merge,
  split: Split,
  // Code and security.
  code: Code,
  terminal: SquareTerminal,
  key: KeyRound,
  lock: Lock,
  shield: Shield,
  // States and actions.
  check: Check,
  cross: X,
  plus: Plus,
  minus: Minus,
  alert: TriangleAlert,
  pending: Hourglass,
  clock: Clock,
  play: Play,
  pause: Pause,
  sync: RefreshCw,
  upload: Upload,
  download: Download,
  fast: Zap,
} satisfies Record<string, IconNode>

export type IconName = keyof typeof icons
export type { IconNode }

const num = (v: unknown) => Number(v ?? 0)

// Draws a Lucide icon centered on (x, y): `size` px across (16 by default), its strokes `stroke` px wide whatever the
// size (1.5 by default, the diagrams' emphasis line), in a color (the label color by default). A name from `icons` or
// any Lucide icon node.
export function icon(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  which: IconName | IconNode,
  x: number,
  y: number,
  o: { size?: number; color?: string; stroke?: number; opacity?: number } = {}
) {
  const node = typeof which === "string" ? icons[which] : which
  const size = o.size ?? 16
  const k = size / 24
  ctx.save()
  ctx.globalAlpha = o.opacity ?? 1
  ctx.translate(x - size / 2, y - size / 2)
  ctx.scale(k, k)
  ctx.strokeStyle = o.color ?? p.label
  ctx.lineWidth = (o.stroke ?? 1.5) / k
  ctx.lineCap = "round"
  ctx.lineJoin = "round"
  for (const [tag, a] of node) {
    switch (tag) {
      case "path":
        ctx.stroke(new Path2D(String(a.d)))
        break
      case "circle":
        ctx.beginPath()
        ctx.arc(num(a.cx), num(a.cy), num(a.r), 0, Math.PI * 2)
        ctx.stroke()
        break
      case "ellipse":
        ctx.beginPath()
        ctx.ellipse(
          num(a.cx),
          num(a.cy),
          num(a.rx),
          num(a.ry),
          0,
          0,
          Math.PI * 2
        )
        ctx.stroke()
        break
      case "rect":
        ctx.beginPath()
        ctx.roundRect(
          num(a.x),
          num(a.y),
          num(a.width),
          num(a.height),
          num(a.rx)
        )
        ctx.stroke()
        break
      case "line":
        ctx.beginPath()
        ctx.moveTo(num(a.x1), num(a.y1))
        ctx.lineTo(num(a.x2), num(a.y2))
        ctx.stroke()
        break
      case "polyline":
      case "polygon": {
        const pts = String(a.points)
          .trim()
          .split(/[\s,]+/)
          .map(Number)
        ctx.beginPath()
        for (let i = 0; i < pts.length; i += 2) {
          if (i === 0) ctx.moveTo(pts[0]!, pts[1]!)
          else ctx.lineTo(pts[i]!, pts[i + 1]!)
        }
        if (tag === "polygon") ctx.closePath()
        ctx.stroke()
        break
      }
    }
  }
  ctx.restore()
}
