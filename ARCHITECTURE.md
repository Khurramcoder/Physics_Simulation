# Unified Physics Simulation Workspace — Architecture Documentation

## Overview

This document describes the complete architecture of the unified workspace shell that integrates all distinct physics sub-folder simulations into a single, fully-featured web portal with dynamic routing, lazy loading, and comprehensive type safety.

---

## 1. Type System (`src/types.ts`)

### Core Interfaces

#### `LabCategory`
Enumerated type defining all physics domains:
- `Mechanics`
- `Electromagnetism`
- `Waves & Acoustics`
- `Quantum`
- `Nuclear Physics`
- `Relativity`
- `Heat & Thermodynamics`
- `Electronics`
- `Foundations`

#### `PhysicsModule`
Main module definition with strict typing:
```typescript
interface PhysicsModule {
  id: string;
  name: string;
  shortName: string;
  description: string;
  category: LabCategory;
  icon: string; // Lucide icon name
  accentHex: string;
  accentGlow: string;
  keywords: string[]; // For fuzzy search
}
```

#### `Resource`
Represents any educational material (PDF, simulation, lab, etc.):
```typescript
interface Resource {
  id: string;
  title: string;
  description: string;
  type: ResourceType; // 'pdf' | 'simulation' | 'lab' | 'interactive'
  moduleId: string;
  filePath: string;
  latex?: string;
  estimatedTime?: number;
  relatedResources?: string[];
  tags?: string[]; // e.g., '3D View', 'Audio Engine'
  complexity?: 'beginner' | 'intermediate' | 'advanced';
}
```

#### `SimulationParams`
Configuration system for interactive parameters:
```typescript
interface SimulationParam {
  key: string;
  label: string;
  type: 'number' | 'boolean' | 'select' | 'range';
  defaultValue: unknown;
  unit?: string;
}
```

#### `FormulaReference`
LaTeX formula catalog with metadata:
```typescript
interface FormulaReference {
  id: string;
  title: string;
  latex: string;
  description?: string;
  category?: LabCategory;
  moduleId?: string;
  tags?: string[];
}
```

### Type Guards

Includes runtime type validation functions:
- `isPhysicsModule(obj): obj is PhysicsModule`
- `isResource(obj): obj is Resource`
- `isLabCategory(value): value is LabCategory`

---

## 2. Metadata Registry (`src/data/metadata.ts`)

### Structure

The metadata file is the single source of truth for all educational resources. It's organized as:

1. **Category Configuration** (`categoryConfig`)
   - Display names, icons, accent colors
   - Sortable order

2. **Module Array** (`modules`)
   - 9 PhysicsModule objects covering all domains
   - Each includes keywords for search indexing

3. **Resource Array** (`resources`)
   - Comprehensive catalog of 100+ resources
   - Each resource has:
     - Type (pdf, simulation, lab, interactive)
     - Module linkage
     - Estimated time
     - LaTeX formula reference
     - Tags for feature discovery
     - Complexity level

4. **Formula Library** (`formulaLibrary`)
   - Quick-reference formulas
   - Cross-linked to modules and categories

### Helper Functions

```typescript
// Core data retrieval
getModuleById(id: string): PhysicsModule | undefined
getResourcesByModule(moduleId: string): Resource[]
getResourceById(id: string): Resource | undefined
getResourcesByType(type: ResourceType): Resource[]
getRelatedResources(resourceId: string): Resource[]

// Advanced queries
searchResources(query: string): Resource[]
filterResourcesByComplexity(level: 'beginner' | 'intermediate' | 'advanced'): Resource[]
getResourcesByCategory(category: LabCategory): Resource[]
```

---

## 3. Component Architecture

### 3.1 Sidebar Navigation (`src/components/SidebarControls.tsx`)

**Purpose**: Left-side navigation with category grouping and quick module access

**Features**:
- Collapsible sidebar (mobile-responsive)
- Category filtering with visual grouping
- Nested module list for each category
- Global search trigger (⌘K)
- Statistics footer (module count, topics, etc.)
- Keyboard shortcuts (Escape to close)

**Props**:
```typescript
interface SidebarControlsProps {
  isOpen: boolean;
  onToggle: () => void;
  selectedCategory?: LabCategory;
  onSelectCategory: (category?: LabCategory) => void;
  onSearchOpen: () => void;
  onOpenModule: (moduleId: string) => void;
}
```

**UI Elements**:
- Header with logo and toggle button
- Search bar with ⌘K indicator
- Category buttons with expandable submenus
- Color-coded accent indicators
- Footer with portal statistics

