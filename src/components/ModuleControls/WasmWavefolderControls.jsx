// =========================================================
// === FILE: src/components/ModuleControls/WasmWavefolderControls.jsx ===
// =========================================================
// The React component that provides the UI controls for the WasmWavefolder module.

import React from 'react';
import OscilloscopeVisualizer from './OscilloscopeVisualizer.jsx';

const WasmWavefolderControls = ({ module, onParameterChange }) => {
  const foldTypes = [
    'Simple',
    'Soft', 
    'Hard',
    'Sinusoidal',
    'Asymmetric',
    'Multi-Stage'
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '8px' }}>
      {/* Oscilloscope Visualizer */}
      <div style={{ marginBottom: '16px', border: `1px solid #4b5563`, borderRadius: '4px', overflow: 'hidden' }}>
        {module && module.analyser && (
          <OscilloscopeVisualizer analyserNode={module.analyser} canvasWidth={250} canvasHeight={100} />
        )}
      </div>

      {/* Fold Type Selector */}
      <div>
        <label style={{ display: 'block', fontSize: '0.75rem', color: '#9ca3af', marginBottom: '8px', fontWeight: '500' }}>
          Fold Type
        </label>
        <select
          value={module.getParameter('foldType')}
          onChange={(e) => onParameterChange(module.id, 'foldType', parseInt(e.target.value))}
          style={{ 
            width: '100%', 
            padding: '8px', 
            backgroundColor: '#374151', 
            color: '#e5e7eb', 
            border: '1px solid #4b5563', 
            borderRadius: '4px',
            fontSize: '0.75rem'
          }}
        >
          {foldTypes.map((type, index) => (
            <option key={index} value={index}>{type}</option>
          ))}
        </select>
      </div>

      {/* Drive Control */}
      <div>
        <label style={{ display: 'block', fontSize: '0.75rem', color: '#9ca3af', marginBottom: '8px', fontWeight: '500' }}>Drive</label>
        <input
          type="range"
          min="0"
          max="10"
          step="0.01"
          value={module.getParameter('drive')}
          onChange={(e) => onParameterChange(module.id, 'drive', parseFloat(e.target.value))}
          style={{ width: '100%', height: '8px', backgroundColor: '#4b5563', borderRadius: '8px', appearance: 'none', cursor: 'pointer' }}
        />
        <div style={{ fontSize: '0.75rem', textAlign: 'center', color: '#e5e7eb', marginTop: '4px' }}>{module.getParameter('drive').toFixed(2)}</div>
      </div>

      {/* Fold Amount Control */}
      <div>
        <label style={{ display: 'block', fontSize: '0.75rem', color: '#9ca3af', marginBottom: '8px', fontWeight: '500' }}>Fold Amount</label>
        <input
          type="range"
          min="0"
          max="10"
          step="0.01"
          value={module.getParameter('foldAmount')}
          onChange={(e) => onParameterChange(module.id, 'foldAmount', parseFloat(e.target.value))}
          style={{ width: '100%', height: '8px', backgroundColor: '#4b5563', borderRadius: '8px', appearance: 'none', cursor: 'pointer' }}
        />
        <div style={{ fontSize: '0.75rem', textAlign: 'center', color: '#e5e7eb', marginTop: '4px' }}>{module.getParameter('foldAmount').toFixed(2)}</div>
      </div>

      {/* Iterations Control */}
      <div>
        <label style={{ display: 'block', fontSize: '0.75rem', color: '#9ca3af', marginBottom: '8px', fontWeight: '500' }}>Iterations</label>
        <input
          type="range"
          min="1"
          max="8"
          step="1"
          value={module.getParameter('iterations')}
          onChange={(e) => onParameterChange(module.id, 'iterations', parseInt(e.target.value))}
          style={{ width: '100%', height: '8px', backgroundColor: '#4b5563', borderRadius: '8px', appearance: 'none', cursor: 'pointer' }}
        />
        <div style={{ fontSize: '0.75rem', textAlign: 'center', color: '#e5e7eb', marginTop: '4px' }}>{module.getParameter('iterations')}</div>
      </div>

      {/* Curve Control (for Soft fold type) */}
      <div>
        <label style={{ display: 'block', fontSize: '0.75rem', color: '#9ca3af', marginBottom: '8px', fontWeight: '500' }}>Curve</label>
        <input
          type="range"
          min="0.1"
          max="5"
          step="0.01"
          value={module.getParameter('curve')}
          onChange={(e) => onParameterChange(module.id, 'curve', parseFloat(e.target.value))}
          style={{ width: '100%', height: '8px', backgroundColor: '#4b5563', borderRadius: '8px', appearance: 'none', cursor: 'pointer' }}
        />
        <div style={{ fontSize: '0.75rem', textAlign: 'center', color: '#e5e7eb', marginTop: '4px' }}>{module.getParameter('curve').toFixed(2)}</div>
      </div>

      {/* Asymmetry Control */}
      <div>
        <label style={{ display: 'block', fontSize: '0.75rem', color: '#9ca3af', marginBottom: '8px', fontWeight: '500' }}>Asymmetry</label>
        <input
          type="range"
          min="-1"
          max="1"
          step="0.01"
          value={module.getParameter('asymmetry')}
          onChange={(e) => onParameterChange(module.id, 'asymmetry', parseFloat(e.target.value))}
          style={{ width: '100%', height: '8px', backgroundColor: '#4b5563', borderRadius: '8px', appearance: 'none', cursor: 'pointer' }}
        />
        <div style={{ fontSize: '0.75rem', textAlign: 'center', color: '#e5e7eb', marginTop: '4px' }}>{module.getParameter('asymmetry').toFixed(2)}</div>
      </div>

      {/* Output Level Control */}
      <div style={{ marginTop: '16px', borderTop: `1px solid #4b5563`, paddingTop: '16px' }}>
        <label style={{ display: 'block', fontSize: '0.75rem', color: '#9ca3af', marginBottom: '8px', fontWeight: '500' }}>Output Level</label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={module.getParameter('outputLevel')}
          onChange={(e) => onParameterChange(module.id, 'outputLevel', parseFloat(e.target.value))}
          style={{ width: '100%', height: '8px', backgroundColor: '#4b5563', borderRadius: '8px', appearance: 'none', cursor: 'pointer' }}
        />
        <div style={{ fontSize: '0.75rem', textAlign: 'center', color: '#e5e7eb', marginTop: '4px' }}>{module.getParameter('outputLevel').toFixed(2)}</div>
      </div>
    </div>
  );
};

export default WasmWavefolderControls;