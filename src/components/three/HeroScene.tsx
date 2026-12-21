'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Float, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { useDeviceCapabilities, type DeviceTier } from '@/hooks/useDeviceTier';
import { HeroFallbackVisual } from '@/components/three/HeroFallbackVisual';

/* -------------------------------------------------------------------------- */
/* Error Boundary so WebGL hiccups never crash the page                       */
/* -------------------------------------------------------------------------- */

class CanvasErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch() {
    // Gracefully show CSS/SVG 3D fallback
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

/* -------------------------------------------------------------------------- */
/* Procedural CanvasTexture Generator for Floating Portfolio Glass Cards      */
/* -------------------------------------------------------------------------- */

function createPortfolioCardTexture(opts: {
  label: string;
  title: string;
  subtitle: string;
  accentA: string;
  accentB: string;
  tag: string;
}): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 340;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  // Dark obsidian base gradient
  const bg = ctx.createLinearGradient(0, 0, 512, 340);
  bg.addColorStop(0, '#0f1224');
  bg.addColorStop(0.55, '#090b17');
  bg.addColorStop(1, '#060710');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 340);

  // Subtle corner radial glow
  const glow = ctx.createRadialGradient(420, 60, 10, 420, 60, 260);
  glow.addColorStop(0, opts.accentA + '55');
  glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 512, 340);

  // Subtle architectural grid lines
  ctx.strokeStyle = 'rgba(255,255,255,0.045)';
  ctx.lineWidth = 1;
  for (let x = 32; x < 512; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 340);
    ctx.stroke();
  }
  for (let y = 32; y < 340; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Border frame
  ctx.strokeStyle = opts.accentA + '88';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(10, 10, 492, 320);

  // Window dots
  ['#f43f5e', '#f59e0b', '#10b981'].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(38 + i * 18, 38, 4.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Top-right badge pill
  ctx.fillStyle = opts.accentA + '28';
  ctx.strokeStyle = opts.accentA + '99';
  ctx.lineWidth = 1.5;
  roundRect(ctx, 336, 24, 146, 28, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 12px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(opts.tag.toUpperCase(), 409, 43);

  // Typography
  ctx.textAlign = 'left';
  ctx.fillStyle = opts.accentB;
  ctx.font = '600 13px monospace';
  ctx.fillText(opts.label.toUpperCase(), 36, 98);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText(opts.title, 36, 142);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '400 17px system-ui, sans-serif';
  ctx.fillText(opts.subtitle, 36, 174);

  // Mock UI content cards inside the portfolio preview
  const barGrad = ctx.createLinearGradient(36, 206, 256, 206);
  barGrad.addColorStop(0, opts.accentA);
  barGrad.addColorStop(1, opts.accentB);
  ctx.fillStyle = barGrad;
  roundRect(ctx, 36, 202, 165, 10, 5);
  ctx.fill();

  for (let i = 0; i < 3; i++) {
    const x = 36 + i * 150;
    ctx.fillStyle = 'rgba(255,255,255,0.045)';
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1.2;
    roundRect(ctx, x, 232, 138, 72, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = i === 0 ? opts.accentA : i === 1 ? opts.accentB : '#cbd5e1';
    roundRect(ctx, x + 14, 248, 46, 8, 4);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    roundRect(ctx, x + 14, 266, 96, 7, 3.5);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    roundRect(ctx, x + 14, 281, 74, 7, 3.5);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/* -------------------------------------------------------------------------- */
/* Instanced Star/Energy Particles (Single Draw Call)                         */
/* -------------------------------------------------------------------------- */

function ParticleField({ count }: { count: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(() => {
    const arr: Array<{ x: number; y: number; z: number; scale: number; speed: number; phase: number }> = [];
    // Deterministic pseudo-random distribution for consistent visuals
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < count; i++) {
      const r = 2.8 + rand() * 5.8;
      const theta = rand() * Math.PI * 2;
      const y = (rand() - 0.5) * 6.5;
      arr.push({
        x: Math.cos(theta) * r,
        y,
        z: Math.sin(theta) * r - 1.5,
        scale: 0.014 + rand() * 0.026,
        speed: 0.15 + rand() * 0.35,
        phase: rand() * Math.PI * 2,
      });
    }
    return arr;
  }, [count]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const palette = [
      new THREE.Color('#a78bfa'),
      new THREE.Color('#60a5fa'),
      new THREE.Color('#c084fc'),
      new THREE.Color('#38bdf8'),
    ];
    particles.forEach((_, i) => {
      mesh.setColorAt(i, palette[i % palette.length]);
    });
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [particles]);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = clock.getElapsedTime();
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      dummy.position.set(
        p.x + Math.sin(t * p.speed + p.phase) * 0.14,
        p.y + Math.cos(t * p.speed * 0.8 + p.phase) * 0.22,
        p.z
      );
      const pulse = p.scale * (0.85 + Math.sin(t * 1.6 + p.phase) * 0.22);
      dummy.scale.setScalar(pulse);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <octahedronGeometry args={[1, 0]} />
      <meshBasicMaterial toneMapped={false} transparent opacity={0.85} />
    </instancedMesh>
  );
}

/* -------------------------------------------------------------------------- */
/* Floating Glass Portfolio Card                                              */
/* -------------------------------------------------------------------------- */

function FloatingPortfolioCard({
  position,
  rotation,
  scale = 1,
  cardOpts,
  floatSpeed = 1.6,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  scale?: number;
  cardOpts: {
    label: string;
    title: string;
    subtitle: string;
    accentA: string;
    accentB: string;
    tag: string;
  };
  floatSpeed?: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const texture = useMemo(() => createPortfolioCardTexture(cardOpts), [cardOpts]);
  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  useFrame((_, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const targetScale = hovered ? scale * 1.07 : scale;
    const lerpAmt = Math.min(1, delta * 7);
    g.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), lerpAmt);
  });

  return (
    <Float speed={floatSpeed} rotationIntensity={0.2} floatIntensity={0.45}>
      <group
        ref={groupRef}
        position={position}
        rotation={rotation}
        scale={scale}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        {/* Metallic backing slab */}
        <mesh position={[0, 0, -0.025]}>
          <boxGeometry args={[2.18, 1.46, 0.04]} />
          <meshStandardMaterial
            color={hovered ? '#2b2458' : '#14172b'}
            metalness={0.85}
            roughness={0.24}
          />
        </mesh>
        {/* Luminous rim frame */}
        <mesh position={[0, 0, -0.005]}>
          <boxGeometry args={[2.22, 1.5, 0.015]} />
          <meshBasicMaterial
            color={hovered ? cardOpts.accentB : cardOpts.accentA}
            transparent
            opacity={hovered ? 0.85 : 0.35}
          />
        </mesh>
        {/* Crisp CanvasTexture front face */}
        <mesh position={[0, 0, 0.005]}>
          <planeGeometry args={[2.12, 1.41]} />
          <meshStandardMaterial
            map={texture}
            roughness={0.2}
            metalness={0.18}
            emissive="#1e1b4b"
            emissiveIntensity={hovered ? 0.42 : 0.18}
          />
        </mesh>
      </group>
    </Float>
  );
}

/* -------------------------------------------------------------------------- */
/* Core Sculpted FirstFolio Prism & Orbital Architecture                      */
/* -------------------------------------------------------------------------- */

function CoreArchitecture({ tier }: { tier: DeviceTier }) {
  const coreRef = useRef<THREE.Mesh>(null);
  const cageRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const segments = tier === 'mobile' ? 0 : 1;

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.32;
      coreRef.current.rotation.x = Math.sin(t * 0.45) * 0.25;
    }
    if (cageRef.current) {
      cageRef.current.rotation.y -= delta * 0.2;
      cageRef.current.rotation.z += delta * 0.12;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += delta * 0.22;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= delta * 0.16;
    }
  });

  return (
    <group position={[0, 0.05, 0]}>
      {/* Inner electric crystal core */}
      <mesh ref={coreRef} scale={tier === 'mobile' ? 0.85 : 1.05}>
        <icosahedronGeometry args={[0.92, segments]} />
        <meshPhysicalMaterial
          color="#1e1446"
          emissive="#7c3aed"
          emissiveIntensity={0.55}
          metalness={0.45}
          roughness={0.14}
          clearcoat={1}
          clearcoatRoughness={0.1}
          iridescence={tier === 'desktop' ? 0.85 : 0}
          iridescenceIOR={1.35}
        />
      </mesh>

      {/* Outer metallic wireframe cage */}
      <mesh ref={cageRef} scale={tier === 'mobile' ? 1.08 : 1.32}>
        <octahedronGeometry args={[1.08, 1]} />
        <meshBasicMaterial color="#a78bfa" wireframe transparent opacity={0.28} />
      </mesh>

      {/* Orbital ring 1 */}
      <mesh ref={ring1Ref} rotation={[Math.PI * 0.38, 0.25, 0]}>
        <torusGeometry args={[tier === 'mobile' ? 1.65 : 2.15, 0.018, 12, tier === 'mobile' ? 64 : 112]} />
        <meshStandardMaterial
          color="#94a3b8"
          emissive="#8b5cf6"
          emissiveIntensity={0.9}
          metalness={0.9}
          roughness={0.2}
        />
      </mesh>

      {/* Orbital ring 2 */}
      <mesh ref={ring2Ref} rotation={[-Math.PI * 0.33, -0.35, 0.2]}>
        <torusGeometry args={[tier === 'mobile' ? 2.05 : 2.68, 0.012, 10, tier === 'mobile' ? 64 : 112]} />
        <meshStandardMaterial
          color="#cbd5e1"
          emissive="#38bdf8"
          emissiveIntensity={0.85}
          metalness={0.9}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Mouse + Scroll-Driven Camera & Scene Rig                                   */
/* -------------------------------------------------------------------------- */

function InteractiveRig({ children, tier }: { children: React.ReactNode; tier: DeviceTier }) {
  const groupRef = useRef<THREE.Group>(null);
  const { pointer, camera } = useThree();
  const scrollRef = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const heroH = Math.max(window.innerHeight, 640);
      scrollRef.current = Math.min(1, window.scrollY / heroH);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useFrame((_, delta) => {
    const d = Math.min(1, delta * 3.5);
    const s = scrollRef.current;

    if (groupRef.current) {
      const targetRotY = pointer.x * (tier === 'mobile' ? 0.14 : 0.34) + s * 0.65;
      const targetRotX = -pointer.y * (tier === 'mobile' ? 0.08 : 0.2) + s * 0.22;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY, d);
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotX, d);
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, -s * 0.75, d);
    }

    const targetCamZ = (tier === 'mobile' ? 8.2 : 6.9) + s * 1.65;
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamZ, d);
  });

  return <group ref={groupRef}>{children}</group>;
}

