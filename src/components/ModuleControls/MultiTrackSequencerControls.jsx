import React, { useState, useRef, useEffect, useCallback, memo } from 'react';
import { Play, Pause } from 'lucide-react';

const MultiTrackSequencerControls = memo(({ module, onParameterChange }) => {
  const { tempo, tracks, numTracks, stepsPerTrack } = module;
  const [selectedTrackIndex, setSelectedTrackIndex] = useState(0); // Currently active track for display
  const [localCurrentStepIndex, setLocalCurrentStepIndex] = useState(-1); // -1 for no highlight
  const [selectedStepIndex, setSelectedStepIndex] = useState(null); // New state for selected step for editing
  const animationFrameRef = useRef(null);

  // Get the sequence for the currently selected track
  const currentTrackSequence = tracks[selectedTrackIndex].sequence;
  const isPlayingGlobally = module.isPlayingGlobally; // Get global play state from module instance

  const handleStepToggle = useCallback((stepIndex) => {
    const newTracks = [...tracks];
    newTracks[selectedTrackIndex].sequence = newTracks[selectedTrackIndex].sequence.map((step, i) =>
      i === stepIndex ? { ...step, active: !step.active } : step
    );
    // When updating 'tracks', send a serializable version back to App.jsx
    onParameterChange(module.id, 'tracks', newTracks.map(t => ({ sequence: t.sequence, isPlaying: t.isPlaying })));
    setSelectedStepIndex(stepIndex); // Select the step when toggled
  }, [tracks, selectedTrackIndex, module.id, onParameterChange]);

  // Removed handleNoteChange, handleVelocityChange, handleGateLengthChange as per new UI

  const handleTempoChange = useCallback((e) => {
    onParameterChange(module.id, 'tempo', parseFloat(e.target.value));
  }, [module.id, onParameterChange]);

  const handlePlayStop = useCallback(() => {
    // This will call module.start() or module.stop()
    onParameterChange(module.id, 'isPlayingGlobally', !isPlayingGlobally);
  }, [module.id, isPlayingGlobally, onParameterChange]);

  // Effect to update the UI's current step indicator
  useEffect(() => {
    const updateUiStep = () => {
      // Only update if the module is playing and the index has actually changed
      if (module.isPlayingGlobally && module.currentStepIndex !== localCurrentStepIndex) {
        setLocalCurrentStepIndex(module.currentStepIndex);
      } else if (!module.isPlayingGlobally && localCurrentStepIndex !== -1) {
        setLocalCurrentStepIndex(-1); // Reset highlight when stopped
      }
      animationFrameRef.current = requestAnimationFrame(updateUiStep);
    };

    animationFrameRef.current = requestAnimationFrame(updateUiStep);

    return () => {
      cancelAnimationFrame(animationFrameRef.current);
    };
  }, [module.isPlayingGlobally, module.currentStepIndex, localCurrentStepIndex, module]);

  const handleParameterChangeForStep = useCallback((paramName, value) => {
    if (selectedStepIndex === null) return; // Should not happen if panel is shown conditionally

    const newTracks = [...tracks];
    newTracks[selectedTrackIndex].sequence = newTracks[selectedTrackIndex].sequence.map((step, i) =>
      i === selectedStepIndex ? { ...step, [paramName]: value } : step
    );
    onParameterChange(module.id, 'tracks', newTracks.map(t => ({ sequence: t.sequence, isPlaying: t.isPlaying })));
  }, [tracks, selectedTrackIndex, selectedStepIndex, module.id, onParameterChange]); // Added selectedTrackIndex to dependencies

  const selectedStep = selectedStepIndex !== null ? currentTrackSequence[selectedStepIndex] : null;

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
            backgroundColor: isPlayingGlobally ? '#ef4444' : '#22c55e', // Red for Stop, Green for Play
            color: '#fff',
            border: 'none',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            transition: 'background-color 0.2s, transform 0.1s',
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {isPlayingGlobally ? <Pause size={18} /> : <Play size={18} />}
          <span style={{ marginLeft: '8px' }}>{isPlayingGlobally ? 'Stop' : 'Play'}</span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexGrow: 1 }}>
          <label style={{ fontSize: '0.8rem', color: '#4b5563', fontWeight: '500' }}>Tempo:</label>
          <input
            type="range"
            min="40"
            max="240"
            value={tempo}
            onChange={handleTempoChange}
            style={{
              flexGrow: 1,
              height: '6px',
              backgroundColor: '#d1d5db',
              borderRadius: '3px',
              appearance: 'none',
              cursor: 'pointer',
              background: `linear-gradient(to right, #000 0%, #000 ${((tempo - 40) / (240 - 40)) * 100}%, #d1d5db ${((tempo - 40) / (240 - 40)) * 100}%, #d1d5db 100%)`
            }}
          />
          <span style={{ fontSize: '0.8rem', color: '#1f2937', fontWeight: '600', minWidth: '45px', textAlign: 'right' }}>{tempo} BPM</span>
        </div>
      </div>

      {/* Track Selection */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '8px' }}>
        {Array.from({ length: numTracks }).map((_, index) => (
          <button
            key={index}
            onClick={() => {
              setSelectedTrackIndex(index);
              setSelectedStepIndex(null); // Clear selected step when changing track
            }}
            style={{
              padding: '8px 16px',
              borderRadius: '6px',
              fontSize: '0.8rem',
              fontWeight: '600',
              cursor: 'pointer',
              backgroundColor: selectedTrackIndex === index ? '#3b82f6' : '#f3f4f6',
              color: selectedTrackIndex === index ? '#fff' : '#4b5563',
              border: selectedTrackIndex === index ? 'none' : '1px solid #d1d5db',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
              transition: 'background-color 0.2s, color 0.2s',
            }}
          >
            Track {index + 1}
          </button>
        ))}
      </div>

      {/* Step Grid for Selected Track */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${stepsPerTrack}, 1fr)`, // Dynamic columns for 16 steps
        gap: '8px',
        border: '1px solid #e5e7eb',
        borderRadius: '8px',
        padding: '12px',
        backgroundColor: '#f9fafb',
        overflowX: 'auto', // Enable horizontal scrolling if too many steps
      }}>
        {currentTrackSequence.map((step, index) => (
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
              backgroundColor: step.active ? '#e0e7ff' : '#f3f4f6', // Light blue if active
              border: (isPlayingGlobally && localCurrentStepIndex === index) || (selectedStepIndex === index) ? '2px solid #3b82f6' : '1px solid #d1d5db', // Blue border for current step OR selected step
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
              transition: 'background-color 0.1s, border-color 0.1s',
              minWidth: '50px', // Adjusted min-width for consistent step size
              height: '50px', // Make steps square
              flexShrink: 0,
              cursor: 'pointer', // Indicate clickable
            }}
            onClick={() => setSelectedStepIndex(index)} // Select step on click
          >
            <button
              onClick={(e) => {
                e.stopPropagation(); // Prevent step selection from toggling active state
                handleStepToggle(index);
              }}
              style={{
                width: '100%', // Fill parent div
                height: '100%', // Fill parent div
                borderRadius: '4px',
                backgroundColor: step.active ? '#3b82f6' : '#9ca3af', // Blue for active, gray for inactive
                color: '#fff',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.5rem', // Larger dot
                fontWeight: 'bold',
                boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.1)',
                transition: 'background-color 0.1s',
              }}
              title={step.active ? 'Step On' : 'Step Off'}
            >
              {step.active ? '•' : ''} {/* Display dot if active */}
            </button>
          </div>
        ))}
      </div>

      {/* Parameter Editing Panel for Selected Step */}
      {selectedStep && (
        <div style={{ 
          marginTop: '24px', 
          border: '1px solid #e5e7eb', 
          borderRadius: '8px', 
          padding: '16px', 
          backgroundColor: '#fff',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        }}>
          <h4 style={{ fontSize: '0.9rem', fontWeight: '600', color: '#1f2937', marginBottom: '12px' }}>
            Edit Track {selectedTrackIndex + 1}, Step {selectedStepIndex + 1}
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {/* Note Parameter */}
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: '#4b5563', marginBottom: '4px' }}>Note (MIDI)</label>
              <input
                type="range"
                min="0"
                max="127"
                step="1"
                value={selectedStep.note}
                onChange={(e) => handleParameterChangeForStep('note', parseInt(e.target.value, 10))}
                style={{ width: '100%', height: '8px', backgroundColor: '#d1d5db', borderRadius: '8px', appearance: 'none', cursor: 'pointer' }}
              />
              <div style={{ fontSize: '0.75rem', textAlign: 'center', color: '#6b7280', marginTop: '4px' }}>{selectedStep.note}</div>
            </div>

            {/* Velocity Parameter */}
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: '#4b5563', marginBottom: '4px' }}>Velocity</label>
              <input
                type="range"
                min="0"
                max="127"
                step="1"
                value={selectedStep.velocity}
                onChange={(e) => handleParameterChangeForStep('velocity', parseInt(e.target.value, 10))}
                style={{ width: '100%', height: '8px', backgroundColor: '#d1d5db', borderRadius: '8px', appearance: 'none', cursor: 'pointer' }}
              />
              <div style={{ fontSize: '0.75rem', textAlign: 'center', color: '#6b7280', marginTop: '4px' }}>{selectedStep.velocity}</div>
            </div>

            {/* Gate Length Parameter */}
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: '#4b5563', marginBottom: '4px' }}>Gate Length</label>
              <input
                type="range"
                min="0.01"
                max="1.0"
                step="0.01"
                value={selectedStep.gateLength}
                onChange={(e) => handleParameterChangeForStep('gateLength', parseFloat(e.target.value))}
                style={{ width: '100%', height: '8px', backgroundColor: '#d1d5db', borderRadius: '8px', appearance: 'none', cursor: 'pointer' }}
              />
              <div style={{ fontSize: '0.75rem', textAlign: 'center', color: '#6b7280', marginTop: '4px' }}>{selectedStep.gateLength.toFixed(2)}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

export default MultiTrackSequencerControls;
