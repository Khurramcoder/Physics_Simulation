# Quick Start Guide — Unified Physics Portal

## Getting Started

### Prerequisites
- Node.js 18+
- npm 9+
- Modern browser with ES2020+ support

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Open browser to http://localhost:5173
```

## Understanding the Structure

```
src/
├── types.ts              ← Type definitions (UPDATE HERE for new types)
├── data/
│   └── metadata.ts      ← ALL resources, modules, formulas (UPDATE HERE)
├── components/
│   ├── App.tsx          ← Main app shell (no updates needed)
│   ├── SidebarControls.tsx  ← Navigation sidebar (ready to use)
│   ├── LabViewer.tsx    ← Simulation viewer (enhanced)
│   ├── ModuleGrid.tsx   ← Module display (enhanced)
│   ├── Header.tsx       ← Header bar (existing)
│   ├── ModuleDetail.tsx ← Module content view (existing)
│   ├── SearchOverlay.tsx ← Search UI (existing)
│   ├── PDFModal.tsx     ← PDF viewer (existing)
│   └── Footer.tsx       ← Footer (existing)
└── utils/
    └── storage.ts       ← Local storage helpers (existing)
```

## Adding a New Simulation

### Step 1: Create Simulation Files

Place your HTML/simulation files in the appropriate category folder:

```
Dynamics/
  └── my-new-simulator.html
```

### Step 2: Register in Metadata

Edit `src/data/metadata.ts` and add to the `resources` array:

```typescript
{
  id: 'mech-sim-new-lab',
  title: 'My New Laboratory',
  description: 'Description of what this simulation teaches',
  type: 'simulation',
  moduleId: 'mechanics',  // Must match module ID
  filePath: 'Dynamics/my-new-simulator.html',
  latex: 'E = \\frac{1}{2}mv^2',  // Optional formula
  estimatedTime: 20,  // Minutes
  tags: ['Interactive Controls', '3D Visualization'],
  complexity: 'intermediate',
  relatedResources: ['mech-pdf-particle-dynamics'],  // Link to PDFs
}
```

### Step 3: (Optional) Add to Formula Library

If your simulation covers key formulas:

```typescript
// In formulaLibrary array
{
  id: 'f-kinetic-energy',
  title: 'Kinetic Energy',
  latex: 'KE = \\frac{1}{2}mv^2',
  description: 'Energy of motion',
  moduleId: 'mechanics',
  category: 'Mechanics',
}
```

## Adding a New Module

### Step 1: Define Module Type

Add to `LabCategory` type in `src/types.ts` (if creating new domain):

```typescript
export type LabCategory =
  | 'Quantum'
  | 'Waves & Acoustics'
  | 'My New Domain'  ← Add here
  | ...
```

### Step 2: Create Module

Add to `modules` array in `src/data/metadata.ts`:

```typescript
{
  id: 'my-domain',
  name: 'My New Physics Domain',
  shortName: 'My Domain',
  description: 'Educational content for my domain',
  category: 'My New Domain',  // Must match type
  icon: 'Atom',  // Lucide icon name
  accentHex: '#FF5733',
  accentGlow: 'rgba(255, 87, 51, 0.15)',
  keywords: ['keyword1', 'keyword2', 'physics-concept'],
}
```

### Step 3: Update Category Config

Add to `categoryConfig` array:

```typescript
{
  id: 'My New Domain' as const,
  displayName: 'My New Domain',
  icon: 'Atom',
  accentHex: '#FF5733',
  accentGlow: 'rgba(255, 87, 51, 0.15)',
  order: 10,  // Display order in sidebar
}
```

## Using the Search System

### Search by Keyword

```typescript
import { searchResources } from './data/metadata';

const results = searchResources('quantum tunneling');
// Returns: Resource[] matching the query
```

### Filter by Category

```typescript
import { getResourcesByCategory } from './data/metadata';

const quantumResources = getResourcesByCategory('Quantum');
// Returns: All resources in the Quantum module
```

### Filter by Complexity

```typescript
import { filterResourcesByComplexity } from './data/metadata';

