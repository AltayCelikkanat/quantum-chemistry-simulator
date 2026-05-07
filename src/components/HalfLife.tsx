import React, { useState, useEffect, useRef } from 'react';
import { Timer, RefreshCw, Activity } from 'lucide-react';
import { elements } from '../data/elements';

const ISOTOPES = [
  { name: 'Carbon-14', hl: 5730, symbol: 'C', unit: 'years' },
  { name: 'Uranium-238', hl: 4.468e9, symbol: 'U', unit: 'years' },
  { name: 'Iodine-131', hl: 8.02, symbol: 'I', unit: 'days' },
  { name: 'Radon-222', hl: 3.8, symbol: 'Rn', unit: 'days' },
  { name: 'Francium-223', hl: 22, symbol: 'Fr', unit: 'minutes' },
];

export const HalfLife: React.FC = () => {
  const [selectedIsotope, setSelectedIsotope] = useState(ISOTOPES[0]);
  const [particles, setParticles] = useState<{ id: number, decayed: boolean }[]>([]);
  const [playing, setPlaying] = useState(false);
  const [timePassed, setTimePassed] = useState(0); // in terms of selected unit
  
  const totalParticles = 400; // 20x20 grid
  
  // Animation loop ref
  const reqRef = useRef<number | null>(null);
  const lastUpdateRef = useRef<number>(0);

  // Initialize
  const reset = () => {
    setPlaying(false);
    setTimePassed(0);
    const initial = [];
    for (let i = 0; i < totalParticles; i++) {
       initial.push({ id: i, decayed: false });
    }
    setParticles(initial);
  };

  useEffect(() => {
    reset();
  }, [selectedIsotope]);

  // Simulation loop
  useEffect(() => {
    if (!playing) {
       if (reqRef.current) cancelAnimationFrame(reqRef.current);
       return;
    }

    const animate = (time: number) => {
       if (lastUpdateRef.current === 0) lastUpdateRef.current = time;
       const dt = Math.min((time - lastUpdateRef.current) / 1000, 0.1); // seconds
       lastUpdateRef.current = time;

       // How many simulation units pass per real second?
       // Let's make 1 half-life take 5 real seconds.
       const simUnitsPerSecond = selectedIsotope.hl / 5;
       const dSimTime = dt * simUnitsPerSecond;

       setTimePassed(prev => {
          const newTime = prev + dSimTime;
          
          // Calculate decay probability based on dt
          // N(t) = N0 * (1/2)^(t / t_half)
          // P(decay in dt) = 1 - (1/2)^(dt / t_half)
          const pDecay = 1 - Math.pow(0.5, dSimTime / selectedIsotope.hl);
          
          setParticles(currentParticles => {
            let changed = false;
            const newParticles = currentParticles.map(p => {
               if (!p.decayed && Math.random() < pDecay) {
                 changed = true;
                 return { ...p, decayed: true };
               }
               return p;
            });
            return changed ? newParticles : currentParticles;
          });

          return newTime;
       });
       
       reqRef.current = requestAnimationFrame(animate);
    };

    reqRef.current = requestAnimationFrame(animate);
    return () => {
       if (reqRef.current) cancelAnimationFrame(reqRef.current);
    };
  }, [playing, selectedIsotope]);

  const activeCount = particles.filter(p => !p.decayed).length;
  const decayedCount = totalParticles - activeCount;

  return (
    <div className="w-full h-full flex flex-col p-8 bg-gray-950 overflow-y-auto">
      <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-amber-400 to-orange-400 mb-8 flex items-center gap-3">
        <Activity className="w-8 h-8 text-amber-500" /> Half-Life & Radioactive Decay
      </h2>

      <p className="max-w-3xl text-gray-400 mb-10 text-lg">
        The half-life of a radioactive isotope is the time required for half of the atomic nuclei in a sample to decay. 
        It is a quantum mechanical process governed by probability.
      </p>

      <div className="flex flex-col lg:flex-row gap-8">
        <div className="w-full lg:w-80 shrink-0">
          <label className="text-sm text-gray-500 uppercase font-bold mb-2 block">Select Isotope</label>
          <div className="space-y-2 mb-8">
             {ISOTOPES.map(iso => (
               <button
                 key={iso.name}
                 onClick={() => setSelectedIsotope(iso)}
                 className={`w-full p-3 text-left rounded-xl transition-all border ${selectedIsotope.name === iso.name ? 'bg-amber-900/30 border-amber-500 text-amber-300 shadow-lg' : 'bg-gray-900 border-gray-800 text-gray-400 hover:text-white'}`}
               >
                 <div className="font-bold">{iso.name}</div>
                 <div className="text-xs font-mono opacity-75">T½ = {iso.hl} {iso.unit}</div>
               </button>
             ))}
          </div>

          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
             <div className="text-gray-400 text-sm font-bold uppercase mb-4">Simulation Controls</div>
             
             <div className="flex gap-4">
                <button 
                  onClick={() => setPlaying(!playing)}
                  className={`flex-1 py-3 rounded-xl font-bold transition-colors ${playing ? 'bg-red-500/20 text-red-500 border border-red-500' : 'bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-500'}`}
                >
                  {playing ? 'Pause' : 'Start Simulation'}
                </button>
                <button 
                  onClick={reset}
                  className="px-4 bg-gray-800 hover:bg-gray-700 text-white rounded-xl transition-colors border border-gray-700"
                >
                  <RefreshCw className="w-5 h-5" />
                </button>
             </div>
             
             <div className="mt-6 flex flex-col gap-1 items-center bg-gray-950 p-4 border border-gray-800 rounded-xl">
                 <Timer className="w-6 h-6 text-gray-400 mb-2" />
                 <div className="text-2xl font-mono text-white">
                   {timePassed >= 1000 ? timePassed.toExponential(2) : timePassed.toFixed(2)}
                 </div>
                 <div className="text-gray-500 uppercase font-bold text-xs">{selectedIsotope.unit} passed</div>
             </div>
          </div>
        </div>

        <div className="flex-1 flex flex-col gap-6">
           <div className="grid grid-cols-2 gap-4">
               <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 text-center">
                   <div className="text-3xl font-mono text-amber-400 font-bold mb-1">{activeCount}</div>
                   <div className="text-sm font-bold text-gray-500 uppercase">Active Nuclei</div>
               </div>
               <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 text-center">
                   <div className="text-3xl font-mono text-gray-600 font-bold mb-1">{decayedCount}</div>
                   <div className="text-sm font-bold text-gray-500 uppercase">Decayed (Stable)</div>
               </div>
           </div>

           <div className="flex-1 bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-2xl flex flex-col items-center justify-center min-h-[400px]">
              <div 
                 className="grid gap-[2px] w-full max-w-[500px] aspect-square"
                 style={{ gridTemplateColumns: 'repeat(20, minmax(0, 1fr))' }}
              >
                  {particles.map((p) => (
                    <div 
                      key={p.id}
                      className={`w-full h-full rounded-[2px] transition-colors duration-500 ${p.decayed ? 'bg-gray-800 shadow-inner' : 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.6)]'}`}
                    />
                  ))}
              </div>
           </div>

           <div className="relative h-4 bg-gray-800 rounded-full overflow-hidden">
               <div 
                 className="absolute top-0 left-0 bottom-0 bg-amber-500 transition-all duration-300"
                 style={{ width: `${(activeCount / totalParticles) * 100}%` }}
               />
               <div className="absolute inset-0 flex justify-center items-center text-[10px] font-bold text-white mix-blend-difference">
                 {((activeCount / totalParticles) * 100).toFixed(1)}% Active
               </div>
           </div>
        </div>
      </div>
    </div>
  );
};
