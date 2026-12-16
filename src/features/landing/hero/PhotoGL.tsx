"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import gsap from "gsap";

/**
 * THE HERO PHOTO, LIVE (hero lab, Dec 16 2026). The same faded kindergarten photo as before
 * (brightness .4, saturate .8, 80% over glacier), drawn by one small WebGL shader so the
 * picture itself can react: shock waves that bend it and bring its colour back for a moment,
 * and a hyperspace streak. No library: one quad, one shader.
 *
 * The plain <img> is drawn first and stays if WebGL is missing; the canvas fades in over it
 * once the picture is on the GPU. It only draws while the hero is on screen.
 */
export type PhotoApi = {
  /** a shock wave from (x, y) in px inside the hero */
  wave: (x: number, y: number, strength?: number) => void;
  /** hyperspace streak 0..1 towards (cx, cy) */
  warp: (amount: number, cx?: number, cy?: number) => void;
  zoom: (z: number) => void;
  shift: (x: number, y: number) => void;
  /** the photo's pixel size on screen, for lining DOM bits up with it */
  size: () => { w: number; h: number };
};

const SRC = "/landing/hero-bg.jpg";
const MAX_WAVES = 6;
/** how fast a wave front travels, px per second (the DOM letters use the same number) */
export const WAVE_SPEED = 1300;

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main(){ vUv = aPos*0.5+0.5; gl_Position = vec4(aPos,0.0,1.0); }`;

const FRAG = `
precision highp float;
uniform sampler2D uTex;
uniform vec2 uRes;
uniform vec2 uImg;
uniform vec4 uWaves[${MAX_WAVES}];
uniform float uWarp;
uniform vec2 uWarpC;
uniform float uZoom;
uniform vec2 uShift;
varying vec2 vUv;

const vec3 GLACIER = vec3(0.584, 0.792, 0.784);
const float SPEED = ${WAVE_SPEED.toFixed(1)};

vec2 toUv(vec2 p){
  float rs = uRes.x/uRes.y; float ri = uImg.x/uImg.y;
  vec2 sc = rs > ri ? vec2(1.0, ri/rs) : vec2(rs/ri, 1.0);
  vec2 uv = (p + uShift)/uRes;
  uv = (uv-0.5)*sc/uZoom + 0.5;
  return vec2(uv.x, uv.y);
}
vec3 tex(vec2 p){ return texture2D(uTex, clamp(toUv(p), 0.001, 0.999)).rgb; }

// CSS "brightness(.4) saturate(.8)" at 80% over glacier; lift 1 = the photo's own colours
vec3 grade(vec3 c, float lift){
  vec3 g = c*mix(0.4, 1.02, lift);
  float l = dot(g, vec3(0.2126,0.7152,0.0722));
  g = mix(vec3(l), g, mix(0.8, 1.12, lift));
  return mix(GLACIER, g, mix(0.8, 1.0, lift));
}

