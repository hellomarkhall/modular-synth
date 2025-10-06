import React, { useState, useEffect } from 'react';

const FlangerControls = ({ module, onParameterChange }) => {
  const [rate, setRate] = useState(module.getParameter('rate'));
  const [depth, setDepth] = useState(module.getParameter('depth'));
  const [feedback, setFeedback] = useState(module.getParameter('feedback'));
  const [mix, setMix] = useState(module.getParameter('mix'));
  const [lfoWaveform, setLfoWaveform] = useState(module.getParameter('lfoWaveform'));

  useEffect(() => {
    setRate(module.getParameter('rate'));
    setDepth(module.getParameter('depth'));
    setFeedback(module.getParameter('feedback'));
    setMix(module.getParameter('mix'));
    setLfoWaveform(module.getParameter('lfoWaveform'));
  }, [module]);

  return (
    <div style={{display:'flex', flexDirection:'column', gap:'16px'}} onPointerDown={(e)=>e.stopPropagation()}>
      <div>
        <label style={{display:'block', fontSize:'0.75rem', color:'#4b5563', marginBottom:'8px', fontWeight:'500'}}>Rate</label>
        <input type="range" min="0.1" max="10" step="0.01" value={rate}
          onChange={(e)=>{ const v=parseFloat(e.target.value); setRate(v); onParameterChange(module.id,'rate',v); }}
          style={{width:'100%', height:'8px', backgroundColor:'#d1d5db', borderRadius:'8px', appearance:'none', cursor:'pointer'}} />
        <div style={{fontSize:'0.75rem', textAlign:'center', color:'#6b7280', marginTop:'4px'}}>{rate.toFixed(2)} Hz</div>
      </div>
      <div>
        <label style={{display:'block', fontSize:'0.75rem', color:'#4b5563', marginBottom:'8px', fontWeight:'500'}}>Depth</label>
        <input type="range" min="0" max="0.01" step="0.0001" value={depth}
          onChange={(e)=>{ const v=parseFloat(e.target.value); setDepth(v); onParameterChange(module.id,'depth',v); }}
          style={{width:'100%', height:'8px', backgroundColor:'#d1d5db', borderRadius:'8px', appearance:'none', cursor:'pointer'}} />
        <div style={{fontSize:'0.75rem', textAlign:'center', color:'#6b7280', marginTop:'4px'}}>{depth.toFixed(4)} s</div>
      </div>
      <div>
        <label style={{display:'block', fontSize:'0.75rem', color:'#4b5563', marginBottom:'8px', fontWeight:'500'}}>Feedback</label>
        <input type="range" min="0" max="0.99" step="0.01" value={feedback}
          onChange={(e)=>{ const v=parseFloat(e.target.value); setFeedback(v); onParameterChange(module.id,'feedback',v); }}
          style={{width:'100%', height:'8px', backgroundColor:'#d1d5db', borderRadius:'8px', appearance:'none', cursor:'pointer'}} />
        <div style={{fontSize:'0.75rem', textAlign:'center', color:'#6b7280', marginTop:'4px'}}>{feedback.toFixed(2)}</div>
      </div>
      <div>
        <label style={{display:'block', fontSize:'0.75rem', color:'#4b5563', marginBottom:'8px', fontWeight:'500'}}>Mix (Dry/Wet)</label>
        <input type="range" min="0" max="1" step="0.01" value={mix}
          onChange={(e)=>{ const v=parseFloat(e.target.value); setMix(v); onParameterChange(module.id,'mix',v); }}
          style={{width:'100%', height:'8px', backgroundColor:'#d1d5db', borderRadius:'8px', appearance:'none', cursor:'pointer'}} />
        <div style={{fontSize:'0.75rem', textAlign:'center', color:'#6b7280', marginTop:'4px'}}>{mix.toFixed(2)}</div>
      </div>
      <div>
        <label style={{display:'block', fontSize:'0.75rem', color:'#4b5563', marginBottom:'8px', fontWeight:'500'}}>LFO Waveform</label>
        <select value={lfoWaveform} onChange={(e)=>{ setLfoWaveform(e.target.value); onParameterChange(module.id,'lfoWaveform',e.target.value); }}
          style={{width:'100%', backgroundColor:'#fff', border:'1px solid #d1d5db', fontSize:'0.75rem', borderRadius:'6px', padding:'8px 4px'}}>
          <option value="sine">Sine</option>
          <option value="sawtooth">Sawtooth</option>
          <option value="square">Square</option>
          <option value="triangle">Triangle</option>
        </select>
      </div>
    </div>
  );
};

export default FlangerControls;
