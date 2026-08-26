// ============================================================
// BSc Physics Dashboard — Asset Metadata
// ============================================================
// Every educational resource in the project is catalogued here
// with human-friendly titles, descriptions, LaTeX tag previews,
// and cross-links between theory PDFs and their matching labs.
// ============================================================

import type {
  PhysicsModule as PM,
  Resource as Res,
  LabCategory,
  ResourceType,
  FormulaReference,
} from '../types';

// Re-export types for backward compatibility
export type { ResourceType };
export type PhysicsModule = PM & { category: LabCategory; keywords: string[] };
export type Resource = Res & { tags?: string[]; complexity?: 'beginner' | 'intermediate' | 'advanced' };

// ── Category Configurations ──────────────────────────────────

export const categoryConfig = [
  {
    id: 'Mechanics' as const,
    displayName: 'Classical Mechanics',
    icon: 'Orbit',
    accentHex: '#F59E0B',
    accentGlow: 'rgba(245, 158, 11, 0.15)',
    order: 1,
  },
  {
    id: 'Electromagnetism' as const,
    displayName: 'Electromagnetism',
    icon: 'Zap',
    accentHex: '#06B6D4',
    accentGlow: 'rgba(6, 182, 212, 0.15)',
    order: 2,
  },
  {
    id: 'Waves & Acoustics' as const,
    displayName: 'Waves & Acoustics',
    icon: 'Waves',
    accentHex: '#38BDF8',
    accentGlow: 'rgba(56, 189, 248, 0.15)',
    order: 3,
  },
  {
    id: 'Quantum' as const,
    displayName: 'Quantum Mechanics',
    icon: 'Atom',
    accentHex: '#8B5CF6',
    accentGlow: 'rgba(139, 92, 246, 0.15)',
    order: 4,
  },
  {
    id: 'Nuclear Physics' as const,
    displayName: 'Nuclear Physics',
    icon: 'Radiation',
    accentHex: '#10B981',
    accentGlow: 'rgba(16, 185, 129, 0.15)',
    order: 5,
  },
  {
    id: 'Relativity' as const,
    displayName: 'Relativity',
    icon: 'Compass',
    accentHex: '#EC4899',
    accentGlow: 'rgba(236, 72, 153, 0.15)',
    order: 6,
  },
  {
    id: 'Heat & Thermodynamics' as const,
    displayName: 'Heat & Thermodynamics',
    icon: 'Flame',
    accentHex: '#EF4444',
    accentGlow: 'rgba(239, 68, 68, 0.15)',
    order: 7,
  },
  {
    id: 'Electronics' as const,
    displayName: 'Electronics',
    icon: 'Cpu',
    accentHex: '#14B8A6',
    accentGlow: 'rgba(20, 184, 166, 0.15)',
    order: 8,
  },
  {
    id: 'Foundations' as const,
    displayName: 'Foundations (FSc)',
    icon: 'BookOpen',
    accentHex: '#F43F5E',
    accentGlow: 'rgba(244, 63, 94, 0.15)',
    order: 9,
  },
];

// ── Modules ──────────────────────────────────────────────────

export const modules: PhysicsModule[] = [
  {
    id: 'mechanics',
    name: 'Classical Mechanics & Dynamics',
    shortName: 'Mechanics',
    description:
      'Newtonian dynamics, conservation laws, Lagrangian & Hamiltonian formalisms, rotational motion, gyroscopic precession, and systems of interacting particles.',
    category: 'Mechanics',
    icon: 'Orbit',
    accentHex: '#F59E0B',
    accentGlow: 'rgba(245, 158, 11, 0.15)',
    keywords: ['Newton', 'Forces', 'Motion', 'Energy', 'Momentum', 'Rotation', 'Dynamics', 'Lagrangian'],
  },
  {
    id: 'electromagnetism',
    name: 'Electromagnetism & Circuits',
    shortName: 'Electromagnetism',
    description:
      'Coulomb\'s law through Maxwell\'s equations, DC/AC circuit analysis, Faraday\'s induction, Gauss\'s law, and semiconductor electronics fundamentals.',
    category: 'Electromagnetism',
    icon: 'Zap',
    accentHex: '#06B6D4',
    accentGlow: 'rgba(6, 182, 212, 0.15)',
    keywords: ['Electric', 'Magnetic', 'Circuit', 'Faraday', 'Maxwell', 'Induction', 'Field'],
  },
  {
    id: 'waves',
    name: 'Waves, Acoustics & Fluids',
    shortName: 'Waves & Fluids',
    description:
      'Simple harmonic motion, wave propagation, superposition, acoustics, sound phenomena, and introductory fluid dynamics.',
    category: 'Waves & Acoustics',
    icon: 'Waves',
    accentHex: '#38BDF8',
    accentGlow: 'rgba(56, 189, 248, 0.15)',
    keywords: ['Wave', 'Sound', 'Doppler', 'Oscillation', 'Interference', 'Acoustics', 'Fluid'],
  },
  {
    id: 'quantum',
    name: 'Quantum Mechanics & Relativity',
    shortName: 'Quantum & Relativity',
    description:
      'Wave-particle duality, Schrödinger equation, quantum tunnelling, photoelectric effect, special & general relativity, Lorentz transformations.',
    category: 'Quantum',
    icon: 'Atom',
    accentHex: '#8B5CF6',
    accentGlow: 'rgba(139, 92, 246, 0.15)',
    keywords: ['Quantum', 'Schrodinger', 'Tunneling', 'Photon', 'Wave-particle', 'Probability'],
  },
  {
    id: 'nuclear',
    name: 'Nuclear & Reactor Physics',
    shortName: 'Nuclear Physics',
    description:
      'Nuclear structure, radioactive decay, binding energy, fission/fusion reactions, and nuclear reactor principles & control mechanisms.',
    category: 'Nuclear Physics',
    icon: 'Radiation',
    accentHex: '#10B981',
    accentGlow: 'rgba(16, 185, 129, 0.15)',
    keywords: ['Nuclear', 'Radioactive', 'Decay', 'Reactor', 'Fission', 'Fusion', 'Half-life'],
  },
  {
    id: 'relativity',
    name: 'Special & General Relativity',
    shortName: 'Relativity',
    description:
      'Spacetime, Lorentz transformations, time dilation, length contraction, mass-energy equivalence, and curved spacetime geometry.',
    category: 'Relativity',
    icon: 'Compass',
    accentHex: '#EC4899',
    accentGlow: 'rgba(236, 72, 153, 0.15)',
    keywords: ['Relativity', 'Einstein', 'Spacetime', 'Lorentz', 'Gravity', 'Curvature'],
  },
  {
    id: 'thermodynamics',
    name: 'Heat & Thermodynamics',
    shortName: 'Thermodynamics',
    description:
      'Temperature, heat transfer, laws of thermodynamics, entropy, phase transitions, and thermal properties of matter.',
    category: 'Heat & Thermodynamics',
    icon: 'Flame',
    accentHex: '#EF4444',
    accentGlow: 'rgba(239, 68, 68, 0.15)',
    keywords: ['Heat', 'Thermodynamics', 'Temperature', 'Entropy', 'Energy', 'Thermal'],
  },
  {
    id: 'electronics',
    name: 'Electronics & Semiconductors',
    shortName: 'Electronics',
    description:
      'Semiconductor physics, diodes, transistors, logic gates, amplifiers, and digital electronics fundamentals.',
    category: 'Electronics',
    icon: 'Cpu',
    accentHex: '#14B8A6',
    accentGlow: 'rgba(20, 184, 166, 0.15)',
    keywords: ['Diode', 'Transistor', 'Semiconductor', 'Circuit', 'Amplifier', 'Logic'],
  },
  {
    id: 'foundations',
    name: 'Foundations & Intermediate Physics',
    shortName: 'Foundations (FSc)',
    description:
      'Vector algebra, physical quantities & measurement, dimensional analysis, and FSc-level physics chapters bridging to BSc coursework.',
    category: 'Foundations',
    icon: 'BookOpen',
    accentHex: '#F43F5E',
    accentGlow: 'rgba(244, 63, 94, 0.15)',
    keywords: ['Vectors', 'Measurement', 'Units', 'Dimensional', 'FSc', 'Foundation'],
  },
];

