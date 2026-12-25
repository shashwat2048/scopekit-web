import {
  BackSide, CanvasTexture, Color, DataTexture, DirectionalLight, DoubleSide, FrontSide, LinearFilter,
  LinearMipmapLinearFilter, Mesh, MeshToonMaterial, OrthographicCamera, PerspectiveCamera, RGBAFormat,
  ShaderMaterial, SRGBColorSpace, Vector2, Vector3,
  type BufferGeometry, type IUniform, type Material, type Object3D, type Texture,
} from "three";
import type { Palette } from "./palette";

/** Bends vertices on the GPU. `body` edits `vec3 p`. The outline runs the same code, so ink follows fur. */
export type Deform = { id: string; pars: string; body: string; uniforms: Record<string, IUniform> };

type ToonOptions = {
  color?: Color | string;
  map?: Texture;
  vertexColors?: boolean;
  /** Multiplies the base colour on the side away from the light. */
  shade?: Vec;
  /** A thin lit edge, so ink-black fur still reads as round. */
  edge?: Color;
  /** Paints an ink ellipse over the map: a pupil that can look around. */
  pupil?: { at: IUniform<Vector2>; radius: Vector2 };
  /** Keeps its own colour when the scene is seen through the lens. */
  keepsColor?: boolean;
  /** Pale markings on dark fur stay pale in the shade. */
  paleStays?: boolean;
  deform?: Deform;
  doubleSided?: boolean;
};
type Vec = readonly [number, number, number];

type PartOptions = { ink?: boolean; rim?: boolean; deform?: Deform; inkScale?: number };

const HULL_VERTEX = /* glsl */ `
uniform float uPixel;
uniform float uWidth;
uniform float uScale;
uniform float uExtra;
DEFORM_PARS
void main() {
  vec3 p = position;
  vec3 n = normal;
  DEFORM_BODY
  #ifdef USE_INSTANCING
    p = (instanceMatrix * vec4(p, 1.0)).xyz;
    n = mat3(instanceMatrix) * n;
  #endif
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vec3 vn = normalize(normalMatrix * n);
  float unit = isOrthographic ? uPixel : uPixel * -mv.z;
  // Pushing mostly sideways keeps the line the same weight all the way round.
  mv.xyz += vec3(vn.xy, vn.z * 0.25) * unit * (uWidth * uScale + uExtra);
  gl_Position = projectionMatrix * mv;
}`;

const HULL_FRAGMENT = /* glsl */ `
uniform vec3 uColor;
DUO_PARS
void main() {
  gl_FragColor = vec4(uColor, 1.0);
  gl_FragColor.rgb = duo(gl_FragColor.rgb);
  #include <colorspace_fragment>
}`;

const DUO_PARS = /* glsl */ `
uniform float uDuo;
uniform vec3 uDuoLow;
uniform vec3 uDuoMid;
uniform vec3 uDuoHigh;
vec3 duo(vec3 c) {
  if (uDuo < 0.5) return c;
  float l = pow(dot(c, vec3(0.2126, 0.7152, 0.0722)), 0.8);
  return l < 0.5 ? mix(uDuoLow, uDuoMid, l * 2.0) : mix(uDuoMid, uDuoHigh, l * 2.0 - 1.0);
}`;

/** Two clean steps with a hair of softness, so the edge does not crawl. */
function makeRamp() {
  const n = 256;
  const data = new Uint8Array(n * 4);
  const step = (x: number, e: number) => Math.min(1, Math.max(0, (x - e) / 0.014 + 0.5));
  for (let i = 0; i < n; i++) {
    const x = i / (n - 1);
    const v = 0.5 * step(x, 0.4) + 0.5 * step(x, 0.56);
    data.set([v * 255, v * 255, v * 255, 255], i * 4);
  }
  const t = new DataTexture(data, n, 1, RGBAFormat);
  t.minFilter = t.magFilter = LinearFilter;
  t.needsUpdate = true;
  return t;
}

