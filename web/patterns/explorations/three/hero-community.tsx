import {
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  LineBasicMaterial,
  LineLoop,
  LineSegments,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Scene,
  Vector3,
} from "three"

import { gauss } from "@qdrant/diagrams/lib"
import { rng } from "@qdrant/diagrams/rand"
import type { ThreeScene } from "./stage"

// The Community hero (proposal, 2026-12-02; replaces the site's community-hero.png): the community as a galaxy in
// depth. Developers are points on three slow spiral arms, square like the Space pattern's stars; some of them are
// brighter, and those link to their nearest neighbors into constellations, which breathe slowly; at the center, a
// hexagon, the website's node shape (not the brandmark), faces the viewer. The galaxy turns and leans with the
// pointer. Scene colors only (--web-scene-*), no amaranth. One still frame for reduced motion (the stage's t = 12).
// Point sizes follow the canvas's pixel ratio (resize).

const N = 1500
const HUBS = 40

const scene: ThreeScene = {
  build({ size, color }) {
    const root = new Scene()
    const world = new Group()
    root.add(world)
    const rand = rng(41)

    // The points: three arms, thicker near the center, a few in the glow color.
    const pos: number[] = []
    const col: number[] = []
    const dim = color("dim")
    const label = color("label")
    const glow = color("glow")
    const hubs: Vector3[] = []
    for (let i = 0; i < N; i++) {
      const arm = i % 3
      const r = 0.55 + Math.pow(rand(), 0.7) * 3.1
      const angle = (arm * Math.PI * 2) / 3 + r * 0.95 + gauss(rand) * 0.22
      const v = new Vector3(Math.cos(angle) * r + gauss(rand) * 0.08, gauss(rand) * 0.07, Math.sin(angle) * r + gauss(rand) * 0.08)
      pos.push(v.x, v.y, v.z)
      const c = rand() < 0.1 ? glow : rand() < 0.45 ? label : dim
      col.push(c.r, c.g, c.b)
      if (hubs.length < HUBS && r > 1 && r < 3.2 && rand() < 0.06) hubs.push(v)
    }
    const field = new BufferGeometry()
    field.setAttribute("position", new Float32BufferAttribute(pos, 3))
    field.setAttribute("color", new Float32BufferAttribute(col, 3))
    const fieldMaterial = new PointsMaterial({ size: 2 * size.dpr, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0.85 })
    world.add(new Points(field, fieldMaterial))

    // Constellations: each bright point to its two nearest bright points, once per pair.
    const seen = new Set<string>()
    const seg: number[] = []
    hubs.forEach((a, i) => {
      hubs
        .map((b, j) => [a.distanceTo(b), j] as const)
        .filter(([, j]) => j !== i)
        .sort((x, y) => x[0] - y[0])
        .slice(0, 2)
        .forEach(([, j]) => {
          const key = i < j ? `${i}-${j}` : `${j}-${i}`
          if (seen.has(key)) return
          seen.add(key)
          const b = hubs[j]!
          seg.push(a.x, a.y, a.z, b.x, b.y, b.z)
        })
    })
    const links = new BufferGeometry()
    links.setAttribute("position", new Float32BufferAttribute(seg, 3))
    const linkMaterial = new LineBasicMaterial({ color: color("glow"), transparent: true, opacity: 0.5 })
    world.add(new LineSegments(links, linkMaterial))
    const hubGeometry = new BufferGeometry().setFromPoints(hubs)
    const hubMaterial = new PointsMaterial({ color: color("bright"), size: 4 * size.dpr, sizeAttenuation: false })
    world.add(new Points(hubGeometry, hubMaterial))

    // The hexagon at the center, upright and facing the viewer, inside a fainter one.
    const camera = new PerspectiveCamera(36, size.width / Math.max(1, size.height), 0.1, 100)
    camera.position.set(0, 3.1, 7.4)
    camera.lookAt(0, 0, 0)
    const hexagon = (r: number) =>
      new BufferGeometry().setFromPoints(
        Array.from({ length: 6 }, (_, k) => {
          const a = Math.PI / 2 + (k * Math.PI) / 3
          return new Vector3(Math.cos(a) * r, Math.sin(a) * r, 0)
        })
      )
    const core = new Group()
    core.add(new LineLoop(hexagon(0.34), new LineBasicMaterial({ color: color("bright") })))
    core.add(new LineLoop(hexagon(0.56), new LineBasicMaterial({ color: color("line"), transparent: true, opacity: 0.8 })))
    core.lookAt(camera.position)
    root.add(core)

    return {
      scene: root,
      camera,
      resize(s) {
        fieldMaterial.size = 2 * s.dpr
        hubMaterial.size = 4 * s.dpr
      },
      frame({ t, still, pointer }) {
        world.rotation.y = (still ? 0.6 : t * 0.035) + pointer.x * 0.18
        world.rotation.x = -pointer.y * 0.06
        linkMaterial.opacity = still ? 0.5 : 0.38 + 0.16 * Math.sin(t * 0.7)
        return true
      },
    }
  },
}

export default scene