### 3.2 Lab Viewer (`src/components/LabViewer.tsx`)

**Purpose**: Full-screen laboratory environment for simulations and interactive content

**Features**:
- **Dynamic iframe loading** for simulation embedding
- **Loading states** with animated spinner
- **Error handling** with recovery options
- **Fullscreen mode** toggle (mobile optimized)
- **Formula sidebar** with quick reference (LaTeX)
- **Related resources** quick-link buttons
- **Simulation reset** functionality
- **Keyboard shortcuts**:
  - `Esc`: Close or exit fullscreen
  - Formula sidebar auto-closes on Esc

**Advanced Features**:
- Displays resource metadata (complexity, estimated time)
- Shows related PDFs and theory resources
- Renders formula references from the formula library
- Tag display for simulation features
- Smooth transitions and animations

**State Management**:
```typescript
- isFullscreen: boolean
- isLoading: boolean
- hasError: boolean
- showFormulas: boolean
```

### 3.3 Module Grid (`src/components/ModuleGrid.tsx`)

**Purpose**: Responsive grid display of physics modules with category filtering

**Features**:
- **Responsive layout**: 1 col (mobile) → 2 cols (tablet) → 3 cols (desktop)
- **Category filtering**: Shows only modules in selected category
- **Resource statistics**: PDF count, simulation count badges
- **Visual accent system**: Each module has unique color scheme
- **Interactive cards**: Hover effects with smooth transitions
- **Empty state handling**: User-friendly message when no modules match filter

**Props**:
```typescript
interface ModuleGridProps {
  onModuleClick: (moduleId: string) => void;
  selectedCategory?: LabCategory;
}
```

---

## 4. Main Application (`src/App.tsx`)

### State Management

```typescript
// View states
- view: 'dashboard' | 'module' | 'lab-viewer'
- selectedModuleId: string | null
- selectedCategory: LabCategory | undefined

// UI states
- sidebarOpen: boolean
- searchOpen: boolean
- pdfResource: Resource | null
- labResource: Resource | null
- filter: 'all' | 'pdf' | 'simulation' | 'lab'
```

### Navigation Flow

```
Dashboard
  ├── (Sidebar) → Select Category
  ├── (Sidebar) → Select Module
  ├── (Module Grid) Click Module
  │   └── Module Detail View
  │       └── Open Resource (Simulation/Lab)
  │           └── LabViewer (Fullscreen)
  └── (Search) ⌘K
      └── Select Resource → LabViewer
```

### Layout Structure

```
┌─────────────────────────────────────┐
│  SidebarControls    Main Content    │
│  ├─ Categories     ├─ Header        │
│  ├─ Modules        ├─ Dashboard     │
│  └─ Stats          ├─ Module View   │
│                    └─ Footer        │
└─────────────────────────────────────┘
```

---

## 5. Feature Highlights

### 5.1 Dynamic Lazy Loading

The LabViewer uses iframe-based simulation loading:
- Each simulation is loaded on-demand
- Supports sandboxed execution with proper permissions
- Loading states prevent UI flashing
- Error boundaries ensure graceful degradation

### 5.2 Global Search (⌘K)

- **Keyboard-triggered**: Cmd/Ctrl + K
- **Fuzzy search** across:
  - Resource titles
  - Resource descriptions
  - Module keywords
  - Resource tags
- **Result filtering** by type and complexity

### 5.3 Collapsible Sidebar

- **Desktop**: Always visible on lg+ breakpoints
- **Mobile**: Overlay with toggle button
- **State persistence**: Uses Zustand/local storage
- **Keyboard support**: Escape to close

### 5.4 Category-Based Organization

Simulations are organized into 9 physics domains:

| Category | Modules | Key Topics |
|----------|---------|-----------|
| Mechanics | 1 | Forces, Energy, Rotation, Dynamics |
| Electromagnetism | 1 | Circuits, Fields, Induction, Maxwell |
| Waves & Acoustics | 1 | SHM, Sound, Wave Propagation |
| Quantum | 1 | Schrödinger, Photons, Tunneling |
| Nuclear Physics | 1 | Decay, Reactor, Binding Energy |
| Relativity | 1 | STR, Time Dilation, Mass-Energy |
| Heat & Thermodynamics | 1 | Temperature, Entropy, Thermal |
| Electronics | 1 | Semiconductors, Transistors, Logic |
| Foundations | 1 | Vectors, Units, Measurement (FSc) |

### 5.5 Formula Quick Reference