/** One look for one stage: every material, outline and texture it makes, and how to throw them away. */
export class ToonKit {
  readonly line = { value: 3 };
  private readonly pixel = { value: 0.001 };
  private readonly rimWidth = { value: 4 };
  private readonly duoUniforms: Record<string, IUniform>;
  private readonly ramp = makeRamp();
  private readonly trash = new Set<{ dispose(): void }>();
  private readonly hulls = new Map<string, ShaderMaterial>();

  constructor(readonly palette: Palette, private readonly anisotropy = 4) {
    const v = palette.violet;
    this.duoUniforms = {
      uDuo: { value: 0 },
      uDuoLow: { value: v.clone().multiplyScalar(0.045) },
      uDuoMid: { value: v.clone().multiplyScalar(0.36) },
      uDuoHigh: { value: v.clone().lerp(new Color("white"), 0.45) },
    };
    this.keep(this.ramp);
  }

  keep<T extends { dispose(): void }>(thing: T): T {
    this.trash.add(thing);
    return thing;
  }

  dispose() {
    this.trash.forEach((t) => t.dispose());
    this.trash.clear();
    this.hulls.clear();
  }

  set duo(on: boolean) {
    this.duoUniforms.uDuo.value = on ? 1 : 0;
  }
  get duoColors() {
    return this.duoUniforms;
  }

  /** Outlines are drawn in CSS pixels, so this has to know the camera and the canvas height. */
  measure(camera: PerspectiveCamera | OrthographicCamera, height: number, line: number, rim = line * 1.35) {
    this.pixel.value =
      camera instanceof PerspectiveCamera
        ? (2 * Math.tan((camera.fov * Math.PI) / 360)) / height
        : (camera.top - camera.bottom) / camera.zoom / height;
    this.line.value = line;
    this.rimWidth.value = rim;
  }

