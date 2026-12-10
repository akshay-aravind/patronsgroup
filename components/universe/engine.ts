import * as THREE from "three";
import { bgFragment, bgVertex, cardFragment, cardVertex, tileFragment, tileVertex } from "./shaders";
import { drawBrandTiles, TILE_TEX, typeTileRect, type TileBrand, type TileFonts } from "./brandTiles";

type Rect = [number, number, number, number]; // x, y, w, h in texture pixels (top-left origin)

export type EngineBrand = {
  slug: string;
  world: string;
  heroSrc: string;
  heroAspect: number;
  /** the hero's rectangle in the atlas (shown while the full-size image loads) */
  heroRect: Rect;
  /** the brand's photos on the globe: two "wide" and two "tall" */
  photos: { rect: Rect; shape: "wide" | "tall" }[];
  tile: TileBrand;
};

export type EngineAtlas = { size: number; lo: string; hi: string };

type Options = {
  canvas: HTMLCanvasElement;
  brands: EngineBrand[];
  atlas: EngineAtlas;
  fonts: TileFonts;
  baseBg: string;
  reducedMotion: boolean;
  onReady?: () => void;
  onHover?: (tile: number, brand: number) => void;
  onSelect?: (brand: number) => void;
};

type Tile = {
  dir: THREE.Vector3;
  e: THREE.Vector3;
  no: THREE.Vector3;
  w: number;
  h: number;
  /** -1 for the group mark on the poles */
  brand: number;
  tex: 0 | 1;
  uv: Rect;
};

type Card = {
  mesh: THREE.Mesh;
  mat: THREE.ShaderMaterial;
  brand: number;
  p: number; // 0 hidden → 1 shown
  target: 0 | 1;
};

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const FOV = 30;
const RADIUS = 1;
const GROUP = 7; // highlight slot used by the group-mark tiles (never highlighted)

// The globe is seven wedges, one per brand, split by a clear gutter. In each wedge the
// brand's own banner sits on the equator, a wide photo above and below it, and a tall
// photo nearer each pole. The group mark caps both poles.
const GUTTER = 0.11; // radians between neighbouring brands
const ROW = {
  banner: { lat: 0, hh: 0.17 },
  wide: { lat: 27.5, hh: 0.215 },
  tall: { lat: 57, hh: 0.22 },
};
const POLE_HALF = 0.22;
const IDLE_SPIN = -0.075; // negative: brands arrive from the right, in order