/* -------------------------------------------------------------------------- */
/* Main Exported HeroScene                                                    */
/* -------------------------------------------------------------------------- */

export function HeroScene() {
  const caps = useDeviceCapabilities();
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => {
        setInView(entries[0]?.isIntersecting ?? true);
      },
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const cards = useMemo(
    () => [
      {
        position: [-2.05, 0.95, 0.85] as [number, number, number],
        rotation: [0.06, 0.42, -0.05] as [number, number, number],
        scale: 0.74,
        floatSpeed: 1.5,
        cardOpts: {
          label: 'Developer Folio',
          title: 'Systems Eng.',
          subtitle: 'Architecture · Projects · Code',
          accentA: '#8b5cf6',
          accentB: '#38bdf8',
          tag: '2D Tier',
        },
      },
      {
        position: [2.15, -0.82, 0.95] as [number, number, number],
        rotation: [-0.08, -0.45, 0.06] as [number, number, number],
        scale: 0.72,
        floatSpeed: 1.85,
        cardOpts: {
          label: 'Designer Folio',
          title: 'Kinetic Craft',
          subtitle: 'Motion · Editorial · Case Studies',
          accentA: '#c084fc',
          accentB: '#60a5fa',
          tag: 'Animated',
        },
      },
      {
        position: [1.55, 1.38, -0.75] as [number, number, number],
        rotation: [0.08, -0.28, -0.04] as [number, number, number],
        scale: 0.62,
        floatSpeed: 1.3,
        cardOpts: {
          label: 'WebGL Studio',
          title: '3D Experience',
          subtitle: 'Three.js · Shaders · Depth',
          accentA: '#38bdf8',
          accentB: '#a78bfa',
          tag: '3D Flagship',
        },
      },
    ],
    []
  );

  // Graceful fallback before mount, when WebGL is absent, context lost, or reduced-motion is active
  if (!caps.mounted || !caps.webglSupported || caps.reducedMotion || contextLost) {
    return (
      <div ref={containerRef} className="relative h-full w-full">
        <HeroFallbackVisual />
      </div>
    );
  }

  const particleCount = caps.tier === 'desktop' ? 360 : caps.tier === 'tablet' ? 180 : 85;

  return (
    <div ref={containerRef} className="relative h-full w-full">
      <CanvasErrorBoundary fallback={<HeroFallbackVisual />}>
        <Canvas
          frameloop={inView ? 'always' : 'never'}
          dpr={caps.dpr}
          camera={{ position: [0, 0.15, caps.tier === 'mobile' ? 8.2 : 6.9], fov: 44 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            const handleLost = (e: Event) => {
              e.preventDefault();
              setContextLost(true);
            };
            canvas.addEventListener('webglcontextlost', handleLost, { once: true });
          }}
          className="h-full w-full"
        >
          <fog attach="fog" args={['#04040a', 7.5, 19]} />
          <ambientLight intensity={0.42} color="#cbd5e1" />
          <directionalLight position={[5, 6, 5]} intensity={1.8} color="#e9d5ff" />
          <pointLight position={[-4.5, -2.5, 3]} intensity={18} distance={14} color="#7c3aed" />
          <pointLight position={[4.5, 2.5, 2.5]} intensity={16} distance={14} color="#38bdf8" />

          {/* Procedural reflections (zero external HDR network fetches) */}
          <Environment resolution={128} frames={1}>
            <Lightformer
              form="rect"
              intensity={2.4}
              position={[0, 5, 3]}
              scale={[8, 3, 1]}
              color="#c4b5fd"
            />
            <Lightformer
              form="ring"
              intensity={1.6}
              position={[-5, 0, 2]}
              rotation={[0, Math.PI / 2, 0]}
              scale={6}
              color="#60a5fa"
            />
            <Lightformer
              form="circle"
              intensity={1.2}
              position={[5, -3, 1]}
              scale={4}
              color="#a78bfa"
            />
          </Environment>

          <InteractiveRig tier={caps.tier}>
            <CoreArchitecture tier={caps.tier} />
            {caps.tier !== 'mobile' ? (
              cards.map((card, i) => <FloatingPortfolioCard key={i} {...card} />)
            ) : (
              <FloatingPortfolioCard
                position={[0, 1.55, 0.35]}
                rotation={[0.08, 0, 0]}
                scale={0.62}
                cardOpts={cards[2].cardOpts}
                floatSpeed={1.2}
              />
            )}
            <ParticleField count={particleCount} />
          </InteractiveRig>
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
}
