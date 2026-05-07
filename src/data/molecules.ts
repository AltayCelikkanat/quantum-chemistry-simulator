export interface AtomPos {
  element: string; // symbol
  pos: [number, number, number];
}

export interface BondPos {
  from: number; // index in atoms array
  to: number;
  order: number; // 1 (single), 2 (double), 3 (triple)
}

export interface MoleculeData {
  id: string;
  name: string;
  formula: string;
  description: string;
  atoms: AtomPos[];
  bonds: BondPos[];
}

export const molecules: MoleculeData[] = [
  {
    id: 'water',
    name: 'Water',
    formula: 'H₂O',
    description: 'Polar molecule essential for all known life.',
    atoms: [{ element: 'O', pos: [0, 0.1, 0] }, { element: 'H', pos: [0.75, -0.5, 0] }, { element: 'H', pos: [-0.75, -0.5, 0] }],
    bonds: [{ from: 0, to: 1, order: 1 }, { from: 0, to: 2, order: 1 }]
  },
  {
    id: 'co2',
    name: 'Carbon Dioxide',
    formula: 'CO₂',
    description: 'A greenhouse gas produced by respiration and combustion.',
    atoms: [{ element: 'C', pos: [0, 0, 0] }, { element: 'O', pos: [1.2, 0, 0] }, { element: 'O', pos: [-1.2, 0, 0] }],
    bonds: [{ from: 0, to: 1, order: 2 }, { from: 0, to: 2, order: 2 }]
  },
  {
    id: 'methane',
    name: 'Methane',
    formula: 'CH₄',
    description: 'The simplest alkane and primary component of natural gas.',
    atoms: [{ element: 'C', pos: [0, 0, 0] }, { element: 'H', pos: [0, 1.09, 0] }, { element: 'H', pos: [1.03, -0.36, 0] }, { element: 'H', pos: [-0.51, -0.36, 0.89] }, { element: 'H', pos: [-0.51, -0.36, -0.89] }],
    bonds: [{ from: 0, to: 1, order: 1 }, { from: 0, to: 2, order: 1 }, { from: 0, to: 3, order: 1 }, { from: 0, to: 4, order: 1 }]
  },
  {
    id: 'ammonia',
    name: 'Ammonia',
    formula: 'NH₃',
    description: 'A colorless gas with a characteristic pungent smell.',
    atoms: [{ element: 'N', pos: [0, 0.3, 0] }, { element: 'H', pos: [0, -0.4, 0.94] }, { element: 'H', pos: [0.81, -0.4, -0.47] }, { element: 'H', pos: [-0.81, -0.4, -0.47] }],
    bonds: [{ from: 0, to: 1, order: 1 }, { from: 0, to: 2, order: 1 }, { from: 0, to: 3, order: 1 }]
  },
  {
    id: 'ethanol',
    name: 'Ethanol',
    formula: 'C₂H₅OH',
    description: 'A volatile, flammable, colorless liquid. The principal type of alcohol found in drinks.',
    atoms: [{ element: 'C', pos: [-0.5, -0.2, 0] }, { element: 'C', pos: [0.75, 0.5, 0] }, { element: 'O', pos: [1.8, -0.4, 0] }, { element: 'H', pos: [-0.5, -0.8, -0.88] }, { element: 'H', pos: [-0.5, -0.8, 0.88] }, { element: 'H', pos: [-1.4, 0.4, 0] }, { element: 'H', pos: [0.75, 1.1, 0.88] }, { element: 'H', pos: [0.75, 1.1, -0.88] }, { element: 'H', pos: [2.6, 0.1, 0] }],
    bonds: [{ from: 0, to: 1, order: 1 }, { from: 1, to: 2, order: 1 }, { from: 0, to: 3, order: 1 }, { from: 0, to: 4, order: 1 }, { from: 0, to: 5, order: 1 }, { from: 1, to: 6, order: 1 }, { from: 1, to: 7, order: 1 }, { from: 2, to: 8, order: 1 }]
  },
  {
    id: 'n2',
    name: 'Nitrogen Gas',
    formula: 'N₂',
    description: 'An inert diatomic gas making up 78% of Earth\'s atmosphere.',
    atoms: [{ element: 'N', pos: [-0.54, 0, 0] }, { element: 'N', pos: [0.54, 0, 0] }],
    bonds: [{ from: 0, to: 1, order: 3 }]
  },
  {
    id: 'o2',
    name: 'Oxygen Gas',
    formula: 'O₂',
    description: 'A life-supporting diatomic gas making up 21% of Earth\'s atmosphere.',
    atoms: [{ element: 'O', pos: [-0.6, 0, 0] }, { element: 'O', pos: [0.6, 0, 0] }],
    bonds: [{ from: 0, to: 1, order: 2 }]
  },
  {
    id: 'co',
    name: 'Carbon Monoxide',
    formula: 'CO',
    description: 'A toxic, odorless gas forming a very strong carbon-oxygen triple bond.',
    atoms: [{ element: 'C', pos: [-0.55, 0, 0] }, { element: 'O', pos: [0.55, 0, 0] }],
    bonds: [{ from: 0, to: 1, order: 3 }]
  },
  {
    id: 'o3',
    name: 'Ozone',
    formula: 'O₃',
    description: 'A highly reactive gas forming the ozone layer, which protects Earth from UV radiation.',
    atoms: [{ element: 'O', pos: [0, 0.4, 0] }, { element: 'O', pos: [1.0, -0.2, 0] }, { element: 'O', pos: [-1.0, -0.2, 0] }],
    bonds: [{ from: 0, to: 1, order: 2 }, { from: 0, to: 2, order: 1 }]
  },
  {
    id: 'ethene',
    name: 'Ethene',
    formula: 'C₂H₄',
    description: 'The simplest alkene. An important industrial chemical and natural plant hormone.',
    atoms: [{ element: 'C', pos: [-0.67, 0, 0] }, { element: 'C', pos: [0.67, 0, 0] }, { element: 'H', pos: [-1.23, 0.92, 0] }, { element: 'H', pos: [-1.23, -0.92, 0] }, { element: 'H', pos: [1.23, 0.92, 0] }, { element: 'H', pos: [1.23, -0.92, 0] }],
    bonds: [{ from: 0, to: 1, order: 2 }, { from: 0, to: 2, order: 1 }, { from: 0, to: 3, order: 1 }, { from: 1, to: 4, order: 1 }, { from: 1, to: 5, order: 1 }]
  },
  {
    id: 'ethyne',
    name: 'Ethyne (Acetylene)',
    formula: 'C₂H₂',
    description: 'The simplest alkyne, used as a fuel for welding and a chemical building block.',
    atoms: [{ element: 'C', pos: [-0.6, 0, 0] }, { element: 'C', pos: [0.6, 0, 0] }, { element: 'H', pos: [-1.6, 0, 0] }, { element: 'H', pos: [1.6, 0, 0] }],
    bonds: [{ from: 0, to: 1, order: 3 }, { from: 0, to: 2, order: 1 }, { from: 1, to: 3, order: 1 }]
  },
  {
    id: 'benzene',
    name: 'Benzene',
    formula: 'C₆H₆',
    description: 'A fundamental aromatic compound exhibiting a continuous pi bond resonance ring.',
    atoms: [
      { element: 'C', pos: [0, 1.4, 0] }, { element: 'C', pos: [1.21, 0.7, 0] }, { element: 'C', pos: [1.21, -0.7, 0] },
      { element: 'C', pos: [0, -1.4, 0] }, { element: 'C', pos: [-1.21, -0.7, 0] }, { element: 'C', pos: [-1.21, 0.7, 0] },
      { element: 'H', pos: [0, 2.48, 0] }, { element: 'H', pos: [2.15, 1.24, 0] }, { element: 'H', pos: [2.15, -1.24, 0] },
      { element: 'H', pos: [0, -2.48, 0] }, { element: 'H', pos: [-2.15, -1.24, 0] }, { element: 'H', pos: [-2.15, 1.24, 0] }
    ],
    bonds: [
      { from: 0, to: 1, order: 2 }, { from: 1, to: 2, order: 1 }, { from: 2, to: 3, order: 2 },
      { from: 3, to: 4, order: 1 }, { from: 4, to: 5, order: 2 }, { from: 5, to: 0, order: 1 },
      { from: 0, to: 6, order: 1 }, { from: 1, to: 7, order: 1 }, { from: 2, to: 8, order: 1 },
      { from: 3, to: 9, order: 1 }, { from: 4, to: 10, order: 1 }, { from: 5, to: 11, order: 1 }
    ]
  },
  {
    id: 'hcn',
    name: 'Hydrogen Cyanide',
    formula: 'HCN',
    description: 'A linear, pale blue or colorless liquid/gas containing a carbon-nitrogen triple bond.',
    atoms: [{ element: 'C', pos: [-0.05, 0, 0] }, { element: 'N', pos: [1.1, 0, 0] }, { element: 'H', pos: [-1.1, 0, 0] }],
    bonds: [{ from: 0, to: 1, order: 3 }, { from: 0, to: 2, order: 1 }]
  },
  {
    id: 'formaldehyde',
    name: 'Formaldehyde',
    formula: 'CH₂O',
    description: 'The simplest aldehyde, widely used in chemical manufacturing and preservation.',
    atoms: [{ element: 'C', pos: [0, 0, 0] }, { element: 'O', pos: [0, 1.2, 0] }, { element: 'H', pos: [-0.94, -0.54, 0] }, { element: 'H', pos: [0.94, -0.54, 0] }],
    bonds: [{ from: 0, to: 1, order: 2 }, { from: 0, to: 2, order: 1 }, { from: 0, to: 3, order: 1 }]
  },
  {
    id: 'methanol',
    name: 'Methanol',
    formula: 'CH₃OH',
    description: 'The simplest alcohol. A light, volatile, flammable liquid with a distinctive odor.',
    atoms: [
      { element: 'C', pos: [-0.4, 0, 0] }, { element: 'O', pos: [0.8, -0.2, 0] },
      { element: 'H', pos: [-0.8, 1.0, 0] }, { element: 'H', pos: [-0.8, -0.5, 0.86] },
      { element: 'H', pos: [-0.8, -0.5, -0.86] }, { element: 'H', pos: [1.2, 0.6, 0] }
    ],
    bonds: [{ from: 0, to: 1, order: 1 }, { from: 0, to: 2, order: 1 }, { from: 0, to: 3, order: 1 }, { from: 0, to: 4, order: 1 }, { from: 1, to: 5, order: 1 }]
  },
  {
    id: 'h2o2',
    name: 'Hydrogen Peroxide',
    formula: 'H₂O₂',
    description: 'A pale blue liquid, widely used as an oxidizer, bleaching agent, and antiseptic.',
    atoms: [{ element: 'O', pos: [0, 0.7, -0.5] }, { element: 'O', pos: [0, -0.7, -0.5] }, { element: 'H', pos: [0.8, 0.9, 0.2] }, { element: 'H', pos: [-0.8, -0.9, 0.2] }],
    bonds: [{ from: 0, to: 1, order: 1 }, { from: 0, to: 2, order: 1 }, { from: 1, to: 3, order: 1 }]
  },
  {
    id: 'so2',
    name: 'Sulfur Dioxide',
    formula: 'SO₂',
    description: 'A toxic gas with a pungent, irritating smell, expelled during volcanic eruptions.',
    atoms: [{ element: 'S', pos: [0, 0.3, 0] }, { element: 'O', pos: [-1.2, -0.4, 0] }, { element: 'O', pos: [1.2, -0.4, 0] }],
    bonds: [{ from: 0, to: 1, order: 2 }, { from: 0, to: 2, order: 2 }]
  },
  {
    id: 'h2s',
    name: 'Hydrogen Sulfide',
    formula: 'H₂S',
    description: 'A colorless gas recognized by its characteristic foul odor of rotten eggs.',
    atoms: [{ element: 'S', pos: [0, 0.2, 0] }, { element: 'H', pos: [-0.9, -0.7, 0] }, { element: 'H', pos: [0.9, -0.7, 0] }],
    bonds: [{ from: 0, to: 1, order: 1 }, { from: 0, to: 2, order: 1 }]
  },
  {
    id: 'sf6',
    name: 'Sulfur Hexafluoride',
    formula: 'SF₆',
    description: 'An extremely potent greenhouse gas that serves as an excellent electrical insulator.',
    atoms: [
      { element: 'S', pos: [0, 0, 0] }, { element: 'F', pos: [1.6, 0, 0] }, { element: 'F', pos: [-1.6, 0, 0] },
      { element: 'F', pos: [0, 1.6, 0] }, { element: 'F', pos: [0, -1.6, 0] }, { element: 'F', pos: [0, 0, 1.6] }, { element: 'F', pos: [0, 0, -1.6] }
    ],
    bonds: [{ from: 0, to: 1, order: 1 }, { from: 0, to: 2, order: 1 }, { from: 0, to: 3, order: 1 }, { from: 0, to: 4, order: 1 }, { from: 0, to: 5, order: 1 }, { from: 0, to: 6, order: 1 }]
  },
  {
    id: 'cf4',
    name: 'Tetrafluoromethane',
    formula: 'CF₄',
    description: 'Also known as carbon tetrafluoride. A simple, persistent perfluorocarbon gas.',
    atoms: [
      { element: 'C', pos: [0, 0, 0] }, { element: 'F', pos: [0, 1.3, 0] },
      { element: 'F', pos: [1.2, -0.4, 0] }, { element: 'F', pos: [-0.6, -0.4, 1.0] }, { element: 'F', pos: [-0.6, -0.4, -1.0] }
    ],
    bonds: [{ from: 0, to: 1, order: 1 }, { from: 0, to: 2, order: 1 }, { from: 0, to: 3, order: 1 }, { from: 0, to: 4, order: 1 }]
  },
  {
    id: 'acetone',
    name: 'Acetone',
    formula: 'C₃H₆O',
    description: 'The simplest ketone. A colorless, highly volatile, flammable organic solvent.',
    atoms: [
      { element: 'C', pos: [0, 0.2, 0] }, { element: 'O', pos: [0, 1.4, 0] },
      { element: 'C', pos: [1.2, -0.6, 0] }, { element: 'C', pos: [-1.2, -0.6, 0] },
      { element: 'H', pos: [1.2, -1.2, 0.86] }, { element: 'H', pos: [1.2, -1.2, -0.86] }, { element: 'H', pos: [2.1, -0.1, 0] },
      { element: 'H', pos: [-1.2, -1.2, 0.86] }, { element: 'H', pos: [-1.2, -1.2, -0.86] }, { element: 'H', pos: [-2.1, -0.1, 0] }
    ],
    bonds: [
      { from: 0, to: 1, order: 2 }, { from: 0, to: 2, order: 1 }, { from: 0, to: 3, order: 1 },
      { from: 2, to: 4, order: 1 }, { from: 2, to: 5, order: 1 }, { from: 2, to: 6, order: 1 },
      { from: 3, to: 7, order: 1 }, { from: 3, to: 8, order: 1 }, { from: 3, to: 9, order: 1 }
    ]
  }
];
