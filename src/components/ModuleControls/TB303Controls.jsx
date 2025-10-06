// =========================================================
// src/components/module-controls/TB303Controls.jsx
// =========================================================
import React from 'react';

/**
 * TB303Controls component for a TB-303 style module.
 * @param {object} props - The component props.
 * @param {object} props.module - The audio module instance.
 * @param {function} props.onParameterChange - Callback to handle parameter changes.
 */
const TB303Controls = ({ module, onParameterChange }) => {
  return (
    <div className="flex flex-col space-y-4">
      {/* Waveform Selector */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Waveform</label>
        <select
          value={module.getParameter('waveform')}
          onChange={(e) => onParameterChange(module.id, 'waveform', e.target.value)}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100"
        >
          <option value="sawtooth">Sawtooth</option>
          <option value="square">Square</option>
        </select>
      </div>
      
      {/* Filter Cutoff Slider */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Cutoff: {Math.round(module.getParameter('cutoff'))} Hz
        </label>
        <input
          type="range"
          min="100"
          max="10000"
          value={module.getParameter('cutoff')}
          onChange={(e) => onParameterChange(module.id, 'cutoff', parseFloat(e.target.value))}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
        />
      </div>

      {/* Filter Resonance Slider */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Resonance: {module.getParameter('resonance').toFixed(1)}
        </label>
        <input
          type="range"
          min="1"
          max="20"
          step="0.1"
          value={module.getParameter('resonance')}
          onChange={(e) => onParameterChange(module.id, 'resonance', parseFloat(e.target.value))}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
        />
      </div>

      {/* Accent Gain Slider */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Accent Gain: {module.getParameter('accent').toFixed(2)}
        </label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={module.getParameter('accent')}
          onChange={(e) => onParameterChange(module.id, 'accent', parseFloat(e.target.value))}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
        />
      </div>
    </div>
  );
};

export default TB303Controls;
