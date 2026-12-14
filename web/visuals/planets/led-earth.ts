import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Group,
  Mesh,
  Points,
  PointsMaterial,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
} from "three"

import type { ThreeScene } from "../../patterns/explorations/three/stage"
import { LIGHT, NOISE, SPHERE_VERT, fit, hue, lean, planetCamera, steer, u } from "./kit"

// The Earth on the LED wall (Home D's closing call to action, design lead, 2026-12-11; an LED gas giant in the brighter
// LEDs of the first LED planets before, taken out the same day). Drawn like the footer's wordmark wall
// (patterns/explorations/wordmark-dots.tsx), so the two read as one set: LEDs on the same 10px pitch, each at its own
// strength, most of them dim and a few brighter, a few blinking now and then, with no wave (design lead, 2026-12-11).
// It lights the wall's own LEDs (design lead, 2026-12-12): its grid is the LED wall's behind it, the same 10px pitch at
// the same places (found from the wall's canvas in its section), so the planet reads as a shape the wall shows, as the
// footer's word does, never as a second grid over the first (its own grid, from its canvas's corner, before).
// The Earth's colors (design lead, 2026-12-11; white land earlier that day): made only of the footer word's 2px LEDs,
// colored by what they show, mostly indigo (design lead, 2026-12-12; teal continents before): the sea indigo 500, the
// continents a lighter indigo, ice at the poles and a few drifting clouds white;
// between them the page's background, painted, so the ball is solid and hides what's behind it (design lead,
// 2026-12-12; a solid indigo sea earlier that day, and before it the sea in 1px LEDs, see-through). Lit from the upper
// left (the light follows the pointer, a sun you move across its face), the shading dithered: toward the night side
// fewer LEDs stay lit, with a few city lights on the land; a thin indigo atmosphere on the lit edge. A small satellite circles it on a faint dotted orbit, hidden behind it, its solar
// panels in amaranth, the complement to the planet's indigo and the one key mark (design lead, 2026-12-11;
// indigo earlier that day). Reduced motion: one still frame, no blinking.

// The footer wall's numbers: 10px apart, 2px LEDs lit and 1px ones in the dark, one LED in 30 blinking for 0.2
// seconds every 5 to 11 seconds, to 45%.
const PITCH = 10
// The satellite: one turn every 36 seconds, a little outside the planet (1.3 before, 10% larger, design lead,
// 2026-12-12).
const ORBIT = 1.43
const PERIOD = 36

const FRAGMENT = /* glsl */ `
  ${NOISE}
  uniform vec3 uLight; uniform float uPitch; uniform float uDpr; uniform float uTime; uniform float uMoving;
  uniform vec3 uStar; uniform vec3 uBg; uniform vec3 uSea; uniform vec3 uGlow; uniform vec3 uLand; uniform float uDepth;
  uniform vec2 uOrigin; uniform float uHeight;
  varying vec3 vP; varying vec3 vN;
  float hash(vec2 q, float salt) { return fract(sin(dot(q, vec2(127.1, 311.7)) + salt * 74.7) * 43758.5453); }
  void main() {
    // In CSS pixels from the canvas's top left, on the wall's grid: an LED of the wall at uOrigin + k * uPitch, and the
    // planet's 2px LED centered on it, from 1px before it to 1px after, as the wall's lit LEDs grow.
    vec2 css = vec2(gl_FragCoord.x, uHeight * uDpr - gl_FragCoord.y) / uDpr;
    vec2 q = css - uOrigin + 1.0;
    vec2 cell = floor(q / uPitch);
    vec2 local = mod(q, uPitch);
    vec3 n = normalize(vN);
    vec3 p = normalize(vP);
    // Each LED's own strength, as in the footer's word: 8 to 45%, skewed low.
    float on = 0.08 + pow(hash(cell, 2.0), 2.0) * 0.37;
    // The surface: continents from a fixed noise, ice at the poles, clouds drifting slowly over both.
    float landField = fbm(p * 1.7 + vec3(3.1, 0.0, 1.7)) + 0.12 * snoise(p * 5.0);
    float land = step(0.06, landField);
    float ice = smoothstep(0.8, 0.9, abs(p.y));
    float cloud = smoothstep(0.32, 0.6, fbm(p * 2.6 + vec3(uTime * 0.012, 0.0, -uTime * 0.008)));
    float white = max(ice, cloud * 0.85);
    // The light, and the shadow: the day side lit, fading across the terminator to the night side.
    float facing = dot(n, uLight);
    float day = smoothstep(-0.06, 0.3, facing);
    // The night side stays dimly lit, so the ball keeps its whole outline (design lead, 2026-12-12: at 12% it read as cut
    // off on the shadow side, its dark ball hiding the wall behind it).
    float light = mix(0.3, 0.45 + 0.55 * clamp(facing, 0.0, 1.0), day);
    // Every LED the footer word's 2px, colored by what it shows: the sea indigo, the land a lighter indigo, ice and
    // clouds white.
    vec3 c = mix(mix(uSea, uLand, land), uStar, white);
    float a = mix(0.3 + on * 1.1, 0.34 + on * 1.4, max(land, white)) * light;
    // The shading dithered, as the light falls off: past the terminator fewer LEDs stay lit, each at its own threshold,
    // the rest at the wall's faint strength.
    float keep = step(hash(cell, 7.0), smoothstep(0.0, 0.7, light));
    a = mix(0.1 + on * 0.2, a, keep);
    // A few city lights on the night side's land.
    float city = land * (1.0 - ice) * (1.0 - day) * step(hash(cell, 9.0), 0.07);
    c = mix(c, uStar, city);
    a = max(a, city * 0.4);
    // The atmosphere: the LEDs on the lit edge turn indigo and a little brighter.
    float rim = smoothstep(0.3, 0.0, n.z) * day;
    c = mix(c, uGlow, rim * 0.8);
    a = max(a, rim * 0.5);
    // A few LEDs blink, as in the footer.
    float period = 5.0 + hash(cell, 4.0) * 6.0;
    float blink = uMoving * step(hash(cell, 3.0), 1.0 / 30.0) * step(fract(uTime / period + hash(cell, 5.0)) * period, 0.2);
    a = mix(a, max(a, 0.45), blink);
    // The LED, a 2px square at the start of its cell; between the LEDs the page's background, painted, so the ball
    // stays solid and hides what's behind it.
    bool isLed = local.x < 2.0 && local.y < 2.0;
    gl_FragColor = vec4(isLed ? mix(uBg, c, clamp(a * uDepth, 0.0, 1.0)) : uBg, 1.0);
    #include <colorspace_fragment>
  }
`

