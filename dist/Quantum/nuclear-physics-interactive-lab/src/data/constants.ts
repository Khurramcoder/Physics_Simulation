import { NuclideData, RadioactiveIsotope, NuclearReactionPreset } from '../types';

export const PHYSICAL_CONSTANTS = {
  // Speed of light in vacuum
  c: 2.99792458e8, // m/s
  // Elementary charge
  e: 1.602176634e-19, // C
  // Reduced Planck constant
  hbar: 1.054571817e-34, // J*s
  hbar_MeV_s: 6.582119569e-22, // MeV*s
  // Coulomb constant k_e = 1 / (4 * pi * epsilon_0)
  ke: 8.9875517923e9, // N*m^2/C^2
  // ke * e^2 in MeV * fm
  ke_e2_MeV_fm: 1.4399644, // MeV * fm
  // Atomic mass unit (u) in kg and MeV/c^2
  u_kg: 1.66053906660e-27, // kg
  u_MeV: 931.4940954, // MeV/c^2
  // Proton rest mass
  mp_u: 1.007276466621,
  mp_kg: 1.67262192369e-27,
  mp_MeV: 938.27208816,
  // Hydrogen-1 atom rest mass (proton + electron)
  mH1_u: 1.00782503224,
  // Neutron rest mass
  mn_u: 1.00866491588,
  mn_kg: 1.67492749804e-27,
  mn_MeV: 939.56542052,
  // Electron rest mass
  me_u: 0.000548579909,
  me_MeV: 0.51099895,
  // Alpha particle mass
  m_alpha_u: 4.001506179,
  m_He4_atom_u: 4.002603254,
  // Nuclear characteristic radius parameter
  R0: 1.2, // fm (1.2 x 10^-15 m)
  // Standard nuclear core density
  rho_0_mass: 2.3e17, // kg/m^3
  rho_0_nucleons: 0.17, // nucleons/fm^3
  // Avogadro's number
  NA: 6.02214076e23,
};

