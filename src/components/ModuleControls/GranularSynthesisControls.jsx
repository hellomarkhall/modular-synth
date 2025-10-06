// =========================================================
// === FILE: src/components/ModuleControls/GranularSynthesisControls.jsx ===
// =========================================================
// The React component that provides the UI controls for the GranularSynthesisModule.

import React, { useState, useEffect } from 'react';
import OscilloscopeVisualizer from './OscilloscopeVisualizer.jsx';

const GranularSynthesisControls = ({ module, onParameterChange }) => {
  // Use local state for each parameter to ensure the UI is responsive.
  const [localPosition, setLocalPosition] = useState(module.getParameter('position'));
  const [localGrainSize, setLocalGrainSize] = useState(module.getParameter('grainSize'));
  const [localDensity, setLocalDensity] = useState(module.getParameter('density'));
  const [localPitch, setLocalPitch] = useState(module.getParameter('pitch'));
  const [localSpread, setLocalSpread] = useState(module.getParameter('spread'));
  const [localOutputLevel, setLocalOutputLevel] = useState(module.getParameter('outputLevel'));

  // Sync local state with the module's state. This is crucial for when patches are loaded.
  useEffect(() => {
    setLocalPosition(module.getParameter('position'));
    setLocalGrainSize(module.getParameter('grainSize'));
    setLocalDensity(module.getParameter('density'));
    setLocalPitch(module.getParameter('pitch'));
    setLocalSpread(module.getParameter('spread'));
    setLocalOutputLevel(module.getParameter('outputLevel'));
  }, [module]);

  const handleParameterChange = (param, value) => {
    // Update both local state for instant feedback and global state for audio
    switch(param) {
      case 'position':
        setLocalPosition(value);
        break;
      case 'grainSize':
        setLocalGrainSize(value);
        break;
      case 'density':
        setLocalDensity(value);
        break;
      case 'pitch':
        setLocalPitch(value);
        break;
      case 'spread':
        setLocalSpread(value);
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
          Playback Position
        </label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={localPosition}
          onChange={(e) => handleParameterChange('position', parseFloat(e.target.value))}
          style={{ width: '100%', height: '8px', backgroundColor: '#d1d5db', borderRadius: '8px', appearance: 'none', cursor: 'pointer' }}
        />
        <div style={{ fontSize: '0.75rem', textAlign: 'center', color: '#6b7280', marginTop: '4px' }}>{localPosition.toFixed(2)}</div>
      </div>

      <div>
        <label style={{ display: 'block', fontSize: '0.75rem', color: '#4b5563', marginBottom: '8px', fontWeight: '500' }}>
          Grain Size
        </label>
        <input
          type="range"
          min="0.01"
          max="1"
          step="0.01"
          value={localGrainSize}
          onChange={(e) => handleParameterChange('grainSize', parseFloat(e.target.value))}
          style={{ width: '100%', height: '8px', backgroundColor: '#d1d5db', borderRadius: '8px', appearance: 'none', cursor: 'pointer' }}
        />
        <div style={{ fontSize: '0.75rem', textAlign: 'center', color: '#6b7280', marginTop: '4px' }}>{localGrainSize.toFixed(2)}</div>
      </div>
      
      <div>
        <label style={{ display: 'block', fontSize: '0.75rem', color: '#4b5563', marginBottom: '8px', fontWeight: '500' }}>
          Density
        </label>
        <input
          type="range"
          min="0.01"
          max="1"
          step="0.01"
          value={localDensity}
          onChange={(e) => handleParameterChange('density', parseFloat(e.target.value))}
          style={{ width: '100%', height: '8px', backgroundColor: '#d1d5db', borderRadius: '8px', appearance: 'none', cursor: 'pointer' }}
        />
        <div style={{ fontSize: '0.75rem', textAlign: 'center', color: '#6b7280', marginTop: '4px' }}>{localDensity.toFixed(2)}</div>
      </div>

      <div>
        <label style={{ display: 'block', fontSize: '0.75rem', color: '#4b5563', marginBottom: '8px', fontWeight: '500' }}>
          Pitch
        </label>
        <input
          type="range"
          min="0.1"
          max="4"
          step="0.01"
          value={localPitch}
          onChange={(e) => handleParameterChange('pitch', parseFloat(e.target.value))}
          style={{ width: '100%', height: '8px', backgroundColor: '#d1d5db', borderRadius: '8px', appearance: 'none', cursor: 'pointer' }}
        />
        <div style={{ fontSize: '0.75rem', textAlign: 'center', color: '#6b7280', marginTop: '4px' }}>{localPitch.toFixed(2)}x</div>
      </div>
      
      <div>
        <label style={{ display: 'block', fontSize: '0.75rem', color: '#4b5563', marginBottom: '8px', fontWeight: '500' }}>
          Spread
        </label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={localSpread}
          onChange={(e) => handleParameterChange('spread', parseFloat(e.target.value))}
          style={{ width: '100%', height: '8px', backgroundColor: '#d1d5db', borderRadius: '8px', appearance: 'none', cursor: 'pointer' }}
        />
        <div style={{ fontSize: '0.75rem', textAlign: 'center', color: '#6b7280', marginTop: '4px' }}>{localSpread.toFixed(2)}</div>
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

export default GranularSynthesisControls;