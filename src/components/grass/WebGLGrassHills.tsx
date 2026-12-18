/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useRef, useState } from "react";

const VERTEX_SHADER = `
  attribute vec2 a_position;
  attribute vec2 a_texCoord;
  varying vec2 v_texCoord;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
    v_texCoord = a_texCoord;
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  uniform sampler2D u_texA;
  uniform sampler2D u_texB;
  uniform float u_mix;
  varying vec2 v_texCoord;

  vec4 chromaKey(vec4 col) {
    float maxRG = max(col.r, col.g);
    float d = col.b - maxRG;
    float alpha = 1.0 - smoothstep(0.05, 0.26, d);
    float cleanB = min(col.b, maxRG + 0.02);
    return vec4(col.r * alpha, col.g * alpha, cleanB * alpha, alpha);
  }

  void main() {
    vec4 a = chromaKey(texture2D(u_texA, v_texCoord));
    vec4 b = chromaKey(texture2D(u_texB, v_texCoord));
    gl_FragColor = mix(a, b, u_mix);
  }
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function WebGLGrassHills() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [fallbackActive, setFallbackActive] = useState(true);
  const [parallaxX, setParallaxX] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
    });
    if (!gl) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    gl.useProgram(program);

    const posBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    const posLoc = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const texBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, texBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([0, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 0]),
      gl.STATIC_DRAW
    );
    const texLoc = gl.getAttribLocation(program, "a_texCoord");
    gl.enableVertexAttribArray(texLoc);
    gl.vertexAttribPointer(texLoc, 2, gl.FLOAT, false, 0, 0);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const texALoc = gl.getUniformLocation(program, "u_texA");
    const texBLoc = gl.getUniformLocation(program, "u_texB");
    const mixLoc = gl.getUniformLocation(program, "u_mix");

    let cancelled = false;
    const textures: WebGLTexture[] = [];
    let pointerRatio = 0.5;
    let currentFrame = 20;
    let rafId = 0;

    const onPointerMove = (e: PointerEvent) => {
      pointerRatio = Math.max(0, Math.min(1, e.clientX / window.innerWidth));
      setParallaxX((pointerRatio - 0.5) * -14);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const video = document.createElement("video");
    video.src = "/grass/wind-hills.mp4";
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.crossOrigin = "anonymous";

    const offscreen = document.createElement("canvas");
    offscreen.width = 960;
    offscreen.height = 411;
    const offCtx = offscreen.getContext("2d");

    const createTexFromFrame = () => {
      if (!offCtx) return null;
      offCtx.drawImage(video, 0, 0, offscreen.width, offscreen.height);
      const tex = gl.createTexture();
      if (!tex) return null;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, offscreen);
      return tex;
    };

    const startRenderLoop = () => {
      if (cancelled || textures.length < 2) return;
      setFallbackActive(false);

      const render = (now: number) => {
        if (cancelled) return;
        const maxIdx = textures.length - 1;
        const idleSway = Math.sin(now * 0.0011) * (maxIdx * 0.09);
        const target = Math.max(
          0,
          Math.min(maxIdx, pointerRatio * maxIdx + idleSway)
        );
        currentFrame += (target - currentFrame) * 0.09;

        const idxA = Math.floor(currentFrame);
        const idxB = Math.min(maxIdx, idxA + 1);
        const mixVal = currentFrame - idxA;

        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, textures[idxA]);
        gl.uniform1i(texALoc, 0);

        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, textures[idxB]);
        gl.uniform1i(texBLoc, 1);

        gl.uniform1f(mixLoc, mixVal);
        gl.drawArrays(gl.TRIANGLES, 0, 6);

        rafId = window.requestAnimationFrame(render);
      };

      rafId = window.requestAnimationFrame(render);
    };

    const extractFrames = async () => {
      const duration = video.duration && Number.isFinite(video.duration) ? video.duration : 3.2;
      const totalFrames = 36;
      for (let i = 0; i < totalFrames; i++) {
        if (cancelled) return;
        const seekTime = (i / (totalFrames - 1)) * Math.max(0.1, duration - 0.05);
        await new Promise<void>((resolve) => {
          const onSeeked = () => {
            video.removeEventListener("seeked", onSeeked);
            resolve();
          };
          video.addEventListener("seeked", onSeeked);
          video.currentTime = seekTime;
          setTimeout(resolve, 180);
        });
        const tex = createTexFromFrame();
        if (tex) textures.push(tex);
      }
      startRenderLoop();
    };

    video.addEventListener("loadeddata", () => {
      void extractFrames();
    });
    video.load();

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      textures.forEach((t) => gl.deleteTexture(t));
    };
  }, []);

  return (
    <div
      className="pointer-events-none relative w-full overflow-hidden"
      style={{ aspectRatio: "21 / 9" }}
      aria-hidden="true"
    >
      {/* Fallback still image shown until WebGL frames are ready or on reduced-motion */}
      <img
        src="/grass/hills-still.png"
        alt=""
        className={`absolute inset-0 h-full w-full object-cover object-bottom transition-opacity duration-500 ${
          fallbackActive ? "opacity-100" : "opacity-0"
        }`}
        style={{
          transform: `translate3d(${parallaxX}px, 0, 0) scale(1.03)`,
        }}
      />
      <canvas
        ref={canvasRef}
        width={1440}
        height={617}
        className={`absolute inset-0 h-full w-full object-cover object-bottom transition-opacity duration-500 ${
          fallbackActive ? "opacity-0" : "opacity-100"
        }`}
        style={{
          transform: `translate3d(${parallaxX}px, 0, 0) scale(1.03)`,
        }}
      />
    </div>
  );
}