// ── Resources ────────────────────────────────────────────────

const resourceCatalog: Resource[] = [
  // ═══════════════════════════════════════════════════════════
  //  CLASSICAL MECHANICS & DYNAMICS
  // ═══════════════════════════════════════════════════════════

  // Theory
  {
    id: 'mech-pdf-particle-dynamics',
    title: 'Particle Dynamics',
    description:
      'Newton\'s laws applied to single-particle systems, free-body diagrams, friction, and constrained motion problems.',
    type: 'pdf',
    moduleId: 'mechanics',
    filePath: 'chapter06_particle_dynamics.pdf',
    latex: 'F = ma',
    estimatedTime: 45,
    relatedResources: ['mech-sim-dynamics'],
    tags: ['Forces', 'Newton\'s Laws', 'Theory'],
    complexity: 'beginner',
  },
  {
    id: 'mech-pdf-conservation-energy',
    title: 'Conservation of Energy',
    description:
      'Work-energy theorem, conservative and non-conservative forces, potential energy functions, and energy conservation in isolated systems.',
    type: 'pdf',
    moduleId: 'mechanics',
    filePath: 'conservation_of_energy.pdf',
    latex: 'K_i + U_i = K_f + U_f',
    estimatedTime: 40,
    tags: ['Energy', 'Work', 'Theory'],
    complexity: 'intermediate',
  },
  {
    id: 'mech-pdf-system-particles',
    title: 'System of Particles',
    description:
      'Centre-of-mass dynamics, internal vs. external forces, momentum conservation, collisions, and multi-body interaction analysis.',
    type: 'pdf',
    moduleId: 'mechanics',
    filePath: 'system_of_particles.pdf',
    latex: '\\vec{p}_{\\text{total}} = M\\vec{v}_{cm}',
    estimatedTime: 50,
    relatedResources: ['mech-sim-system-particles'],
    tags: ['Momentum', 'Collisions', 'Multi-body', 'Theory'],
    complexity: 'intermediate',
  },
  {
    id: 'mech-pdf-analytic-dynamics',
    title: 'Analytic Dynamics II',
    description:
      'Lagrangian & Hamiltonian mechanics, generalised coordinates, Euler-Lagrange equations, and variational principles.',
    type: 'pdf',
    moduleId: 'mechanics',
    filePath: 'mechanics-iii-analytic-dynamics-ii-dr-babar-ahmad.pdf',
    latex: '\\mathcal{L} = T - V',
    estimatedTime: 60,
    relatedResources: ['mech-sim-lagrangian'],
    tags: ['Lagrangian', 'Hamiltonian', 'Advanced', 'Theory'],
    complexity: 'advanced',
  },

  // Simulations
  {
    id: 'mech-sim-dynamics',
    title: 'Particle Dynamics Simulator',
    description:
      'Interactive simulation of Newtonian forces, acceleration, and trajectory computation for single-particle systems.',
    type: 'simulation',
    moduleId: 'mechanics',
    filePath: 'Dynamics/Dynamics.html',
    latex: 'a = \\frac{F_{net}}{m}',
    estimatedTime: 20,
    relatedResources: ['mech-pdf-particle-dynamics'],
    tags: ['Interactive Controls', 'Real-time Graph', '2D Visualization'],
    complexity: 'beginner',
  },
  {
    id: 'mech-sim-circular-motion',
    title: 'Circular Motion Lab',
    description:
      'Explore centripetal acceleration, angular velocity, and tangential forces in uniform and non-uniform circular paths.',
    type: 'simulation',
    moduleId: 'mechanics',
    filePath: 'Dynamics/Circular_motion.html',
    latex: 'a_c = \\frac{v^2}{r}',
    estimatedTime: 15,
    tags: ['Interactive Controls', '2D Visualization'],
    complexity: 'beginner',
  },
  {
    id: 'mech-sim-projectile',
    title: 'Projectile Motion',
    description:
      'Launch projectiles with variable angle, speed, and gravity to visualise parabolic trajectories and range optimization.',
    type: 'simulation',
    moduleId: 'mechanics',
    filePath: 'Dynamics/Projectial.html',
    latex: 'R = \\frac{v_0^2 \\sin 2\\theta}{g}',
    estimatedTime: 15,
    tags: ['Interactive Controls', 'Physics Engine', 'Trajectory Visualization'],
    complexity: 'beginner',
  },
  {
    id: 'mech-sim-lagrangian',
    title: 'Lagrangian Mechanics Lab',
    description:
      'Visualise generalised coordinates, Euler-Lagrange equations, and the principle of least action in multi-body systems.',
    type: 'simulation',
    moduleId: 'mechanics',
    filePath: 'Dynamics/Lagrangian.html',
    latex: '\\frac{d}{dt}\\frac{\\partial \\mathcal{L}}{\\partial \\dot{q}} - \\frac{\\partial \\mathcal{L}}{\\partial q} = 0',
    estimatedTime: 25,
    relatedResources: ['mech-pdf-analytic-dynamics'],
    tags: ['Advanced', '3D Visualization', 'LaTeX Support'],
    complexity: 'advanced',
  },
  {
    id: 'mech-sim-gyroscope',
    title: 'Gyroscope & Precession',
    description:
      'Simulate gyroscopic precession, nutation, and torque-induced angular momentum changes in a spinning top.',
    type: 'simulation',
    moduleId: 'mechanics',
    filePath: 'Dynamics/Top_gyroscope.html',
    latex: '\\vec{\\tau} = \\frac{d\\vec{L}}{dt}',
    estimatedTime: 20,
    tags: ['3D Visualization', 'Physics Engine', 'Interactive Controls'],
    complexity: 'intermediate',
  },
  {
    id: 'mech-sim-gyroscope-lab',
    title: 'Advanced Gyroscope Laboratory',
    description:
      'Detailed gyroscope experiment with adjustable spin rate, mass distribution, and real-time precession angle measurement.',
    type: 'simulation',
    moduleId: 'mechanics',
    filePath: 'Dynamics/gyroscope-lab.html',
    latex: '\\Omega_p = \\frac{Mgr}{I\\omega}',
    estimatedTime: 25,
    tags: ['3D Visualization', 'Data Export', 'Advanced Instruments'],
    complexity: 'intermediate',
  },
  {
    id: 'mech-sim-system-particles',
    title: 'System of Particles Simulator',
    description:
      'Interact with multi-particle systems to study centre-of-mass motion, elastic/inelastic collisions, and momentum exchange.',
    type: 'simulation',
    moduleId: 'mechanics',
    filePath: 'Dynamics/System_of_partical.html',
    latex: '\\vec{r}_{cm} = \\frac{\\sum m_i \\vec{r}_i}{\\sum m_i}',
    estimatedTime: 20,
    relatedResources: ['mech-pdf-system-particles'],
    tags: ['Physics Engine', 'Collision Simulation', 'Real-time Graph'],
    complexity: 'intermediate',
  },
  {
    id: 'mech-lab-stress-tensor-visualizer',
    title: '3D Stress Tensor & Strain Workbench',
    description:
      'Explore stress and strain transformation in three dimensions with interactive tensor controls, principal stresses, Mohr circles, and a live 3D solid.',
    type: 'lab',
    moduleId: 'mechanics',
    filePath: '3D_Stress_tensor/stress-strain-workbench.html',
    latex: '\\sigma_{ij} = C_{ijkl}\\varepsilon_{kl}',
    estimatedTime: 30,
    tags: ['3D Visualization', 'Interactive Controls', 'Tensor Analysis', 'Data Export'],
    complexity: 'advanced',
  },
  {
    id: 'mech-lab-stress-strain',
    title: 'Stress & Strain Explorer',
    description: 'Interactive 3D stress and strain visualisation with tensor controls and material response analysis.',
    type: 'lab',
    moduleId: 'mechanics',
    filePath: '3D_Stress_tensor/Stress_strain.html',
    latex: '\\sigma = E\\varepsilon',
    estimatedTime: 25,
    tags: ['3D Visualization', 'Stress Analysis', 'Strain Analysis'],
    complexity: 'advanced',
  },
  {
    id: 'mech-lab-stress-tensor',
    title: '3D Stress Tensor Visualizer',
    description: 'Visualise normal and shear stress components on a three-dimensional element.',
    type: 'lab',
    moduleId: 'mechanics',
    filePath: '3D_Stress_tensor/Stress_tensor.html',
    latex: '\\boldsymbol{\\sigma} = [\\sigma_{ij}]',
    estimatedTime: 20,
    tags: ['3D Visualization', 'Tensor Analysis'],
    complexity: 'advanced',
  },
  {
    id: 'mech-lab-stress-tensor-capitalized',
    title: 'Stress Tensor Laboratory',
    description: 'Explore three-dimensional stress tensors and their physical interpretation through an interactive model.',
    type: 'lab',
    moduleId: 'mechanics',
    filePath: '3D_Stress_tensor/Stress_Tensor.html',
    latex: '\\tau = \\frac{F_t}{A}',
    estimatedTime: 20,
    tags: ['3D Visualization', 'Tensor Analysis'],
    complexity: 'advanced',
  },
  {
    id: 'mech-lab-stress-tensor-uppercase',
    title: 'Advanced Stress Tensor Model',
    description: 'Study stress components, deformation, and tensor transformations in an interactive three-dimensional lab.',
    type: 'lab',
    moduleId: 'mechanics',
    filePath: '3D_Stress_tensor/STRESS_Tensor.html',
    latex: '\\epsilon_{ij} = \\frac{1}{2}(u_{i,j} + u_{j,i})',
    estimatedTime: 20,
    tags: ['3D Visualization', 'Tensor Analysis'],
    complexity: 'advanced',
  },
  {
    id: 'mech-lab-stress-tensor-variant',
    title: 'Stress Tensor Experiment',
    description: 'Experiment with stress tensor values and observe the resulting three-dimensional deformation.',
    type: 'lab',
    moduleId: 'mechanics',
    filePath: '3D_Stress_tensor/Stress_tensor1.html',
    latex: '\\sigma_n = \\frac{F_n}{A}',
    estimatedTime: 20,
    tags: ['3D Visualization', 'Interactive Controls'],
    complexity: 'advanced',
  },
  {
    id: 'mech-lab-stress-strain-variant',
    title: 'Stress-Strain Simulation',
    description: 'Investigate the relationship between applied stress and material strain in a three-dimensional simulation.',
    type: 'lab',
    moduleId: 'mechanics',
    filePath: '3D_Stress_tensor/Stress-strain.html',
    latex: '\\varepsilon = \\frac{\\Delta L}{L_0}',
    estimatedTime: 20,
    tags: ['3D Visualization', 'Material Science'],
    complexity: 'advanced',
  },
  {
    id: 'mech-lab-stress-tensor-hyphenated',
    title: 'Stress Tensor 3D Lab',
    description: 'Explore stress vectors and tensor components using an interactive three-dimensional model.',
    type: 'lab',
    moduleId: 'mechanics',
    filePath: '3D_Stress_tensor/Stress-Tensor.html',
    latex: '\\vec{t} = \\boldsymbol{\\sigma}\\vec{n}',
    estimatedTime: 20,
    tags: ['3D Visualization', 'Tensor Analysis'],
    complexity: 'advanced',
  },

  // ═══════════════════════════════════════════════════════════
  //  ELECTROMAGNETISM & CIRCUITS
  // ═══════════════════════════════════════════════════════════

  // Theory
  {
    id: 'em-pdf-ac-circuits',
    title: 'Alternating Current Circuits',
    description:
      'AC voltage sources, impedance, phasors, RLC series & parallel circuits, resonance, and power factor analysis.',
    type: 'pdf',
    moduleId: 'electromagnetism',
    filePath: 'alternating_current_circuits.pdf',
    latex: 'Z = \\sqrt{R^2 + (X_L - X_C)^2}',
    estimatedTime: 55,
    relatedResources: ['em-sim-ac'],
  },
  {
    id: 'em-pdf-dc-circuits',
    title: 'DC Circuits',
    description:
      'Kirchhoff\'s laws, series & parallel resistor networks, Thevenin & Norton equivalents, and Wheatstone bridge analysis.',
    type: 'pdf',
    moduleId: 'electromagnetism',
    filePath: 'dc_circuits.pdf',
    latex: 'V = IR',
    estimatedTime: 50,
    relatedResources: ['em-sim-dc', 'em-lab-dc-circuits'],
  },
  {
    id: 'em-pdf-faraday',
    title: 'Faraday\'s Law of EM Induction',
    description:
      'Electromagnetic induction, Lenz\'s law, motional EMF, and time-varying magnetic flux in coils and solenoids.',
    type: 'pdf',
    moduleId: 'electromagnetism',
    filePath: 'faradays_law_of_em_induction.pdf',
    latex: '\\mathcal{E} = -\\frac{d\\Phi_B}{dt}',
    estimatedTime: 35,
    relatedResources: ['em-sim-faraday', 'em-lab-em-induction'],
  },
  {
    id: 'em-pdf-gauss',
    title: 'Gauss\'s Law',
    description:
      'Electric flux, Gaussian surfaces, charge distributions (spherical, cylindrical, planar), and dielectric materials.',
    type: 'pdf',
    moduleId: 'electromagnetism',
    filePath: 'gauss_law.pdf',
    latex: '\\oint \\vec{E} \\cdot d\\vec{A} = \\frac{Q_{enc}}{\\epsilon_0}',
    estimatedTime: 45,
    relatedResources: ['em-sim-gauss', 'em-sim-gauss-explorer'],
  },
  {
    id: 'em-pdf-inductance',
    title: 'Inductance',
    description:
      'Self-inductance, mutual inductance, energy stored in inductors, RL circuits, and transient response analysis.',
    type: 'pdf',
    moduleId: 'electromagnetism',
    filePath: 'inductance.pdf',
    latex: 'V_L = L\\frac{dI}{dt}',
    estimatedTime: 40,
    relatedResources: ['em-lab-em-induction'],
  },
  {
    id: 'em-pdf-ampere',
    title: 'Ampère\'s Law',
    description:
      'Magnetic fields from current distributions, Ampèrian loops, solenoids, toroids, and the Biot-Savart law.',
    type: 'pdf',
    moduleId: 'electromagnetism',
    filePath: 'amperes_law.pdf',
    latex: '\\oint \\vec{B} \\cdot d\\vec{l} = \\mu_0 I_{enc}',
    estimatedTime: 40,
    relatedResources: ['em-sim-ampere'],
  },

  // Simulations
  {
    id: 'em-image-ac-dc',
    title: 'AC/DC Circuit Reference',
    description: 'Visual reference for alternating-current and direct-current circuit concepts.',
    type: 'sketchnote',
    moduleId: 'electromagnetism',
    filePath: 'Electricity_&_Magnitisim/AC_DC.jpeg',
    tags: ['Sketchnote', 'AC', 'DC', 'Circuit Reference'],
  },
  {
    id: 'em-image-ampere-law',
    title: 'Ampere Law Reference',
    description: 'Visual reference showing magnetic fields and Ampere law concepts.',
    type: 'sketchnote',
    moduleId: 'electromagnetism',
    filePath: 'Electricity_&_Magnitisim/Ampear_law.jpeg',
    tags: ['Sketchnote', 'Ampere Law', 'Magnetic Field', 'Reference'],
  },
  {
    id: 'em-image-ampere-field',
    title: 'Ampere Field Map',
    description: 'Field-map reference for current distributions and Ampere law.',
    type: 'sketchnote',
    moduleId: 'electromagnetism',
    filePath: 'Electricity_&_Magnitisim/Amper_law1.png',
    tags: ['Sketchnote', 'Ampere Law', 'Field Map', 'Reference'],
  },
  {
    id: 'em-image-gauss-law',
    title: 'Gauss Law Reference',
    description: 'Visual reference for electric flux and Gaussian surfaces.',
    type: 'sketchnote',
    moduleId: 'electromagnetism',
    filePath: 'Electricity_&_Magnitisim/Gauss_law.png',
    tags: ['Sketchnote', 'Gauss Law', 'Electric Flux', 'Reference'],
  },
  {
    id: 'em-image-gauss-explorer',
    title: 'Electric Flux Exploration',
    description: 'Visual reference for charge distributions and electric flux.',
    type: 'sketchnote',
    moduleId: 'electromagnetism',
    filePath: 'Electricity_&_Magnitisim/Gauss_Law.png',
    tags: ['Sketchnote', 'Gauss Law', 'Electric Flux', 'Reference'],
  },
  {
    id: 'em-sim-coulomb',
    title: 'Coulomb\'s Law Explorer',
    description:
      'Place point charges and visualise electrostatic force vectors, field lines, and the inverse-square dependence.',
    type: 'simulation',
    moduleId: 'electromagnetism',
    filePath: 'Electricity_&_Magnitisim/Columbs_law.html',
    latex: 'F = k\\frac{q_1 q_2}{r^2}',
    estimatedTime: 15,
  },
  {
    id: 'em-sim-electric-field',
    title: 'Electric Field Visualiser',
    description:
      'Draw electric field lines for arbitrary charge configurations and observe superposition in real time.',
    type: 'simulation',
    moduleId: 'electromagnetism',
    filePath: 'Electricity_&_Magnitisim/Electric_field.html',
    latex: '\\vec{E} = \\frac{\\vec{F}}{q_0}',
    estimatedTime: 15,
  },
  {
    id: 'em-sim-electric-potential',
    title: 'Electric Potential Mapper',
    description:
      'Map equipotential surfaces and understand the relationship between electric field and voltage gradients.',
    type: 'simulation',
    moduleId: 'electromagnetism',
    filePath: 'Electricity_&_Magnitisim/Electric_Potential.html',
    latex: 'V = -\\int \\vec{E} \\cdot d\\vec{l}',
    estimatedTime: 15,
  },
  {
    id: 'em-sim-ampere',
    title: 'Ampère\'s Law Simulator',
    description:
      'Construct Ampèrian loops around current-carrying conductors and calculate enclosed magnetic flux density.',
    type: 'simulation',
    moduleId: 'electromagnetism',
    filePath: 'Electricity_&_Magnitisim/Ampear_Law.html',
    latex: '\\oint \\vec{B} \\cdot d\\vec{l} = \\mu_0 I_{enc}',
    estimatedTime: 20,
    relatedResources: ['em-pdf-ampere'],
  },
  {
    id: 'em-sim-gauss',
    title: 'Gauss\'s Law Simulator',
    description:
      'Build Gaussian surfaces around charge distributions and verify flux calculations with interactive 3D geometry.',
    type: 'simulation',
    moduleId: 'electromagnetism',
    filePath: 'Electricity_&_Magnitisim/Gauss_Law.html',
    latex: '\\Phi_E = \\frac{Q_{enc}}{\\epsilon_0}',
    estimatedTime: 20,
    relatedResources: ['em-pdf-gauss'],
  },
  {
    id: 'em-sim-gauss-explorer',
    title: 'Gauss\'s Law Deep Explorer',
    description:
      'Advanced exploration tool with multiple geometry presets (sphere, cylinder, plane) and dynamic flux computation.',
    type: 'simulation',
    moduleId: 'electromagnetism',
    filePath: 'Electricity_&_Magnitisim/gauss-law-explorer.html',
    estimatedTime: 25,
    relatedResources: ['em-pdf-gauss', 'em-sim-gauss'],
  },
  {
    id: 'em-sim-dc',
    title: 'DC Circuit Builder',
    description:
      'Drag-and-drop resistors, batteries, and wires to build DC circuits and measure voltage/current with virtual instruments.',
    type: 'simulation',
    moduleId: 'electromagnetism',
    filePath: 'Electricity_&_Magnitisim/DC.html',
    latex: 'P = IV',
    estimatedTime: 20,
    relatedResources: ['em-pdf-dc-circuits'],
  },
  {
    id: 'em-sim-ac',
    title: 'AC Circuit Analyser',
    description:
      'RLC circuit simulation with phasor diagrams, impedance plots, and real-time oscilloscope-style waveforms.',
    type: 'simulation',
    moduleId: 'electromagnetism',
    filePath: 'Electricity_&_Magnitisim/AC.html',
    latex: 'X_L = \\omega L, \\quad X_C = \\frac{1}{\\omega C}',
    estimatedTime: 20,
    relatedResources: ['em-pdf-ac-circuits'],
  },
  {
    id: 'em-sim-maxwell',
    title: 'Maxwell\'s Equations Visualiser',
    description:
      'Interactive demonstration of all four Maxwell equations with field line animations and displacement current.',
    type: 'simulation',
    moduleId: 'electromagnetism',
    filePath: 'Electricity_&_Magnitisim/Maxwell.html',
    latex: '\\nabla \\times \\vec{E} = -\\frac{\\partial \\vec{B}}{\\partial t}',
    estimatedTime: 25,
  },
  {
    id: 'em-sim-electronics',
    title: 'Electronics Fundamentals Lab',
    description:
      'Semiconductor device basics: diodes, transistors (BJT/FET), and simple amplifier circuit behaviour.',
    type: 'simulation',
    moduleId: 'electronics',
    filePath: 'Electronics/Electronics.html',
    estimatedTime: 20,
  },
  {
    id: 'em-sim-fem',
    title: 'Finite Element EM Solver',
    description:
      'Numerical solution of electromagnetic boundary-value problems using finite element methods with mesh visualisation.',
    type: 'simulation',
    moduleId: 'electromagnetism',
    filePath: 'Fluid/FEM.html',
    latex: '\\nabla^2 V = -\\frac{\\rho}{\\epsilon_0}',
    estimatedTime: 30,
  },
  {
    id: 'em-sim-faraday',
    title: 'Faraday\'s Induction Lab',
    description:
      'Move magnets through coils and observe induced EMF, Lenz\'s law direction, and flux change visualisation.',
    type: 'simulation',
    moduleId: 'electromagnetism',
    filePath: 'Electricity_&_Magnitisim/Faraday/index.html',
    latex: '\\mathcal{E} = -N\\frac{d\\Phi_B}{dt}',
    estimatedTime: 20,
    relatedResources: ['em-pdf-faraday'],
  },
  {
    id: 'em-sim-current-electricity',
    title: 'Current Electricity Explorer',
    description:
      'Visualise electron drift, current density, and resistance in conductors with adjustable material parameters.',
    type: 'simulation',
    moduleId: 'electromagnetism',
    filePath: 'Electricity_&_Magnitisim/current_electricity.html',
    latex: 'J = \\sigma E',
    estimatedTime: 15,
  },

  // Subdirectory Labs
  {
    id: 'em-lab-dc-circuits',
    title: 'DC Circuits Master Lab',
    description:
      'Full-featured DC circuit laboratory with component library, oscilloscope, and automated Kirchhoff verification.',
    type: 'lab',
    moduleId: 'electromagnetism',
    filePath: 'Electricity_&_Magnitisim/dc-circuits-master/index.html',
    latex: '\\sum V = 0 \\text{ (KVL)}',
    estimatedTime: 40,
    relatedResources: ['em-pdf-dc-circuits', 'em-sim-dc'],
  },
  {
    id: 'em-lab-em-induction',
    title: 'EM Induction & Inductance Lab',
    description:
      'Comprehensive laboratory covering electromagnetic induction, self/mutual inductance, and transformer principles.',
    type: 'lab',
    moduleId: 'electromagnetism',
    filePath: 'Electricity_&_Magnitisim/electromagnetic-induction-&-inductance-master/index.html',
    latex: 'M = k\\sqrt{L_1 L_2}',
    estimatedTime: 45,
    relatedResources: ['em-pdf-faraday', 'em-pdf-inductance'],
  },
  {
    id: 'em-lab-gauss',
    title: 'Gauss\'s Law Interactive Lab',
    description:
      'Step-by-step guided laboratory for Gauss\'s law with 3D Gaussian surface construction and flux integrals.',
    type: 'lab',
    moduleId: 'electromagnetism',
    filePath: 'Electricity_&_Magnitisim/Gauss_law/index.html',
    estimatedTime: 35,
    relatedResources: ['em-pdf-gauss'],
  },

  // ═══════════════════════════════════════════════════════════
  //  WAVES, ACOUSTICS & FLUIDS
  // ═══════════════════════════════════════════════════════════

  // Theory
  {
    id: 'waves-pdf-shm',
    title: 'Simple Harmonic Motion',
    description:
      'Oscillatory motion, spring-mass systems, pendulums, energy exchange, damped & driven oscillations, and resonance.',
    type: 'pdf',
    moduleId: 'waves',
    filePath: 'shm.pdf',
    latex: 'x(t) = A\\cos(\\omega t + \\phi)',
    estimatedTime: 55,
  },
  {
    id: 'waves-pdf-sound',
    title: 'Sound & Acoustics',
    description:
      'Longitudinal waves, speed of sound, Doppler effect, beats, standing waves in pipes, and acoustic intensity.',
    type: 'pdf',
    moduleId: 'waves',
    filePath: 'sound.pdf',
    latex: 'f\' = f\\frac{v \\pm v_o}{v \\mp v_s}',
    estimatedTime: 30,
  },
  {
    id: 'waves-pdf-waves',
    title: 'Wave Mechanics',
    description:
      'Transverse & longitudinal waves, wave equation, superposition, interference, diffraction, and standing wave patterns.',
    type: 'pdf',
    moduleId: 'waves',
    filePath: 'waves.pdf',
    latex: '\\frac{\\partial^2 y}{\\partial t^2} = v^2 \\frac{\\partial^2 y}{\\partial x^2}',
    estimatedTime: 50,
  },

  // Simulations
  {
    id: 'waves-sim-fluid',
    title: 'Fluid Dynamics Simulator',
    description:
      'Explore Bernoulli\'s equation, viscosity, laminar vs. turbulent flow, and continuity equation with visual fluid streams.',
    type: 'simulation',
    moduleId: 'waves',
    filePath: 'Fluid/Fluid.html',
    latex: 'P + \\frac{1}{2}\\rho v^2 + \\rho g h = \\text{const}',
    estimatedTime: 20,
  },

  // ═══════════════════════════════════════════════════════════
  //  QUANTUM MECHANICS & RELATIVITY
  // ═══════════════════════════════════════════════════════════

  // ═══════════════════════════════════════════════════════════
  //  HEAT & THERMODYNAMICS
  // ═══════════════════════════════════════════════════════════

  {
    id: 'thermo-sim-heat',
    title: 'Heat & Thermodynamics Simulator',
    description:
      'Explore temperature, heat transfer, thermal expansion, and thermodynamic processes through interactive visual models.',
    type: 'simulation',
    moduleId: 'thermodynamics',
    filePath: 'Heat and Thermodynamics/Heat.html',
    latex: 'Q = mc\Delta T',
    estimatedTime: 20,
  },

  // ═══════════════════════════════════════════════════════════
  //  ELECTRONICS & SEMICONDUCTORS
  // ═══════════════════════════════════════════════════════════

  {
    id: 'electronics-sim-foundations',
    title: 'Electronics Fundamentals',
    description:
      'Interactive introduction to electronic components, circuit behaviour, and semiconductor fundamentals.',
    type: 'simulation',
    moduleId: 'electronics',
    filePath: 'Electronics/Electronics1.html',
    estimatedTime: 20,
  },
  {
    id: 'electronics-sim-pn-junction',
    title: 'PN Junction Simulator',
    description:
      'Investigate depletion regions, biasing, carrier flow, and current-voltage behaviour in a semiconductor junction.',
    type: 'simulation',
    moduleId: 'electronics',
    filePath: 'Electronics/PN_junction.html',
    latex: 'I = I_0\left(e^{qV/kT} - 1\right)',
    estimatedTime: 25,
  },
  {
    id: 'electronics-sim-transistor',
    title: 'Transistor Simulator',
    description:
      'Explore transistor operation, amplification, switching, and the relationship between terminal currents and voltages.',
    type: 'simulation',
    moduleId: 'electronics',
    filePath: 'Electronics/Transister.html',
    estimatedTime: 25,
  },

  // Theory
  {
    id: 'qm-pdf-light-quantum',
    title: 'Light & Quantum Physics',
    description:
      'Blackbody radiation, photoelectric effect, Compton scattering, photon momentum, and wave-particle duality.',
    type: 'pdf',
    moduleId: 'quantum',
    filePath: 'chapter49_light_and_quantum_physics.pdf',
    latex: 'E = h\\nu',
    estimatedTime: 45,
    relatedResources: ['qm-sim-quantum'],
  },
  {
    id: 'qm-pdf-wave-matter',
    title: 'Wave Nature of Matter',
    description:
      'De Broglie wavelength, electron diffraction, Heisenberg uncertainty, and probability wave interpretation.',
    type: 'pdf',
    moduleId: 'quantum',
    filePath: 'chapter50_the_wave_nature_of_matter.pdf',
    latex: '\\lambda = \\frac{h}{p}',
    estimatedTime: 40,
  },
  {
    id: 'qm-pdf-quantum-physics',
    title: 'Quantum Physics (Advanced)',
    description:
      'Schrödinger equation, quantum tunnelling, hydrogen atom, orbital quantisation, spin, and perturbation theory.',
    type: 'pdf',
    moduleId: 'quantum',
    filePath: 'quantum_physics.pdf',
    latex: 'i\\hbar\\frac{\\partial}{\\partial t}\\Psi = \\hat{H}\\Psi',
    estimatedTime: 70,
    relatedResources: ['qm-sim-quantum', 'qm-lab-quantum'],
  },
  {
    id: 'qm-pdf-relativity',
    title: 'Special & General Relativity',
    description:
      'Lorentz transformations, time dilation, length contraction, mass-energy equivalence, and spacetime curvature.',
    type: 'pdf',
    moduleId: 'relativity',
    filePath: 'relativity.pdf',
    latex: 'E = mc^2',
    estimatedTime: 55,
    relatedResources: ['relativity-sim-lab', 'relativity-sim-overview'],
  },

  // Simulations
  {
    id: 'qm-sim-quantum',
    title: 'Quantum Physics Simulator',
    description:
      'Visualise wavefunctions, probability densities, and quantum state evolution in potential wells and barriers.',
    type: 'simulation',
    moduleId: 'quantum',
    filePath: 'Quantum/Quantum.html',
    latex: '|\\Psi|^2 = \\text{probability density}',
    estimatedTime: 20,
    relatedResources: ['qm-pdf-light-quantum', 'qm-pdf-quantum-physics'],
  },
  {
    id: 'relativity-sim-lab',
    title: 'Relativity Lab',
    description:
      'Interactive demonstrations of time dilation, length contraction, relativistic momentum, and twin paradox scenarios.',
    type: 'simulation',
    moduleId: 'relativity',
    filePath: 'STR/relativity-lab.html',
    latex: '\\gamma = \\frac{1}{\\sqrt{1 - v^2/c^2}}',
    estimatedTime: 25,
    relatedResources: ['qm-pdf-relativity', 'relativity-sim-overview'],
  },

  {
    id: 'relativity-sim-overview',
    title: 'Relativity Visualiser',
    description:
      'Explore special relativity concepts including time dilation, length contraction, simultaneity, and mass-energy equivalence.',
    type: 'simulation',
    moduleId: 'relativity',
    filePath: 'STR/relativity.html',
    latex: 'E = mc^2',
    estimatedTime: 20,
    relatedResources: ['qm-pdf-relativity', 'relativity-sim-lab'],
  },

  // Subdirectory Labs
  {
    id: 'qm-lab-quantum',
    title: 'Quantum Physics Interactive Laboratory',
    description:
      'Full-featured quantum mechanics laboratory with wavefunction solvers, probability animations, and measurement simulations.',
    type: 'lab',
    moduleId: 'quantum',
    filePath: 'Quantum/quantum-physics-interactive-laboratory/index.html',
    latex: '\\hat{H}\\psi_n = E_n\\psi_n',
    estimatedTime: 45,
    relatedResources: ['qm-pdf-quantum-physics'],
  },
  {
    id: 'qm-lab-str',
    title: 'Special Theory of Relativity Lab',
    description:
      'Comprehensive STR laboratory with Minkowski diagrams, worldline tracing, and relativistic kinematics visualisations.',
    type: 'lab',
    moduleId: 'relativity',
    filePath: 'STR/relativity.html',
    latex: 'ds^2 = -c^2 dt^2 + dx^2 + dy^2 + dz^2',
    estimatedTime: 40,
    relatedResources: ['qm-pdf-relativity', 'relativity-sim-lab'],
  },

  // ═══════════════════════════════════════════════════════════
  //  NUCLEAR & REACTOR PHYSICS
  // ═══════════════════════════════════════════════════════════

  // Theory
  {
    id: 'nuc-pdf-nuclear-physics',
    title: 'Nuclear Physics',
    description:
      'Nuclear structure, binding energy, radioactive decay (α, β, γ), half-life calculations, and nuclear reactions.',
    type: 'pdf',
    moduleId: 'nuclear',
    filePath: 'chapter54_nuclear_physics.pdf',
    latex: 'N(t) = N_0 e^{-\\lambda t}',
    estimatedTime: 50,
    relatedResources: ['nuc-sim-nuclear', 'nuc-lab-nuclear'],
  },
  {
    id: 'nuc-pdf-energy-nucleus',
    title: 'Energy from the Nucleus',
    description:
      'Nuclear fission chain reactions, fusion processes, mass defect, Q-value calculations, and reactor energy output.',
    type: 'pdf',
    moduleId: 'nuclear',
    filePath: 'chapter55_energy_from_nucleus.pdf',
    latex: 'Q = (\\Delta m)c^2',
    estimatedTime: 45,
    relatedResources: ['nuc-sim-reactor', 'nuc-sim-reactor-advanced'],
  },

  // Simulations
  {
    id: 'nuc-sim-nuclear',
    title: 'Nuclear Physics Simulator',
    description:
      'Explore radioactive decay chains, half-life curves, and nuclear transmutation reactions interactively.',
    type: 'simulation',
    moduleId: 'nuclear',
    filePath: 'Nuclear_Rector/Necular_physics.html',
    latex: 't_{1/2} = \\frac{\\ln 2}{\\lambda}',
    estimatedTime: 20,
    relatedResources: ['nuc-pdf-nuclear-physics'],
  },
  {
    id: 'nuc-sim-reactor',
    title: 'Nuclear Reactor Simulator',
    description:
      'Control rods, moderator, and coolant systems in a virtual nuclear reactor with real-time criticality feedback.',
    type: 'simulation',
    moduleId: 'nuclear',
    filePath: 'Nuclear_Rector/Nucler_reactor.html',
    latex: 'k_{eff} = \\frac{\\text{neutrons in gen } n+1}{\\text{neutrons in gen } n}',
    estimatedTime: 25,
    relatedResources: ['nuc-pdf-energy-nucleus'],
  },
  {
    id: 'nuc-sim-reactor-advanced',
    title: 'Advanced Reactor Control',
    description:
      'Advanced reactor simulation with neutron flux monitoring, temperature profiles, and emergency shutdown procedures.',
    type: 'simulation',
    moduleId: 'nuclear',
    filePath: 'Nuclear_Rector/Reactor1.html',
    estimatedTime: 30,
    relatedResources: ['nuc-pdf-energy-nucleus'],
  },
  {
    id: 'nuc-sim-reactor-simulator',
    title: 'Reactor Operations Simulator',
    description:
      'Full reactor operations panel with startup/shutdown sequences, power level control, and safety system monitoring.',
    type: 'simulation',
    moduleId: 'nuclear',
    filePath: 'Nuclear_Rector/reactor-simulator.html',
    estimatedTime: 35,
    relatedResources: ['nuc-pdf-energy-nucleus'],
  },

  // Subdirectory Lab
  {
    id: 'nuc-lab-nuclear',
    title: 'Nuclear Physics Interactive Lab',
    description:
      'Comprehensive nuclear physics laboratory with decay simulations, binding energy curves, and nuclear reaction calculators.',
    type: 'lab',
    moduleId: 'nuclear',
    filePath: 'Nuclear_Rector/nuclear-physics-interactive-lab/dist/index.html',
    latex: 'B = [Zm_p + Nm_n - M(A,Z)]c^2',
    estimatedTime: 50,
    relatedResources: ['nuc-pdf-nuclear-physics'],
  },

  // ═══════════════════════════════════════════════════════════
  //  FOUNDATIONS & INTERMEDIATE PHYSICS (FSc)
  // ═══════════════════════════════════════════════════════════

  // Theory — Root level
  {
    id: 'fsc-pdf-chap01',
    title: 'FSc Physics — Chapter 1: Measurements',
    description:
      'Physical quantities, SI units, dimensional analysis, significant figures, and experimental uncertainty.',
    type: 'pdf',
    moduleId: 'foundations',
    filePath: 'FSc1_Theory_Chap01.pdf',
    estimatedTime: 35,
    relatedResources: ['fsc-sim-measurement'],
  },
  {
    id: 'fsc-pdf-chap02',
    title: 'FSc Physics — Chapter 2: Vectors & Equilibrium',
    description:
      'Vector addition, resolution, dot & cross products, torque, equilibrium conditions, and free-body diagrams.',
    type: 'pdf',
    moduleId: 'foundations',
    filePath: 'fsc1_theory_chap02.pdf',
    latex: '\\vec{A} \\cdot \\vec{B} = AB\\cos\\theta',
    estimatedTime: 35,
    relatedResources: ['fsc-sim-vector'],
  },
  {
    id: 'fsc-pdf-chap05',
    title: 'FSc Physics — Chapter 5: Circular Motion',
    description:
      'Angular displacement, velocity, centripetal force, banking of roads, and satellite orbital mechanics.',
    type: 'pdf',
    moduleId: 'foundations',
    filePath: 'fsc1_theory_chap05.pdf',
    latex: '\\omega = \\frac{\\Delta\\theta}{\\Delta t}',
    estimatedTime: 30,
  },
  {
    id: 'fsc-pdf-chap06',
    title: 'FSc Physics — Chapter 6: Fluid Dynamics',
    description:
      'Pressure, Pascal\'s law, Archimedes\' principle, Bernoulli\'s equation, and viscosity in fluid systems.',
    type: 'pdf',
    moduleId: 'foundations',
    filePath: 'fsc1_theory_chap06.pdf',
    latex: 'P = \\frac{F}{A}',
    estimatedTime: 30,
  },

  // Theory — FSc subdirectory (2nd year)
  {
    id: 'fsc-pdf-2y-ch02',
    title: 'FSc 2nd Year — Ch 2: Electrostatics',
    description:
      'Coulomb\'s law, electric field, electric potential, capacitors, and dielectrics at intermediate level.',
    type: 'pdf',
    moduleId: 'foundations',
    filePath: 'FSc/2nd Year Phy Notes Ch-2(taleemcity.com)_Freeze.pdf',
    estimatedTime: 40,
  },
  {
    id: 'fsc-pdf-2y-ch03',
    title: 'FSc 2nd Year — Ch 3: Current Electricity',
    description:
      'Ohm\'s law, resistivity, EMF, internal resistance, Kirchhoff\'s rules, and potentiometer applications.',
    type: 'pdf',
    moduleId: 'foundations',
    filePath: 'FSc/2nd Year Phy Notes Ch-3(taleemcity.com)_Freeze.pdf',
    estimatedTime: 40,
  },
  {
    id: 'fsc-pdf-2y-ch04',
    title: 'FSc 2nd Year — Ch 4: Magnetism',
    description:
      'Magnetic force on charges, Biot-Savart law, solenoids, galvanometers, and Earth\'s magnetic field.',
    type: 'pdf',
    moduleId: 'foundations',
    filePath: 'FSc/2nd Year Phy Notes Ch-4(taleemcity.com)_Freeze.pdf',
    estimatedTime: 40,
  },
  {
    id: 'fsc-pdf-2y-ch06',
    title: 'FSc 2nd Year — Ch 6: EM Waves',
    description:
      'Production and properties of EM waves, spectrum overview, and applications in communication.',
    type: 'pdf',
    moduleId: 'foundations',
    filePath: 'FSc/2nd Year Phy Notes Ch-6(taleemcity.com)_Freeze.pdf',
    estimatedTime: 35,
  },
  {
    id: 'fsc-pdf-2y-ch07',
    title: 'FSc 2nd Year — Ch 7: Light & Optics',
    description:
      'Reflection, refraction, lenses, interference, diffraction, and optical instruments.',
    type: 'pdf',
    moduleId: 'foundations',
    filePath: 'FSc/2nd Year Phy Notes Ch-7(taleemcity.com)_Freeze.pdf',
    estimatedTime: 40,
  },
  {
    id: 'fsc-pdf-2y-ch10',
    title: 'FSc 2nd Year — Ch 10: Nuclear Physics',
    description:
      'Nuclear model, radioactivity, half-life, fission & fusion concepts at intermediate level.',
    type: 'pdf',
    moduleId: 'foundations',
    filePath: 'FSc/2nd Year Phy Notes Ch-10(taleemcity.com)_Freeze.pdf',
    estimatedTime: 45,
  },

  // Simulations
  {
    id: 'fsc-sim-vector',
    title: 'Vector Operations Lab',
    description:
      'Graphically add, subtract, and decompose vectors; compute dot & cross products with real-time visual feedback.',
    type: 'simulation',
    moduleId: 'foundations',
    filePath: 'FSc/Vector.html',
    latex: '\\vec{C} = \\vec{A} + \\vec{B}',
    estimatedTime: 15,
    relatedResources: ['fsc-pdf-chap02'],
  },
  {
    id: 'fsc-sim-physical-quantities',
    title: 'Physical Quantities & Units',
    description:
      'Interactive exploration of SI base units, derived quantities, dimensional formulae, and unit conversion tools.',
    type: 'simulation',
    moduleId: 'foundations',
    filePath: 'FSc/Phy_quant.html',
    estimatedTime: 10,
  },
  {
    id: 'fsc-sim-measurement',
    title: 'Measurement & Uncertainty Lab',
    description:
      'Practice measurements with virtual instruments, calculate uncertainties, and propagate errors systematically.',
    type: 'simulation',
    moduleId: 'foundations',
    filePath: 'FSc/Measurement.html',
    latex: '\\delta f = \\sqrt{\\sum \\left(\\frac{\\partial f}{\\partial x_i}\\right)^2 (\\delta x_i)^2}',
    estimatedTime: 15,
    relatedResources: ['fsc-pdf-chap01'],
  },
];

