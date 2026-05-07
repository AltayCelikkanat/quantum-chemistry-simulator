import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { molecules, MoleculeData } from '../data/molecules';
import { Beaker, ZoomIn, ZoomOut } from 'lucide-react';
import { elements } from '../data/elements';
import { Atom3D } from './Atom3D';

const CPK_COLORS: Record<string, string> = {
  'H': '#ffffff',
  'C': '#222222',
  'O': '#ef4444', // Red
  'N': '#3b82f6', // Blue
  'S': '#fbbf24', // Amber/Yellow
  'P': '#f97316', // Orange
  'F': '#86efac', // Light green
  'Cl': '#22c55e', // Green
  'default': '#ff1493'
};

const ATOM_RADII: Record<string, number> = {
  'H': 0.3,
  'C': 0.5,
  'O': 0.45,
  'N': 0.45,
  'S': 0.55,
  'P': 0.55,
  'F': 0.4,
  'Cl': 0.55,
  'default': 0.4
};

const CylinderBond: React.FC<{ start: THREE.Vector3, end: THREE.Vector3, order: number }> = ({ start, end, order }) => {
  const ref = useRef<THREE.Group>(null);

  const length = start.distanceTo(end);
  const offset = 0.15; // Space between double/triple bonds

  const createBond = (xOff: number, zOff: number, idx: number) => {
     return (
       <mesh key={idx} position={[xOff, length / 2, zOff]}>
          <cylinderGeometry args={[0.08, 0.08, length, 32]} />
          <meshPhysicalMaterial color="#888888" roughness={0.2} metalness={0.5} clearcoat={0.5} />
       </mesh>
     );
  };

  useFrame(() => {
    if (ref.current) {
      // Orient group from start to end
      ref.current.position.copy(start);
      ref.current.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        end.clone().sub(start).normalize()
      );
    }
  });

  const bonds = [];
  if (order === 1) {
     bonds.push(createBond(0, 0, 0));
  } else if (order === 2) {
     bonds.push(createBond(offset, 0, 0));
     bonds.push(createBond(-offset, 0, 0));
  } else if (order === 3) {
     bonds.push(createBond(0, 0, offset));
     bonds.push(createBond(offset, 0, -offset));
     bonds.push(createBond(-offset, 0, -offset));
  }

  return (
    <group ref={ref}>
       {bonds}
    </group>
  );
};

const SharedElectron: React.FC<{ start: THREE.Vector3, end: THREE.Vector3, offset: number }> = ({ start, end, offset }) => {
  const ref = useRef<THREE.Mesh>(null);
  const dist = start.distanceTo(end);
  const mid = start.clone().lerp(end, 0.5);
  // normal vector
  const dir = end.clone().sub(start).normalize();
  const up = new THREE.Vector3(0, 1, 0);
  if (Math.abs(dir.y) > 0.9) up.set(1, 0, 0);
  const perp1 = dir.clone().cross(up).normalize();
  const perp2 = dir.clone().cross(perp1).normalize();

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime() * 3 + offset;
    // Figure 8 / orbital motion between the two nuclei
    const posOnLine = Math.sin(t / 2) * (dist / 2 * 0.8); // back and forth
    const radius = Math.cos(t / 2) * 1.5; // spiral radius
    
    const xOffset = Math.sin(t * 4) * radius;
    const yOffset = Math.cos(t * 4) * radius;

    const currentPos = mid.clone()
      .add(dir.clone().multiplyScalar(posOnLine))
      .add(perp1.clone().multiplyScalar(xOffset))
      .add(perp2.clone().multiplyScalar(yOffset));

    ref.current.position.copy(currentPos);
  });

  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.15, 16, 16]} />
      <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={2} />
    </mesh>
  );
};

const BondCloud: React.FC<{ start: THREE.Vector3, end: THREE.Vector3, order: number }> = ({ start, end, order }) => {
  const electrons = [];
  // 2 electrons per bond order
  for (let i = 0; i < order * 2; i++) {
    electrons.push(
      <SharedElectron key={i} start={start} end={end} offset={i * Math.PI / order} />
    );
  }
  return <group>{electrons}</group>;
};

