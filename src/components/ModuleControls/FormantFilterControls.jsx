// src/components/ModuleControls/FormantFilterControls.jsx
import React, { useState, useEffect } from 'react';

const FormantFilterControls = ({ module, onParameterChange }) => { 
  const [vowel, setVowel] = useState(module.getParameter('vowel'));
  const [spread, setSpread] = useState(module.getParameter('spread'));
  const [resonance, setResonance] = useState(module.getParameter('resonance'));
  const [mix, setMix] = useState(module.getParameter('mix'));

  useEffect(() => {
    setVowel(module.getParameter('vowel'));
    setSpread(module.getParameter('spread'));
    setResonance(module.getParameter('resonance'));
    setMix(module.getParameter('mix'));
  }, [module]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }} onPointerDown={(e) => e.stopPropagation()}>
      <div>
        <label style={{ display: 'block', fontSize: '0.75rem', color: '#4b5563', marginBottom: '8px', fontWeight: '500' }}>Vowel</label>
        <select
          value={vowel}
          onChange={(e) => { const v = e.target.value; setVowel(v); onParameterChange(module.id, 'vowel', v); }}
          style={{ width: '100%', backgroundColor: '#fff', border: '1px solid #d1d5db', fontSize: '0.75rem', borderRadius: '6px', padding: '8px 4px' }}
        >
          <option value="A">A</option>
          <option value="E">E</option>
          <option value="I">I</option>
          <option value="O">O</option>
          <option value="U">U</option>
        </select>
      </div>

      <div>
        <label style={{ display: 'block', fontSize: '0.75rem', color: '#4b5563', marginBottom: '8px', fontWeight: '500' }}>Spread</label>
        <input
          type="range" min="-500" max="500" step="10"
          value={spread}
          onChange={(e) => { const v = parseFloat(e.target.value); setSpread(v); onParameterChange(module.id, 'spread', v); }}
          style={{ width: '100%', height: '8px', backgroundColor: '#d1d5db', borderRadius: '8px', appearance: 'none', cursor: 'pointer' }}
        />
        <div style={{ fontSize: '0.75rem', textAlign: 'center', color: '#6b7280', marginTop: '4px' }}>{spread.toFixed(0)} Hz</div>
      </div>

      <div>
        <label style={{ display: 'block', fontSize: '0.75rem', color: '#4b5563', marginBottom: '8px', fontWeight: '500' }}>Resonance (Q)</label>
        <input
          type="range" min="0.1" max="20" step="0.1"
          value={resonance}
          onChange={(e) => { const v = parseFloat(e.target.value); setResonance(v); onParameterChange(module.id, 'resonance', v); }}
          style={{ width: '100%', height: '8px', backgroundColor: '#d1d5db', borderRadius: '8px', appearance: 'none', cursor: 'pointer' }}
        />
        <div style={{ fontSize: '0.75rem', textAlign: 'center', color: '#6b7280', marginTop: '4px' }}>{resonance.toFixed(1)}</div>
      </div>

      <div>
        <label style={{ display: 'block', fontSize: '0.75rem', color: '#4b5563', marginBottom: '8px', fontWeight: '500' }}>Mix</label>
        <input
          type="range" min="0" max="1" step="0.01"
          value={mix}
          onChange={(e) => { const v = parseFloat(e.target.value); setMix(v); onParameterChange(module.id, 'mix', v); }}
          style={{ width: '100%', height: '8px', backgroundColor: '#d1d5db', borderRadius: '8px', appearance: 'none', cursor: 'pointer' }}
        />
        <div style={{ fontSize: '0.75rem', textAlign: 'center', color: '#6b7280', marginTop: '4px' }}>{mix.toFixed(2)}</div>
      </div>
    </div>
  );
};

export default FormantFilterControls;
