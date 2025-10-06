// =========================================================
// src/components/ModuleControls/LogicControls.jsx
// =========================================================
import React from 'react';

const LogicControls = ({ module, onParameterChange }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div>
        <label style={{ display: 'block', fontSize: '0.75rem', color: '#4b5563', marginBottom: '8px', fontWeight: '500' }}>Logic Type</label>
        <select
          value={module.getParameter('logicType')}
          onChange={(e) => onParameterChange(module.id, 'logicType', e.target.value)}
          style={{ width: '100%', backgroundColor: '#fff', border: '1px solid #d1d5db', fontSize: '0.75rem', borderRadius: '6px', padding: '8px 4px' }}
        >
          <option value="and">AND</option>
          <option value="or">OR</option>
          <option value="xor">XOR</option>
        </select>
      </div>
    </div>
  );
};

export default LogicControls;
