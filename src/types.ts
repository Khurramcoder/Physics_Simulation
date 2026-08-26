/**
 * Type-safe interfaces for the unified Physics Simulation Portal
 * Defines all domain models for modules, simulations, parameters, and lab metadata
 */

// ════════════════════════════════════════════════════════════════════════════
// LABORATORY CATEGORY DEFINITIONS
// ════════════════════════════════════════════════════════════════════════════

export type LabCategory =
  | 'Quantum'
  | 'Waves & Acoustics'
  | 'Heat & Thermodynamics'
  | 'Electromagnetism'
  | 'Mechanics'
  | 'Relativity'
  | 'Nuclear Physics'
  | 'Electronics'
  | 'Foundations';

export interface LabCategoryConfig {
  id: LabCategory;
  displayName: string;
  icon: string;
  accentHex: string;
  accentGlow: string;
  order: number;
}

// ════════════════════════════════════════════════════════════════════════════
// PHYSICS MODULE INTERFACE
// ════════════════════════════════════════════════════════════════════════════

export interface PhysicsModule {
  id: string;
  name: string;
  shortName: string;
  description: string;
  category: LabCategory;
  icon: string; // Lucide icon name
  accentHex: string; // CSS hex color for accent
  accentGlow: string; // RGBA color for glowing effects
  keywords: string[]; // For fuzzy search indexing
}

// ════════════════════════════════════════════════════════════════════════════
// SIMULATION RESOURCE TYPES
// ════════════════════════════════════════════════════════════════════════════

export type ResourceType = 'pdf' | 'simulation' | 'lab' | 'interactive' | 'experiment' | 'image' | 'sketchnote';

export interface Resource {
  id: string;
  title: string;
  description: string;
  type: ResourceType;
  moduleId: string;
  filePath: string;
  latex?: string; // LaTeX formula for quick reference
  estimatedTime?: number; // Time in minutes
  relatedResources?: string[]; // IDs of related resources
  tags?: string[]; // Tags like '3D View', 'Audio Engine', etc.
  thumbnail?: string; // Path to thumbnail image
  complexity?: 'beginner' | 'intermediate' | 'advanced';
}

// ════════════════════════════════════════════════════════════════════════════
// SIMULATION PARAMETERS & CONFIGURATION
// ════════════════════════════════════════════════════════════════════════════

export interface SimulationParam {
  key: string;
  label: string;
  type: 'number' | 'boolean' | 'select' | 'range';
  defaultValue: unknown;
  min?: number;
  max?: number;
  step?: number;
  options?: Array<{ label: string; value: unknown }>;
  unit?: string; // e.g., 'm/s', 'kg', etc.
}

export interface SimulationParams {
  [key: string]: unknown;
}

export interface SimulationState {
  resourceId: string;
  isRunning: boolean;
  isPaused: boolean;
  timeElapsed: number;
  parameters: SimulationParams;
}

// ════════════════════════════════════════════════════════════════════════════
// FORMULA REFERENCE SYSTEM
// ════════════════════════════════════════════════════════════════════════════

export interface FormulaReference {
  id: string;
  title: string;
  latex: string;
  description?: string;
  category?: LabCategory;
  moduleId?: string;
  tags?: string[];
  relatedFormulas?: string[];
}

export interface FormulaLibrary {
  formulas: FormulaReference[];
  searchIndex: Map<string, FormulaReference>;
}

// ════════════════════════════════════════════════════════════════════════════
// LABORATORY METADATA & CONFIGURATION
// ════════════════════════════════════════════════════════════════════════════

export interface LabMetadata {
  resourceId: string;
  title: string;
  moduleId: string;
  category: LabCategory;
  description: string;
  objectives: string[];
  prerequisites?: string[];
  relatedTheory?: string[];
  estimatedDuration: number; // minutes
  difficultyLevel: 'beginner' | 'intermediate' | 'advanced';
  supportedFeatures: LabFeature[];
}

export type LabFeature =
  | '3D Visualization'
  | 'Audio Engine'
  | 'Real-time Graph'
  | 'Data Export'
  | 'LaTeX Support'
  | 'Interactive Controls'
  | 'Physics Engine';

// ════════════════════════════════════════════════════════════════════════════
// SEARCH & FILTERING
// ════════════════════════════════════════════════════════════════════════════

export interface SearchResult {
  id: string;
  title: string;
  type: 'module' | 'resource' | 'formula';
  score: number;
  moduleId?: string;
  category?: LabCategory;
}

export interface FilterCriteria {
  categories?: LabCategory[];
  resourceTypes?: ResourceType[];
  complexity?: 'beginner' | 'intermediate' | 'advanced';
  tags?: string[];
  searchTerm?: string;
}

// ════════════════════════════════════════════════════════════════════════════
// WORKSPACE STATE & HISTORY
// ════════════════════════════════════════════════════════════════════════════

export interface WorkspaceState {
  activeResourceId: string | null;
  activeModuleId: string | null;
  view: 'dashboard' | 'module' | 'lab-viewer' | 'search';
  sidebarOpen: boolean;
  selectedCategory?: LabCategory;
}

export interface HistoryEntry {
  resourceId: string;
  title: string;
  type: ResourceType;
  moduleId: string;
  timestamp: number;
  viewDuration: number; // milliseconds
}

// ════════════════════════════════════════════════════════════════════════════
// COMPONENT PROPS INTERFACES
// ════════════════════════════════════════════════════════════════════════════

export interface LabViewerProps {
  resource: Resource;
  onClose: () => void;
  onOpenResource: (resource: Resource) => void;
}

export interface SidebarControlsProps {
  isOpen: boolean;
  onToggle: () => void;
  categories: LabCategoryConfig[];
  selectedCategory?: LabCategory;
  onSelectCategory: (category?: LabCategory) => void;
  onSearchOpen: () => void;
  onOpenModule: (moduleId: string) => void;
}

export interface ModuleGridProps {
  onModuleClick: (moduleId: string) => void;
  selectedCategory?: LabCategory;
}

export interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectResource: (resource: Resource) => void;
  onSelectModule: (moduleId: string) => void;
}

// ════════════════════════════════════════════════════════════════════════════
// DYNAMIC COMPONENT REGISTRY
// ════════════════════════════════════════════════════════════════════════════

export interface ComponentRegistry {
  [key: string]: React.LazyExoticComponent<React.ComponentType<any>>;
}

export interface DynamicLabConfig {
  componentKey: string;
  lazyComponent: React.LazyExoticComponent<React.ComponentType<any>>;
  metadata: LabMetadata;
  parameters?: SimulationParam[];
}

// ════════════════════════════════════════════════════════════════════════════
// TYPE GUARDS
// ════════════════════════════════════════════════════════════════════════════

export function isPhysicsModule(obj: any): obj is PhysicsModule {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    typeof obj.id === 'string' &&
    typeof obj.name === 'string' &&
    typeof obj.category === 'string' &&
    typeof obj.accentHex === 'string'
  );
}

export function isResource(obj: any): obj is Resource {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    typeof obj.id === 'string' &&
    typeof obj.title === 'string' &&
    typeof obj.type === 'string' &&
    typeof obj.moduleId === 'string' &&
    typeof obj.filePath === 'string'
  );
}

export function isLabCategory(value: any): value is LabCategory {
  const validCategories: LabCategory[] = [
    'Quantum',
    'Waves & Acoustics',
    'Heat & Thermodynamics',
    'Electromagnetism',
    'Mechanics',
    'Relativity',
    'Nuclear Physics',
    'Electronics',
    'Foundations',
  ];
  return validCategories.includes(value);
}