void main(){
  vec2 p = vec2(vUv.x, 1.0-vUv.y)*uRes;
  vec2 off = vec2(0.0);
  float lift = 0.0;
  float ca = 0.0;
  float glint = 0.0;
  vec2 caDir = vec2(1.0, 0.0);

  for (int i = 0; i < ${MAX_WAVES}; i++) {
    vec4 w = uWaves[i];
    if (w.w <= 0.0) continue;
    float r = w.z*SPEED;
    vec2 d = p - w.xy;
    float dist = length(d) + 0.0001;
    vec2 n = d/dist;
    float band = dist - r;
    float width = 70.0 + w.z*90.0;
    float ring = exp(-(band*band)/(2.0*width*width));
    float fade = w.w*exp(-w.z*1.5);
    // a lens-shaped bulge riding the wave front: the picture bends across the ring
    off += n*(band/width)*ring*fade*56.0;
    // a thin bright line on the front itself
    glint += exp(-(band*band)/(2.0*7.0*7.0))*fade;
    lift += ring*fade*0.85 + fade*0.28*(1.0 - smoothstep(r - 40.0, r, dist));
    ca += ring*fade;
    caDir = mix(caDir, n, ring*fade);
  }

  vec2 q = p + off;
  vec3 col = vec3(0.0);
  float caPx = min(ca, 1.6)*7.0;
  if (uWarp > 0.001) {
    vec2 rd = q - uWarpC;
    vec2 rn = normalize(rd + 0.0001);
    float sum = 0.0;
    for (int i = 0; i < 14; i++) {
      float t = float(i)/13.0;
      vec2 s = q - rd*uWarp*0.42*t;
      float k = uWarp*18.0*t;
      vec3 c;
      c.r = tex(s + rn*k).r;
      c.g = tex(s).g;
      c.b = tex(s - rn*k).b;
      float wgt = 1.0 - t*0.6;
      col += c*wgt; sum += wgt;
    }
    col /= sum;
    lift = max(lift, uWarp*0.7);
  } else if (caPx > 0.05) {
    col.r = tex(q + caDir*caPx).r;
    col.g = tex(q).g;
    col.b = tex(q - caDir*caPx).b;
  } else {
    col = tex(q);
  }
  col = grade(col, clamp(lift, 0.0, 1.0));
  col = mix(col, vec3(1.0, 0.97, 0.9), clamp(glint, 0.0, 1.0)*0.45);
  gl_FragColor = vec4(col, 1.0);
}`;

type Wave = { x: number; y: number; t0: number; s: number };

export const PhotoGL = forwardRef<PhotoApi, { className?: string }>(function PhotoGL(
  { className = "" },
  ref
) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);
  const state = useRef({
    waves: [] as Wave[],
    warp: 0,
    warpC: [0, 0] as [number, number],
    zoom: 1,
    shift: [0, 0] as [number, number],
    w: 1,
    h: 1,
  });

  useImperativeHandle(ref, () => ({
    wave(x, y, s = 1) {
      const st = state.current;
      st.waves.push({ x, y, t0: performance.now() / 1000, s });
      if (st.waves.length > MAX_WAVES) st.waves.shift();
    },
    warp(a, cx, cy) {
      const st = state.current;
      st.warp = a;
      st.warpC = [cx ?? st.w / 2, cy ?? st.h / 2];
    },
    zoom(z) {
      state.current.zoom = z;
    },
    shift(x, y) {
      state.current.shift = [x, y];
    },
    size: () => ({ w: state.current.w, h: state.current.h }),
  }));

  useEffect(() => {
    const cv = canvas.current;
    const el = box.current;
    if (!cv || !el) return;
    const gl = cv.getContext("webgl", { antialias: false, premultipliedAlpha: false });
    // no WebGL, or a context the browser already dropped: the plain photo stays
    if (!gl || gl.isContextLost()) return;
    const onLost = () => setLive(false);
    cv.addEventListener("webglcontextlost", onLost);

    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
        throw new Error(gl.getShaderInfoLog(s) ?? "");
      return s;
    };
    let prog: WebGLProgram;
    try {
      prog = gl.createProgram()!;
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    } catch (e) {
      console.warn("hero photo shader", e);
      return;
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const U = {
      res: u("uRes"),
      img: u("uImg"),
      waves: u("uWaves"),
      warp: u("uWarp"),
      warpC: u("uWarpC"),
      zoom: u("uZoom"),
      shift: u("uShift"),
    };

    const tex = gl.createTexture();
    let imgW = 2000;
    let imgH = 1333;
    let ready = false;
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      imgW = img.naturalWidth;
      imgH = img.naturalHeight;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      ready = true;
      draw();
      setLive(true);
    };
    img.src = SRC;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const resize = () => {
      const r = el.getBoundingClientRect();
      state.current.w = r.width;
      state.current.h = r.height;
      cv.width = Math.max(1, Math.round(r.width * dpr));
      cv.height = Math.max(1, Math.round(r.height * dpr));
      gl.viewport(0, 0, cv.width, cv.height);
    };
    resize();
    const ro = new ResizeObserver(() => {
      resize();
      draw();
    });
    ro.observe(el);

    const flat = new Float32Array(MAX_WAVES * 4);
    const ctx: WebGLRenderingContext = gl;
    function draw() {
      if (!ready) return;
      const gl = ctx;
      const st = state.current;
      const now = performance.now() / 1000;
      st.waves = st.waves.filter((w) => now - w.t0 < 2.6);
      flat.fill(0);
      st.waves.forEach((w, i) => {
        flat.set([w.x * dpr, w.y * dpr, now - w.t0, w.s], i * 4);
      });
      // the shader works in device px: scale the px numbers it reads
      gl.uniform2f(U.res, cv!.width, cv!.height);
      gl.uniform2f(U.img, imgW, imgH);
      gl.uniform4fv(U.waves, flat);
      gl.uniform1f(U.warp, st.warp);
      gl.uniform2f(U.warpC, st.warpC[0] * dpr, st.warpC[1] * dpr);
      gl.uniform1f(U.zoom, st.zoom);
      gl.uniform2f(U.shift, st.shift[0] * dpr, st.shift[1] * dpr);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    let onScreen = true;
    const io = new IntersectionObserver(([e]) => (onScreen = e.isIntersecting));
    io.observe(el);
    const tick = () => {
      if (onScreen) draw();
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      ro.disconnect();
      io.disconnect();
      cv.removeEventListener("webglcontextlost", onLost);
      // not loseContext(): React mounts twice in development and would get a dead context back
    };
  }, []);

  return (
    <div
      ref={box}
      aria-hidden
      className={`pointer-events-none absolute inset-0 -z-10 ${className}`}
    >
      {/* the plain photo, exactly as before; the live canvas fades in over it */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={SRC}
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-[0.8] brightness-[.4] saturate-[.8]"
      />
      <canvas
        ref={canvas}
        className="absolute inset-0 h-full w-full transition-opacity duration-500"
        style={{ opacity: live ? 1 : 0 }}
      />
    </div>
  );
});
