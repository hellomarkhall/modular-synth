import React, { useState, useEffect } from 'react';

const ADSRControls = ({ module, onParameterChange }) => {
  const [env, setEnv] = useState({
    attack: module.parameters.attack.value,
    decay: module.parameters.decay.value,
    sustain: module.parameters.sustain.value,
    release: module.parameters.release.value,
  });

  useEffect(() => {
    setEnv({
      attack: module.parameters.attack.value,
      decay: module.parameters.decay.value,
      sustain: module.parameters.sustain.value,
      release: module.parameters.release.value,
    });
  }, [module]);

  const handle = (param) => (e) => {
    const v = parseFloat(e.target.value);
    setEnv((s) => ({ ...s, [param]: v }));
    onParameterChange(module.id, param, v);
  };

  return (
    <div style={{display:'flex', flexDirection:'column', gap:'16px'}} onPointerDown={(e)=>e.stopPropagation()}>
      {(['attack','decay','sustain','release']).map((p) => (
        <div key={p}>
          <label style={{display:'block', fontSize:'0.75rem', color:'#4b5563', marginBottom:'8px', fontWeight:'500'}}>{p.charAt(0).toUpperCase()+p.slice(1)}</label>
          <input
            type="range"
            min={p === 'sustain' ? '0' : '0.01'}
            max={p === 'sustain' ? '1' : '2'}
            step="0.01"
            value={env[p]}
            onChange={handle(p)}
            style={{width:'100%', height:'8px', backgroundColor:'#d1d5db', borderRadius:'8px', appearance:'none', cursor:'pointer'}}
          />
          <div style={{fontSize:'0.75rem', textAlign:'center', color:'#6b7280', marginTop:'4px'}}>{env[p].toFixed(2)}</div>
        </div>
      ))}
      <div style={{display:'flex', gap:'12px', marginTop:'24px'}}>
        <button
          onMouseDown={() => module.trigger()}
          onMouseUp={() => module.release()}
          onMouseLeave={() => module.release()}
          style={{flex:'1', backgroundColor:'#000', color:'#fff', padding:'8px 12px', borderRadius:'6px', fontSize:'0.75rem', cursor:'pointer'}}
        >Trigger</button>
        <button
          onClick={() => module.release()}
          style={{flex:'1', border:'1px solid #d1d5db', padding:'8px 12px', borderRadius:'6px', fontSize:'0.75rem', cursor:'pointer', backgroundColor:'#fff'}}
        >Release</button>
      </div>
    </div>
  );
};

export default ADSRControls;
