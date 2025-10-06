import React, { useState, useEffect } from 'react';

const LadderFilterControls = ({ module, onParameterChange }) => {
  const [frequency, setFrequency] = useState(module.getParameter('frequency'));
  const [resonance, setResonance] = useState(module.getParameter('resonance'));
  const [drive, setDrive] = useState(module.getParameter('drive'));

  useEffect(() => {
    setFrequency(module.getParameter('frequency'));
    setResonance(module.getParameter('resonance'));
    setDrive(module.getParameter('drive'));
  }, [module]);

  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: '16px'}} onPointerDown={(e) => e.stopPropagation()}>
      <div>
        <label style={{display: 'block', fontSize: '0.75rem', color: '#4b5563', marginBottom: '8px', fontWeight: '500'}}>Cutoff</label>
        <input
          type="range" min="20" max="20000"
          value={frequency}
          onChange={(e) => { const v = parseFloat(e.target.value); setFrequency(v); onParameterChange(module.id, 'frequency', v); }}
          style={{width: '100%', height: '8px', backgroundColor: '#d1d5db', borderRadius: '8px', appearance: 'none', cursor: 'pointer'}}
        />
        <div style={{fontSize: '0.75rem', textAlign: 'center', color: '#6b7280', marginTop: '4px'}}>{Math.round(frequency)}Hz</div>
      </div>
      <div>
        <label style={{display: 'block', fontSize: '0.75rem', color: '#4b5563', marginBottom: '8px', fontWeight: '500'}}>Resonance</label>
        <input
          type="range" min="0.1" max="20" step="0.1"
          value={resonance}
          onChange={(e) => { const v = parseFloat(e.target.value); setResonance(v); onParameterChange(module.id, 'resonance', v); }}
          style={{width: '100%', height: '8px', backgroundColor: '#d1d5db', borderRadius: '8px', appearance: 'none', cursor: 'pointer'}}
        />
        <div style={{fontSize: '0.75rem', textAlign: 'center', color: '#6b7280', marginTop: '4px'}}>{resonance.toFixed(1)}</div>
      </div>
      <div>
        <label style={{display: 'block', fontSize: '0.75rem', color: '#4b5563', marginBottom: '8px', fontWeight: '500'}}>Drive</label>
        <input
          type="range" min="0" max="5" step="0.1"
          value={drive}
          onChange={(e) => { const v = parseFloat(e.target.value); setDrive(v); onParameterChange(module.id, 'drive', v); }}
          style={{width: '100%', height: '8px', backgroundColor: '#d1d5db', borderRadius: '8px', appearance: 'none', cursor: 'pointer'}}
        />
        <div style={{fontSize: '0.75rem', textAlign: 'center', color: '#6b7280', marginTop: '4px'}}>{drive.toFixed(1)}</div>
      </div>
    </div>
  );
};

export default LadderFilterControls;
