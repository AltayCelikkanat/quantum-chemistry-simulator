export interface ElementData {
  symbol: string;
  name: string;
  atomicNumber: number;
  atomicMass: number;
  category: string;
  group: number;
  period: number;
  electronConfiguration: number[];
  phase: 'Solid' | 'Liquid' | 'Gas' | 'Unknown';
}

function getStateAtRoomTemp(atomicNumber: number): 'Solid' | 'Liquid' | 'Gas' | 'Unknown' {
  const gases = [1, 2, 7, 8, 9, 10, 17, 18, 36, 54, 86]; // H, He, N, O, F, Ne, Cl, Ar, Kr, Xe, Rn
  const liquids = [35, 80]; // Br, Hg
  if (gases.includes(atomicNumber)) return 'Gas';
  if (liquids.includes(atomicNumber)) return 'Liquid';
  if (atomicNumber > 103) return 'Unknown'; // Roughly for superheavies
  return 'Solid';
}

const rawData = `H,Hydrogen,1,1.008,diatomic nonmetal,1,1
He,Helium,2,4.0026,noble gas,18,1
Li,Lithium,3,6.94,alkali metal,1,2
Be,Beryllium,4,9.0122,alkaline earth metal,2,2
B,Boron,5,10.81,metalloid,13,2
C,Carbon,6,12.011,polyatomic nonmetal,14,2
N,Nitrogen,7,14.007,diatomic nonmetal,15,2
O,Oxygen,8,15.999,diatomic nonmetal,16,2
F,Fluorine,9,18.998,diatomic nonmetal,17,2
Ne,Neon,10,20.180,noble gas,18,2
Na,Sodium,11,22.990,alkali metal,1,3
Mg,Magnesium,12,24.305,alkaline earth metal,2,3
Al,Aluminium,13,26.982,post-transition metal,13,3
Si,Silicon,14,28.085,metalloid,14,3
P,Phosphorus,15,30.974,polyatomic nonmetal,15,3
S,Sulfur,16,32.06,polyatomic nonmetal,16,3
Cl,Chlorine,17,35.45,diatomic nonmetal,17,3
Ar,Argon,18,39.95,noble gas,18,3
K,Potassium,19,39.098,alkali metal,1,4
Ca,Calcium,20,40.078,alkaline earth metal,2,4
Sc,Scandium,21,44.956,transition metal,3,4
Ti,Titanium,22,47.867,transition metal,4,4
V,Vanadium,23,50.942,transition metal,5,4
Cr,Chromium,24,51.996,transition metal,6,4
Mn,Manganese,25,54.938,transition metal,7,4
Fe,Iron,26,55.845,transition metal,8,4
Co,Cobalt,27,58.933,transition metal,9,4
Ni,Nickel,28,58.693,transition metal,10,4
Cu,Copper,29,63.546,transition metal,11,4
Zn,Zinc,30,65.38,transition metal,12,4
Ga,Gallium,31,69.723,post-transition metal,13,4
Ge,Germanium,32,72.630,metalloid,14,4
As,Arsenic,33,74.922,metalloid,15,4
Se,Selenium,34,78.971,polyatomic nonmetal,16,4
Br,Bromine,35,79.904,diatomic nonmetal,17,4
Kr,Krypton,36,83.798,noble gas,18,4
Rb,Rubidium,37,85.468,alkali metal,1,5
Sr,Strontium,38,87.62,alkaline earth metal,2,5
Y,Yttrium,39,88.906,transition metal,3,5
Zr,Zirconium,40,91.224,transition metal,4,5
Nb,Niobium,41,92.906,transition metal,5,5
Mo,Molybdenum,42,95.95,transition metal,6,5
Tc,Technetium,43,98,transition metal,7,5
Ru,Ruthenium,44,101.07,transition metal,8,5
Rh,Rhodium,45,102.91,transition metal,9,5
Pd,Palladium,46,106.42,transition metal,10,5
Ag,Silver,47,107.87,transition metal,11,5
Cd,Cadmium,48,112.41,transition metal,12,5
In,Indium,49,114.82,post-transition metal,13,5
Sn,Tin,50,118.71,post-transition metal,14,5
Sb,Antimony,51,121.76,metalloid,15,5
Te,Tellurium,52,127.60,metalloid,16,5
I,Iodine,53,126.90,diatomic nonmetal,17,5
Xe,Xenon,54,131.29,noble gas,18,5
Cs,Cesium,55,132.91,alkali metal,1,6
Ba,Barium,56,137.33,alkaline earth metal,2,6
La,Lanthanum,57,138.91,lanthanide,3,6
Ce,Cerium,58,140.12,lanthanide,3,6
Pr,Praseodymium,59,140.91,lanthanide,3,6
Nd,Neodymium,60,144.24,lanthanide,3,6
Pm,Promethium,61,145,lanthanide,3,6
Sm,Samarium,62,150.36,lanthanide,3,6
Eu,Europium,63,151.96,lanthanide,3,6
Gd,Gadolinium,64,157.25,lanthanide,3,6
Tb,Terbium,65,158.93,lanthanide,3,6
Dy,Dysprosium,66,162.50,lanthanide,3,6
Ho,Holmium,67,164.93,lanthanide,3,6
Er,Erbium,68,167.26,lanthanide,3,6
Tm,Thulium,69,168.93,lanthanide,3,6
Yb,Ytterbium,70,173.05,lanthanide,3,6
Lu,Lutetium,71,174.97,lanthanide,3,6
Hf,Hafnium,72,178.49,transition metal,4,6
Ta,Tantalum,73,180.95,transition metal,5,6
W,Tungsten,74,183.84,transition metal,6,6
Re,Rhenium,75,186.21,transition metal,7,6
Os,Osmium,76,190.23,transition metal,8,6
Ir,Iridium,77,192.22,transition metal,9,6
Pt,Platinum,78,195.08,transition metal,10,6
Au,Gold,79,196.97,transition metal,11,6
Hg,Mercury,80,200.59,transition metal,12,6
Tl,Thallium,81,204.38,post-transition metal,13,6
Pb,Lead,82,207.2,post-transition metal,14,6
Bi,Bismuth,83,208.98,post-transition metal,15,6
Po,Polonium,84,209,post-transition metal,16,6
At,Astatine,85,210,metalloid,17,6
Rn,Radon,86,222,noble gas,18,6
Fr,Francium,87,223,alkali metal,1,7
Ra,Radium,88,226,alkaline earth metal,2,7
Ac,Actinium,89,227,actinide,3,7
Th,Thorium,90,232.04,actinide,3,7
Pa,Protactinium,91,231.04,actinide,3,7
U,Uranium,92,238.03,actinide,3,7
Np,Neptunium,93,237,actinide,3,7
Pu,Plutonium,94,244,actinide,3,7
Am,Americium,95,243,actinide,3,7
Cm,Curium,96,247,actinide,3,7
Bk,Berkelium,97,247,actinide,3,7
Cf,Californium,98,251,actinide,3,7
Es,Einsteinium,99,252,actinide,3,7
Fm,Fermium,100,257,actinide,3,7
Md,Mendelevium,101,258,actinide,3,7
No,Nobelium,102,259,actinide,3,7
Lr,Lawrencium,103,266,actinide,3,7
Rf,Rutherfordium,104,267,transition metal,4,7
Db,Dubnium,105,268,transition metal,5,7
Sg,Seaborgium,106,269,transition metal,6,7
Bh,Bohrium,107,270,transition metal,7,7
Hs,Hassium,108,269,transition metal,8,7
Mt,Meitnerium,109,278,transition metal,9,7
Ds,Darmstadtium,110,281,transition metal,10,7
Rg,Roentgenium,111,282,transition metal,11,7
Cn,Copernicium,112,285,transition metal,12,7
Nh,Nihonium,113,286,post-transition metal,13,7
Fl,Flerovium,114,289,post-transition metal,14,7
Mc,Moscovium,115,290,post-transition metal,15,7
Lv,Livermorium,116,293,post-transition metal,16,7
Ts,Tennessine,117,294,halogen,17,7
Og,Oganesson,118,294,noble gas,18,7`;

