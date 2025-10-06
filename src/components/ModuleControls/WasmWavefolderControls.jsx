// =========================================================
// src/components/ModuleControls/WasmWavefolderControls.jsx
// =========================================================
import React, { useState, useEffect } from 'react';
import OscilloscopeVisualizer from './OscilloscopeVisualizer.jsx';

const WasmWavefolderControls = ({ module, onParameterChange }) => {
  const foldTypes = ['Simple','Soft','Hard','Sinusoidal','Asymmetric','Multi-Stage'];

  const [foldType, setFoldType] = useState(module.getParameter('foldType'));
  const [drive, setDrive] = useState(module.getParameter('drive'));
  const [mix, setMix] = useState(module.getParameter('mix') ?? 0);

  useEffect(() => {
    setFoldType(module.getParameter('foldType'));
    setDrive(module.getParameter('drive'));
    setMix(module.getParameter('mix') ?? 0);
  }, [module]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '8px' }} onPointerDown={(e) => e.stopPropagation()}>
      <div style={{ marginBottom: '16px', border: `1px solid #4b5563`, borderRadius: '4px', overflow: 'hidden' }}>
        {module && module.analyser && (
          <OscilloscopeVisualizer analyserNode={module.analyser} canvasWidth={250} canvasHeight={100} />
        )}
      </div>

      <div>
        <label style={{ display: 'block', fontSize: '0.75rem', color: '#9ca3af', marginBottom: '8px', fontWeight: '500' }}>
          Fold Type
        </label>
        <select
          value={foldType}
          onChange={(e) => { const v = parseInt(e.target.value); setFoldType(v); onParameterChange(module.id, 'foldType', v); }}
          style={{ width: '100%', padding: '8px', backgroundColor: '#374151', color: '#e5e7eb', border: '1px solid #4b5563', borderRadius: '4px', fontSize: '0.75rem' }}
        >
          {foldTypes.map((type, index) => (
            <option key={index} value={index}>{type}</option>
          ))}
        </select>
      </div>

      <div>
        <label style={{ display: 'block', fontSize: '0.75rem', color: '#9ca3af', marginBottom: '8px', fontWeight: '500' }}>Drive</label>
        <input
          type="range" min="0" max="10" step="0.01"
          value={drive}
          onChange={(e) => { const v = parseFloat(e.target.value); setDrive(v); onParameterChange(module.id, 'drive', v); }}
          style={{ width: '100%', height: '8px', backgroundColor: '#4b5563', borderRadius: '8px', appearance: 'none', cursor: 'pointer' }}
        />
        <div style={{ fontSize: '0.75rem', textAlign: 'center', color: '#e5e7eb', marginTop: '4px' }}>{drive.toFixed(2)}</div>
      </div>

      <div>
        <label style={{ display: 'block', fontSize: '0.75rem', color: '#9ca3af', marginBottom: '8px', fontWeight: '500' }}>Mix</label>
        <input
          type="range" min="0" max="1" step="0.01"
          value={mix}
          onChange={(e) => { const v = parseFloat(e.target.value); setMix(v); onParameterChange(module.id, 'mix', v); }}
          style={{ width: '100%', height: '8px', backgroundColor: '#4b5563', borderRadius: '8px', appearance: 'none', cursor: 'pointer' }}
        />
        <div style={{ fontSize: '0.75rem', textAlign: 'center', color: '#e5e7eb', marginTop: '4px' }}>{mix.toFixed(2)}</div>
      </div>
    </div>
  );
};

export default WasmWavefolderControls;
