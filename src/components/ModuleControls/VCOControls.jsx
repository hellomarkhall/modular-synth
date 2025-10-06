import React, { useState, useEffect } from 'react';

const VCOControls = ({ module, onParameterChange }) => {
  // FIX: Added local state for both frequency slider and waveform selector for better UI responsiveness.
  const [localFrequency, setLocalFrequency] = useState(module.getParameter('frequency'));
  const [selectedWaveform, setSelectedWaveform] = useState(module.getParameter('waveform'));

  // Sync local state with the module's state. This is important for when patches are loaded.
  useEffect(() => {
    setLocalFrequency(module.getParameter('frequency'));
    setSelectedWaveform(module.getParameter('waveform'));
  }, [module]);

  const handleFrequencyChange = (e) => {
    const newFrequency = parseFloat(e.target.value);
    setLocalFrequency(newFrequency);
    onParameterChange(module.id, 'frequency', newFrequency);
  };
  
  const handleWaveformChange = (e) => {
    const newWaveform = e.target.value;
    setSelectedWaveform(newWaveform);
    onParameterChange(module.id, 'waveform', newWaveform);
  };

  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: '16px'}}>
      <div>
        <label style={{display: 'block', fontSize: '0.75rem', color: '#4b5563', marginBottom: '8px', fontWeight: '500'}}>Frequency</label>
        <input
          type="range"
          min="20"
          max="2000"
          value={localFrequency}
          onChange={handleFrequencyChange}
          style={{width: '100%', height: '8px', backgroundColor: '#d1d5db', borderRadius: '8px', appearance: 'none', cursor: 'pointer', background: `linear-gradient(to right, #000 0%, #000 ${((localFrequency - 20) / (2000 - 20)) * 100}%, #d1d5db ${((localFrequency - 20) / (2000 - 20)) * 100}%, #d1d5db 100%)`}}
        />
        <div style={{fontSize: '0.75rem', textAlign: 'center', color: '#6b7280', marginTop: '4px'}}>{Math.round(module.getParameter('frequency'))}Hz</div>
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

export default VCOControls;