// The satellite's LEDs: a finer pitch, so a small thing still reads, lit by the same light.
const SAT_VERT = /* glsl */ `
  varying vec3 vN;
  void main() {
    vN = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const SAT_FRAGMENT = /* glsl */ `
  uniform vec3 uLight; uniform float uDpr; uniform vec3 uColor; uniform vec3 uBg; uniform float uBase;
  varying vec3 vN;
  void main() {
    // Solid, so nothing shows through it: its LEDs over the page's background, painted.
    vec2 local = mod(gl_FragCoord.xy, 3.0 * uDpr);
    float lit = uBase + (1.0 - uBase) * clamp(dot(normalize(vN), uLight), 0.0, 1.0);
    bool isLed = local.x < 2.0 * uDpr && local.y < 2.0 * uDpr;
    gl_FragColor = vec4(isLed ? mix(uBg, uColor, 0.4 + 0.6 * lit) : uBg, 1.0);
    #include <colorspace_fragment>
  }
`

const scene: ThreeScene = {
  build({ color, size, renderer }) {
    const root = new Scene()
    const camera = planetCamera()
    const pivot = new Group()
    root.add(pivot)
    const light = new Vector3()
    const uniforms = {
      uLight: u(light),
      uPitch: u(PITCH),
      uDpr: u(size.dpr),
      uOrigin: u(new Vector2()),
      uHeight: u(size.height),
      uTime: u(0),
      uMoving: u(1),
      uStar: u(color("star")),
      // The section's own background, painted between the LEDs so the ball doesn't show as a disc (the scene's "bg"
      // came out a shade lighter than the call to action's).
      uBg: u(hue(color("bg"), "neutral-950", "neutral-25")),
      uGlow: u(color("glow")),
      uSea: u(hue(color("bg"), "indigo-500", "indigo-500")),
      // On light, from a white background, the LEDs a little stronger so their colors hold.
      uDepth: u(color("bg").getHSL({ h: 0, s: 0, l: 0 }).l > 0.5 ? 1.5 : 1),
      // The continents a lighter indigo than the sea on dark, a darker one on light, so they stand out from it.
      uLand: u(hue(color("bg"), "indigo-300", "indigo-700")),
    }

    // The wall's grid, found from the largest other canvas in the planet's section (the CTA's LED wall): its LEDs sit
    // 10px apart, centered in its canvas (twinkle-dots.tsx), so the first one's place, relative to this canvas, is
    // where the planet's grid starts. Measured again on a resize and every second, as the layout settles.
    const self = renderer.domElement
    let measured = -1
    const align = () => {
      const found = self.closest("section")?.querySelectorAll<HTMLCanvasElement>("canvas")
      const walls = Array.from(found ?? ([] as HTMLCanvasElement[])).filter((c) => c !== self)
      const wall = walls.sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight)[0]
      if (!wall) return
      const w = wall.getBoundingClientRect()
      const me = self.getBoundingClientRect()
      const x0 = Math.round((w.width - (Math.floor(w.width / PITCH) - 1) * PITCH) / 2)
      const y0 = Math.round((w.height - (Math.floor(w.height / PITCH) - 1) * PITCH) / 2)
      uniforms.uOrigin.value.set(w.left + x0 - me.left, w.top + y0 - me.top)
    }

    // The Earth, tilted a little, turning slowly.
    const body = new Group()
    body.rotation.set(0.12, 0, 0.36)
    pivot.add(body)
    // Solid, not see-through (design lead, 2026-12-12), so the satellite and the orbit's far half are hidden behind it.
    const earth = new Mesh(
      new SphereGeometry(1, 128, 96),
      new ShaderMaterial({ uniforms, vertexShader: SPHERE_VERT, fragmentShader: FRAGMENT })
    )
    body.add(earth)

    // The orbit, a circle around the planet's center seen nearly edge-on: 24 degrees open to the viewer and tilted 17
    // degrees, so it reads as a flat ellipse that crosses in front of the planet's face and passes behind it, as a real
    // orbit seen from the side (design lead, 2026-12-11: 70 degrees open before, nearly face-on, which read as a second,
    // offset outline around the planet). Its near half passes over the upper face, the part of the planet the section
    // shows (its center is near the section's bottom edge), and its far half behind it, lower down.
    const orbit = new Group()
    orbit.rotation.set(-0.42, 0, -0.3)
    pivot.add(orbit)
    const path: number[] = []
    for (let i = 0; i < 220; i += 1) {
      const a = (i / 220) * Math.PI * 2
      path.push(Math.cos(a) * ORBIT, 0, Math.sin(a) * ORBIT)
    }
    const pathGeo = new BufferGeometry()
    pathGeo.setAttribute("position", new BufferAttribute(new Float32Array(path), 3))
    const pathMat = new PointsMaterial({
      color: color("star"),
      size: size.dpr,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0.22,
    })
    orbit.add(new Points(pathGeo, pathMat))

    // The satellite: a body and two solar panels, the panels in amaranth, the complement to the planet's indigo.
    const satUniforms = (c: "star" | "accent", base: number) => ({
      uLight: uniforms.uLight,
      uDpr: uniforms.uDpr,
      uColor: u(color(c)),
      uBg: uniforms.uBg,
      uBase: u(base),
    })
    const satMat = (c: "star" | "accent", base: number) =>
      new ShaderMaterial({ uniforms: satUniforms(c, base), vertexShader: SAT_VERT, fragmentShader: SAT_FRAGMENT })
    // Small, about 70px across, its panels facing the viewer so they read as panels, not as a ring; it moves along the
    // orbit, turned with it, but keeps facing front.
    const sat = new Group()
    sat.add(new Mesh(new BoxGeometry(0.045, 0.06, 0.045), satMat("star", 0.3)))
    for (const side of [-1, 1]) {
      const panel = new Mesh(new BoxGeometry(0.07, 0.05, 0.004), satMat("accent", 0.55))
      panel.position.x = side * 0.07
      sat.add(panel)
    }
    pivot.add(sat)
    const along = new Vector3()

    return {
      scene: root,
      camera,
      resize(s) {
        fit(camera, s, 1.05, 0.8)
        uniforms.uDpr.value = s.dpr
        uniforms.uHeight.value = s.height
        align()
        pathMat.size = s.dpr
      },
      frame({ t, still, pointer }) {
        if (t - measured > 1 || measured < 0) {
          measured = t
          align()
        }
        uniforms.uTime.value = t
        uniforms.uMoving.value = still ? 0 : 1
        earth.rotation.y = t * 0.04
        const a = (t / PERIOD) * Math.PI * 2 + 2.2
        sat.position.copy(along.set(Math.cos(a) * ORBIT, 0, Math.sin(a) * ORBIT).applyEuler(orbit.rotation))
        sat.rotation.set(0.1, 0.3 * Math.sin(a), -0.12)
        steer(light, pointer, 1.4, LIGHT)
        lean(pivot, pointer, 0.5)
      },
    }
  },
}

export default scene
