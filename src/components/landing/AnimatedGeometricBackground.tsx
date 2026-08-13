import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface AnimatedGeometricBackgroundProps {
  className?: string;
  /** Speed of the sweeping light wave (higher = faster) */
  sweepSpeed?: number;
  /** Speed of the ambient vertex undulation */
  ambientSpeed?: number;
}

/**
 * 3D Sweeping Light Source
 * Moves continuously from left to right along the X-axis, casting bright,
 * gleaming white highlights across the fine faceted mesh.
 */
const SweepingLight: React.FC<{ speed?: number }> = ({ speed = 0.5 }) => {
  const lightRef = useRef<THREE.PointLight>(null);

  useFrame(({ clock }) => {
    if (!lightRef.current) return;
    // Increased speed multiplier (~1.4x faster light travel)
    const elapsed = clock.getElapsedTime() * (speed * 1.4);

    // Continuous linear loop from left (-24) to right (+24)
    const sweepRange = 48;
    const cycle = ((elapsed % 1) + 1) % 1; // normalized 0 to 1
    const x = -24 + cycle * sweepRange;

    // Smooth arc across Y and Z
    const y = Math.sin(cycle * Math.PI) * 3;
    const z = 4.0 + Math.sin(cycle * Math.PI) * 1.8;

    lightRef.current.position.set(x, y, z);
  });

  return (
    <pointLight
      ref={lightRef}
      intensity={14.0}
      distance={42}
      decay={1.2}
      color="#ffffff"
    />
  );
};

/**
 * Contiguous Low-Poly 3D Plane Mesh
 * Higher segment density creates smaller, delicate geometric triangles.
 * Pure white material + high lighting eliminates dull shadows for a bright, silver-white look.
 */
const LowPolyPlane: React.FC<{ ambientSpeed?: number }> = ({ ambientSpeed = 0.8 }) => {
  const meshRef = useRef<THREE.Mesh>(null);

  // Generate higher-density plane geometry (56 x 32 segments) for smaller triangles
  const { geometry, initialPositions, dynamics } = useMemo(() => {
    const geom = new THREE.PlaneGeometry(32, 20, 56, 32);
    const pos = geom.attributes.position;
    const count = pos.count;

    const initial = new Float32Array(count * 3);
    const dynFactors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const ix = i * 3;
      const iy = i * 3 + 1;
      const iz = i * 3 + 2;

      const x = pos.getX(i);
      const y = pos.getY(i);

      // Flank relief: facets on edges have slightly higher elevation
      const distFromCenterX = Math.abs(x) / 16;
      const distFromCenterY = Math.abs(y) / 10;
      const flankFactor = Math.pow(distFromCenterX, 1.4) * 1.6 + distFromCenterY * 0.4;

      // Subtle jitter scaled for smaller triangle sizes
      const jitterZ = (Math.random() - 0.5) * 1.1 * (0.5 + flankFactor);
      const jitterX = (Math.random() - 0.5) * 0.2;
      const jitterY = (Math.random() - 0.5) * 0.2;

      const finalX = x + jitterX;
      const finalY = y + jitterY;
      const finalZ = jitterZ;

      pos.setXYZ(i, finalX, finalY, finalZ);

      initial[ix] = finalX;
      initial[iy] = finalY;
      initial[iz] = finalZ;

      // Dynamic phase, frequency, and amplitude factors
      dynFactors[ix] = Math.random() * Math.PI * 2; // phase
      dynFactors[iy] = 0.8 + Math.random() * 0.7;   // frequency
      dynFactors[iz] = 0.18 + Math.random() * 0.25; // amplitude
    }

    geom.computeVertexNormals();

    return {
      geometry: geom,
      initialPositions: initial,
      dynamics: dynFactors,
    };
  }, []);

  // Ambient wave undulation (sped up by ~1.35x)
  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const time = clock.getElapsedTime() * (ambientSpeed * 1.35);
    const posAttr = meshRef.current.geometry.attributes.position;
    const count = posAttr.count;

    for (let i = 0; i < count; i++) {
      const ix = i * 3;
      const iy = i * 3 + 1;
      const iz = i * 3 + 2;

      const x = initialPositions[ix];
      const y = initialPositions[iy];
      const baseZ = initialPositions[iz];

      const phase = dynamics[ix];
      const freq = dynamics[iy];
      const amp = dynamics[iz];

      // Fast, calm wave undulation
      const wave = Math.sin(time * freq + x * 0.35 + y * 0.25 + phase) * amp;
      posAttr.setZ(i, baseZ + wave);
    }

    posAttr.needsUpdate = true;
    meshRef.current.geometry.computeVertexNormals();
  });

  return (
    <mesh ref={meshRef} geometry={geometry}>
      <meshStandardMaterial
        color="#ffffff"
        roughness={0.28}
        metalness={0.08}
        flatShading={true}
      />
    </mesh>
  );
};

export const AnimatedGeometricBackground: React.FC<AnimatedGeometricBackgroundProps> = ({
  className = '',
  sweepSpeed = 0.45,
  ambientSpeed = 0.75,
}) => {
  return (
    <div
      aria-hidden="true"
      className={`absolute inset-0 -z-10 pointer-events-none overflow-hidden select-none bg-white ${className}`}
    >
      {/* Soft White Center Gradient Overlay */}
      <div className="fixed inset-0 w-screen h-screen bg-[radial-gradient(ellipse_75%_75%_at_50%_45%,rgba(255,255,255,0.9),rgba(255,255,255,0.3))] z-0" />

      <Canvas
        camera={{ position: [0, 0, 9.5], fov: 48, near: 0.1, far: 100 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        dpr={[1, 2]}
        className="w-full h-full z-0"
      >
        {/* Powerful Ambient Light to wash away dark shadows and make the scene bright white */}
        <ambientLight intensity={2.6} color="#ffffff" />

        {/* Strong Top Directional Fill for bright silver reflections */}
        <directionalLight position={[0, 14, 10]} intensity={1.8} color="#ffffff" />

        {/* Secondary Front Fill Light */}
        <directionalLight position={[0, 0, 12]} intensity={1.2} color="#f8fafc" />

        {/* Dynamic Sweeping White Light Wave */}
        <SweepingLight speed={sweepSpeed} />

        {/* High-density Small Triangle Faceted Plane */}
        <LowPolyPlane ambientSpeed={ambientSpeed} />
      </Canvas>
    </div>
  );
};

export default AnimatedGeometricBackground;