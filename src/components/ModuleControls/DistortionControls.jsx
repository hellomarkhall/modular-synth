import React, { useState, useEffect } from 'react';

const DistortionControls = ({ module, onParameterChange }) => {
  const [amount, setAmount] = useState(module.getParameter('amount'));
  useEffect(() => { setAmount(module.getParameter('amount')); }, [module]);

  return (
    <div onPointerDown={(e)=>e.stopPropagation()}>
      <label style={{display:'block', fontSize:'0.75rem', color:'#4b5563', marginBottom:'8px', fontWeight:'500'}}>Amount</label>
      <input
        type="range" min="0" max="1000" step="1"
        value={amount}
        onChange={(e)=>{ const v = parseFloat(e.target.value); setAmount(v); onParameterChange(module.id,'amount',v); }}
        style={{width:'100%', height:'8px', backgroundColor:'#d1d5db', borderRadius:'8px', appearance:'none', cursor:'pointer'}}
      />
      <div style={{fontSize:'0.75rem', textAlign:'center', color:'#6b7280', marginTop:'4px'}}>{Math.round(amount)}</div>
    </div>
  );
};

export default DistortionControls;
