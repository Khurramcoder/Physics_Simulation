import React, { useState } from 'react';
import { ActiveTab } from './types';
import { Navigation } from './components/Navigation';
import { FaradayLab3D } from './components/simulations/FaradayLab3D';
import { LenzEddyLab3D } from './components/simulations/LenzEddyLab3D';
import { MotionalEmfLab3D } from './components/simulations/MotionalEmfLab3D';
import { AcGeneratorLab3D } from './components/simulations/AcGeneratorLab3D';
import { SelfInductanceLab3D } from './components/simulations/SelfInductanceLab3D';
import { MutualInductanceLab3D } from './components/simulations/MutualInductanceLab3D';
import { DerivationsModule } from './components/derivations/DerivationsModule';
import { PhysicsCalculator } from './components/calculator/PhysicsCalculator';
import { MasteryExam } from './components/quiz/MasteryExam';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('faraday');

  const handleOpenAiTutor = () => {
    setActiveTab('quiz');
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#e0e0e0] font-sans selection:bg-[#F27D26] selection:text-black flex flex-col relative overflow-x-hidden">
      {/* Background Subtle Tech Grid */}
      <div className="absolute inset-0 bg-tech-grid opacity-25 pointer-events-none" />

      {/* Navigation Header */}
      <Navigation
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAiTutor={handleOpenAiTutor}
      />

      {/* Main Simulation Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 relative z-10">
        {activeTab === 'faraday' && <FaradayLab3D />}
        {activeTab === 'lenz-eddy' && <LenzEddyLab3D />}
        {activeTab === 'motional-emf' && <MotionalEmfLab3D />}
        {activeTab === 'ac-generator' && <AcGeneratorLab3D />}
        {activeTab === 'self-inductance' && <SelfInductanceLab3D />}
        {activeTab === 'mutual-transformer' && <MutualInductanceLab3D />}
        {activeTab === 'derivations' && <DerivationsModule />}
        {activeTab === 'calculator' && <PhysicsCalculator />}
        {(activeTab === 'quiz' || activeTab === 'ai-tutor') && <MasteryExam />}
      </main>

      {/* Technical Footer */}
      <footer className="border-t border-[#222] bg-[#0a0a0a] py-4 px-4 sm:px-8 relative z-10 text-xs font-mono">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-[#666]">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-[#F27D26] rounded-full animate-pulse shadow-[0_0_8px_#F27D26]" />
              <span className="text-[10px] tracking-widest uppercase text-[#888]">MAXWELL-3D // ENGINE ACTIVE</span>
            </div>
            <div className="h-3 w-[1px] bg-[#222] hidden sm:block" />
            <span className="text-[10px] uppercase text-[#666] hidden md:inline">WEBGL 3D • LATEX MATH • PRECISION SOLVER</span>
          </div>
          <div className="text-[10px] uppercase text-[#555] tracking-wider">
            &copy; 2026 ADVANCED PHYSICS VISUALIZATION SYSTEMS
          </div>
        </div>
      </footer>
    </div>
  );
}

