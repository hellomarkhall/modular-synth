// =========================================================
// === FILE: src/components/ModuleControls/AlphaSynthControls.jsx ===
// =========================================================
import React, { useState, useEffect } from 'react';
import OscilloscopeVisualizer from './OscilloscopeVisualizer.jsx';

const AlphaSynthControls = ({ module, onParameterChange }) => {
  const [localAlpha, setLocalAlpha] = useState(module.getParameter('alpha'));
  const [localSweepSpeed, setLocalSweepSpeed] = useState(module.getParameter('sweepSpeed'));
  const [localGain, setLocalGain] = useState(module.getParameter('gain'));
  const [localOutputLevel, setLocalOutputLevel] = useState(module.getParameter('outputLevel'));

  useEffect(() => {
    setLocalAlpha(module.getParameter('alpha'));
    setLocalSweepSpeed(module.getParameter('sweepSpeed'));
    setLocalGain(module.getParameter('gain'));
    setLocalOutputLevel(module.getParameter('outputLevel'));
  }, [module]);

  const handleParameterChange = (param, value) => {
    switch (param) {
      case 'alpha':
        setLocalAlpha(value);
        break;
      case 'sweepSpeed':
        setLocalSweepSpeed(value);
        break;
      case 'gain':
        setLocalGain(value);
        break;
      case 'outputLevel':
        setLocalOutputLevel(value);
        break;
      default:
        break;
    }
    // FIX: Add a debug log to confirm the handler is called
    console.log(`AlphaSynthControls: handleParameterChange called for ${param} with value ${value}`);
    onParameterChange(module.id, param, value);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '8px' }}>
      <div style={{ marginBottom: '16px', border: `1px solid #4b5563`, borderRadius: '4px', overflow: 'hidden' }}>
        {module && module.analyser && (
          <OscilloscopeVisualizer analyserNode={module.analyser} canvasWidth={250} canvasHeight={100} />
        )}
      </div>

      <div>
        <label style={{ display: 'block', fontSize: '0.75rem', color: '#4b5563', marginBottom: '8px', fontWeight: '500' }}>
          Alpha (Morph)
        </label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={localAlpha}
          onChange={(e) => handleParameterChange('alpha', parseFloat(e.target.value))}
          style={{ width: '100%', height: '8px', backgroundColor: '#d1d5db', borderRadius: '8px', appearance: 'none', cursor: 'pointer' }}
        />
        <div style={{ fontSize: '0.75rem', textAlign: 'center', color: '#6b7280', marginTop: '4px' }}>{localAlpha.toFixed(2)}</div>
      </div>
      
      <div>
        <label style={{ display: 'block', fontSize: '0.75rem', color: '#4b5563', marginBottom: '8px', fontWeight: '500' }}>
          Sweep Speed
        </label>
        <input
          type="range"
          min="0"
          max="10"
          step="0.1"
          value={localSweepSpeed}
          onChange={(e) => handleParameterChange('sweepSpeed', parseFloat(e.target.value))}
          style={{ width: '100%', height: '8px', backgroundColor: '#d1d5db', borderRadius: '8px', appearance: 'none', cursor: 'pointer' }}
        />
        <div style={{ fontSize: '0.75rem', textAlign: 'center', color: '#6b7280', marginTop: '4px' }}>{localSweepSpeed.toFixed(1)}</div>
      </div>
      
      <div>
        <label style={{ display: 'block', fontSize: '0.75rem', color: '#4b5563', marginBottom: '8px', fontWeight: '500' }}>
          Gain
        </label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={localGain}
          onChange={(e) => handleParameterChange('gain', parseFloat(e.target.value))}
          style={{ width: '100%', height: '8px', backgroundColor: '#d1d5db', borderRadius: '8px', appearance: 'none', cursor: 'pointer' }}
        />
        <div style={{ fontSize: '0.75rem', textAlign: 'center', color: '#6b7280', marginTop: '4px' }}>{localGain.toFixed(2)}</div>
      </div>

      <div style={{ marginTop: '16px', borderTop: `1px solid #4b5563`, paddingTop: '16px' }}>
        <label style={{ display: 'block', fontSize: '0.75rem', color: '#4b5563', marginBottom: '8px', fontWeight: '500' }}>Output Level</label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={localOutputLevel}
          onChange={(e) => handleParameterChange('outputLevel', parseFloat(e.target.value))}
          style={{ width: '100%', height: '8px', backgroundColor: '#d1d5db', borderRadius: '8px', appearance: 'none', cursor: 'pointer' }}
        />
        <div style={{ fontSize: '0.75rem', textAlign: 'center', color: '#6b7280', marginTop: '4px' }}>{localOutputLevel.toFixed(2)}</div>
      </div>
    </div>
  );
};

export default AlphaSynthControls;
