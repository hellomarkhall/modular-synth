// =========================================================
// src/components/ModuleControls/SimpleStepSequencerControls.jsx
// =========================================================
import React, { useState, useRef, useEffect, useCallback, memo } from 'react';
import { Play, Pause } from 'lucide-react'; // Import icons for play/pause

const SimpleStepSequencerControls = memo(({ module, onParameterChange }) => {
  const { tempo, sequence, isPlaying } = module; 
  const [localTempo, setLocalTempo] = useState(tempo);
  const [localCurrentStepIndex, setLocalCurrentStepIndex] = useState(-1);
  const animationFrameRef = useRef(null);

  useEffect(() => {
    setLocalTempo(module.tempo);
  }, [module.tempo]);

  // Effect to update the UI's current step indicator
  useEffect(() => {
    const updateUiStep = () => {
      const moduleCurrentStep = module.currentStepIndex;
      if (module.isPlaying && moduleCurrentStep !== localCurrentStepIndex) {
        setLocalCurrentStepIndex(moduleCurrentStep);
      } else if (!module.isPlaying && localCurrentStepIndex !== -1) {
        setLocalCurrentStepIndex(-1);
      }
      animationFrameRef.current = requestAnimationFrame(updateUiStep);
    };
    animationFrameRef.current = requestAnimationFrame(updateUiStep);
    return () => {
      cancelAnimationFrame(animationFrameRef.current);
    };
  }, [module.isPlaying, module.currentStepIndex, localCurrentStepIndex, module]);

  const handleStepToggle = useCallback((stepIndex) => {
    const newSequence = sequence.map((step, i) =>
      i === stepIndex ? { ...step, active: !step.active } : step
    );
    onParameterChange(module.id, 'sequence', newSequence);
  }, [sequence, module.id, onParameterChange]);

  const handleTempoChange = useCallback((e) => {
    const newTempo = parseFloat(e.target.value);
    setLocalTempo(newTempo);
    onParameterChange(module.id, 'tempo', newTempo);
  }, [module.id, onParameterChange]);

  const handlePlayStop = useCallback(() => {
    if (module.isPlaying) {
      module.stop();
    } else {
      module.start();
    }
    onParameterChange(module.id, 'isPlaying', module.isPlaying);
  }, [module, onParameterChange]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '8px' }}>
      {/* Global Controls: Play/Stop, Tempo */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
        <button
          onClick={handlePlayStop}
          style={{
            padding: '10px 20px',
            borderRadius: '8px',
            fontSize: '0.9rem',
            fontWeight: '600',
            cursor: 'pointer',
            backgroundColor: isPlaying ? '#ef4444' : '#22c55e',
            color: '#fff',
            border: 'none',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            transition: 'background-color 0.2s, transform 0.1s',
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.98)'}
          onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          {isPlaying ? <Pause size={18} /> : <Play size={18} />}
          <span style={{ marginLeft: '8px' }}>{isPlaying ? 'Stop' : 'Play'}</span>
        </button>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexGrow: 1 }}>
          <label style={{ fontSize: '0.8rem', color: '#4b5563', fontWeight: '500' }}>Tempo:</label>
          <input
            type="range"
            min="40"
            max="240"
            value={localTempo}
            onChange={handleTempoChange}
            style={{
              flexGrow: 1,
              height: '6px',
              backgroundColor: '#d1d5db',
              borderRadius: '3px',
              appearance: 'none',
              cursor: 'pointer',
              background: `linear-gradient(to right, #000 0%, #000 ${((localTempo - 40) / (240 - 40)) * 100}%, #d1d5db ${((localTempo - 40) / (240 - 40)) * 100}%, #d1d5db 100%)`
            }}
          />
          <span style={{ fontSize: '0.8rem', color: '#1f2937', fontWeight: '600', minWidth: '45px', textAlign: 'right' }}>{localTempo} BPM</span>
        </div>
      </div>

      {/* Step Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${sequence.length}, 1fr)`,
        gap: '8px',
        border: '1px solid #e5e7eb',
        borderRadius: '8px',
        padding: '12px',
        backgroundColor: '#f9fafb',
      }}>
        {sequence.map((step, index) => (
          <div
            key={index}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              padding: '8px 4px',
              borderRadius: '6px',
              backgroundColor: step.active ? '#e0e7ff' : '#f3f4f6',
              border: (isPlaying && localCurrentStepIndex === index) ? '2px solid #3b82f6' : '1px solid #d1d5db',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
              transition: 'background-color 0.1s, border-color 0.1s',
              minWidth: '35px', 
              height: '50px',
              flexShrink: 0,
              cursor: 'pointer',
            }}
            onClick={() => handleStepToggle(index)}
          >
            <button
              onClick={() => handleStepToggle(index)}
              style={{
                width: '100%',
                height: '100%',
                borderRadius: '4px',
                backgroundColor: step.active ? '#3b82f6' : '#9ca3af',
                color: '#fff',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.5rem',
                fontWeight: 'bold',
                boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.1)',
                transition: 'background-color 0.1s',
              }}
              title={step.active ? 'Step On' : 'Step Off'}
            >
              {step.active ? '•' : ''}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
});

export default SimpleStepSequencerControls;
