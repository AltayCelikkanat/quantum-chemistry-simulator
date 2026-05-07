import React, { useRef, useState, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { Droplets, Flame, Snowflake, Wind } from 'lucide-react';

const COUNT = 150;
const BOUNDS = 8; // Box size

const MatterScene: React.FC<{ temperature: number }> = ({ temperature }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  
  // Physics state
  const particles = useMemo(() => {
    const list = [];
    const spacing = 1.5;
    const offset = Math.cbrt(COUNT) * spacing / 2;
    let i = 0;
    
    for (let x = 0; x < 6 && i < COUNT; x++) {
      for (let y = 0; y < 6 && i < COUNT; y++) {
        for (let z = 0; z < 6 && i < COUNT; z++) {
          const gridPos = new THREE.Vector3(x * spacing - offset, y * spacing - offset + 5, z * spacing - offset);
          list.push({
            gridPos: gridPos.clone(),
            pos: gridPos.clone().add(new THREE.Vector3(Math.random()-0.5, Math.random()-0.5, Math.random()-0.5)),
            vel: new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(0.1)
          });
          i++;
        }
      }
    }
    return list;
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((_, delta) => {
    if (!meshRef.current) return;

    // Normalize temp 0-1000 to 0.0 - 1.0 logic
    // 0-300: Solid, 300-600: Liquid, 600-1000: Gas
    const t = temperature / 1000;
    
    particles.forEach((p, i) => {
      // Apply temperature-based velocity additions
      p.vel.add(new THREE.Vector3((Math.random() - 0.5) * t, (Math.random() - 0.5) * t, (Math.random() - 0.5) * t).multiplyScalar(delta * 20));

      if (temperature < 200) {
         // Solid: strongly pulled back to grid positions
         const spring = p.gridPos.clone().sub(p.pos).multiplyScalar(delta * 10);
         p.vel.add(spring);
         p.vel.multiplyScalar(0.8); // High friction
      } else if (temperature < 500) {
         // Liquid: Gravity applies, loose bonds
         p.vel.y -= delta * 15; // Gravity
         // Weak attraction to center bottom
         p.vel.add(new THREE.Vector3(0, -BOUNDS, 0).sub(p.pos).normalize().multiplyScalar(delta * 2));
         p.vel.multiplyScalar(0.95); // Fluid friction
      } else {
         // Gas: No gravity, pure bouncing
         p.vel.multiplyScalar(1.0); // No friction
      }

      // Max velocity cap based on temp
      const speedLimit = 0.5 + t * 5;
      if (p.vel.length() > speedLimit) {
        p.vel.normalize().multiplyScalar(speedLimit);
      }

      p.pos.add(p.vel);

      // Boundaries collision
      const bounce = 0.8;
      if (p.pos.y < -BOUNDS) { p.pos.y = -BOUNDS; p.vel.y *= -bounce; }
      if (p.pos.y > BOUNDS) { p.pos.y = BOUNDS; p.vel.y *= -bounce; }
      if (p.pos.x < -BOUNDS) { p.pos.x = -BOUNDS; p.vel.x *= -bounce; }
      if (p.pos.x > BOUNDS) { p.pos.x = BOUNDS; p.vel.x *= -bounce; }
      if (p.pos.z < -BOUNDS) { p.pos.z = -BOUNDS; p.vel.z *= -bounce; }
      if (p.pos.z > BOUNDS) { p.pos.z = BOUNDS; p.vel.z *= -bounce; }

      // Update instance matrix
      dummy.position.copy(p.pos);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  // Color by temp
  const color = new THREE.Color();
  if (temperature < 200) color.setHex(0x3b82f6); // blue
  else if (temperature < 500) color.setHex(0x10b981); // green/liquid
  else color.setHex(0xef4444); // red/gas

  return (
    <group>
      <instancedMesh ref={meshRef} args={[undefined, undefined, COUNT]}>
        <sphereGeometry args={[0.6, 16, 16]} />
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.2} />
      </instancedMesh>
      
      {/* Container Box */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[BOUNDS*2+1, BOUNDS*2+1, BOUNDS*2+1]} />
        <meshBasicMaterial color="#ffffff" wireframe transparent opacity={0.1} />
      </mesh>
    </group>
  );
};

export const StatesOfMatter: React.FC = () => {
  const [temperature, setTemperature] = useState<number>(50); // 0 to 1000

  let stateLabel = 'Solid';
  let StateIcon = Snowflake;
  if (temperature >= 500) { stateLabel = 'Gas'; StateIcon = Wind; }
  else if (temperature >= 200) { stateLabel = 'Liquid'; StateIcon = Droplets; }

  return (
    <div className="w-full h-full flex relative">
      <div className="w-80 bg-gray-900/90 border-r border-gray-800 p-6 flex flex-col z-20 backdrop-blur">
        <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-400 mb-6 flex items-center gap-2">
          <Droplets className="w-6 h-6 text-cyan-400" /> Phase Changes
        </h2>

        <p className="text-sm text-gray-400 mb-8">
          Observe how thermal energy (temperature) affects intermolecular bonds, driving phase transitions from solid to liquid to gas.
        </p>

        <div className="bg-gray-950 border border-gray-800 p-4 rounded-xl mb-8 flex items-center gap-4">
           <StateIcon className={`w-8 h-8 ${temperature < 200 ? 'text-blue-400' : temperature < 500 ? 'text-green-400' : 'text-red-400'}`} />
           <div>
             <div className="text-xs text-gray-500 font-bold uppercase">Current Phase</div>
             <div className="text-xl font-bold text-white">{stateLabel}</div>
           </div>
        </div>

        <div className="space-y-4 flex-1">
          <div className="flex items-center justify-between">
            <label className="text-sm font-bold text-gray-300">Temperature (Heat)</label>
            <span className="font-mono text-orange-400">{temperature} K</span>
          </div>
          <input 
            type="range" 
            min="0" max="1000" 
            className="w-full accent-orange-500 h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer"
            value={temperature}
            onChange={(e) => setTemperature(parseFloat(e.target.value))}
          />
          <div className="flex justify-between text-xs text-gray-500 font-mono">
            <span>0 K</span>
            <span>1000 K</span>
          </div>
        </div>
      </div>

      <div className="flex-1 relative">
         <Canvas camera={{ position: [0, 5, 25], fov: 45 }}>
            <color attach="background" args={['#030712']} />
            <ambientLight intensity={0.5} />
            <pointLight position={[20, 20, 20]} intensity={1} />
            <Stars radius={100} depth={50} count={3000} factor={4} saturation={0} fade speed={1} />
            
            <MatterScene temperature={temperature} />

            <OrbitControls enablePan={true} enableZoom={true} enableRotate={true} />
         </Canvas>
      </div>
    </div>
  );
};