export const resources: Resource[] = resourceCatalog.filter(resource => resource.type !== 'pdf');

export const frontPageImages = [
  {
    src: 'Electricity_&_Magnitisim/AC_DC.jpeg',
    title: 'AC and DC circuit sketchnote',
  },
  {
    src: 'Electricity_&_Magnitisim/Ampear_law.jpeg',
    title: 'Ampere law sketchnote',
  },
  {
    src: 'Electricity_&_Magnitisim/Amper_law1.png',
    title: 'Ampere law field-map sketchnote',
  },
  {
    src: 'Electricity_&_Magnitisim/Gauss_law.png',
    title: 'Gauss law sketchnote',
  },
  {
    src: 'Electricity_&_Magnitisim/Gauss_Law.png',
    title: 'Electric flux sketchnote',
  },
];

// ── Helper Functions ────────────────────────────────────────

export function getModuleById(id: string): PhysicsModule | undefined {
  return modules.find(m => m.id === id);
}

export function getResourcesByModule(moduleId: string): Resource[] {
  return resources.filter(r => r.moduleId === moduleId);
}

export function getResourceById(id: string): Resource | undefined {
  return resources.find(r => r.id === id);
}

export function getResourcesByType(type: ResourceType): Resource[] {
  return resources.filter(r => r.type === type);
}

