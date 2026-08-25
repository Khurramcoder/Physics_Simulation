import { useEffect, useState, useRef } from 'react';
import { Sparkles, Clock, ArrowRight } from 'lucide-react';
import { stats, resources, getModuleById, type Resource } from '../data/metadata';
import { getHistory } from '../utils/storage';

interface HeroSectionProps {
  onOpenResource: (r: Resource) => void;
}

function AnimatedCounter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let frame: number;
    const duration = 1600;
    const start = performance.now();

    const animate = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress < 1) frame = requestAnimationFrame(animate);
    };

    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  return (
    <span ref={ref} className="counter-digit">
      {count}{suffix}
    </span>
  );
}

export default function HeroSection({ onOpenResource }: HeroSectionProps) {
  const history = getHistory();
  const [featuredResource] = useState<Resource>(() => {
    const sims = resources.filter(r => r.type === 'simulation' || r.type === 'lab');
    return sims[Math.floor(Math.random() * sims.length)];
  });

  return (
    <section className="relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Gradient orbs */}
        <div className="absolute top-20 left-1/4 w-[500px] h-[500px] rounded-full bg-cyan-500/[0.04] blur-[100px]" />
        <div className="absolute top-40 right-1/4 w-[400px] h-[400px] rounded-full bg-violet-500/[0.04] blur-[100px]" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full bg-amber-500/[0.03] blur-[80px]" />

        {/* Orbit particles */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="orbit-particle absolute w-2 h-2 rounded-full bg-cyan-400/40" />
          <div className="orbit-particle absolute w-1.5 h-1.5 rounded-full bg-violet-400/30" />
          <div className="orbit-particle absolute w-1 h-1 rounded-full bg-amber-400/30" />
        </div>

        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
                              linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '60px 60px',
          }}
        />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16 pb-12 md:pt-24 md:pb-16">
        {/* Badge */}
        <div className="flex justify-center mb-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-xs font-medium text-slate-300">
              Interactive Physics Learning Suite
            </span>
          </div>
        </div>

        {/* Title */}
        <h2 className="text-center text-4xl sm:text-5xl md:text-6xl font-display font-bold tracking-tight mb-4">
          <span className="text-white">Master Physics</span>
          <br />
          <span className="text-gradient-brand">Through Simulation</span>
        </h2>

        <p className="mx-auto max-w-xl text-center text-base sm:text-lg text-slate-400 mb-10 leading-relaxed">
          Explore {stats.totalResources} curated resources — from theoretical lecture notes
          to hands-on interactive laboratories — across every core physics discipline.
        </p>

        {/* Stats row */}
        <div className="flex flex-wrap justify-center gap-8 md:gap-16 mb-10">
          <div className="text-center">
            <AnimatedCounter target={stats.totalModules} />
            <p className="mt-1 text-xs font-medium text-slate-500 uppercase tracking-wider">Modules</p>
          </div>
          <div className="text-center">
            <AnimatedCounter target={stats.totalSimulations + stats.totalLabs} suffix="+" />
            <p className="mt-1 text-xs font-medium text-slate-500 uppercase tracking-wider">Simulations</p>
          </div>
          <div className="text-center">
            <AnimatedCounter target={stats.totalPDFs} suffix="+" />
            <p className="mt-1 text-xs font-medium text-slate-500 uppercase tracking-wider">PDF Chapters</p>
          </div>
        </div>

        {/* Quick Launch */}
        <div className="flex justify-center mb-10">
          <button
            onClick={() => onOpenResource(featuredResource)}
            className="group relative inline-flex items-center gap-2.5 px-6 py-3 rounded-2xl font-semibold text-sm
                       bg-gradient-to-r from-cyan-500 to-violet-500 text-white shadow-lg shadow-cyan-500/20
                       hover:shadow-xl hover:shadow-cyan-500/30 hover:scale-[1.02]
                       active:scale-[0.98] transition-all duration-200"
          >
            <Sparkles className="w-4 h-4" />
            Launch Interactive Lab
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            <div className="absolute inset-0 rounded-2xl bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>
        </div>

        {/* Recent History */}
        {history.length > 0 && (
          <div className="flex flex-col items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <Clock className="w-3 h-3" />
              <span>Recently studied</span>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {history.slice(0, 5).map(entry => {
                const mod = getModuleById(entry.moduleId);
                const resource = resources.find(r => r.id === entry.resourceId);
                return (
                  <button
                    key={entry.resourceId}
                    onClick={() => resource && onOpenResource(resource)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium
                               bg-white/[0.04] border border-white/[0.06] text-slate-300
                               hover:bg-white/[0.08] hover:border-white/[0.12] hover:text-white
                               transition-all duration-200"
                    style={{ borderColor: mod ? `${mod.accentHex}20` : undefined }}
                  >
                    <div
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: mod?.accentHex ?? '#94a3b8' }}
                    />
                    {entry.title}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
