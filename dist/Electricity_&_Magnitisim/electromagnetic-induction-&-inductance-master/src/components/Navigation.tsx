import React, { useState } from 'react';
import { ActiveTab } from '../types';
import { sound } from '../utils/audio';
import { 
  Zap, 
  Magnet, 
  RotateCw, 
  Activity, 
  BookOpen, 
  Calculator, 
  HelpCircle, 
  Bot, 
  Volume2, 
  VolumeX, 
  Sparkles,
  Layers,
  ArrowRightLeft
} from 'lucide-react';

interface NavigationProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onOpenAiTutor: (initialTopic?: string) => void;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  setActiveTab,
  onOpenAiTutor,
}) => {
  const [muted, setMuted] = useState(sound.getMuted());

  const toggleSound = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    sound.setMuted(nextMuted);
    if (!nextMuted) sound.playClick();
  };

  const navItems: { id: ActiveTab; label: string; code: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'faraday', code: '01', label: "Faraday's Law", icon: <Magnet className="w-3.5 h-3.5" /> },
    { id: 'lenz-eddy', code: '02', label: "Lenz & Eddy", icon: <Sparkles className="w-3.5 h-3.5" /> },
    { id: 'motional-emf', code: '03', label: "Motional EMF", icon: <ArrowRightLeft className="w-3.5 h-3.5" /> },
    { id: 'ac-generator', code: '04', label: "AC Generator", icon: <RotateCw className="w-3.5 h-3.5" /> },
    { id: 'self-inductance', code: '05', label: "Inductance & RL", icon: <Activity className="w-3.5 h-3.5" /> },
    { id: 'mutual-transformer', code: '06', label: "Transformers", icon: <Layers className="w-3.5 h-3.5" /> },
    { id: 'derivations', code: 'THEORY', label: "Derivations", icon: <BookOpen className="w-3.5 h-3.5" /> },
    { id: 'calculator', code: 'SOLVER', label: "Calculator", icon: <Calculator className="w-3.5 h-3.5" /> },
    { id: 'quiz', code: 'EXAM', label: "Mastery Exam", icon: <HelpCircle className="w-3.5 h-3.5" />, badge: "15 Q" },
  ];

  return (
    <header className="sticky top-0 z-50 bg-[#0a0a0a] border-b border-[#222] shadow-2xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Bold Typography Title */}
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-[#111] border border-[#222] flex items-center justify-center relative group">
              <div className="absolute inset-0 bg-[#F27D26]/10 opacity-0 group-hover:opacity-100 transition-opacity" />
              <Zap className="w-5 h-5 text-[#F27D26]" />
            </div>
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-[#F27D26] font-mono text-[10px] sm:text-xs tracking-widest uppercase font-bold">
                  EMI & INDUCTANCE LAB
                </span>
                <span className="text-[9px] font-mono text-[#555] uppercase hidden sm:inline">
                  // V2.4 PRO
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tighter uppercase leading-none text-white">
                MAXWELL <span className="text-[#F27D26]">3D</span>
              </h1>
            </div>
          </div>

          {/* Right Action Tools */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => onOpenAiTutor()}
              className="flex items-center gap-2 px-3 py-1.5 border border-[#F27D26]/40 hover:border-[#F27D26] bg-[#F27D26]/10 hover:bg-[#F27D26] text-[#F27D26] hover:text-black font-black uppercase text-xs tracking-wider transition-all cursor-pointer"
              title="Open AI Physics Tutor"
            >
              <Bot className="w-3.5 h-3.5" />
              <span className="hidden md:inline">AI TUTOR</span>
              <Sparkles className="w-3 h-3 hidden sm:inline" />
            </button>

            <button
              onClick={toggleSound}
              className="p-2 border border-[#333] hover:border-[#F27D26] text-[#888] hover:text-[#F27D26] transition-all cursor-pointer bg-transparent"
              title={muted ? "Unmute Audio" : "Mute Audio"}
            >
              {muted ? <VolumeX className="w-4 h-4 text-[#555]" /> : <Volume2 className="w-4 h-4 text-[#F27D26]" />}
            </button>
          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <nav className="flex space-x-1.5 overflow-x-auto py-2.5 scrollbar-none border-t border-[#1a1a1a]">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  sound.playClick();
                  setActiveTab(item.id);
                }}
                className={`flex items-center gap-2 px-3 py-1.5 font-bold uppercase text-[11px] tracking-wider whitespace-nowrap transition-all cursor-pointer select-none ${
                  isActive
                    ? 'bg-[#F27D26] text-black font-black shadow-none border-none'
                    : 'border border-[#282828] hover:border-[#F27D26] text-[#999] hover:text-white bg-[#0d0d0d]'
                }`}
              >
                <span className={`font-mono text-[9px] ${isActive ? 'text-black/70 font-black' : 'text-[#666]'}`}>
                  {item.code}
                </span>
                {item.icon}
                <span>{item.label}</span>
                {item.badge && (
                  <span className={`ml-1 px-1 py-0.2 text-[8px] font-mono font-bold ${isActive ? 'bg-black text-[#F27D26]' : 'bg-[#222] text-[#F27D26] border border-[#F27D26]/30'}`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};

