/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { LabModule, SemiconductorMaterial, SimulationParams } from './types';
import { computePhysicsData } from './physics/semiconductorMath';
import { LabHeader } from './components/LabHeader';
import { SidebarControls } from './components/SidebarControls';
import { ThreeCanvas } from './components/ThreeCanvas';
import { RightDataPanel } from './components/RightDataPanel';
import { TheoryModal } from './components/TheoryModal';

const DEFAULT_PARAMS: SimulationParams = {
  material: 'Si',
  module: 'junction',
  dopingType: 'intrinsic',
  temperature: 300, // 300K room temperature
  biasVoltage: 0.0, // 0V equilibrium
  acceptorDoping: 1e16,
  donorDoping: 1e16,
  simulationSpeed: 1,
  isPaused: false,
  showElectricField: true,
  showBandBending: true,
  showCarrierLabels: true,
  showCurrentFlow: true,
  diffusionStep: 100,
};

export default function App() {
  const [params, setParams] = useState<SimulationParams>(DEFAULT_PARAMS);
  const [isTheoryOpen, setIsTheoryOpen] = useState(false);

  // Compute live analytical physics data
  const physicsData = useMemo(() => {
    return computePhysicsData(params);
  }, [params]);

  const handleParamChange = (newParams: Partial<SimulationParams>) => {
    setParams((prev) => ({ ...prev, ...newParams }));
  };

  const handleResetDefaults = () => {
    setParams(DEFAULT_PARAMS);
  };

  const handleSelectPreset = (preset: {
    material: SemiconductorMaterial;
    module: LabModule;
    temperature: number;
    biasVoltage: number;
  }) => {
    setParams((prev) => ({
      ...prev,
      material: preset.material,
      module: preset.module,
      temperature: preset.temperature,
      biasVoltage: preset.biasVoltage,
    }));
  };

  return (
    <div className="flex flex-col w-screen h-screen bg-[#0B1120] text-slate-100 overflow-hidden select-none font-sans">
      {/* Top Header */}
      <LabHeader
        params={params}
        onOpenTheory={() => setIsTheoryOpen(true)}
        onSelectPreset={handleSelectPreset}
        onReset={handleResetDefaults}
      />

      {/* Main 3-Column Lab Workspace */}
      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
        {/* Left: Interactive Controls & Theory */}
        <SidebarControls
          params={params}
          physics={physicsData}
          onChangeParams={handleParamChange}
          onResetDefaults={handleResetDefaults}
        />

        {/* Center: 3D Three.js WebGL Interactive Scene */}
        <div className="flex-1 h-full min-h-[350px] p-2 relative flex flex-col">
          <ThreeCanvas params={params} physics={physicsData} />
        </div>

        {/* Right: Telemetry, Band Diagram & V-I Curve Visualizers */}
        <RightDataPanel
          params={params}
          physics={physicsData}
          onSelectVoltage={(v) => handleParamChange({ biasVoltage: v })}
        />
      </main>

      {/* Syllabus, Formulas & Knowledge Quiz Modal */}
      <TheoryModal isOpen={isTheoryOpen} onClose={() => setIsTheoryOpen(false)} />
    </div>
  );
}
