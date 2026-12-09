// Orqa fon: qora tuynuk (WebGL). Nur tuynuk atrofida egiladi, shuning uchun aylanuvchi disk
// tuynukning ustidan ham, ostidan ham ko'rinadi; orqada yulduzlar. Sahifa pastga aylantirilgan sari
// kamera tuynukka yaqinlashadi. Ustida mayda "don" teksturasi.
import { useEffect, useRef } from "react";

const VERT = `attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;

const FRAG = `
precision highp float;
uniform vec2 R;      // kanvas o'lchami (piksel)
uniform float T;     // vaqt
uniform float D;     // kameradan tuynukkacha masofa (Rs birligida)
uniform float INC;   // kamera disk tekisligidan qancha balandda (radian)
uniform vec2 C;      // tuynuk markazining ekrandagi siljishi
uniform float STEPS;
uniform float DIM;   // yorqinlik: pastga tushgan sari kamayadi

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float stars(vec3 d){
  vec2 uv = vec2(atan(d.z, d.x), asin(clamp(d.y, -1., 1.))) * 70.;
  vec2 id = floor(uv), f = fract(uv) - .5;
  float h = hash(id);
  return step(.982, h) * smoothstep(.16, 0., length(f)) * (h - .982) * 55.;
}

void main(){
  vec2 uv = (gl_FragCoord.xy - .5 * R) / R.y - C;
  vec3 ro = vec3(0., sin(INC), -cos(INC)) * D;
  vec3 fw = normalize(-ro);
  vec3 rt = normalize(cross(vec3(0., 1., 0.), fw));
  vec3 up = cross(fw, rt);
  vec3 v = normalize(fw * 1.5 + rt * uv.x + up * uv.y);
  vec3 p = ro;
  vec3 hc = cross(p, v);
  float h2 = dot(hc, hc);

  vec3 col = vec3(0.);
  float a = 0.;
  bool hole = false;
  for (int i = 0; i < 200; i++) {
    if (float(i) >= STEPS) break;
    float r = length(p);
    float dt = clamp(.07 * r, .02, 1.4);
    vec3 np = p + v * dt;
    v += -1.5 * h2 * p / pow(r, 5.) * dt;
    // disk tekisligini kesib o'tdimi?
    if (p.y * np.y < 0.) {
      vec3 q = mix(p, np, p.y / (p.y - np.y));
      float rq = length(q.xz);
      if (rq > 2.4 && rq < 12.) {
        float ang = atan(q.z, q.x) + T * .9 / pow(rq, 1.5);
        float rings = noise(vec2(rq * 3., ang * 2.)) * .55 + noise(vec2(rq * 11., ang * 7.)) * .45;
        float edge = smoothstep(2.4, 3.1, rq) * smoothstep(12., 6.5, rq);
        vec3 vel = normalize(vec3(-q.z, 0., q.x));
        float beam = 1. + .6 * dot(vel, -normalize(v));
        float b = (.25 + rings) * edge * pow(3.1 / rq, 1.1) * beam;
        col += vec3(1., .97, .92) * b * (1. - a);
        a += clamp(b * 1.3, 0., 1.) * (1. - a);
        if (a > .97) break;
      }
    }
    p = np;
    if (length(p) < 1.) { hole = true; break; }
    if (length(p) > D * 1.5 && dot(p, v) > 0.) break;
  }
  if (!hole) col += vec3(stars(normalize(v))) * (1. - a);

  // matn o'qilishi uchun fon xiraroq: eng yorug'i ham to'liq oq emas
  col = col / (1. + col) * DIM;
  vec3 bg = vec3(.043, .047, .063);
  gl_FragColor = vec4(bg * (1. - a) + col, 1.);
}`;

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
}

// quiet — ichki sahifalarda: u yerda matn disk ustiga tushadi, shuning uchun tuynuk xiraroq
export default function Backdrop({ quiet = false }) {
  const canvas = useRef(null);

  useEffect(() => {
    const cv = canvas.current;
    const gl = cv.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return;
    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const pr = gl.createProgram();
    gl.attachShader(pr, vs);
    gl.attachShader(pr, fs);
    gl.linkProgram(pr);
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = Object.fromEntries(["R", "T", "D", "INC", "C", "STEPS", "DIM"].map((n) => [n, gl.getUniformLocation(pr, n)]));

    const narrow = () => innerWidth < 760;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // telefonda va kuchsiz kompyuterda kamroq piksel va qadam
    let scale = narrow() ? 0.5 : 0.7;
    let steps = narrow() ? 110 : 160;

    const size = () => {
      cv.width = Math.round(innerWidth * scale);
      cv.height = Math.round(innerHeight * scale);
      gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform2f(u.R, cv.width, cv.height);
      // tuynuk kvant modelining orqasida: telefonda pastroqda, kompyuterda o'ngda
      gl.uniform2f(u.C, narrow() ? 0 : 0.36, narrow() ? -0.2 : 0.04);
    };
    size();
    addEventListener("resize", size);

    const progress = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      return max > 0 ? Math.min(1, scrollY / max) : 0;
    };
    let cur = progress();
    let raf = 0, last = 0, t0 = performance.now(), slow = 0, frames = 0;

    const draw = (now) => {
      cur += (progress() - cur) * 0.08;
      gl.uniform1f(u.T, still ? 8 : (now - t0) / 1000);
      gl.uniform1f(u.D, 24 - cur * 13);
      gl.uniform1f(u.INC, 0.1 + cur * 0.12);
      gl.uniform1f(u.STEPS, steps);
      // yaqinlashganda disk katta bo'ladi: matn o'qilishi uchun xiraroq
      gl.uniform1f(u.DIM, (quiet ? 0.46 : 0.78) - cur * (quiet ? 0.16 : 0.36));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 32) return; // ~30 kadr/s yetarli: harakat sekin
      const gap = now - last;
      last = now;
      draw(now);
      // birinchi kadrlar sekin bo'lsa, sifatni pasaytiramiz
      if (++frames < 90 && frames > 10 && gap > 50 && ++slow > 12 && scale > 0.4) {
        scale = 0.4; steps = 100; slow = 0; size();
      }
    };

    let onScroll = null;
    if (still) {
      // harakat kamaytirilgan: faqat aylantirilganda qayta chiziladi
      onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame((n) => { cur = progress(); draw(n); }); };
      addEventListener("scroll", onScroll, { passive: true });
      raf = requestAnimationFrame(draw);
    } else {
      raf = requestAnimationFrame(loop);
    }
    cv.classList.add("on");

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", size);
      if (onScroll) removeEventListener("scroll", onScroll);
    };
  }, [quiet]);

  return (
    <div className="backdrop" aria-hidden="true">
      <canvas className="bd-hole" ref={canvas} />
      <div className="bd-grain" />
    </div>
  );
}
