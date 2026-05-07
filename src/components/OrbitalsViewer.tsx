import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { Target } from 'lucide-react';

const ORBITALS = [
  { id: '1s', name: '1s Orbital', type: 's', scale: 1 },
  { id: '2s', name: '2s Orbital', type: 's', scale: 2 },
  { id: '2px', name: '2p(x) Orbital', type: 'p', axis: 'x', scale: 2 },
  { id: '2py', name: '2p(y) Orbital', type: 'p', axis: 'y', scale: 2 },
  { id: '2pz', name: '2p(z) Orbital', type: 'p', axis: 'z', scale: 2 },
  { id: '3dz2', name: '3d(z²) Orbital', type: 'dz2', scale: 3 },
];

const OrbitalShape: React.FC<{ orbital: typeof ORBITALS[0] }> = ({ orbital }) => {
  const material = new THREE.MeshPhysicalMaterial({
    color: '#8b5cf6',
    transparent: true,
    opacity: 0.6,
    roughness: 0.1,
    transmission: 0.9,
    thickness: 1.0,
    side: THREE.DoubleSide
  });

  const materialAlt = new THREE.MeshPhysicalMaterial({
    color: '#f43f5e',
    transparent: true,
    opacity: 0.6,
    roughness: 0.1,
    transmission: 0.9,
    thickness: 1.0,
    side: THREE.DoubleSide
  });

  if (orbital.type === 's') {
    return (
      <mesh>
         <sphereGeometry args={[orbital.scale, 64, 64]} />
         <primitive object={material} attach="material" />
      </mesh>
    );
  }

  if (orbital.type === 'p') {
    return (
      <group>
        <mesh position={[orbital.axis === 'x' ? orbital.scale : 0, orbital.axis === 'y' ? orbital.scale : 0, orbital.axis === 'z' ? orbital.scale : 0]}>
           <sphereGeometry args={[orbital.scale * 0.8, 64, 64]} />
           <primitive object={material} attach="material" />
        </mesh>
        <mesh position={[orbital.axis === 'x' ? -orbital.scale : 0, orbital.axis === 'y' ? -orbital.scale : 0, orbital.axis === 'z' ? -orbital.scale : 0]}>
           <sphereGeometry args={[orbital.scale * 0.8, 64, 64]} />
           <primitive object={materialAlt} attach="material" />
        </mesh>
      </group>
    );
  }

  if (orbital.type === 'dz2') {
    return (
      <group>
        <mesh position={[0, 0, orbital.scale]}>
           <sphereGeometry args={[orbital.scale * 0.6, 64, 64]} />
           <primitive object={material} attach="material" />
        </mesh>
        <mesh position={[0, 0, -orbital.scale]}>
           <sphereGeometry args={[orbital.scale * 0.6, 64, 64]} />
           <primitive object={materialAlt} attach="material" />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
           <torusGeometry args={[orbital.scale * 0.8, orbital.scale * 0.3, 32, 64]} />
           <primitive object={material} attach="material" />
        </mesh>
      </group>
    );
  }

  return null;
};

export const OrbitalsViewer: React.FC = () => {
  const [selectedOrbs, setSelectedOrbs] = useState<string[]>(['1s']);

  const toggleOrbital = (id: string) => {
    setSelectedOrbs(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  return (
    <div className="w-full h-full flex relative">
      <div className="w-80 bg-gray-900/90 border-r border-gray-800 p-6 flex flex-col z-20 backdrop-blur overflow-y-auto">
        <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-indigo-400 mb-6 flex items-center gap-2">
          <Target className="w-6 h-6 text-purple-400" /> Quantum Orbitals
        </h2>

        <p className="text-sm text-gray-400 mb-8">
          Electrons do not orbit like planets. They exist in probability clouds called atomic orbitals (s, p, d, f) derived from the Schrödinger wave equation.
        </p>

        <div className="space-y-2 flex-1">
           <label className="text-xs text-gray-500 uppercase font-bold mb-2 block">Overlay Orbitals</label>
           {ORBITALS.map(orb => {
              const active = selectedOrbs.includes(orb.id);
              return (
                <button
                  key={orb.id}
                  onClick={() => toggleOrbital(orb.id)}
                  className={`w-full p-3 text-left rounded-lg transition-colors border ${active ? 'bg-purple-900/40 border-purple-500 text-purple-200' : 'bg-gray-950 border-gray-800 text-gray-500 hover:text-white'}`}
                >
                  <div className="font-bold font-mono">{orb.id}</div>
                  <div className="text-xs">{orb.name}</div>
                </button>
              );
           })}
        </div>

        <button 
           onClick={() => setSelectedOrbs([])}
           className="mt-6 w-full py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg text-sm transition-colors"
        >
          Clear All
        </button>
      </div>

      <div className="flex-1 relative">
         <Canvas camera={{ position: [5, 5, 10], fov: 45 }}>
            <color attach="background" args={['#030712']} />
            <ambientLight intensity={1.5} />
            <directionalLight position={[10, 10, 10]} intensity={2} />
            <Stars radius={100} depth={50} count={3000} factor={4} saturation={0} fade speed={1} />
            
            <group>
               {/* Reference axes */}
               <axesHelper args={[5]} />
               
               {ORBITALS.filter(orb => selectedOrbs.includes(orb.id)).map(orb => (
                 <OrbitalShape key={orb.id} orbital={orb} />
               ))}
               
               {/* Nucleus dot */}
               <mesh>
                 <sphereGeometry args={[0.1, 16, 16]} />
                 <meshBasicMaterial color="#ffffff" />
               </mesh>
            </group>

            <OrbitControls enablePan={true} enableZoom={true} enableRotate={true} />
         </Canvas>
      </div>
    </div>
  );
};
