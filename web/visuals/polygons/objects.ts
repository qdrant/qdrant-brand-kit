import { box, lathe, merge, panel, path, place, rod, sphere, type Part, type V } from "./kit"

// The polygon collection's nine objects, each built only from the kit's parts (./kit.ts), in units of EDGE. `yaw` turns
// the object to the side it reads best from; the view itself is the same for all (./index.tsx). `hue` is its glass's
// color in the Color style, a hue from the color primitives (--qd-color-<hue>-<step>).

export type Hue = "indigo" | "amaranth" | "blue" | "teal" | "green" | "orange" | "purple" | "pink"
export type PolygonObject = { id: string; yaw: number; hue: Hue; build: () => Part }

const Q = Math.PI / 2

// A satellite: a box body, two solar wings on booms, a dish on a mast and an antenna.
const satellite: PolygonObject = {
  id: "satellite",
  hue: "blue",
  yaw: -0.5,
  build: () =>
    merge(
      box(2.5, 3, 2.5),
      rod([1.25, 0, 0], [2.4, 0, 0]),
      rod([-1.25, 0, 0], [-2.4, 0, 0]),
      place(panel(4, 2.2), { at: [4.4, 0, 0], rot: [0.5, 0, 0] }),
      place(panel(4, 2.2), { at: [-4.4, 0, 0], rot: [0.5, 0, 0] }),
      rod([0, 1.5, 0], [0, 2.4, 0]),
      place(lathe([[0, 0], [0.9, 0.15], [1.8, 0.7]]), { at: [0, 2.4, 0], rot: [0, 0, -0.35] }),
      rod([0.6, -1.5, 0.6], [1.4, -3.4, 1.4])
    ),
}

// A rocket: a body, an ogive nose, a nozzle and four fins, leaning into its climb.
const rocket: PolygonObject = {
  id: "rocket",
  hue: "orange",
  yaw: -0.6,
  build: () => {
    const fins = [0, 1, 2, 3].map((k) => place(fin(), { rot: [0, k * Q, 0] }))
    return place(
      merge(
        lathe([[0, 0], [1.3, 0], [1.3, 5], [1.18, 6.1], [0.75, 7.1], [0, 7.8]]),
        lathe([[0.55, 0], [0.95, -1.1]]),
        ...fins
      ),
      { rot: [0, 0, -0.32] }
    )
  },
}
function fin(): Part {
  // A swept fin, out from the body's side.
  return merge(
    path([[1.3, 2.2, 0], [2.5, 0.2, 0], [2.5, -0.6, 0], [1.3, 0, 0]]),
    rod([1.3, 0, 0], [2.5, 0.2, 0]),
    rod([1.3, 1.1, 0], [2.5, 0.2, 0])
  )
}

// Qbot's head (the mascot, 3D style): a rounded helmet a little wider than tall, its visor a flatter face, an ear disc
// on each side, the stripe over the top and the collar below.
const R_HEAD = 3.2
const qbot: PolygonObject = {
  id: "qbot",
  hue: "amaranth",
  yaw: -0.45,
  build: () => {
    const visor = 2.05
    const helmet = sphere(R_HEAD, ([x, y, z]): V => {
      let p: V = [x * 1.12, y * 0.95, z]
      // The visor: the front pressed flatter, inside a rounded rectangle.
      const inside = Math.abs(p[0]) < 2.7 && p[1] > -1.5 && p[1] < 1.5
      if (inside && p[2] > visor) p = [p[0], p[1], visor + (p[2] - visor) * 0.3]
      return p
    })
    const stripe = (x: number) =>
      path(
        Array.from({ length: 9 }, (_, i): V => {
          const a = -1.1 + (i / 8) * 1.9
          return [x, Math.cos(a) * R_HEAD * 0.95 * 1.04, Math.sin(a) * R_HEAD * 1.04]
        })
      )
    // The visor's rim: a rounded rectangle on the helmet's face, just in front of it.
    const rim = path(
      Array.from({ length: 33 }, (_, i): V => {
        const a = (i / 32) * Math.PI * 2
        const [c, n] = [Math.cos(a), Math.sin(a)]
        // A superellipse: a rectangle with round corners.
        const x = Math.sign(c) * Math.abs(c) ** 0.45 * 2.55
        const y = Math.sign(n) * Math.abs(n) ** 0.45 * 1.4
        const z = Math.sqrt(Math.max(0, R_HEAD ** 2 - (x / 1.12) ** 2 - (y / 0.95) ** 2))
        return [x, y, Math.min(z, visor + (z - visor) * 0.3) + 0.08]
      })
    )
    const ear = lathe([[0, 0], [1.05, 0], [1.05, 0.45], [0.6, 0.7], [0, 0.7]])
    return merge(
      helmet,
      rim,
      stripe(0.5),
      stripe(-0.5),
      place(ear, { at: [R_HEAD * 1.1, 0.1, 0], rot: [0, 0, -Q] }),
      place(ear, { at: [-R_HEAD * 1.1, 0.1, 0], rot: [0, 0, Q] }),
      lathe([[1.9, -3.35], [2.5, -3.1], [2.5, -2.55]])
    )
  },
}

