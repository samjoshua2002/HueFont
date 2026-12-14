"use client";

import { useEffect, useRef } from "react";

const VERTEX = `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`;

// Light beams entering from both upper sides. White on black, with a little film grain.
const FRAGMENT = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uIntensity;

float ray(vec2 src, vec2 dir, vec2 coord, float a, float b, float speed) {
  vec2 toCoord = coord - src;
  float cosAngle = dot(normalize(toCoord), dir);
  float beams = (0.45 + 0.15 * sin(cosAngle * a + uTime * speed)) + (0.3 + 0.2 * cos(-cosAngle * b + uTime * speed));
  float falloff = clamp((uRes.x - length(toCoord)) / uRes.x, 0.35, 1.0);
  return clamp(beams, 0.0, 1.0) * falloff;
}

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main() {
  vec2 coord = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 tilt = (uMouse - 0.5) * vec2(0.25, 0.18);

  vec2 srcL = vec2(-0.08 * uRes.x, -0.25 * uRes.y);
  vec2 dirL = normalize(vec2(1.0, 0.62) + tilt);
  vec2 srcR = vec2(1.08 * uRes.x, -0.3 * uRes.y);
  vec2 dirR = normalize(vec2(-1.0, 0.7) + tilt);

  float l = ray(srcL, dirL, coord, 36.2214, 21.11349, 0.55);
  float r = ray(srcR, dirR, coord, 22.3991, 18.0234, 0.42);

  // Keep only the brightest parts of each fan so they read as separate beams.
  float beamsL = pow(smoothstep(0.2, 0.95, l), 1.7);
  float beamsR = pow(smoothstep(0.25, 0.95, r), 1.9);
  float v = beamsL * 0.75 + beamsR * 0.45;

  float y = coord.y / uRes.y;
  // (smoothstep with reversed edges is undefined in GLSL, so invert explicitly.)
  v *= (1.0 - smoothstep(0.0, 1.0, y)) * 0.9;

  v += (hash(coord + uTime) - 0.5) * 0.035;
  gl_FragColor = vec4(vec3(v * uIntensity), 1.0);
}
`;

/** WebGL light rays for dark sections. Pauses off-screen; draws one still frame when motion is reduced. */
export function SideRays({ className = "", intensity = 1 }: { className?: string; intensity?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const program = gl.createProgram()!;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const pos = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, "uRes");
    const uTime = gl.getUniformLocation(program, "uTime");
    const uMouse = gl.getUniformLocation(program, "uMouse");
    const uIntensity = gl.getUniformLocation(program, "uIntensity");

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    let visible = true;
    let raf = 0;
    const start = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uRes, w, h);
    };

    const draw = (t: number) => {
      mouse.x += (mouse.tx - mouse.x) * 0.04;
      mouse.y += (mouse.ty - mouse.y) * 0.04;
      gl.uniform1f(uTime, reduced ? 4 : (t - start) / 1000);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.uniform1f(uIntensity, intensity);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const loop = (t: number) => {
      if (visible) draw(t);
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.tx = (e.clientX - r.left) / r.width;
      mouse.ty = (e.clientY - r.top) / r.height;
    };

    const ro = new ResizeObserver(() => {
      resize();
      if (reduced) draw(0);
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    io.observe(canvas);
    resize();

    if (reduced) draw(0);
    else {
      window.addEventListener("pointermove", onMove, { passive: true });
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      ro.disconnect();
      io.disconnect();
      // Free GPU objects but keep the context alive: React may mount this canvas again (Strict Mode, Fast Refresh).
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, [intensity]);

  return <canvas ref={canvasRef} aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
}
