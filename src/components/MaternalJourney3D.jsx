import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

const PHOTO_SCENES = [
  {
    id: 0,
    src: '/images/stage-0-home.jpg',
    alt: 'Expectant tribal mother standing near the doorway of her rural home in misty Eastern Ghats hills',
    range: [0.0, 0.14],
    panStart: [-1.5, 0.8, 1.04],
    panEnd: [1.0, -0.4, 1.11]
  },
  {
    id: 1,
    src: '/images/stage-1-registration.jpg',
    alt: 'ASHA health worker holding a digital tablet while registering an expectant mother in the village courtyard',
    range: [0.14, 0.28],
    panStart: [1.4, 0.5, 1.05],
    panEnd: [-1.0, -0.4, 1.12]
  },
  {
    id: 2,
    src: '/images/stage-2-ambulance.jpg',
    alt: 'Real 108 emergency ambulance driving smoothly along a winding Eastern Ghats hill road',
    range: [0.28, 0.43],
    panStart: [-2.0, 0.4, 1.04],
    panEnd: [1.8, -0.4, 1.13]
  },
  {
    id: 3,
    src: '/images/stage-3-bwh.jpg',
    alt: 'Birth Waiting Home cottage with clean drinking water station and nurse welcoming expectant mother',
    range: [0.43, 0.57],
    panStart: [1.6, 0.4, 1.04],
    panEnd: [-1.2, -0.5, 1.12]
  },
  {
    id: 4,
    src: '/images/stage-4-hospital.jpg',
    alt: 'Modern Community Health Center hospital bathed in golden sunrise light with ambulance at entrance',
    range: [0.57, 0.71],
    panStart: [-1.4, 0.5, 1.04],
    panEnd: [1.0, -0.4, 1.12]
  },
  {
    id: 5,
    src: '/images/stage-6-bloodbank.jpg',
    alt: 'Chilled O+ and B+ red blood cell bags in a hospital blood bank storage tray beside a medical refrigerator',
    range: [0.71, 0.85],
    panStart: [-1.4, 0.5, 1.04],
    panEnd: [1.0, -0.4, 1.12]
  },
  {
    id: 6,
    src: '/images/mother-baby-real.jpg',
    alt: 'Inside the sunlit hospital maternity ward where a smiling mother holds her swaddled newborn baby',
    range: [0.85, 1.0],
    panStart: [1.2, 0.4, 1.04],
    panEnd: [-1.1, -0.4, 1.12]
  }
];

/**
 * Subtle Three.js WebGL atmospheric particle layer
 */