export function getRelatedResources(resourceId: string): Resource[] {
  const resource = getResourceById(resourceId);
  if (!resource?.relatedResources) return [];
  return resource.relatedResources
    .map(id => getResourceById(id))
    .filter((r): r is Resource => r !== undefined);
}

export function searchResources(query: string): Resource[] {
  const lowerQuery = query.toLowerCase();
  return resources.filter(r =>
    r.title.toLowerCase().includes(lowerQuery) ||
    r.description.toLowerCase().includes(lowerQuery) ||
    r.tags?.some(tag => tag.toLowerCase().includes(lowerQuery))
  );
}

export function filterResourcesByComplexity(complexity: 'beginner' | 'intermediate' | 'advanced'): Resource[] {
  return resources.filter(r => r.complexity === complexity);
}

export function getResourcesByCategory(category: LabCategory): Resource[] {
  const moduleIds = modules
    .filter(m => m.category === category)
    .map(m => m.id);
  return resources.filter(r => moduleIds.includes(r.moduleId));
}

// ── Formula Library ─────────────────────────────────────────

export const formulaLibrary: FormulaReference[] = [
  // Mechanics
  { id: 'f-newtons-second-law', title: 'Newton\'s Second Law', latex: 'F = ma', category: 'Mechanics', moduleId: 'mechanics' },
  { id: 'f-work-energy', title: 'Work-Energy Theorem', latex: 'W = \\Delta KE = \\frac{1}{2}m(v_f^2 - v_i^2)', category: 'Mechanics', moduleId: 'mechanics' },
  { id: 'f-conservation-energy', title: 'Energy Conservation', latex: 'E_i = E_f \\Rightarrow KE + PE = \\text{const}', category: 'Mechanics', moduleId: 'mechanics' },
  { id: 'f-momentum', title: 'Linear Momentum', latex: '\\vec{p} = m\\vec{v}', category: 'Mechanics', moduleId: 'mechanics' },
  { id: 'f-circular-motion', title: 'Centripetal Acceleration', latex: 'a_c = \\frac{v^2}{r} = \\omega^2 r', category: 'Mechanics', moduleId: 'mechanics' },
  { id: 'f-lagrangian', title: 'Lagrangian Mechanics', latex: '\\mathcal{L} = T - V; \\quad \\frac{d}{dt}\\frac{\\partial \\mathcal{L}}{\\partial \\dot{q}} - \\frac{\\partial \\mathcal{L}}{\\partial q} = 0', category: 'Mechanics', moduleId: 'mechanics' },

  // Electromagnetism
  { id: 'f-coulomb', title: 'Coulomb\'s Law', latex: 'F = k\\frac{q_1 q_2}{r^2}', category: 'Electromagnetism', moduleId: 'electromagnetism' },
  { id: 'f-electric-field', title: 'Electric Field', latex: '\\vec{E} = \\frac{\\vec{F}}{q_0}', category: 'Electromagnetism', moduleId: 'electromagnetism' },
  { id: 'f-gauss-law', title: 'Gauss\'s Law', latex: '\\oint \\vec{E} \\cdot d\\vec{A} = \\frac{Q_{enc}}{\\epsilon_0}', category: 'Electromagnetism', moduleId: 'electromagnetism' },
  { id: 'f-faraday', title: 'Faraday\'s Law', latex: '\\mathcal{E} = -\\frac{d\\Phi_B}{dt}', category: 'Electromagnetism', moduleId: 'electromagnetism' },
  { id: 'f-ampere', title: 'Ampère\'s Law', latex: '\\oint \\vec{B} \\cdot d\\vec{l} = \\mu_0 I_{enc}', category: 'Electromagnetism', moduleId: 'electromagnetism' },
  { id: 'f-ohm', title: 'Ohm\'s Law', latex: 'V = IR', category: 'Electromagnetism', moduleId: 'electromagnetism' },

  // Waves & Acoustics
  { id: 'f-shm', title: 'Simple Harmonic Motion', latex: 'x(t) = A\\cos(\\omega t + \\phi)', category: 'Waves & Acoustics', moduleId: 'waves' },
  { id: 'f-wave-equation', title: 'Wave Equation', latex: '\\frac{\\partial^2 y}{\\partial t^2} = v^2 \\frac{\\partial^2 y}{\\partial x^2}', category: 'Waves & Acoustics', moduleId: 'waves' },
  { id: 'f-doppler', title: 'Doppler Effect', latex: 'f\' = f\\frac{v \\pm v_o}{v \\mp v_s}', category: 'Waves & Acoustics', moduleId: 'waves' },

  // Quantum
  { id: 'f-planck', title: 'Planck\'s Relation', latex: 'E = h\\nu', category: 'Quantum', moduleId: 'quantum' },
  { id: 'f-debroglie', title: 'De Broglie Wavelength', latex: '\\lambda = \\frac{h}{p}', category: 'Quantum', moduleId: 'quantum' },
  { id: 'f-schrodinger', title: 'Schrödinger Equation', latex: 'i\\hbar\\frac{\\partial \\Psi}{\\partial t} = \\hat{H}\\Psi', category: 'Quantum', moduleId: 'quantum' },
  { id: 'f-uncertainty', title: 'Heisenberg Uncertainty', latex: '\\Delta x \\cdot \\Delta p \\geq \\frac{\\hbar}{2}', category: 'Quantum', moduleId: 'quantum' },

  // Relativity
  { id: 'f-mass-energy', title: 'Mass-Energy Equivalence', latex: 'E = mc^2', category: 'Relativity', moduleId: 'relativity' },
  { id: 'f-lorentz-factor', title: 'Lorentz Factor', latex: '\\gamma = \\frac{1}{\\sqrt{1 - v^2/c^2}}', category: 'Relativity', moduleId: 'relativity' },
  { id: 'f-time-dilation', title: 'Time Dilation', latex: 't = \\gamma t_0', category: 'Relativity', moduleId: 'relativity' },

  // Nuclear Physics
  { id: 'f-radioactive-decay', title: 'Radioactive Decay', latex: 'N(t) = N_0 e^{-\\lambda t}', category: 'Nuclear Physics', moduleId: 'nuclear' },
  { id: 'f-half-life', title: 'Half-Life', latex: 't_{1/2} = \\frac{\\ln 2}{\\lambda}', category: 'Nuclear Physics', moduleId: 'nuclear' },
];

// Stats
export const stats = {
  totalModules: modules.length,
  totalResources: resources.length,
  totalSimulations: resources.filter(r => r.type === 'simulation').length,
  totalLabs: resources.filter(r => r.type === 'lab').length,
};
