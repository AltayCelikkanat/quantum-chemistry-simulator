import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Text, Trail, Sphere, Line } from '@react-three/drei';
import * as THREE from 'three';
import { ElementData } from '../data/elements';

const Electron = ({ radius, speed, color, startAngle, shellIndex }: { radius: number, speed: number, color: string, startAngle: number, shellIndex: number }) => {
  const ref = useRef<THREE.Mesh>(null);
  const angleRef = useRef(startAngle);
  
  // Create an orbit inclination so they don't all look flat
  const inclination = (shellIndex % 2 === 0 ? 1 : -1) * (shellIndex * 0.5) + (startAngle % 1);

  useFrame((_, delta) => {
    if (!ref.current) return;
    angleRef.current += speed * delta;
    
    // Calculate simple parametric orbit
    const x = Math.cos(angleRef.current) * radius;
    const z = Math.sin(angleRef.current) * radius;
    const y = Math.sin(angleRef.current + startAngle) * radius * Math.sin(inclination);
    
    ref.current.position.set(x, y, z);
  });

  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.08, 16, 16]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2} />
    </mesh>
  );
};

const Shell = ({ radius, isSelected }: { radius: number, isSelected: boolean }) => {
  const points = useMemo(() => {
    const pts = [];
    for (let i = 0; i <= 64; i++) {
      const angle = (i / 64) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius));
    }
    return pts;
  }, [radius]);

  // Make line dash or solid based on preference
  return (
    <Line
      points={points}
      color={isSelected ? "#aaaaaa" : "#444444"}
      lineWidth={1}
      transparent
      opacity={0.3}
    />
  );
};

export const Atom3D: React.FC<{ element: ElementData, speedMultiplier?: number, temperature?: number }> = ({ element, speedMultiplier = 1, temperature = 0 }) => {
  // Protons and neutrons in the nucleus
  // We'll approximate their amount. (Max is over 200, which might lag if we render individually, so we can group them for huge atoms, or just render a clump).

  const groupRef = useRef<THREE.Group>(null);
  
  // Vibration effect based on temperature
  useFrame(() => {
    if (groupRef.current && temperature > 0) {
      // Temperature is assumed to be 0 to 10000 range.
      const shakeAmount = (temperature / 10000) * 0.3;
      groupRef.current.position.x = (Math.random() - 0.5) * shakeAmount;
      groupRef.current.position.y = (Math.random() - 0.5) * shakeAmount;
      groupRef.current.position.z = (Math.random() - 0.5) * shakeAmount;
    }
  });

  const protons = element.atomicNumber;
  const neutrons = Math.round(element.atomicMass) - protons;
  const numParticles = Math.min(200, protons + neutrons); // Cap to 200 for perf

  const nucleusParticles = useMemo(() => {
    const particles = [];
    for (let i = 0; i < numParticles; i++) {
      // Golden spiral distribution for a rough sphere
      const phi = Math.acos(1 - 2 * (i + 0.5) / numParticles);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      
      const r = 0.3 * Math.cbrt(numParticles / 20) * (0.8 + Math.random() * 0.4); // Random jitter
      
      const isProton = i < (protons / (protons + neutrons)) * numParticles;
      
      particles.push({
        position: [r * Math.sin(phi) * Math.cos(theta), r * Math.sin(phi) * Math.sin(theta), r * Math.cos(phi)] as [number, number, number],
        color: isProton ? '#ef4444' : '#3b82f6' // Red for proton, Blue for neutron
      });
    }
    return particles;
  }, [protons, neutrons, numParticles]);

  const nucleusRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (nucleusRef.current) {
      nucleusRef.current.rotation.y += delta * 0.1 * speedMultiplier;
      nucleusRef.current.rotation.x += delta * 0.05 * speedMultiplier;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Nucleus */}
      <group ref={nucleusRef}>
        {nucleusParticles.map((p, idx) => (
          <mesh key={`n-${idx}`} position={p.position}>
            <sphereGeometry args={[0.08, 16, 16]} />
            <meshStandardMaterial color={p.color} roughness={0.7} metalness={0.1} />
          </mesh>
        ))}
      </group>

      {/* Electron Shells */}
      {element.electronConfiguration.map((electrons, shellIdx) => {
        const radius = 2 + shellIdx * 1.5;
        const electronsArr = Array.from({ length: electrons });
        
        return (
          <group key={`shell-${shellIdx}`}>
            <Shell radius={radius} isSelected={true} />
            {electronsArr.map((_, eIdx) => {
              const startAngle = (eIdx / electrons) * Math.PI * 2;
              return (
                <Electron 
                  key={`e-${shellIdx}-${eIdx}`}
                  radius={radius}
                  speed={(0.5 + Math.random() * 0.2 - (shellIdx * 0.05)) * speedMultiplier} // Outer slower
                  color="#fbbf24" // Yellow electrons
                  startAngle={startAngle}
                  shellIndex={shellIdx}
                />
              );
            })}
          </group>
        );
      })}
    </group>
  );
};
