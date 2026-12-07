import type { EFFECT } from '../schema'

// The studio's own background effects: original code, painted with the
// product's ground (bg) and one ink (its accent or its text colour). They are
// references the person points at ("like this") and starting points the agent
// adapts to the brand, never a fixed menu.

export type EffectId = (typeof EFFECT)[number]
export type EffectKind = 'art' | 'gradient' | 'texture'

const HEAD = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 r; uniform float t; uniform vec2 o; uniform float c;
uniform vec3 bg; uniform vec3 ink;
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
// smoothstep with either edge order (GLSL ES leaves edge0 >= edge1 undefined)
float ss(float e0, float e1, float x){ return e0 < e1 ? smoothstep(e0, e1, x) : 1. - smoothstep(e1, e0, x); }
float n2(vec2 p){
  vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
  return mix(mix(h(i), h(i + vec2(1., 0.)), u.x), mix(h(i + vec2(0., 1.)), h(i + vec2(1., 1.)), u.x), u.y);
}
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++) { v += a * n2(p); p *= 2.02; a *= .5; } return v; }
vec2 UV(){ return gl_FragCoord.xy / r; }
vec2 P(){ vec2 p = (gl_FragCoord.xy - o * r) / r.y; p.x *= .82; return p; }
// The copy's quiet zone: art fades out toward the top (c = 1) or leaves a core round the source (c = 0)
float calmTop(){ return mix(1., ss(.92, .52, UV().y), c); }
float falloff(float d, float rate){ float core = mix(.3, .16, c); return exp(-d * rate) * ss(.06 + core, .3 + core, d); }
// Grain instead of glow: a stipple for the art, a fine dither for smooth fields
vec3 stipple(float k){ float n = h(floor(gl_FragCoord.xy) + mod(floor(t * 12.), 97.)); return mix(bg, ink, clamp(k * .35 + step(n, k) * .65, 0., 1.)); }
vec3 soft(float k){ float n = (h(gl_FragCoord.xy + fract(t)) - .5) * .03; return mix(bg, ink, clamp(k + n, 0., 1.)); }
`

const main = (body: string) => `${HEAD}\nvoid main(){\n${body}\n}`

export const EFFECTS: Record<EffectId, { label: string; kind: EffectKind; frag: string }> = {
  rings: {
    label: 'Rings',
    kind: 'art',
    frag: main(`
  float d = length(P());
  float ring = pow(.5 + .5 * cos(d * 26. - t * .55), 6.);
  gl_FragColor = vec4(stipple(clamp(ring * falloff(d, 1.3) * calmTop() * 1.6, 0., 1.)), 1.);`),
  },
  dots: {
    label: 'Dot field',
    kind: 'art',
    frag: main(`
  float cell = 14.;
  vec2 id = floor(gl_FragCoord.xy / cell);
  vec2 centre = id * cell + cell * .5;
  vec2 p = (centre - o * r) / r.y; p.x *= .82;
  float d = length(p);
  float wave = .5 + .5 * cos(d * 20. - t * .6);
  float k = clamp(wave * falloff(d, 1.1) * mix(1., ss(.92, .52, centre.y / r.y), c) * 1.4, 0., 1.);
  float dotR = (.08 + .34 * k) * cell;
  float inDot = 1. - ss(dotR - .75, dotR + .75, length(gl_FragCoord.xy - centre));
  gl_FragColor = vec4(mix(bg, ink, inDot * (.25 + .75 * k)), 1.);`),
  },
  bands: {
    label: 'Bands',
    kind: 'art',
    frag: main(`
  vec2 p = P();
  float band = pow(.5 + .5 * sin((p.x + p.y) * 9. - t * .35), 8.);
  gl_FragColor = vec4(stipple(clamp(band * falloff(length(p), .9) * calmTop() * 1.5, 0., 1.)), 1.);`),
  },
  aurora: {
    label: 'Aurora',
    kind: 'art',
    frag: main(`
  vec2 uv = UV();
  float w = fbm(vec2(uv.x * 2. + t * .05, t * .03));
  float y = uv.y - (.3 + w * .28);
  float curtain = ss(-.02, .12, y) * ss(.34, .06, y);
  curtain *= .55 + .45 * fbm(vec2(uv.x * 9. + t * .12, uv.y * 1.5));
  gl_FragColor = vec4(soft(curtain * .75 * calmTop()), 1.);`),
  },
  silk: {
    label: 'Silk',
    kind: 'art',
    frag: main(`
  vec2 uv = UV();
  vec2 p = uv * vec2(r.x / r.y, 1.) * 2.2;
  float v = .5 + .5 * sin(p.x * 2.6 + p.y * 1.4 + fbm(p * .9 + t * .04) * 5. + t * .25);
  float sheen = pow(v, 5.) * .7 + pow(v, 40.) * .3;
  gl_FragColor = vec4(soft(sheen * (1. - uv.y * .55) * calmTop()), 1.);`),
  },
  flow: {
    label: 'Flow lines',
    kind: 'art',
    frag: main(`
  vec2 uv = UV();
  float f = fbm(uv * vec2(r.x / r.y, 1.) * 2.4 + vec2(t * .03, 0.));
  float line = abs(fract(f * 12. - t * .08) - .5);
  float k = (1. - ss(.0, .06, line)) * .8;
  gl_FragColor = vec4(soft(k * ss(1.15, .25, length(P())) * calmTop()), 1.);`),
  },
  beams: {
    label: 'Beams',
    kind: 'art',
    frag: main(`
  vec2 p = P();
  float a = atan(p.y, p.x);
  float ray = pow(.5 + .5 * sin(a * 14. + fbm(vec2(a * 3., t * .1)) * 3.), 6.);
  gl_FragColor = vec4(stipple(clamp(ray * falloff(length(p), 1.2) * calmTop() * 1.4, 0., 1.)), 1.);`),
  },
  liquid: {
    label: 'Liquid',
    kind: 'art',
    frag: main(`
  vec2 q = UV() * vec2(r.x / r.y, 1.) * 2.5;
  vec2 w = vec2(fbm(q + t * .05), fbm(q + 3.1 - t * .04));
  float v = fbm(q + w * 2.2);
  gl_FragColor = vec4(soft(ss(.45, .85, v) * .85 * calmTop()), 1.);`),
  },
  light: {
    label: 'Light from above',
    kind: 'gradient',
    frag: main(`
  vec2 uv = UV();
  float d = length((uv - vec2(o.x, 1.12)) * vec2(1., 1.5));
  gl_FragColor = vec4(soft(ss(.95, .0, d) * .42), 1.);`),
  },
  horizon: {
    label: 'Horizon',
    kind: 'gradient',
    frag: main(`
  vec2 uv = UV();
  float d = length((uv - vec2(.5, -.42)) * vec2(.85, 1.6));
  float glow = ss(1., .3, d);
  float rim = exp(-abs(d - .62) * 28.) * .35;
  gl_FragColor = vec4(soft(glow * .7 + rim), 1.);`),
  },
  mesh: {
    label: 'Gradient mesh',
    kind: 'gradient',
    frag: main(`
  vec2 uv = UV() * vec2(r.x / r.y, 1.);
  float a = r.x / r.y;
  float b1 = exp(-length(uv - vec2(a * (.2 + .08 * sin(t * .21)), .75)) * 2.4);
  float b2 = exp(-length(uv - vec2(a * (.85 + .06 * cos(t * .17)), .3)) * 2.2);
  float b3 = exp(-length(uv - vec2(a * (.55 + .1 * sin(t * .13 + 2.)), .05)) * 2.8);
  gl_FragColor = vec4(soft((b1 * .7 + b2 * .55 + b3 * .5) * calmTop()), 1.);`),
  },
  grain: {
    label: 'Grain',
    kind: 'texture',
    frag: main(`
  float n = h(floor(gl_FragCoord.xy) + mod(floor(t * 8.), 97.));
  float vignette = ss(1.3, .2, length(UV() - .5));
  gl_FragColor = vec4(mix(bg, ink, n * .14 * vignette), 1.);`),
  },
  grid: {
    label: 'Fine grid',
    kind: 'texture',
    frag: main(`
  vec2 g = abs(fract(gl_FragCoord.xy / 28.) - .5);
  float line = ss(.46, .5, max(g.x, g.y));
  float fade = ss(1.2, .1, length(P()));
  gl_FragColor = vec4(mix(bg, ink, line * .22 * fade), 1.);`),
  },
  halftone: {
    label: 'Halftone',
    kind: 'texture',
    frag: main(`
  float cell = 9.;
  vec2 centre = (floor(gl_FragCoord.xy / cell) + .5) * cell;
  float v = fbm(centre / r.y * 3. + t * .03);
  float radius = ss(.35, .8, v) * .5 * cell * ss(.95, .3, centre.y / r.y);
  float inDot = 1. - ss(radius - .7, radius + .7, length(gl_FragCoord.xy - centre));
  gl_FragColor = vec4(mix(bg, ink, inDot * .7), 1.);`),
  },
}

export const EFFECTS_BY_KIND = (kind: EffectKind) =>
  (Object.keys(EFFECTS) as EffectId[]).filter((id) => EFFECTS[id].kind === kind)