// A space station: a hub, a truss, four solar arrays and two modules.
const station: PolygonObject = {
  id: "station",
  hue: "teal",
  yaw: -0.65,
  build: () => {
    const module = lathe([[0, 0], [0.85, 0], [0.85, 3], [0, 3]])
    const arrays = [-1, 1].flatMap((sx) => [-1, 1].map((sz) => place(panel(2.2, 3.4), { at: [sx * 4.6, 0, sz * 2.3] })))
    return merge(
      sphere(1.4),
      box(11, 0.8, 0.8),
      ...arrays,
      place(module, { at: [0, 0, 1.1], rot: [Q, 0, 0] }),
      place(module, { at: [0, 0, -1.1], rot: [-Q, 0, 0] })
    )
  },
}

// A lunar lander: the descent stage, the faceted ascent stage, four legs with their pads and struts, and a dish.
const lander: PolygonObject = {
  id: "lander",
  hue: "purple",
  yaw: -0.7,
  build: () => {
    const legs = [0, 1, 2, 3].flatMap((k) => {
      const a = k * Q + Math.PI / 4
      const [c, s] = [Math.cos(a), Math.sin(a)]
      const foot: V = [c * 3.6, -3, s * 3.6]
      return [
        rod([c * 2.2, 0, s * 2.2], foot),
        rod([c * 2.2, -0.9, s * 2.2], [c * 3.2, -2.4, s * 3.2]),
        place(lathe([[0, 0], [0.65, 0]], 6), { at: foot }),
      ]
    })
    return merge(
      box(3.4, 1.8, 3.4),
      place(lathe([[0, 0], [1.6, 0], [1.6, 1.4], [1.0, 2.3], [0, 2.3]], 6), { at: [0, 0.9, 0] }),
      ...legs,
      rod([0.6, 3.2, 0], [1.1, 4, 0]),
      place(lathe([[0, 0], [0.6, 0.15], [1.1, 0.5]]), { at: [1.1, 4, 0], rot: [0, 0, -0.6] })
    )
  },
}

// An asteroid: a sphere dented and stretched by a few waves, so it's lumpy but its faces stay about EDGE.
const asteroid: PolygonObject = {
  id: "asteroid",
  hue: "green",
  yaw: -0.4,
  build: () =>
    sphere(3.4, ([x, y, z]): V => {
      const u = [x / 3.4, y / 3.4, z / 3.4]
      const bump =
        0.16 * Math.sin(u[0]! * 3.1 + 1.2) * Math.cos(u[1]! * 2.7) +
        0.1 * Math.sin(u[2]! * 4.3 + u[0]! * 2) +
        -0.22 * Math.max(0, 1 - Math.hypot(u[0]! - 0.5, u[1]! - 0.45, u[2]! - 0.7) / 0.5)
      const k = 1 + bump
      return [x * k * 1.3, y * k * 0.85, z * k]
    }),
}

// A ringed planet: a sphere and its tilted ring.
const ringed: PolygonObject = {
  id: "ringed",
  hue: "indigo",
  yaw: -0.3,
  build: () => merge(sphere(2.7), place(lathe([[3.7, 0], [5.4, 0]]), { rot: [0.25, 0, 0.3] })),
}

// A crew capsule: the heat shield, the conical body, the docking ring and the trunk under it.
const capsule: PolygonObject = {
  id: "capsule",
  hue: "blue",
  yaw: -0.5,
  build: () =>
    place(
      merge(
        lathe([[0, -0.3], [2.6, 0.3], [1.2, 3.6], [0.9, 3.9]]),
        lathe([[0.9, 3.9], [0.9, 4.4], [0, 4.4]]),
        lathe([[2.4, 0.3], [2.4, -2.4], [0, -2.4]])
      ),
      { rot: [0.22, 0, -0.2] }
    ),
}

// A deep-space probe: the high-gain dish and its feed, the ten-sided bus, a long magnetometer boom, the power boom with
// its three generators, and the science boom with its platform.
const probe: PolygonObject = {
  id: "probe",
  hue: "teal",
  yaw: -0.8,
  build: () => {
    const rtg = lathe([[0, 0], [0.45, 0], [0.45, 0.9], [0, 0.9]], 6)
    // Tipped toward the viewer, so the dish reads as a dish.
    const probe = merge(
      lathe([[0, 0], [1.5, 0.2], [2.9, 0.85]]),
      rod([0, 0, 0], [0, 1.6, 0]),
      lathe([[0, -0.2], [1.3, -0.2], [1.3, -1.2], [0, -1.2]], 10),
      rod([1.3, -0.7, 0], [5, -1.4, 0]),
      rod([-1.0, -0.7, 0.8], [-3.6, -1.2, 2.6]),
      ...[0, 1, 2].map((k) => place(rtg, { at: [-1.7 - k * 0.65, -0.95 - k * 0.12, 1.4 + k * 0.45], rot: [0, 0, Q * 0.9] })),
      rod([-1.0, -0.7, -0.8], [-3.6, -1.0, -2.8]),
      place(box(1, 1, 1), { at: [-4.1, -1.0, -3.1] })
    )
    return place(probe, { rot: [0.75, 0, 0.15] })
  },
}

export const objects = { satellite, rocket, qbot, station, lander, asteroid, ringed, capsule, probe }
export type PolygonId = keyof typeof objects
