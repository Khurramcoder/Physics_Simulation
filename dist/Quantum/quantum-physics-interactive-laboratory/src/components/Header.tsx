import React from 'react';
import { ActiveModule } from '../types';
import {
  Flame,
  Zap,
  Orbit,
  Award,
  BookOpen,
  Atom,
} from 'lucide-react';

interface HeaderProps {
  activeModule: ActiveModule;
  onSelectModule: (module: ActiveModule) => void;
  onOpenConstants: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeModule,
  onSelectModule,
  onOpenConstants,
}) => {
  const navItems: { id: ActiveModule; label: string; numberPrefix: string; icon: React.ReactNode }[] = [
    {
      id: 'blackbody',
      numberPrefix: '1. ',
      label: 'BLACK BODY',
      icon: <Flame className="w-3.5 h-3.5 text-orange-400" />,
    },
    {
      id: 'photoelectric',
      numberPrefix: '2. ',
      label: 'PHOTOELECTRIC',
      icon: <Zap className="w-3.5 h-3.5 text-blue-400" />,
    },
    {
      id: 'compton',
      numberPrefix: '3. ',
      label: 'COMPTON EFFECT',
      icon: <Orbit className="w-3.5 h-3.5 text-purple-400" />,
    },
    {
      id: 'quiz',
      numberPrefix: '4. ',
      label: 'ASSESSMENT',
      icon: <Award className="w-3.5 h-3.5 text-green-400" />,
    },
  ];

  return (
    <header className="bg-[#0D1117] border-b border-[#2D333B] sticky top-0 z-40 px-4 lg:px-6 py-2.5">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Logo & Title */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center font-bold text-black font-mono shadow-md shadow-blue-500/20">
            Q
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-semibold tracking-tight uppercase text-[#E0E0E0]">
                QuantumLab
              </h1>
              <span className="text-blue-400 font-mono text-xs opacity-80 bg-blue-500/10 px-1.5 py-0.5 rounded border border-blue-500/20">
                v2.4.0
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1.5 flex-wrap justify-center font-mono">
          {navItems.map((item) => {
            const isActive = activeModule === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectModule(item.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-all ${
                  isActive
                    ? 'bg-[#21262D] border border-[#30363D] text-white shadow-sm font-semibold'
                    : 'text-[#8B949E] hover:bg-[#21262D] hover:text-white border border-transparent'
                }`}
              >
                {item.icon}
                <span>
                  <span className="opacity-60">{item.numberPrefix}</span>
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Telemetry & Formula Sheet Trigger */}
        <div className="flex items-center gap-3">
          <div className="flex flex-col items-end hidden sm:flex font-mono">
            <span className="text-[9px] text-[#8B949E] uppercase leading-none">System Status</span>
            <span className="text-[10px] text-green-400 font-mono flex items-center gap-1 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></span>
              READY_FOR_SIM
            </span>
          </div>

          <div className="w-px h-6 bg-[#30363D] hidden sm:block"></div>

          <button
            onClick={onOpenConstants}
            className="text-xs font-bold font-mono text-blue-400 hover:text-blue-300 px-2.5 py-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20 hover:border-blue-500/40 transition-colors flex items-center gap-1.5"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>CONSTANTS_DATA</span>
          </button>
        </div>
      </div>
    </header>
  );
};
