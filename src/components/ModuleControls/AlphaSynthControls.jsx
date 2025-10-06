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

  const handle = (param, value) => {
    if (param === 'alpha') setLocalAlpha(value);
    else if (param === 'sweepSpeed') setLocalSweepSpeed(value);
    else if (param === 'gain') setLocalGain(value);
    else if (param === 'outputLevel') setLocalOutputLevel(value);
    onParameterChange(module.id, param, value);
  };

  const labelStyle = { display: 'block', fontSize: '0.75rem', color: '#4b5563', marginBottom: '8px', fontWeight: '500' };
  const sliderStyle = { width: '100%', height: '8px', backgroundColor: '#d1d5db', borderRadius: '8px', appearance: 'none', cursor: 'pointer' };
  const valueStyle = { fontSize: '0.75rem', textAlign: 'center', color: '#6b7280', marginTop: '4px' };

  const beta = (localSweepSpeed - 5) / 5;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '8px' }} onPointerDown={(e) => e.stopPropagation()}>
      <div style={{ marginBottom: '16px', border: `1px solid #4b5563`, borderRadius: '4px', overflow: 'hidden' }}>
        {module && module.analyser && (
          <OscilloscopeVisualizer analyserNode={module.analyser} canvasWidth={250} canvasHeight={100} />
        )}
      </div>

      <div>
        <label style={labelStyle}>Alpha (Stability)</label>
        <input
          type="range" min="0.1" max="2" step="0.01"
          value={localAlpha}
          onChange={(e) => handle('alpha', parseFloat(e.target.value))}
          style={sliderStyle}
        />
        <div style={valueStyle}>{localAlpha.toFixed(2)}</div>
      </div>

      <div>
        <label style={labelStyle}>Skewness (β)</label>
        <input
          type="range" min="0" max="10" step="0.1"
          value={localSweepSpeed}
          onChange={(e) => handle('sweepSpeed', parseFloat(e.target.value))}
          style={sliderStyle}
        />
        <div style={valueStyle}>{beta.toFixed(2)}</div>
      </div>

      <div>
        <label style={labelStyle}>Gain</label>
        <input
          type="range" min="0" max="1" step="0.01"
          value={localGain}
          onChange={(e) => handle('gain', parseFloat(e.target.value))}
          style={sliderStyle}
        />
        <div style={valueStyle}>{localGain.toFixed(2)}</div>
      </div>

      <div style={{ marginTop: '16px', borderTop: `1px solid #4b5563`, paddingTop: '16px' }}>
        <label style={labelStyle}>Output Level</label>
        <input
          type="range" min="0" max="1" step="0.01"
          value={localOutputLevel}
          onChange={(e) => handle('outputLevel', parseFloat(e.target.value))}
          style={sliderStyle}
        />
        <div style={valueStyle}>{localOutputLevel.toFixed(2)}</div>
      </div>
    </div>
  );
};

export default AlphaSynthControls;
