import React, { useState, useEffect, useCallback } from 'react';
import OscilloscopeVisualizer from './OscilloscopeVisualizer.jsx';

const WavefolderControls = ({ module, onParameterChange }) => {
  const textColor = '#e5e7eb';
  const labelColor = '#9ca3af';
  const inputBorder = '#4b5563';
  const sliderTrackBg = '#4b5563';
  const sliderFill = '#60a5fa';

  // Local state for all parameters
  const [localDrive, setLocalDrive] = useState(module.getParameter('drive') || 1.0);
  const [localFoldAmount, setLocalFoldAmount] = useState(module.getParameter('foldAmount') || 0.5);
  const [localOffset, setLocalOffset] = useState(module.getParameter('offset') || 0);
  const [localFoldType, setLocalFoldType] = useState(module.getParameter('foldType') || 'triangle');
  const [localOutputLevel, setLocalOutputLevel] = useState(module.getParameter('outputLevel') || 0.5);

  // Sync local state with module when it changes
  useEffect(() => {
    setLocalDrive(module.getParameter('drive') || 1.0);
    setLocalFoldAmount(module.getParameter('foldAmount') || 0.5);
    setLocalOffset(module.getParameter('offset') || 0);
    setLocalFoldType(module.getParameter('foldType') || 'triangle');
    setLocalOutputLevel(module.getParameter('outputLevel') || 0.5);
  }, [module]);

  const handleParameterChange = useCallback((param, value, setter) => {
    setter(value);
    onParameterChange(module.id, param, value);
  }, [module.id, onParameterChange]);

  return (
    <div style={{display:'flex', flexDirection:'column', gap:'16px', padding:'8px'}} onPointerDown={(e)=>e.stopPropagation()}>
      <div style={{ marginBottom:'16px', border:`1px solid ${inputBorder}`, borderRadius:'4px', overflow:'hidden' }}>
        {module && module.analyser && <OscilloscopeVisualizer analyserNode={module.analyser} canvasWidth={250} canvasHeight={100} />}
      </div>

      <div>
        <label style={{display:'block', fontSize:'0.75rem', color:labelColor, marginBottom:'8px', fontWeight:'500'}}>Drive</label>
        <input
          type="range" min="0" max="5" step="0.01"
          value={localDrive}
          onChange={(e) => handleParameterChange('drive', parseFloat(e.target.value), setLocalDrive)}
          style={{
            width:'100%', height:'8px', borderRadius:'8px', appearance:'none', cursor:'pointer',
            backgroundColor: sliderTrackBg,
            background: `linear-gradient(to right, ${sliderFill} 0%, ${sliderFill} ${(localDrive/5)*100}%, ${sliderTrackBg} ${(localDrive/5)*100}%, ${sliderTrackBg} 100%)`
          }}
        />
        <div style={{fontSize:'0.75rem', textAlign:'center', color:textColor, marginTop:'4px'}}>{localDrive.toFixed(2)}</div>
      </div>

      <div>
        <label style={{display:'block', fontSize:'0.75rem', color:labelColor, marginBottom:'8px', fontWeight:'500'}}>Fold Amount</label>
        <input
          type="range" min="0" max="10" step="0.01"
          value={localFoldAmount}
          onChange={(e) => handleParameterChange('foldAmount', parseFloat(e.target.value), setLocalFoldAmount)}
          style={{
            width:'100%', height:'8px', borderRadius:'8px', appearance:'none', cursor:'pointer',
            backgroundColor: sliderTrackBg,
            background: `linear-gradient(to right, ${sliderFill} 0%, ${sliderFill} ${(localFoldAmount/10)*100}%, ${sliderTrackBg} ${(localFoldAmount/10)*100}%, ${sliderTrackBg} 100%)`
          }}
        />
        <div style={{fontSize:'0.75rem', textAlign:'center', color:textColor, marginTop:'4px'}}>{localFoldAmount.toFixed(2)}</div>
      </div>

      <div>
        <label style={{display:'block', fontSize:'0.75rem', color:labelColor, marginBottom:'8px', fontWeight:'500'}}>Offset Fold</label>
        <input
          type="range" min="-1" max="1" step="0.01"
          value={localOffset}
          onChange={(e) => handleParameterChange('offset', parseFloat(e.target.value), setLocalOffset)}
          style={{
            width:'100%', height:'8px', borderRadius:'8px', appearance:'none', cursor:'pointer',
            backgroundColor: sliderTrackBg,
            background: `linear-gradient(to right, ${sliderFill} 0%, ${sliderFill} ${((localOffset+1)/2)*100}%, ${sliderTrackBg} ${((localOffset+1)/2)*100}%, ${sliderTrackBg} 100%)`
          }}
        />
        <div style={{fontSize:'0.75rem', textAlign:'center', color:textColor, marginTop:'4px'}}>{localOffset.toFixed(2)}</div>
      </div>

      <div>
        <label style={{display:'block', fontSize:'0.75rem', color:labelColor, marginBottom:'8px', fontWeight:'500'}}>Fold Type</label>
        <select
          value={localFoldType}
          onChange={(e) => handleParameterChange('foldType', e.target.value, setLocalFoldType)}
          style={{width:'100%', backgroundColor:'#fff', border:'1px solid #d1d5db', fontSize:'0.75rem', borderRadius:'6px', padding:'8px 4px'}}
        >
          <option value="triangle">Triangle Fold</option>
          <option value="sine">Sine Fold</option>
          <option value="hard_clip">Hard Clip</option>
          <option value="tanh">Tanh (Soft Clip)</option>
        </select>
      </div>

      <div style={{marginTop:'16px', borderTop:'1px solid #4b5563', paddingTop:'16px'}}>
        <label style={{display:'block', fontSize:'0.75rem', color:labelColor, marginBottom:'8px', fontWeight:'500'}}>Output Level</label>
        <input
          type="range" min="0" max="1" step="0.01"
          value={localOutputLevel}
          onChange={(e) => handleParameterChange('outputLevel', parseFloat(e.target.value), setLocalOutputLevel)}
          style={{
            width:'100%', height:'8px', borderRadius:'8px', appearance:'none', cursor:'pointer',
            backgroundColor: sliderTrackBg,
            background: `linear-gradient(to right, ${sliderFill} 0%, ${sliderFill} ${(localOutputLevel/1)*100}%, ${sliderTrackBg} ${(localOutputLevel/1)*100}%, ${sliderTrackBg} 100%)`
          }}
        />
        <div style={{fontSize:'0.75rem', textAlign:'center', color:textColor, marginTop:'4px'}}>{localOutputLevel.toFixed(2)}</div>
      </div>
    </div>
  );
};

export default WavefolderControls;
