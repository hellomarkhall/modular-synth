// src/components/ModuleControls/FormantFilterControls.jsx
import React from 'react';

// Removed getParameter from props destructuring
const FormantFilterControls = ({ module, onParameterChange }) => { 
  // Use module.getParameter directly
  const getParamValue = (paramName) => module.getParameter(paramName); 

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Vowel Selector */}
      <div>
        <label style={{ display: 'block', fontSize: '0.75rem', color: '#4b5563', marginBottom: '8px', fontWeight: '500' }}>Vowel</label>
        <select
          value={getParamValue('vowel')}
          onChange={(e) => onParameterChange(module.id, 'vowel', e.target.value)}
          style={{ width: '100%', backgroundColor: '#fff', border: '1px solid #d1d5db', fontSize: '0.75rem', borderRadius: '6px', padding: '8px 4px' }}
        >
          <option value="A">A</option>
          <option value="E">E</option>
          <option value="I">I</option>
          <option value="O">O</option>
          <option value="U">U</option>
        </select>
      </div>

      {/* Spread */}
      <div>
        <label style={{ display: 'block', fontSize: '0.75rem', color: '#4b5563', marginBottom: '8px', fontWeight: '500' }}>Spread</label>
        <input
          type="range"
          min="-500"
          max="500"
          step="10"
          value={getParamValue('spread')}
          onChange={(e) => onParameterChange(module.id, 'spread', parseFloat(e.target.value))}
          style={{ width: '100%', height: '8px', backgroundColor: '#d1d5db', borderRadius: '8px', appearance: 'none', cursor: 'pointer' }}
        />
        <div style={{ fontSize: '0.75rem', textAlign: 'center', color: '#6b7280', marginTop: '4px' }}>{getParamValue('spread').toFixed(0)} Hz</div>
      </div>

      {/* Resonance */}
      <div>
        <label style={{ display: 'block', fontSize: '0.75rem', color: '#4b5563', marginBottom: '8px', fontWeight: '500' }}>Resonance (Q)</label>
        <input
          type="range"
          min="0.1"
          max="20"
          step="0.1"
          value={getParamValue('resonance')}
          onChange={(e) => onParameterChange(module.id, 'resonance', parseFloat(e.target.value))}
          style={{ width: '100%', height: '8px', backgroundColor: '#d1d5db', borderRadius: '8px', appearance: 'none', cursor: 'pointer' }}
        />
        <div style={{ fontSize: '0.75rem', textAlign: 'center', color: '#6b7280', marginTop: '4px' }}>{getParamValue('resonance').toFixed(1)}</div>
      </div>

      {/* Mix */}
      <div>
        <label style={{ display: 'block', fontSize: '0.75rem', color: '#4b5563', marginBottom: '8px', fontWeight: '500' }}>Mix</label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={getParamValue('mix')}
          onChange={(e) => onParameterChange(module.id, 'mix', parseFloat(e.target.value))}
          style={{ width: '100%', height: '8px', backgroundColor: '#d1d5db', borderRadius: '8px', appearance: 'none', cursor: 'pointer' }}
        />
        <div style={{ fontSize: '0.75rem', textAlign: 'center', color: '#6b7280', marginTop: '4px' }}>{getParamValue('mix').toFixed(2)}</div>
      </div>
    </div>
  );
};

export default FormantFilterControls;
