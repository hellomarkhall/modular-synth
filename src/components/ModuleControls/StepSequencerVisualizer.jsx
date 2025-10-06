// =========================================================
// src/components/ModuleControls/StepSequencerVisualizer.jsx
// REFACTORED: Final horizontal layout with added controls for new features
// =========================================================
import React, { useState, useRef, useEffect, useCallback, memo } from 'react';
import { Play, Pause } from 'lucide-react';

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

  const selectedStep = selectedStepIndex !== null ? localSequence[selectedStepIndex] : null;

  return (
    <div className="flex flex-col space-y-4">
      {/* Global Controls: Play/Stop, Tempo, External Clock */}
      <div className="flex justify-between items-center space-x-4">
        <div className="flex items-center space-x-3">
          <button
            onClick={handlePlayStop}
            disabled={localIsExternalClock}
            className={`px-4 py-2 rounded-lg text-white font-semibold transition-colors duration-200 shadow-md ${
              localIsExternalClock
                ? 'bg-gray-400 cursor-not-allowed'
                : localIsPlaying
                ? 'bg-red-500 hover:bg-red-600'
                : 'bg-green-500 hover:bg-green-600'
            }`}
          >
            {localIsPlaying ? <Pause size={18} /> : <Play size={18} />}
          </button>
          
          <div className="flex items-center space-x-2 flex-grow">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Tempo:</label>
            <input
              type="range"
              min="40"
              max="240"
              value={localTempo} 
              disabled={localIsExternalClock}
              onChange={handleTempoChange}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
            />
            <span className="text-sm font-semibold text-gray-900 dark:text-gray-100 w-12 text-right">
              {localTempo} BPM
            </span>
          </div>
        </div>
        
        <div className="flex items-center space-x-2 flex-shrink-0">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300" htmlFor="external-clock-toggle">
            Ext. Clock
          </label>
          <input 
            type="checkbox"
            id="external-clock-toggle"
            checked={localIsExternalClock}
            onChange={handleExternalClockToggle}
            className="w-4 h-4 rounded cursor-pointer text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
          />
        </div>
      </div>
      
      {/* Playback Mode Selector */}
      <div className="flex items-center space-x-2">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Playback Mode:</label>
        <select
          value={localPlaybackMode}
          onChange={handlePlaybackModeChange}
          className="rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100"
          style={{ padding: '4px 8px' }}
        >
          <option value="forward">Forward</option>
          <option value="reverse">Reverse</option>
          <option value="ping-pong">Ping-Pong</option>
          <option value="random">Random</option>
        </select>
      </div>

      {/* Main Sequencer Grid Container (Horizontal Layout) */}
      <div className="flex overflow-x-auto p-2 space-x-2 bg-gray-100 dark:bg-gray-900 rounded-lg shadow-inner">
        {localSequence.map((step, index) => (
          <div
            key={index}
            className={`
              flex flex-col items-center p-2 rounded-lg transition-colors duration-100 cursor-pointer
              min-w-[70px] max-w-[70px]
              ${(localIsPlaying && localCurrentStepIndex === index) ? 'bg-indigo-300 dark:bg-indigo-700 scale-105 shadow-lg' : 'bg-gray-200 dark:bg-gray-800'}
              ${(localCurrentStepIndex === index || selectedStepIndex === index) ? 'border-2 border-indigo-500' : 'border border-gray-300 dark:border-gray-700'}
            `}
            style={{flexShrink: 0}}
            onClick={() => setSelectedStepIndex(index)}
          >
            {/* Top row: step number and button */}
            <div className={`flex items-center justify-between w-full mb-2 ${localCurrentStepIndex === index ? 'text-indigo-800 dark:text-indigo-200' : 'text-gray-600 dark:text-gray-400'}`}>
              <span className="text-xs font-semibold">{index + 1}</span>
              <button
                onClick={(e) => { e.stopPropagation(); handleStepToggle(index); }}
                className={`w-5 h-5 rounded-md flex items-center justify-center text-white text-xs font-bold transition-colors duration-100 shadow-inner
                  ${step.active ? 'bg-indigo-500' : 'bg-gray-400 dark:bg-gray-600'}
                `}
                title={step.active ? 'Step On' : 'Step Off'}
              >
                {step.active ? '●' : '○'}
              </button>
            </div>
            
            {/* Bottom row: vertical sliders, side-by-side */}
            <div className="flex space-x-2 w-full mt-2">
              {/* Note slider (Vertical) */}
              <div className="flex flex-col items-center flex-1">
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Note</label>
                <input
                  type="range"
                  min="0"
                  max="127"
                  step="1"
                  value={step.note}
                  onChange={(e) => handleParameterChangeForStep(index, 'note', parseInt(e.target.value, 10))}
                  className="w-2 h-16 bg-gray-300 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer transform rotate-180"
                  style={{ writingMode: 'bt-lr' }}
                />
              </div>
              
              {/* Velocity slider (Vertical) */}
              <div className="flex flex-col items-center flex-1">
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Vel</label>
                <input
                  type="range"
                  min="0"
                  max="127"
                  step="1"
                  value={step.velocity}
                  onChange={(e) => handleParameterChangeForStep(index, 'velocity', parseInt(e.target.value, 10))}
                  className="w-2 h-16 bg-gray-300 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer transform rotate-180"
                  style={{ writingMode: 'bt-lr' }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Per-step parameter editor */}
      {selectedStep && (
        <div className="mt-4 p-4 bg-gray-200 dark:bg-gray-800 rounded-lg shadow-inner">
          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Edit Step {selectedStepIndex + 1}</h4>
          <div className="flex flex-col space-y-2">
            {/* Gate Length */}
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Gate Length</label>
              <input
                type="range"
                min="0.01"
                max="1.0"
                step="0.01"
                value={selectedStep.gateLength}
                onChange={(e) => handleParameterChangeForStep(selectedStepIndex, 'gateLength', parseFloat(e.target.value))}
                className="w-full h-2 bg-gray-300 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
              />
              <span className="text-xs text-gray-600 dark:text-gray-400">{selectedStep.gateLength.toFixed(2)}</span>
            </div>
            {/* CV Value */}
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">CV Value</label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={selectedStep.cvValue}
                onChange={(e) => handleParameterChangeForStep(selectedStepIndex, 'cvValue', parseFloat(e.target.value))}
                className="w-full h-2 bg-gray-300 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
              />
              <span className="text-xs text-gray-600 dark:text-gray-400">{selectedStep.cvValue.toFixed(2)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

export default StepSequencerVisualizer;