  toon(o: ToonOptions): MeshToonMaterial {
    const m = new MeshToonMaterial({
      color: o.color ?? "white",
      map: o.map ?? null,
      vertexColors: o.vertexColors ?? false,
      gradientMap: this.ramp,
      side: o.doubleSided ? DoubleSide : FrontSide,
    });
    const s = o.shade ?? [0.72, 0.6, 0.62];
    const uniforms: Record<string, IUniform> = { uShade: { value: new Vector3(...s) }, ...o.deform?.uniforms };
    if (!o.keepsColor) Object.assign(uniforms, this.duoUniforms);
    if (o.edge) uniforms.uEdge = { value: o.edge };
    if (o.pupil)
      Object.assign(uniforms, { uPupil: o.pupil.at, uPupilSize: { value: o.pupil.radius }, uInk: { value: this.palette.ink } });

    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = shader.vertexShader
        .replace("void main() {", `varying vec3 vObject;\n${o.deform?.pars ?? ""}\nvoid main() {`)
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>\nvObject = position;\n${o.deform ? `{ vec3 p = transformed; ${o.deform.body} transformed = p; }` : ""}`,
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <gradientmap_pars_fragment>",
          `uniform sampler2D gradientMap;
          uniform vec3 uShade;
          varying vec3 vObject;
          vec3 shadeNow;
          ${o.keepsColor ? "" : DUO_PARS}
          ${o.edge ? "uniform vec3 uEdge;" : ""}
          ${o.pupil ? "uniform vec2 uPupil; uniform vec2 uPupilSize; uniform vec3 uInk;" : ""}
          vec3 getGradientIrradiance(vec3 normal, vec3 lightDirection) {
            float c = dot(normal, lightDirection) * 0.5 + 0.5;
            return mix(shadeNow, vec3(1.0), textureLod(gradientMap, vec2(c, 0.5), 0.0).r);
          }`,
        )
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
          shadeNow = ${o.paleStays ? "mix(uShade, vec3(0.9, 0.84, 0.78), smoothstep(0.2, 0.6, diffuseColor.r))" : "uShade"};
          ${o.pupil ? `{ float d = length((vObject.xy - uPupil) / uPupilSize) - 1.0; float w = fwidth(d) + 1e-5;
            if (vObject.z > 0.0) diffuseColor.rgb = mix(uInk, diffuseColor.rgb, smoothstep(-w, w, d)); }` : ""}`,
        )
        .replace(
          "#include <opaque_fragment>",
          `${o.edge ? `{ float f = 1.0 - abs(dot(normal, normalize(vViewPosition))); float w = fwidth(f) + 1e-5;
            outgoingLight += uEdge * smoothstep(0.66 - w, 0.66 + w, f) * step(0.0, normal.y + normal.x * 0.4); }` : ""}
          ${o.keepsColor ? "" : "outgoingLight = duo(outgoingLight);"}
          #include <opaque_fragment>`,
        );
    };
    const key = [o.deform?.id, !!o.edge, !!o.pupil, !!o.keepsColor, !!o.paleStays].join("|");
    m.customProgramCacheKey = () => key;
    return this.keep(m);
  }

  /** Inverted hull. `rim` is the cream sticker edge that sits behind everything. */
  private hull(kind: "ink" | "rim", deform?: Deform, scale = 1) {
    const key = `${kind}|${deform?.id ?? ""}|${scale}`;
    const found = this.hulls.get(key);
    if (found) return found;
    const rim = kind === "rim";
    const m = new ShaderMaterial({
      vertexShader: HULL_VERTEX.replace("DEFORM_PARS", deform?.pars ?? "").replace("DEFORM_BODY", deform?.body ?? ""),
      fragmentShader: HULL_FRAGMENT.replace("DUO_PARS", DUO_PARS),
      uniforms: {
        uPixel: this.pixel,
        uWidth: this.line,
        uScale: { value: scale },
        uExtra: rim ? this.rimWidth : { value: 0 },
        uColor: { value: rim ? this.palette.cream : this.palette.ink },
        ...this.duoUniforms,
        ...deform?.uniforms,
      },
      side: BackSide,
      depthTest: !rim,
      depthWrite: !rim,
    });
    this.hulls.set(key, m);
    return this.keep(m);
  }

  /** A mesh with its outlines attached. Geometry is shared, so a moving shape moves its ink too. */
  part(geometry: BufferGeometry, material: Material, o: PartOptions = {}): Mesh {
    const mesh = new Mesh(geometry, material);
    mesh.frustumCulled = false;
    if (o.ink ?? true) mesh.add(this.outline(geometry, "ink", o));
    if (o.rim ?? true) mesh.add(this.outline(geometry, "rim", o));
    return mesh;
  }

  private outline(geometry: BufferGeometry, kind: "ink" | "rim", o: PartOptions) {
    const mesh = new Mesh(geometry, this.hull(kind, o.deform, o.inkScale));
    mesh.frustumCulled = false;
    mesh.renderOrder = kind === "rim" ? -100 : 0;
    return mesh;
  }

  hullMaterial(kind: "ink" | "rim") {
    return this.hull(kind);
  }

  /** Full strength on the lit side, so a token stays exactly its own colour. */
  light(x: number, y: number, z: number) {
    const light = new DirectionalLight("white", Math.PI);
    light.position.set(x, y, z);
    return light;
  }

  /** Draws in object units with y up, for a texture projected flat onto the front of a shape. */
  paint(size: number, min: readonly [number, number], max: readonly [number, number], draw: (ctx: CanvasRenderingContext2D) => void) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    ctx.setTransform(
      size / (max[0] - min[0]), 0, 0, -size / (max[1] - min[1]),
      (-min[0] * size) / (max[0] - min[0]), (max[1] * size) / (max[1] - min[1]),
    );
    ctx.lineCap = ctx.lineJoin = "round";
    draw(ctx);
    const t = new CanvasTexture(canvas);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = this.anisotropy;
    t.minFilter = LinearMipmapLinearFilter;
    return this.keep(t);
  }
}

export function disposeTree(root: Object3D) {
  root.traverse((o) => {
    if (o instanceof Mesh) o.geometry.dispose();
  });
}
