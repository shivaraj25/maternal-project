import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const FloatingHealthcareMeshes = ({ pointerRef, reducedMotion, darkMode }) => {
  const clusterRef = useRef();
  const pointsRef = useRef();

  const { positions, spriteTex } = useMemo(() => {
    const count = 36;
    const pos = new Float32Array(count * 3);
    let seed = 73;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    for (let i = 0; i < count; i += 1) {
      pos[i * 3] = (rand() - 0.5) * 14;
      pos[i * 3 + 1] = (rand() - 0.5) * 5;
      pos[i * 3 + 2] = (rand() - 0.5) * 4;
    }

    const c = document.createElement('canvas');
    c.width = 48;
    c.height = 48;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(24, 24, 0, 24, 24, 24);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.4, 'rgba(255,255,255,0.45)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 48, 48);
    const tex = new THREE.CanvasTexture(c);

    return { positions: pos, spriteTex: tex };
  }, []);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    if (clusterRef.current) {
      const mx = reducedMotion ? 0 : pointerRef.current.x;
      const my = reducedMotion ? 0 : pointerRef.current.y;

      clusterRef.current.rotation.y = THREE.MathUtils.damp(
        clusterRef.current.rotation.y,
        mx * 0.25 + (reducedMotion ? 0 : Math.sin(t * 0.35) * 0.12),
        4,
        dt
      );
      clusterRef.current.rotation.x = THREE.MathUtils.damp(
        clusterRef.current.rotation.x,
        -my * 0.16,
        4,
        dt
      );
    }

    if (pointsRef.current && !reducedMotion) {
      pointsRef.current.rotation.y = t * 0.04;
    }
  });

  const wireColor = darkMode ? '#5EEAD4' : '#BAE6FD';
  const solidColor = darkMode ? '#0EA5E9' : '#FFFFFF';

  return (
    <>
      <ambientLight intensity={0.75} />
      <directionalLight position={[4, 4, 5]} intensity={1.2} color="#FFFFFF" />
      <group ref={clusterRef}>
        {/* Floating wireframe healthcare icosahedron */}
        <mesh position={[3.6, 0.25, -0.4]} rotation={[0.4, 0.6, 0.2]}>
          <icosahedronGeometry args={[1.05, 0]} />
          <meshStandardMaterial
            color={wireColor}
            wireframe
            transparent
            opacity={0.45}
          />
        </mesh>

        {/* Translucent 3D medical cross */}
        <group position={[1.8, -0.35, 0.4]} rotation={[0.25, -0.4, 0.12]}>
          <mesh>
            <boxGeometry args={[0.24, 0.72, 0.22]} />
            <meshPhysicalMaterial
              color={solidColor}
              transparent
              opacity={0.32}
              roughness={0.2}
              clearcoat={1}
            />
          </mesh>
          <mesh>
            <boxGeometry args={[0.72, 0.24, 0.22]} />
            <meshPhysicalMaterial
              color={solidColor}
              transparent
              opacity={0.32}
              roughness={0.2}
              clearcoat={1}
            />
          </mesh>
        </group>

        {/* Secondary geometric orb */}
        <mesh position={[-3.4, -0.45, -0.8]} rotation={[0.5, 0.3, 0]}>
          <octahedronGeometry args={[0.68, 0]} />
          <meshStandardMaterial
            color={wireColor}
            wireframe
            transparent
            opacity={0.32}
          />
        </mesh>
      </group>

      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={36}
            array={positions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          map={spriteTex}
          color={darkMode ? '#7DD3FC' : '#FFFFFF'}
          size={0.18}
          transparent
          opacity={0.55}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </>
  );
};

const DashboardHero3D = ({ pointerRef, reducedMotion, darkMode }) => {
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    try {
      const c = document.createElement('canvas');
      if (!c.getContext('webgl') && !c.getContext('experimental-webgl')) {
        setWebglReady(false);
      }
    } catch {
      setWebglReady(false);
    }
  }, []);

  if (!webglReady) return null;

  return (
    <div className="dashboard-hero-3d-canvas" aria-hidden="true">
      <Suspense fallback={null}>
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0, 5.2], fov: 42 }}
          gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
        >
          <FloatingHealthcareMeshes
            pointerRef={pointerRef}
            reducedMotion={reducedMotion}
            darkMode={darkMode}
          />
        </Canvas>
      </Suspense>
    </div>
  );
};

export default DashboardHero3D;
