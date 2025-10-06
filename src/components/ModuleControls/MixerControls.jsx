import React, { useState, useEffect } from 'react';

const MixerControls = ({ module, onParameterChange }) => {
  const [gains, setGains] = useState([
    module.getParameter('gain1'),
    module.getParameter('gain2'),
    module.getParameter('gain3'),
    module.getParameter('gain4'),
  ]);
  const [masterGain, setMasterGain] = useState(module.getParameter('masterGain'));

  useEffect(() => {
    setGains([
      module.getParameter('gain1'),
      module.getParameter('gain2'),
      module.getParameter('gain3'),
      module.getParameter('gain4'),
    ]);
    setMasterGain(module.getParameter('masterGain'));
  }, [module]);

  const updateGain = (i, v) => {
    const next = gains.slice();
    next[i] = v;
    setGains(next);
    onParameterChange(module.id, `gain${i + 1}`, v);
  };

  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: '16px', padding: '8px'}} onPointerDown={(e) => e.stopPropagation()}>
      {[0,1,2,3].map(i => (
        <div key={i}>
          <label style={{display: 'block', fontSize: '0.75rem', color: '#4b5563', marginBottom: '8px', fontWeight: '500'}}>
            Channel {i + 1} Gain
          </label>
          <input
            type="range" min="0" max="2" step="0.01"
            value={gains[i]}
            onChange={(e) => updateGain(i, parseFloat(e.target.value))}
            style={{width: '100%', height: '8px', backgroundColor: '#d1d5db', borderRadius: '8px', appearance: 'none', cursor: 'pointer'}}
          />
          <div style={{fontSize: '0.75rem', textAlign: 'center', color: '#6b7280', marginTop: '4px'}}>
            {gains[i].toFixed(2)}
          </div>
        </div>
      ))}

      <div style={{marginTop: '16px', borderTop: '1px solid #e5e7eb', paddingTop: '16px'}}>
        <label style={{display: 'block', fontSize: '0.75rem', color: '#4b5563', marginBottom: '8px', fontWeight: '500'}}>
          Master Gain
        </label>
        <input
          type="range" min="0" max="2" step="0.01"
          value={masterGain}
          onChange={(e) => { const v = parseFloat(e.target.value); setMasterGain(v); onParameterChange(module.id, 'masterGain', v); }}
          style={{width: '100%', height: '8px', backgroundColor: '#d1d5db', borderRadius: '8px', appearance: 'none', cursor: 'pointer'}}
        />
        <div style={{fontSize: '0.75rem', textAlign: 'center', color: '#6b7280', marginTop: '4px'}}>
          {masterGain.toFixed(2)}
        </div>
      </div>
    </div>
  );
};

export default MixerControls;
