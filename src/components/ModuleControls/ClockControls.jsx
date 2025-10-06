import React, { useState, useRef, useEffect, useCallback, memo } from 'react';
import { Play, Pause } from 'lucide-react';

const ClockControls = memo(({ module, onParameterChange }) => {
  const { tempo, isPlaying } = module; // Get tempo and isPlaying state from the module instance
  const animationFrameRef = useRef(null);
  const [localTempo, setLocalTempo] = useState(tempo); // Local state for slider to prevent re-renders

  // Effect to keep local tempo in sync with module's tempo
  useEffect(() => {
    setLocalTempo(module.tempo);
  }, [module.tempo]);

  const handleTempoChange = useCallback((e) => {
    const newTempo = parseFloat(e.target.value);
    setLocalTempo(newTempo); // Update local state immediately for smooth slider
    onParameterChange(module.id, 'tempo', newTempo); // Notify App.js and module instance
  }, [module.id, onParameterChange]);

  const handlePlayStop = useCallback(() => {
    if (module.isPlaying) {
      module.stop();
    } else {
      module.start();
    }
    // Force re-render of this component to update play/stop button text
    onParameterChange(module.id, 'isPlaying', module.isPlaying); 
  }, [module, onParameterChange]);

  // Effect to update the UI's play/stop button based on module's isPlaying state
  useEffect(() => {
    // This effect ensures the button reflects the module's actual playing state
    // (e.g., if stopped by another module)
    // No direct animation frame needed here as there's no continuous visualization like sequencer
  }, [module.isPlaying]);


  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: '16px', padding: '8px'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px'}}>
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
          }}
        >
          {isPlaying ? <Pause size={18} /> : <Play size={18} />}
          <span style={{marginLeft: '8px'}}>{isPlaying ? 'Stop' : 'Run'}</span>
        </button>
        
        <div style={{display: 'flex', alignItems: 'center', gap: '12px', flexGrow: 1}}>
          <label style={{fontSize: '0.8rem', color: '#4b5563', fontWeight: '500'}}>Tempo:</label>
          <input
            type="range"
            min="40"
            max="240"
            value={localTempo} // Use local state for slider value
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
          <span style={{fontSize: '0.8rem', color: '#1f2937', fontWeight: '600', minWidth: '45px', textAlign: 'right'}}>{localTempo} BPM</span>
        </div>
      </div>
    </div>
  );
});

export default ClockControls;