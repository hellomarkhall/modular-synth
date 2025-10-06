// =========================================================
// src/components/ModuleControls/TB303Controls.jsx
// =========================================================
import React, { useState, useEffect } from 'react';

const TB303Controls = ({ module, onParameterChange }) => {
  const [waveform, setWaveform] = useState(module.getParameter('waveform'));
  const [cutoff, setCutoff] = useState(module.getParameter('cutoff'));
  const [resonance, setResonance] = useState(module.getParameter('resonance'));
  const [accent, setAccent] = useState(module.getParameter('accent'));

  useEffect(() => {
    setWaveform(module.getParameter('waveform'));
    setCutoff(module.getParameter('cutoff'));
    setResonance(module.getParameter('resonance'));
    setAccent(module.getParameter('accent'));
  }, [module]);

  return (
    <div className="flex flex-col space-y-4" onPointerDown={(e) => e.stopPropagation()}>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Waveform</label>
        <select
          value={waveform}
          onChange={(e) => { const v = e.target.value; setWaveform(v); onParameterChange(module.id, 'waveform', v); }}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100"
        >
          <option value="sawtooth">Sawtooth</option>
          <option value="square">Square</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Cutoff: {Math.round(cutoff)} Hz
        </label>
        <input
          type="range" min="100" max="10000"
          value={cutoff}
          onChange={(e) => { const v = parseFloat(e.target.value); setCutoff(v); onParameterChange(module.id, 'cutoff', v); }}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Resonance: {resonance.toFixed(1)}
        </label>
        <input
          type="range" min="1" max="20" step="0.1"
          value={resonance}
          onChange={(e) => { const v = parseFloat(e.target.value); setResonance(v); onParameterChange(module.id, 'resonance', v); }}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Accent Gain: {accent.toFixed(2)}
        </label>
        <input
          type="range" min="0" max="1" step="0.01"
          value={accent}
          onChange={(e) => { const v = parseFloat(e.target.value); setAccent(v); onParameterChange(module.id, 'accent', v); }}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
        />
      </div>
    </div>
  );
};

export default TB303Controls;
