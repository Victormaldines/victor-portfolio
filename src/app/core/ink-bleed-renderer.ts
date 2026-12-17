export interface InkBleedOptions {
  readonly logoSrc: string;
  readonly reducedMotion?: boolean;
  readonly initialProgress?: number;
  readonly onReady?: () => void;
}

interface FBO {
  readonly texture: WebGLTexture;
  readonly fbo: WebGLFramebuffer;
  readonly width: number;
  readonly height: number;
}

interface DoubleFBO {
  read: FBO;
  write: FBO;
  swap(): void;
}

const BASE_VS = `#version 300 es
precision highp float;
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

// Domain-warped elongated Gaussian velocity splat (hides grid symmetry, feels like viscous liquid push)
const SPLAT_FS = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uVelocity;
uniform vec2 uPoint;
uniform vec2 uDelta;
uniform float uRadius;
uniform float uAspect;
uniform float uTime;

vec2 hash2(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
}

float gnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(dot(hash2(i + vec2(0.0, 0.0)), f - vec2(0.0, 0.0)),
        dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
    mix(dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)),
        dot(hash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), u.x),
    u.y
  );
}

void main() {
  vec2 vel = texture(uVelocity, vUv).xy;
  vec2 d = vUv - uPoint;
  d.x *= uAspect;

  float speed = length(uDelta);
  vec2 dir = speed > 1e-5 ? normalize(uDelta) : vec2(1.0, 0.0);
  vec2 perp = vec2(-dir.y, dir.x);

  // Domain warp with 2 octaves of gradient noise for organic stroke boundary
  vec2 wn = vec2(
    gnoise(vUv * 5.5 + vec2(uTime * 0.4, 1.7)) + 0.45 * gnoise(vUv * 14.0 - uTime * 0.6),
    gnoise(vUv * 5.5 + vec2(-3.2, uTime * 0.4)) + 0.45 * gnoise(vUv * 14.0 + uTime * 0.6)
  );
  vec2 dw = d + wn * uRadius * 0.36;

  float along = dot(dw, dir) / max(uRadius * 2.25, 1e-4);
  float across = dot(dw, perp) / max(uRadius * 0.92, 1e-4);
  float r2 = along * along + across * across;

  float weight = exp(-r2 * 1.45);
  float rotAngle = gnoise(vUv * 6.0 + uTime * 0.7) * 0.28;
  mat2 rot = mat2(cos(rotAngle), -sin(rotAngle), sin(rotAngle), cos(rotAngle));
  vec2 impulse = rot * uDelta * weight;

  fragColor = vec4(vel + impulse, 0.0, 1.0);
}
`;

// Scroll-driven organic radial & tangential shear jets along the advancing ink front
const SCROLL_JET_FS = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uVelocity;
uniform sampler2D uDye;
uniform vec2 uTexelSize;
uniform vec2 uCenter;
uniform float uAspect;
uniform float uProgress;
uniform float uSpeed;
uniform float uPhase;
uniform float uDir;

vec2 hash2(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
}

float gnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(dot(hash2(i + vec2(0.0, 0.0)), f - vec2(0.0, 0.0)),
        dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
    mix(dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)),
        dot(hash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), u.x),
    u.y
  );
}

void main() {
  vec2 vel = texture(uVelocity, vUv).xy;

  // Compute dye gradient to focus forces strictly on the advancing liquid meniscus
  float L = texture(uDye, vUv - vec2(uTexelSize.x, 0.0)).r;
  float R = texture(uDye, vUv + vec2(uTexelSize.x, 0.0)).r;
  float B = texture(uDye, vUv - vec2(0.0, uTexelSize.y)).r;
  float T = texture(uDye, vUv + vec2(0.0, uTexelSize.y)).r;
  vec2 grad = vec2(R - L, T - B);
  float edge = clamp(length(grad) * 3.8, 0.0, 1.0);

  vec2 rel = vUv - uCenter;
  rel.x *= uAspect;
  float dist = length(rel);
  vec2 rad = dist > 1e-4 ? rel / dist : vec2(1.0, 0.0);
  vec2 tanDir = vec2(-rad.y, rad.x);

  float angle = atan(rel.y, rel.x);
  float fingers =
    0.55 * sin(angle * 5.0 + 0.5 + uPhase * 0.35) +
    0.35 * sin(angle * 8.0 - 1.4 - uPhase * 0.25) +
    0.25 * cos(angle * 13.0 + 2.1 + uPhase * 0.45);
  float n1 = gnoise(rel * 3.6 + vec2(uPhase * 0.28, -uPhase * 0.19));
  float n2 = gnoise(rel * 7.2 - vec2(uPhase * 0.34, uPhase * 0.22));

  float activeBand = smoothstep(0.01, 0.12, uProgress) * (1.0 - smoothstep(0.82, 0.96, uProgress));
  float amp = activeBand * edge * (0.04 + 0.96 * uSpeed);

  // Radial push + swirling tangential curl (mushrooming ink tendrils)
  vec2 outward = rad * (0.85 + 0.65 * fingers + 0.55 * n1) * uDir;
  vec2 swirl = tanDir * (n2 * 1.15 + 0.35 * sin(angle * 6.0 + uPhase));
  vel += (outward + swirl) * amp * 1.35;

  fragColor = vec4(vel, 0.0, 1.0);
}
`;

const CURL_FS = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;
void main() {
  float L = texture(uVelocity, vUv - vec2(uTexelSize.x, 0.0)).y;
  float R = texture(uVelocity, vUv + vec2(uTexelSize.x, 0.0)).y;
  float T = texture(uVelocity, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture(uVelocity, vUv - vec2(0.0, uTexelSize.y)).x;
  float vorticity = 0.5 * (R - L - T + B);
  fragColor = vec4(vorticity, 0.0, 0.0, 1.0);
}
`;

