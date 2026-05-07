import React, { useState } from 'react';
import { elements, ElementData } from '../data/elements';
import { Search, X } from 'lucide-react';

interface PeriodicTableProps {
  onSelectElement: (element: ElementData) => void;
  selectedElement: ElementData | null;
}

const categoryColors: Record<string, string> = {
  'diatomic nonmetal': 'bg-blue-400 text-blue-900',
  'noble gas': 'bg-purple-400 text-purple-900',
  'alkali metal': 'bg-red-400 text-red-900',
  'alkaline earth metal': 'bg-orange-400 text-orange-900',
  'metalloid': 'bg-teal-400 text-teal-900',
  'polyatomic nonmetal': 'bg-green-400 text-green-900',
  'post-transition metal': 'bg-cyan-400 text-cyan-900',
  'transition metal': 'bg-yellow-400 text-yellow-900',
  'lanthanide': 'bg-pink-400 text-pink-900',
  'actinide': 'bg-fuchsia-400 text-fuchsia-900',
  'halogen': 'bg-emerald-400 text-emerald-900',
};

export const PeriodicTable: React.FC<PeriodicTableProps> = ({ onSelectElement, selectedElement }) => {
  const [searchTerm, setSearchTerm] = useState('');
  
  const lowerSearch = searchTerm.toLowerCase();

  return (
    <div className="w-full flex flex-col gap-4 pb-4">
      <div className="flex items-center gap-3 bg-gray-900 rounded-lg px-4 py-3 w-full max-w-md border border-gray-800 focus-within:border-blue-500 transition-colors">
        <Search className="w-5 h-5 text-gray-400" />
        <input 
          type="text" 
          placeholder="İsim, sembol veya atom numarası ile ara..."
          className="bg-transparent border-none outline-none text-white w-full placeholder-gray-500"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        {searchTerm && (
          <button onClick={() => setSearchTerm('')} className="text-gray-400 hover:text-white">
             <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="w-full overflow-x-auto">
        <div className="min-w-[1000px] grid grid-cols-18 gap-1 p-4 bg-gray-900 rounded-xl" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(18, minmax(0, 1fr))',
          gridTemplateRows: 'repeat(9, minmax(0, 1fr))'
        }}>
        {elements.map((el) => {
          let col = el.group;
          let row = el.period;

          // Handle Lanthanides and Actinides placing them at row 8 and 9
          if (el.category === 'lanthanide') {
            row = 8;
            col = el.atomicNumber - 57 + 3; // Start at column 3
          } else if (el.category === 'actinide') {
            row = 9;
            col = el.atomicNumber - 89 + 3; // Start at column 3
          }

          const isSelected = selectedElement?.atomicNumber === el.atomicNumber;
          const bgClass = categoryColors[el.category] || 'bg-gray-500 text-white';

          const matchesSearch = !searchTerm || 
            el.name.toLowerCase().includes(lowerSearch) || 
            el.symbol.toLowerCase().includes(lowerSearch) || 
            el.atomicNumber.toString() === searchTerm;

          return (
            <button
              key={el.atomicNumber}
              onClick={() => onSelectElement(el)}
              className={`p-1 flex flex-col items-center justify-between text-xs rounded transition-all transform hover:z-10 shadow-sm border border-transparent ${bgClass} ${isSelected ? 'ring-2 ring-white scale-110 z-10' : 'hover:scale-110'} ${matchesSearch ? 'opacity-90 hover:opacity-100' : 'opacity-15 grayscale hover:opacity-30'}`}
              style={{
                gridColumn: col,
                gridRow: row,
                aspectRatio: '1',
              }}
              title={el.name}
            >
              <span className="self-start text-[10px] font-bold opacity-70 leading-none">{el.atomicNumber}</span>
              <span className="text-xl font-bold font-mono">{el.symbol}</span>
              <span className="text-[9px] truncate w-full text-center opacity-80">{el.name}</span>
            </button>
          );
        })}
      </div>
      </div>
      
      {/* Legend */}
      <div className="mt-4 flex flex-wrap gap-2 justify-center">
        {Object.entries(categoryColors).map(([cat, colorClass]) => (
          <div key={cat} className="flex items-center text-xs text-gray-300">
            <div className={`w-3 h-3 rounded mr-1 ${colorClass}`}></div>
            <span className="capitalize">{cat}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
