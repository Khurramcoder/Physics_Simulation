import { useEffect, useState, useRef } from 'react';
import { Sparkles, Clock, ArrowRight } from 'lucide-react';
import { stats, resources, frontPageImages, getModuleById, type Resource } from '../data/metadata';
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
        {/* Orbit particles */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="orbit-particle absolute w-2 h-2 rounded-full bg-cyan-400/40" />
          <div className="orbit-particle absolute w-1.5 h-1.5 rounded-full bg-violet-400/30" />
          <div className="orbit-particle absolute w-1 h-1 rounded-full bg-amber-400/30" />
        </div>

        <div className="hero-grid absolute inset-x-0 top-0 h-full opacity-60" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16 pb-12 md:pt-24 md:pb-16">
        {/* Badge */}
        <div className="flex justify-center mb-6 animate-slide-down">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-cyan-400/20 bg-cyan-400/[0.06] backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-[11px] font-semibold text-cyan-100 uppercase tracking-[0.16em]">
              Interactive Physics Learning Suite
            </span>
          </div>
        </div>

        {/* Title */}
        <h2 className="text-center text-4xl sm:text-5xl md:text-6xl font-display font-bold tracking-tight mb-4 animate-slide-up">
          <span className="text-white">Master Physics</span>
          <br />
          <span className="text-gradient-brand">Through Simulation</span>
        </h2>

        <div className="hero-rule mx-auto mb-6 h-px w-16" />
        <p className="mx-auto max-w-xl text-center text-base sm:text-lg text-slate-400 mb-10 leading-relaxed">
          Explore {stats.totalResources} interactive resources and hands-on laboratories
          across every core physics discipline.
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
            <AnimatedCounter target={frontPageImages.length} />
            <p className="mt-1 text-xs font-medium text-slate-500 uppercase tracking-wider">Visual References</p>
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

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-4xl mx-auto mb-10">
          {frontPageImages.map(image => (
            <figure key={image.src} className="overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.03]">
              <img
                src={`${import.meta.env.BASE_URL}${image.src}`}
                alt={image.title}
                className="w-full aspect-[16/10] object-cover"
              />
              <figcaption className="px-3 py-2 text-[11px] text-slate-400">{image.title}</figcaption>
            </figure>
          ))}
        </div>

        {/* Recent History */}
        {history.length > 0 && (
          <div className="flex flex-col items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <Clock className="w-3 h-3" />
              <span>Recently studied</span>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {history.filter(entry => resources.some(resource => resource.id === entry.resourceId)).slice(0, 5).map(entry => {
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
