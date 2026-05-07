import React, { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

type ParticleType = 'U235' | 'Ba141' | 'Kr92';

interface Target {
  id: number;
  position: THREE.Vector3;
  split: boolean;
  type: ParticleType;
  velocity: THREE.Vector3;
}

interface Neutron {
  id: number;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  active: boolean;
}

let nextId = 0;

export const FissionSimulation: React.FC<{ isRunning: boolean, resetCount: number }> = ({ isRunning, resetCount }) => {
  const [targets, setTargets] = useState<Target[]>([]);
  const [neutrons, setNeutrons] = useState<Neutron[]>([]);

  // Mutable state for physics engine to avoid React render delays
  const physRef = useRef({
    targets: [] as Target[],
    neutrons: [] as Neutron[]
  });

  const targetMeshes = useRef<Record<number, THREE.Mesh | null>>({});
  const neutronMeshes = useRef<Record<number, THREE.Mesh | null>>({});

  useEffect(() => {
    // initialize grid of U-235
    const initTargets: Target[] = [];
    targetMeshes.current = {};
    neutronMeshes.current = {};
    
    for(let x=-2; x<=2; x++) {
      for(let y=-2; y<=2; y++) {
        for(let z=-2; z<=2; z++) {
          const jitter = () => (Math.random() - 0.5) * 1.5;
          initTargets.push({
            id: nextId++,
            position: new THREE.Vector3(x*3 + jitter(), y*3 + jitter(), z*3 + jitter()),
            split: false,
            velocity: new THREE.Vector3(0,0,0),
            type: 'U235'
          });
        }
      }
    }
    
    const initNeutrons: Neutron[] = [
      {
        id: nextId++,
        position: new THREE.Vector3(0, 0, 15),
        velocity: new THREE.Vector3(0, 0, -10), // flying in
        active: true
      }
    ];

    physRef.current = { targets: initTargets, neutrons: isRunning ? initNeutrons : [] };
    setTargets([...physRef.current.targets]);
    setNeutrons([...physRef.current.neutrons]);
  }, [isRunning, resetCount]);

  useFrame((_, delta) => {
    if (!isRunning) return;
    
    let needsStateSync = false;
    const { targets: currentTargets, neutrons: currentNeutrons } = physRef.current;

    // Constrain delta to avoid tunneling on lag
    const dt = Math.min(delta, 0.05);

    // Move neutrons
    currentNeutrons.forEach(n => {
      if (!n.active) return;
      n.position.addScaledVector(n.velocity, dt);
      if (n.position.length() > 50) n.active = false; // Destroy if fly too far
    });

    // Move fragments
    currentTargets.forEach(t => {
      if (t.type !== 'U235') {
        t.position.addScaledVector(t.velocity, dt);
      }
    });

    // Simple O(N*M) Collision detection
    for(let i=0; i<currentNeutrons.length; i++) {
      const n = currentNeutrons[i];
      if (!n.active) continue;

      for(let j=0; j<currentTargets.length; j++) {
        const t = currentTargets[j];
        if (t.type === 'U235' && !t.split) {
          if (n.position.distanceTo(t.position) < 1.2) { 
             t.split = true;
             n.active = false;
             needsStateSync = true;
             
             // Create fragments (Ba141 and Kr92)
             const v1 = new THREE.Vector3((Math.random()-0.5)*15, (Math.random()-0.5)*15, (Math.random()-0.5)*15);
             const v2 = new THREE.Vector3(-v1.x, -v1.y, -v1.z); // Opposite direction
             
             t.type = 'Ba141';
             t.velocity = v1;

             currentTargets.push({
               id: nextId++,
               position: t.position.clone(),
               split: true,
               type: 'Kr92',
               velocity: v2
             });

             // Emit 3 new neutrons
             for(let k=0; k<3; k++) {
                currentNeutrons.push({
                  id: nextId++,
                  position: t.position.clone(),
                  velocity: new THREE.Vector3((Math.random()-0.5)*25, (Math.random()-0.5)*25, (Math.random()-0.5)*25),
                  active: true
                });
             }
          }
        }
      }
    }

    // Clean up inactive neutrons and sync conditionally
    if (needsStateSync) {
       physRef.current.neutrons = currentNeutrons.filter(n => n.active);
       setTargets([...physRef.current.targets]);
       setNeutrons([...physRef.current.neutrons]);
    }

    // Update visuals directly for performance
    physRef.current.targets.forEach(t => {
      const mesh = targetMeshes.current[t.id];
      if (mesh) {
        mesh.position.copy(t.position);
      }
    });

    physRef.current.neutrons.forEach(n => {
      const mesh = neutronMeshes.current[n.id];
      if (mesh) {
        mesh.position.copy(n.position);
      }
    });
  });

  return (
    <group>
      {targets.map((t) => (
        <mesh 
          key={t.id} 
          ref={(el) => { targetMeshes.current[t.id] = el; }}
          position={t.position}
        >
          <sphereGeometry args={[t.type === 'U235' ? 0.8 : 0.6, 16, 16]} />
          <meshStandardMaterial 
            color={t.type === 'U235' ? '#3b82f6' : (t.type === 'Ba141' ? '#ef4444' : '#10b981')} 
            emissive={t.type === 'U235' ? '#000000' : (t.type === 'Ba141' ? '#aa0000' : '#00aa00')}
            emissiveIntensity={t.type === 'U235' ? 0 : 2}
          />
        </mesh>
      ))}

      {neutrons.map((n) => (
        <mesh 
          key={n.id} 
          ref={(el) => { neutronMeshes.current[n.id] = el; }}
          position={n.position}
        >
          <sphereGeometry args={[0.2, 8, 8]} />
          <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={3} />
        </mesh>
      ))}
    </group>
  );
}
