import React, { useState, useRef, useEffect, useCallback, memo } from 'react';
import { Play, Pause, Clock, Shuffle, RotateCcw, ArrowRight, ArrowLeftRight, Settings } from 'lucide-react';

const StepSequencerVisualizer = memo(({ module, onParameterChange }) => {
  const [localTempo, setLocalTempo] = useState(module.tempo);
  const [localIsPlaying, setLocalIsPlaying] = useState(module.isPlaying);
  const [localIsExternalClock, setLocalIsExternalClock] = useState(module.isExternalClock);
  const [localSequence, setLocalSequence] = useState(module.sequence);
  const [localPlaybackMode, setLocalPlaybackMode] = useState(module.playbackMode);
  const animationFrameRef = useRef(null);
  const [selectedStepIndex, setSelectedStepIndex] = useState(null);
  
  // Use a ref to store the module instance for the animation loop
  const moduleRef = useRef(module);

  // Sync internal state with the module's state
  useEffect(() => {
    setLocalTempo(module.tempo);
    setLocalIsPlaying(module.isPlaying);
    setLocalIsExternalClock(module.isExternalClock);
    setLocalSequence(module.sequence);
    setLocalPlaybackMode(module.playbackMode);
  }, [module]);

  // Animation loop to keep the UI's current step indicator in sync
  const [localCurrentStepIndex, setLocalCurrentStepIndex] = useState(-1);

  useEffect(() => {
    const updateUiStep = () => {
      if (moduleRef.current.isPlaying) {
        setLocalCurrentStepIndex(moduleRef.current.currentStepIndex);
      } else {
        setLocalCurrentStepIndex(-1);
      }
      animationFrameRef.current = requestAnimationFrame(updateUiStep);
    };

    animationFrameRef.current = requestAnimationFrame(updateUiStep);

    return () => {
      cancelAnimationFrame(animationFrameRef.current);
    };
  }, []);

  const handleStepToggle = useCallback((stepIndex) => {
    const newSequence = localSequence.map((step, i) =>
      i === stepIndex ? { ...step, active: !step.active } : step
    );
    setLocalSequence(newSequence);
    onParameterChange(module.id, 'sequence', newSequence);
  }, [localSequence, module.id, onParameterChange]);

  const handleParameterChangeForStep = useCallback((stepIndex, paramName, value) => {
    const newSequence = localSequence.map((step, i) =>
      i === stepIndex ? { ...step, [paramName]: value } : step
    );
    setLocalSequence(newSequence);
    onParameterChange(module.id, 'sequence', newSequence);
  }, [localSequence, module.id, onParameterChange]);

  const handleTempoChange = useCallback((e) => {
    const newTempo = parseFloat(e.target.value);
    setLocalTempo(newTempo); 
    onParameterChange(module.id, 'tempo', newTempo); 
  }, [module.id, onParameterChange]);

  const handlePlayStop = useCallback(() => {
    if (localIsPlaying) {
      module.stop();
    } else {
      module.start();
    }
    setLocalIsPlaying(!localIsPlaying);
  }, [module, localIsPlaying]);
  
  const handleExternalClockToggle = useCallback((e) => {
    const newIsExternalClock = e.target.checked;
    setLocalIsExternalClock(newIsExternalClock);
    onParameterChange(module.id, 'isExternalClock', newIsExternalClock);
  }, [module.id, onParameterChange]);

  const handlePlaybackModeChange = useCallback((e) => {
    const newMode = e.target.value;
    setLocalPlaybackMode(newMode);
    onParameterChange(module.id, 'playbackMode', newMode);
  }, [module.id, onParameterChange]);

  const getPlaybackModeIcon = (mode) => {
    switch (mode) {
      case 'forward': return <ArrowRight size={14} />;
      case 'reverse': return <RotateCcw size={14} />;
      case 'ping-pong': return <ArrowLeftRight size={14} />;
      case 'random': return <Shuffle size={14} />;
      default: return <ArrowRight size={14} />;
    }
  };

  const selectedStep = selectedStepIndex !== null ? localSequence[selectedStepIndex] : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px' }}>
      {/* Transport Controls */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '8px 12px',
        backgroundColor: '#f8fafc',
        border: '1px solid #e2e8f0',
        borderRadius: '8px',
      }}>
        <button
          onClick={handlePlayStop}
          disabled={localIsExternalClock}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '32px',
            height: '32px',
            borderRadius: '6px',
            border: 'none',
            backgroundColor: localIsExternalClock 
              ? '#e2e8f0' 
              : localIsPlaying 
                ? '#ef4444' 
                : '#22c55e',
            color: localIsExternalClock ? '#94a3b8' : '#ffffff',
            cursor: localIsExternalClock ? 'not-allowed' : 'pointer',
            transition: 'all 0.2s',
            boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
          }}
          title={localIsExternalClock ? 'External clock mode' : localIsPlaying ? 'Stop' : 'Play'}
        >
          {localIsPlaying ? <Pause size={16} /> : <Play size={16} />}
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flex: 1 }}>
          <Clock size={14} style={{ color: '#64748b' }} />
          <input
            type="range"
            min="40"
            max="240"
            value={localTempo}
            disabled={localIsExternalClock}
            onChange={handleTempoChange}
            style={{
              flex: 1,
              height: '4px',
              borderRadius: '2px',
              background: localIsExternalClock 
                ? '#e2e8f0' 
                : `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${((localTempo - 40) / 200) * 100}%, #e2e8f0 ${((localTempo - 40) / 200) * 100}%, #e2e8f0 100%)`,
              appearance: 'none',
              cursor: localIsExternalClock ? 'not-allowed' : 'pointer',
            }}
          />
          <span style={{
            fontSize: '12px',
            fontWeight: '500',
            color: localIsExternalClock ? '#94a3b8' : '#1e293b',
            minWidth: '45px',
            textAlign: 'right',
          }}>
            {localTempo}
          </span>
        </div>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          padding: '4px 8px',
          backgroundColor: localIsExternalClock ? '#dbeafe' : '#f1f5f9',
          borderRadius: '6px',
          border: `1px solid ${localIsExternalClock ? '#93c5fd' : '#e2e8f0'}`,
        }}>
          <input
            type="checkbox"
            id="external-clock-toggle"
            checked={localIsExternalClock}
            onChange={handleExternalClockToggle}
            style={{
              width: '14px',
              height: '14px',
              accentColor: '#3b82f6',
              cursor: 'pointer',
            }}
          />
          <label 
            htmlFor="external-clock-toggle"
            style={{
              fontSize: '11px',
              color: '#475569',
              cursor: 'pointer',
              userSelect: 'none',
            }}
          >
            EXT
          </label>
        </div>
      </div>

      {/* Playback Mode */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '6px 12px',
        backgroundColor: '#f8fafc',
        border: '1px solid #e2e8f0',
        borderRadius: '6px',
      }}>
        <span style={{ fontSize: '12px', color: '#64748b', fontWeight: '500' }}>Mode:</span>
        <select
          value={localPlaybackMode}
          onChange={handlePlaybackModeChange}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            padding: '4px 8px',
            fontSize: '12px',
            backgroundColor: '#ffffff',
            border: '1px solid #d1d5db',
            borderRadius: '4px',
            color: '#374151',
            cursor: 'pointer',
            outline: 'none',
          }}
        >
          <option value="forward">→ Forward</option>
          <option value="reverse">← Reverse</option>
          <option value="ping-pong">↔ Ping-Pong</option>
          <option value="random">⚡ Random</option>
        </select>
      </div>

      {/* Step Grid */}
      <div style={{
        display: 'flex',
        gap: '4px',
        padding: '12px',
        backgroundColor: '#f8fafc',
        border: '1px solid #e2e8f0',
        borderRadius: '8px',
        overflowX: 'auto',
      }}>
        {localSequence.map((step, index) => {
          const isCurrentStep = localIsPlaying && localCurrentStepIndex === index;
          const isSelected = selectedStepIndex === index;
          
          return (
            <div
              key={index}
              onClick={() => setSelectedStepIndex(index)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '4px',
                padding: '6px 4px',
                minWidth: '40px',
                borderRadius: '6px',
                backgroundColor: isCurrentStep 
                  ? '#dbeafe' 
                  : isSelected 
                    ? '#f0f9ff' 
                    : '#ffffff',
                border: isCurrentStep 
                  ? '2px solid #3b82f6' 
                  : isSelected 
                    ? '2px solid #0ea5e9' 
                    : '1px solid #e2e8f0',
                cursor: 'pointer',
                transition: 'all 0.15s',
                boxShadow: isCurrentStep ? '0 2px 4px rgba(59,130,246,0.2)' : '0 1px 2px rgba(0,0,0,0.05)',
                transform: isCurrentStep ? 'scale(1.05)' : 'scale(1)',
              }}
            >
              <span style={{
                fontSize: '10px',
                fontWeight: '600',
                color: isCurrentStep ? '#1e40af' : '#64748b',
              }}>
                {index + 1}
              </span>
              
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleStepToggle(index);
                }}
                style={{
                  width: '20px',
                  height: '20px',
                  borderRadius: '4px',
                  border: 'none',
                  backgroundColor: step.active ? '#3b82f6' : '#e2e8f0',
                  color: '#ffffff',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  transition: 'all 0.15s',
                  boxShadow: step.active ? '0 1px 2px rgba(59,130,246,0.3)' : 'inset 0 1px 2px rgba(0,0,0,0.1)',
                }}
                title={step.active ? 'Step On' : 'Step Off'}
              >
                {step.active ? '●' : ''}
              </button>

              {/* Mini indicators for note and velocity */}
              <div style={{ display: 'flex', gap: '2px', width: '100%' }}>
                <div style={{
                  flex: 1,
                  height: '2px',
                  backgroundColor: '#e2e8f0',
                  borderRadius: '1px',
                  position: 'relative',
                }}>
                  <div style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    height: '100%',
                    width: `${(step.note / 127) * 100}%`,
                    backgroundColor: '#8b5cf6',
                    borderRadius: '1px',
                  }} />
                </div>
                <div style={{
                  flex: 1,
                  height: '2px',
                  backgroundColor: '#e2e8f0',
                  borderRadius: '1px',
                  position: 'relative',
                }}>
                  <div style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    height: '100%',
                    width: `${(step.velocity / 127) * 100}%`,
                    backgroundColor: '#f59e0b',
                    borderRadius: '1px',
                  }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Step Editor Panel */}
      {selectedStep && (
        <div style={{
          padding: '16px',
          backgroundColor: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: '8px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '12px',
          }}>
            <Settings size={16} style={{ color: '#64748b' }} />
            <h4 style={{
              fontSize: '14px',
              fontWeight: '600',
              color: '#1e293b',
              margin: 0,
            }}>
              Step {selectedStepIndex + 1} Settings
            </h4>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            {/* Note */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '4px',
              }}>
                Note (MIDI)
              </label>
              <input
                type="range"
                min="0"
                max="127"
                step="1"
                value={selectedStep.note}
                onChange={(e) => handleParameterChangeForStep(selectedStepIndex, 'note', parseInt(e.target.value, 10))}
                style={{
                  width: '100%',
                  height: '4px',
                  borderRadius: '2px',
                  background: `linear-gradient(to right, #8b5cf6 0%, #8b5cf6 ${(selectedStep.note / 127) * 100}%, #e2e8f0 ${(selectedStep.note / 127) * 100}%, #e2e8f0 100%)`,
                  appearance: 'none',
                  cursor: 'pointer',
                }}
              />
              <div style={{
                fontSize: '11px',
                color: '#64748b',
                textAlign: 'center',
                marginTop: '2px',
              }}>
                {selectedStep.note}
              </div>
            </div>

            {/* Velocity */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '4px',
              }}>
                Velocity
              </label>
              <input
                type="range"
                min="0"
                max="127"
                step="1"
                value={selectedStep.velocity}
                onChange={(e) => handleParameterChangeForStep(selectedStepIndex, 'velocity', parseInt(e.target.value, 10))}
                style={{
                  width: '100%',
                  height: '4px',
                  borderRadius: '2px',
                  background: `linear-gradient(to right, #f59e0b 0%, #f59e0b ${(selectedStep.velocity / 127) * 100}%, #e2e8f0 ${(selectedStep.velocity / 127) * 100}%, #e2e8f0 100%)`,
                  appearance: 'none',
                  cursor: 'pointer',
                }}
              />
              <div style={{
                fontSize: '11px',
                color: '#64748b',
                textAlign: 'center',
                marginTop: '2px',
              }}>
                {selectedStep.velocity}
              </div>
            </div>

            {/* Gate Length */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '4px',
              }}>
                Gate Length
              </label>
              <input
                type="range"
                min="0.01"
                max="1.0"
                step="0.01"
                value={selectedStep.gateLength}
                onChange={(e) => handleParameterChangeForStep(selectedStepIndex, 'gateLength', parseFloat(e.target.value))}
                style={{
                  width: '100%',
                  height: '4px',
                  borderRadius: '2px',
                  background: `linear-gradient(to right, #10b981 0%, #10b981 ${selectedStep.gateLength * 100}%, #e2e8f0 ${selectedStep.gateLength * 100}%, #e2e8f0 100%)`,
                  appearance: 'none',
                  cursor: 'pointer',
                }}
              />
              <div style={{
                fontSize: '11px',
                color: '#64748b',
                textAlign: 'center',
                marginTop: '2px',
              }}>
                {selectedStep.gateLength.toFixed(2)}
              </div>
            </div>

            {/* CV Value */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '4px',
              }}>
                CV Value
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={selectedStep.cvValue}
                onChange={(e) => handleParameterChangeForStep(selectedStepIndex, 'cvValue', parseFloat(e.target.value))}
                style={{
                  width: '100%',
                  height: '4px',
                  borderRadius: '2px',
                  background: `linear-gradient(to right, #ef4444 0%, #ef4444 ${selectedStep.cvValue * 100}%, #e2e8f0 ${selectedStep.cvValue * 100}%, #e2e8f0 100%)`,
                  appearance: 'none',
                  cursor: 'pointer',
                }}
              />
              <div style={{
                fontSize: '11px',
                color: '#64748b',
                textAlign: 'center',
                marginTop: '2px',
              }}>
                {selectedStep.cvValue.toFixed(2)}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

export default StepSequencerVisualizer;
