import { useState, useCallback, useEffect, useRef } from 'react';
import { type Resource } from './data/metadata';
import type { LabCategory } from './types';
import Header from './components/Header';
import SidebarControls from './components/SidebarControls';
import HeroSection from './components/HeroSection';
import ModuleGrid from './components/ModuleGrid';
import ModuleDetail from './components/ModuleDetail';
import SearchOverlay from './components/SearchOverlay';
import LabViewer from './components/LabViewer';
import Footer from './components/Footer';
import { addToHistory } from './utils/storage';

type View = 'dashboard' | 'module' | 'lab-viewer';
const FRAME_COUNT = 288;
const FRAME_PATH = `${import.meta.env.BASE_URL}assets/image_sequence/ezgif-3b59bc1f9ce487ba-jpg/ezgif-frame-`;

function ReactorBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const framesRef = useRef<HTMLImageElement[]>([]);
  const currentFrameRef = useRef(0);
  const targetFrameRef = useRef(0);
  const [loadedFrames, setLoadedFrames] = useState(1);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;
    const draw = (image: HTMLImageElement) => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const width = window.innerWidth;
      const height = window.innerHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
      const drawWidth = image.naturalWidth * scale;
      const drawHeight = image.naturalHeight * scale;
      context.drawImage(image, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);
    };
    const firstFrame = new Image();
    firstFrame.src = `${FRAME_PATH}001.jpg`;
    framesRef.current[0] = firstFrame;
    firstFrame.onload = () => draw(firstFrame);
    const updateScroll = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      targetFrameRef.current = maxScroll > 0 ? (window.scrollY / maxScroll) * (FRAME_COUNT - 1) : 0;
    };
    let animationFrame = 0;
    const render = () => {
      currentFrameRef.current += (targetFrameRef.current - currentFrameRef.current) * 0.15;
      const image = framesRef.current[Math.round(currentFrameRef.current)] || firstFrame;
      if (image.complete && image.naturalWidth) draw(image);
      animationFrame = requestAnimationFrame(render);
    };
    const resize = () => {
      const image = framesRef.current[Math.round(currentFrameRef.current)] || firstFrame;
      if (image.complete && image.naturalWidth) draw(image);
    };
    const loadFrames = async () => {
      for (let index = 1; index < FRAME_COUNT; index += 1) {
        const image = new Image();
        image.src = `${FRAME_PATH}${String(index + 1).padStart(3, '0')}.jpg`;
        framesRef.current[index] = image;
        image.onload = () => setLoadedFrames(value => Math.max(value, index + 1));
      }
    };
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', resize);
    updateScroll();
    animationFrame = requestAnimationFrame(render);
    void loadFrames();
    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const progress = Math.round((loadedFrames / FRAME_COUNT) * 100);
  return <div className="reactor-page" aria-hidden="true"><canvas ref={canvasRef} id="bg-canvas" /><div className="grid-overlay" /><div className="reactor-vignette" /><div className="loader" style={{ opacity: loadedFrames > 12 ? 0 : 1 }}><span>INITIALIZING CORE SEQUENCE {progress}%</span><i><b style={{ width: `${progress}%` }} /></i></div></div>;
}

export default function App() {
  const [view, setView] = useState<View>('dashboard');
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<LabCategory | undefined>();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [labResource, setLabResource] = useState<Resource | null>(null);
  const [filter, setFilter] = useState<'all' | 'simulation' | 'lab'>('all');

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
        event.preventDefault();
        setSearchOpen(open => !open);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const openModule = useCallback((moduleId: string) => { setSelectedModuleId(moduleId); setView('module'); setFilter('all'); setSidebarOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }, []);
  const goHome = useCallback(() => { setView('dashboard'); setSelectedModuleId(null); setSelectedCategory(undefined); setFilter('all'); window.scrollTo({ top: 0, behavior: 'smooth' }); }, []);
  const handleSelectCategory = useCallback((category?: LabCategory) => { setSelectedCategory(category); setSelectedModuleId(null); setView('dashboard'); window.scrollTo({ top: 0, behavior: 'smooth' }); }, []);
  const openResource = useCallback((resource: Resource) => { addToHistory({ resourceId: resource.id, title: resource.title, type: resource.type, moduleId: resource.moduleId }); setLabResource(resource); setView('lab-viewer'); setSidebarOpen(false); }, []);
  const closeLab = useCallback(() => { setLabResource(null); setView(selectedModuleId ? 'module' : 'dashboard'); }, [selectedModuleId]);

  return (
    <>
      <ReactorBackground />
      <div className="physics-portal-shell min-h-screen flex flex-col lg:flex-row">
        <SidebarControls isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} selectedCategory={selectedCategory} onSelectCategory={handleSelectCategory} onSearchOpen={() => { setSearchOpen(true); setSidebarOpen(false); }} onOpenModule={openModule} />
        <div className="flex-1 flex flex-col min-h-screen lg:min-h-auto">
          {view === 'lab-viewer' && labResource ? <LabViewer resource={labResource} onClose={closeLab} onOpenResource={openResource} /> : <>
            <Header onSearchOpen={() => { setSearchOpen(true); setSidebarOpen(false); }} onHomeClick={goHome} filter={filter} onFilterChange={setFilter} />
            <main className="flex-1">{view === 'dashboard' && <>{!selectedCategory && <HeroSection onOpenResource={openResource} />}<ModuleGrid onModuleClick={openModule} selectedCategory={selectedCategory} /><div className="reactor-scroll-bridge" aria-hidden="true" /></>}{view === 'module' && selectedModuleId && <ModuleDetail moduleId={selectedModuleId} filter={filter} onBack={goHome} onOpenResource={openResource} />}</main>
            <Footer />
            {searchOpen && <SearchOverlay onClose={() => setSearchOpen(false)} onOpenResource={resource => { setSearchOpen(false); openResource(resource); }} />}
          </>}
        </div>
      </div>
    </>
  );
}