// Key nuclides across the periodic table for the Binding Energy Curve and Analysis
export const NUCLIDE_DATA_LIBRARY: NuclideData[] = [
  { symbol: '¹H', name: 'Hydrogen-1 (Protium)', Z: 1, N: 0, A: 1, atomicMass: 1.007825, bindingEnergy: 0.0, bindingEnergyPerNucleon: 0.0, isStable: true },
  { symbol: '²H', name: 'Deuterium', Z: 1, N: 1, A: 2, atomicMass: 2.014102, bindingEnergy: 2.224, bindingEnergyPerNucleon: 1.112, isStable: true },
  { symbol: '³H', name: 'Tritium', Z: 1, N: 2, A: 3, atomicMass: 3.016049, bindingEnergy: 8.482, bindingEnergyPerNucleon: 2.827, halfLifeStr: '12.32 y', decayMode: 'β⁻', isStable: false },
  { symbol: '³He', name: 'Helium-3', Z: 2, N: 1, A: 3, atomicMass: 3.016029, bindingEnergy: 7.718, bindingEnergyPerNucleon: 2.573, isStable: true },
  { symbol: '⁴He', name: 'Helium-4 (Alpha particle)', Z: 2, N: 2, A: 4, atomicMass: 4.002603, bindingEnergy: 28.296, bindingEnergyPerNucleon: 7.074, isStable: true },
  { symbol: '⁶Li', name: 'Lithium-6', Z: 3, N: 3, A: 6, atomicMass: 6.015122, bindingEnergy: 31.995, bindingEnergyPerNucleon: 5.332, isStable: true },
  { symbol: '⁷Li', name: 'Lithium-7', Z: 3, N: 4, A: 7, atomicMass: 7.016004, bindingEnergy: 39.245, bindingEnergyPerNucleon: 5.606, isStable: true },
  { symbol: '⁹Be', name: 'Beryllium-9', Z: 4, N: 5, A: 9, atomicMass: 9.012182, bindingEnergy: 58.165, bindingEnergyPerNucleon: 6.463, isStable: true },
  { symbol: '¹²C', name: 'Carbon-12', Z: 6, N: 6, A: 12, atomicMass: 12.000000, bindingEnergy: 92.162, bindingEnergyPerNucleon: 7.680, isStable: true },
  { symbol: '¹⁴N', name: 'Nitrogen-14', Z: 7, N: 7, A: 14, atomicMass: 14.003074, bindingEnergy: 104.659, bindingEnergyPerNucleon: 7.476, isStable: true },
  { symbol: '¹⁶O', name: 'Oxygen-16', Z: 8, N: 8, A: 16, atomicMass: 15.994915, bindingEnergy: 127.619, bindingEnergyPerNucleon: 7.976, isStable: true },
  { symbol: '²⁰Ne', name: 'Neon-20', Z: 10, N: 10, A: 20, atomicMass: 19.992440, bindingEnergy: 160.645, bindingEnergyPerNucleon: 8.032, isStable: true },
  { symbol: '²⁴Mg', name: 'Magnesium-24', Z: 12, N: 12, A: 24, atomicMass: 23.985042, bindingEnergy: 198.257, bindingEnergyPerNucleon: 8.261, isStable: true },
  { symbol: '²⁸Si', name: 'Silicon-28', Z: 14, N: 14, A: 28, atomicMass: 27.976927, bindingEnergy: 236.537, bindingEnergyPerNucleon: 8.448, isStable: true },
  { symbol: '³²S', name: 'Sulfur-32', Z: 16, N: 16, A: 32, atomicMass: 31.972071, bindingEnergy: 271.780, bindingEnergyPerNucleon: 8.493, isStable: true },
  { symbol: '⁴⁰Ca', name: 'Calcium-40', Z: 20, N: 20, A: 40, atomicMass: 39.962591, bindingEnergy: 342.052, bindingEnergyPerNucleon: 8.551, isStable: true },
  { symbol: '⁵⁶Fe', name: 'Iron-56', Z: 26, N: 30, A: 56, atomicMass: 55.934937, bindingEnergy: 492.254, bindingEnergyPerNucleon: 8.790, isStable: true },
  { symbol: '⁶²Ni', name: 'Nickel-62 (Most bound nuclide)', Z: 28, N: 34, A: 62, atomicMass: 61.928345, bindingEnergy: 545.259, bindingEnergyPerNucleon: 8.795, isStable: true },
  { symbol: '⁶⁴Zn', name: 'Zinc-64', Z: 30, N: 34, A: 64, atomicMass: 63.929142, bindingEnergy: 559.099, bindingEnergyPerNucleon: 8.736, isStable: true },
  { symbol: '⁸⁴Kr', name: 'Krypton-84', Z: 36, N: 48, A: 84, atomicMass: 83.911507, bindingEnergy: 732.256, bindingEnergyPerNucleon: 8.717, isStable: true },
  { symbol: '¹⁰⁷Ag', name: 'Silver-107', Z: 47, N: 60, A: 107, atomicMass: 106.905097, bindingEnergy: 915.286, bindingEnergyPerNucleon: 8.554, isStable: true },
  { symbol: '¹²⁰Sn', name: 'Tin-120', Z: 50, N: 70, A: 120, atomicMass: 119.902195, bindingEnergy: 1020.546, bindingEnergyPerNucleon: 8.505, isStable: true },
  { symbol: '¹⁴¹Ba', name: 'Barium-141', Z: 56, N: 85, A: 141, atomicMass: 140.914411, bindingEnergy: 1175.485, bindingEnergyPerNucleon: 8.337, halfLifeStr: '18.27 min', decayMode: 'β⁻', isStable: false },
  { symbol: '¹⁹⁷Au', name: 'Gold-197', Z: 79, N: 118, A: 197, atomicMass: 196.966569, bindingEnergy: 1559.403, bindingEnergyPerNucleon: 7.916, isStable: true },
  { symbol: '²⁰⁸Pb', name: 'Lead-208 (Doubly Magic)', Z: 82, N: 126, A: 208, atomicMass: 207.976652, bindingEnergy: 1636.430, bindingEnergyPerNucleon: 7.867, isStable: true },
  { symbol: '²¹²Po', name: 'Polonium-212', Z: 84, N: 128, A: 212, atomicMass: 211.988868, bindingEnergy: 1654.341, bindingEnergyPerNucleon: 7.803, halfLifeStr: '0.299 µs', decayMode: 'α', isStable: false },
  { symbol: '²²²Rn', name: 'Radon-222', Z: 86, N: 136, A: 222, atomicMass: 222.017578, bindingEnergy: 1708.204, bindingEnergyPerNucleon: 7.695, halfLifeStr: '3.823 d', decayMode: 'α', isStable: false },
  { symbol: '²²⁶Ra', name: 'Radium-226', Z: 88, N: 138, A: 226, atomicMass: 226.025410, bindingEnergy: 1731.595, bindingEnergyPerNucleon: 7.662, halfLifeStr: '1600 y', decayMode: 'α', isStable: false },
  { symbol: '²³⁵U', name: 'Uranium-235 (Fissile)', Z: 92, N: 143, A: 235, atomicMass: 235.043930, bindingEnergy: 1783.871, bindingEnergyPerNucleon: 7.591, halfLifeStr: '7.04 × 10⁸ y', decayMode: 'α', isStable: false },
  { symbol: '²³⁸U', name: 'Uranium-238 (Fertile)', Z: 92, N: 146, A: 238, atomicMass: 238.050788, bindingEnergy: 1801.694, bindingEnergyPerNucleon: 7.570, halfLifeStr: '4.468 × 10⁹ y', decayMode: 'α', isStable: false },
  { symbol: '²³⁹Pu', name: 'Plutonium-239', Z: 94, N: 145, A: 239, atomicMass: 239.052163, bindingEnergy: 1806.918, bindingEnergyPerNucleon: 7.560, halfLifeStr: '24110 y', decayMode: 'α', isStable: false },
];

