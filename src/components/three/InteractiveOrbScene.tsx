'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useDeviceCapabilities } from '@/hooks/useDeviceTier';

function OrbitArtifact({ accentColor = '#8b5cf6' }: { accentColor?: string }) {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.25;
      groupRef.current.rotation.x = Math.sin(t * 0.4) * 0.12;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z -= delta * 0.4;
    }
  });

  return (
    <group ref={groupRef}>
      <Float speed={1.8} rotationIntensity={0.3} floatIntensity={0.5}>
        <mesh>
          <torusKnotGeometry args={[0.92, 0.24, 128, 24]} />
          <meshPhysicalMaterial
            color="#1e1b4b"
            emissive={accentColor}
            emissiveIntensity={0.45}
            metalness={0.78}
            roughness={0.14}
            clearcoat={1}
          />
        </mesh>
      </Float>
      <mesh ref={ringRef} rotation={[Math.PI / 2.2, 0.2, 0]}>
        <torusGeometry args={[1.95, 0.02, 16, 100]} />
        <meshStandardMaterial color="#e2e8f0" emissive="#38bdf8" emissiveIntensity={0.9} metalness={0.9} roughness={0.2} />
      </mesh>
    </group>
  );
}

export function InteractiveOrbScene({
  accentColor = '#8b5cf6',
  className = 'h-[360px] w-full',
}: {
  accentColor?: string;
  className?: string;
}) {
  const caps = useDeviceCapabilities();
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver((e) => setInView(e[0]?.isIntersecting ?? true), {
      threshold: 0.05,
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  if (!caps.mounted || !caps.webglSupported || caps.reducedMotion) {
    return (
      <div
        ref={containerRef}
        className={`${className} flex items-center justify-center rounded-2xl border border-white/10 bg-[radial-gradient(circle_at_50%_50%,rgba(124,58,237,0.22),transparent_65%)]`}
      >
        <div className="h-36 w-36 rounded-full border border-violet-400/40 bg-gradient-to-br from-violet-600/30 to-sky-500/20 shadow-[0_0_60px_rgba(124,58,237,0.35)]" />
      </div>
    );
  }

  return (
    <div ref={containerRef} className={className}>
      <Canvas
        frameloop={inView ? 'always' : 'never'}
        dpr={caps.dpr}
        camera={{ position: [0, 0, 5.1], fov: 44 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.45} />
        <directionalLight position={[4, 5, 4]} intensity={1.7} color="#f5f3ff" />
        <pointLight position={[-4, -2, 3]} intensity={14} color={accentColor} />
        <pointLight position={[4, 2, 2]} intensity={12} color="#38bdf8" />
        <Environment resolution={64} frames={1}>
          <Lightformer form="rect" intensity={2} position={[0, 4, 2]} scale={[6, 2, 1]} color="#c4b5fd" />
          <Lightformer form="circle" intensity={1.5} position={[4, -2, 1]} scale={3} color="#38bdf8" />
        </Environment>
        <OrbitArtifact accentColor={accentColor} />
        <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.8} />
      </Canvas>
    </div>
  );
}
