import {
  BufferAttribute,
  BufferGeometry,
  Color,
  CustomBlending,
  DataTexture,
  FloatType,
  LinearSRGBColorSpace,
  Matrix4,
  OneFactor,
  OneMinusSrcAlphaFactor,
  PerspectiveCamera,
  Points,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  Vector3,
  WebGLRenderer,
} from "three"
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js"

import {
  AIR,
  DOTS,
  makeAirSacs,
  makeEarth,
  makeLungs,
  PATH_STEPS,
  type BreathForm,
} from "@/components/breath-forms"
import { lungsModel } from "@/components/lungs"

/** What the dots draw. */
export type BreathPlace = "lungs" | "airways" | "air-sacs" | "earth"

export type BreathMoment = {
  /** What the dots are, and what they are turning into. */
  from: BreathPlace
  to: BreathPlace
  /** How far they have turned, from 0 to 1. */
  turned: number
  /** How full the lungs are, from 0 to 1. */
  volume: number
}

export type BreathScene = {
  draw: (moment: BreathMoment, seconds: number) => void
  dispose: () => void
}

type Place = {
  /** Width and height to fit on the screen, in the form's own units. */
  width: number
  height: number
  /** The middle of the picture, in the form's own units. */
  at: [number, number, number]
  /** Around and above, in degrees. */
  turn: number
  tilt: number
  /** Degrees a second, for things that go round. */
  spin: number
  /** How much the breath stretches it: like a bellows, or like a balloon. */
  bellows: number
  balloon: number
  /** Air fills this form as you breathe in. The Earth fills as you breathe out. */
  fills: "in" | "out"
  dot: number
  /** How big and bright the air is inside, where 1 is as outside. */
  grain: number
}

const places: Record<BreathPlace, Place> = {
  lungs: {
    width: 5.1,
    height: 7.1,
    at: [0, 0.1, 0],
    turn: 0,
    tilt: 4,
    spin: 0,
    bellows: 1,
    balloon: 0,
    fills: "in",
    dot: 0.026,
    grain: 0.8,
  },
  airways: {
    width: 3.5,
    height: 4.5,
    at: [0, 0.15, 0],
    turn: 0,
    tilt: 6,
    spin: 0,
    bellows: 1,
    balloon: 0,
    fills: "in",
    dot: 0.021,
    grain: 0.72,
  },
  "air-sacs": {
    width: 3.3,
    height: 4.1,
    at: [0, 0.2, 0],
    turn: 0,
    tilt: 4,
    spin: 3,
    bellows: 0,
    balloon: 1,
    fills: "in",
    dot: 0.025,
    grain: 0.72,
  },
  earth: {
    width: 2.3,
    height: 3.3,
    at: [0, 0, 0],
    turn: -42,
    tilt: 18,
    spin: 7,
    bellows: 0,
    balloon: 0,
    fills: "out",
    dot: 0.0135,
    grain: 0.5,
  },
}

