// GLSL for the Patrons Business Universe. Colours are handled in sRGB "display"
// space end to end (colour management is off), so a hex value here looks exactly
// like the same hex in CSS.

export const tileVertex = /* glsl */ `
  attribute vec3 aDir;
  attribute vec2 aSize;
  attribute vec4 aUvRect;
  attribute float aTex;
  attribute float aBrand;
  attribute vec4 aRand;
  attribute vec3 aCloud;
  attribute float aHover;

  uniform mat3 uGlobeRot;
  uniform float uRadius;
  uniform float uExplode;
  uniform float uTime;
  uniform float uBrandW[8];
  uniform float uDim;
  uniform float uCloudScale;
  uniform vec3 uCamPos;
  uniform vec2 uFog;
  uniform float uIntro;
  uniform float uGlobeY;

  varying vec2 vUv;
  varying vec2 vTexUv;
  varying vec2 vSize;
  varying float vTex;
  varying float vShade;
  varying float vSpec;
  varying float vDim;
  varying float vFog;
  varying float vHover;
  varying float vT;

  const float PI = 3.141592653589793;

  void main() {
    vec2 local = position.xy;
    vUv = uv;
    vSize = aSize;
    vTex = aTex;

    int bi = int(aBrand + 0.5);
    float hl = uBrandW[bi];
    vDim = uDim * (1.0 - hl);
    vHover = aHover;

    // ---- globe state: a curved card on the sphere (gnomonic patch, no pole pinch)
    vec3 n = aDir;
    vec3 up = abs(n.y) > 0.98 ? vec3(0.0, 0.0, 1.0) : vec3(0.0, 1.0, 0.0);
    vec3 e = normalize(cross(up, n));
    vec3 no = cross(n, e);
    float grow = 1.0 + aHover * 0.06 + hl * uDim * 0.03;
    vec3 dir = normalize(n + (e * local.x * aSize.x + no * local.y * aSize.y) * grow);
    float lift = aHover * 0.09 + hl * uDim * 0.05;
    vec3 sp = uGlobeRot * (dir * (uRadius + lift)) + vec3(0.0, uGlobeY, 0.0);
    vec3 sn = uGlobeRot * dir;

    // ---- cloud state: a flat card floating around the camera
    float delay = aRand.w * 0.38;
    float t = clamp((uExplode - delay) / 0.62, 0.0, 1.0);
    t = t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
    vT = t;

    float roll = (aRand.x - 0.5) * 0.7;
    float yaw = (aRand.y - 0.5) * 0.9;
    float pitch = (aRand.z - 0.5) * 0.5;
    vec3 c = aCloud;
    c.x += sin(uTime * 0.21 + aRand.z * 6.283) * 0.08;
    c.y += cos(uTime * 0.17 + aRand.x * 6.283) * 0.07;
    c.z += sin(uTime * 0.13 + aRand.y * 6.283) * 0.1;
    // big tiles (the brand banners) shrink a little in the cloud so none of them crowds the view
    float fit = min(1.0, 0.42 / max(aSize.x, aSize.y));
    float cs = uCloudScale * fit * (1.0 + hl * uDim * 0.12);
    vec3 lp = vec3(local.x * aSize.x, local.y * aSize.y, 0.0) * uRadius * cs;
    lp.xy = mat2(cos(roll), sin(roll), -sin(roll), cos(roll)) * lp.xy;
    lp = vec3(lp.x * cos(yaw), lp.y, -lp.x * sin(yaw));
    lp = vec3(lp.x, lp.y * cos(pitch), lp.y * sin(pitch) + lp.z);
    vec3 cp = c + lp;

    vec3 pos = mix(sp, cp, t);
    // fly outward on the way, so the sphere visibly bursts open
    pos += normalize(uGlobeRot * n) * sin(t * PI) * 0.55 * uRadius;

    // intro: cards arrive from far away and settle onto the globe
    float it = clamp((uIntro - aRand.w * 0.45) / 0.55, 0.0, 1.0);
    it = 1.0 - pow(1.0 - it, 3.0);
    pos = mix(pos * (2.6 + aRand.y * 2.0) + vec3((aRand.x - 0.5) * 3.0, (aRand.z - 0.5) * 2.0, 0.0), pos, it);

    vec4 mv = viewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;

    // ---- shading
    vec3 V = normalize(uCamPos - sp);
    float facing = dot(sn, V);
    vec3 L = normalize(vec3(-0.45, 0.7, 0.55));
    vec3 R = reflect(-L, sn);
    float shadeGlobe = 0.8 + 0.2 * smoothstep(-0.05, 0.85, facing);
    vShade = mix(shadeGlobe, 1.0, t);
    vSpec = pow(max(dot(R, V), 0.0), 28.0) * 0.16 * (1.0 - t);

    float depth = -mv.z;
    vFog = mix(smoothstep(uFog.x, uFog.y, depth) * 0.55, smoothstep(5.5, 16.0, depth) * 0.82, t);
    vFog = max(vFog, 1.0 - it);

    // image area inside its texture (already flipped to GL orientation)
    vTexUv = aUvRect.xy + uv * aUvRect.zw;
  }
`;

