import React, { useState } from 'react';
import { elements, ElementData } from '../data/elements';
import { Search, ArrowUpDown } from 'lucide-react';

interface ElementListProps {
  onSelectElement: (element: ElementData) => void;
}

type SortField = 'atomicNumber' | 'name' | 'atomicMass';

export const ElementList: React.FC<ElementListProps> = ({ onSelectElement }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<SortField>('atomicNumber');
  const [sortAsc, setSortAsc] = useState(true);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const filteredAndSorted = elements
    .filter(el => 
      !searchTerm || 
      el.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      el.symbol.toLowerCase().includes(searchTerm.toLowerCase()) || 
      el.atomicNumber.toString() === searchTerm
    )
    .sort((a, b) => {
      let comparison = 0;
      if (sortField === 'name') {
        comparison = a.name.localeCompare(b.name);
      } else {
        comparison = a[sortField] - b[sortField];
      }
      return sortAsc ? comparison : -comparison;
    });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3 bg-gray-900 rounded-lg px-4 py-3 w-full max-w-md border border-gray-800">
        <Search className="w-5 h-5 text-gray-400" />
        <input 
          type="text" 
          placeholder="İsim, sembol veya atom numarası..."
          className="bg-transparent border-none outline-none text-white w-full placeholder-gray-500"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-800 text-gray-400 text-sm">
            <tr>
              <th className="p-4 cursor-pointer hover:text-white transition-colors" onClick={() => handleSort('atomicNumber')}>
                <div className="flex items-center gap-1">No. <ArrowUpDown className="w-3 h-3" /></div>
              </th>
              <th className="p-4 cursor-pointer hover:text-white transition-colors">Symbol</th>
              <th className="p-4 cursor-pointer hover:text-white transition-colors" onClick={() => handleSort('name')}>
                <div className="flex items-center gap-1">Name <ArrowUpDown className="w-3 h-3" /></div>
              </th>
              <th className="p-4 hidden md:table-cell">Category</th>
              <th className="p-4 cursor-pointer hover:text-white transition-colors" onClick={() => handleSort('atomicMass')}>
                <div className="flex items-center gap-1">Mass <ArrowUpDown className="w-3 h-3" /></div>
              </th>
              <th className="p-4 hidden sm:table-cell">Phase (RT)</th>
              <th className="p-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {filteredAndSorted.map(el => (
              <tr key={el.atomicNumber} className="hover:bg-gray-800/50 transition-colors">
                <td className="p-4 font-mono text-gray-400">{el.atomicNumber}</td>
                <td className="p-4 font-bold text-lg">{el.symbol}</td>
                <td className="p-4 font-medium">{el.name}</td>
                <td className="p-4 text-sm text-gray-400 capitalize hidden md:table-cell">{el.category}</td>
                <td className="p-4 font-mono text-sm">{el.atomicMass}</td>
                <td className="p-4 text-sm text-gray-400 hidden sm:table-cell">{el.phase}</td>
                <td className="p-4 text-right">
                  <button 
                    onClick={() => onSelectElement(el)}
                    className="px-3 py-1 bg-purple-600 hover:bg-purple-500 text-white rounded text-sm font-medium transition-colors"
                  >
                    View Atom
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
