import { useState, useCallback, useEffect } from 'react';
import { type Resource } from './data/metadata';
import type { LabCategory } from './types';
import Header from './components/Header';
import SidebarControls from './components/SidebarControls';
import HeroSection from './components/HeroSection';
import ModuleGrid from './components/ModuleGrid';
import ModuleDetail from './components/ModuleDetail';
import SearchOverlay from './components/SearchOverlay';
import PDFModal from './components/PDFModal';
import LabViewer from './components/LabViewer';
import Footer from './components/Footer';
import { addToHistory } from './utils/storage';

type View = 'dashboard' | 'module' | 'lab-viewer';

export default function App() {
  // ── Navigation state ─────────────────────────────────────
  const [view, setView] = useState<View>('dashboard');
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<LabCategory | undefined>(undefined);

  // ── Sidebar state ────────────────────────────────────────
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // ── Modal / overlay state ────────────────────────────────
  const [searchOpen, setSearchOpen] = useState(false);
  const [pdfResource, setPdfResource] = useState<Resource | null>(null);
  const [labResource, setLabResource] = useState<Resource | null>(null);

  // ── Filter state ─────────────────────────────────────────
  const [filter, setFilter] = useState<'all' | 'pdf' | 'simulation' | 'lab'>('all');

  // ── Global ⌘K shortcut ──────────────────────────────────
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(s => !s);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // ── Handlers ─────────────────────────────────────────────
  const openModule = useCallback((moduleId: string) => {
    setSelectedModuleId(moduleId);
    setView('module');
    setFilter('all');
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const goHome = useCallback(() => {
    setView('dashboard');
    setSelectedModuleId(null);
    setSelectedCategory(undefined);
    setFilter('all');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSelectCategory = useCallback((category?: LabCategory) => {
    setSelectedCategory(category);
    setSelectedModuleId(null);
    setView('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openResource = useCallback((resource: Resource) => {
    addToHistory({
      resourceId: resource.id,
      title: resource.title,
      type: resource.type,
      moduleId: resource.moduleId,
    });

    if (resource.type === 'pdf') {
      setPdfResource(resource);
    } else {
      setLabResource(resource);
      setView('lab-viewer');
      setSidebarOpen(false);
    }
  }, []);

  const closePDF = useCallback(() => setPdfResource(null), []);
  const closeLab = useCallback(() => {
    setLabResource(null);
    setView(selectedModuleId ? 'module' : 'dashboard');
  }, [selectedModuleId]);

  // ── Render ───────────────────────────────────────────────
  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-950">
      {/* Sidebar Navigation */}
      <SidebarControls
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
        onSearchOpen={() => {
          setSearchOpen(true);
          setSidebarOpen(false);
        }}
        onOpenModule={openModule}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen lg:min-h-auto">
        {/* Lab Viewer is full-screen and replaces the layout */}
        {view === 'lab-viewer' && labResource ? (
          <LabViewer resource={labResource} onClose={closeLab} onOpenResource={openResource} />
        ) : (
          <>
            <Header
              onSearchOpen={() => {
                setSearchOpen(true);
                setSidebarOpen(false);
              }}
              onHomeClick={goHome}
              filter={filter}
              onFilterChange={setFilter}
            />

            <main className="flex-1">
              {view === 'dashboard' && (
                <>
                  {!selectedCategory && <HeroSection onOpenResource={openResource} />}
                  <ModuleGrid
                    onModuleClick={openModule}
                    selectedCategory={selectedCategory}
                  />
                </>
              )}
              {view === 'module' && selectedModuleId && (
                <ModuleDetail
                  moduleId={selectedModuleId}
                  filter={filter}
                  onBack={goHome}
                  onOpenResource={openResource}
                />
              )}
            </main>

            <Footer />

            {/* Overlays */}
            {searchOpen && (
              <SearchOverlay
                onClose={() => setSearchOpen(false)}
                onOpenResource={(r) => {
                  setSearchOpen(false);
                  openResource(r);
                }}
              />
            )}
            {pdfResource && (
              <PDFModal
                resource={pdfResource}
                onClose={closePDF}
                onOpenResource={openResource}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