const shared = /* glsl */ `
  uniform float time;
  uniform float turned;
  uniform float pixels;
  uniform float still;
  uniform mat4 placeA;
  uniform mat4 placeB;
  uniform vec2 bellows;
  uniform vec2 dotSize;
  uniform float volume;
  uniform float tall;
  varying vec4 vColor;
  varying float vSoft;

  // Lungs hang from the top. The floor drops and the sides move out.
  vec3 breathe(vec3 p, float amount) {
    float below = clamp((1.75 - p.y) / 4.0, 0.0, 1.0);
    float v = clamp(volume * 1.15 - below * 0.15, 0.0, 1.0);
    vec3 grow = mix(vec3(0.8, 0.8, 0.78), vec3(1.07, 1.09, 1.12), v) - 1.0;
    float side = smoothstep(0.0, 0.4, below);
    return p + amount * vec3(
      p.x * grow.x * side,
      min(p.y - 1.75, 0.0) * grow.y,
      (p.z + 0.3) * grow.z * side
    );
  }

  vec3 wander(vec3 p) {
    return vec3(
      sin(p.y * 2.1 + time * 0.31) + sin(p.z * 3.7 - time * 0.23),
      sin(p.z * 2.3 + time * 0.27) + sin(p.x * 3.1 + time * 0.19),
      sin(p.x * 2.7 - time * 0.29) + sin(p.y * 3.3 + time * 0.21)
    ) * 0.5;
  }

  // Dots away from the middle of the picture go soft, as in a photograph.
  void show(vec3 world, float size, vec3 color, float solid, float strength) {
    vec4 view = viewMatrix * vec4(world, 1.0);
    gl_Position = projectionMatrix * view;
    float blur = max(0.0, abs(world.z) - 0.35) * 0.02;
    float drawn = size + blur;
    float fade = (size * size) / (drawn * drawn);
    vSoft = clamp(blur / size * 0.5, 0.12, 1.0);
    float across = drawn * pixels / -view.z;
    // A dot under a pixel wide gets dimmer, not smaller.
    fade *= min(1.0, across * across / 2.0);
    gl_PointSize = max(across, 1.4);
    // Keeps the dots faint behind the words.
    vec2 at = gl_Position.xy / gl_Position.w;
    float low = 1.0 - smoothstep(-0.68, -0.5, at.y);
    float corner = max(1.0 - smoothstep(-0.4, -0.12, at.x), smoothstep(0.55, 0.7, at.x));
    float high = smoothstep(0.58, 0.78, at.y);
    strength *= 1.0 - mix(low * corner * 0.88, max(low * 0.9, high * 0.6), tall);
    float alpha = clamp(strength * mix(fade, sqrt(fade), 0.45), 0.0, 1.0);
    vColor = vec4(color * alpha, solid * alpha);
  }
`

const fragmentShader = /* glsl */ `
  varying vec4 vColor;
  varying float vSoft;
  void main() {
    float r = length(gl_PointCoord - 0.5) * 2.0;
    float a = 1.0 - smoothstep(1.0 - vSoft, 1.0, r);
    if (a <= 0.0) discard;
    gl_FragColor = vColor * a;
  }
`

const dotShader = /* glsl */ `
  attribute vec3 pointB;
  attribute vec3 normalB;
  attribute vec2 tint;
  attribute vec2 tintB;
  attribute vec3 seed;
  uniform vec3 body;
  uniform vec3 blue;
  uniform vec3 red;
  ${shared}

  vec3 paint(float blood) {
    // Blood reddens where it meets the air, more as more air arrives.
    float fresh = smoothstep(0.5, 1.0, blood + (volume - 0.6) * 0.5);
    return mix(body, mix(blue, red, fresh), step(0.25, blood));
  }

  void main() {
    float go = smoothstep(seed.x * 0.5, seed.x * 0.5 + 0.5, turned);
    vec3 a = (placeA * vec4(breathe(position, bellows.x), 1.0)).xyz;
    vec3 b = (placeB * vec4(breathe(pointB, bellows.y), 1.0)).xyz;
    vec3 n = normalize(mix(mat3(placeA) * normal / length(placeA[0]),
      mat3(placeB) * normalB / length(placeB[0]), go) + 1e-4);
    vec3 p = mix(a, b, go);
    float flight = sin(3.14159 * go) * (1.0 - still);
    p += flight * (wander(p * 1.5 + seed * 2.0) * 0.16 + (seed - 0.5) * 0.14);
    p += n * (seed.y - 0.5) * 0.006;

    vec3 look = normalize(cameraPosition - p);
    float facing = dot(n, look);
    float light = max(dot(n, normalize(vec3(-0.55, 0.65, 0.6))), 0.0);
    float rim = pow(1.0 - abs(facing), 2.0);
    float front = smoothstep(-0.25, 0.25, facing);
    float shade = (0.1 + 0.95 * light * light + 0.55 * rim) * mix(0.16, 1.0, front);
    shade = mix(shade, 0.8, flight);
    vec2 t = mix(tint, tintB, go);
    float blood = go < 0.5 ? tint.x : tintB.x;
    float isBlood = step(0.25, blood);
    // Blood keeps moving along its vessels.
    float pulse = 0.8 + 0.35 * sin(seed.z * 6.3 + time * 3.0);
    shade = mix(shade, (0.45 + 0.6 * light) * mix(0.12, 1.0, front) * pulse, isBlood);
    vec3 color = paint(blood);
    float size = mix(dotSize.x, dotSize.y, go) * (0.6 + 0.55 * min(shade, 1.0)) * (0.8 + 0.4 * seed.z);
    show(p, size, color, mix(0.25, 1.0, isBlood), shade * t.y);
  }
`

