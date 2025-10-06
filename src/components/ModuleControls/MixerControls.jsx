import React, { useState, useEffect } from 'react';

const MixerControls = ({ module, onParameterChange }) => {
  const [g, setG] = useState({
    gain1: module.getParameter('gain1'),
    gain2: module.getParameter('gain2'),
    gain3: module.getParameter('gain3'),
    gain4: module.getParameter('gain4'),
    masterGain: module.getParameter('masterGain'),
  });

  useEffect(() => {
    setG({
      gain1: module.getParameter('gain1'),
      gain2: module.getParameter('gain2'),
      gain3: module.getParameter('gain3'),
      gain4: module.getParameter('gain4'),
      masterGain: module.getParameter('masterGain'),
    });
  }, [module]);

  const handle = (key) => (e) => {
    const v = parseFloat(e.target.value);
    setG((s) => ({ ...s, [key]: v }));
    onParameterChange(module.id, key, v);
  };

  return (
    <div style={{display:'flex', flexDirection:'column', gap:'16px', padding:'8px'}} onPointerDown={(e)=>e.stopPropagation()}>
      {[1,2,3,4].map((n)=>(
        <div key={n}>
          <label style={{display:'block', fontSize:'0.75rem', color:'#4b5563', marginBottom:'8px', fontWeight:'500'}}>Channel {n} Gain</label>
          <input type="range" min="0" max="2" step="0.01" value={g[`gain${n}`]} onChange={handle(`gain${n}`)} style={{width:'100%', height:'8px', backgroundColor:'#d1d5db', borderRadius:'8px', appearance:'none', cursor:'pointer'}} />
          <div style={{fontSize:'0.75rem', textAlign:'center', color:'#6b7280', marginTop:'4px'}}>{g[`gain${n}`].toFixed(2)}</div>
        </div>
      ))}
      <div style={{marginTop:'16px', borderTop:'1px solid #e5e7eb', paddingTop:'16px'}}>
        <label style={{display:'block', fontSize:'0.75rem', color:'#4b5563', marginBottom:'8px', fontWeight:'500'}}>Master Gain</label>
        <input type="range" min="0" max="2" step="0.01" value={g.masterGain} onChange={handle('masterGain')} style={{width:'100%', height:'8px', backgroundColor:'#d1d5db', borderRadius:'8px', appearance:'none', cursor:'pointer'}} />
        <div style={{fontSize:'0.75rem', textAlign:'center', color:'#6b7280', marginTop:'4px'}}>{g.masterGain.toFixed(2)}</div>
      </div>
    </div>
  );
};

export default MixerControls;
