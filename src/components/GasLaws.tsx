import React, { useState, useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { Wind, Gauge, Maximize2, Thermometer } from 'lucide-react';

const GAS_COUNT = 300;

const GasContainer: React.FC<{ volume: number, temperature: number }> = ({ volume, temperature }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  
  // physics state
  const particles = useMemo(() => {
    const list = [];
    for (let i = 0; i < GAS_COUNT; i++) {
       list.push({
         pos: new THREE.Vector3((Math.random() - 0.5) * volume, (Math.random() - 0.5) * volume, (Math.random() - 0.5) * volume),
         vel: new THREE.Vector3((Math.random() - 0.5), (Math.random() - 0.5), (Math.random() - 0.5)).normalize()
       });
    }
    return list;
  }, []); // Note: not recreating particles when volume changes to maintain simulation

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    
    // Limits
    const bound = volume / 2;
    const speed = (temperature / 300) * 15 * delta;

    particles.forEach((p, i) => {
       p.pos.add(p.vel.clone().multiplyScalar(speed));

       // Bounce
       if (p.pos.x > bound) { p.pos.x = bound; p.vel.x *= -1; }
       if (p.pos.x < -bound) { p.pos.x = -bound; p.vel.x *= -1; }
       if (p.pos.y > bound) { p.pos.y = bound; p.vel.y *= -1; }
       if (p.pos.y < -bound) { p.pos.y = -bound; p.vel.y *= -1; }
       if (p.pos.z > bound) { p.pos.z = bound; p.vel.z *= -1; }
       if (p.pos.z < -bound) { p.pos.z = -bound; p.vel.z *= -1; }

       dummy.position.copy(p.pos);
       dummy.updateMatrix();
       meshRef.current!.setMatrixAt(i, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh ref={meshRef} args={[undefined, undefined, GAS_COUNT]}>
        <sphereGeometry args={[0.3, 16, 16]} />
        <meshPhysicalMaterial color="#38bdf8" roughness={0.2} metalness={0.1} transmission={0.9} />
      </instancedMesh>
      
      {/* Box */}
      <mesh>
        <boxGeometry args={[volume, volume, volume]} />
        <meshBasicMaterial color="#ffffff" wireframe transparent opacity={0.2} />
      </mesh>
    </group>
  );
};

export const GasLaws: React.FC = () => {
  const [temperature, setTemperature] = useState(300); // Kelvin
  const [volume, setVolume] = useState(10); // arbitrary unit

  // Ideal gas law approximation P = nRT / V.  We use constants to normalize it to ~1.0 atm for standard
  const R = 0.0821; 
  // Fake mole count to make the numbers look nice at T=300, V=10 -> P ~ 1.0 atm
  const n = (1.0 * 10) / (R * 300);
  
  const pressure = (n * R * temperature) / volume;

  return (
    <div className="w-full h-full flex relative">
      <div className="w-80 bg-gray-900/90 border-r border-gray-800 p-6 flex flex-col z-20 backdrop-blur overflow-y-auto">
        <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-400 mb-6 flex items-center gap-2">
          <Wind className="w-6 h-6 text-blue-400" /> Ideal Gas Law
        </h2>

        <p className="text-sm text-gray-400 mb-8">
          The Ideal Gas Law (PV = nRT) describes the behavior of an ideal gas. 
          Observe how changing Temperature (kinetic energy) and Volume alters Pressure.
        </p>

        <div className="bg-gray-950 border border-gray-800 rounded-xl p-6 mb-8 flex flex-col items-center justify-center relative overflow-hidden shadow-2xl">
           <div className="absolute top-0 w-full h-1 bg-gradient-to-r from-green-400 to-red-500"></div>
           <Gauge className="w-10 h-10 text-gray-400 mb-4" />
           <div className="text-xs text-gray-500 uppercase font-bold mb-1">Pressure (P)</div>
           <div className="text-4xl font-mono font-bold text-white flex items-baseline gap-2">
             {pressure.toFixed(2)} <span className="text-lg text-blue-400">atm</span>
           </div>
           
           <div className="w-full bg-gray-900 h-2 mt-6 rounded-full overflow-hidden">
             <div 
               className="h-full bg-blue-500 transition-all" 
               style={{ width: `${Math.min(100, (pressure / 3) * 100)}%`, backgroundColor: pressure > 2 ? '#ef4444' : '#3b82f6' }}
             ></div>
           </div>
        </div>

        <div className="space-y-8 flex-1">
          <div>
            <div className="flex items-center justify-between mb-4">
              <label className="text-sm font-bold text-gray-300 flex items-center gap-2">
                 <Thermometer className="w-4 h-4 text-orange-400" /> Temperature (T)
              </label>
              <span className="font-mono text-orange-400 bg-orange-400/10 px-2 py-1 rounded">{temperature} K</span>
            </div>
            <input 
              type="range" 
              min="50" max="1000" 
              className="w-full accent-orange-500 h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer"
              value={temperature}
              onChange={(e) => setTemperature(parseFloat(e.target.value))}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-4">
              <label className="text-sm font-bold text-gray-300 flex items-center gap-2">
                 <Maximize2 className="w-4 h-4 text-purple-400" /> Volume (V)
              </label>
              <span className="font-mono text-purple-400 bg-purple-400/10 px-2 py-1 rounded">{volume} L</span>
            </div>
            <input 
              type="range" 
              min="5" max="25" 
              className="w-full accent-purple-500 h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer"
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
            />
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-800">
           <div className="flex justify-between items-center text-xs text-gray-500 mb-2">
              <span className="font-bold">Boyle's Law:</span>
              <span>P ∝ 1/V</span>
           </div>
           <div className="flex justify-between items-center text-xs text-gray-500 mb-2">
              <span className="font-bold">Charles's Law:</span>
              <span>V ∝ T</span>
           </div>
           <div className="flex justify-between items-center text-xs text-gray-500">
              <span className="font-bold">Gay-Lussac's:</span>
              <span>P ∝ T</span>
           </div>
        </div>
      </div>

      <div className="flex-1 relative">
         <Canvas camera={{ position: [0, 5, 30], fov: 45 }}>
            <color attach="background" args={['#030712']} />
            <ambientLight intensity={1} />
            <pointLight position={[20, 20, 20]} intensity={1} />
            
            <GasContainer volume={volume} temperature={temperature} />

            <OrbitControls enablePan={true} enableZoom={true} enableRotate={true} />
         </Canvas>
      </div>
    </div>
  );
};
