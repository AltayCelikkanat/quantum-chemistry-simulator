import React, { useState, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { elements } from '../data/elements';
import { Box } from 'lucide-react';

const LATTICES = {
  SC: 'Simple Cubic',
  BCC: 'Body-Centered Cubic',
  FCC: 'Face-Centered Cubic'
};

const LatticeScene: React.FC<{ type: string, elementData: any }> = ({ type, elementData }) => {
  const size = 3; // 3x3x3 unit cells
  const spacing = 3;

  const atoms = useMemo(() => {
    const pts: THREE.Vector3[] = [];

    for (let x = 0; x <= size; x++) {
      for (let y = 0; y <= size; y++) {
        for (let z = 0; z <= size; z++) {
          // Simple cubic: corners
          pts.push(new THREE.Vector3(x * spacing, y * spacing, z * spacing));

          if (type === 'BCC' && x < size && y < size && z < size) {
            // Body center
            pts.push(new THREE.Vector3(x * spacing + spacing/2, y * spacing + spacing/2, z * spacing + spacing/2));
          }

          if (type === 'FCC' && x < size && y < size && z < size) {
            // Face centers
            pts.push(new THREE.Vector3(x * spacing + spacing/2, y * spacing + spacing/2, z * spacing));
            pts.push(new THREE.Vector3(x * spacing + spacing/2, y * spacing, z * spacing + spacing/2));
            pts.push(new THREE.Vector3(x * spacing, y * spacing + spacing/2, z * spacing + spacing/2));
            
            // Outer faces for the edge of the grid
            if (z === size - 1) pts.push(new THREE.Vector3(x * spacing + spacing/2, y * spacing + spacing/2, (z+1) * spacing));
            if (y === size - 1) pts.push(new THREE.Vector3(x * spacing + spacing/2, (y+1) * spacing, z * spacing + spacing/2));
            if (x === size - 1) pts.push(new THREE.Vector3((x+1) * spacing, y * spacing + spacing/2, z * spacing + spacing/2));
          }
        }
      }
    }
    
    // Offset to center
    const offset = new THREE.Vector3(size * spacing / 2, size * spacing / 2, size * spacing / 2);
    return pts.map(p => p.sub(offset));
  }, [type]);

  // Generate color based on atomic number
  const color = new THREE.Color().setHSL((elementData.atomicNumber * 13) % 360 / 360, 0.8, 0.5);

  return (
    <group>
      {atoms.map((pos, i) => (
        <mesh key={i} position={pos}>
          <sphereGeometry args={[0.5, 32, 32]} />
          <meshPhysicalMaterial 
            color={color} 
            metalness={0.6}
            roughness={0.2}
            clearcoat={1.0}
            clearcoatRoughness={0.1}
          />
        </mesh>
      ))}
      <gridHelper args={[20, 20, '#444', '#222']} position={[0, -size * 1.5 - 1, 0]} />
    </group>
  );
};

export const CrystalViewer: React.FC = () => {
  const [latticeType, setLatticeType] = useState<keyof typeof LATTICES>('FCC');
  const [selectedEl, setSelectedEl] = useState(elements[25]); // Fe

  return (
    <div className="w-full h-full flex relative">
      <div className="w-80 bg-gray-900/90 border-r border-gray-800 p-6 flex flex-col z-20 backdrop-blur overflow-y-auto">
        <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-400 mb-6 flex items-center gap-2">
          <Box className="w-6 h-6 text-blue-400" /> Crystal Lattices
        </h2>

        <p className="text-sm text-gray-400 mb-6">
          Explore solid-state crystal structures in atoms. The geometrical arrangement of atoms dictates material properties.
        </p>

        <div className="mb-6">
           <label className="text-xs text-gray-500 uppercase font-bold mb-2 block">Lattice Structure</label>
           <div className="flex flex-col gap-2">
              {Object.entries(LATTICES).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setLatticeType(key as keyof typeof LATTICES)}
                  className={`p-3 text-left rounded-lg transition-colors ${latticeType === key ? 'bg-blue-600 text-white shadow-lg' : 'bg-gray-950 text-gray-400 hover:text-white hover:bg-gray-800 border border-gray-800'}`}
                >
                  <div className="font-bold">{key}</div>
                  <div className="text-xs opacity-75">{label}</div>
                </button>
              ))}
           </div>
        </div>

        <div className="mb-6">
           <label className="text-xs text-gray-500 uppercase font-bold mb-2 block">Element Tint</label>
           <select 
             className="w-full bg-gray-950 border border-gray-800 p-2 rounded-lg text-white"
             value={selectedEl.atomicNumber}
             onChange={(e) => setSelectedEl(elements.find(el => el.atomicNumber === parseInt(e.target.value))!)}
           >
             {elements.map(el => (
               <option key={el.atomicNumber} value={el.atomicNumber}>{el.name} ({el.symbol})</option>
             ))}
           </select>
        </div>
      </div>

      <div className="flex-1 relative">
         <Canvas camera={{ position: [15, 10, 15], fov: 45 }}>
            <color attach="background" args={['#030712']} />
            <ambientLight intensity={0.5} />
            <pointLight position={[20, 20, 20]} intensity={1} />
            <pointLight position={[-20, -20, -20]} intensity={0.5} />
            <Stars radius={100} depth={50} count={3000} factor={4} saturation={0} fade speed={1} />
            
            <LatticeScene type={latticeType} elementData={selectedEl} />

            <OrbitControls enablePan={true} enableZoom={true} enableRotate={true} />
         </Canvas>
      </div>
    </div>
  );
};
