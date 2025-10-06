import React, { useState, useEffect } from 'react';
import OscilloscopeVisualizer from './OscilloscopeVisualizer.jsx';

const WavefolderControls = ({ module, onParameterChange }) => {
  const [foldType, setFoldType] = useState(module.getParameter('foldType'));
  const [drive, setDrive] = useState(module.getParameter('drive'));
  const [foldAmount, setFoldAmount] = useState(module.getParameter('foldAmount'));
  const [iterations, setIterations] = useState(module.getParameter('iterations'));
  const [curve, setCurve] = useState(module.getParameter('curve'));
  const [asymmetry, setAsymmetry] = useState(module.getParameter('asymmetry'));
  const [outputLevel, setOutputLevel] = useState(module.getParameter('outputLevel'));

  useEffect(() => {
    setFoldType(module.getParameter('foldType'));
    setDrive(module.getParameter('drive'));
    setFoldAmount(module.getParameter('foldAmount'));
    setIterations(module.getParameter('iterations'));
    setCurve(module.getParameter('curve'));
    setAsymmetry(module.getParameter('asymmetry'));
    setOutputLevel(module.getParameter('outputLevel'));
  }, [module]);

  return (
    <div style={{display:'flex', flexDirection:'column', gap:'16px', padding:'8px'}} onPointerDown={(e)=>e.stopPropagation()}>
      <div style={{ marginBottom:'16px', border:'1px solid #4b5563', borderRadius:'4px', overflow:'hidden' }}>
        {module && module.analyser && <OscilloscopeVisualizer analyserNode={module.analyser} canvasWidth={250} canvasHeight={100} />}
      </div>

      <div>
        <label style={{display:'block', fontSize:'0.75rem', color:'#9ca3af', marginBottom:'8px', fontWeight:'500'}}>Fold Type</label>
        <select
          value={foldType}
          onChange={(e)=>{ const v = isNaN(parseInt(e.target.value,10)) ? e.target.value : parseInt(e.target.value,10); setFoldType(v); onParameterChange(module.id,'foldType',v); }}
          style={{width:'100%', padding:'8px', backgroundColor:'#374151', color:'#e5e7eb', border:'1px solid #4b5563', borderRadius:'4px', fontSize:'0.75rem'}}
        >
          <option value={0}>Simple</option>
          <option value={1}>Soft</option>
          <option value={2}>Hard</option>
          <option value={3}>Sinusoidal</option>
          <option value={4}>Asymmetric</option>
          <option value={5}>Multi-Stage</option>
        </select>
      </div>

      <div>
        <label style={{display:'block', fontSize:'0.75rem', color:'#9ca3af', marginBottom:'8px', fontWeight:'500'}}>Drive</label>
        <input type="range" min="0" max="10" step="0.01" value={drive}
          onChange={(e)=>{ const v=parseFloat(e.target.value); setDrive(v); onParameterChange(module.id,'drive',v); }}
          style={{width:'100%', height:'8px', backgroundColor:'#4b5563', borderRadius:'8px', appearance:'none', cursor:'pointer'}} />
        <div style={{fontSize:'0.75rem', textAlign:'center', color:'#e5e7eb', marginTop:'4px'}}>{drive.toFixed(2)}</div>
      </div>

      <div>
        <label style={{display:'block', fontSize:'0.75rem', color:'#9ca3af', marginBottom:'8px', fontWeight:'500'}}>Fold Amount</label>
        <input type="range" min="0" max="10" step="0.01" value={foldAmount}
          onChange={(e)=>{ const v=parseFloat(e.target.value); setFoldAmount(v); onParameterChange(module.id,'foldAmount',v); }}
          style={{width:'100%', height:'8px', backgroundColor:'#4b5563', borderRadius:'8px', appearance:'none', cursor:'pointer'}} />
        <div style={{fontSize:'0.75rem', textAlign:'center', color:'#e5e7eb', marginTop:'4px'}}>{foldAmount.toFixed(2)}</div>
      </div>

      <div>
        <label style={{display:'block', fontSize:'0.75rem', color:'#9ca3af', marginBottom:'8px', fontWeight:'500'}}>Iterations</label>
        <input type="range" min="1" max="8" step="1" value={iterations}
          onChange={(e)=>{ const v=parseInt(e.target.value,10); setIterations(v); onParameterChange(module.id,'iterations',v); }}
          style={{width:'100%', height:'8px', backgroundColor:'#4b5563', borderRadius:'8px', appearance:'none', cursor:'pointer'}} />
        <div style={{fontSize:'0.75rem', textAlign:'center', color:'#e5e7eb', marginTop:'4px'}}>{iterations}</div>
      </div>

      <div>
        <label style={{display:'block', fontSize:'0.75rem', color:'#9ca3af', marginBottom:'8px', fontWeight:'500'}}>Curve</label>
        <input type="range" min="0.1" max="5" step="0.01" value={curve}
          onChange={(e)=>{ const v=parseFloat(e.target.value); setCurve(v); onParameterChange(module.id,'curve',v); }}
          style={{width:'100%', height:'8px', backgroundColor:'#4b5563', borderRadius:'8px', appearance:'none', cursor:'pointer'}} />
        <div style={{fontSize:'0.75rem', textAlign:'center', color:'#e5e7eb', marginTop:'4px'}}>{curve.toFixed(2)}</div>
      </div>

      <div>
        <label style={{display:'block', fontSize:'0.75rem', color:'#9ca3af', marginBottom:'8px', fontWeight:'500'}}>Asymmetry</label>
        <input type="range" min="-1" max="1" step="0.01" value={asymmetry}
          onChange={(e)=>{ const v=parseFloat(e.target.value); setAsymmetry(v); onParameterChange(module.id,'asymmetry',v); }}
          style={{width:'100%', height:'8px', backgroundColor:'#4b5563', borderRadius:'8px', appearance:'none', cursor:'pointer'}} />
        <div style={{fontSize:'0.75rem', textAlign:'center', color:'#e5e7eb', marginTop:'4px'}}>{asymmetry.toFixed(2)}</div>
      </div>

      <div style={{marginTop:'16px', borderTop:'1px solid #4b5563', paddingTop:'16px'}}>
        <label style={{display:'block', fontSize:'0.75rem', color:'#9ca3af', marginBottom:'8px', fontWeight:'500'}}>Output Level</label>
        <input type="range" min="0" max="1" step="0.01" value={outputLevel}
          onChange={(e)=>{ const v=parseFloat(e.target.value); setOutputLevel(v); onParameterChange(module.id,'outputLevel',v); }}
          style={{width:'100%', height:'8px', backgroundColor:'#4b5563', borderRadius:'8px', appearance:'none', cursor:'pointer'}} />
        <div style={{fontSize:'0.75rem', textAlign:'center', color:'#e5e7eb', marginTop:'4px'}}>{outputLevel.toFixed(2)}</div>
      </div>
    </div>
  );
};

export default WavefolderControls;
