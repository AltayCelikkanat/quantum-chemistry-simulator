import React, { useState, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { Network } from 'lucide-react';

const SHAPES = [
  { id: 'linear', name: 'Linear', formula: 'AX₂', angle: '180°', atoms: 2, lonePairs: 0, desc: 'Central atom forms 2 bonds. e.g., CO₂, BeCl₂' },
  { id: 'trigonal-planar', name: 'Trigonal Planar', formula: 'AX₃', angle: '120°', atoms: 3, lonePairs: 0, desc: 'Central atom forms 3 bonds, flat plane. e.g., BF₃' },
  { id: 'bent-1', name: 'Bent (V-shaped)', formula: 'AX₂E₁', angle: '< 120°', atoms: 2, lonePairs: 1, desc: '3 electron domains, 1 lone pair repels bonds. e.g., SO₂' },
  { id: 'tetrahedral', name: 'Tetrahedral', formula: 'AX₄', angle: '109.5°', atoms: 4, lonePairs: 0, desc: '4 bonds pointing to corners of a tetrahedron. e.g., CH₄' },
  { id: 'trigonal-pyramidal', name: 'Trigonal Pyramidal', formula: 'AX₃E₁', angle: '< 109.5°', atoms: 3, lonePairs: 1, desc: '4 domains, 1 lone pair. Pyramid shape. e.g., NH₃' },
  { id: 'bent-2', name: 'Bent', formula: 'AX₂E₂', angle: '< 109.5°', atoms: 2, lonePairs: 2, desc: '4 domains, 2 lone pairs strongly repel bonds. e.g., H₂O' },
  { id: 'trigonal-bipyramidal', name: 'Trigonal Bipyramidal', formula: 'AX₅', angle: '90°, 120°', atoms: 5, lonePairs: 0, desc: '5 bonds. e.g., PCl₅' },
  { id: 'octahedral', name: 'Octahedral', formula: 'AX₆', angle: '90°', atoms: 6, lonePairs: 0, desc: '6 bonds forming an octahedron. e.g., SF₆' }
];

const CylinderBond: React.FC<{ start: THREE.Vector3, end: THREE.Vector3 }> = ({ start, end }) => {
  const ref = useRef<THREE.Group>(null);
  const length = start.distanceTo(end);

  useFrame(() => {
    if (ref.current) {
      ref.current.position.copy(start);
      ref.current.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        end.clone().sub(start).normalize()
      );
    }
  });

  return (
    <group ref={ref}>
      <mesh position={[0, length / 2, 0]}>
         <cylinderGeometry args={[0.1, 0.1, length, 16]} />
         <meshStandardMaterial color="#888888" roughness={0.3} />
      </mesh>
    </group>
  );
};

const LonePair: React.FC<{ direction: THREE.Vector3 }> = ({ direction }) => {
  const ref = useRef<THREE.Group>(null);

  useFrame(() => {
    if (ref.current) {
      ref.current.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        direction.clone().normalize()
      );
    }
  });

  return (
    <group ref={ref}>
      <mesh position={[0, 1.2, 0]}>
        <sphereGeometry args={[0.4, 32, 32]} />
        <meshPhysicalMaterial color="#fbbf24" transparent opacity={0.6} roughness={0.1} transmission={0.8} />
      </mesh>
      <mesh position={[0, 1.5, 0]}>
        <sphereGeometry args={[0.3, 32, 32]} />
        <meshPhysicalMaterial color="#fbbf24" transparent opacity={0.4} roughness={0.1} transmission={0.8} />
      </mesh>
    </group>
  );
}

