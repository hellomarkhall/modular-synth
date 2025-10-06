import React, { useState, useEffect } from 'react';

const LFOControls = ({ module, onParameterChange }) => {
  // FIX: Added local state to manage the selected waveform for better UI responsiveness.
  const [selectedWaveform, setSelectedWaveform] = useState(module.getParameter('waveform'));
  // FIX: Added local state for the frequency slider for a more responsive feel.
  const [localFrequency, setLocalFrequency] = useState(module.getParameter('frequency'));

  // Sync local state with the module's state. This is important for when patches are loaded.
  useEffect(() => {
    setSelectedWaveform(module.getParameter('waveform'));
    setLocalFrequency(module.getParameter('frequency'));
  }, [module]);

  const handleWaveformChange = (e) => {
    const newWaveform = e.target.value;
    setSelectedWaveform(newWaveform);
    onParameterChange(module.id, 'waveform', newWaveform);
  };
  
  const handleFrequencyChange = (e) => {
    const newFrequency = parseFloat(e.target.value);
    setLocalFrequency(newFrequency);
    onParameterChange(module.id, 'frequency', newFrequency);
  };


  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: '16px'}}>
      <div>
        <label style={{display: 'block', fontSize: '0.75rem', color: '#4b5563', marginBottom: '8px', fontWeight: '500'}}>Rate</label>
        <input
          type="range"
          min="0.1"
          max="20"
          step="0.1"
          value={localFrequency}
          onChange={handleFrequencyChange}
          style={{width: '100%', height: '8px', backgroundColor: '#d1d5db', borderRadius: '8px', appearance: 'none', cursor: 'pointer'}}
        />
        <div style={{fontSize: '0.75rem', textAlign: 'center', color: '#6b7280', marginTop: '4px'}}>{module.getParameter('frequency').toFixed(1)}Hz</div>
      </div>
      <div>
        <label style={{display: 'block', fontSize: '0.75rem', color: '#4b5563', marginBottom: '8px', fontWeight: '500'}}>Waveform</label>
        <select
          value={selectedWaveform}
          onChange={handleWaveformChange}
          style={{width: '100%', backgroundColor: '#fff', border: '1px solid #d1d5db', fontSize: '0.75rem', borderRadius: '6px', padding: '8px 4px'}}
        >
          <option value="sine">Sine</option>
          <option value="sawtooth">Sawtooth</option>
          <option value="square">Square</option>
          <option value="triangle">Triangle</option>
        </select>
      </div>
    </div>
  );
};

export default LFOControls;
