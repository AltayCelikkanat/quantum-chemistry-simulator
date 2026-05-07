import React, { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import { Menu, X, Atom, Hexagon, Merge, List, Settings2, Radiation, Flame, RefreshCw, Play, Square, Beaker, Box, Droplets, Activity, Target, AlignLeft, Network, Wind, Timer } from 'lucide-react';
import { PeriodicTable } from './components/PeriodicTable';
import { ElementList } from './components/ElementList';
import { Atom3D } from './components/Atom3D';
import { Interaction3D } from './components/Interaction3D';
import { ElementDetails } from './components/ElementDetails';
import { FissionSimulation } from './components/FissionSimulation';
import { AtomBuilder } from './components/AtomBuilder';
import { MoleculeViewer } from './components/MoleculeViewer';
import { CrystalViewer } from './components/CrystalViewer';
import { StatesOfMatter } from './components/StatesOfMatter';
import { Spectroscopy } from './components/Spectroscopy';
import { OrbitalsViewer } from './components/OrbitalsViewer';
import { ElectronConfig } from './components/ElectronConfig';
import { VSEPRViewer } from './components/VSEPRViewer';
import { ReactionBalancer } from './components/ReactionBalancer';
import { GasLaws } from './components/GasLaws';
import { HalfLife } from './components/HalfLife';
import { elements, ElementData } from './data/elements';

type ViewMode = 'table' | 'list' | 'atom' | 'interact' | 'physics' | 'builder' | 'molecules' | 'crystals' | 'states' | 'spectra' | 'orbitals' | 'econfig' | 'vsepr' | 'reactions' | 'gas' | 'halflife';

export default function App() {
  const [view, setView] = useState<ViewMode>('table');
  const [selectedElement, setSelectedElement] = useState<ElementData | null>(null);
  const [atomSpeed, setAtomSpeed] = useState(1);
  
  // For interaction view
  const [interactionEl1, setInteractionEl1] = useState<ElementData | null>(elements[0]); // H
  const [interactionEl2, setInteractionEl2] = useState<ElementData | null>(elements[7]); // O

  // For Physics Lab
  const [physicsMode, setPhysicsMode] = useState<'thermal' | 'fission'>('thermal');
  const [temperature, setTemperature] = useState(0);
  const [physicsElement, setPhysicsElement] = useState<ElementData | null>(elements[0]);
  const [fissionRunning, setFissionRunning] = useState(false);
  const [fissionReset, setFissionReset] = useState(0);

  const handleSelectElement = (el: ElementData) => {
    setSelectedElement(el);
    if (view === 'table') {
      setView('atom');
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white font-sans overflow-hidden flex transform-gpu">
      {/* Sidebar Navigation */}
      <nav className="w-20 md:w-64 bg-gray-900 border-r border-gray-800 flex flex-col items-center md:items-start z-20">
        <div className="p-4 md:p-6 text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 w-full text-center md:text-left flex items-center gap-2">
          <Atom className="w-8 h-8 text-blue-400 shrink-0" />
          <span className="hidden md:inline">Quantum</span>
        </div>
        
        <div className="flex flex-col gap-2 w-full px-2 md:px-4 mt-8 overflow-y-auto pb-6">
          <button 
            onClick={() => setView('table')}
            className={`flex items-center gap-3 p-3 rounded-xl transition-all ${view === 'table' ? 'bg-blue-600' : 'hover:bg-gray-800 text-gray-400 hover:text-white'}`}
          >
            <Hexagon className="w-6 h-6" />
            <span className="hidden md:inline font-medium">Table View</span>
          </button>

          <button 
            onClick={() => setView('list')}
            className={`flex items-center gap-3 p-3 rounded-xl transition-all ${view === 'list' ? 'bg-orange-600' : 'hover:bg-gray-800 text-gray-400 hover:text-white'}`}
          >
            <List className="w-6 h-6" />
            <span className="hidden md:inline font-medium">List View</span>
          </button>
          
          <button 
            onClick={() => { setView('atom'); if (!selectedElement) setSelectedElement(elements[0]); }}
            className={`flex items-center gap-3 p-3 rounded-xl transition-all ${view === 'atom' ? 'bg-purple-600' : 'hover:bg-gray-800 text-gray-400 hover:text-white'}`}
          >
            <Atom className="w-6 h-6" />
            <span className="hidden md:inline font-medium">Atom Viewer</span>
          </button>
          
          <button 
            onClick={() => setView('interact')}
            className={`flex items-center gap-3 p-3 rounded-xl transition-all ${view === 'interact' ? 'bg-emerald-600' : 'hover:bg-gray-800 text-gray-400 hover:text-white'}`}
          >
            <Merge className="w-6 h-6" />
            <span className="hidden md:inline font-medium">Interactions</span>
          </button>

          <button 
            onClick={() => setView('physics')}
            className={`flex items-center gap-3 p-3 rounded-xl transition-all ${view === 'physics' ? 'bg-red-600' : 'hover:bg-gray-800 text-gray-400 hover:text-white'}`}
          >
            <Radiation className="w-6 h-6" />
            <span className="hidden md:inline font-medium">Physics Lab</span>
          </button>

          <button 
            onClick={() => setView('builder')}
            className={`flex items-center gap-3 p-3 rounded-xl transition-all ${view === 'builder' ? 'bg-indigo-600' : 'hover:bg-gray-800 text-gray-400 hover:text-white'}`}
          >
            <Settings2 className="w-6 h-6" />
            <span className="hidden md:inline font-medium">Atom Builder</span>
          </button>

          <button 
            onClick={() => setView('molecules')}
            className={`flex items-center gap-3 p-3 rounded-xl transition-all ${view === 'molecules' ? 'bg-teal-600' : 'hover:bg-gray-800 text-gray-400 hover:text-white'}`}
          >
            <Beaker className="w-6 h-6" />
            <span className="hidden md:inline font-medium">Molecules</span>
          </button>

          <button 
            onClick={() => setView('crystals')}
            className={`flex items-center gap-3 p-3 rounded-xl transition-all ${view === 'crystals' ? 'bg-blue-500' : 'hover:bg-gray-800 text-gray-400 hover:text-white'}`}
          >
            <Box className="w-6 h-6" />
            <span className="hidden md:inline font-medium">Crystal Lattices</span>
          </button>

          <button 
            onClick={() => setView('states')}
            className={`flex items-center gap-3 p-3 rounded-xl transition-all ${view === 'states' ? 'bg-cyan-600' : 'hover:bg-gray-800 text-gray-400 hover:text-white'}`}
          >
            <Droplets className="w-6 h-6" />
            <span className="hidden md:inline font-medium">States of Matter</span>
          </button>
          
          <button 
            onClick={() => setView('orbitals')}
            className={`flex items-center gap-3 p-3 rounded-xl transition-all ${view === 'orbitals' ? 'bg-purple-500' : 'hover:bg-gray-800 text-gray-400 hover:text-white'}`}
          >
            <Target className="w-6 h-6" />
            <span className="hidden md:inline font-medium">Quantum Orbitals</span>
          </button>

          <button 
            onClick={() => setView('spectra')}
            className={`flex items-center gap-3 p-3 rounded-xl transition-all ${view === 'spectra' ? 'bg-pink-600' : 'hover:bg-gray-800 text-gray-400 hover:text-white'}`}
          >
            <Activity className="w-6 h-6" />
            <span className="hidden md:inline font-medium">Emission Spectra</span>
          </button>

          <button 
            onClick={() => setView('econfig')}
            className={`flex items-center gap-3 p-3 rounded-xl transition-all ${view === 'econfig' ? 'bg-emerald-500' : 'hover:bg-gray-800 text-gray-400 hover:text-white'}`}
          >
            <AlignLeft className="w-6 h-6" />
            <span className="hidden md:inline font-medium">Electron Config</span>
          </button>
          
          <button 
            onClick={() => setView('vsepr')}
            className={`flex items-center gap-3 p-3 rounded-xl transition-all ${view === 'vsepr' ? 'bg-yellow-600' : 'hover:bg-gray-800 text-gray-400 hover:text-white'}`}
          >
            <Network className="w-6 h-6" />
            <span className="hidden md:inline font-medium">VSEPR Geometries</span>
          </button>

          <button 
            onClick={() => setView('reactions')}
            className={`flex items-center gap-3 p-3 rounded-xl transition-all ${view === 'reactions' ? 'bg-red-600' : 'hover:bg-gray-800 text-gray-400 hover:text-white'}`}
          >
            <Flame className="w-6 h-6" />
            <span className="hidden md:inline font-medium">Reaction Balancer</span>
          </button>

          <button 
            onClick={() => setView('gas')}
            className={`flex items-center gap-3 p-3 rounded-xl transition-all ${view === 'gas' ? 'bg-sky-600' : 'hover:bg-gray-800 text-gray-400 hover:text-white'}`}
          >
            <Wind className="w-6 h-6" />
            <span className="hidden md:inline font-medium">Gas Laws</span>
          </button>

          <button 
            onClick={() => setView('halflife')}
            className={`flex items-center gap-3 p-3 rounded-xl transition-all ${view === 'halflife' ? 'bg-amber-600' : 'hover:bg-gray-800 text-gray-400 hover:text-white'}`}
          >
            <Timer className="w-6 h-6" />
            <span className="hidden md:inline font-medium">Radioactive Decay</span>
          </button>
        </div>

        {/* Footer/Credits */}
        <div className="mt-auto p-4 hidden md:block text-xs text-gray-500 border-t border-gray-800 shrink-0">
          Developed by<br/>
          <a href="https://github.com/AltayCelikkanat" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white font-bold transition-colors">
            AltayCelikkanat
          </a>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 relative h-screen">
        {/* VIEW 1: Periodic Table */}
        <div className={`absolute inset-0 transition-opacity duration-500 ${view === 'table' ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'}`}>
          <div className="h-full overflow-y-auto p-8">
            <h1 className="text-3xl font-bold mb-8">Periodic Table of Elements</h1>
            <PeriodicTable 
              selectedElement={selectedElement} 
              onSelectElement={handleSelectElement} 
            />
          </div>
        </div>

        {/* VIEW 1.5: List View */}
        <div className={`absolute inset-0 transition-opacity duration-500 bg-gray-950 ${view === 'list' ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'}`}>
          <div className="h-full overflow-y-auto p-8">
            <h1 className="text-3xl font-bold mb-8">Element List</h1>
            {view === 'list' && (
              <ElementList onSelectElement={handleSelectElement} />
            )}
          </div>
        </div>

        {/* VIEW 2: Atom 3D */}
        <div className={`absolute inset-0 transition-opacity duration-500 bg-gray-950 ${view === 'atom' ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'}`}>
          {selectedElement && (
            <div className="absolute top-8 left-8 z-20">
              <ElementDetails element={selectedElement} />
            </div>
          )}
          
          <div className="absolute top-8 right-8 z-20 bg-gray-900/80 backdrop-blur rounded-xl p-4 border border-gray-800 w-64 shadow-xl">
             <div className="flex items-center justify-between text-white mb-2">
                <span className="font-bold flex items-center gap-2"><Settings2 className="w-4 h-4"/> Animation Speed</span>
                <span className="text-xs text-blue-400">{atomSpeed}x</span>
             </div>
             <input 
               type="range" 
               min="0" max="5" step="0.1" 
               value={atomSpeed} 
               onChange={(e) => setAtomSpeed(parseFloat(e.target.value))}
               className="w-full accent-blue-500"
             />
          </div>
          
          <div className="absolute inset-x-8 bottom-8 z-20 bg-gray-900/80 backdrop-blur rounded-xl p-4 border border-gray-800">
             <div className="text-xs text-gray-400 mb-2">Select Element to View:</div>
             <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
                {elements.map(el => (
                  <button 
                    key={el.atomicNumber} 
                    onClick={() => setSelectedElement(el)}
                    className={`shrink-0 w-12 h-12 rounded flex items-center justify-center font-bold text-sm ${selectedElement?.atomicNumber === el.atomicNumber ? 'bg-purple-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
                  >
                    {el.symbol}
                  </button>
                ))}
             </div>
          </div>

          <div className="w-full h-full">
            <Canvas camera={{ position: [0, 5, 15], fov: 45 }}>
              <color attach="background" args={['#030712']} />
              <ambientLight intensity={0.5} />
              <pointLight position={[10, 10, 10]} intensity={1} />
              <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
              <Suspense fallback={null}>
                {selectedElement && <Atom3D element={selectedElement} speedMultiplier={atomSpeed} />}
              </Suspense>
              <OrbitControls enablePan={true} enableZoom={true} enableRotate={true} />
            </Canvas>
          </div>
        </div>

        {/* VIEW 3: Interactions */}
        <div className={`absolute inset-0 transition-opacity duration-500 bg-gray-950 ${view === 'interact' ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'}`}>
           <div className="absolute top-8 left-8 right-8 z-20 flex justify-between items-start pointer-events-none">
             <div className="pointer-events-auto">
               {interactionEl1 && <ElementDetails element={interactionEl1} />}
               <div className="mt-4 p-4 bg-gray-900/80 backdrop-blur rounded-xl border border-gray-800">
                  <select 
                    title="el1-sel"
                    className="w-full bg-gray-800 border-none p-2 rounded text-white" 
                    value={interactionEl1?.atomicNumber || ''}
                    onChange={(e) => setInteractionEl1(elements.find(el => el.atomicNumber === parseInt(e.target.value)) || null)}
                  >
                    {elements.map(el => <option key={el.atomicNumber} value={el.atomicNumber}>{el.name} ({el.symbol})</option>)}
                  </select>
               </div>
             </div>
             
             <div className="pointer-events-auto text-center mt-20">
               <div className="text-xl font-bold bg-emerald-900/50 text-emerald-400 px-6 py-3 rounded-full border border-emerald-800/50 backdrop-blur">
                  Interaction View
               </div>
             </div>

             <div className="pointer-events-auto">
               {interactionEl2 && <ElementDetails element={interactionEl2} />}
               <div className="mt-4 p-4 bg-gray-900/80 backdrop-blur rounded-xl border border-gray-800">
                  <select 
                    title="el2-sel"
                    className="w-full bg-gray-800 border-none p-2 rounded text-white" 
                    value={interactionEl2?.atomicNumber || ''}
                    onChange={(e) => setInteractionEl2(elements.find(el => el.atomicNumber === parseInt(e.target.value)) || null)}
                  >
                    {elements.map(el => <option key={el.atomicNumber} value={el.atomicNumber}>{el.name} ({el.symbol})</option>)}
                  </select>
               </div>
             </div>
           </div>

           <div className="w-full h-full">
            <Canvas camera={{ position: [0, 5, 20], fov: 45 }}>
              <color attach="background" args={['#030712']} />
              <ambientLight intensity={0.5} />
              <pointLight position={[10, 10, 10]} intensity={1} />
              <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
              <Suspense fallback={null}>
                {interactionEl1 && interactionEl2 && <Interaction3D el1={interactionEl1} el2={interactionEl2} />}
              </Suspense>
              <OrbitControls enablePan={true} enableZoom={true} enableRotate={true} />
            </Canvas>
          </div>
        </div>

        {/* VIEW 4: Physics Lab */}
        <div className={`absolute inset-0 transition-opacity duration-500 bg-gray-950 flex flex-col ${view === 'physics' ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'}`}>
           <div className="absolute top-8 left-8 right-8 z-20 flex gap-4 pointer-events-none justify-center">
              <div className="pointer-events-auto bg-gray-900/80 p-2 rounded-xl border border-gray-800 backdrop-blur flex gap-2">
                 <button 
                   onClick={() => setPhysicsMode('thermal')}
                   className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${physicsMode === 'thermal' ? 'bg-orange-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}
                 >
                   <Flame className="w-4 h-4" /> Thermal Simulation
                 </button>
                 <button 
                   onClick={() => setPhysicsMode('fission')}
                   className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${physicsMode === 'fission' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}
                 >
                   <Radiation className="w-4 h-4" /> Nuclear Fission
                 </button>
              </div>
           </div>

           {physicsMode === 'thermal' && (
             <div className="absolute top-28 left-8 z-20 bg-gray-900/80 backdrop-blur rounded-xl p-6 border border-gray-800 w-80 shadow-xl pointer-events-auto">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-orange-400">
                  <Flame className="w-5 h-5"/> Thermal Excitation
                </h3>
                <p className="text-sm text-gray-400 mb-6">Observe how heat affects atomic vibration and electron energy levels.</p>
                
                <div className="mb-6">
                  <select 
                    className="w-full bg-gray-800 border-none p-2 rounded text-white" 
                    value={physicsElement?.atomicNumber || ''}
                    onChange={(e) => setPhysicsElement(elements.find(el => el.atomicNumber === parseInt(e.target.value)) || null)}
                  >
                    {elements.map(el => <option key={el.atomicNumber} value={el.atomicNumber}>{el.name} ({el.symbol})</option>)}
                  </select>
                </div>

                <div className="space-y-4 bg-gray-950 p-4 rounded-lg">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-400">Temperature (K)</span>
                    <span className="font-mono text-orange-400">{temperature.toLocaleString()}</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" max="10000" step="10" 
                    value={temperature} 
                    onChange={(e) => setTemperature(parseFloat(e.target.value))}
                    className="w-full accent-orange-500"
                  />
                  <div className="flex justify-between text-[10px] text-gray-500 font-mono">
                    <span>Absolute Zero</span>
                    <span>10,000 K</span>
                  </div>
                </div>
             </div>
           )}

           {physicsMode === 'fission' && (
             <div className="absolute top-28 left-8 z-20 bg-gray-900/80 backdrop-blur rounded-xl p-6 border border-gray-800 w-80 shadow-xl pointer-events-auto">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-blue-400">
                  <Radiation className="w-5 h-5"/> U-235 Chain Reaction
                </h3>
                <p className="text-sm text-gray-400 mb-6">Fire a neutron into a grid of Uranium-235 nuclei to observe nuclear fission and the resulting chain reaction.</p>
                
                <div className="flex gap-2">
                  <button 
                    onClick={() => setFissionRunning(!fissionRunning)}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-bold transition-colors ${fissionRunning ? 'bg-red-900/50 text-red-400 hover:bg-red-800/50' : 'bg-blue-600 text-white hover:bg-blue-500'}`}
                  >
                    {fissionRunning ? <><Square className="w-4 h-4"/> Stop</> : <><Play className="w-4 h-4"/> Fire Neutron</>}
                  </button>
                  <button 
                    onClick={() => { setFissionRunning(false); setFissionReset(r => r + 1); }}
                    className="p-3 bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
                
                <div className="mt-6 pt-6 border-t border-gray-800">
                  <div className="text-xs text-gray-500 mb-2 font-mono">LEGEND</div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm"><div className="w-3 h-3 rounded-full bg-blue-500"></div> U-235 Nucleus</div>
                    <div className="flex items-center gap-2 text-sm"><div className="w-3 h-3 rounded-full bg-red-500"></div> Ba-141 Fragment</div>
                    <div className="flex items-center gap-2 text-sm"><div className="w-3 h-3 rounded-full bg-green-500"></div> Kr-92 Fragment</div>
                    <div className="flex items-center gap-2 text-sm"><div className="w-3 h-3 rounded-full bg-yellow-400"></div> Free Neutron</div>
                  </div>
                </div>
             </div>
           )}

           <div className="w-full h-full">
            <Canvas camera={{ position: [0, 5, 20], fov: 45 }}>
              <color attach="background" args={['#030712']} />
              <ambientLight intensity={0.5} />
              <pointLight position={[10, 10, 10]} intensity={1} />
              <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
              <Suspense fallback={null}>
                {physicsMode === 'thermal' && physicsElement && (
                  <Atom3D 
                    element={physicsElement} 
                    speedMultiplier={1 + (temperature / 1000)} 
                    temperature={temperature} 
                  />
                )}
                {physicsMode === 'fission' && (
                  <FissionSimulation isRunning={fissionRunning} resetCount={fissionReset} />
                )}
              </Suspense>
              <OrbitControls enablePan={true} enableZoom={true} enableRotate={true} />
            </Canvas>
          </div>
        </div>

        {/* VIEW 5: Atom Builder Sandbox */}
        <div className={`absolute inset-0 transition-opacity duration-500 bg-gray-950 ${view === 'builder' ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'}`}>
           {view === 'builder' && <AtomBuilder />}
        </div>

        {/* VIEW 6: Molecule Viewer */}
        <div className={`absolute inset-0 transition-opacity duration-500 bg-gray-950 ${view === 'molecules' ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'}`}>
           {view === 'molecules' && <MoleculeViewer />}
        </div>

        {/* VIEW 7: Crystal Lattices */}
        <div className={`absolute inset-0 transition-opacity duration-500 bg-gray-950 ${view === 'crystals' ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'}`}>
           {view === 'crystals' && <CrystalViewer />}
        </div>
        
        {/* VIEW 8: States of Matter */}
        <div className={`absolute inset-0 transition-opacity duration-500 bg-gray-950 ${view === 'states' ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'}`}>
           {view === 'states' && <StatesOfMatter />}
        </div>

        {/* VIEW 9: Quantum Orbitals */}
        <div className={`absolute inset-0 transition-opacity duration-500 bg-gray-950 ${view === 'orbitals' ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'}`}>
           {view === 'orbitals' && <OrbitalsViewer />}
        </div>

        {/* VIEW 10: Emission Spectra */}
        <div className={`absolute inset-0 transition-opacity duration-500 bg-gray-950 ${view === 'spectra' ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'}`}>
           {view === 'spectra' && <Spectroscopy />}
        </div>

        {/* VIEW 11: Electron Config */}
        <div className={`absolute inset-0 transition-opacity duration-500 bg-gray-950 ${view === 'econfig' ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'}`}>
           {view === 'econfig' && <ElectronConfig />}
        </div>
        
        {/* VIEW 12: VSEPR Geometries */}
        <div className={`absolute inset-0 transition-opacity duration-500 bg-gray-950 ${view === 'vsepr' ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'}`}>
           {view === 'vsepr' && <VSEPRViewer />}
        </div>

        {/* VIEW 13: Reaction Balancer */}
        <div className={`absolute inset-0 transition-opacity duration-500 bg-gray-950 ${view === 'reactions' ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'}`}>
           {view === 'reactions' && <ReactionBalancer />}
        </div>

        {/* VIEW 14: Gas Laws */}
        <div className={`absolute inset-0 transition-opacity duration-500 bg-gray-950 ${view === 'gas' ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'}`}>
           {view === 'gas' && <GasLaws />}
        </div>

        {/* VIEW 15: Half Life */}
        <div className={`absolute inset-0 transition-opacity duration-500 bg-gray-950 ${view === 'halflife' ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'}`}>
           {view === 'halflife' && <HalfLife />}
        </div>
      </main>
    </div>
  );
}