const MoleculeScene: React.FC<{ selectedMol: MoleculeData, isQuantumMode: boolean }> = ({ selectedMol, isQuantumMode }) => {
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame((_, delta) => {
     if (groupRef.current) {
        groupRef.current.rotation.y += delta * 0.1;
        groupRef.current.rotation.x += delta * 0.05;
     }
  });

  const scale = isQuantumMode ? 6 : 1;

  return (
    <group ref={groupRef}>
       {/* Draw Atoms */}
       {selectedMol.atoms.map((atom, i) => {
         const pos = new THREE.Vector3(...atom.pos).multiplyScalar(scale);

         if (isQuantumMode) {
            const elData = elements.find(e => e.symbol === atom.element);
            return (
               <group key={i} position={pos}>
                 {elData && <Atom3D element={elData} />}
               </group>
            );
         }

         return (
           <mesh key={i} position={pos}>
              <sphereGeometry args={[ATOM_RADII[atom.element] || ATOM_RADII.default, 64, 64]} />
              <meshPhysicalMaterial 
                color={CPK_COLORS[atom.element] || CPK_COLORS.default} 
                roughness={0.15}
                metalness={0.1}
                clearcoat={1.0}
                clearcoatRoughness={0.1}
              />
           </mesh>
         );
       })}

       {/* Draw Bonds */}
       {selectedMol.bonds.map((bond, i) => {
          const startPos = new THREE.Vector3(...selectedMol.atoms[bond.from].pos).multiplyScalar(scale);
          const endPos = new THREE.Vector3(...selectedMol.atoms[bond.to].pos).multiplyScalar(scale);
          
          if (isQuantumMode) {
             return <BondCloud key={i} start={startPos} end={endPos} order={bond.order} />;
          }

          return <CylinderBond key={i} start={startPos} end={endPos} order={bond.order} />;
       })}
    </group>
  );
};

export const MoleculeViewer: React.FC = () => {
  const [selectedMol, setSelectedMol] = useState<MoleculeData>(molecules[0]);
  const [isQuantumMode, setIsQuantumMode] = useState(false);

  return (
    <div className="w-full h-full relative flex">
      <div className="w-80 bg-gray-900/90 border-r border-gray-800 p-6 flex flex-col z-20 overflow-y-auto backdrop-blur">
         <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-400 to-green-400 mb-6 flex items-center gap-2">
           <Beaker className="w-6 h-6 text-teal-400" /> Molecules
         </h2>
         
         <button
           onClick={() => setIsQuantumMode(!isQuantumMode)}
           className={`w-full mb-6 py-3 px-4 rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all font-bold ${isQuantumMode ? 'bg-purple-600 text-white shadow-purple-500/50' : 'bg-gray-800 text-gray-400 hover:text-white border border-gray-700 hover:bg-gray-700'}`}
         >
           {isQuantumMode ? <ZoomOut className="w-5 h-5"/> : <ZoomIn className="w-5 h-5" />}
           {isQuantumMode ? 'Exit Quantum Mode' : 'Enter Quantum Mode'}
         </button>

         <div className="space-y-4 flex-1">
            <div className="text-sm text-gray-500 uppercase font-bold mb-2">Select Molecule</div>
            {molecules.map(m => (
               <button
                 key={m.id}
                 onClick={() => setSelectedMol(m)}
                 className={`w-full text-left p-4 rounded-xl border transition-all ${selectedMol.id === m.id ? 'bg-teal-900/30 border-teal-500 shadow-[0_0_15px_rgba(20,184,166,0.3)]' : 'bg-gray-950 border-gray-800 hover:border-gray-600'}`}
               >
                  <div className="font-bold text-lg">{m.name}</div>
                  <div className="font-mono text-teal-400">{m.formula}</div>
               </button>
            ))}
         </div>

         <div className="mt-8 bg-gray-950 p-4 rounded-xl border border-gray-800">
            <div className="text-xs text-gray-500 mb-2 font-mono">DESCRIPTION</div>
            <p className="text-sm text-gray-300">{selectedMol.description}</p>
         </div>
      </div>

      <div className="flex-1 relative">
         <Canvas camera={{ position: [0, 0, isQuantumMode ? 25 : 6], fov: 45 }}>
            <color attach="background" args={['#030712']} />
            <ambientLight intensity={0.6} />
            <pointLight position={[10, 10, 10]} intensity={1.5} />
            <Stars radius={100} depth={50} count={3000} factor={4} saturation={0} fade speed={1} />
            
            <MoleculeScene selectedMol={selectedMol} isQuantumMode={isQuantumMode} />

            <OrbitControls enablePan={true} enableZoom={true} enableRotate={true} />
         </Canvas>
      </div>
    </div>
  );
};
