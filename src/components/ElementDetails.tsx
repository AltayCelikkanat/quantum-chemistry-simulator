import React from 'react';
import { ElementData } from '../data/elements';
import { ExternalLink } from 'lucide-react';

function getSPDF(atomicNumber: number): string {
  if (atomicNumber > 118 || atomicNumber < 1) return '';
  const order = [
    '1s', '2s', '2p', '3s', '3p', '4s', '3d', '4p', '5s', '4d', '5p', '6s', '4f', '5d', '6p', '7s', '5f', '6d', '7p'
  ];
  const maxCap = { 's': 2, 'p': 6, 'd': 10, 'f': 14 };
  let remaining = atomicNumber;
  const result: string[] = [];
  
  for (const orbital of order) {
    if (remaining <= 0) break;
    const type = orbital[1] as 's' | 'p' | 'd' | 'f';
    const cap = maxCap[type];
    const fill = Math.min(remaining, cap);
    
    // Convert fill number to superscript
    const superscripts = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹', '¹⁰', '¹¹', '¹²', '¹³', '¹⁴'];
    
    result.push(`${orbital}${superscripts[fill] || fill}`);
    remaining -= fill;
  }
  return result.join(' ');
}

export const ElementDetails: React.FC<{ element: ElementData }> = ({ element }) => {
  const protons = element.atomicNumber;
  const electrons = element.atomicNumber; // In neutral atom
  const neutrons = Math.round(element.atomicMass) - protons;

  return (
    <div className="bg-gray-800/80 backdrop-blur text-white p-6 rounded-xl shadow-xl border border-gray-700 w-80">
      <div className="flex items-end gap-4 border-b border-gray-600 pb-4 mb-4">
        <div className="text-7xl font-mono font-bold text-transparent bg-clip-text bg-gradient-to-br from-blue-400 to-purple-500 leading-none">
          {element.symbol}
        </div>
        <div>
          <h2 className="text-2xl font-bold">{element.name}</h2>
          <p className="text-sm text-gray-400 capitalize">{element.category}</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-900/50 p-3 rounded-lg">
            <div className="text-xs text-gray-400 uppercase tracking-wider mb-1">Atomic No.</div>
            <div className="text-xl font-bold">{element.atomicNumber}</div>
          </div>
          <div className="bg-gray-900/50 p-3 rounded-lg">
            <div className="text-xs text-gray-400 uppercase tracking-wider mb-1">Atomic Mass</div>
            <div className="text-xl font-bold">{element.atomicMass}</div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center text-sm">
          <div className="bg-red-900/30 border border-red-800/50 p-2 rounded">
            <div className="font-bold text-red-400">{protons}</div>
            <div className="text-[10px] text-gray-400">Protons</div>
          </div>
          <div className="bg-blue-900/30 border border-blue-800/50 p-2 rounded">
            <div className="font-bold text-blue-400">{neutrons}</div>
            <div className="text-[10px] text-gray-400">Neutrons</div>
          </div>
          <div className="bg-yellow-900/30 border border-yellow-800/50 p-2 rounded">
            <div className="font-bold text-yellow-400">{electrons}</div>
            <div className="text-[10px] text-gray-400">Electrons</div>
          </div>
        </div>

        <div className="bg-gray-900/50 p-3 rounded-lg">
          <div className="text-xs text-gray-400 uppercase tracking-wider mb-2">Electron Configuration</div>
          <div className="flex gap-1 flex-wrap mb-2">
            {element.electronConfiguration.map((count, i) => (
              <span key={i} className="px-2 py-1 bg-gray-800 rounded text-xs font-mono">
                {count}
              </span>
            ))}
          </div>
          <div className="text-sm font-mono text-blue-300">
            {getSPDF(element.atomicNumber)}
          </div>
        </div>
        
        <div className="text-sm flex justify-between bg-gray-900/50 p-3 rounded-lg">
          <span className="text-gray-400">Phase (RT):</span>
          <span className="font-bold text-gray-200">{element.phase}</span>
        </div>

        <div className="text-xs text-gray-500 flex justify-between mt-4">
          <span>Group: {element.group}</span>
          <span>Period: {element.period}</span>
        </div>
        
        <a 
          href={`https://en.wikipedia.org/wiki/${element.name}`} 
          target="_blank" 
          rel="noopener noreferrer"
          className="mt-4 w-full flex items-center justify-center gap-2 bg-gray-700 hover:bg-gray-600 text-white p-2 rounded transition-colors"
        >
          <ExternalLink className="w-4 h-4" />
          <span className="text-sm font-medium">Read on Wikipedia</span>
        </a>
      </div>
    </div>
  );
};
