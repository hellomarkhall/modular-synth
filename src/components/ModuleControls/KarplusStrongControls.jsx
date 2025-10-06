// =========================================================
// === FILE: src/components/ModuleControls/KarplusStrongControls.jsx ===
// =========================================================
// The React component that provides the UI controls for the KarplusStrong module.

import React, { useState, useEffect, useRef, useCallback } from 'react';
import OscilloscopeVisualizer from './OscilloscopeVisualizer.jsx';

const KarplusStrongControls = ({ module, onParameterChange }) => {
  const [localFrequency, setLocalFrequency] = useState(module.getParameter('frequency'));
  const [localDamping, setLocalDamping] = useState(module.getParameter('damping'));
  const [localFeedback, setLocalFeedback] = useState(module.getParameter('feedback'));
  const [localPluckAmplitude, setLocalPluckAmplitude] = useState(module.getParameter('pluckAmplitude'));

  // Sync local state with the module's state when a patch is loaded or the module is created.
  useEffect(() => {
    setLocalFrequency(module.getParameter('frequency'));
    setLocalDamping(module.getParameter('damping'));
    setLocalFeedback(module.getParameter('feedback'));
    setLocalPluckAmplitude(module.getParameter('pluckAmplitude'));
  }, [module]);

  const handleParameterChange = useCallback((param, value) => {
    try {
      onParameterChange(module.id, param, value);
    } catch (error) {
      console.error(`Error changing parameter ${param}:`, error);
    }
  }, [module.id, onParameterChange]);

  const handlePluck = useCallback(() => {
    try {
      const frequency = module.getParameter('frequency');
      const amplitude = module.getParameter('pluckAmplitude');
      module.trigger(undefined, frequency, amplitude);
      console.log(`Pluck triggered: freq=${frequency}Hz, amp=${amplitude}`);
    } catch (error) {
      console.error('Error triggering pluck:', error);
    }
  }, [module]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      
      {/* FIX: Add a conditional check to ensure the analyser node exists. */}
      {module.analyser && (
        <div style={{ 
          marginBottom: '16px', 
          border: `1px solid #4b5563`, 
          borderRadius: '4px', 
          overflow: 'hidden' 
        }}>
          <OscilloscopeVisualizer analyserNode={module.analyser} canvasWidth={250} canvasHeight={100} />
        </div>
      )}

      <div onPointerDown={(e) => e.stopPropagation()}>
        <label style={{ 
          display: 'block', 
          fontSize: '0.75rem', 
          color: '#4b5563', 
          marginBottom: '8px', 
          fontWeight: '500' 
        }}>
          Frequency
        </label>
        <input
          type="range"
          min="20"
          max="2000"
          step="1"
          value={localFrequency}
          onChange={(e) => {
            const newValue = parseFloat(e.target.value);
            setLocalFrequency(newValue);
            handleParameterChange('frequency', newValue);
          }}
          style={{ 
            width: '100%', 
            height: '8px', 
            backgroundColor: '#d1d5db', 
            borderRadius: '8px', 
            appearance: 'none', 
            cursor: 'pointer' 
          }}
        />
        <div style={{ 
          fontSize: '0.75rem', 
          textAlign: 'center', 
          color: '#6b7280', 
          marginTop: '4px' 
        }}>
          {module.getParameter('frequency').toFixed(0)} Hz
        </div>
      </div>

      <div onPointerDown={(e) => e.stopPropagation()}>
        <label style={{ 
          display: 'block', 
          fontSize: '0.75rem', 
          color: '#4b5563', 
          marginBottom: '8px', 
          fontWeight: '500' 
        }}>
          Damping
        </label>
        <input
          type="range"
          min="100"
          max="10000"
          step="100"
          value={localDamping}
          onChange={(e) => {
            const newValue = parseFloat(e.target.value);
            setLocalDamping(newValue);
            handleParameterChange('damping', newValue);
          }}
          style={{ 
            width: '100%', 
            height: '8px', 
            backgroundColor: '#d1d5db', 
            borderRadius: '8px', 
            appearance: 'none', 
            cursor: 'pointer' 
          }}
        />
        <div style={{ 
          fontSize: '0.75rem', 
          textAlign: 'center', 
          color: '#6b7280', 
          marginTop: '4px' 
        }}>
          {module.getParameter('damping').toFixed(0)}
        </div>
      </div>

      <div onPointerDown={(e) => e.stopPropagation()}>
        <label style={{ 
          display: 'block', 
          fontSize: '0.75rem', 
          color: '#4b5563', 
          marginBottom: '8px', 
          fontWeight: '500' 
        }}>
          Feedback
        </label>
        <input
          type="range"
          min="0.9"
          max="0.999"
          step="0.001"
          value={localFeedback}
          onChange={(e) => {
            const newValue = parseFloat(e.target.value);
            setLocalFeedback(newValue);
            handleParameterChange('feedback', newValue);
          }}
          style={{ 
            width: '100%', 
            height: '8px', 
            backgroundColor: '#d1d5db', 
            borderRadius: '8px', 
            appearance: 'none', 
            cursor: 'pointer' 
          }}
        />
        <div style={{ 
          fontSize: '0.75rem', 
          textAlign: 'center', 
          color: '#6b7280', 
          marginTop: '4px' 
        }}>
          {module.getParameter('feedback').toFixed(3)}
        </div>
      </div>
      
      <div onPointerDown={(e) => e.stopPropagation()}>
        <label style={{ 
          display: 'block', 
          fontSize: '0.75rem', 
          color: '#4b5563', 
          marginBottom: '8px', 
          fontWeight: '500' 
        }}>
          Pluck Amplitude
        </label>
        <input
          type="range"
          min="0.1"
          max="1.0"
          step="0.01"
          value={localPluckAmplitude}
          onChange={(e) => {
            const newValue = parseFloat(e.target.value);
            setLocalPluckAmplitude(newValue);
            handleParameterChange('pluckAmplitude', newValue);
          }}
          style={{ 
            width: '100%', 
            height: '8px', 
            backgroundColor: '#d1d5db', 
            borderRadius: '8px', 
            appearance: 'none', 
            cursor: 'pointer' 
          }}
        />
        <div style={{ 
          fontSize: '0.75rem', 
          textAlign: 'center', 
          color: '#6b7280', 
          marginTop: '4px' 
        }}>
          {module.getParameter('pluckAmplitude').toFixed(2)}
        </div>
      </div>

      <div style={{ marginTop: '8px', display: 'flex', justifyContent: 'center' }}>
        <button
          onClick={handlePluck}
          style={{
            padding: '10px 20px',
            backgroundColor: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
            fontSize: '0.9rem',
            fontWeight: '600',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            transition: 'background-color 0.2s ease, transform 0.1s ease',
          }}
          onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.98)'}
          onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
          onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#3b82f6'}
        >
          Pluck
        </button>
      </div>
    </div>
  );
};

export default KarplusStrongControls;
