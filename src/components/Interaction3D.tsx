import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { ElementData } from '../data/elements';
import { Atom3D } from './Atom3D';

export const Interaction3D: React.FC<{ el1: ElementData; el2: ElementData }> = ({ el1, el2 }) => {
  const group1Ref = useRef<THREE.Group>(null);
  const group2Ref = useRef<THREE.Group>(null);

  // We place them side by side
  // The distance depends on their outer shell sizes roughly
  const r1 = 2 + (el1.electronConfiguration.length - 1) * 1.5;
  const r2 = 2 + (el2.electronConfiguration.length - 1) * 1.5;
  
  // Basic bond distance approximation
  const distance = r1 + r2 - 0.5; // Slight overlap to show bond

  useFrame(({ clock }) => {
    // Add a gentle floating animation
    const t = clock.getElapsedTime();
    if (group1Ref.current) {
      group1Ref.current.position.y = Math.sin(t) * 0.2;
    }
    if (group2Ref.current) {
      group2Ref.current.position.y = Math.sin(t + Math.PI) * 0.2;
    }
  });

  // Calculate connection lines (representing shared electrons or ionic attraction)
  const isIonic = (el1.category.includes('metal') && !el1.category.includes('nonmetal')) !== (el2.category.includes('metal') && !el2.category.includes('nonmetal'));
  const bondColor = isIonic ? '#ef4444' : '#10b981'; // Red for polar/ionic, Green for covalent
  
  const v1 = new THREE.Vector3(-distance / 2, 0, 0);
  const v2 = new THREE.Vector3(distance / 2, 0, 0);
  
  // Simple particle system between them
  const bondParticles = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (bondParticles.current) {
      bondParticles.current.rotation.x = clock.getElapsedTime() * 2;
    }
  });

  return (
    <group>
      <group ref={group1Ref} position={[-distance / 2, 0, 0]}>
        <Atom3D element={el1} />
      </group>
      
      <group ref={group2Ref} position={[distance / 2, 0, 0]}>
        <Atom3D element={el2} />
      </group>

      {/* Bond Visualization */}
      <Line points={[v1, v2]} color={bondColor} lineWidth={2} dashed dashSize={0.2} gapSize={0.1} />
      
      <group ref={bondParticles}>
        {Array.from({ length: 10 }).map((_, i) => (
          <mesh 
            key={i} 
            position={[
              (Math.random() - 0.5) * distance,
              (Math.random() - 0.5) * 1,
              (Math.random() - 0.5) * 1
            ]}
          >
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshStandardMaterial color={bondColor} emissive={bondColor} emissiveIntensity={2} />
          </mesh>
        ))}
      </group>
    </group>
  );
};