export const RADIOACTIVE_ISOTOPES_PRESETS: RadioactiveIsotope[] = [
  {
    id: 'c14',
    name: 'Carbon-14',
    symbol: '¹⁴C',
    parentA: 14,
    parentZ: 6,
    daughterSymbol: '¹⁴N',
    halfLifeValue: 5730 * 365.25 * 24 * 3600, // in seconds
    halfLifeDisplay: '5,730 years',
    decayMode: 'beta-minus',
    decayConstant: Math.LN2 / (5730 * 365.25 * 24 * 3600),
    description: 'Crucial for archaeological radiocarbon dating of organic matter up to ~50,000 years old.',
  },
  {
    id: 'i131',
    name: 'Iodine-131',
    symbol: '¹³¹I',
    parentA: 131,
    parentZ: 53,
    daughterSymbol: '¹³¹Xe',
    halfLifeValue: 8.02 * 24 * 3600,
    halfLifeDisplay: '8.02 days',
    decayMode: 'beta-minus',
    decayConstant: Math.LN2 / (8.02 * 24 * 3600),
    description: 'Used worldwide in nuclear medicine to diagnose and treat thyroid carcinoma.',
  },
  {
    id: 'co60',
    name: 'Cobalt-60',
    symbol: '⁶⁰Co',
    parentA: 60,
    parentZ: 27,
    daughterSymbol: '⁶⁰Ni',
    halfLifeValue: 5.27 * 365.25 * 24 * 3600,
    halfLifeDisplay: '5.27 years',
    decayMode: 'beta-minus',
    decayConstant: Math.LN2 / (5.27 * 365.25 * 24 * 3600),
    description: 'High-energy gamma emitter used in external beam radiation therapy and medical tool sterilization.',
  },
  {
    id: 'rn222',
    name: 'Radon-222',
    symbol: '²²²Rn',
    parentA: 222,
    parentZ: 86,
    daughterSymbol: '²¹⁸Po',
    halfLifeValue: 3.82 * 24 * 3600,
    halfLifeDisplay: '3.82 days',
    decayMode: 'alpha',
    decayConstant: Math.LN2 / (3.82 * 24 * 3600),
    description: 'Noble radioactive gas produced in uranium decay chains; primary source of natural background radiation.',
  },
  {
    id: 'po212',
    name: 'Polonium-212',
    symbol: '²¹²Po',
    parentA: 212,
    parentZ: 84,
    daughterSymbol: '²⁰⁸Pb',
    halfLifeValue: 2.99e-7,
    halfLifeDisplay: '0.299 microseconds',
    decayMode: 'alpha',
    decayConstant: Math.LN2 / 2.99e-7,
    description: 'Extremely short-lived alpha emitter illustrating Geiger-Nuttall quantum barrier penetration.',
  },
  {
    id: 'u238',
    name: 'Uranium-238',
    symbol: '²³⁸U',
    parentA: 238,
    parentZ: 92,
    daughterSymbol: '²³⁴Th',
    halfLifeValue: 4.468e9 * 365.25 * 24 * 3600,
    halfLifeDisplay: '4.468 billion years',
    decayMode: 'alpha',
    decayConstant: Math.LN2 / (4.468e9 * 365.25 * 24 * 3600),
    description: 'Primordial isotope used for geological uranium-lead dating of Earth rocks and meteorites.',
  },
  {
    id: 'k40',
    name: 'Potassium-40',
    symbol: '⁴⁰K',
    parentA: 40,
    parentZ: 19,
    daughterSymbol: '⁴⁰Ar / ⁴⁰Ca',
    halfLifeValue: 1.248e9 * 365.25 * 24 * 3600,
    halfLifeDisplay: '1.248 billion years',
    decayMode: 'beta-minus',
    decayConstant: Math.LN2 / (1.248e9 * 365.25 * 24 * 3600),
    description: 'Naturally occurring isotope responsible for internal radioactivity in human tissue and potassium-argon rock dating.',
  },
];

