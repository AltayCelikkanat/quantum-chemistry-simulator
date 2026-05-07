import React, { useState, useMemo } from 'react';
import { AlignLeft, ArrowDown, ArrowUp } from 'lucide-react';
import { elements } from '../data/elements';

// Aufbau principle energy ordering
const AUFBAU_ORDER = [
  { subshell: '1s', n: 1, l: 0, cap: 2 },
  { subshell: '2s', n: 2, l: 0, cap: 2 },
  { subshell: '2p', n: 2, l: 1, cap: 6 },
  { subshell: '3s', n: 3, l: 0, cap: 2 },
  { subshell: '3p', n: 3, l: 1, cap: 6 },
  { subshell: '4s', n: 4, l: 0, cap: 2 },
  { subshell: '3d', n: 3, l: 2, cap: 10 },
  { subshell: '4p', n: 4, l: 1, cap: 6 },
  { subshell: '5s', n: 5, l: 0, cap: 2 },
  { subshell: '4d', n: 4, l: 2, cap: 10 },
  { subshell: '5p', n: 5, l: 1, cap: 6 },
  { subshell: '6s', n: 6, l: 0, cap: 2 },
  { subshell: '4f', n: 4, l: 3, cap: 14 },
  { subshell: '5d', n: 5, l: 2, cap: 10 },
  { subshell: '6p', n: 6, l: 1, cap: 6 },
  { subshell: '7s', n: 7, l: 0, cap: 2 },
  { subshell: '5f', n: 5, l: 3, cap: 14 },
  { subshell: '6d', n: 6, l: 2, cap: 10 },
  { subshell: '7p', n: 7, l: 1, cap: 6 }
];

export const ElectronConfig: React.FC = () => {
  const [selectedEl, setSelectedEl] = useState(elements[5]); // Carbon

  const configuration = useMemo(() => {
    let remaining = selectedEl.atomicNumber;
    const config = [];
    
    // Simplistic fill (no exceptions like Cr/Cu)
    for (const shell of AUFBAU_ORDER) {
      if (remaining <= 0) break;
      const amount = Math.min(shell.cap, remaining);
      config.push({ ...shell, electrons: amount });
      remaining -= amount;
    }
    return config;
  }, [selectedEl.atomicNumber]);

  return (
    <div className="w-full h-full flex flex-col p-8 bg-gray-950 overflow-y-auto">
      <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-teal-400 mb-8 flex items-center gap-3">
        <AlignLeft className="w-8 h-8 text-emerald-400" /> Electron Configurations
      </h2>

      <p className="max-w-3xl text-gray-400 mb-10 text-lg">
        The Aufbau Principle dictates that electrons fill lower-energy atomic orbitals before filling higher-energy ones. 
        Hund's Rule and the Pauli Exclusion Principle govern orbital pairing.
      </p>

      <div className="flex flex-col md:flex-row gap-8">
        <div className="w-full md:w-64 shrink-0">
          <label className="text-sm text-gray-500 uppercase font-bold mb-2 block">Element</label>
          <select 
             className="w-full bg-gray-900 border border-gray-700 p-3 rounded-xl text-white outline-none focus:border-emerald-500 transition-colors cursor-pointer shadow-lg"
             value={selectedEl.atomicNumber}
             onChange={(e) => setSelectedEl(elements.find(el => el.atomicNumber === parseInt(e.target.value))!)}
           >
             {elements.map(el => (
               <option key={el.atomicNumber} value={el.atomicNumber}>{el.atomicNumber} - {el.name} ({el.symbol})</option>
             ))}
          </select>
          
          <div className="mt-8 bg-gray-900/50 p-6 rounded-xl border border-gray-800">
             <div className="text-4xl font-mono font-bold text-emerald-400 mb-4">{selectedEl.symbol}</div>
             
             <div className="text-xl font-bold text-white mb-2">Notation:</div>
             <div className="font-mono text-lg flex flex-wrap gap-x-3 gap-y-1 text-gray-300">
               {configuration.map((c, i) => (
                 <span key={i}>
                   {c.n}{c.subshell.charAt(1)}<sup className="text-emerald-300">{c.electrons}</sup>
                 </span>
               ))}
             </div>
          </div>
        </div>

        <div className="flex-1 bg-gray-900 border border-gray-800 rounded-2xl p-8">
           <h3 className="text-xl font-bold text-white mb-8">Orbital Diagrams (Hund's Rule)</h3>
           <div className="flex flex-wrap gap-8">
              {configuration.map((c, i) => {
                 const boxes = c.cap / 2;
                 const orbs = [];
                 
                 // Fill up orbitals: first spin UP for all boxes, then spin DOWN
                 let upArrows = Math.min(boxes, c.electrons);
                 let downArrows = Math.max(0, c.electrons - boxes);

                 for (let b = 0; b < boxes; b++) {
                    const hasUp = b < upArrows;
                    const hasDown = b < downArrows;
                    orbs.push(
                       <div key={b} className="w-10 h-10 border-2 border-gray-600 rounded flex items-center justify-center bg-gray-950 relative">
                          {hasUp && <ArrowUp className="w-5 h-5 text-emerald-400 absolute ml-[-8px]" />}
                          {hasDown && <ArrowDown className="w-5 h-5 text-emerald-400 absolute ml-[8px] mt-[4px]" />}
                       </div>
                    );
                 }

                 return (
                    <div key={i} className="flex flex-col items-center gap-2">
                       <span className="font-mono font-bold text-gray-500">{c.subshell}</span>
                       <div className="flex gap-1">{orbs}</div>
                    </div>
                 );
              })}
           </div>
        </div>
      </div>
    </div>
  );
};