const damp = (a: number, b: number, lambda: number, dt: number) => a + (b - a) * (1 - Math.exp(-lambda * dt));
const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hexToVec3(hex: string, out = new THREE.Vector3()) {
  const n = parseInt(hex.replace("#", ""), 16);
  return out.set(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

/** Half-width of a tile centred in its wedge, so its pole-side corners stop at the gutter. */
function wedgeHalfWidth(latDeg: number, hh: number, wedges: number) {
  const lat = latDeg * DEG;
  const d = Math.cos(lat) - hh * Math.sin(Math.abs(lat));
  return d * Math.tan(Math.PI / wedges - GUTTER / 2);
}

/** Crop a rectangle to an aspect ratio (centred), then express it as GL texture coordinates. */
function rectToUv(r: Rect, texSize: number, aspect?: number): Rect {
  let [x, y, w, h] = r;
  if (aspect) {
    if (w / h > aspect) {
      const nw = h * aspect;
      x += (w - nw) / 2;
      w = nw;
    } else {
      const nh = w / aspect;
      y += (h - nh) / 2;
      h = nh;
    }
  }
  const inset = 2; // stay clear of the neighbouring pixels
  x += inset;
  y += inset;
  w -= inset * 2;
  h -= inset * 2;
  return [x / texSize, 1 - (y + h) / texSize, w / texSize, h / texSize];
}

function frame(n: THREE.Vector3) {
  const up = Math.abs(n.y) > 0.98 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0);
  const e = new THREE.Vector3().crossVectors(up, n).normalize();
  const no = new THREE.Vector3().crossVectors(n, e);
  return { e, no };
}

/**
 * The Patrons Business Universe: a globe of photo cards and brand banners (one
 * instanced draw call) that bursts into a floating cloud when you dive into a brand.
 */
export class UniverseEngine {
  private o: Options;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 80);
  private tiles: Tile[] = [];
  private tileMesh!: THREE.InstancedMesh;
  private tileMat!: THREE.ShaderMaterial;
  private hoverAttr!: THREE.InstancedBufferAttribute;
  private cloudAttr!: THREE.InstancedBufferAttribute;
  private bgMat!: THREE.ShaderMaterial;
  private cards: Card[] = [];
  private atlasTex: THREE.Texture | null = null;
  private typeTex: THREE.Texture | null = null;
  private heroTex = new Map<number, THREE.Texture>();
  private loader = new THREE.TextureLoader();
  private bannerAspect = 2.4;

  private width = 1;
  private height = 1;
  private camDist = 6;
  private globeY = 0;
  private raf = 0;
  private running = false;
  private last = 0;
  private time = 0;
  private disposed = false;

  // state
  private yaw = -0.2;
  private yawVel = 0;
  private yawTarget: number | null = null;
  private pitch = -0.12;
  private pitchTarget = -0.12;
  private explode = 1;
  private explodeTarget = 0;
  private intro = 0;
  private introStarted = false;
  private dive = 0;
  private focusBrand = -1;
  private previewBrand = -1;
  private hoverTile = -1;
  private brandW = new Float32Array(8);
  private dim = 0;
  private bg = new THREE.Vector3();
  private bgTarget = new THREE.Vector3();
  private baseBg = new THREE.Vector3();
  private globeRot = new THREE.Matrix3();
  private globeRotInv = new THREE.Matrix3();
  private mouse = new THREE.Vector2(0, 0);
  private mouseSmooth = new THREE.Vector2(0, 0);
  private pointerInside = false;
  private drag: { x: number; y: number; startX: number; startY: number; moved: number; id: number; touch: boolean } | null = null;
  // touch has no hover: the first tap highlights a brand, a second tap on it opens it
  private touchPreview = -1;
  private touchPreviewTimer = 0;
  private cardLayout = { x: 0, y: 0, maxW: 0.5, maxH: 0.64 };
  private visible = true;

  constructor(o: Options) {
    this.o = o;
    THREE.ColorManagement.enabled = false;
    this.renderer = new THREE.WebGLRenderer({ canvas: o.canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    hexToVec3(o.baseBg, this.baseBg);
    this.bg.copy(this.baseBg);
    this.bgTarget.copy(this.baseBg);
    this.buildTiles();
    this.buildBackground();
    this.buildCards();
    this.bindEvents();
    this.resize();
    this.loadTextures();
  }

  // ---------------------------------------------------------------- build

  private buildTiles() {
    const B = this.o.brands.length;
    const A = this.o.atlas.size;
    const wedge = TAU / B;
    const bannerHW = wedgeHalfWidth(ROW.banner.lat, ROW.banner.hh, B);
    this.bannerAspect = bannerHW / ROW.banner.hh;

    const add = (latDeg: number, lon: number, w: number, h: number, brand: number, tex: 0 | 1, uv: Rect) => {
      const lat = latDeg * DEG;
      const dir = new THREE.Vector3(Math.sin(lon) * Math.cos(lat), Math.sin(lat), Math.cos(lon) * Math.cos(lat)).normalize();
      const { e, no } = frame(dir);
      this.tiles.push({ dir, e, no, w, h, brand, tex, uv });
    };

    this.o.brands.forEach((b, bi) => {
      const lon = (bi + 0.5) * wedge;
      // banner on the equator
      add(0, lon, bannerHW * 2, ROW.banner.hh * 2, bi, 1, rectToUv(typeTileRect(bi, this.bannerAspect), TILE_TEX));
      // photos: wide ones either side of the banner, tall ones towards the poles
      const wide = b.photos.filter((p) => p.shape === "wide");
      const tall = b.photos.filter((p) => p.shape === "tall");
      const slots: { lat: number; hh: number; photo?: { rect: Rect } }[] = [
        { lat: ROW.wide.lat, hh: ROW.wide.hh, photo: wide[0] },
        { lat: -ROW.wide.lat, hh: ROW.wide.hh, photo: wide[1] ?? wide[0] },
        { lat: ROW.tall.lat, hh: ROW.tall.hh, photo: tall[0] },
        { lat: -ROW.tall.lat, hh: ROW.tall.hh, photo: tall[1] ?? tall[0] },
      ];
      for (const s of slots) {
        if (!s.photo) continue;
        const hw = wedgeHalfWidth(s.lat, s.hh, B);
        add(s.lat, lon, hw * 2, s.hh * 2, bi, 0, rectToUv(s.photo.rect, A, hw / s.hh));
      }
    });
    // the group mark on both poles
    const markUv = rectToUv(typeTileRect(B, this.bannerAspect), TILE_TEX);
    add(90, 0, POLE_HALF * 2, POLE_HALF * 2, -1, 1, markUv);
    add(-90, Math.PI, POLE_HALF * 2, POLE_HALF * 2, -1, 1, markUv);

    const count = this.tiles.length;
    const geo = new THREE.PlaneGeometry(1, 1, 16, 10);
    const igeo = new THREE.InstancedBufferGeometry();
    igeo.index = geo.index;
    igeo.setAttribute("position", geo.getAttribute("position"));
    igeo.setAttribute("uv", geo.getAttribute("uv"));
    const aDir = new Float32Array(count * 3);
    const aSize = new Float32Array(count * 2);
    const aUvRect = new Float32Array(count * 4);
    const aTex = new Float32Array(count);
    const aBrand = new Float32Array(count);
    const aRand = new Float32Array(count * 4);
    const aCloud = new Float32Array(count * 3);
    const aHover = new Float32Array(count);
    const rand = mulberry32(7);
    this.tiles.forEach((t, i) => {
      aDir.set([t.dir.x, t.dir.y, t.dir.z], i * 3);
      aSize.set([t.w, t.h], i * 2);
      aUvRect.set(t.uv, i * 4);
      aTex[i] = t.tex;
      aBrand[i] = t.brand < 0 ? GROUP : t.brand;
      aRand.set([rand(), rand(), rand(), rand()], i * 4);
    });
    igeo.setAttribute("aDir", new THREE.InstancedBufferAttribute(aDir, 3));
    igeo.setAttribute("aSize", new THREE.InstancedBufferAttribute(aSize, 2));
    igeo.setAttribute("aUvRect", new THREE.InstancedBufferAttribute(aUvRect, 4));
    igeo.setAttribute("aTex", new THREE.InstancedBufferAttribute(aTex, 1));
    igeo.setAttribute("aBrand", new THREE.InstancedBufferAttribute(aBrand, 1));
    igeo.setAttribute("aRand", new THREE.InstancedBufferAttribute(aRand, 4));
    this.cloudAttr = new THREE.InstancedBufferAttribute(aCloud, 3);
    igeo.setAttribute("aCloud", this.cloudAttr);
    this.hoverAttr = new THREE.InstancedBufferAttribute(aHover, 1);
    this.hoverAttr.setUsage(THREE.DynamicDrawUsage);
    igeo.setAttribute("aHover", this.hoverAttr);
    igeo.instanceCount = count;

    this.tileMat = new THREE.ShaderMaterial({
      vertexShader: tileVertex,
      fragmentShader: tileFragment,
      side: THREE.DoubleSide,
      alphaToCoverage: true,
      uniforms: {
        uAtlas: { value: null },
        uType: { value: null },
        uGlobeRot: { value: this.globeRot },
        uRadius: { value: RADIUS },
        uExplode: { value: 1 },
        uIntro: { value: 0 },
        uTime: { value: 0 },
        uBrandW: { value: this.brandW },
        uDim: { value: 0 },
        uCloudScale: { value: 1.55 },
        uCamPos: { value: this.camera.position },
        uFog: { value: new THREE.Vector2(5, 9) },
        uGlobeY: { value: 0 },
        uBg: { value: this.bg },
        uBack: { value: new THREE.Vector3(0.9, 0.885, 0.855) },
      },
    });
    this.tileMesh = new THREE.InstancedMesh(igeo as unknown as THREE.BufferGeometry, this.tileMat, count);
    this.tileMesh.frustumCulled = false;
    this.tileMesh.renderOrder = 1;
    this.scene.add(this.tileMesh);
  }

  private buildBackground() {
    this.bgMat = new THREE.ShaderMaterial({
      vertexShader: bgVertex,
      fragmentShader: bgFragment,
      depthWrite: false,
      depthTest: false,
      uniforms: {
        uBg: { value: this.bg },
        uAspect: { value: 1 },
        uShadow: { value: 1 },
        uShadowPos: { value: new THREE.Vector2(0.5, 0.17) },
        uShadowSize: { value: 0.5 },
      },
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.bgMat);
    quad.frustumCulled = false;
    quad.renderOrder = -1;
    this.scene.add(quad);
  }

  private buildCards() {
    for (let i = 0; i < 2; i++) {
      const mat = new THREE.ShaderMaterial({
        vertexShader: cardVertex,
        fragmentShader: cardFragment,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTex: { value: null },
          uAtlas: { value: null },
          uCellRect: { value: new THREE.Vector4() },
          uCellAspect: { value: 1 },
          uHasTex: { value: 0 },
          uTexAspect: { value: 1 },
          uAspect: { value: 1 },
          uOpacity: { value: 0 },
          uReveal: { value: 0 },
          uZoom: { value: 1 },
          uBg: { value: this.bg },
        },
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
      mesh.renderOrder = 10;
      mesh.visible = false;
      mesh.frustumCulled = false;
      this.scene.add(mesh);
      this.cards.push({ mesh, mat, brand: -1, p: 0, target: 0 });
    }
  }

  private prepare(tex: THREE.Texture) {
    tex.colorSpace = THREE.NoColorSpace;
    tex.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    return tex;
  }

  private loadTextures() {
    const wantHi = Math.min(window.devicePixelRatio || 1, 2) * Math.max(window.innerWidth, window.innerHeight) > 1600;
    const applyAtlas = (tex: THREE.Texture) => {
      const prev = this.atlasTex;
      this.atlasTex = this.prepare(tex);
      this.tileMat.uniforms.uAtlas.value = tex;
      this.cards.forEach((c) => (c.mat.uniforms.uAtlas.value = tex));
      prev?.dispose();
    };
    const atlas = new Promise<void>((resolve) => {
      this.loader.load(this.o.atlas.lo, (tex) => {
        if (this.disposed) return tex.dispose();
        applyAtlas(tex);
        resolve();
        if (wantHi) {
          this.loader.load(this.o.atlas.hi, (hi) => {
            if (this.disposed) return hi.dispose();
            applyAtlas(hi);
          });
        }
      });
    });
    const type = drawBrandTiles(
      this.o.brands.map((b) => b.tile),
      this.o.fonts,
      this.bannerAspect,
    ).then(({ canvas }) => {
      if (this.disposed) return;
      const tex = this.prepare(new THREE.CanvasTexture(canvas));
      this.typeTex = tex;
      this.tileMat.uniforms.uType.value = tex;
    });
    Promise.all([atlas, type]).then(() => {
      if (!this.disposed) this.o.onReady?.();
    });
  }

  private loadHero(brand: number) {
    if (this.heroTex.has(brand)) return this.heroTex.get(brand)!;
    const b = this.o.brands[brand];
    const tex = this.loader.load(b.heroSrc, () => {
      this.cards.forEach((c) => {
        if (c.brand === brand) c.mat.uniforms.uHasTex.value = 1;
      });
    });
    tex.colorSpace = THREE.NoColorSpace;
    tex.anisotropy = 4;
    this.heroTex.set(brand, tex);
    return tex;
  }

  // ---------------------------------------------------------------- layout

  resize() {
    const canvas = this.o.canvas;
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    this.width = w;
    this.height = h;
    const mobile = w < 760;
    const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.75 : 2);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);
    const aspect = w / h;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();

    // distance so the globe fills the intended share of the screen
    const tanHalf = Math.tan(((FOV / 2) * Math.PI) / 180);
    const targetY = mobile ? 0.52 : 0.6; // globe radius as a share of half the screen height
    const targetX = mobile ? 0.8 : 0.5;
    const r = Math.min(targetY, targetX * aspect);
    const alpha = Math.atan(r * tanHalf);
    this.camDist = RADIUS / Math.sin(alpha);
    this.camera.position.set(0, 0, this.camDist);
    this.camera.lookAt(0, 0, 0);
    this.tileMat.uniforms.uFog.value.set(this.camDist + 0.2, this.camDist + 2.6);
    const halfH = this.camDist * tanHalf;
    this.globeY = mobile ? -halfH * 0.1 : 0;
    this.tileMat.uniforms.uGlobeY.value = this.globeY;

    this.bgMat.uniforms.uAspect.value = aspect;
    const shadowNdc = r * 1.02;
    this.bgMat.uniforms.uShadowPos.value.set(0.5, 0.5 - shadowNdc * 0.5 - 0.035 + (this.globeY / halfH) * 0.5);
    this.bgMat.uniforms.uShadowSize.value = r * 0.75;

    this.cardLayout = mobile ? { x: 0, y: 0.3, maxW: 0.86, maxH: 0.36 } : { x: 0.24, y: 0.02, maxW: 0.44, maxH: 0.62 };
    this.layoutCloud();
  }

  private layoutCloud() {
    const tanHalf = Math.tan(((FOV / 2) * Math.PI) / 180);
    const aspect = this.width / this.height;
    const arr = this.cloudAttr.array as Float32Array;
    const rand = mulberry32(42);
    const card = this.cardLayout;
    const mobile = this.width < 760;
    // NDC rectangles that floating cards near the camera must stay out of: the focused card and the brand text
    const keepOut = [
      { x0: card.x - card.maxW - 0.1, x1: card.x + card.maxW + 0.1, y0: card.y - card.maxH - 0.1, y1: card.y + card.maxH + 0.1 },
      mobile ? { x0: -1.2, x1: 1.2, y0: -1.2, y1: -0.05 } : { x0: -1.2, x1: -0.18, y0: -0.62, y1: 0.7 },
      { x0: -1.3, x1: 1.3, y0: -1.4, y1: -0.8 }, // the brand rail along the bottom
      { x0: -1.3, x1: 0.95, y0: 0.8, y1: 1.4 }, // the header
    ];
    const blocked = (sx: number, sy: number, pad: number) => keepOut.some((r) => sx > r.x0 - pad && sx < r.x1 + pad && sy > r.y0 - pad && sy < r.y1 + pad);
    this.tiles.forEach((_, i) => {
      let sx = 0, sy = 0, depth = 0;
      const near = rand() < 0.28;
      for (let attempt = 0; attempt < 60; attempt++) {
        depth = near ? 2.4 + rand() * 1.6 : 5.2 + rand() * 9;
        sx = (rand() * 2 - 1) * 1.2;
        sy = (rand() * 2 - 1) * 1.15;
        // near cards are big on screen, so they get a wider margin
        if (!blocked(sx, sy, near ? 0.28 : -1)) break;
      }
      if (near && blocked(sx, sy, 0.28)) depth = 6 + rand() * 6;
      arr[i * 3] = sx * depth * tanHalf * aspect;
      arr[i * 3 + 1] = sy * depth * tanHalf;
      arr[i * 3 + 2] = this.camDist - depth;
    });
    this.cloudAttr.needsUpdate = true;
  }

  // ---------------------------------------------------------------- public API

  start() {
    if (this.running || this.disposed) return;
    this.running = true;
    this.last = performance.now();
    const loop = (now: number) => {
      if (!this.running) return;
      const dt = Math.min(0.05, (now - this.last) / 1000);
      this.last = now;
      this.update(dt);
      this.renderer.render(this.scene, this.camera);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  setVisible(v: boolean) {
    this.visible = v;
    if (v) this.start();
    else this.stop();
  }

  /** Begin the opening animation (cards fly in and settle into the globe). */
  playIntro() {
    this.introStarted = true;
    if (this.o.reducedMotion) this.intro = 1;
  }

  /** 0 = globe, 1 = inside the universe looking at a brand. */
  setDive(d: number) {
    this.explodeTarget = d > 0.5 ? 1 : 0;
    this.dive = d;
    this.setCardBrand(d > 0.5 ? this.focusBrand : -1);
  }

  setFocusBrand(b: number) {
    if (b === this.focusBrand) return;
    this.focusBrand = b;
    if (this.explodeTarget > 0.5) this.setCardBrand(b);
  }

  /** Highlight a brand on the globe and turn it to face the viewer. */
  setPreviewBrand(b: number) {
    this.previewBrand = b;
    if (b >= 0) {
      const lon = ((b + 0.5) / this.o.brands.length) * TAU;
      let target = -lon;
      // nearest equivalent angle to the current yaw
      target += Math.round((this.yaw - target) / TAU) * TAU;
      this.yawTarget = target;
    } else {
      this.yawTarget = null;
    }
  }

  dispose() {
    window.clearTimeout(this.touchPreviewTimer);
    this.disposed = true;
    this.stop();
    this.unbindEvents();
    this.atlasTex?.dispose();
    this.typeTex?.dispose();
    this.heroTex.forEach((t) => t.dispose());
    this.tileMesh.geometry.dispose();
    this.tileMat.dispose();
    this.bgMat.dispose();
    this.cards.forEach((c) => {
      c.mesh.geometry.dispose();
      c.mat.dispose();
    });
    this.renderer.dispose();
  }

  // ---------------------------------------------------------------- cards

  private setCardBrand(b: number) {
    const active = this.cards.find((c) => c.target === 1);
    if (active && active.brand === b) return;
    if (active) active.target = 0;
    if (b < 0) return;
    const next = this.cards.find((c) => c !== active) ?? this.cards[0];
    const brand = this.o.brands[b];
    next.brand = b;
    next.target = 1;
    next.p = this.explode > 0.85 ? -0.15 : -0.55; // wait for the burst before revealing
    const tex = this.loadHero(b);
    const loaded = !!(tex.image && (tex.image as HTMLImageElement).complete);
    next.mat.uniforms.uTex.value = tex;
    next.mat.uniforms.uHasTex.value = loaded ? 1 : 0;
    next.mat.uniforms.uTexAspect.value = brand.heroAspect;
    const uv = rectToUv(brand.heroRect, this.o.atlas.size);
    next.mat.uniforms.uCellRect.value.set(...uv);
    next.mat.uniforms.uCellAspect.value = brand.heroRect[2] / brand.heroRect[3];
  }

  private updateCards(dt: number) {
    const tanHalf = Math.tan(((FOV / 2) * Math.PI) / 180);
    const aspect = this.width / this.height;
    const depth = 4.2;
    const viewH = 2 * depth * tanHalf;
    const viewW = viewH * aspect;
    const L = this.cardLayout;
    for (const c of this.cards) {
      const speed = c.target === 1 ? 0.95 : 1.5;
      c.p = c.target === 1 ? Math.min(1, c.p + dt * speed) : Math.max(0, c.p - dt * speed);
      if (this.o.reducedMotion) c.p = c.target;
      const vis = c.p > 0.001 && c.brand >= 0;
      c.mesh.visible = vis;
      if (!vis) continue;
      const brand = this.o.brands[c.brand];
      const imgAspect = Math.min(1.55, Math.max(0.74, brand.heroAspect));
      let h = viewH * L.maxH;
      let w = h * imgAspect;
      if (w > viewW * L.maxW) {
        w = viewW * L.maxW;
        h = w / imgAspect;
      }
      const t = clamp01(c.p);
      const entering = c.target === 1;
      const e = entering ? easeOutExpo(t) : easeInOutCubic(t);
      const cx = (L.x * viewW) / 2 + this.mouseSmooth.x * 0.05;
      const cy = (L.y * viewH) / 2 + this.mouseSmooth.y * 0.04;
      let z = this.camDist - depth;
      let y = cy;
      if (entering) z -= (1 - e) * 2.4;
      else {
        z += (1 - e) * 0.9;
        y += (1 - e) * 0.25;
      }
      c.mesh.position.set(cx, y, z);
      c.mesh.scale.set(w, h, 1);
      c.mesh.rotation.set(this.mouseSmooth.y * -0.06, this.mouseSmooth.x * 0.08, 0);
      c.mat.uniforms.uAspect.value = w / h;
      c.mat.uniforms.uOpacity.value = entering ? clamp01(e * 1.6) : e;
      c.mat.uniforms.uReveal.value = entering ? e : 1;
      c.mat.uniforms.uZoom.value = entering ? 1 + (1 - e) * 0.25 : 1;
    }
  }

  // ---------------------------------------------------------------- frame

  private update(dt: number) {
    const rm = this.o.reducedMotion;
    this.time += dt;
    const u = this.tileMat.uniforms;
    u.uTime.value = this.time;

    if (this.introStarted) this.intro = rm ? 1 : Math.min(1, this.intro + dt / 2.6);
    u.uIntro.value = this.intro;

    // explode: time-based, eased in the shader via per-card delays
    const exSpeed = rm ? 10 : this.explodeTarget > this.explode ? 0.85 : 0.75;
    this.explode += Math.sign(this.explodeTarget - this.explode) * Math.min(Math.abs(this.explodeTarget - this.explode), dt * exSpeed);
    if (this.intro < 1 && this.explodeTarget === 0) this.explode = 0;
    u.uExplode.value = this.explode;

    // rotation
    this.mouseSmooth.x = damp(this.mouseSmooth.x, this.pointerInside ? this.mouse.x : 0, 3, dt);
    this.mouseSmooth.y = damp(this.mouseSmooth.y, this.pointerInside ? this.mouse.y : 0, 3, dt);
    if (this.drag) {
      // velocity is set by pointer events
    } else if (this.yawTarget !== null) {
      this.yaw = damp(this.yaw, this.yawTarget, 3.2, dt);
      this.yawVel = 0;
    } else {
      const idle = rm ? 0 : this.hoverTile >= 0 ? IDLE_SPIN * 0.2 : IDLE_SPIN;
      this.yawVel = damp(this.yawVel, idle, 1.4, dt);
      this.yaw += this.yawVel * dt;
    }
    this.pitch = damp(this.pitch, this.pitchTarget + this.mouseSmooth.y * 0.12, 4, dt);
    const yawShown = this.yaw + this.mouseSmooth.x * 0.1;
    const m4 = new THREE.Matrix4().makeRotationX(-this.pitch).multiply(new THREE.Matrix4().makeRotationY(yawShown));
    this.globeRot.setFromMatrix4(m4);
    this.globeRotInv.copy(this.globeRot).transpose();

    // camera breathes with the pointer inside the cloud
    const inside = clamp01(this.explode);
    this.camera.position.set(this.mouseSmooth.x * 0.25 * inside, this.mouseSmooth.y * 0.18 * inside, this.camDist);
    this.camera.lookAt(this.mouseSmooth.x * 0.08 * inside, this.mouseSmooth.y * 0.06 * inside, 0);

    // highlight weights
    const hoverBrand = this.hoverTile >= 0 ? this.tiles[this.hoverTile].brand : -1;
    const focus = this.explodeTarget > 0.5 ? this.focusBrand : this.previewBrand >= 0 ? this.previewBrand : hoverBrand;
    for (let b = 0; b < 7; b++) this.brandW[b] = damp(this.brandW[b], b === focus ? 1 : 0, 6, dt);
    this.dim = damp(this.dim, focus >= 0 ? 1 : 0, 5, dt);
    u.uDim.value = this.dim * (this.explodeTarget > 0.5 ? 1 : 0.75);

    // hover lift per card
    const h = this.hoverAttr.array as Float32Array;
    let dirty = false;
    for (let i = 0; i < h.length; i++) {
      const target = i === this.hoverTile ? 1 : 0;
      const v = damp(h[i], target, 9, dt);
      if (Math.abs(v - h[i]) > 1e-4) {
        h[i] = v;
        dirty = true;
      }
    }
    if (dirty) this.hoverAttr.needsUpdate = true;

    // background colour follows the focused brand's world
    if (this.explodeTarget > 0.5 && this.focusBrand >= 0) hexToVec3(this.o.brands[this.focusBrand].world, this.bgTarget);
    else this.bgTarget.copy(this.baseBg);
    const k = rm ? 1 : 1 - Math.exp(-3.2 * dt);
    this.bg.lerp(this.bgTarget, k);
    const lum = this.bg.x * 0.299 + this.bg.y * 0.587 + this.bg.z * 0.114;
    (u.uBack.value as THREE.Vector3).set(0.9, 0.885, 0.855).lerp(this.bg, lum < 0.5 ? 0.7 : 0.15);
    this.bgMat.uniforms.uShadow.value = (1 - this.explode) * Math.min(1, this.intro * 1.5);

    this.updateCards(dt);
  }

  // ---------------------------------------------------------------- picking & input

  private pick(clientX: number, clientY: number) {
    if (this.explode > 0.05 || this.intro < 0.98) return -1;
    const rect = this.o.canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 2 - 1;
    const y = -((clientY - rect.top) / rect.height) * 2 + 1;
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2(x, y), this.camera);
    const hit = new THREE.Vector3();
    const sphere = new THREE.Sphere(new THREE.Vector3(0, this.globeY, 0), RADIUS + 0.04);
    if (!ray.ray.intersectSphere(sphere, hit)) return -1;
    const local = hit.sub(sphere.center).normalize().applyMatrix3(this.globeRotInv);
    // the tile whose footprint (in its own tangent plane) contains the point
    let best = -1;
    let bestDot = 0.5;
    this.tiles.forEach((t, i) => {
      if (t.brand < 0) return;
      const dn = local.dot(t.dir);
      if (dn <= bestDot) return;
      const grow = i === this.hoverTile ? 1.06 : 1;
      const px = local.dot(t.e) / dn;
      const py = local.dot(t.no) / dn;
      if (Math.abs(px) <= (t.w / 2) * grow + 0.01 && Math.abs(py) <= (t.h / 2) * grow + 0.01) {
        best = i;
        bestDot = dn;
      }
    });
    return best;
  }

  private setHover(i: number) {
    if (i === this.hoverTile) return;
    this.hoverTile = i;
    this.o.canvas.style.cursor = i >= 0 ? "pointer" : this.drag ? "grabbing" : "grab";
    this.o.onHover?.(i, i >= 0 ? this.tiles[i].brand : -1);
  }

  private onPointerMove = (e: PointerEvent) => {
    const rect = this.o.canvas.getBoundingClientRect();
    this.mouse.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -(((e.clientY - rect.top) / rect.height) * 2 - 1));
    if (e.pointerType === "mouse") this.pointerInside = true;
    if (this.drag && e.pointerId === this.drag.id) {
      const dx = e.clientX - this.drag.x;
      const dy = e.clientY - this.drag.y;
      this.drag.x = e.clientX;
      this.drag.y = e.clientY;
      this.drag.moved += Math.abs(dx) + Math.abs(dy);
      const k = 2.4 / Math.min(this.width, this.height);
      this.yaw += dx * k;
      this.yawVel = (dx * k) / 0.016;
      // on touch, vertical movement belongs to page scrolling, not to tilting the globe
      if (!this.drag.touch) this.pitchTarget = Math.max(-0.5, Math.min(0.35, this.pitchTarget - dy * k * 0.5));
      if (this.drag.moved > 6 && !this.drag.touch) this.setHover(-1);
      return;
    }
    if (e.pointerType === "mouse") this.setHover(this.pick(e.clientX, e.clientY));
  };

  private onPointerDown = (e: PointerEvent) => {
    if (this.explode > 0.05) return;
    if (!e.isPrimary) return; // ignore a second finger (pinch)
    this.drag = { x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY, moved: 0, id: e.pointerId, touch: e.pointerType !== "mouse" };
    this.yawTarget = null;
    if (e.pointerType === "mouse") this.o.canvas.setPointerCapture(e.pointerId);
    this.o.canvas.style.cursor = "grabbing";
  };

  private onPointerUp = (e: PointerEvent) => {
    const d = this.drag;
    if (!d || e.pointerId !== d.id) return;
    this.drag = null;
    this.yawVel = Math.max(-3, Math.min(3, this.yawVel));
    // a cancelled pointer (the browser took over to scroll the page) is never a tap
    const tap = e.type === "pointerup" && d.moved < (d.touch ? 12 : 8);
    if (tap) {
      const i = this.pick(e.clientX, e.clientY);
      const brand = i >= 0 ? this.tiles[i].brand : -1;
      if (!d.touch) {
        if (i >= 0) this.o.onSelect?.(brand);
      } else if (brand < 0) {
        this.clearTouchPreview();
      } else if (brand === this.touchPreview) {
        this.clearTouchPreview();
        this.o.onSelect?.(brand);
      } else {
        this.touchPreview = brand;
        this.setHover(i);
        window.clearTimeout(this.touchPreviewTimer);
        this.touchPreviewTimer = window.setTimeout(() => this.clearTouchPreview(), 4500);
      }
    } else if (d.touch && d.moved > 30) {
      this.clearTouchPreview();
    }
    this.o.canvas.style.cursor = this.hoverTile >= 0 ? "pointer" : "grab";
  };

  private clearTouchPreview() {
    window.clearTimeout(this.touchPreviewTimer);
    this.touchPreview = -1;
    this.setHover(-1);
  }

  private onPointerLeave = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return; // touch "leaves" on every lift; keep the tap preview
    this.pointerInside = false;
    if (!this.drag) this.setHover(-1);
  };

  private onResize = () => this.resize();

  private bindEvents() {
    const c = this.o.canvas;
    c.addEventListener("pointermove", this.onPointerMove);
    c.addEventListener("pointerdown", this.onPointerDown);
    window.addEventListener("pointerup", this.onPointerUp);
    window.addEventListener("pointercancel", this.onPointerUp);
    c.addEventListener("pointerleave", this.onPointerLeave);
    window.addEventListener("resize", this.onResize);
    c.style.cursor = "grab";
  }

  private unbindEvents() {
    const c = this.o.canvas;
    c.removeEventListener("pointermove", this.onPointerMove);
    c.removeEventListener("pointerdown", this.onPointerDown);
    window.removeEventListener("pointerup", this.onPointerUp);
    window.removeEventListener("pointercancel", this.onPointerUp);
    c.removeEventListener("pointerleave", this.onPointerLeave);
    window.removeEventListener("resize", this.onResize);
  }
}
