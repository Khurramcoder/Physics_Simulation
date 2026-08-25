import React, { useState } from "react";
import { ThreeAtomicConductor } from "./components/ThreeAtomicConductor";
import { ThreeDriftVelocity } from "./components/ThreeDriftVelocity";
import { ThreeOhmsLaw } from "./components/ThreeOhmsLaw";
import { ThreeResistanceWire } from "./components/ThreeResistanceWire";
import { ThreeEmfBattery } from "./components/ThreeEmfBattery";
import { ThreeKirchhoffNode } from "./components/ThreeKirchhoffNode";
import { ThreeKirchhoffLoop } from "./components/ThreeKirchhoffLoop";
import { ThreeRCCircuit } from "./components/ThreeRCCircuit";
import { ThreeSeriesParallel } from "./components/ThreeSeriesParallel";
import { VirtualLabBench } from "./components/VirtualLabBench";
import { DerivationExplorer } from "./components/DerivationExplorer";
import { EngineeringApps } from "./components/EngineeringApps";
import { AiPhysicsTutor } from "./components/AiPhysicsTutor";
import { QuizEngine } from "./components/QuizEngine";
import { MODULES } from "./data/physicsData";
import {
  Zap,
  Layers,
  FlaskConical,
  BookOpen,
  Cpu,
  Sparkles,
  Award,
  ChevronDown,
  Activity,
  Compass,
  Search,
} from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<
    "simulations" | "networks" | "virtuallab" | "derivations" | "engineering" | "aitutor" | "quiz"
  >("simulations");

  const [activeSubModuleId, setActiveSubModuleId] = useState<string>("electric-current");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filteredModules = MODULES.filter(
    (m) =>
      m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelectModuleFromList = (modId: string, category: string) => {
    setActiveSubModuleId(modId);
    if (category === "fundamentals") setActiveTab("simulations");
    else if (category === "circuits") setActiveTab("networks");
    else if (category === "capacitors") setActiveTab("simulations");
    else if (category === "lab") setActiveTab("virtuallab");
    else if (category === "applications") setActiveTab("engineering");
    else if (category === "exam") setActiveTab("quiz");
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Top Main Navigation Header */}
      <header className="sticky top-0 z-50 bg-slate-950/90 backdrop-blur-xl border-b border-slate-800/80 px-4 sm:px-8 py-3.5">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Logo & Subtitle */}
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-slate-950 shadow-lg shadow-cyan-500/25">
              <Zap className="w-6 h-6 fill-current" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold text-white tracking-wide">DC CIRCUITS MASTER</h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-cyan-950 text-cyan-400 border border-cyan-500/40">
                  3D PHYSICS
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Interactive 3D Visual Physics & Virtual Laboratory Platform</p>
            </div>
          </div>

          {/* Section Navigation Tabs */}
          <nav className="flex items-center gap-1 overflow-x-auto max-w-full pb-1 md:pb-0">
            <button
              id="nav-tab-simulations"
              onClick={() => setActiveTab("simulations")}
              className={`px-3 py-2 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition whitespace-nowrap ${
                activeTab === "simulations"
                  ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/60 shadow-md shadow-cyan-500/10"
                  : "bg-slate-900/60 text-slate-400 border-slate-800 hover:bg-slate-850 hover:text-slate-200"
              }`}
            >
              <Activity className="w-3.5 h-3.5" /> 3D Simulations
            </button>

            <button
              id="nav-tab-networks"
              onClick={() => setActiveTab("networks")}
              className={`px-3 py-2 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition whitespace-nowrap ${
                activeTab === "networks"
                  ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/60 shadow-md shadow-indigo-500/10"
                  : "bg-slate-900/60 text-slate-400 border-slate-800 hover:bg-slate-850 hover:text-slate-200"
              }`}
            >
              <Layers className="w-3.5 h-3.5" /> Networks & Max Power
            </button>

            <button
              id="nav-tab-virtuallab"
              onClick={() => setActiveTab("virtuallab")}
              className={`px-3 py-2 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition whitespace-nowrap ${
                activeTab === "virtuallab"
                  ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/60 shadow-md shadow-emerald-500/10"
                  : "bg-slate-900/60 text-slate-400 border-slate-800 hover:bg-slate-850 hover:text-slate-200"
              }`}
            >
              <FlaskConical className="w-3.5 h-3.5" /> Virtual Lab
            </button>

            <button
              id="nav-tab-derivations"
              onClick={() => setActiveTab("derivations")}
              className={`px-3 py-2 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition whitespace-nowrap ${
                activeTab === "derivations"
                  ? "bg-purple-500/20 text-purple-300 border-purple-500/60 shadow-md shadow-purple-500/10"
                  : "bg-slate-900/60 text-slate-400 border-slate-800 hover:bg-slate-850 hover:text-slate-200"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" /> Derivations
            </button>

            <button
              id="nav-tab-engineering"
              onClick={() => setActiveTab("engineering")}
              className={`px-3 py-2 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition whitespace-nowrap ${
                activeTab === "engineering"
                  ? "bg-blue-500/20 text-blue-300 border-blue-500/60 shadow-md shadow-blue-500/10"
                  : "bg-slate-900/60 text-slate-400 border-slate-800 hover:bg-slate-850 hover:text-slate-200"
              }`}
            >
              <Cpu className="w-3.5 h-3.5" /> Engineering
            </button>

            <button
              id="nav-tab-aitutor"
              onClick={() => setActiveTab("aitutor")}
              className={`px-3 py-2 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition whitespace-nowrap ${
                activeTab === "aitutor"
                  ? "bg-violet-500/20 text-violet-300 border-violet-500/60 shadow-md shadow-violet-500/10"
                  : "bg-slate-900/60 text-slate-400 border-slate-800 hover:bg-slate-850 hover:text-slate-200"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-violet-400" /> AI Tutor
            </button>

            <button
              id="nav-tab-quiz"
              onClick={() => setActiveTab("quiz")}
              className={`px-3 py-2 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition whitespace-nowrap ${
                activeTab === "quiz"
                  ? "bg-amber-500/20 text-amber-300 border-amber-500/60 shadow-md shadow-amber-500/10"
                  : "bg-slate-900/60 text-slate-400 border-slate-800 hover:bg-slate-850 hover:text-slate-200"
              }`}
            >
              <Award className="w-3.5 h-3.5" /> Mastery Exam
            </button>
          </nav>
        </div>
      </header>

      {/* Quick Jump 20-Module Ribbon */}
      <div className="bg-slate-900/60 border-b border-slate-800/80 px-4 sm:px-8 py-2 overflow-x-auto">
        <div className="max-w-7xl mx-auto flex items-center gap-2">
          <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1 shrink-0 mr-2">
            <Compass className="w-3 h-3 text-cyan-400" /> Chapter Syllabus ({MODULES.length} Topics):
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto">
            {MODULES.map((m) => (
              <button
                key={m.id}
                id={`ribbon-module-${m.id}`}
                onClick={() => handleSelectModuleFromList(m.id, m.category)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono whitespace-nowrap border transition ${
                  activeSubModuleId === m.id
                    ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/60 font-semibold"
                    : "bg-slate-950/60 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-900"
                }`}
              >
                {m.number}. {m.title}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 sm:p-8 space-y-8">
        {/* Section 1: 3D Simulations Playground */}
        {activeTab === "simulations" && (
          <div className="space-y-8">
            {/* Sub-module switcher pills */}
            <div className="flex flex-wrap items-center gap-2 pb-2">
              <span className="text-xs font-mono text-slate-400 uppercase tracking-wider mr-2">3D Physics Simulations:</span>
              <button
                id="subtab-electric-current"
                onClick={() => setActiveSubModuleId("electric-current")}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                  activeSubModuleId === "electric-current"
                    ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/60 shadow"
                    : "bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-850"
                }`}
              >
                1. Atomic Conductor & Current
              </button>

              <button
                id="subtab-drift-velocity"
                onClick={() => setActiveSubModuleId("drift-velocity")}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                  activeSubModuleId === "drift-velocity"
                    ? "bg-amber-500/20 text-amber-300 border-amber-500/60 shadow"
                    : "bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-850"
                }`}
              >
                2. Drift Velocity & Scattering
              </button>

              <button
                id="subtab-ohms-law"
                onClick={() => setActiveSubModuleId("ohms-law")}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                  activeSubModuleId === "ohms-law"
                    ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/60 shadow"
                    : "bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-850"
                }`}
              >
                3. Ohm's Law & Resistor Bands
              </button>

              <button
                id="subtab-resistance-wire"
                onClick={() => setActiveSubModuleId("resistance-factors")}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                  activeSubModuleId === "resistance-factors"
                    ? "bg-blue-500/20 text-blue-300 border-blue-500/60 shadow"
                    : "bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-850"
                }`}
              >
                4. Wire Geometry (R = ρL/A)
              </button>

              <button
                id="subtab-emf-internal-r"
                onClick={() => setActiveSubModuleId("emf-internal-resistance")}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                  activeSubModuleId === "emf-internal-resistance"
                    ? "bg-sky-500/20 text-sky-300 border-sky-500/60 shadow"
                    : "bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-850"
                }`}
              >
                5. Battery EMF & Internal r
              </button>

              <button
                id="subtab-kcl"
                onClick={() => setActiveSubModuleId("kcl")}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                  activeSubModuleId === "kcl"
                    ? "bg-teal-500/20 text-teal-300 border-teal-500/60 shadow"
                    : "bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-850"
                }`}
              >
                6. Kirchhoff Node (KCL)
              </button>

              <button
                id="subtab-kvl"
                onClick={() => setActiveSubModuleId("kvl")}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                  activeSubModuleId === "kvl"
                    ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/60 shadow"
                    : "bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-850"
                }`}
              >
                7. Kirchhoff Loop (KVL)
              </button>

              <button
                id="subtab-rc-circuits"
                onClick={() => setActiveSubModuleId("rc-circuits")}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                  activeSubModuleId === "rc-circuits"
                    ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/60 shadow"
                    : "bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-850"
                }`}
              >
                8. RC Circuit & Oscilloscope
              </button>
            </div>

            {/* Render Selected 3D Submodule Component */}
            {activeSubModuleId === "electric-current" && <ThreeAtomicConductor />}
            {activeSubModuleId === "drift-velocity" && <ThreeDriftVelocity />}
            {activeSubModuleId === "ohms-law" && <ThreeOhmsLaw />}
            {activeSubModuleId === "resistance-factors" && <ThreeResistanceWire />}
            {activeSubModuleId === "emf-internal-resistance" && <ThreeEmfBattery />}
            {activeSubModuleId === "kcl" && <ThreeKirchhoffNode />}
            {activeSubModuleId === "kvl" && <ThreeKirchhoffLoop />}
            {activeSubModuleId === "rc-circuits" && <ThreeRCCircuit />}
          </div>
        )}

        {/* Section 2: Networks & Max Power Transfer */}
        {activeTab === "networks" && <ThreeSeriesParallel />}

        {/* Section 3: Virtual Physics Lab Bench */}
        {activeTab === "virtuallab" && <VirtualLabBench />}

        {/* Section 4: Mathematical Derivations */}
        {activeTab === "derivations" && <DerivationExplorer />}

        {/* Section 5: Engineering Applications */}
        {activeTab === "engineering" && <EngineeringApps />}

        {/* Section 6: AI Physics Tutor */}
        {activeTab === "aitutor" && <AiPhysicsTutor />}

        {/* Section 7: Quiz Engine */}
        {activeTab === "quiz" && <QuizEngine />}
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-800/80 bg-slate-950/80 py-6 px-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            <span className="font-semibold text-slate-400">DC Circuits Master</span> — Complete Visual & Experimental Physics Platform
          </div>
          <div className="font-mono text-[11px] text-slate-600">
            Three.js • WebGL • KaTeX • Express • Google Gemini 2.5
          </div>
        </div>
      </footer>
    </div>
  );
}