export const NUCLEAR_REACTIONS_LIBRARY: NuclearReactionPreset[] = [
  {
    id: 'rutherford_proton',
    name: "Rutherford's 1919 Proton Discovery",
    projectile: { name: 'Alpha Particle', symbol: '⁴He', mass: 4.002603, Z: 2, A: 4 },
    target: { name: 'Nitrogen-14', symbol: '¹⁴N', mass: 14.003074, Z: 7, A: 14 },
    product: { name: 'Oxygen-17', symbol: '¹⁷O', mass: 16.999132, Z: 8, A: 17 },
    ejected: { name: 'Proton', symbol: '¹H', mass: 1.007825, Z: 1, A: 1 },
    notes: 'First artificial nuclear transmutation in human history. Endothermic reaction requiring threshold kinetic energy.',
  },
  {
    id: 'chadwick_neutron',
    name: "Chadwick's 1932 Neutron Discovery",
    projectile: { name: 'Alpha Particle', symbol: '⁴He', mass: 4.002603, Z: 2, A: 4 },
    target: { name: 'Beryllium-9', symbol: '⁹Be', mass: 9.012182, Z: 4, A: 9 },
    product: { name: 'Carbon-12', symbol: '¹²C', mass: 12.000000, Z: 6, A: 12 },
    ejected: { name: 'Neutron', symbol: '¹n', mass: 1.008665, Z: 0, A: 1 },
    notes: 'Exothermic reaction that emitted high-penetrating neutral radiation, confirming the existence of the neutron.',
  },
  {
    id: 'dt_fusion',
    name: 'Deuterium-Tritium (D-T) Thermonuclear Fusion',
    projectile: { name: 'Deuterium', symbol: '²H', mass: 2.014102, Z: 1, A: 2 },
    target: { name: 'Tritium', symbol: '³H', mass: 3.016049, Z: 1, A: 3 },
    product: { name: 'Helium-4', symbol: '⁴He', mass: 4.002603, Z: 2, A: 4 },
    ejected: { name: 'Neutron', symbol: '¹n', mass: 1.008665, Z: 0, A: 1 },
    notes: 'Primary reaction targeted in magnetic confinement fusion (ITER) and tokamak reactors, yielding 17.59 MeV.',
  },
  {
    id: 'u235_fission',
    name: 'Uranium-235 Thermal Neutron Induced Fission',
    projectile: { name: 'Thermal Neutron', symbol: '¹n', mass: 1.008665, Z: 0, A: 1 },
    target: { name: 'Uranium-235', symbol: '²³⁵U', mass: 235.043930, Z: 92, A: 235 },
    product: { name: 'Barium-141 + Krypton-92', symbol: '¹⁴¹Ba + ⁹²Kr', mass: 140.914411 + 91.926156, Z: 92, A: 233 },
    ejected: { name: '2 Prompt Neutrons', symbol: '2 ¹n', mass: 2 * 1.008665, Z: 0, A: 2 },
    notes: 'Representative fission channel in commercial light-water nuclear power reactors, releasing ~173 MeV of kinetic & prompt energy.',
  },
  {
    id: 'pp_chain_1',
    name: 'Solar Proton-Proton Chain (Step 1)',
    projectile: { name: 'Proton', symbol: '¹p', mass: 1.007825, Z: 1, A: 1 },
    target: { name: 'Proton', symbol: '¹p', mass: 1.007825, Z: 1, A: 1 },
    product: { name: 'Deuteron', symbol: '²H', mass: 2.014102, Z: 1, A: 2 },
    ejected: { name: 'Positron + Neutrino', symbol: 'e⁺ + ν', mass: 0.000549, Z: 1, A: 0 },
    notes: 'Weak-force mediated step that powers the Sun and main-sequence stars by converting protons into deuterons.',
  },
];
