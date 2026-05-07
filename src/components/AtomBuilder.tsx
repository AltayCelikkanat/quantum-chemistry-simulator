import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Line } from '@react-three/drei';
import * as THREE from 'three';
import { elements, ElementData } from '../data/elements';
import { Plus, Minus, AlertTriangle, ShieldCheck, Zap, FastForward, Play, Search } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

interface Nucleon {
  id: string;
  type: 'proton' | 'neutron';
  targetPos: THREE.Vector3;
  currentPos: THREE.Vector3;
  velocity: THREE.Vector3;
  status: 'entering' | 'stable' | 'decaying';
}

interface ElectronPart {
  id: string;
  shellIdx: number;
  angle: number;
  status: 'entering' | 'stable' | 'decaying';
  currentPos?: THREE.Vector3;
  velocity?: THREE.Vector3;
}

// Predict stability
function checkStability(z: number, n: number) {
  if (z === 0 && n === 0) return { stable: true, type: '' };
  if (z === 0 && n > 0) return { stable: false, type: 'beta-' }; 
  if (z > 82) return { stable: false, type: 'alpha' };
  
  if (z === 1 && n === 0) return { stable: true, type: '' }; // H-1
  if (z === 1 && n === 1) return { stable: true, type: '' }; // H-2
  if (z === 1 && n === 2) return { stable: false, type: 'beta-' }; // H-3
  if (z === 2 && n === 1) return { stable: true, type: '' }; // He-3
  if (z === 2 && n === 2) return { stable: true, type: '' }; // He-4
  if (z === 4 && n === 4) return { stable: false, type: 'alpha' }; // Be-8 -> 2 alpha
  
  let optimalN = z < 20 ? z : Math.round(z * (1 + 0.0055 * z));
  let tolerance = Math.max(1, Math.floor(z * 0.04));
  
  const magicNumbers = [2, 8, 20, 28, 50, 82, 126];
  if (magicNumbers.includes(n)) tolerance += 1;
  if (magicNumbers.includes(z)) tolerance += 1;

  const diff = n - optimalN;
  if (Math.abs(diff) <= tolerance) return { stable: true, type: '' };
  if (diff > 0) return { stable: false, type: 'beta-' };
  return { stable: false, type: 'beta+' };
}

const NucleonVisual: React.FC<{ n: Nucleon }> = ({ n }) => {
  const ref = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (!ref.current) return;
    
    if (n.status === 'entering') {
      n.currentPos.lerp(n.targetPos, 5 * delta);
      if (n.currentPos.distanceTo(n.targetPos) < 0.1) {
        n.status = 'stable';
        n.currentPos.copy(n.targetPos);
      }
    } else if (n.status === 'stable') {
      // slight jitter for realism
      n.currentPos.lerp(n.targetPos, 2 * delta);
    } else if (n.status === 'decaying') {
      n.currentPos.addScaledVector(n.velocity, delta);
    }

    ref.current.position.copy(n.currentPos);
  });

  return (
    <mesh ref={ref} position={n.currentPos}>
      <sphereGeometry args={[0.2, 16, 16]} />
      <meshStandardMaterial 
        color={n.type === 'proton' ? '#ef4444' : '#3b82f6'} 
        roughness={0.5} 
        emissive={n.status === 'decaying' ? '#ffffff' : '#000000'}
        emissiveIntensity={n.status === 'decaying' ? 2 : 0}
      />
    </mesh>
  );
};

const NucleusVisual: React.FC<{ nucleons: Nucleon[] }> = ({ nucleons }) => {
  const groupRef = useRef<THREE.Group>(null);
  
  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.2;
      groupRef.current.rotation.x += delta * 0.1;
    }
  });

  return (
    <group ref={groupRef}>
      {nucleons.map(n => (
        <NucleonVisual key={n.id} n={n} />
      ))}
    </group>
  );
};

const ElectronVisual: React.FC<{ el: ElectronPart }> = ({ el }) => {
  const ref = useRef<THREE.Mesh>(null);
  const angleRef = useRef(el.angle);
  const shellRadius = 2 + el.shellIdx * 1.2;
  const inclination = (el.shellIdx % 2 === 0 ? 1 : -1) * (el.shellIdx * 0.5) + (el.angle % 1);
  const speed = 1.5 - el.shellIdx * 0.1;

  useFrame((_, delta) => {
    if (!ref.current) return;
    
    if (el.status === 'decaying' && el.currentPos && el.velocity) {
      el.currentPos.addScaledVector(el.velocity, delta);
      ref.current.position.copy(el.currentPos);
      return;
    }

    angleRef.current += speed * delta;
    
    const x = Math.cos(angleRef.current) * shellRadius;
    const z = Math.sin(angleRef.current) * shellRadius;
    const y = Math.sin(angleRef.current + el.angle) * shellRadius * Math.sin(inclination);
    
    ref.current.position.set(x, y, z);
    if(el.status === 'entering' && el.currentPos) {
       el.status = 'stable';
    } else {
       el.currentPos = ref.current.position.clone();
    }
  });

  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.08, 16, 16]} />
      <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={2} />
    </mesh>
  );
};