const VORTICITY_FS = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform vec2 uTexelSize;
uniform float uForce;
uniform float uDt;
void main() {
  float L = texture(uCurl, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture(uCurl, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture(uCurl, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture(uCurl, vUv - vec2(0.0, uTexelSize.y)).x;
  float C = texture(uCurl, vUv).x;

  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 1e-5;
  force *= uForce * C;
  force.y *= -1.0;

  vec2 vel = texture(uVelocity, vUv).xy;
  fragColor = vec4(vel + force * uDt, 0.0, 1.0);
}
`;

const DIVERGENCE_FS = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;
void main() {
  float L = texture(uVelocity, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture(uVelocity, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture(uVelocity, vUv + vec2(0.0, uTexelSize.y)).y;
  float B = texture(uVelocity, vUv - vec2(0.0, uTexelSize.y)).y;
  vec2 C = texture(uVelocity, vUv).xy;
  if (vUv.x - uTexelSize.x < 0.0) L = -C.x;
  if (vUv.x + uTexelSize.x > 1.0) R = -C.x;
  if (vUv.y + uTexelSize.y > 1.0) T = -C.y;
  if (vUv.y - uTexelSize.y < 0.0) B = -C.y;
  float div = 0.5 * (R - L + T - B);
  fragColor = vec4(div, 0.0, 0.0, 1.0);
}
`;

const CLEAR_FS = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uTexture;
uniform float uValue;
void main() {
  fragColor = uValue * texture(uTexture, vUv);
}
`;

const PRESSURE_FS = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
uniform vec2 uTexelSize;
void main() {
  float L = texture(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;
  float div = texture(uDivergence, vUv).x;
  float p = (L + R + B + T - div) * 0.25;
  fragColor = vec4(p, 0.0, 0.0, 1.0);
}
`;

const GRADIENT_SUBTRACT_FS = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;
void main() {
  float L = texture(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;
  vec2 vel = texture(uVelocity, vUv).xy;
  vel -= vec2(R - L, T - B) * 0.5;
  fragColor = vec4(vel, 0.0, 1.0);
}
`;

// Viscosity diffusion pass keeps liquid smooth without noisy micro-eddies
const DIFFUSE_FS = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;
uniform float uBlend;
void main() {
  vec2 C = texture(uVelocity, vUv).xy;
  vec2 L = texture(uVelocity, vUv - vec2(uTexelSize.x, 0.0)).xy;
  vec2 R = texture(uVelocity, vUv + vec2(uTexelSize.x, 0.0)).xy;
  vec2 T = texture(uVelocity, vUv + vec2(0.0, uTexelSize.y)).xy;
  vec2 B = texture(uVelocity, vUv - vec2(0.0, uTexelSize.y)).xy;
  vec2 avg = (L + R + T + B) * 0.25;
  fragColor = vec4(mix(C, avg, uBlend), 0.0, 1.0);
}
`;

// Velocity self-advection with dissipation & gentle boundary fade
const ADVECT_VEL_FS = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;
uniform float uDt;
uniform float uDissipation;
void main() {
  vec2 vel = texture(uVelocity, vUv).xy;
  vec2 coord = vUv - uDt * vel * uTexelSize;
  vec2 res = texture(uVelocity, coord).xy / (1.0 + uDissipation * uDt);
  float edge = smoothstep(0.0, 0.04, vUv.x) * smoothstep(0.0, 0.04, 1.0 - vUv.x)
             * smoothstep(0.0, 0.04, vUv.y) * smoothstep(0.0, 0.04, 1.0 - vUv.y);
  fragColor = vec4(res * edge, 0.0, 1.0);
}
`;

// Logo dye advection + elastic spring-back to resting blurred logo silhouette
const ADVECT_LOGO_DYE_FS = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uVelocity;
uniform sampler2D uDye;
uniform sampler2D uBaseForm;
uniform vec2 uVelTexel;
uniform float uDt;
uniform float uSpring;
void main() {
  vec2 vel = texture(uVelocity, vUv).xy;
  vec2 coord = vUv - uDt * vel * uVelTexel;
  float advected = texture(uDye, coord).r;
  float rest = texture(uBaseForm, vUv).r;
  float outDye = mix(advected, rest, uSpring);
  fragColor = vec4(clamp(outDye, 0.0, 1.0), 0.0, 0.0, 1.0);
}
`;

// Fullscreen scroll-driven ink dye advection + SDF expansion/contraction + silky lavis veil
const ADVECT_SCREEN_DYE_FS = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uVelocity;
uniform sampler2D uDye;
uniform sampler2D uSdf;
uniform sampler2D uLogoDye;
uniform vec2 uVelTexel;
uniform vec2 uResolution;
uniform vec2 uLogoCenter;
uniform float uLogoHalfW;
uniform float uProgress;
uniform float uSpeed;
uniform float uPhase;
uniform float uDt;

vec2 hash2(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
}

float gnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(dot(hash2(i + vec2(0.0, 0.0)), f - vec2(0.0, 0.0)),
        dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
    mix(dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)),
        dot(hash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 3; i++) {
    v += a * gnoise(p);
    p = m * p * 2.03 + vec2(5.2, 1.3);
    a *= 0.5;
  }
  return v;
}

void main() {
  // Semi-Lagrangian advection of fullscreen ink + lavis (R = dense ink, G = soft lavis veil)
  vec2 vel = texture(uVelocity, vUv).xy;
  vec2 backUv = vUv - uDt * vel * uVelTexel;
  vec2 prev = texture(uDye, backUv).rg;

  float p = clamp(uProgress, 0.0, 1.0);
  // Screen UV with top-down Y matching logo layout
  vec2 frag = vec2(vUv.x, 1.0 - vUv.y);
  vec2 center = mix(uLogoCenter, vec2(0.5, 0.5), smoothstep(0.04, 0.72, p));
  vec2 px = (frag - center) * uResolution;
  float minDim = min(uResolution.x, uResolution.y);
  vec2 norm = px / max(minDim, 1.0);

  // Sample exact signed distance of the VM monogram continuously everywhere (zero box seam!)
  float swell = mix(1.0, 1.55, smoothstep(0.0, 0.80, p));
  float fieldSpan = (uLogoHalfW / 0.25) * swell;
  vec2 logoUv = px / fieldSpan + 0.5;
  vec2 clampedUv = clamp(logoUv, 0.0, 1.0);
  float edgeOverflow = length(logoUv - clampedUv);
  float rawSd = (texture(uSdf, clampedUv).r - 0.5) * 2.0;
  float sdNorm = rawSd - edgeOverflow * 1.48;

  float liveLogo = 0.0;
  if (logoUv.x >= 0.0 && logoUv.x <= 1.0 && logoUv.y >= 0.0 && logoUv.y <= 1.0) {
    liveLogo = texture(uLogoDye, logoUv).r;
  }

  // Smooth organic multi-lobed reach driven by scroll progress (paced cleanly to p = 0.82)
  float angle = atan(norm.y, norm.x);
  float n = fbm(norm * 2.3 + vec2(uPhase * 0.12, -uPhase * 0.08));
  float lobes =
    0.42 * sin(angle * 5.0 + 0.55) +
    0.28 * sin(angle * 8.0 - 1.35) +
    0.18 * cos(angle * 11.0 + 2.05) +
    0.50 * n;

  float maxCorner = length(uResolution * 0.56) / max(minDim, 1.0);
  float reach = pow(smoothstep(0.03, 0.86, p), 2.05) * (maxCorner * 1.32);
  float lobeAmp = smoothstep(0.06, 0.42, p) * (1.0 - smoothstep(0.74, 0.90, p)) * 0.28;
  float warpedDist = length(norm) - reach - lobes * lobeAmp * (0.5 + reach * 0.6);

  // Convert continuous SDF into normalized screen space distance and fuse cleanly with radial reach
  float sdfDist = -sdNorm * (fieldSpan / max(minDim, 1.0)) * 0.36;
  float inkField = max(
    smoothstep(reach + 0.04, reach - 0.03, sdfDist - lobes * lobeAmp * 0.52),
    smoothstep(0.05, -0.05, warpedDist)
  );

  // Seed smoothly from the live cursor-deformed VM monogram at low scroll progress
  float targetInk = mix(
    liveLogo,
    max(liveLogo * (1.0 - smoothstep(0.22, 0.50, p)), inkField),
    smoothstep(0.0, 0.16, p)
  );

  // Translucent watercolor/sumi-e lavis halo blooms ahead of ink front when scrolling and relaxes when paused
  float veilWave = pow(0.5 + 0.5 * sin(angle * 9.0 + n * 3.8 + uPhase * 0.2), 2.5);
  float veilBand = smoothstep(0.30, -0.02, warpedDist) * (1.0 - smoothstep(-0.02, -0.14, warpedDist));
  float targetVeil = veilBand * (0.36 + 0.64 * veilWave) * smoothstep(0.05, 0.26, p) * (1.0 - smoothstep(0.74, 0.88, p)) * (0.35 + 0.65 * uSpeed);

  // Elastic coupling: lets real fluid velocity deform & curl the front, while smoothly tracking scroll up or down!
  float trackRate = 1.0 - exp(-uDt * (5.8 + 7.5 * uSpeed));
  float nextInk = mix(prev.r, targetInk, trackRate);
  float veilDecay = exp(-uDt * 2.6);
  float nextVeil = max(prev.g * veilDecay, targetVeil);

  // Guarantee complete flood near p = 0.80..0.88 and crisp reset near p = 0
  nextInk = max(nextInk, smoothstep(0.79, 0.87, p));
  if (p < 0.004) {
    nextInk = liveLogo;
    nextVeil = 0.0;
  }

  fragColor = vec4(clamp(nextInk, 0.0, 1.0), clamp(nextVeil, 0.0, 1.0), 0.0, 1.0);
}
`;

// Crisp bicubic-like liquid meniscus render + silky Beer-Lambert lavis halo (ZERO harsh static grain!)
const DISPLAY_FS = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uLogoDye;
uniform sampler2D uLogoCrisp;
uniform sampler2D uScreenDye;
uniform vec2 uResolution;
uniform vec2 uLogoCenter;
uniform float uLogoHalfW;
uniform float uProgress;
uniform float uIdleBlend;
uniform float uReduced;

// Smooth 4-tap filter for silky liquid meniscus contours
float sampleSmooth(sampler2D tex, vec2 uv, vec2 texSize) {
  vec2 pos = uv * texSize - 0.5;
  vec2 f = fract(pos);
  vec2 i = floor(pos);
  vec2 w = f * f * (3.0 - 2.0 * f);
  vec2 s0 = (i + 0.5) / texSize;
  vec2 s1 = (i + vec2(1.5, 0.5)) / texSize;
  vec2 s2 = (i + vec2(0.5, 1.5)) / texSize;
  vec2 s3 = (i + vec2(1.5, 1.5)) / texSize;
  float a = texture(tex, s0).r;
  float b = texture(tex, s1).r;
  float c = texture(tex, s2).r;
  float d = texture(tex, s3).r;
  return mix(mix(a, b, w.x), mix(c, d, w.x), w.y);
}

void main() {
  vec3 inkColor = vec3(0.95294, 0.95294, 0.95294); // #F3F3F3
  float p = clamp(uProgress, 0.0, 1.0);

  vec2 frag = vec2(vUv.x, 1.0 - vUv.y);
  vec2 px = (frag - uLogoCenter) * uResolution;
  float fieldSpan = uLogoHalfW / 0.25;
  vec2 logoUv = px / fieldSpan + 0.5;

  // Idle live liquid monogram: 100% crisp original silhouette at rest, seamless handoff to 1024px fluid dye
  float logoAlpha = 0.0;
  if (logoUv.x >= 0.0 && logoUv.x <= 1.0 && logoUv.y >= 0.0 && logoUv.y <= 1.0) {
    float crispA = texture(uLogoCrisp, logoUv).r;
    float d0 = sampleSmooth(uLogoDye, logoUv, vec2(1024.0));
    float aa = max(fwidth(d0) * 0.8, 0.003);
    float fluidLogoA = smoothstep(0.5 - aa, 0.5 + aa, d0);
    logoAlpha = mix(fluidLogoA, crispA, uIdleBlend);
  }

  if (uReduced > 0.5) {
    float wash = smoothstep(0.18, 0.82, p);
    float a = max(logoAlpha * (1.0 - smoothstep(0.55, 0.85, p)), wash);
    fragColor = vec4(inkColor, clamp(a, 0.0, 1.0));
    return;
  }

  // Fullscreen fluid ink + silky sumi-e lavis halo
  vec2 screenSample = texture(uScreenDye, vUv).rg;
  float d = screenSample.r;
  float veil = screenSample.g;

  // Two-stage Beer-Lambert ink tone curve: crisp dense meniscus + smooth translucent ink wash
  float denseCore = smoothstep(0.42, 0.58, d);
  float softWash = 0.55 * smoothstep(0.04, 0.44, d) + 0.45 * smoothstep(0.36, 0.78, d);
  float fluidAlpha = max(denseCore, softWash * 0.72 + veil * 0.34);

  // Seamless crossfade from cursor-interactive logo into fullscreen Navier-Stokes flood
  float blend = smoothstep(0.005, 0.08, p);
  float alpha = mix(logoAlpha, max(fluidAlpha, smoothstep(0.79, 0.87, p)), blend);

  // Subtle interleaved gradient dither (1/255) to eliminate 8-bit gradient banding
  float igd = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  alpha = clamp(alpha + (igd - 0.5) / 255.0, 0.0, 1.0);

  fragColor = vec4(inkColor, alpha);
}
`;

export class InkBleedRenderer {
  private readonly canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext | null = null;
  private ctx2d: CanvasRenderingContext2D | null = null;
  private logoImage: HTMLImageElement | null = null;

  private programs: Record<string, WebGLProgram> = {};
  private quadVao: WebGLVertexArrayObject | null = null;

  // Logo interactive fluid FBOs
  private logoCrispTex: WebGLTexture | null = null;
  private logoBaseTex: WebGLTexture | null = null;
  private logoSdfTex: WebGLTexture | null = null;
  private logoVel: DoubleFBO | null = null;
  private logoDye: DoubleFBO | null = null;
  private logoCurl: FBO | null = null;
  private logoDiv: FBO | null = null;
  private logoPress: DoubleFBO | null = null;

  // Fullscreen scroll fluid FBOs
  private scrVel: DoubleFBO | null = null;
  private scrDye: DoubleFBO | null = null;
  private scrCurl: FBO | null = null;
  private scrDiv: FBO | null = null;
  private scrPress: DoubleFBO | null = null;

  private width = 1;
  private height = 1;
  private dpr = 1;
  private targetProgress = 0;
  private currentProgress = 0;
  private scrollSpeed = 0;
  private scrollDir = 1;
  private phase = 0;
  private idleBlend = 1;
  private lastSplatTime = -10000;
  private reducedMotion = false;
  private destroyed = false;
  private ready = false;

  // Interactive pointer state in logo normalized UV space (0..1)
  private pointerActive = false;
  private rawPtrX = 0.5;
  private rawPtrY = 0.5;
  private smoothPtrX = 0.5;
  private smoothPtrY = 0.5;
  private prevPtrX = 0.5;
  private prevPtrY = 0.5;
  private lastActivityTime = 0;
  private lastFrameTime = 0;
  private rafId: number | null = null;
  private readonly onReadyCallback?: () => void;

  private readonly onContextLost = (e: Event): void => {
    e.preventDefault();
  };

  private readonly onContextRestored = (): void => {
    if (this.destroyed || !this.logoImage) return;
    const gl = this.gl;
    if (gl && this.setupWebGL2(gl)) {
      this.uploadLogoTextures(gl, this.logoImage);
      this.seedInitialDye(gl);
      this.resize();
      this.wake();
    }
  };

  constructor(canvas: HTMLCanvasElement, options: InkBleedOptions) {
    this.canvas = canvas;
    this.reducedMotion = Boolean(options.reducedMotion);
    const initial = Math.max(0, Math.min(1, options.initialProgress ?? 0));
    this.targetProgress = initial;
    this.currentProgress = initial;
    this.idleBlend = initial > 0.01 ? 0 : 1;
    this.onReadyCallback = options.onReady;
    this.canvas.addEventListener('webglcontextlost', this.onContextLost);
    this.canvas.addEventListener('webglcontextrestored', this.onContextRestored);
    this.initContext();
    this.resize();
    void this.loadLogo(options.logoSrc);
  }

  private initContext(): void {
    const gl = this.canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      preserveDrawingBuffer: true,
    });

    if (gl && this.setupWebGL2(gl)) {
      this.gl = gl;
      return;
    }

    this.ctx2d = this.canvas.getContext('2d');
  }

  private setupWebGL2(gl: WebGL2RenderingContext): boolean {
    const floatExt =
      gl.getExtension('EXT_color_buffer_float') ||
      gl.getExtension('EXT_color_buffer_half_float');
    if (!floatExt) return false;
    gl.getExtension('OES_texture_float_linear');

    const sources: Record<string, string> = {
      splat: SPLAT_FS,
      scrollJet: SCROLL_JET_FS,
      curl: CURL_FS,
      vorticity: VORTICITY_FS,
      divergence: DIVERGENCE_FS,
      clear: CLEAR_FS,
      pressure: PRESSURE_FS,
      gradientSubtract: GRADIENT_SUBTRACT_FS,
      diffuse: DIFFUSE_FS,
      advectVel: ADVECT_VEL_FS,
      advectLogoDye: ADVECT_LOGO_DYE_FS,
      advectScreenDye: ADVECT_SCREEN_DYE_FS,
      display: DISPLAY_FS,
    };

    for (const [name, fsSrc] of Object.entries(sources)) {
      const prog = this.createProgram(gl, BASE_VS, fsSrc);
      if (!prog) return false;
      this.programs[name] = prog;
    }

    const vao = gl.createVertexArray();
    if (!vao) return false;
    gl.bindVertexArray(vao);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
    this.quadVao = vao;

    // Allocate ping-pong FBOs (logo: 128 velocity / 1024 dye for razor-sharp contours; screen: 128x80 velocity / 512x320 dye)
    const SIM = 128;
    const DYE = 1024;
    this.logoVel = this.createDoubleFBO(gl, SIM, SIM, gl.RG16F, gl.RG, gl.HALF_FLOAT);
    this.logoDye = this.createDoubleFBO(gl, DYE, DYE, gl.R16F, gl.RED, gl.HALF_FLOAT);
    this.logoCurl = this.createFBO(gl, SIM, SIM, gl.R16F, gl.RED, gl.HALF_FLOAT);
    this.logoDiv = this.createFBO(gl, SIM, SIM, gl.R16F, gl.RED, gl.HALF_FLOAT);
    this.logoPress = this.createDoubleFBO(gl, SIM, SIM, gl.R16F, gl.RED, gl.HALF_FLOAT);

    const SW = 128;
    const SH = 80;
    const DW = 512;
    const DH = 320;
    this.scrVel = this.createDoubleFBO(gl, SW, SH, gl.RG16F, gl.RG, gl.HALF_FLOAT);
    this.scrDye = this.createDoubleFBO(gl, DW, DH, gl.RG16F, gl.RG, gl.HALF_FLOAT);
    this.scrCurl = this.createFBO(gl, SW, SH, gl.R16F, gl.RED, gl.HALF_FLOAT);
    this.scrDiv = this.createFBO(gl, SW, SH, gl.R16F, gl.RED, gl.HALF_FLOAT);
    this.scrPress = this.createDoubleFBO(gl, SW, SH, gl.R16F, gl.RED, gl.HALF_FLOAT);

    if (
      !this.logoVel ||
      !this.logoDye ||
      !this.logoCurl ||
      !this.logoDiv ||
      !this.logoPress ||
      !this.scrVel ||
      !this.scrDye ||
      !this.scrCurl ||
      !this.scrDiv ||
      !this.scrPress
    ) {
      return false;
    }

    return true;
  }

  private createProgram(
    gl: WebGL2RenderingContext,
    vsSrc: string,
    fsSrc: string
  ): WebGLProgram | null {
    const compile = (type: number, src: string): WebGLShader | null => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };
    const vs = compile(gl.VERTEX_SHADER, vsSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return null;

    const prog = gl.createProgram();
    if (!prog) return null;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.bindAttribLocation(prog, 0, 'aPos');
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      return null;
    }
    return prog;
  }

  private createFBO(
    gl: WebGL2RenderingContext,
    width: number,
    height: number,
    internalFormat: number,
    format: number,
    type: number
  ): FBO | null {
    const texture = gl.createTexture();
    const fbo = gl.createFramebuffer();
    if (!texture || !fbo) return null;

    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, width, height, 0, format, type, null);

    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (status !== gl.FRAMEBUFFER_COMPLETE) return null;

    return { texture, fbo, width, height };
  }

  private createDoubleFBO(
    gl: WebGL2RenderingContext,
    width: number,
    height: number,
    internalFormat: number,
    format: number,
    type: number
  ): DoubleFBO | null {
    const a = this.createFBO(gl, width, height, internalFormat, format, type);
    const b = this.createFBO(gl, width, height, internalFormat, format, type);
    if (!a || !b) return null;
    return {
      read: a,
      write: b,
      swap() {
        const tmp = this.read;
        this.read = this.write;
        this.write = tmp;
      },
    };
  }

  private async loadLogo(src: string): Promise<void> {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error(`Failed to load logo: ${src}`));
      img.src = src;
    }).catch(() => undefined);

    if (this.destroyed || !img.naturalWidth) return;

    this.logoImage = img;
    if (this.gl) {
      this.uploadLogoTextures(this.gl, img);
      this.seedInitialDye(this.gl);
      if (this.currentProgress > 0.85) {
        this.fillScreenDyeFull(this.gl);
      }
      this.renderDisplay(this.gl);
    } else if (this.ctx2d) {
      this.render2DFallback(this.ctx2d, img);
    }
    this.ready = true;
    this.onReadyCallback?.();
    this.wake();
  }

  /**
   * Generates:
   * 1) Razor-sharp 1024x1024 unblurred logo texture (exact logox-white.svg definition at idle)
   * 2) Tightly-softened 1024x1024 base mask (blur 3.5px) preserving exact V/M separation during fluid motion
   * 3) Exact 2D Euclidean Signed Distance Field (256x256) via Felzenszwalb transform for uniform expansion
   */
  private uploadLogoTextures(gl: WebGL2RenderingContext, img: HTMLImageElement): void {
    const size = 1024;
    const logoW = Math.round(size * 0.5);
    const logoH = Math.round((logoW * img.naturalHeight) / img.naturalWidth);
    const dx = Math.round((size - logoW) / 2);
    const dy = Math.round((size - logoH) / 2);

    // 1. Exact unblurred silhouette for idle crispness
    const crispLogoCanvas = document.createElement('canvas');
    crispLogoCanvas.width = size;
    crispLogoCanvas.height = size;
    const clCtx = crispLogoCanvas.getContext('2d');
    if (clCtx) {
      clCtx.drawImage(img, dx, dy, logoW, logoH);
      const data = clCtx.getImageData(0, 0, size, size).data;
      const mono = new Uint8Array(size * size);
      for (let i = 0; i < mono.length; i++) {
        mono[i] = data[i * 4 + 3];
      }
      this.logoCrispTex = this.createSingleChannelTexture(gl, size, size, mono);
    }

    // 2. Tightly softened 1024x1024 base mask (3.5px preserves narrow counterform slit cleanly!)
    const softCanvas = document.createElement('canvas');
    softCanvas.width = size;
    softCanvas.height = size;
    const sCtx = softCanvas.getContext('2d');
    if (sCtx) {
      sCtx.filter = 'blur(3.5px)';
      sCtx.drawImage(img, dx, dy, logoW, logoH);
      const data = sCtx.getImageData(0, 0, size, size).data;
      const mono = new Uint8Array(size * size);
      for (let i = 0; i < mono.length; i++) {
        mono[i] = data[i * 4 + 3];
      }
      this.logoBaseTex = this.createSingleChannelTexture(gl, size, size, mono);
    }

    // 2. Exact 2D Euclidean Signed Distance Field (256x256)
    const sdfN = 256;
    const crispCanvas = document.createElement('canvas');
    crispCanvas.width = sdfN;
    crispCanvas.height = sdfN;
    const cCtx = crispCanvas.getContext('2d');
    if (cCtx) {
      const sLogoW = Math.round(sdfN * 0.5);
      const sLogoH = Math.round((sLogoW * img.naturalHeight) / img.naturalWidth);
      cCtx.drawImage(
        img,
        Math.round((sdfN - sLogoW) / 2),
        Math.round((sdfN - sLogoH) / 2),
        sLogoW,
        sLogoH
      );
      const rgba = cCtx.getImageData(0, 0, sdfN, sdfN).data;
      const sdfBytes = this.computeEuclideanSdf(rgba, sdfN, sdfN);
      this.logoSdfTex = this.createSingleChannelTexture(gl, sdfN, sdfN, sdfBytes);
    }
  }

  private createSingleChannelTexture(
    gl: WebGL2RenderingContext,
    width: number,
    height: number,
    pixels: Uint8Array
  ): WebGLTexture | null {
    const tex = gl.createTexture();
    if (!tex) return null;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, width, height, 0, gl.RED, gl.UNSIGNED_BYTE, pixels);
    return tex;
  }

  // Exact O(N) Felzenszwalb & Huttenlocher 2D Euclidean Distance Transform
  private computeEuclideanSdf(rgba: Uint8ClampedArray, w: number, h: number): Uint8Array {
    const INF = 1e12;
    const outside = new Float32Array(w * h);
    const inside = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) {
      const on = rgba[i * 4 + 3] >= 128;
      outside[i] = on ? 0 : INF;
      inside[i] = on ? INF : 0;
    }

    const edt1d = (f: Float32Array, n: number, out: Float32Array, v: Int32Array, z: Float32Array) => {
      let k = 0;
      v[0] = 0;
      z[0] = -INF;
      z[1] = INF;
      for (let q = 1; q < n; q++) {
        let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
        while (s <= z[k]) {
          k--;
          s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
        }
        k++;
        v[k] = q;
        z[k] = s;
        z[k + 1] = INF;
      }
      k = 0;
      for (let q = 0; q < n; q++) {
        while (z[k + 1] < q) k++;
        const d = q - v[k];
        out[q] = d * d + f[v[k]];
      }
    };

    const edt2d = (grid: Float32Array) => {
      const maxN = Math.max(w, h);
      const f = new Float32Array(maxN);
      const out = new Float32Array(maxN);
      const v = new Int32Array(maxN);
      const z = new Float32Array(maxN + 1);

      for (let x = 0; x < w; x++) {
        for (let y = 0; y < h; y++) f[y] = grid[y * w + x];
        edt1d(f, h, out, v, z);
        for (let y = 0; y < h; y++) grid[y * w + x] = out[y];
      }
      for (let y = 0; y < h; y++) {
        const row = y * w;
        for (let x = 0; x < w; x++) f[x] = grid[row + x];
        edt1d(f, w, out, v, z);
        for (let x = 0; x < w; x++) grid[row + x] = Math.sqrt(out[x]);
      }
    };

    edt2d(outside);
    edt2d(inside);

    const spread = w * 0.34;
    const res = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) {
      // Positive inside, negative outside; normalized around 0.5
      const sd = inside[i] - outside[i];
      const norm = Math.max(0, Math.min(1, 0.5 + sd / (spread * 2)));
      res[i] = Math.round(norm * 255);
    }
    return res;
  }

  private seedInitialDye(gl: WebGL2RenderingContext): void {
    if (!this.logoDye || !this.logoBaseTex) return;
    // Copy base logo silhouette into logoDye.read
    const prog = this.programs['clear'];
    gl.useProgram(prog);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.logoBaseTex);
    gl.uniform1i(gl.getUniformLocation(prog, 'uTexture'), 0);
    gl.uniform1f(gl.getUniformLocation(prog, 'uValue'), 1.0);
    this.blit(gl, this.logoDye.read);
    this.blit(gl, this.logoDye.write);
  }

  private fillScreenDyeFull(gl: WebGL2RenderingContext): void {
    if (!this.scrDye) return;
    for (const target of [this.scrDye.read, this.scrDye.write]) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
      gl.viewport(0, 0, target.width, target.height);
      gl.clearColor(1, 1, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  setReducedMotion(reduced: boolean): void {
    this.reducedMotion = reduced;
    this.wake();
  }

  redraw(): void {
    if (this.destroyed || !this.ready) return;
    if (this.gl) {
      if (this.gl.isContextLost()) return;
      this.renderDisplay(this.gl);
    } else if (this.ctx2d && this.logoImage) {
      this.render2DFallback(this.ctx2d, this.logoImage);
    }
  }

  setProgress(progress: number): void {
    const clamped = Math.max(0, Math.min(1, progress));
    if (Math.abs(clamped - this.targetProgress) > 0.0001 || clamped === 0 || clamped === 1) {
      this.targetProgress = clamped;
      this.wake();
    }
  }

  /**
   * Feeds viewport client pointer position into the Navier-Stokes logo fluid field.
   * Returns true if the cursor is within the interactive liquid zone around the logo.
   */
  handlePointerMove(clientX: number, clientY: number): boolean {
    if (this.reducedMotion || this.currentProgress > 0.32 || !this.ready) return false;
    const rect = this.canvas.getBoundingClientRect();
    const layout = this.getLogoLayout();
    const cssW = rect.width || window.innerWidth;
    const cssH = rect.height || window.innerHeight;
    const fieldSpanCss = (layout.halfW / this.dpr) / 0.25;

    const pxX = clientX - rect.left - layout.cx * cssW;
    const pxY = clientY - rect.top - layout.cy * cssH;
    const u = pxX / fieldSpanCss + 0.5;
    const v = pxY / fieldSpanCss + 0.5;

    const insideZone = u > 0.08 && u < 0.92 && v > 0.14 && v < 0.86;
    if (!insideZone) {
      this.pointerActive = false;
      return false;
    }

    if (!this.pointerActive) {
      this.pointerActive = true;
      this.rawPtrX = u;
      this.rawPtrY = v;
      this.smoothPtrX = u;
      this.smoothPtrY = v;
      this.prevPtrX = u;
      this.prevPtrY = v;
    } else {
      this.rawPtrX = u;
      this.rawPtrY = v;
    }

    this.wake();
    return true;
  }

  handlePointerLeave(): void {
    this.pointerActive = false;
  }

  resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const cssW = Math.max(1, rect.width || window.innerWidth);
    const cssH = Math.max(1, rect.height || window.innerHeight);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.round(cssW * this.dpr);
    this.height = Math.round(cssH * this.dpr);

    if (this.canvas.width !== this.width || this.canvas.height !== this.height) {
      this.canvas.width = this.width;
      this.canvas.height = this.height;
    }
    this.redraw();
    this.wake();
  }

  private getLogoLayout(): { cx: number; cy: number; halfW: number } {
    const cssW = this.width / this.dpr;
    const isMobile = cssW <= 767;
    const targetCssW = isMobile
      ? Math.max(170, Math.min(cssW * 0.58, 240))
      : Math.max(300, Math.min(cssW * 0.34, 480));
    return {
      cx: 0.5,
      cy: isMobile ? 0.42 : 0.36,
      halfW: (targetCssW * this.dpr) / 2,
    };
  }

  private wake(): void {
    this.lastActivityTime = performance.now();
    if (this.rafId === null && !this.destroyed) {
      this.lastFrameTime = performance.now();
      this.rafId = requestAnimationFrame(this.tick);
    }
  }

  private readonly tick = (now: number): void => {
    this.rafId = null;
    if (this.destroyed) return;

    const dt = Math.min(0.033, Math.max(0.004, (now - this.lastFrameTime) / 1000));
    this.lastFrameTime = now;

    // Frame-rate-independent inertial scroll damping (tau = 0.084s like neuv.fr!)
    const prevP = this.currentProgress;
    if (this.reducedMotion) {
      this.currentProgress = this.targetProgress;
    } else {
      const k = 1 - Math.exp(-dt / 0.084);
      this.currentProgress += (this.targetProgress - this.currentProgress) * k;
      if (Math.abs(this.targetProgress - this.currentProgress) < 0.00025) {
        this.currentProgress = this.targetProgress;
      }
    }

    const deltaP = this.currentProgress - prevP;
    if (Math.abs(deltaP) > 1e-5) {
      this.scrollDir = deltaP >= 0 ? 1 : -1;
      this.lastActivityTime = now;
    }

    const rawSpeed = Math.min(1, Math.abs(this.targetProgress - this.currentProgress) / 0.11);
    this.scrollSpeed += (rawSpeed - this.scrollSpeed) * (1 - Math.exp(-dt * 12));
    this.phase += dt * (0.45 + 3.4 * this.scrollSpeed);

    if (this.ready) {
      if (this.gl) {
        this.stepWebGL2(this.gl, dt);
        this.renderDisplay(this.gl);
      } else if (this.ctx2d && this.logoImage) {
        this.render2DFallback(this.ctx2d, this.logoImage);
      }
    }

    const settlingScroll = Math.abs(this.targetProgress - this.currentProgress) > 0.0003;
    const activeFluidWindow = now - this.lastActivityTime < 3600;
    const midScroll = this.currentProgress > 0.004 && this.currentProgress < 0.99;
    const blendingToCrisp = this.currentProgress <= 0.004 && this.idleBlend < 0.995;

    if (settlingScroll || activeFluidWindow || midScroll || blendingToCrisp) {
      this.rafId = requestAnimationFrame(this.tick);
    } else if (this.gl && this.currentProgress < 0.004) {
      // Snap cleanly back to 100% crisp original logo once elastic recovery completes
      this.idleBlend = 1;
      this.seedInitialDye(this.gl);
      this.renderDisplay(this.gl);
    }
  };

  private stepWebGL2(gl: WebGL2RenderingContext, dt: number): void {
    if (
      !this.logoVel ||
      !this.logoDye ||
      !this.logoCurl ||
      !this.logoDiv ||
      !this.logoPress ||
      !this.logoBaseTex ||
      !this.logoSdfTex ||
      !this.scrVel ||
      !this.scrDye ||
      !this.scrCurl ||
      !this.scrDiv ||
      !this.scrPress
    ) {
      return;
    }

    // 1. Step interactive cursor-driven Logo Navier-Stokes solver
    if (!this.reducedMotion && this.currentProgress < 0.4) {
      if (this.pointerActive) {
        const damp = 1 - Math.exp(-dt / 0.009); // 9ms crisp pointer damping
        this.smoothPtrX += (this.rawPtrX - this.smoothPtrX) * damp;
        this.smoothPtrY += (this.rawPtrY - this.smoothPtrY) * damp;

        const dx = this.smoothPtrX - this.prevPtrX;
        const dy = this.smoothPtrY - this.prevPtrY;
        const dist = Math.hypot(dx, dy);
        this.prevPtrX = this.smoothPtrX;
        this.prevPtrY = this.smoothPtrY;

        if (dist > 0.00015 && dist < 0.18) {
          const speed = Math.min(1, dist / Math.max(dt, 0.008) / 2.2);
          const radius = 0.042 + 0.045 * speed;
          const forceScale = Math.min(14, (dist / Math.max(dt, 0.008)) * 5.2);
          const ux = (dx / dist) * forceScale;
          const uy = (dy / dist) * forceScale;
          this.applyPointerSplat(gl, this.logoVel, this.smoothPtrX, this.smoothPtrY, ux, uy, radius);
          const nowTs = performance.now();
          this.lastActivityTime = nowTs;
          this.lastSplatTime = nowTs;
        }
      }

      // Smoothly drop to 100% fluid when stirred/scrolled, and restore 100% crisp original logo once settled
      const sinceSplat = performance.now() - this.lastSplatTime;
      const isInteracting = sinceSplat < 1350 || this.currentProgress > 0.004;
      const targetIdle = isInteracting ? 0 : 1;
      const blendTau = targetIdle === 0 ? 0.06 : 0.45;
      this.idleBlend += (targetIdle - this.idleBlend) * (1 - Math.exp(-dt / blendTau));
      if (Math.abs(targetIdle - this.idleBlend) < 0.002) {
        this.idleBlend = targetIdle;
      }

      this.runNavierStokesVelocity(
        gl,
        this.logoVel,
        this.logoCurl,
        this.logoDiv,
        this.logoPress,
        dt,
        2.3, // lush viscous vorticity
        3.2, // dissipation
        0.0
      );

      // Advect logo dye + elastic spring-back toward crisp resting monogram
      const prog = this.programs['advectLogoDye'];
      gl.useProgram(prog);
      this.bindTex(gl, prog, 'uVelocity', this.logoVel.read.texture, 0);
      this.bindTex(gl, prog, 'uDye', this.logoDye.read.texture, 1);
      this.bindTex(gl, prog, 'uBaseForm', this.logoBaseTex, 2);
      gl.uniform2f(
        gl.getUniformLocation(prog, 'uVelTexel'),
        1 / this.logoVel.read.width,
        1 / this.logoVel.read.height
      );
      gl.uniform1f(gl.getUniformLocation(prog, 'uDt'), dt);
      const spring = 1 - Math.exp(-dt * 2.15);
      gl.uniform1f(gl.getUniformLocation(prog, 'uSpring'), spring);
      this.blit(gl, this.logoDye.write);
      this.logoDye.swap();
    }

    // 2. Step fullscreen Scroll Ink Navier-Stokes solver
    if (!this.reducedMotion && this.currentProgress > 0.002) {
      const layout = this.getLogoLayout();
      const aspect = this.width / Math.max(1, this.height);
      const centerX = layout.cx;
      const centerY = 1.0 - (layout.cy + (0.5 - layout.cy) * Math.min(1, this.currentProgress * 1.35));

      // Inject scroll-velocity shear jets along the advancing liquid meniscus
      const jetProg = this.programs['scrollJet'];
      gl.useProgram(jetProg);
      this.bindTex(gl, jetProg, 'uVelocity', this.scrVel.read.texture, 0);
      this.bindTex(gl, jetProg, 'uDye', this.scrDye.read.texture, 1);
      gl.uniform2f(
        gl.getUniformLocation(jetProg, 'uTexelSize'),
        1 / this.scrDye.read.width,
        1 / this.scrDye.read.height
      );
      gl.uniform2f(gl.getUniformLocation(jetProg, 'uCenter'), centerX, centerY);
      gl.uniform1f(gl.getUniformLocation(jetProg, 'uAspect'), aspect);
      gl.uniform1f(gl.getUniformLocation(jetProg, 'uProgress'), this.currentProgress);
      gl.uniform1f(gl.getUniformLocation(jetProg, 'uSpeed'), this.scrollSpeed);
      gl.uniform1f(gl.getUniformLocation(jetProg, 'uPhase'), this.phase);
      gl.uniform1f(gl.getUniformLocation(jetProg, 'uDir'), this.scrollDir);
      this.blit(gl, this.scrVel.write);
      this.scrVel.swap();

      this.runNavierStokesVelocity(
        gl,
        this.scrVel,
        this.scrCurl,
        this.scrDiv,
        this.scrPress,
        dt,
        0.65, // smooth viscous tendrils
        2.6,  // gentle drag
        0.48  // 2 passes of viscosity diffusion to keep edges buttery
      );

      // Advect fullscreen ink + translucent lavis wash coupled to exact SDF expansion
      const advProg = this.programs['advectScreenDye'];
      gl.useProgram(advProg);
      this.bindTex(gl, advProg, 'uVelocity', this.scrVel.read.texture, 0);
      this.bindTex(gl, advProg, 'uDye', this.scrDye.read.texture, 1);
      this.bindTex(gl, advProg, 'uSdf', this.logoSdfTex, 2);
      this.bindTex(gl, advProg, 'uLogoDye', this.logoDye.read.texture, 3);
      gl.uniform2f(
        gl.getUniformLocation(advProg, 'uVelTexel'),
        1 / this.scrVel.read.width,
        1 / this.scrVel.read.height
      );
      gl.uniform2f(gl.getUniformLocation(advProg, 'uResolution'), this.width, this.height);
      gl.uniform2f(gl.getUniformLocation(advProg, 'uLogoCenter'), layout.cx, layout.cy);
      gl.uniform1f(gl.getUniformLocation(advProg, 'uLogoHalfW'), layout.halfW);
      gl.uniform1f(gl.getUniformLocation(advProg, 'uProgress'), this.currentProgress);
      gl.uniform1f(gl.getUniformLocation(advProg, 'uSpeed'), this.scrollSpeed);
      gl.uniform1f(gl.getUniformLocation(advProg, 'uPhase'), this.phase);
      gl.uniform1f(gl.getUniformLocation(advProg, 'uDt'), dt);
      this.blit(gl, this.scrDye.write);
      this.scrDye.swap();
    }
  }

  private applyPointerSplat(
    gl: WebGL2RenderingContext,
    vel: DoubleFBO,
    x: number,
    y: number,
    dx: number,
    dy: number,
    radius: number
  ): void {
    const prog = this.programs['splat'];
    gl.useProgram(prog);
    this.bindTex(gl, prog, 'uVelocity', vel.read.texture, 0);
    gl.uniform2f(gl.getUniformLocation(prog, 'uPoint'), x, y);
    gl.uniform2f(gl.getUniformLocation(prog, 'uDelta'), dx, dy);
    gl.uniform1f(gl.getUniformLocation(prog, 'uRadius'), radius);
    gl.uniform1f(gl.getUniformLocation(prog, 'uAspect'), 1.0);
    gl.uniform1f(gl.getUniformLocation(prog, 'uTime'), this.phase);
    this.blit(gl, vel.write);
    vel.swap();
  }

  private runNavierStokesVelocity(
    gl: WebGL2RenderingContext,
    vel: DoubleFBO,
    curl: FBO,
    div: FBO,
    press: DoubleFBO,
    dt: number,
    vorticityForce: number,
    dissipation: number,
    viscosityBlend: number
  ): void {
    const tx = 1 / vel.read.width;
    const ty = 1 / vel.read.height;

    // 1. Curl
    const curlProg = this.programs['curl'];
    gl.useProgram(curlProg);
    this.bindTex(gl, curlProg, 'uVelocity', vel.read.texture, 0);
    gl.uniform2f(gl.getUniformLocation(curlProg, 'uTexelSize'), tx, ty);
    this.blit(gl, curl);

    // 2. Vorticity confinement
    const vortProg = this.programs['vorticity'];
    gl.useProgram(vortProg);
    this.bindTex(gl, vortProg, 'uVelocity', vel.read.texture, 0);
    this.bindTex(gl, vortProg, 'uCurl', curl.texture, 1);
    gl.uniform2f(gl.getUniformLocation(vortProg, 'uTexelSize'), tx, ty);
    gl.uniform1f(gl.getUniformLocation(vortProg, 'uForce'), vorticityForce);
    gl.uniform1f(gl.getUniformLocation(vortProg, 'uDt'), dt);
    this.blit(gl, vel.write);
    vel.swap();

    // 3. Divergence
    const divProg = this.programs['divergence'];
    gl.useProgram(divProg);
    this.bindTex(gl, divProg, 'uVelocity', vel.read.texture, 0);
    gl.uniform2f(gl.getUniformLocation(divProg, 'uTexelSize'), tx, ty);
    this.blit(gl, div);

    // 4. Pressure decay + 18 Jacobi iterations
    const clearProg = this.programs['clear'];
    gl.useProgram(clearProg);
    this.bindTex(gl, clearProg, 'uTexture', press.read.texture, 0);
    gl.uniform1f(gl.getUniformLocation(clearProg, 'uValue'), Math.pow(0.8, dt * 60));
    this.blit(gl, press.write);
    press.swap();

    const pressProg = this.programs['pressure'];
    gl.useProgram(pressProg);
    gl.uniform2f(gl.getUniformLocation(pressProg, 'uTexelSize'), tx, ty);
    this.bindTex(gl, pressProg, 'uDivergence', div.texture, 1);
    const pLoc = gl.getUniformLocation(pressProg, 'uPressure');
    for (let i = 0; i < 18; i++) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, press.read.texture);
      gl.uniform1i(pLoc, 0);
      this.blit(gl, press.write);
      press.swap();
    }

    // 5. Gradient subtract (projection onto divergence-free field)
    const gradProg = this.programs['gradientSubtract'];
    gl.useProgram(gradProg);
    this.bindTex(gl, gradProg, 'uPressure', press.read.texture, 0);
    this.bindTex(gl, gradProg, 'uVelocity', vel.read.texture, 1);
    gl.uniform2f(gl.getUniformLocation(gradProg, 'uTexelSize'), tx, ty);
    this.blit(gl, vel.write);
    vel.swap();

    // 6. Optional viscosity diffusion passes (eliminates small noisy swirls)
    if (viscosityBlend > 0) {
      const diffProg = this.programs['diffuse'];
      gl.useProgram(diffProg);
      gl.uniform2f(gl.getUniformLocation(diffProg, 'uTexelSize'), tx, ty);
      gl.uniform1f(gl.getUniformLocation(diffProg, 'uBlend'), viscosityBlend);
      for (let i = 0; i < 2; i++) {
        this.bindTex(gl, diffProg, 'uVelocity', vel.read.texture, 0);
        this.blit(gl, vel.write);
        vel.swap();
      }
    }

    // 7. Velocity self-advection
    const advProg = this.programs['advectVel'];
    gl.useProgram(advProg);
    this.bindTex(gl, advProg, 'uVelocity', vel.read.texture, 0);
    gl.uniform2f(gl.getUniformLocation(advProg, 'uTexelSize'), tx, ty);
    gl.uniform1f(gl.getUniformLocation(advProg, 'uDt'), dt);
    gl.uniform1f(gl.getUniformLocation(advProg, 'uDissipation'), dissipation);
    this.blit(gl, vel.write);
    vel.swap();
  }

  private renderDisplay(gl: WebGL2RenderingContext): void {
    if (!this.logoDye || !this.scrDye || !this.logoCrispTex) return;
    const layout = this.getLogoLayout();
    const prog = this.programs['display'];
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.width, this.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(prog);
    this.bindTex(gl, prog, 'uLogoDye', this.logoDye.read.texture, 0);
    this.bindTex(gl, prog, 'uLogoCrisp', this.logoCrispTex, 1);
    this.bindTex(gl, prog, 'uScreenDye', this.scrDye.read.texture, 2);
    gl.uniform2f(gl.getUniformLocation(prog, 'uResolution'), this.width, this.height);
    gl.uniform2f(gl.getUniformLocation(prog, 'uLogoCenter'), layout.cx, layout.cy);
    gl.uniform1f(gl.getUniformLocation(prog, 'uLogoHalfW'), layout.halfW);
    gl.uniform1f(gl.getUniformLocation(prog, 'uProgress'), this.currentProgress);
    gl.uniform1f(gl.getUniformLocation(prog, 'uIdleBlend'), this.reducedMotion ? 1.0 : this.idleBlend);
    gl.uniform1f(gl.getUniformLocation(prog, 'uReduced'), this.reducedMotion ? 1.0 : 0.0);

    gl.bindVertexArray(this.quadVao);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.bindVertexArray(null);
  }

  private bindTex(
    gl: WebGL2RenderingContext,
    prog: WebGLProgram,
    uniformName: string,
    texture: WebGLTexture,
    unit: number
  ): void {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(gl.getUniformLocation(prog, uniformName), unit);
  }

  private blit(gl: WebGL2RenderingContext, target: FBO): void {
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
    gl.viewport(0, 0, target.width, target.height);
    gl.bindVertexArray(this.quadVao);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.bindVertexArray(null);
  }

  private render2DFallback(ctx: CanvasRenderingContext2D, img: HTMLImageElement): void {
    const w = this.width;
    const h = this.height;
    const p = this.currentProgress;
    const layout = this.getLogoLayout();
    ctx.clearRect(0, 0, w, h);

    const cx = w * layout.cx;
    const cy = h * (layout.cy + (0.5 - layout.cy) * Math.min(1, p * 1.3));
    const scale = 1 + Math.pow(p, 1.3) * 1.4;
    const logoW = layout.halfW * 2 * scale;
    const logoH = (logoW * img.naturalHeight) / img.naturalWidth;

    if (p > 0.05 && !this.reducedMotion) {
      const maxR = Math.hypot(w, h) * 0.72;
      const baseR = Math.pow(Math.min(1, (p - 0.05) / 0.8), 1.55) * maxR;
      ctx.save();
      ctx.fillStyle = '#F3F3F3';
      ctx.filter = `blur(${Math.round(Math.min(20, p * 26))}px)`;
      ctx.beginPath();
      for (let i = 0; i <= 96; i++) {
        const theta = (i / 96) * Math.PI * 2;
        const lobe = 1 + 0.18 * Math.sin(theta * 5 + 0.6) + 0.12 * Math.sin(theta * 8 - 1.3);
        const x = cx + Math.cos(theta) * baseR * lobe;
        const y = cy + Math.sin(theta) * baseR * lobe;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.drawImage(img, cx - logoW / 2, cy - logoH / 2, logoW, logoH);
    if (p > 0.82) {
      ctx.fillStyle = '#F3F3F3';
      ctx.globalAlpha = Math.min(1, (p - 0.82) / 0.1);
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
    }
  }

  destroy(): void {
    this.destroyed = true;
    this.canvas.removeEventListener('webglcontextlost', this.onContextLost);
    this.canvas.removeEventListener('webglcontextrestored', this.onContextRestored);
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.gl) {
      for (const prog of Object.values(this.programs)) {
        this.gl.deleteProgram(prog);
      }
    }
  }
}
