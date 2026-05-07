import React, { useState, useMemo } from 'react';
import { Activity } from 'lucide-react';
import { elements } from '../data/elements';

// Simple deterministic hash to generate pseudo-random spectral lines based on atomic number
const hash = (n: number, seed: number) => {
  let h = (n * 2654435761 + seed) ^ (n * 2654435761 + seed) >> 16;
  return (h & 0xFFFFFF) / 0xFFFFFF; // 0.0 to 1.0
};

// Convert wavelength (nm) to RGB color
const waveLengthToRgb = (wl: number) => {
  let r, g, b;
  if (wl >= 380 && wl < 440) {
    r = -(wl - 440) / (440 - 380); g = 0; b = 1;
  } else if (wl >= 440 && wl < 490) {
    r = 0; g = (wl - 440) / (490 - 440); b = 1;
  } else if (wl >= 490 && wl < 510) {
    r = 0; g = 1; b = -(wl - 510) / (510 - 490);
  } else if (wl >= 510 && wl < 580) {
    r = (wl - 510) / (580 - 510); g = 1; b = 0;
  } else if (wl >= 580 && wl < 645) {
    r = 1; g = -(wl - 645) / (645 - 580); b = 0;
  } else if (wl >= 645 && wl <= 780) {
    r = 1; g = 0; b = 0;
  } else {
    r = 0; g = 0; b = 0;
  }
  
  let factor = 1;
  if (wl >= 380 && wl < 420) factor = 0.3 + 0.7 * (wl - 380) / (420 - 380);
  else if (wl >= 420 && wl < 700) factor = 1.0;
  else if (wl >= 700 && wl <= 780) factor = 0.3 + 0.7 * (780 - wl) / (780 - 700);
  
  const intensityMax = 255;
  const rgbArray = [
    Math.round(intensityMax * Math.pow(r * factor, 0.8)),
    Math.round(intensityMax * Math.pow(g * factor, 0.8)),
    Math.round(intensityMax * Math.pow(b * factor, 0.8))
  ];
  return `rgb(${rgbArray[0]}, ${rgbArray[1]}, ${rgbArray[2]})`;
};

export const Spectroscopy: React.FC = () => {
  const [selectedEl, setSelectedEl] = useState(elements[0]); // Hydrogen

  // Generate fake spectral lines uniquely for each element
  const lines = useMemo(() => {
    const minWl = 380;
    const maxWl = 750;
    const numLines = 5 + Math.floor(hash(selectedEl.atomicNumber, 99) * 15); // 5 to 20 lines
    
    const generated = [];
    for (let i = 0; i < numLines; i++) {
       const wl = minWl + hash(selectedEl.atomicNumber, i) * (maxWl - minWl);
       const intensity = 0.3 + hash(selectedEl.atomicNumber, i + 100) * 0.7; // 0.3 to 1.0
       generated.push({ wl, intensity });
    }
    return generated.sort((a, b) => a.wl - b.wl);
  }, [selectedEl.atomicNumber]);

  return (
    <div className="w-full h-full flex flex-col p-8 overflow-y-auto bg-gray-950">
      <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-400 to-rose-400 mb-8 flex items-center gap-3">
        <Activity className="w-8 h-8 text-pink-400" /> Emission Spectroscopy
      </h2>

      <p className="max-w-3xl text-gray-400 mb-10 text-lg">
        When an atom's electrons fall from higher to lower energy levels, they emit photons of specific energies. 
        Because these energy levels are unique to each element, the resulting emission spectrum acts as a chemical "fingerprint".
      </p>

      <div className="flex gap-8 mb-12">
        <div className="w-64 shrink-0">
          <label className="text-sm text-gray-500 uppercase font-bold mb-2 block">Choose Element to Analyze</label>
          <select 
             className="w-full bg-gray-900 border border-gray-700 p-3 rounded-xl text-white outline-none focus:border-pink-500 transition-colors cursor-pointer shadow-lg"
             value={selectedEl.atomicNumber}
             onChange={(e) => setSelectedEl(elements.find(el => el.atomicNumber === parseInt(e.target.value))!)}
           >
             {elements.map(el => (
               <option key={el.atomicNumber} value={el.atomicNumber}>{el.atomicNumber} - {el.name} ({el.symbol})</option>
             ))}
          </select>

          <div className="mt-8 bg-gray-900/50 p-6 rounded-xl border border-gray-800">
             <div className="text-5xl font-mono font-bold text-center text-white mb-2">{selectedEl.symbol}</div>
             <div className="text-center text-pink-400 font-medium">{selectedEl.name}</div>
          </div>
        </div>

        <div className="flex-1 flex flex-col gap-6">
           <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 relative shadow-2xl">
              <h3 className="text-xl font-bold text-white mb-6">Visible Spectrum</h3>
              
              {/* Continuous spectrum background */}
              <div 
                className="w-full h-12 rounded opacity-20 mb-1" 
                style={{ background: 'linear-gradient(to right, #400080, #0000ff, #00ffff, #00ff00, #ffff00, #ff0000, #800000)' }}
              />

              {/* Emission lines overlay */}
              <div className="relative w-full h-32 bg-black border border-gray-700 rounded overflow-hidden">
                 {lines.map((line, i) => {
                    const percent = ((line.wl - 380) / (750 - 380)) * 100;
                    return (
                      <div 
                        key={i} 
                        className="absolute top-0 bottom-0 w-1 sm:w-1.5 transition-all duration-500"
                        style={{ 
                          left: `${percent}%`, 
                          backgroundColor: waveLengthToRgb(line.wl),
                          opacity: line.intensity,
                          boxShadow: `0 0 10px ${waveLengthToRgb(line.wl)}`
                        }} 
                      />
                    );
                 })}
              </div>
              
              {/* Scale marks */}
              <div className="flex justify-between mt-4 text-xs font-mono text-gray-500">
                 <span>380 nm</span>
                 <span>500 nm</span>
                 <span>600 nm</span>
                 <span>750 nm</span>
              </div>
           </div>

           <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
              <h4 className="text-gray-400 text-sm font-bold uppercase mb-4">Detected Spectral Lines</h4>
              <div className="flex flex-wrap gap-2">
                 {lines.map((line, i) => (
                    <div key={i} className="px-3 py-1 rounded bg-black border border-gray-800 text-xs font-mono tracking-wider flex items-center gap-2">
                       <div className="w-2 h-2 rounded-full" style={{ backgroundColor: waveLengthToRgb(line.wl) }}></div>
                       {line.wl.toFixed(1)} nm
                    </div>
                 ))}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};
