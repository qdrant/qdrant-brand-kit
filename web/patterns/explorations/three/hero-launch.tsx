import {
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  EllipseCurve,
  Float32BufferAttribute,
  Group,
  Line,
  LineBasicMaterial,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Scene,
  Vector3,
} from "three"

import type { ThreeScene } from "./stage"

// The Startup Program hero (proposal, 2026-12-02; replaces the site's startups-program.svg, with no rocket): a
// launch, as data. A planet of points, lit on one side, with an orbit around it; a vector trail leaves the orbit and
// climbs away up and to the right, its head bright and its tail fading, starting again every seven seconds. Square
// points like the Space pattern's stars; scene colors only (--web-scene-*), no amaranth. For reduced motion, one still
// frame with the trail at full length (the stage's t = 12). Only the planet's points turn; the orbit stays put, so the
// trail leaves from a point on it in every frame. Point sizes follow the canvas's pixel ratio (resize).

const DOTS = 1300
const GOLDEN = Math.PI * (3 - Math.sqrt(5))
const TRAIL = 160
const CYCLE = 7

const scene: ThreeScene = {
  build({ size, color }) {
    const root = new Scene()
    const world = new Group()
    root.add(world)

    // The planet: points on a sphere, brighter on the side facing the light (up and right).
    const R = 1.25
    const light = new Vector3(0.6, 0.7, 0.4).normalize()
    const star = color("star")
    const dim = color("dim")
    const pos: number[] = []
    const col: number[] = []
    for (let i = 0; i < DOTS; i++) {
      const y = 1 - (i / (DOTS - 1)) * 2
      const r = Math.sqrt(1 - y * y)
      const v = new Vector3(Math.cos(GOLDEN * i) * r, y, Math.sin(GOLDEN * i) * r)
      pos.push(v.x * R, v.y * R, v.z * R)
      const lit = Math.max(0, v.dot(light))
      const c = dim.clone().lerp(star, lit)
      col.push(c.r, c.g, c.b)
    }
    const planet = new Group()
    planet.position.set(-1.3, -0.45, 0)
    const sphere = new BufferGeometry()
    sphere.setAttribute("position", new Float32BufferAttribute(pos, 3))
    sphere.setAttribute("color", new Float32BufferAttribute(col, 3))
    const sphereMaterial = new PointsMaterial({ size: 1.6 * size.dpr, sizeAttenuation: false, vertexColors: true })
    planet.add(new Points(sphere, sphereMaterial))

    // The orbit, a tilted ellipse around the planet.
    const ring = new EllipseCurve(0, 0, 2.0, 2.0, 0, Math.PI * 2, false, 0).getPoints(160)
    const orbit = new Line(
      new BufferGeometry().setFromPoints(ring.map((p) => new Vector3(p.x, 0, p.y))),
      new LineBasicMaterial({ color: color("line"), transparent: true, opacity: 0.9 })
    )
    orbit.rotation.set(0.32, 0, 0.24)
    orbit.position.copy(planet.position)
    world.add(planet, orbit)

    // The trail: from a point on the orbit, out and up to the top right.
    const start = new Vector3(2.0, 0, 0).applyEuler(orbit.rotation).add(planet.position)
    const path = new CatmullRomCurve3([
      start,
      start.clone().add(new Vector3(0.7, 0.5, 0.3)),
      new Vector3(1.9, 0.9, 0.2),
      new Vector3(2.7, 1.9, -0.2),
      new Vector3(3.3, 2.8, -0.6),
    ])
    const along = path.getSpacedPoints(TRAIL - 1)
    const trailGeometry = new BufferGeometry().setFromPoints(along)
    const glow = color("glow")
    const tail = color("line")
    const trailColors = new Float32BufferAttribute(new Float32Array(TRAIL * 3), 3)
    trailGeometry.setAttribute("color", trailColors)
    world.add(new Line(trailGeometry, new LineBasicMaterial({ vertexColors: true })))
    const headMaterial = new PointsMaterial({ color: color("bright"), size: 5 * size.dpr, sizeAttenuation: false })
    const head = new Points(new BufferGeometry().setFromPoints([along[0]!]), headMaterial)
    world.add(head)

    const camera = new PerspectiveCamera(34, size.width / Math.max(1, size.height), 0.1, 100)
    camera.position.set(0.9, 0.9, 10.8)
    camera.lookAt(0.9, 0.75, 0)

    // The trail as far as u (0 to 1): bright at the head, fading to the line color, hidden beyond it. One scratch
    // color, so a frame allocates nothing.
    const c = new Color()
    const draw = (u: number) => {
      const n = Math.max(1, Math.round(u * (TRAIL - 1)))
      for (let i = 0; i < TRAIL; i++) {
        if (i <= n) c.copy(tail).lerp(glow, (i / n) * (i / n))
        else c.setRGB(0, 0, 0)
        trailColors.setXYZ(i, c.r, c.g, c.b)
      }
      trailColors.needsUpdate = true
      trailGeometry.setDrawRange(0, n + 1)
      const at = along[n]!
      head.geometry.attributes.position!.setXYZ(0, at.x, at.y, at.z)
      head.geometry.attributes.position!.needsUpdate = true
    }

    return {
      scene: root,
      camera,
      resize(s) {
        sphereMaterial.size = 1.6 * s.dpr
        headMaterial.size = 5 * s.dpr
      },
      frame({ t, still, pointer }) {
        const phase = still ? 1 : Math.min(1, (t % CYCLE) / (CYCLE * 0.8))
        draw(1 - Math.pow(1 - phase, 2))
        planet.rotation.y = still ? 0.4 : t * 0.08
        world.rotation.set(-pointer.y * 0.05, pointer.x * 0.12, 0)
        return true
      },
    }
  },
}

export default scene
