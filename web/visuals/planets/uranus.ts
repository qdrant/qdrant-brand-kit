import {
  BufferAttribute,
  BufferGeometry,
  Group,
  LineBasicMaterial,
  LineLoop,
  Mesh,
  Points,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
} from "three"

import { labels } from "../../patterns/explorations/three/graphic-kit"
import type { ThreeScene } from "../../patterns/explorations/three/stage"
import { SPHERE_VERT, fit, lean, planetCamera, steer, u } from "./kit"

// Uranus, orrery (PL-09): Uranus on its side, its axis tilted 98 degrees, inside the hairline orbits of its five
// major moons, each moon a point travelling its orbit with its name in mono beside it, like a line-drawn orrery. From
// the engraved orreries and solar-system diagrams in the references. Over the frame the orbits brighten and the moons
// speed up.

// The five major moons: name, orbital radius in planet radii (from NASA's fact sheets, rounded), and period in days.
const MOONS = [
  ["Miranda", 5.1, 1.41],
  ["Ariel", 7.5, 2.52],
  ["Umbriel", 10.4, 4.14],
  ["Titania", 17.1, 8.71],
  ["Oberon", 22.8, 13.46],
] as const

// The orbits drawn on a compressed scale, so the inner moons don't crowd the planet: radius as a square root.
const scaled = (r: number) => 1.25 + Math.sqrt(r - 4) * 0.42

export default {
  build({ color, renderer, palette }) {
    const scene = new Scene()
    const camera = planetCamera(28)
    const pivot = new Group()
    scene.add(pivot)
    // The system's plane, tilted toward us so the orbits read as ellipses, and Uranus's axis lying in it.
    const system = new Group()
    system.rotation.set(1.18, 0, 0.32)
    pivot.add(system)
    const light = new Vector3()

    const uniforms = {
      uLight: u(light),
      uPale: u(color("bright")),
      uDeep: u(color("violet")),
      uBg: u(color("bg")),
    }
    const planet = new Mesh(
      new SphereGeometry(1, 96, 64),
      new ShaderMaterial({
        uniforms,
        vertexShader: SPHERE_VERT,
        fragmentShader: /* glsl */ `
          uniform vec3 uLight; uniform vec3 uPale; uniform vec3 uDeep; uniform vec3 uBg;
          varying vec3 vP; varying vec3 vN;
          void main() {
            vec3 n = normalize(vN);
            float lit = clamp((dot(n, uLight) + 0.1) / 1.1, 0.0, 1.0);
            // Faint bands around its (sideways) axis.
            float band = 0.5 + 0.5 * sin(vP.x * 14.0);
            vec3 c = mix(uDeep, uPale, 0.35 + 0.1 * band);
            c = mix(uBg, c, pow(lit, 0.9));
            c += uPale * pow(1.0 - max(n.z, 0.0), 3.0) * 0.25 * lit;
            gl_FragColor = vec4(c, 1.0);
            #include <colorspace_fragment>
          }
        `,
      })
    )
    planet.scale.setScalar(0.62)
    system.add(planet)

    // Its thin rings, around its equator: perpendicular to the system's plane, as Uranus lies on its side.
    const ringMat = new LineBasicMaterial({
      color: color("label"),
      transparent: true,
      opacity: 0.6,
    })
    const circle = (r: number, n = 192) => {
      const g = new BufferGeometry()
      const a = new Float32Array(n * 3)
      for (let i = 0; i < n; i++) {
        a[i * 3] = Math.cos((i / n) * Math.PI * 2) * r
        a[i * 3 + 2] = Math.sin((i / n) * Math.PI * 2) * r
      }
      g.setAttribute("position", new BufferAttribute(a, 3))
      return g
    }
    const rings = new Group()
    rings.rotation.z = Math.PI / 2 - 0.03
    for (const r of [0.8, 0.84, 0.9])
      rings.add(new LineLoop(circle(r), ringMat))
    system.add(rings)

    const orbitMat = new LineBasicMaterial({
      color: color("line"),
      transparent: true,
      opacity: 0.9,
    })
    for (const [, r] of MOONS)
      system.add(new LineLoop(circle(scaled(r)), orbitMat))

    const moonGeo = new BufferGeometry()
    moonGeo.setAttribute(
      "position",
      new BufferAttribute(new Float32Array(MOONS.length * 3), 3)
    )
    const moonMat = new ShaderMaterial({
      uniforms: { uColor: u(color("star")), uDpr: u(1) },
      vertexShader: /* glsl */ `
        uniform float uDpr;
        void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = 5.0 * uDpr; }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        void main() {
          if (length(gl_PointCoord - 0.5) > 0.5) discard;
          gl_FragColor = vec4(uColor, 1.0);
          #include <colorspace_fragment>
        }
      `,
    })
    const moons = new Points(moonGeo, moonMat)
    system.add(moons)

    const kit = labels(renderer, palette)
    const tags = MOONS.map(([name]) => kit.tag("font-size:12px", name))
    const center = kit.tag(`font-size:12px;color:${palette.star}`, "Uranus")
    const positions = moonGeo.getAttribute("position") as BufferAttribute
    const p = new Vector3()
    const phase = MOONS.map((_, i) => i * 2.1)
    let clock = 0

    return {
      scene,
      camera,
      resize(s) {
        fit(camera, s, scaled(22.8) * 1.02, 0.96)
        moonMat.uniforms.uDpr!.value = s.dpr
      },
      dispose() {
        kit.dispose()
      },
      frame({ dt, pointer, size }) {
        clock += dt * (1 + pointer.hover * 3)
        steer(light, pointer, 0.8)
        lean(pivot, pointer, 0.7)
        orbitMat.opacity = 0.7 + 0.3 * pointer.hover
        planet.rotation.x = clock * 0.3
        MOONS.forEach(([, r, period], i) => {
          const a = phase[i]! + (clock * 1.4) / period
          positions.setXYZ(
            i,
            Math.cos(a) * scaled(r),
            0,
            Math.sin(a) * scaled(r)
          )
        })
        positions.needsUpdate = true
        pivot.updateMatrixWorld()
        MOONS.forEach((_, i) => {
          p.fromBufferAttribute(positions, i)
          const [x, y] = kit.screen(p, system, camera, size)
          kit.place(tags[i]!, x + 8, y - 7, 0.55 + 0.45 * pointer.hover)
        })
        const [cx, cy] = kit.screen(p.set(0, 0, 0), system, camera, size)
        kit.place(
          center,
          cx - kit.width(center) / 2,
          cy + size.height * 0.1,
          0.9
        )
      },
    }
  },
} satisfies ThreeScene
