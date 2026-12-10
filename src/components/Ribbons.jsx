import React, { useEffect, useRef } from 'react';
import { Renderer, Transform, Vec3, Color, Polyline } from 'ogl';

/**
 * Ribbons Component
 * WebGL-powered interactive ribbon trail using OGL.
 * Features fluid, spring-based motion that follows mouse/touch position.
 */
export const Ribbons = ({
  colors = ['#00D084', '#FF6B00'],
  baseSpring = 0.045,
  baseFriction = 0.87,
  baseThickness = 46,
  offsetFactor = 0.07,
  maxAge = 650,
  pointCount = 52,
  speedMultiplier = 0.52,
  enableFade = true,
  enableShaderEffect = true,
  effectAmplitude = 1.8,
  backgroundColor = [0, 0, 0, 0],
  initialMouse = null
}) => {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let renderer;
    try {
      renderer = new Renderer({ dpr: Math.min(window.devicePixelRatio || 1, 2), alpha: true });
    } catch {
      return undefined;
    }

    const gl = renderer.gl;

    if (Array.isArray(backgroundColor) && backgroundColor.length === 4) {
      gl.clearColor(backgroundColor[0], backgroundColor[1], backgroundColor[2], backgroundColor[3]);
    } else {
      gl.clearColor(0, 0, 0, 0);
    }

    gl.canvas.style.position = 'absolute';
    gl.canvas.style.top = '0';
    gl.canvas.style.left = '0';
    gl.canvas.style.width = '100%';
    gl.canvas.style.height = '100%';
    gl.canvas.style.pointerEvents = 'none';
    container.appendChild(gl.canvas);

    const scene = new Transform();
    const lines = [];

    const vertex = `
      precision highp float;

      attribute vec3 position;
      attribute vec3 next;
      attribute vec3 prev;
      attribute vec2 uv;
      attribute float side;

      uniform vec2 uResolution;
      uniform float uDPR;
      uniform float uThickness;
      uniform float uTime;
      uniform float uEnableShaderEffect;
      uniform float uEffectAmplitude;

      varying vec2 vUV;

      vec4 getPosition() {
          vec4 current = vec4(position, 1.0);
          vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
          vec2 nextScreen = next.xy * aspect;
          vec2 prevScreen = prev.xy * aspect;
          vec2 tangent = normalize(nextScreen - prevScreen);
          vec2 normal = vec2(-tangent.y, tangent.x);
          normal /= aspect;
          normal *= mix(1.0, 0.22, pow(abs(uv.y - 0.5) * 2.0, 2.0));
          float dist = length(nextScreen - prevScreen);
          normal *= smoothstep(0.0, 0.012, dist);
          float pixelWidthRatio = 1.0 / max(uResolution.y / max(uDPR, 1.0), 1.0);
          float pixelWidth = current.w * pixelWidthRatio;
          normal *= pixelWidth * uThickness;
          current.xy -= normal * side;
          if (uEnableShaderEffect > 0.5) {
            current.xy += normal * sin(uTime * 2.2 + current.x * 8.0) * uEffectAmplitude;
          }
          return current;
      }

      void main() {
          vUV = uv;
          gl_Position = getPosition();
      }
    `;

    const fragment = `
      precision highp float;
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uEnableFade;
      varying vec2 vUV;
      void main() {
          float fadeFactor = 1.0;
          if (uEnableFade > 0.5) {
              fadeFactor = 1.0 - smoothstep(0.0, 1.0, vUV.y);
          }
          gl_FragColor = vec4(uColor, uOpacity * fadeFactor);
      }
    `;

    function resize() {
      if (!container) return;
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (width <= 0 || height <= 0) return;
      renderer.setSize(width, height);
      lines.forEach((line) => line.polyline.resize());
    }

    window.addEventListener('resize', resize);

    const startX = initialMouse && typeof initialMouse.x === 'number' ? initialMouse.x : 0;
    const startY = initialMouse && typeof initialMouse.y === 'number' ? initialMouse.y : 0;
    const mouse = new Vec3(startX, startY, 0);

    const center = (colors.length - 1) / 2;
    colors.forEach((color, index) => {
      const spring = baseSpring + (Math.random() - 0.5) * 0.02;
      const friction = baseFriction + (Math.random() - 0.5) * 0.04;
      const thickness = baseThickness + (Math.random() - 0.5) * 3;
      const mouseOffset = new Vec3(
        (index - center) * offsetFactor + (Math.random() - 0.5) * 0.01,
        (Math.random() - 0.5) * 0.08,
        0
      );

      const points = [];
      for (let i = 0; i < pointCount; i += 1) {
        points.push(new Vec3(startX, startY, 0));
      }

      const polyline = new Polyline(gl, {
        points,
        vertex,
        fragment,
        uniforms: {
          uColor: { value: new Color(color) },
          uThickness: { value: thickness },
          uOpacity: { value: 0.92 },
          uTime: { value: 0.0 },
          uEnableShaderEffect: { value: enableShaderEffect ? 1.0 : 0.0 },
          uEffectAmplitude: { value: effectAmplitude },
          uEnableFade: { value: enableFade ? 1.0 : 0.0 }
        }
      });
      polyline.mesh.setParent(scene);

      // Give an initial graceful sweeping impulse so ribbon unfurls smoothly right on hover
      const initDirX = startX >= 0 ? -0.055 : 0.055;
      const initDirY = startY >= 0 ? -0.04 : 0.04;

      lines.push({
        spring,
        friction,
        mouseVelocity: new Vec3(initDirX * (1 + index * 0.2), initDirY * (1 - index * 0.15), 0),
        mouseOffset,
        points,
        polyline
      });
    });

    resize();

    function updateMouse(e) {
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const width = Math.max(container.clientWidth, 1);
      const height = Math.max(container.clientHeight, 1);
      let x = 0;
      let y = 0;
      if (e.changedTouches && e.changedTouches.length) {
        x = e.changedTouches[0].clientX - rect.left;
        y = e.changedTouches[0].clientY - rect.top;
      } else if (typeof e.clientX === 'number') {
        x = e.clientX - rect.left;
        y = e.clientY - rect.top;
      }
      mouse.set((x / width) * 2 - 1, (y / height) * -2 + 1, 0);
      lastMoveTime = performance.now();
    }

    const listenTarget = container.parentElement || container;
    listenTarget.addEventListener('mousemove', updateMouse);
    listenTarget.addEventListener('touchstart', updateMouse, { passive: true });
    listenTarget.addEventListener('touchmove', updateMouse, { passive: true });

    let frameId = null;
    let lastTime = performance.now();
    let lastMoveTime = performance.now();

    function update() {
      frameId = requestAnimationFrame(update);
      const currentTime = performance.now();
      const dt = Math.min(currentTime - lastTime, 50);
      lastTime = currentTime;

      const idleSeconds = (currentTime - lastMoveTime) * 0.001;
      const driftTarget = new Vec3(mouse.x, mouse.y, 0);
      if (idleSeconds > 0.25) {
        // Gentle figure-8 silk drift when pointer pauses inside card
        driftTarget.x += Math.sin(currentTime * 0.0022) * 0.22;
        driftTarget.y += Math.cos(currentTime * 0.0031) * 0.16;
      }

      lines.forEach((line) => {
        const tmp = new Vec3();
        tmp.copy(driftTarget).add(line.mouseOffset).sub(line.points[0]).multiply(line.spring);
        line.mouseVelocity.add(tmp).multiply(line.friction);
        line.points[0].add(line.mouseVelocity);

        for (let i = 1; i < line.points.length; i += 1) {
          if (Number.isFinite(maxAge) && maxAge > 0) {
            const segmentDelay = maxAge / (line.points.length - 1);
            const alpha = Math.min(1, (dt * speedMultiplier) / segmentDelay);
            line.points[i].lerp(line.points[i - 1], alpha);
          } else {
            line.points[i].lerp(line.points[i - 1], 0.9);
          }
        }

        if (line.polyline.mesh.program.uniforms.uTime) {
          line.polyline.mesh.program.uniforms.uTime.value = currentTime * 0.001;
        }
        line.polyline.updateGeometry();
      });

      renderer.render({ scene });
    }

    update();

    return () => {
      window.removeEventListener('resize', resize);
      listenTarget.removeEventListener('mousemove', updateMouse);
      listenTarget.removeEventListener('touchstart', updateMouse);
      listenTarget.removeEventListener('touchmove', updateMouse);
      if (frameId !== null) cancelAnimationFrame(frameId);
      if (gl.canvas && gl.canvas.parentNode === container) {
        container.removeChild(gl.canvas);
      }
      const loseCtx = gl.getExtension('WEBGL_lose_context');
      if (loseCtx) loseCtx.loseContext();
    };
  }, [
    colors,
    baseSpring,
    baseFriction,
    baseThickness,
    offsetFactor,
    maxAge,
    pointCount,
    speedMultiplier,
    enableFade,
    enableShaderEffect,
    effectAmplitude,
    backgroundColor,
    initialMouse
  ]);

  return (
    <div
      ref={containerRef}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
      aria-hidden="true"
    />
  );
};

export default Ribbons;