export function getElectronConfiguration(atomicNumber: number): number[] {
  // A simplified rule-based allocation for generating shells, 
  // accurate enough for basic Bohr models.
  const shells: number[] = [];
  let remaining = atomicNumber;
  const maxCapacities = [2, 8, 18, 32, 32, 18, 8];
  
  if (atomicNumber === 24) return [2, 8, 13, 1]; // Cr exception
  if (atomicNumber === 29) return [2, 8, 18, 1]; // Cu exception
  // This is a rough estimation which is conceptually close enough for visuals
  // for complex transition metals, ideally we'd hardcode or use a known algorithm.
  
  const knownConfigs: Record<number, number[]> = {
    1: [1], 2: [2], 3: [2, 1], 4: [2, 2], 5: [2, 3], 6: [2, 4], 7: [2, 5], 8: [2, 6], 9: [2, 7], 10: [2, 8],
    11: [2, 8, 1], 12: [2, 8, 2], 13: [2, 8, 3], 14: [2, 8, 4], 15: [2, 8, 5], 16: [2, 8, 6], 17: [2, 8, 7], 18: [2, 8, 8],
    19: [2, 8, 8, 1], 20: [2, 8, 8, 2], 
    // Just using a naive fill for the rest to give a visual representation,
    // though real configs have exceptions (e.g., transition metals)
  };
  
  if (knownConfigs[atomicNumber]) {
    return knownConfigs[atomicNumber];
  }

  // Naive fill procedure
  let currentShell = 0;
  while (remaining > 0) {
    if (!shells[currentShell]) shells[currentShell] = 0;
    
    // Using standard max capacities
    const n = currentShell + 1;
    const maxCapacity = 2 * n * n;
    
    // Simplistic fill logic, not chemically 100% accurate for >20
    // But works visually for the bohr model rings.
    const capacity = Math.min(maxCapacity, maxCapacities[currentShell] || 32);
    
    const toAdd = Math.min(capacity, remaining);
    shells[currentShell] += toAdd;
    remaining -= toAdd;
    currentShell++;
  }
  
  return shells;
}

export const elements: ElementData[] = rawData.split('\n').filter(Boolean).map(line => {
  const [symbol, name, atomicNumberStr, atomicMassStr, category, groupStr, periodStr] = line.split(',');
  const atomicNumber = parseInt(atomicNumberStr, 10);
  return {
    symbol,
    name,
    atomicNumber,
    atomicMass: parseFloat(atomicMassStr),
    category,
    group: parseInt(groupStr, 10),
    period: parseInt(periodStr, 10),
    electronConfiguration: getElectronConfiguration(atomicNumber),
    phase: getStateAtRoomTemp(atomicNumber)
  };
});