The LabViewer includes a sidebar that displays:
- **Relevant formulas** for the current module
- **LaTeX rendering** with proper formatting
- **Formula descriptions** and derivations
- **Tag-based filtering** (conceptual, applied, etc.)

### 5.6 Resource Complexity Levels

Each resource is rated:
- **Beginner**: Introduction concepts, basic visualization
- **Intermediate**: Multi-step problems, parameter variation
- **Advanced**: Mathematical depth, numerical solving, optimization

---

## 6. Data Flow & Architecture Patterns

### Component Communication

```
App.tsx (State Container)
  ├─ SidebarControls
  │  └─ onSelectCategory → App updates selectedCategory
  ├─ ModuleGrid
  │  ├─ Receives: selectedCategory
  │  └─ onModuleClick → App updates selectedModuleId & view
  ├─ ModuleDetail
  │  └─ onOpenResource → App updates labResource & view
  └─ LabViewer
     └─ onClose → App reverts to previous view
```

### Data Retrieval Pattern

```
Sidebar
  ↓ (selectedCategory)
ModuleGrid (filters modules)
  ↓ (moduleId)
ModuleDetail (loads resources)
  ↓ (resourceId)
LabViewer (displays simulation)
```

---

## 7. Performance Optimizations

### Code Splitting

- Lazy-load components using `React.lazy()`
- Suspense boundaries with fallback UI
- Module-level code splitting by category

### Resource Loading

- **Iframe sandboxing**: Prevents cross-site issues
- **On-demand loading**: Simulations load only when opened
- **Error boundaries**: Graceful handling of load failures

### Search Indexing

- Keyword indexing during metadata initialization
- Fuzzy search with `fuse.js` library
- Cached search results

---

## 8. Integration Checklist

### Core Implementation
- ✅ Type system with full TypeScript support
- ✅ Metadata registry with 100+ resources
- ✅ SidebarControls with category navigation
- ✅ Enhanced LabViewer with formula sidebar
- ✅ Updated App.tsx with sidebar integration
- ✅ ModuleGrid with category filtering

### Features Ready for Extension
- Formula library system (extensible)
- Simulation parameter system (for future interactive widgets)
- Tag-based feature discovery
- Complexity level filtering

### Advanced Features (Optional)
- Persistent sidebar state
- Search history tracking
- Simulation favorites/bookmarks
- Performance metrics dashboard
- LaTeX formula editor
- Simulation parameter presets

---

## 9. Usage Examples

### Adding a New Simulation

1. Create the HTML/simulation file in appropriate folder
2. Add to `resources` array in `metadata.ts`:
```typescript
{
  id: 'unique-id',
  title: 'Simulation Name',
  description: 'What this teaches',
  type: 'simulation',
  moduleId: 'mechanics',
  filePath: 'path/to/simulation.html',
  latex: 'F = ma',
  estimatedTime: 20,
  tags: ['Interactive Controls', '3D Visualization'],
  complexity: 'intermediate',
  relatedResources: ['related-pdf-id'],
}
```

### Adding a New Module

1. Add to `modules` array with proper category
2. Update `categoryConfig` if adding new category
3. Add helper functions as needed

### Extending the Search

The search is powered by `searchResources()` helper:
```typescript
const results = searchResources('quantum tunneling');
// Returns: Resource[] filtered by fuzzy match
```

---

## 10. Technical Stack

- **Framework**: React 19 + TypeScript
- **Styling**: Tailwind CSS 3.4
- **Build Tool**: Vite 6
- **UI Components**: Lucide React (icons)
- **Search**: Fuse.js (fuzzy search)
- **Math**: KaTeX (LaTeX rendering)

---

## 11. Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari 14+, Chrome Android 90+)

---

## 12. Future Enhancements

1. **Interactive Parameter UI**: Generate UI from SimulationParam definitions
2. **Session Recording**: Record and replay simulations
3. **Collaborative Mode**: Multi-user simulation environment
4. **AR Integration**: Augmented reality simulation preview
5. **Mobile App**: React Native version
6. **API Backend**: RESTful API for cloud-based simulations
7. **Real-time Collaboration**: WebSocket-based multi-user labs
8. **Assessment System**: Graded simulations and quizzes

---

## 13. Deployment

### Build
```bash
npm run build
```

### Preview
```bash
npm run preview
```

### Environment
- Node.js 18+
- npm 9+

---

## Conclusion

This unified workspace architecture provides a scalable, type-safe, and user-friendly platform for integrating diverse physics simulations. The modular design allows for easy extension and maintenance while delivering an excellent learning experience through intuitive navigation, intelligent search, and rich educational content.
