import React, { useState, useEffect } from 'react';

const DelayControls = ({ module, onParameterChange }) => {
  const [localDelayTime, setLocalDelayTime] = useState(module.getParameter('delayTime'));
  const [localFeedback, setLocalFeedback] = useState(module.getParameter('feedback'));
  const [localMix, setLocalMix] = useState(module.getParameter('mix'));

  useEffect(() => {
    setLocalDelayTime(module.getParameter('delayTime'));
    setLocalFeedback(module.getParameter('feedback'));
    setLocalMix(module.getParameter('mix'));
  }, [module]);

  const handle = (param, setter) => (e) => {
    const v = parseFloat(e.target.value);
    setter(v);
    onParameterChange(module.id, param, v);
  };

  return (
    <div style={{display:'flex', flexDirection:'column', gap:'16px'}} onPointerDown={(e)=>e.stopPropagation()}>
      <div>
        <label style={{display:'block', fontSize:'0.75rem', color:'#4b5563', marginBottom:'8px', fontWeight:'500'}}>Delay Time</label>
        <input type="range" min="0.01" max="2" step="0.01" value={localDelayTime} onChange={handle('delayTime', setLocalDelayTime)} style={{width:'100%', height:'8px', backgroundColor:'#d1d5db', borderRadius:'8px', appearance:'none', cursor:'pointer'}} />
        <div style={{fontSize:'0.75rem', textAlign:'center', color:'#6b7280', marginTop:'4px'}}>{localDelayTime.toFixed(2)}s</div>
      </div>
      <div>
        <label style={{display:'block', fontSize:'0.75rem', color:'#4b5563', marginBottom:'8px', fontWeight:'500'}}>Feedback</label>
        <input type="range" min="0" max="0.99" step="0.01" value={localFeedback} onChange={handle('feedback', setLocalFeedback)} style={{width:'100%', height:'8px', backgroundColor:'#d1d5db', borderRadius:'8px', appearance:'none', cursor:'pointer'}} />
        <div style={{fontSize:'0.75rem', textAlign:'center', color:'#6b7280', marginTop:'4px'}}>{localFeedback.toFixed(2)}</div>
      </div>
      <div>
        <label style={{display:'block', fontSize:'0.75rem', color:'#4b5563', marginBottom:'8px', fontWeight:'500'}}>Mix (Dry/Wet)</label>
        <input type="range" min="0" max="1" step="0.01" value={localMix} onChange={handle('mix', setLocalMix)} style={{width:'100%', height:'8px', backgroundColor:'#d1d5db', borderRadius:'8px', appearance:'none', cursor:'pointer'}} />
        <div style={{fontSize:'0.75rem', textAlign:'center', color:'#6b7280', marginTop:'4px'}}>{localMix.toFixed(2)}</div>
      </div>
    </div>
  );
};

export default DelayControls;
