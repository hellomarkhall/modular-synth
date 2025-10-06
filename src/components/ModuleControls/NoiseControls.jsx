import React, { useState, useEffect } from 'react';

const NoiseControls = ({ module, onParameterChange }) => {
  const [gain, setGain] = useState(module.getParameter('gain'));

  useEffect(() => {
    setGain(module.getParameter('gain'));
  }, [module]);

  const handleGainChange = (e) => {
    const v = parseFloat(e.target.value);
    setGain(v);
    onParameterChange(module.id, 'gain', v);
  };

  return (
    <div>
      <label style={{display: 'block', fontSize: '0.75rem', color: '#4b5563', marginBottom: '8px', fontWeight: '500'}}>Gain</label>
      <input
        type="range"
        min="0"
        max="1"
        step="0.01"
        value={gain}
        onChange={handleGainChange}
        style={{width: '100%', height: '8px', backgroundColor: '#d1d5db', borderRadius: '8px', appearance: 'none', cursor: 'pointer'}}
      />
      <div style={{fontSize: '0.75rem', textAlign: 'center', color: '#6b7280', marginTop: '4px'}}>{gain.toFixed(2)}</div>
    </div>
  );
};

export default NoiseControls;