const VSEPRScene: React.FC<{ shapeId: string }> = ({ shapeId }) => {
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.2;
      groupRef.current.rotation.x += delta * 0.1;
    }
  });

  const getPositions = () => {
    const d = 2.5; // Bond length
    const points: { type: 'atom' | 'lonePair', pos: THREE.Vector3 }[] = [];
    
    switch (shapeId) {
      case 'linear':
        points.push({ type: 'atom', pos: new THREE.Vector3(d, 0, 0) });
        points.push({ type: 'atom', pos: new THREE.Vector3(-d, 0, 0) });
        break;
      case 'trigonal-planar':
        for (let i = 0; i < 3; i++) {
          const angle = (i * Math.PI * 2) / 3;
          points.push({ type: 'atom', pos: new THREE.Vector3(Math.cos(angle)*d, Math.sin(angle)*d, 0) });
        }
        break;
      case 'bent-1':
        points.push({ type: 'lonePair', pos: new THREE.Vector3(0, d, 0) });
        points.push({ type: 'atom', pos: new THREE.Vector3(Math.cos(7*Math.PI/6)*d, Math.sin(7*Math.PI/6)*d, 0) });
        points.push({ type: 'atom', pos: new THREE.Vector3(Math.cos(11*Math.PI/6)*d, Math.sin(11*Math.PI/6)*d, 0) });
        break;
      case 'tetrahedral':
        points.push({ type: 'atom', pos: new THREE.Vector3(d, d, d).normalize().multiplyScalar(d) });
        points.push({ type: 'atom', pos: new THREE.Vector3(-d, -d, d).normalize().multiplyScalar(d) });
        points.push({ type: 'atom', pos: new THREE.Vector3(-d, d, -d).normalize().multiplyScalar(d) });
        points.push({ type: 'atom', pos: new THREE.Vector3(d, -d, -d).normalize().multiplyScalar(d) });
        break;
      case 'trigonal-pyramidal':
        points.push({ type: 'lonePair', pos: new THREE.Vector3(0, d, 0) });
        points.push({ type: 'atom', pos: new THREE.Vector3(0, -d*0.3, d).normalize().multiplyScalar(d) });
        points.push({ type: 'atom', pos: new THREE.Vector3(d*0.866, -d*0.3, -d*0.5).normalize().multiplyScalar(d) });
        points.push({ type: 'atom', pos: new THREE.Vector3(-d*0.866, -d*0.3, -d*0.5).normalize().multiplyScalar(d) });
        break;
      case 'bent-2':
        // Based on tetrahedron
        points.push({ type: 'lonePair', pos: new THREE.Vector3(d, d, d).normalize().multiplyScalar(d) });
        points.push({ type: 'lonePair', pos: new THREE.Vector3(-d, -d, d).normalize().multiplyScalar(d) });
        points.push({ type: 'atom', pos: new THREE.Vector3(-d, d, -d).normalize().multiplyScalar(d) });
        points.push({ type: 'atom', pos: new THREE.Vector3(d, -d, -d).normalize().multiplyScalar(d) });
        break;
      case 'trigonal-bipyramidal':
        points.push({ type: 'atom', pos: new THREE.Vector3(0, d, 0) });
        points.push({ type: 'atom', pos: new THREE.Vector3(0, -d, 0) });
        points.push({ type: 'atom', pos: new THREE.Vector3(d, 0, 0) });
        points.push({ type: 'atom', pos: new THREE.Vector3(-d*0.5, 0, d*0.866) });
        points.push({ type: 'atom', pos: new THREE.Vector3(-d*0.5, 0, -d*0.866) });
        break;
      case 'octahedral':
        points.push({ type: 'atom', pos: new THREE.Vector3(d, 0, 0) });
        points.push({ type: 'atom', pos: new THREE.Vector3(-d, 0, 0) });
        points.push({ type: 'atom', pos: new THREE.Vector3(0, d, 0) });
        points.push({ type: 'atom', pos: new THREE.Vector3(0, -d, 0) });
        points.push({ type: 'atom', pos: new THREE.Vector3(0, 0, d) });
        points.push({ type: 'atom', pos: new THREE.Vector3(0, 0, -d) });
        break;
    }
    
    return points;
  };

  const elements = getPositions();

  return (
    <group ref={groupRef}>
      {/* Central Atom */}
      <mesh>
        <sphereGeometry args={[0.8, 32, 32]} />
        <meshStandardMaterial color="#f43f5e" roughness={0.2} metalness={0.1} />
      </mesh>

      {/* Ligands & Bonds */}
      {elements.map((el, i) => {
        if (el.type === 'atom') {
          return (
            <group key={`atom-${i}`}>
              <CylinderBond start={new THREE.Vector3(0,0,0)} end={el.pos} />
              <mesh position={el.pos}>
                <sphereGeometry args={[0.5, 32, 32]} />
                <meshStandardMaterial color="#38bdf8" roughness={0.2} metalness={0.1} />
              </mesh>
            </group>
          )
        } else {
           return <LonePair key={`lone-${i}`} direction={el.pos} />
        }
      })}
    </group>
  );
};

export const VSEPRViewer: React.FC = () => {
  const [selectedShape, setSelectedShape] = useState(SHAPES[3]);

  return (
    <div className="w-full h-full flex relative">
      <div className="w-80 bg-gray-900/90 border-r border-gray-800 p-6 flex flex-col z-20 backdrop-blur overflow-y-auto">
        <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-yellow-400 to-orange-400 mb-6 flex items-center gap-2">
          <Network className="w-6 h-6 text-yellow-400" /> Molecular Geometries
        </h2>

        <p className="text-sm text-gray-400 mb-8">
          VSEPR Theory predicts molecular geometry based on the repulsion of valence electron pairs.
        </p>

        <div className="space-y-3 flex-1">
           {SHAPES.map(shape => (
              <button
                key={shape.id}
                onClick={() => setSelectedShape(shape)}
                className={`w-full p-4 text-left rounded-xl transition-all border ${selectedShape.id === shape.id ? 'bg-yellow-900/30 border-yellow-500 shadow-[0_0_15px_rgba(234,179,8,0.2)]' : 'bg-gray-950 border-gray-800 hover:border-gray-600'}`}
              >
                <div className="font-bold text-white mb-1">{shape.name}</div>
                <div className="flex gap-2 text-xs font-mono mb-2">
                   <span className="text-yellow-400">{shape.formula}</span>
                   <span className="text-gray-500">|</span>
                   <span className="text-blue-400">{shape.angle}</span>
                </div>
              </button>
           ))}
        </div>

        <div className="mt-6 bg-gray-950/80 p-4 rounded-xl border border-gray-800">
          <div className="text-xs text-gray-500 uppercase font-bold mb-1">Details</div>
          <p className="text-sm text-gray-300">{selectedShape.desc}</p>
        </div>
      </div>

      <div className="flex-1 relative">
         <Canvas camera={{ position: [0, 0, 10], fov: 45 }}>
            <color attach="background" args={['#030712']} />
            <ambientLight intensity={0.6} />
            <pointLight position={[10, 10, 10]} intensity={1.5} />
            <directionalLight position={[-10, -10, -10]} intensity={0.5} />
            <Stars radius={100} depth={50} count={3000} factor={4} saturation={0} fade speed={1} />
            
            <VSEPRScene shapeId={selectedShape.id} />

            <OrbitControls enablePan={true} enableZoom={true} enableRotate={true} />
         </Canvas>
      </div>
    </div>
  );
};
