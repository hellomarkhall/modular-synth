import React from 'react';
import OscilloscopeVisualizer from './OscilloscopeVisualizer.jsx';

const WavefolderControls = ({ module, onParameterChange }) => {
  const textColor = '#e5e7eb';
  const labelColor = '#9ca3af';
  const inputBorder = '#4b5563';
  const sliderTrackBg = '#4b5563';
  const sliderFill = '#60a5fa';

  const getParamValue = (paramName, defaultValue = 0) => {
    if (module && typeof module.getParameter === 'function') {
      const value = module.getParameter(paramName);
      return typeof value === 'number' ? value : defaultValue;
    }
    return defaultValue;
  };

  const getStringParam = (paramName, defaultValue) => {
    if (module && typeof module.getParameter === 'function') {
      const value = module.getParameter(paramName);
      return typeof value === 'string' ? value : defaultValue;
    }
    return defaultValue;
  };

  return (
    <div style={{display:'flex', flexDirection:'column', gap:'16px', padding:'8px'}} onPointerDown={(e)=>e.stopPropagation()}>
      <div style={{ marginBottom:'16px', border:`1px solid ${inputBorder}`, borderRadius:'4px', overflow:'hidden' }}>
        {module && module.analyser && <OscilloscopeVisualizer analyserNode={module.analyser} canvasWidth={250} canvasHeight={100} />}
      </div>

      <div>
        <label style={{display:'block', fontSize:'0.75rem', color:labelColor, marginBottom:'8px', fontWeight:'500'}}>Drive</label>
        <input
          type="range" min="0" max="5" step="0.01"
          value={getParamValue('drive', 0)}
          onChange={(e)=>onParameterChange(module.id,'drive',parseFloat(e.target.value))}
          style={{
            width:'100%', height:'8px', borderRadius:'8px', appearance:'none', cursor:'pointer',
            backgroundColor: sliderTrackBg,
            background: `linear-gradient(to right, ${sliderFill} 0%, ${sliderFill} ${(getParamValue('drive',0)/5)*100}%, ${sliderTrackBg} ${(getParamValue('drive',0)/5)*100}%, ${sliderTrackBg} 100%)`
          }}
        />
        <div style={{fontSize:'0.75rem', textAlign:'center', color:textColor, marginTop:'4px'}}>{getParamValue('drive',0).toFixed(2)}</div>
      </div>

      <div>
        <label style={{display:'block', fontSize:'0.75rem', color:labelColor, marginBottom:'8px', fontWeight:'500'}}>Fold Amount</label>
        <input
          type="range" min="0" max="10" step="0.01"
          value={getParamValue('foldAmount', 0)}
          onChange={(e)=>onParameterChange(module.id,'foldAmount',parseFloat(e.target.value))}
          style={{
            width:'100%', height:'8px', borderRadius:'8px', appearance:'none', cursor:'pointer',
            backgroundColor: sliderTrackBg,
            background: `linear-gradient(to right, ${sliderFill} 0%, ${sliderFill} ${(getParamValue('foldAmount',0)/10)*100}%, ${sliderTrackBg} ${(getParamValue('foldAmount',0)/10)*100}%, ${sliderTrackBg} 100%)`
          }}
        />
        <div style={{fontSize:'0.75rem', textAlign:'center', color:textColor, marginTop:'4px'}}>{getParamValue('foldAmount',0).toFixed(2)}</div>
      </div>

      <div>
        <label style={{display:'block', fontSize:'0.75rem', color:labelColor, marginBottom:'8px', fontWeight:'500'}}>Offset Fold</label>
        <input
          type="range" min="-1" max="1" step="0.01"
          value={getParamValue('offset', 0)}
          onChange={(e)=>onParameterChange(module.id,'offset',parseFloat(e.target.value))}
          style={{
            width:'100%', height:'8px', borderRadius:'8px', appearance:'none', cursor:'pointer',
            backgroundColor: sliderTrackBg,
            background: `linear-gradient(to right, ${sliderFill} 0%, ${sliderFill} ${((getParamValue('offset',0)+1)/2)*100}%, ${sliderTrackBg} ${((getParamValue('offset',0)+1)/2)*100}%, ${sliderTrackBg} 100%)`
          }}
        />
        <div style={{fontSize:'0.75rem', textAlign:'center', color:textColor, marginTop:'4px'}}>{getParamValue('offset',0).toFixed(2)}</div>
      </div>

      <div>
        <label style={{display:'block', fontSize:'0.75rem', color:labelColor, marginBottom:'8px', fontWeight:'500'}}>Fold Type</label>
        <select
          value={getStringParam('foldType','triangle')}
          onChange={(e)=>onParameterChange(module.id,'foldType',e.target.value)}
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
          value={getParamValue('outputLevel', 0)}
          onChange={(e)=>onParameterChange(module.id,'outputLevel',parseFloat(e.target.value))}
          style={{
            width:'100%', height:'8px', borderRadius:'8px', appearance:'none', cursor:'pointer',
            backgroundColor: sliderTrackBg,
            background: `linear-gradient(to right, ${sliderFill} 0%, ${sliderFill} ${(getParamValue('outputLevel',0)/1)*100}%, ${sliderTrackBg} ${(getParamValue('outputLevel',0)/1)*100}%, ${sliderTrackBg} 100%)`
          }}
        />
        <div style={{fontSize:'0.75rem', textAlign:'center', color:textColor, marginTop:'4px'}}>{getParamValue('outputLevel',0).toFixed(2)}</div>
      </div>
    </div>
  );
};

export default WavefolderControls;