export const tileFragment = /* glsl */ `
  uniform sampler2D uAtlas;
  uniform sampler2D uType;
  uniform vec3 uBg;
  uniform vec3 uBack;

  varying vec2 vUv;
  varying vec2 vTexUv;
  varying vec2 vSize;
  varying float vTex;
  varying float vShade;
  varying float vSpec;
  varying float vDim;
  varying float vFog;
  varying float vHover;
  varying float vT;

  float roundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    // rounded corners of the same physical radius on every tile shape
    vec2 p = (vUv - 0.5) * vSize;
    float d = roundedBox(p, vSize * 0.5, 0.026);
    float aa = fwidth(d) * 1.2;
    float alpha = 1.0 - smoothstep(-aa, aa, d);
    if (alpha < 0.02) discard;

    vec3 col;
    if (gl_FrontFacing) {
      vec3 photo = texture2D(uAtlas, vTexUv).rgb;
      vec3 type = texture2D(uType, vTexUv).rgb;
      col = mix(photo, type, step(0.5, vTex));
      float lum = dot(col, vec3(0.299, 0.587, 0.114));
      col = mix(col, vec3(lum), vDim * 0.7);
      col = mix(col, uBg, vDim * 0.32);
      col *= vShade;
      col += vSpec + vHover * 0.035;
    } else {
      col = uBack * mix(0.86, 1.0, vShade);
    }
    col = mix(col, uBg, vFog);
    gl_FragColor = vec4(col, alpha);
  }
`;

export const cardVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const cardFragment = /* glsl */ `
  uniform sampler2D uTex;
  uniform sampler2D uAtlas;
  uniform vec4 uCellRect;
  uniform float uCellAspect;
  uniform float uHasTex;
  uniform float uTexAspect;
  uniform float uAspect;
  uniform float uOpacity;
  uniform float uReveal;
  uniform float uZoom;
  uniform vec3 uBg;
  varying vec2 vUv;

  float roundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  vec2 cover(vec2 uv, float boxAspect, float imgAspect) {
    vec2 s = boxAspect > imgAspect ? vec2(1.0, imgAspect / boxAspect) : vec2(boxAspect / imgAspect, 1.0);
    return (uv - 0.5) * s + 0.5;
  }

  void main() {
    vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
    float d = roundedBox(p, vec2(uAspect * 0.5, 0.5), 0.028);
    float aa = fwidth(d) * 1.2;
    float alpha = 1.0 - smoothstep(-aa, aa, d);

    // curtain reveal from the bottom edge
    float edge = 1.0 - uReveal * 1.08;
    float curtain = smoothstep(edge - 0.06, edge, vUv.y);
    alpha *= curtain * uOpacity;
    if (alpha < 0.003) discard;

    vec2 uv = (vUv - 0.5) / uZoom + 0.5;
    vec3 hi = texture2D(uTex, cover(uv, uAspect, uTexAspect)).rgb;
    vec2 cuv = cover(uv, uAspect, uCellAspect);
    vec3 lo = texture2D(uAtlas, uCellRect.xy + cuv * uCellRect.zw).rgb;
    vec3 col = mix(lo, hi, uHasTex);
    gl_FragColor = vec4(col, alpha);
  }
`;

export const bgVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`;

export const bgFragment = /* glsl */ `
  uniform vec3 uBg;
  uniform float uAspect;
  uniform float uShadow;
  uniform vec2 uShadowPos;
  uniform float uShadowSize;
  varying vec2 vUv;
  void main() {
    vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
    float vig = smoothstep(0.35, 1.1, length(p));
    vec3 col = uBg * (1.0 - vig * 0.06);
    vec2 sp = (vUv - uShadowPos) * vec2(uAspect, 1.0) / vec2(uShadowSize, uShadowSize * 0.16);
    float sh = exp(-dot(sp, sp) * 2.2) * uShadow;
    col *= 1.0 - sh * 0.16;
    // a little grain keeps flat colour from banding
    float g = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
    col += (g - 0.5) * 0.012;
    gl_FragColor = vec4(col, 1.0);
  }
`;
