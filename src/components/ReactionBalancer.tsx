import React, { useState, useMemo } from 'react';
import { Flame, Beaker, Plus, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';

interface ElementInfo {
  sym: string;
  count: number;
}

interface Molecule {
  raw: string;
  coef: number;
  elements: Record<string, number>;
}

// Simple parser to count elements in molecules like 'H2O', 'CO2', '2H2'
const parseMolecule = (formula: string, coef: number): Molecule => {
  const elements: Record<string, number> = {};
  
  // Very simplistic parsing that works for simple equations
  // Matches Element Symbols and optional numbers (e.g. C, H4, O2, Na, Cl)
  const regex = /([A-Z][a-z]*)(\d*)/g;
  let match;
  while ((match = regex.exec(formula)) !== null) {
    const sym = match[1];
    const count = match[2] ? parseInt(match[2]) : 1;
    elements[sym] = (elements[sym] || 0) + count;
  }

  return { raw: formula, coef, elements };
};

const EQUATIONS = [
  { 
    name: 'Water Synthesis', 
    desc: 'Combustion of hydrogen gas in oxygen.',
    reactants: ['H2', 'O2'], 
    products: ['H2O'],
    solution: [2, 1, 2] // expected coefficients
  },
  { 
    name: 'Methane Combustion', 
    desc: 'Burning natural gas in air.',
    reactants: ['CH4', 'O2'], 
    products: ['CO2', 'H2O'],
    solution: [1, 2, 1, 2]
  },
  { 
    name: 'Ammonia Synthesis (Haber Process)', 
    desc: 'Industrial production of ammonia.',
    reactants: ['N2', 'H2'], 
    products: ['NH3'],
    solution: [1, 3, 2]
  },
  { 
    name: 'Photosynthesis', 
    desc: 'Conversion of light energy into chemical energy.',
    reactants: ['CO2', 'H2O'], 
    products: ['C6H12O6', 'O2'],
    solution: [6, 6, 1, 6]
  }
];

export const ReactionBalancer: React.FC = () => {
  const [eqIdx, setEqIdx] = useState(0);
  const eq = EQUATIONS[eqIdx];
  
  // Initial state is all 1s
  const [coefs, setCoefs] = useState<number[]>(new Array(eq.reactants.length + eq.products.length).fill(1));

  // Handle equation change
  const loadEq = (i: number) => {
    setEqIdx(i);
    setCoefs(new Array(EQUATIONS[i].reactants.length + EQUATIONS[i].products.length).fill(1));
  };

  const updateCoef = (index: number, val: number) => {
    if (val < 1) val = 1;
    if (val > 20) val = 20;
    const newCoefs = [...coefs];
    newCoefs[index] = val;
    setCoefs(newCoefs);
  };

  // Tally atoms logic
  const tally = useMemo(() => {
    const left: Record<string, number> = {};
    const right: Record<string, number> = {};
    
    // Process Reactants
    eq.reactants.forEach((r, i) => {
      const parsed = parseMolecule(r, coefs[i]);
      for (const [sym, count] of Object.entries(parsed.elements)) {
        left[sym] = (left[sym] || 0) + (count * coefs[i]);
      }
    });

    // Process Products
    eq.products.forEach((p, j) => {
      const idx = eq.reactants.length + j;
      const parsed = parseMolecule(p, coefs[idx]);
      for (const [sym, count] of Object.entries(parsed.elements)) {
        right[sym] = (right[sym] || 0) + (count * coefs[idx]);
      }
    });

    const allElements = Array.from(new Set([...Object.keys(left), ...Object.keys(right)])).sort();
    
    const isBalanced = allElements.every(sym => left[sym] === right[sym]);
    
    // Check if balanced to the lowest ratio using GCD
    let isOptimal = false;
    if (isBalanced) {
      const gcd = (a: number, b: number): number => b === 0 ? a : gcd(b, a % b);
      let g = coefs[0];
      for (let i = 1; i < coefs.length; i++) {
        g = gcd(g, coefs[i]);
      }
      isOptimal = g === 1;
    }

    return { left, right, allElements, isBalanced, isOptimal };
  }, [eq, coefs]);

  // Formatter for HTML molecules (H2O -> H₂O)
  const formatFormula = (str: string) => {
    return str.replace(/\d+/g, match => {
      const subMap: Record<string, string> = { '0':'₀', '1':'₁', '2':'₂', '3':'₃', '4':'₄', '5':'₅', '6':'₆', '7':'₇', '8':'₈', '9':'₉' };
      return match.split('').map(d => subMap[d]).join('');
    });
  };

  return (
    <div className="w-full h-full flex flex-col p-8 bg-gray-950 overflow-y-auto">
      <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-red-400 to-orange-400 mb-8 flex items-center gap-3">
        <Flame className="w-8 h-8 text-red-500" /> Reaction Balancer
      </h2>

      <p className="max-w-3xl text-gray-400 mb-10 text-lg">
        The Law of Conservation of Mass states that mass in an isolated system is neither created nor destroyed.
        Chemical equations must be balanced so there is the same number of each type of atom on both sides.
      </p>

      <div className="flex gap-4 mb-8 flex-wrap">
        {EQUATIONS.map((e, i) => (
          <button 
            key={i}
            onClick={() => loadEq(i)}
            className={`px-4 py-2 rounded-xl transition-all border font-medium ${eqIdx === i ? 'bg-red-900/30 border-red-500 text-white' : 'bg-gray-900 border-gray-800 text-gray-500 hover:text-gray-300'}`}
          >
            {e.name}
          </button>
        ))}
      </div>

      <div className="bg-gray-900 border border-gray-800 p-8 rounded-2xl mb-8 min-h-[250px] shadow-2xl flex flex-col justify-center relative">
         <h3 className="text-xl text-gray-400 mb-8 text-center">{eq.desc}</h3>
         
         <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-8 text-3xl font-mono">
            {/* Reactants */}
            {eq.reactants.map((r, i) => (
               <React.Fragment key={`r-${i}`}>
                  <div className="flex items-center gap-2">
                     <div className="flex flex-col items-center">
                       <input 
                         type="number" 
                         min="1" max="20"
                         value={coefs[i]}
                         onChange={(e) => updateCoef(i, parseInt(e.target.value) || 1)}
                         className="w-16 h-16 bg-gray-950 border-2 border-gray-700 text-center rounded-xl text-3xl outline-none focus:border-red-500 text-red-400 transition-colors"
                       />
                     </div>
                     <span className="font-bold text-white tracking-widest">{formatFormula(r)}</span>
                  </div>
                  {i < eq.reactants.length - 1 && <span className="text-gray-600"><Plus className="w-8 h-8" /></span>}
               </React.Fragment>
            ))}

            <span className="text-gray-400 mx-4"><ArrowRight className="w-10 h-10" /></span>

            {/* Products */}
            {eq.products.map((p, i) => {
               const idx = eq.reactants.length + i;
               return (
                 <React.Fragment key={`p-${i}`}>
                    <div className="flex items-center gap-2">
                       <div className="flex flex-col items-center">
                         <input 
                           type="number" 
                           min="1" max="20"
                           value={coefs[idx]}
                           onChange={(e) => updateCoef(idx, parseInt(e.target.value) || 1)}
                           className="w-16 h-16 bg-gray-950 border-2 border-gray-700 text-center rounded-xl text-3xl outline-none focus:border-orange-500 text-orange-400 transition-colors"
                         />
                       </div>
                       <span className="font-bold text-white tracking-widest">{formatFormula(p)}</span>
                    </div>
                    {i < eq.products.length - 1 && <span className="text-gray-600"><Plus className="w-8 h-8" /></span>}
                 </React.Fragment>
               )
            })}
         </div>

         {/* Validation Status */}
         <div className="absolute top-6 right-6">
            {tally.isBalanced ? (
               tally.isOptimal ? (
                 <div className="flex items-center gap-2 text-green-400 bg-green-400/10 px-4 py-2 rounded-full border border-green-400/20">
                   <CheckCircle2 className="w-5 h-5" />
                   <span className="font-bold">Balanced!</span>
                 </div>
               ) : (
                 <div className="flex items-center gap-2 text-yellow-400 bg-yellow-400/10 px-4 py-2 rounded-full border border-yellow-400/20 shadow-lg">
                   <AlertCircle className="w-5 h-5" />
                   <span className="font-bold">Balanced, but not lowest ratio.</span>
                 </div>
               )
            ) : (
               <div className="flex items-center gap-2 text-gray-500 bg-gray-800/50 px-4 py-2 rounded-full">
                 <span className="font-medium">Unbalanced</span>
               </div>
            )}
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
         {tally.allElements.map(sym => {
           const lCount = tally.left[sym] || 0;
           const rCount = tally.right[sym] || 0;
           const balanced = lCount === rCount;

           return (
             <div key={sym} className={`bg-gray-900 border rounded-xl p-6 ${balanced ? 'border-green-900' : 'border-gray-800'}`}>
                <div className="text-xl font-bold text-center mb-4 text-gray-300">{sym} Atoms</div>
                <div className="flex justify-between items-center text-3xl font-mono">
                   <div className={balanced ? 'text-green-400' : 'text-red-400'}>{lCount}</div>
                   <div className="text-gray-600 text-lg">vs</div>
                   <div className={balanced ? 'text-green-400' : 'text-blue-400'}>{rCount}</div>
                </div>
             </div>
           );
         })}
      </div>

    </div>
  );
};