const airShader = /* glsl */ `
  attribute vec4 end;
  attribute vec4 endB;
  attribute vec3 seed;
  uniform sampler2D pathsA;
  uniform sampler2D pathsB;
  uniform vec2 fill;
  uniform vec3 air;
  uniform vec2 spread;
  uniform vec2 grain;
  ${shared}

  vec4 stepOf(sampler2D paths, float row, float at) {
    float i = floor(at);
    return mix(
      texelFetch(paths, ivec2(int(i), int(row)), 0),
      texelFetch(paths, ivec2(int(min(i + 1.0, ${PATH_STEPS - 1}.0)), int(row)), 0),
      at - i
    );
  }

  // Where a grain is on its way from the room to the end of its path.
  vec3 travel(vec3 home, vec4 end, sampler2D paths, mat4 place, float amount, float fill, out float inside, out float crowd) {
    float u = clamp(fill * 1.75 - seed.x * 0.75, 0.0, 1.0);
    float along = clamp((u - 0.3) / 0.52, 0.0, 1.0) * ${PATH_STEPS - 1}.0;
    vec4 way = stepOf(paths, end.w, along);
    vec2 turn = vec2(seed.y * 6.283 + along * 0.25, sqrt(seed.z));
    vec3 off = vec3(cos(turn.x), 0.0, sin(turn.x)) * turn.y * way.w * 0.7;
    vec3 p = way.xyz + off;
    float settle = smoothstep(0.8, 1.0, u);
    p = mix(p, end.xyz + wander(end.xyz * 3.0 + seed) * 0.05 * (1.0 - still), settle);
    p = (place * vec4(breathe(p, amount), 1.0)).xyz;
    float leave = clamp(u / 0.3, 0.0, 1.0);
    inside = smoothstep(0.6, 1.0, leave);
    // So many share the windpipe that each must be fainter there.
    crowd = inside * (1.0 - settle);
    // Gathers slowly at first, then rushes in.
    return mix(home, p, leave * leave * (1.6 - 0.6 * leave));
  }

  void main() {
    vec3 home = position * vec3(spread, 1.0);
    home += wander(position * 1.3 + seed) * vec3(0.16, 0.16, 0.1) * (1.0 - still * 0.9);
    float inA;
    float inB;
    float crowdA;
    float crowdB;
    vec3 a = travel(home, end, pathsA, placeA, bellows.x, fill.x, inA, crowdA);
    vec3 b = travel(home, endB, pathsB, placeB, bellows.y, fill.y, inB, crowdB);
    float go = smoothstep(seed.y * 0.4, seed.y * 0.4 + 0.6, turned);
    vec3 p = mix(a, b, go);
    float inside = mix(inA, inB, go);
    float fine = mix(grain.x, grain.y, go);
    float size = mix(0.0075 + 0.006 * seed.z * seed.z, 0.0078 * fine, inside);
    float crowd = mix(crowdA, crowdB, go);
    show(p, size, air, 0.6, mix(0.5, 0.85 * fine, inside) * (1.0 - crowd * 0.6));
  }
`

function pathTexture(paths: Float32Array) {
  const texture = new DataTexture(
    paths,
    PATH_STEPS,
    paths.length / 4 / PATH_STEPS,
    RGBAFormat,
    FloatType
  )
  texture.needsUpdate = true
  return texture
}

async function load(signal: AbortSignal) {
  const [{ MeshoptDecoder }, response] = await Promise.all([
    import("three/addons/libs/meshopt_decoder.module.js"),
    fetch(lungsModel.src, { signal }),
  ])
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  return (await loader.parseAsync(await response.arrayBuffer(), "")).scene
}

const airwayIds = new Set(
  lungsModel.structures
    .filter(({ label }) => /trachea|bronchial tree/i.test(label))
    .map(({ id }) => id)
)