const beginnerResources = filterResourcesByComplexity('beginner');
// Returns: All beginner-level resources
```

## Customizing the Sidebar

The SidebarControls component automatically uses categories from `categoryConfig`. To customize:

1. **Change colors**: Edit `accentHex` and `accentGlow` in `categoryConfig`
2. **Change icons**: Update `icon` field (must be valid Lucide icon name)
3. **Change order**: Adjust `order` field (lower = appears first)
4. **Add new category**: Create entry in both `categoryConfig` and update `LabCategory` type

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `⌘K` or `Ctrl+K` | Open global search |
| `Esc` | Close search / Close formulas / Exit fullscreen |
| Click hamburger icon | Toggle sidebar (mobile) |

## Component Props Reference

### SidebarControls
```typescript
<SidebarControls
  isOpen={boolean}
  onToggle={() => void}
  selectedCategory={LabCategory | undefined}
  onSelectCategory={(category?: LabCategory) => void}
  onSearchOpen={() => void}
  onOpenModule={(moduleId: string) => void}
/>
```

### LabViewer
```typescript
<LabViewer
  resource={Resource}
  onClose={() => void}
  onOpenResource={(resource: Resource) => void}
/>
```

### ModuleGrid
```typescript
<ModuleGrid
  onModuleClick={(moduleId: string) => void}
  selectedCategory={LabCategory | undefined}
/>
```

## Working with Types

### Type Checking a Resource

```typescript
import { isResource } from './types';

if (isResource(obj)) {
  // obj is safely typed as Resource
  console.log(obj.title, obj.moduleId);
}
```

### Type Checking a Category

```typescript
import { isLabCategory } from './types';

if (isLabCategory(value)) {
  // value is safely typed as LabCategory
}
```

## Building for Production

```bash
# Build optimized production bundle
npm run build

# Preview production build locally
npm run preview
```

## Troubleshooting

### Simulation Not Loading

1. Check `filePath` matches actual file location
2. Verify iframe sandbox permissions in LabViewer.tsx
3. Open browser console (F12) for error messages
4. Check browser security policies (CORS, CSP)

### Sidebar Not Appearing

1. Verify `SidebarControls` is imported in App.tsx
2. Check CSS classes are applied (Tailwind CSS)
3. Inspect HTML to see if sidebar element exists

### Search Not Finding Resources

1. Verify resource is in `resources` array in metadata.ts
2. Check `title`, `description`, and `tags` fields contain search terms
3. Clear browser cache and rebuild

### Formula Sidebar Not Showing

1. Ensure `moduleFormulas` are defined in formula library
2. Check formula `moduleId` matches resource `moduleId`
3. Verify KaTeX library is loaded

## Common Customizations

### Change Portal Colors

Edit accent colors in `categoryConfig` array:
```typescript
{
  accentHex: '#06B6D4',      // Primary color
  accentGlow: 'rgba(...)',   // Glow effect
}
```

### Change Sidebar Width

Edit `ModuleGrid` component width class:
```tsx
<aside className="w-80 lg:w-96">  {/* Change width here */}
```

### Customize Metadata

All resource information is in `src/data/metadata.ts`:
- Module names, descriptions, icons
- Resource catalog (100+ entries)
- Formula library
- Helper functions

## API Reference

### Core Functions

```typescript
// Get single module
getModuleById(id: string): PhysicsModule | undefined

// Get resources by module
getResourcesByModule(moduleId: string): Resource[]

// Get single resource
getResourceById(id: string): Resource | undefined

// Get resources by type
getResourcesByType(type: ResourceType): Resource[]

// Get related resources
getRelatedResources(resourceId: string): Resource[]

// Search with fuzzy matching
searchResources(query: string): Resource[]

// Filter by difficulty
filterResourcesByComplexity(complexity: string): Resource[]

// Get by category
getResourcesByCategory(category: LabCategory): Resource[]
```

## Performance Tips

1. **Minimize metadata size**: Only include necessary fields in resources
2. **Use lazy loading**: Simulations load on-demand in LabViewer
3. **Optimize images**: Keep simulator thumbnails < 100KB
4. **Cache aggressively**: Service Worker setup recommended

## Next Steps

1. **Explore the components**: Check out SidebarControls, LabViewer, ModuleGrid
2. **Review metadata.ts**: Understand resource structure
3. **Test locally**: `npm run dev` and navigate around
4. **Customize**: Edit colors, add your simulations, extend types
5. **Deploy**: Run `npm run build` for production

## Need Help?

- See `ARCHITECTURE.md` for detailed system design
- Check component JSDoc comments
- Review type definitions in `src/types.ts`
- Look at existing resources in `src/data/metadata.ts` for examples

---

**Happy Physics Teaching! 🚀**
