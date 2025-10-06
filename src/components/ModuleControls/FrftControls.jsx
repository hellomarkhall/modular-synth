// =========================================================
// === FILE: src/components/ModuleControls/FrftControls.jsx ===
// =========================================================
// The React component that provides the UI controls for the FrFT module.

import React, { useState, useEffect } from 'react';
import OscilloscopeVisualizer from './OscilloscopeVisualizer.jsx';

const FrftControls = ({ module, onParameterChange }) => {
  const [localAlpha, setLocalAlpha] = useState(module.getParameter('alpha'));
  const [localFrequency, setLocalFrequency] = useState(module.getParameter('frequency'));
  const [localDepth, setLocalDepth] = useState(module.getParameter('depth'));
  const [localOutputLevel, setLocalOutputLevel] = useState(module.getParameter('outputLevel'));

  useEffect(() => {
    setLocalAlpha(module.getParameter('alpha'));
    setLocalFrequency(module.getParameter('frequency'));
    setLocalDepth(module.getParameter('depth'));
    setLocalOutputLevel(module.getParameter('outputLevel'));
  }, [module]);

  const handleParameterChange = (param, value) => {
    switch (param) {
      case 'alpha':
        setLocalAlpha(value);
        break;
      case 'frequency':
        setLocalFrequency(value);
        break;
      case 'depth':
        setLocalDepth(value);
        break;
      case 'outputLevel':
        setLocalOutputLevel(value);
        break;
      default:
        break;
    }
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
          Alpha (Rotation)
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
          Filter Frequency
        </label>
        <input
          type="range"
          min="20"
          max="20000"
          step="1"
          value={localFrequency}
          onChange={(e) => handleParameterChange('frequency', parseFloat(e.target.value))}
          style={{ width: '100%', height: '8px', backgroundColor: '#d1d5db', borderRadius: '8px', appearance: 'none', cursor: 'pointer' }}
        />
        <div style={{ fontSize: '0.75rem', textAlign: 'center', color: '#6b7280', marginTop: '4px' }}>{localFrequency.toFixed(0)} Hz</div>
      </div>
      
      <div>
        <label style={{ display: 'block', fontSize: '0.75rem', color: '#4b5563', marginBottom: '8px', fontWeight: '500' }}>
          Effect Depth
        </label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={localDepth}
          onChange={(e) => handleParameterChange('depth', parseFloat(e.target.value))}
          style={{ width: '100%', height: '8px', backgroundColor: '#d1d5db', borderRadius: '8px', appearance: 'none', cursor: 'pointer' }}
        />
        <div style={{ fontSize: '0.75rem', textAlign: 'center', color: '#6b7280', marginTop: '4px' }}>{localDepth.toFixed(2)}</div>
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

export default FrftControls;
