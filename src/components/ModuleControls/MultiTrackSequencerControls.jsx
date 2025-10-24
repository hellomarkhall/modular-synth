import React, { useState, useRef, useEffect, useCallback, memo } from 'react';
import { Play, Pause, Clock, Settings, Layers } from 'lucide-react';

const MultiTrackSequencerControls = memo(({ module, onParameterChange }) => {
  const { tempo, tracks, numTracks, stepsPerTrack } = module;
  const [selectedTrackIndex, setSelectedTrackIndex] = useState(0);
  const [localCurrentStepIndex, setLocalCurrentStepIndex] = useState(-1);
  const [selectedStepIndex, setSelectedStepIndex] = useState(null);
  const animationFrameRef = useRef(null);

  const currentTrackSequence = tracks[selectedTrackIndex].sequence;
  const isPlayingGlobally = module.isPlayingGlobally;

  const handleStepToggle = useCallback((stepIndex) => {
    const newTracks = [...tracks];
    newTracks[selectedTrackIndex].sequence = newTracks[selectedTrackIndex].sequence.map((step, i) =>
      i === stepIndex ? { ...step, active: !step.active } : step
    );
    onParameterChange(module.id, 'tracks', newTracks.map(t => ({ sequence: t.sequence, isPlaying: t.isPlaying })));
    setSelectedStepIndex(stepIndex);
  }, [tracks, selectedTrackIndex, module.id, onParameterChange]);

  const handleTempoChange = useCallback((e) => {
    onParameterChange(module.id, 'tempo', parseFloat(e.target.value));
  }, [module.id, onParameterChange]);

  const handlePlayStop = useCallback(() => {
    onParameterChange(module.id, 'isPlayingGlobally', !isPlayingGlobally);
  }, [module.id, isPlayingGlobally, onParameterChange]);

  useEffect(() => {
    const updateUiStep = () => {
      if (module.isPlayingGlobally && module.currentStepIndex !== localCurrentStepIndex) {
        setLocalCurrentStepIndex(module.currentStepIndex);
      } else if (!module.isPlayingGlobally && localCurrentStepIndex !== -1) {
        setLocalCurrentStepIndex(-1);
      }
      animationFrameRef.current = requestAnimationFrame(updateUiStep);
    };

    animationFrameRef.current = requestAnimationFrame(updateUiStep);

    return () => {
      cancelAnimationFrame(animationFrameRef.current);
    };
  }, [module.isPlayingGlobally, module.currentStepIndex, localCurrentStepIndex, module]);

  const handleParameterChangeForStep = useCallback((paramName, value) => {
    if (selectedStepIndex === null) return;

    const newTracks = [...tracks];
    newTracks[selectedTrackIndex].sequence = newTracks[selectedTrackIndex].sequence.map((step, i) =>
      i === selectedStepIndex ? { ...step, [paramName]: value } : step
    );
    onParameterChange(module.id, 'tracks', newTracks.map(t => ({ sequence: t.sequence, isPlaying: t.isPlaying })));
  }, [tracks, selectedTrackIndex, selectedStepIndex, module.id, onParameterChange]);

  const selectedStep = selectedStepIndex !== null ? currentTrackSequence[selectedStepIndex] : null;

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
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '32px',
            height: '32px',
            borderRadius: '6px',
            border: 'none',
            backgroundColor: isPlayingGlobally ? '#ef4444' : '#22c55e',
            color: '#ffffff',
            cursor: 'pointer',
            transition: 'all 0.2s',
            boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
          }}
          title={isPlayingGlobally ? 'Stop' : 'Play'}
        >
          {isPlayingGlobally ? <Pause size={16} /> : <Play size={16} />}
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flex: 1 }}>
          <Clock size={14} style={{ color: '#64748b' }} />
          <input
            type="range"
            min="40"
            max="240"
            value={tempo}
            onChange={handleTempoChange}
            style={{
              flex: 1,
              height: '4px',
              borderRadius: '2px',
              background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${((tempo - 40) / 200) * 100}%, #e2e8f0 ${((tempo - 40) / 200) * 100}%, #e2e8f0 100%)`,
              appearance: 'none',
              cursor: 'pointer',
            }}
          />
          <span style={{
            fontSize: '12px',
            fontWeight: '500',
            color: '#1e293b',
            minWidth: '45px',
            textAlign: 'right',
          }}>
            {tempo}
          </span>
        </div>
      </div>

      {/* Track Selection */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '6px 12px',
        backgroundColor: '#f8fafc',
        border: '1px solid #e2e8f0',
        borderRadius: '6px',
      }}>
        <Layers size={14} style={{ color: '#64748b' }} />
        <div style={{ display: 'flex', gap: '4px', flex: 1 }}>
          {Array.from({ length: numTracks }).map((_, index) => (
            <button
              key={index}
              onClick={() => {
                setSelectedTrackIndex(index);
                setSelectedStepIndex(null);
              }}
              style={{
                padding: '4px 8px',
                borderRadius: '4px',
                fontSize: '11px',
                fontWeight: '500',
                cursor: 'pointer',
                backgroundColor: selectedTrackIndex === index ? '#3b82f6' : '#ffffff',
                color: selectedTrackIndex === index ? '#ffffff' : '#64748b',
                border: `1px solid ${selectedTrackIndex === index ? '#3b82f6' : '#d1d5db'}`,
                transition: 'all 0.2s',
                minWidth: '32px',
              }}
            >
              {index + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Step Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${Math.min(stepsPerTrack, 8)}, 1fr)`,
        gap: '4px',
        padding: '12px',
        backgroundColor: '#f8fafc',
        border: '1px solid #e2e8f0',
        borderRadius: '8px',
        overflowX: 'auto',
      }}>
        {currentTrackSequence.slice(0, 8).map((step, index) => {
          const isCurrentStep = isPlayingGlobally && localCurrentStepIndex === index;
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
                height: '60px',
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
                  width: '24px',
                  height: '24px',
                  borderRadius: '4px',
                  border: 'none',
                  backgroundColor: step.active ? '#3b82f6' : '#e2e8f0',
                  color: '#ffffff',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  transition: 'all 0.15s',
                  boxShadow: step.active ? '0 1px 2px rgba(59,130,246,0.3)' : 'inset 0 1px 2px rgba(0,0,0,0.1)',
                }}
                title={step.active ? 'Step On' : 'Step Off'}
              >
                {step.active ? '●' : ''}
              </button>

              {/* Mini indicators */}
              <div style={{ display: 'flex', gap: '1px', width: '100%' }}>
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

      {/* Show remaining steps if more than 8 */}
      {stepsPerTrack > 8 && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${stepsPerTrack - 8}, 1fr)`,
          gap: '4px',
          padding: '12px',
          backgroundColor: '#f8fafc',
          border: '1px solid #e2e8f0',
          borderRadius: '8px',
          overflowX: 'auto',
        }}>
          {currentTrackSequence.slice(8).map((step, index) => {
            const actualIndex = index + 8;
            const isCurrentStep = isPlayingGlobally && localCurrentStepIndex === actualIndex;
            const isSelected = selectedStepIndex === actualIndex;
            
            return (
              <div
                key={actualIndex}
                onClick={() => setSelectedStepIndex(actualIndex)}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '6px 4px',
                  minWidth: '40px',
                  height: '60px',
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
                  {actualIndex + 1}
                </span>
                
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleStepToggle(actualIndex);
                  }}
                  style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '4px',
                    border: 'none',
                    backgroundColor: step.active ? '#3b82f6' : '#e2e8f0',
                    color: '#ffffff',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '14px',
                    fontWeight: 'bold',
                    transition: 'all 0.15s',
                    boxShadow: step.active ? '0 1px 2px rgba(59,130,246,0.3)' : 'inset 0 1px 2px rgba(0,0,0,0.1)',
                  }}
                  title={step.active ? 'Step On' : 'Step Off'}
                >
                  {step.active ? '●' : ''}
                </button>

                <div style={{ display: 'flex', gap: '1px', width: '100%' }}>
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
      )}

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
              Track {selectedTrackIndex + 1}, Step {selectedStepIndex + 1}
            </h4>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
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
                onChange={(e) => handleParameterChangeForStep('note', parseInt(e.target.value, 10))}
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
                onChange={(e) => handleParameterChangeForStep('velocity', parseInt(e.target.value, 10))}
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
                onChange={(e) => handleParameterChangeForStep('gateLength', parseFloat(e.target.value))}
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
          </div>
        </div>
      )}
    </div>
  );
});

export default MultiTrackSequencerControls;