const AtmosphericMotes = ({ progressRef, reducedMotion }) => {
  const pointsRef = useRef();
  const matRef = useRef();

  const { positions, seeds, spriteTex } = useMemo(() => {
    const count = 55;
    const pos = new Float32Array(count * 3);
    const s = new Float32Array(count);
    let seed = 31;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    for (let i = 0; i < count; i += 1) {
      pos[i * 3] = (rand() - 0.5) * 16;
      pos[i * 3 + 1] = (rand() - 0.5) * 9;
      pos[i * 3 + 2] = (rand() - 0.5) * 6;
      s[i] = rand() * Math.PI * 2;
    }

    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(255,255,255,0.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);

    return { positions: pos, seeds: s, spriteTex: tex };
  }, []);

  const morningColor = useMemo(() => new THREE.Color('#DBEAFE'), []);
  const goldenColor = useMemo(() => new THREE.Color('#FDE68A'), []);
  const clinicalColor = useMemo(() => new THREE.Color('#FCA5A5'), []);

  useFrame(({ clock }, delta) => {
    if (!pointsRef.current || !matRef.current) return;
    const p = progressRef.current || 0;
    const t = clock.getElapsedTime();

    if (p < 0.8) {
      matRef.current.color.copy(morningColor).lerp(goldenColor, smoothstep(0.5, 0.78, p));
    } else {
      matRef.current.color.copy(goldenColor).lerp(clinicalColor, smoothstep(0.8, 0.94, p));
    }
    matRef.current.opacity = lerp(0.32, 0.52, smoothstep(0.55, 0.95, p));

    if (!reducedMotion) {
      const attr = pointsRef.current.geometry.attributes.position;
      for (let i = 0; i < seeds.length; i += 1) {
        let y = attr.getY(i) + Math.sin(t * 0.7 + seeds[i]) * delta * 0.16;
        if (y > 4.8) y = -4.5;
        if (y < -4.8) y = 4.5;
        attr.setY(i, y);
      }
      attr.needsUpdate = true;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={seeds.length}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        ref={matRef}
        map={spriteTex}
        size={0.18}
        transparent
        opacity={0.4}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};

const MaternalJourney3D = ({
  progressRef,
  activeStage,
  selectedHotspot,
  onSelectHotspot,
  reducedMotion,
  hotspots,
  loadingText
}) => {
  const layerRefs = useRef([]);
  const stageTiltRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const dampedRef = useRef({ p: 0, mx: 0, my: 0 });
  const [loadedCount, setLoadedCount] = useState(0);
  const [webglSupported, setWebglSupported] = useState(true);

  useEffect(() => {
    try {
      const c = document.createElement('canvas');
      if (!c.getContext('webgl') && !c.getContext('experimental-webgl')) {
        setWebglSupported(false);
      }
    } catch {
      setWebglSupported(false);
    }
  }, []);

  // 60fps damped scroll crossfade + 3D perspective + pointer parallax
  useEffect(() => {
    let rafId = null;
    let last = performance.now();

    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      const targetP = progressRef.current || 0;
      const damp = reducedMotion ? 1 : 1 - Math.exp(-7.0 * dt);
      dampedRef.current.p += (targetP - dampedRef.current.p) * damp;
      dampedRef.current.mx += (pointerRef.current.x - dampedRef.current.mx) * damp;
      dampedRef.current.my += (pointerRef.current.y - dampedRef.current.my) * damp;

      const p = dampedRef.current.p;
      const mx = reducedMotion ? 0 : dampedRef.current.mx;
      const my = reducedMotion ? 0 : dampedRef.current.my;

      if (stageTiltRef.current) {
        stageTiltRef.current.style.transform = `perspective(1200px) rotateY(${mx * 2.0}deg) rotateX(${-my * 1.4}deg)`;
      }

      PHOTO_SCENES.forEach((scene, idx) => {
        const el = layerRefs.current[idx];
        if (!el) return;

        const [start, end] = scene.range;
        const fadeWidth = 0.045;

        let opacity = 0;
        if (idx === 0) {
          opacity = 1 - smoothstep(end - fadeWidth, end + fadeWidth, p);
        } else if (idx === PHOTO_SCENES.length - 1) {
          opacity = smoothstep(start - fadeWidth, start + fadeWidth, p);
        } else {
          const fadeIn = smoothstep(start - fadeWidth, start + fadeWidth, p);
          const fadeOut = 1 - smoothstep(end - fadeWidth, end + fadeWidth, p);
          opacity = Math.min(fadeIn, fadeOut);
        }

        const localT = smoothstep(Math.max(0, start - 0.04), Math.min(1, end + 0.04), p);
        const tx = lerp(scene.panStart[0], scene.panEnd[0], localT) - mx * 1.25;
        const ty = lerp(scene.panStart[1], scene.panEnd[1], localT) + my * 0.9;
        const sc = lerp(scene.panStart[2], scene.panEnd[2], localT);

        el.style.opacity = opacity.toFixed(4);
        el.style.visibility = opacity > 0.01 ? 'visible' : 'hidden';
        el.style.transform = `translate3d(${tx.toFixed(2)}%, ${ty.toFixed(2)}%, 0) scale(${sc.toFixed(4)})`;
      });

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [progressRef, reducedMotion]);

  const handlePointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current = {
      x: ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1,
      y: -(((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1)
    };
  };

  const visibleHotspots = hotspots.filter((h) => h.stage === activeStage);

  return (
    <div
      className="journey-3d-wrap"
      onPointerMove={handlePointerMove}
      onClick={() => onSelectHotspot(null)}
    >
      {loadedCount < 1 && (
        <div className="journey-loading-overlay">
          <div className="spinner-border text-primary mb-2" role="status" aria-hidden="true" />
          <span className="small fw-semibold">{loadingText}</span>
        </div>
      )}

      {/* 3D Depth-Parallax Real Photo Stage (All 7 Stages) */}
      <div ref={stageTiltRef} className="real-3d-stage-plane">
        {PHOTO_SCENES.map((scene, idx) => (
          <div
            key={scene.id}
            ref={(el) => {
              layerRefs.current[idx] = el;
            }}
            className="real-scene-layer"
            style={{ opacity: idx === 0 ? 1 : 0 }}
          >
            <img
              src={scene.src}
              alt={scene.alt}
              className="real-scene-img"
              onLoad={() => setLoadedCount((c) => c + 1)}
            />
          </div>
        ))}
      </div>

      {/* Subtle Warm Atmospheric Vignette + Golden Hour Wash */}
      <div
        className={`real-scene-atmosphere stage-${activeStage}`}
        aria-hidden="true"
      />

      {/* Subtle WebGL 3D Atmospheric Particles Overlay */}
      {webglSupported && (
        <div className="real-webgl-particles" aria-hidden="true">
          <Suspense fallback={null}>
            <Canvas
              dpr={[1, 1.5]}
              camera={{ position: [0, 0, 5], fov: 45 }}
              gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }}
            >
              <AtmosphericMotes progressRef={progressRef} reducedMotion={reducedMotion} />
            </Canvas>
          </Suspense>
        </div>
      )}

      {/* Interactive Hotspot Pins Anchored Over Real Subjects */}
      <div className="real-hotspots-layer">
        {visibleHotspots.map((hs) => {
          const isSelected = selectedHotspot?.id === hs.id;
          return (
            <button
              key={hs.id}
              type="button"
              className={`real-hotspot-btn ${isSelected ? 'selected' : ''}`}
              style={{ '--hs-left': hs.screenPos.left, '--hs-top': hs.screenPos.top }}
              onClick={(e) => {
                e.stopPropagation();
                onSelectHotspot(isSelected ? null : hs);
              }}
              aria-label={`${hs.shortLabel}: ${hs.stat}`}
            >
              <span
                className="real-hotspot-pulse"
                style={{ borderColor: hs.color, backgroundColor: `${hs.color}33` }}
              />
              <span className="real-hotspot-core" style={{ backgroundColor: hs.color }} />
              <span className="real-hotspot-label">{hs.shortLabel}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default MaternalJourney3D;