/** Draws the breath. Throws where WebGL isn't available. */
export function createBreathScene(
  canvas: HTMLCanvasElement,
  { onReady, onError }: { onReady: () => void; onError: () => void }
): BreathScene {
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: false,
    powerPreference: "high-performance",
  })
  const scene = new Scene()
  const camera = new PerspectiveCamera(30, 1, 0.1, 20)
  // The picture is two units tall where the dots are.
  const distance = 1 / Math.tan((camera.fov * Math.PI) / 360)
  camera.position.z = distance

  const still = matchMedia("(prefers-reduced-motion: reduce)")
  const abort = new AbortController()
  // The shader writes screen colours, so these stay as they are.
  const ink = (color: string) =>
    new Color().setStyle(color, LinearSRGBColorSpace)
  const uniforms = {
    time: { value: 0 },
    turned: { value: 0 },
    pixels: { value: 1 },
    still: { value: 0 },
    tall: { value: 0 },
    volume: { value: 0 },
    placeA: { value: new Matrix4() },
    placeB: { value: new Matrix4() },
    bellows: { value: [0, 0] },
    dotSize: { value: [0, 0] },
    fill: { value: [0, 0] },
    spread: { value: [1, 1] },
    grain: { value: [1, 1] },
    pathsA: { value: null as DataTexture | null },
    pathsB: { value: null as DataTexture | null },
    body: { value: ink("#b9ccff") },
    air: { value: ink("#ffffff") },
    blue: { value: ink("#8d7bff") },
    red: { value: ink("#ff5a3c") },
  }
  const material = (vertexShader: string) =>
    new ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: CustomBlending,
      blendSrc: OneFactor,
      blendDst: OneMinusSrcAlphaFactor,
    })

  const seeds = (count: number) =>
    new BufferAttribute(
      Float32Array.from({ length: count * 3 }, () => Math.random()),
      3
    )
  const dots = new Points(new BufferGeometry(), material(dotShader))
  const grains = new Points(new BufferGeometry(), material(airShader))
  dots.geometry.setAttribute("seed", seeds(DOTS))
  grains.geometry.setAttribute("seed", seeds(AIR))
  grains.geometry.setAttribute(
    "position",
    new BufferAttribute(
      Float32Array.from({ length: AIR * 3 }, (_, i) =>
        i % 3 === 2 ? Math.random() * 3.4 - 1.6 : Math.random() * 2.6 - 1.3
      ),
      3
    )
  )
  for (const points of [dots, grains]) {
    points.frustumCulled = false
    points.visible = false
    scene.add(points)
  }

  type Ready = {
    points: BufferAttribute
    normals: BufferAttribute
    tints: BufferAttribute
    ends: BufferAttribute
    paths: DataTexture
  }
  const forms = new Map<BreathPlace, Ready>()
  const keep = (place: BreathPlace, form: BreathForm) =>
    forms.set(place, {
      points: new BufferAttribute(form.points, 3),
      normals: new BufferAttribute(form.normals, 3),
      tints: new BufferAttribute(form.tints, 2),
      ends: new BufferAttribute(form.ends, 4),
      paths: pathTexture(form.paths),
    })
  load(abort.signal)
    .then(async (model) => {
      if (abort.signal.aborted) return
      const { lungs, airways } = makeLungs(model, (id) => airwayIds.has(id))
      keep("lungs", lungs)
      keep("airways", airways)
      // Lets the page answer a touch between the two.
      await new Promise((done) => setTimeout(done))
      keep("air-sacs", makeAirSacs())
      await new Promise((done) => setTimeout(done))
      keep("earth", makeEarth())
      if (!abort.signal.aborted) onReady()
    })
    .catch(() => {
      if (!abort.signal.aborted) onError()
    })

  let width = 0
  let height = 0
  let ratio = 0
  let slowFrames = 0
  let clock = 0
  let shown = 0
  function resize() {
    renderer.setPixelRatio(ratio)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    uniforms.pixels.value = (height * ratio * distance) / 2
    uniforms.tall.value = width < height ? 1 : 0
    uniforms.spread.value = [Math.max(0.55, camera.aspect), 1]
  }
  const observer = new ResizeObserver(() => {
    width = canvas.clientWidth
    height = canvas.clientHeight
    if (!width || !height) return
    ratio ||= Math.min(devicePixelRatio, 2)
    resize()
  })
  observer.observe(canvas)
  const onLost = (event: Event) => {
    event.preventDefault()
    onError()
  }
  canvas.addEventListener("webglcontextlost", onLost)

  const turn = new Matrix4()
  const tilt = new Matrix4()
  const centre = new Matrix4()
  const scale = new Vector3()
  function put(name: BreathPlace, to: Matrix4, volume: number, since: number) {
    const place = places[name]
    const tall = width < height
    const size =
      2 *
      Math.min(camera.aspect / place.width, 1 / place.height) *
      (1 + place.balloon * (volume * 0.2 - 0.16))
    const sway = still.matches ? 0 : Math.sin(clock * 0.3) * 7
    const round = still.matches ? 0 : place.spin * (clock - since)
    turn.makeRotationY(((place.turn + sway + round) * Math.PI) / 180)
    tilt.makeRotationX((place.tilt * Math.PI) / 180)
    centre.makeTranslation(-place.at[0], -place.at[1], -place.at[2])
    // On a wide screen the words stand to the left.
    to.makeTranslation(tall ? 0 : camera.aspect * 0.17, tall ? 0.03 : 0, 0)
      .multiply(tilt)
      .multiply(turn)
      .scale(scale.setScalar(size))
      .multiply(centre)
    return size
  }

  let current = ""
  // When each of the two began to show, so the Earth always opens on Africa.
  let arrived = [0, 0]
  function bind(from: Ready, to: Ready) {
    dots.geometry.setAttribute("position", from.points)
    dots.geometry.setAttribute("normal", from.normals)
    dots.geometry.setAttribute("tint", from.tints)
    dots.geometry.setAttribute("pointB", to.points)
    dots.geometry.setAttribute("normalB", to.normals)
    dots.geometry.setAttribute("tintB", to.tints)
    grains.geometry.setAttribute("end", from.ends)
    grains.geometry.setAttribute("endB", to.ends)
    uniforms.pathsA.value = from.paths
    uniforms.pathsB.value = to.paths
  }

  return {
    draw({ from, to, turned, volume }, seconds) {
      if (!width || !height) return
      clock += seconds
      // Draws fewer pixels on a device that can't keep up.
      slowFrames = seconds > 0.03 ? slowFrames + 1 : Math.max(0, slowFrames - 1)
      if (slowFrames > 40 && ratio > 1) {
        ratio = Math.max(1, ratio - 0.5)
        slowFrames = 0
        resize()
      }
      const a = forms.get(from)
      const b = forms.get(to)
      if (a && b && forms.size === 4) {
        if (current !== from + to) {
          bind(a, b)
          arrived = [arrived[1]!, clock]
        }
        current = from + to
        dots.visible = grains.visible = true
        shown = Math.min(1, shown + seconds * 0.8)
      }
      const filled = (name: BreathPlace) =>
        places[name].fills === "in" ? volume : 1 - volume
      const sizeA = put(from, uniforms.placeA.value, volume, arrived[0]!)
      const sizeB = put(to, uniforms.placeB.value, volume, arrived[1]!)
      uniforms.time.value = clock
      uniforms.still.value = still.matches ? 1 : 0
      uniforms.turned.value = turned
      uniforms.volume.value = volume
      uniforms.fill.value = [filled(from), filled(to)]
      uniforms.bellows.value = [places[from].bellows, places[to].bellows]
      uniforms.grain.value = [places[from].grain, places[to].grain]
      uniforms.dotSize.value = [
        places[from].dot * sizeA,
        places[to].dot * sizeB,
      ]
      canvas.style.opacity = String(shown)
      renderer.render(scene, camera)
    },
    dispose() {
      abort.abort()
      observer.disconnect()
      canvas.removeEventListener("webglcontextlost", onLost)
      for (const { paths } of forms.values()) paths.dispose()
      for (const points of [dots, grains]) {
        points.geometry.dispose()
        points.material.dispose()
      }
      renderer.dispose()
    },
  }
}