const ElectronShells: React.FC<{ count: number, electrons: ElectronPart[] }> = ({ electrons }) => {
  const maxCapacities = [2, 8, 18, 32, 32, 18, 8];
  
  // Create shell visual rings
  const shells = useMemo(() => {
     let temp = electrons.length;
     let c = 0;
     while(temp > 0) {
        temp -= maxCapacities[c] || 32;
        c++;
     }
     return c === 0 ? 1 : c;
  }, [electrons.length]);

  return (
    <group>
      {Array.from({length: shells}).map((_, i) => {
        const radius = 2 + i * 1.2;
        const pts = [];
        for (let j = 0; j <= 64; j++) {
          const angle = (j / 64) * Math.PI * 2;
          pts.push(new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius));
        }
        return <Line key={i} points={pts} color="#444444" lineWidth={1} transparent opacity={0.3} />;
      })}
      
      {electrons.map(e => <ElectronVisual key={e.id} el={e} />)}
    </group>
  );
};

export const AtomBuilder: React.FC = () => {
  const [protons, setProtons] = useState(1); // Hydrogen
  const [neutrons, setNeutrons] = useState(0); 
  const [electrons, setElectrons] = useState(1);

  const [nucleonsList, setNucleonsList] = useState<Nucleon[]>([]);
  const [electronsList, setElectronsList] = useState<ElectronPart[]>([]);

  // Calculate generic element data
  const elementData = useMemo(() => elements.find(e => e.atomicNumber === protons) || null, [protons]);
  const charge = protons - electrons;
  const massNumber = protons + neutrons;
  const stability = checkStability(protons, neutrons);

  const loadElement = (el: ElementData) => {
    setProtons(el.atomicNumber);
    setNeutrons(Math.round(el.atomicMass) - el.atomicNumber);
    setElectrons(el.atomicNumber);
  };

  // Re-layout nucleus targets safely
  const calculateTargets = (count: number) => {
    const targets: THREE.Vector3[] = [];
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - 2 * (i + 0.5) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 0.35 * Math.cbrt(Math.max(count, 1) / 2) * (0.8 + Math.random() * 0.4);
      targets.push(new THREE.Vector3(
        r * Math.sin(phi) * Math.cos(theta), 
        r * Math.sin(phi) * Math.sin(theta), 
        r * Math.cos(phi)
      ));
    }
    return targets;
  };

  // Sync state cleanly
  useEffect(() => {
    setNucleonsList(prev => {
       const next = [...prev];
       const currentP = next.filter(n => n.type === 'proton' && n.status !== 'decaying');
       const currentN = next.filter(n => n.type === 'neutron' && n.status !== 'decaying');
       
       // Add or remove protons
       if (currentP.length < protons) {
         for(let i=0; i<protons - currentP.length; i++) {
           next.push({
             id: uuidv4(), type: 'proton', status: 'entering',
             currentPos: new THREE.Vector3(10 * (Math.random()-0.5), 10, 10 * (Math.random()-0.5)),
             targetPos: new THREE.Vector3(), velocity: new THREE.Vector3()
           });
         }
       } else if (currentP.length > protons) {
         let diff = currentP.length - protons;
         for (let i = next.length - 1; i >= 0 && diff > 0; i--) {
           if (next[i].type === 'proton' && next[i].status !== 'decaying') {
              next.splice(i, 1);
              diff--;
           }
         }
       }

       // Add or remove neutrons
       if (currentN.length < neutrons) {
         for(let i=0; i<neutrons - currentN.length; i++) {
           next.push({
             id: uuidv4(), type: 'neutron', status: 'entering',
             currentPos: new THREE.Vector3(10 * (Math.random()-0.5), 10, 10 * (Math.random()-0.5)),
             targetPos: new THREE.Vector3(), velocity: new THREE.Vector3()
           });
         }
       } else if (currentN.length > neutrons) {
         let diff = currentN.length - neutrons;
         for (let i = next.length - 1; i >= 0 && diff > 0; i--) {
           if (next[i].type === 'neutron' && next[i].status !== 'decaying') {
              next.splice(i, 1);
              diff--;
           }
         }
       }

       // Clean up old decayed particles
       const filtered = next.filter(n => n.status !== 'decaying' || n.currentPos.length() < 30);

       // Reassign targets for stable/entering
       const active = filtered.filter(n => n.status !== 'decaying');
       const targets = calculateTargets(active.length);
       active.forEach((n, i) => {
         n.targetPos.copy(targets[i]);
       });

       return filtered;
    });
  }, [protons, neutrons]);

  useEffect(() => {
     setElectronsList(prev => {
        const next = [...prev].filter(e => e.status !== 'decaying' || (e.currentPos && e.currentPos.length() < 30));
        const currentE = next.filter(e => e.status !== 'decaying');
        
        if (currentE.length < electrons) {
           let eCount = currentE.length;
           const maxCapacities = [2, 8, 18, 32, 32, 18, 8];
           
           for(let i=0; i<electrons - currentE.length; i++) {
              // find shell
              let temp = eCount;
              let sIdx = 0;
              while(temp >= (maxCapacities[sIdx] || 32)) {
                 temp -= maxCapacities[sIdx] || 32;
                 sIdx++;
              }
              next.push({
                 id: uuidv4(),
                 shellIdx: sIdx,
                 angle: Math.random() * Math.PI * 2,
                 status: 'entering',
                 currentPos: new THREE.Vector3(0, 10, 0),
                 velocity: new THREE.Vector3()
              });
              eCount++;
           }
        } else if (currentE.length > electrons) {
           let diff = currentE.length - electrons;
           for(let i = next.length - 1; i >= 0 && diff > 0; i--) {
              if (next[i].status !== 'decaying') {
                 next.splice(i, 1);
                 diff--;
              }
           }
        }
        return next;
     });
  }, [electrons]);

  const triggerDecay = () => {
     if (stability.stable) return;

     if (stability.type === 'alpha') {
        const nVec = new THREE.Vector3((Math.random()-0.5)*20, (Math.random()-0.5)*20, (Math.random()-0.5)*20).normalize().multiplyScalar(15);
        setNucleonsList(prev => {
           const next = [...prev];
           let pRem = 2, nRem = 2;
           for(let i=next.length-1; i>=0; i--) {
              if (next[i].status !== 'decaying') {
                 if (next[i].type === 'proton' && pRem > 0) {
                    next[i].status = 'decaying'; next[i].velocity = nVec.clone().add(new THREE.Vector3(Math.random(), Math.random(), Math.random()));
                    pRem--;
                 }
                 if (next[i].type === 'neutron' && nRem > 0) {
                    next[i].status = 'decaying'; next[i].velocity = nVec.clone().add(new THREE.Vector3(Math.random(), Math.random(), Math.random()));
                    nRem--;
                 }
              }
           }
           return next;
        });
        setProtons(p => Math.max(0, p - 2));
        setNeutrons(n => Math.max(0, n - 2));
        // Electrons fall down eventually but physically atoms become ions
     } 
     else if (stability.type === 'beta-') {
        // Neutron -> Proton + Electron + Antineutrino
        setNeutrons(n => Math.max(0, n - 1));
        setProtons(p => p + 1);
        
        // Emitted electron (fast) flies away from nucleus
        setElectronsList(prev => [
           ...prev,
           { id: uuidv4(), shellIdx: 0, angle: 0, status: 'decaying', currentPos: new THREE.Vector3(), velocity: new THREE.Vector3((Math.random()-0.5)*30, (Math.random()-0.5)*30, (Math.random()-0.5)*30) }
        ]);
     }
     else if (stability.type === 'beta+') {
        // Proton -> Neutron + Positron
        setProtons(p => Math.max(0, p - 1));
        setNeutrons(n => n + 1);
        // We just pretend a positron flies out as a blue electron
     }
  };

  return (
    <div className="w-full h-full relative flex">
      {/* Sidebar Controls */}
      <div className="w-80 bg-gray-900/90 border-r border-gray-800 p-6 flex flex-col z-20 overflow-y-auto backdrop-blur">
        <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400 mb-6">Atom Builder</h2>
        
        <div className="mb-6">
           <label className="text-xs text-gray-500 uppercase font-bold mb-2 block">Load Element Preset</label>
           <select 
             className="w-full bg-gray-950 border border-gray-800 p-2 rounded-lg text-white outline-none focus:border-blue-500 transition-colors"
             onChange={(e) => {
               const el = elements.find(el => el.atomicNumber === parseInt(e.target.value));
               if (el) loadElement(el);
             }}
             value={elementData?.atomicNumber || ''}
           >
             <option value="" disabled>Select an element...</option>
             {elements.map(el => (
               <option key={el.atomicNumber} value={el.atomicNumber}>
                 {el.atomicNumber} - {el.name} ({el.symbol})
               </option>
             ))}
           </select>
        </div>

        <div className="bg-gray-950 p-4 rounded-xl border border-gray-800 mb-6 flex items-center justify-between">
           <div>
              <div className="text-4xl font-mono font-bold">{elementData ? elementData.symbol : '?'}</div>
              <div className="text-gray-400 text-sm">{elementData ? elementData.name : 'Unknown'}</div>
           </div>
           <div className="text-right">
              <div className="text-sm text-gray-500">Atomic Mass: <span className="text-white font-mono">{massNumber}</span></div>
              <div className="text-sm text-gray-500">Net Charge: <span className="text-white font-mono">{charge > 0 ? '+' : ''}{charge !== 0 ? charge : '0'}</span></div>
           </div>
        </div>

        <div className={`p-3 rounded-lg mb-6 flex items-center gap-3 border ${stability.stable ? 'bg-green-900/30 border-green-800 text-green-400' : 'bg-red-900/30 border-red-800 text-red-400'}`}>
           {stability.stable ? <ShieldCheck className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6" />}
           <div>
              <div className="font-bold">{stability.stable ? 'Stable Isotope' : 'Unstable (Radioactive)'}</div>
              {!stability.stable && <div className="text-xs opacity-80 capitalize">Dominant decay: {stability.type}</div>}
           </div>
        </div>

        {!stability.stable && (
           <button 
             onClick={triggerDecay}
             className="w-full mb-6 bg-red-600 hover:bg-red-500 text-white font-bold py-3 px-4 rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all transform hover:scale-105 active:scale-95"
           >
             <Zap className="w-5 h-5" /> Trigger {stability.type} Decay
           </button>
        )}

        <div className="space-y-6 flex-1">
           {/* Protons */}
           <div>
              <div className="flex justify-between items-center mb-2">
                 <span className="font-medium text-red-400">Protons (Z)</span>
                 <span className="font-mono text-red-300 bg-red-900/50 px-2 py-1 rounded">{protons}</span>
              </div>
              <div className="flex bg-gray-950 rounded-lg overflow-hidden border border-gray-800">
                 <button onClick={() => setProtons(Math.max(0, protons - 1))} className="flex-1 hover:bg-gray-800 p-2 flex justify-center"><Minus className="w-4 h-4 text-gray-400"/></button>
                 <button onClick={() => setProtons(protons + 1)} className="flex-1 hover:bg-gray-800 p-2 flex justify-center border-l border-gray-800"><Plus className="w-4 h-4 text-gray-400"/></button>
              </div>
           </div>

           {/* Neutrons */}
           <div>
              <div className="flex justify-between items-center mb-2">
                 <span className="font-medium text-blue-400">Neutrons (N)</span>
                 <span className="font-mono text-blue-300 bg-blue-900/50 px-2 py-1 rounded">{neutrons}</span>
              </div>
              <div className="flex bg-gray-950 rounded-lg overflow-hidden border border-gray-800">
                 <button onClick={() => setNeutrons(Math.max(0, neutrons - 1))} className="flex-1 hover:bg-gray-800 p-2 flex justify-center"><Minus className="w-4 h-4 text-gray-400"/></button>
                 <button onClick={() => setNeutrons(neutrons + 1)} className="flex-1 hover:bg-gray-800 p-2 flex justify-center border-l border-gray-800"><Plus className="w-4 h-4 text-gray-400"/></button>
              </div>
           </div>

           {/* Electrons */}
           <div>
              <div className="flex justify-between items-center mb-2">
                 <span className="font-medium text-yellow-400">Electrons (e⁻)</span>
                 <span className="font-mono text-yellow-300 bg-yellow-900/50 px-2 py-1 rounded">{electrons}</span>
              </div>
              <div className="flex bg-gray-950 rounded-lg overflow-hidden border border-gray-800">
                 <button onClick={() => setElectrons(Math.max(0, electrons - 1))} className="flex-1 hover:bg-gray-800 p-2 flex justify-center"><Minus className="w-4 h-4 text-gray-400"/></button>
                 <button onClick={() => setElectrons(electrons + 1)} className="flex-1 hover:bg-gray-800 p-2 flex justify-center border-l border-gray-800"><Plus className="w-4 h-4 text-gray-400"/></button>
              </div>
              <div className="mt-2 text-right">
                <button
                  onClick={() => setElectrons(protons)}
                  className="text-xs text-blue-400 hover:text-blue-300 underline"
                >
                  Neutralize Atom
                </button>
              </div>
           </div>
        </div>
      </div>

      <div className="flex-1 relative">
         <Canvas camera={{ position: [0, 5, 20], fov: 45 }}>
            <color attach="background" args={['#030712']} />
            <ambientLight intensity={0.5} />
            <pointLight position={[10, 10, 10]} intensity={1} />
            <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
            
            <NucleusVisual nucleons={nucleonsList} />
            <ElectronShells count={electronsList.length} electrons={electronsList} />
            
            <OrbitControls enablePan={true} enableZoom={true} enableRotate={true} />
         </Canvas>
      </div>
    </div>
  );
};
