import React from 'react';
import { CircuitState, TransistorCalculations, ModuleTab, TransistorType, MaterialType } from '../types';
import { PRESET_SCENARIOS } from '../physics/transistorPhysics';
import { MathView } from './MathView';
import { 
  Sliders, Cpu, Radio, Zap, Settings, RefreshCw, 
  HelpCircle, Sparkles, BookOpen, Volume2, ShieldCheck, Thermometer
} from 'lucide-react';

interface Props {
  state: CircuitState;
  setState: React.Dispatch<React.SetStateAction<CircuitState>>;
  calculations: TransistorCalculations;
  currentModule: ModuleTab;
  setCurrentModule: (mod: ModuleTab) => void;
  onOpenViva: () => void;
}

export const SidebarControls: React.FC<Props> = ({
  state,
  setState,
  calculations,
  currentModule,
  setCurrentModule,
  onOpenViva,
}) => {
  const { V_BB, V_CC, R_B, R_C, beta_dc, transistorType, material, temperature, acSignal, acAmplitude } = state;
  const { 
    V_BE, I_B_uA, I_C_mA, I_E_mA, alpha_dc, 
    V_CE, V_CB, I_C_sat_mA, region, h_fe, h_ie, h_oe_uS 
  } = calculations;

  const updateState = (updates: Partial<CircuitState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  };

  const handlePresetSelect = (presetId: string) => {
    const preset = PRESET_SCENARIOS.find((p) => p.id === presetId);
    if (preset && preset.settings) {
      updateState(preset.settings);
    }
  };

  return (
    <aside id="left-sidebar-controls" className="w-full lg:w-80 bg-[#0F172A] border-r border-[#1E293B] flex flex-col h-full overflow-y-auto custom-scrollbar p-3 space-y-3 shrink-0 select-none">
      {/* Module Navigation Tabs */}
      <div className="space-y-1.5">
        <h2 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
          <BookOpen className="w-3.5 h-3.5 text-[#F59E0B]" />
          Course Modules
        </h2>
        <div className="grid grid-cols-1 gap-1 bg-[#0B1120] p-1 rounded border border-[#1E293B]">
          <button
            id="nav-module-1"
            onClick={() => setCurrentModule('carrier_transport')}
            className={`w-full text-left px-2.5 py-1.5 rounded text-xs font-semibold transition flex items-center justify-between ${
              currentModule === 'carrier_transport'
                ? 'bg-[#1E293B] text-white border border-[#06B6D4]/50 shadow-sm'
                : 'text-gray-400 hover:text-gray-200 hover:bg-[#1E293B]/40'
            }`}
          >
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 rounded-sm bg-[#06B6D4]/20 text-[#06B6D4] flex items-center justify-center text-[9px] font-mono font-bold">1</span>
              <span>Carrier Transport 3D</span>
            </span>
            <span className="text-[9px] text-[#06B6D4] font-mono uppercase">Microscopic</span>
          </button>

          <button
            id="nav-module-2"
            onClick={() => setCurrentModule('common_emitter')}
            className={`w-full text-left px-2.5 py-1.5 rounded text-xs font-semibold transition flex items-center justify-between ${
              currentModule === 'common_emitter'
                ? 'bg-[#1E293B] text-white border border-[#EC4899]/50 shadow-sm'
                : 'text-gray-400 hover:text-gray-200 hover:bg-[#1E293B]/40'
            }`}
          >
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 rounded-sm bg-[#EC4899]/20 text-[#EC4899] flex items-center justify-center text-[9px] font-mono font-bold">2</span>
              <span>Common Emitter (CE)</span>
            </span>
            <span className="text-[9px] text-[#EC4899] font-mono uppercase">h-Params</span>
          </button>

          <button
            id="nav-module-3"
            onClick={() => setCurrentModule('load_line_qpoint')}
            className={`w-full text-left px-2.5 py-1.5 rounded text-xs font-semibold transition flex items-center justify-between ${
              currentModule === 'load_line_qpoint'
                ? 'bg-[#1E293B] text-white border border-[#F59E0B]/50 shadow-sm'
                : 'text-gray-400 hover:text-gray-200 hover:bg-[#1E293B]/40'
            }`}
          >
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 rounded-sm bg-[#F59E0B]/20 text-[#F59E0B] flex items-center justify-center text-[9px] font-mono font-bold">3</span>
              <span>DC Load Line & Q-Point</span>
            </span>
            <span className="text-[9px] text-[#F59E0B] font-mono uppercase">Curves</span>
          </button>
        </div>
      </div>

      {/* Preset Scenarios Selector */}
      <div className="bg-[#0B1120] p-2.5 rounded border border-[#1E293B] space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
            Lab Scenarios
          </label>
        </div>
        <select
          id="preset-scenario-select"
          onChange={(e) => handlePresetSelect(e.target.value)}
          className="w-full bg-[#0F172A] border border-[#1E293B] text-gray-200 rounded px-2 py-1.5 text-xs focus:ring-1 focus:ring-[#06B6D4] focus:outline-none font-medium cursor-pointer"
        >
          <option value="" disabled selected>Select experiment scenario...</option>
          {PRESET_SCENARIOS.map((p) => (
            <option key={p.id} value={p.id}>
              [{p.category}] {p.name}
            </option>
          ))}
        </select>
      </div>

      {/* Transistor Configuration: Type & Material */}
      <div className="bg-[#0B1120] p-3 rounded border border-[#1E293B] space-y-2.5">
        <div className="flex justify-between items-center">
          <h2 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-[#06B6D4]" />
            Device Configuration
          </h2>
          {/* Geometric NPN / PNP Segmented Button */}
          <div className="flex bg-[#1E293B] rounded p-0.5">
            <button
              id="toggle-npn-btn"
              onClick={() => updateState({ transistorType: 'NPN' })}
              className={`px-2 py-0.5 text-[9px] font-bold rounded-sm uppercase transition ${
                transistorType === 'NPN'
                  ? 'bg-[#F59E0B] text-black shadow-sm'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              NPN
            </button>
            <button
              id="toggle-pnp-btn"
              onClick={() => updateState({ transistorType: 'PNP' })}
              className={`px-2 py-0.5 text-[9px] font-bold rounded-sm uppercase transition ${
                transistorType === 'PNP'
                  ? 'bg-[#EC4899] text-white shadow-sm'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              PNP
            </button>
          </div>
        </div>

        {/* Semiconductor Material: Si vs Ge */}
        <div className="grid grid-cols-2 gap-1.5 pt-1">
          <button
            id="toggle-si-btn"
            onClick={() => updateState({ material: 'Si' })}
            className={`py-1 px-2 rounded border text-xs font-semibold transition flex items-center justify-between ${
              material === 'Si'
                ? 'bg-[#06B6D4]/20 text-[#06B6D4] border-[#06B6D4]/50'
                : 'bg-[#0F172A] border-[#1E293B] text-gray-400 hover:text-gray-300'
            }`}
          >
            <span>Silicon (Si)</span>
            <span className="text-[10px] font-mono">0.7V</span>
          </button>
          <button
            id="toggle-ge-btn"
            onClick={() => updateState({ material: 'Ge' })}
            className={`py-1 px-2 rounded border text-xs font-semibold transition flex items-center justify-between ${
              material === 'Ge'
                ? 'bg-[#06B6D4]/20 text-[#06B6D4] border-[#06B6D4]/50'
                : 'bg-[#0F172A] border-[#1E293B] text-gray-400 hover:text-gray-300'
            }`}
          >
            <span>Germanium</span>
            <span className="text-[10px] font-mono">0.3V</span>
          </button>
        </div>
      </div>

      {/* Biasing Voltage & Resistor Controls */}
      <div className="bg-[#0B1120] p-3 rounded border border-[#1E293B] space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-[#F59E0B]" />
            Circuit Parameters
          </span>
          <span className="text-[9px] font-mono text-gray-500 uppercase">DC Rig</span>
        </div>

        {/* V_BB Slider */}
        <div className="space-y-1">
          <div className="flex justify-between text-[10px]">
            <span className="text-gray-300">Base Voltage (V<sub>BB</sub>)</span>
            <span className="font-mono text-[#EC4899] font-bold">{V_BB.toFixed(2)}V</span>
          </div>
          <input
            id="slider-vbb"
            type="range"
            min="0"
            max="5"
            step="0.05"
            value={V_BB}
            onChange={(e) => updateState({ V_BB: parseFloat(e.target.value) })}
            className="w-full h-1 bg-[#1E293B] rounded-full appearance-none cursor-pointer accent-pink"
          />
          <div className="flex justify-between text-[9px] text-gray-500 font-mono">
            <span>0.0V</span>
            <span>V_γ = {material === 'Si' ? '0.7V' : '0.3V'}</span>
            <span>5.0V</span>
          </div>
        </div>

        {/* V_CC Slider */}
        <div className="space-y-1">
          <div className="flex justify-between text-[10px]">
            <span className="text-gray-300">Collector Voltage (V<sub>CC</sub>)</span>
            <span className="font-mono text-[#06B6D4] font-bold">{V_CC.toFixed(1)}V</span>
          </div>
          <input
            id="slider-vcc"
            type="range"
            min="0"
            max="25"
            step="0.5"
            value={V_CC}
            onChange={(e) => updateState({ V_CC: parseFloat(e.target.value) })}
            className="w-full h-1 bg-[#1E293B] rounded-full appearance-none cursor-pointer accent-cyan"
          />
          <div className="flex justify-between text-[9px] text-gray-500 font-mono">
            <span>0V</span>
            <span>Cutoff Rail</span>
            <span>25V</span>
          </div>
        </div>

        {/* R_B Slider */}
        <div className="space-y-1">
          <div className="flex justify-between text-[10px]">
            <span className="text-gray-300">Base Resistor (R<sub>B</sub>)</span>
            <span className="font-mono text-[#EC4899] font-bold">{(R_B / 1000).toFixed(0)} kΩ</span>
          </div>
          <input
            id="slider-rb"
            type="range"
            min="10000"
            max="500000"
            step="5000"
            value={R_B}
            onChange={(e) => updateState({ R_B: parseFloat(e.target.value) })}
            className="w-full h-1 bg-[#1E293B] rounded-full appearance-none cursor-pointer accent-pink"
          />
          <div className="flex justify-between text-[9px] text-gray-500 font-mono">
            <span>10 kΩ</span>
            <span>Limits I_B</span>
            <span>500 kΩ</span>
          </div>
        </div>

        {/* R_C Slider */}
        <div className="space-y-1">
          <div className="flex justify-between text-[10px]">
            <span className="text-gray-300">Collector Resistor (R<sub>C</sub>)</span>
            <span className="font-mono text-[#F59E0B] font-bold">{(R_C / 1000).toFixed(2)} kΩ ({R_C}Ω)</span>
          </div>
          <input
            id="slider-rc"
            type="range"
            min="100"
            max="5000"
            step="100"
            value={R_C}
            onChange={(e) => updateState({ R_C: parseFloat(e.target.value) })}
            className="w-full h-1 bg-[#1E293B] rounded-full appearance-none cursor-pointer accent-amber"
          />
          <div className="flex justify-between text-[9px] text-gray-500 font-mono">
            <span>100 Ω</span>
            <span>Slope -1/R_C</span>
            <span>5.0 kΩ</span>
          </div>
        </div>

        {/* Beta Gain Slider */}
        <div className="space-y-1">
          <div className="flex justify-between text-[10px]">
            <span className="text-gray-300">DC Beta (β<sub>dc</sub> / h<sub>fe</sub>)</span>
            <span className="font-mono text-[#10B981] font-bold">{beta_dc}</span>
          </div>
          <input
            id="slider-beta"
            type="range"
            min="50"
            max="400"
            step="10"
            value={beta_dc}
            onChange={(e) => updateState({ beta_dc: parseInt(e.target.value, 10) })}
            className="w-full h-1 bg-[#1E293B] rounded-full appearance-none cursor-pointer accent-emerald"
          />
          <div className="flex justify-between text-[9px] text-gray-500 font-mono">
            <span>50</span>
            <span>α = {alpha_dc.toFixed(4)}</span>
            <span>400</span>
          </div>
        </div>

        {/* AC Small Signal Toggle */}
        <div className="pt-2 border-t border-[#1E293B] space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-gray-300 flex items-center gap-1.5 cursor-pointer">
              <Radio className="w-3.5 h-3.5 text-[#06B6D4]" />
              Inject AC Signal <MathView math="v_{in}(t)" />
            </label>
            <input
              id="checkbox-ac-signal"
              type="checkbox"
              checked={acSignal}
              onChange={(e) => updateState({ acSignal: e.target.checked })}
              className="rounded border-[#1E293B] bg-[#0F172A] text-[#06B6D4] focus:ring-[#06B6D4]/40 cursor-pointer"
            />
          </div>

          {acSignal && (
            <div className="space-y-1.5 bg-[#0F172A] p-2 rounded border border-[#06B6D4]/30 animate-fadeIn">
              <div className="flex justify-between text-[10px]">
                <span className="text-gray-400">AC Peak Amplitude:</span>
                <span className="text-[#06B6D4] font-mono font-bold">{acAmplitude.toFixed(2)} V</span>
              </div>
              <input
                type="range"
                min="0.05"
                max="1.0"
                step="0.05"
                value={acAmplitude}
                onChange={(e) => updateState({ acAmplitude: parseFloat(e.target.value) })}
                className="w-full h-1 bg-[#1E293B] rounded-full appearance-none cursor-pointer accent-cyan"
              />
              <div className="text-[9px] text-[#06B6D4]/90 flex items-center gap-1">
                <Volume2 className="w-3 h-3" />
                Dynamic Q-Point modulation active
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Live Physics Equations & Mathematical Formulations */}
      <div className="bg-[#0B1120] p-3 rounded border border-[#1E293B] space-y-2">
        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center justify-between">
          <span>Mathematical Core</span>
          <span className="text-[#06B6D4] text-[9px] font-mono">KaTeX Live</span>
        </div>

        <div className="space-y-1.5 text-xs font-mono">
          {/* Current Summation */}
          <div className="p-2 bg-[#1E293B]/50 rounded border border-[#1E293B] space-y-1">
            <div className="flex justify-between text-[11px] text-[#EC4899] font-bold">
              <span>I<sub>E</sub> = I<sub>C</sub> + I<sub>B</sub></span>
            </div>
            <div className="text-[9px] text-gray-400 font-mono">
              {I_E_mA.toFixed(3)}mA = {I_C_mA.toFixed(3)}mA + {(I_B_uA / 1000).toFixed(3)}mA
            </div>
          </div>

          {/* Gain Conversion */}
          <div className="p-2 bg-[#1E293B]/50 rounded border border-[#1E293B] space-y-1">
            <div className="flex justify-between text-[11px] text-[#06B6D4] font-bold">
              <span>β = α / (1 - α)</span>
            </div>
            <div className="text-[9px] text-gray-400 font-mono">
              α<sub>dc</sub> = {beta_dc}/({beta_dc}+1) = {alpha_dc.toFixed(4)}
            </div>
          </div>

          {/* CE Dynamic Hybrid Parameters */}
          <div className="p-2 bg-[#1E293B]/50 rounded border border-[#1E293B] space-y-1">
            <div className="text-gray-400 text-[10px] uppercase font-bold">CE Hybrid Model (h-Parameters):</div>
            <div className="grid grid-cols-2 gap-1 text-[10px] font-mono">
              <div className="text-gray-300">h<sub>fe</sub>: <span className="text-[#10B981] font-bold">{h_fe}</span></div>
              <div className="text-gray-300">h<sub>ie</sub>: <span className="text-[#EC4899] font-bold">{h_ie}Ω</span></div>
              <div className="text-gray-300">h<sub>oe</sub>: <span className="text-[#06B6D4] font-bold">{h_oe_uS}µS</span></div>
              <div className="text-gray-300">h<sub>re</sub>: <span className="text-[#F59E0B] font-bold">2.5e-4</span></div>
            </div>
          </div>
        </div>
      </div>

      {/* Viva Voce & Theory Guide Action Button */}
      <button
        id="btn-open-viva-modal"
        onClick={onOpenViva}
        className="w-full py-2 px-3 rounded bg-[#F59E0B] hover:bg-[#F59E0B]/90 text-black text-xs font-bold uppercase tracking-wider shadow-md shadow-[#F59E0B]/10 flex items-center justify-center gap-2 transition"
      >
        <HelpCircle className="w-4 h-4" />
        B.Sc. Viva Voce & Exam Notes
      </button>
    </aside>
  );
};
