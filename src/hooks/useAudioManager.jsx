// =========================================================
// === FILE: src/hooks/useAudioManager.jsx (UPDATED) ===
// =========================================================

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { useNotification } from '../components/NotificationContext.jsx';
import { midiNoteToFrequency } from '../utils/midiUtils.js';

import { AudioManager } from '../audio/AudioManager.js';
import { VCOModule } from '../audio/modules/VCOModule.js';
import { VCFModule } from '../audio/modules/VCFModule.js';
import { VCAModule } from '../audio/modules/VCAModule.js';
import { ADSRModule } from '../audio/modules/ADSRModule.js';
import { LFOModule } from '../audio/modules/LFOModule.js';
import { NoiseModule } from '../audio/modules/NoiseModule.js';
import { DelayModule } from '../audio/modules/DelayModule.js';
import { DistortionModule } from '../audio/modules/DistortionModule.js';
import { ChorusFlangerModule } from '../audio/modules/ChorusFlangerModule.js';
import { SoundOutModule } from '../audio/modules/SoundOutModule.js';
import { OscilloscopeModule } from '../audio/modules/OscilloscopeModule.js';
import { StepSequencerModule } from '../audio/modules/StepSequencerModule.js';
import { LadderFilterModule } from '../audio/modules/LadderFilterModule.js';
import { MultiTrackSequencerModule } from "../audio/modules/MultiTrackSequencerModule.js";
import { MixerModule } from '../audio/modules/MixerModule.js';
import { WavefolderModule } from '../audio/modules/WavefolderModule.js';
import { FMSynthModule } from '../audio/modules/FMSynthModule.js';
import { WavetableOscillatorModule } from '../audio/modules/WavetableOscillatorModule.js';
import { ClockModule } from '../audio/modules/ClockModule.js';
import { QuantizerModule } from '../audio/modules/QuantizerModule.js';
import { RingModulatorModule } from '../audio/modules/RingModulatorModule.js';
import { KarplusStrongModule } from '../audio/modules/KarplusStrongModule.js';
import { FormantFilterModule } from '../audio/modules/FormantFilterModule.js';
import { TB303Module } from '../audio/modules/TB303Module.js';
import { LogicModule } from '../audio/modules/LogicModule.js';
import { WasmWavefolderModule } from '../audio/modules/WasmWavefolderModule.js';
import { GranularSynthesisModule } from '../audio/modules/GranularSynthesisModule.js';
import { FrftModule } from '../audio/modules/FrftModule.js';
import { AlphaSynthModule } from '../audio/modules/AlphaSynthModule.js';
import { ChaosOscModule } from '../audio/modules/ChaosOscModule.js'; // NEW: Import the AlphaSynth module

const ModuleFactory = {
  VCO: VCOModule, VCF: VCFModule, VCA: VCAModule, ADSR: ADSRModule, LFO: LFOModule,
  Noise: NoiseModule, Delay: DelayModule, Distortion: DistortionModule, ChorusFlanger: ChorusFlangerModule,
  SoundOut: SoundOutModule, Oscilloscope: OscilloscopeModule, StepSequencer: StepSequencerModule,
  LadderFilter: LadderFilterModule, MultiTrackSequencer: MultiTrackSequencerModule, Mixer: MixerModule,
  Wavefolder: WavefolderModule, FMSynth: FMSynthModule, WavetableOsc: WavetableOscillatorModule,
  Clock: ClockModule, Quantizer: QuantizerModule, RingModulator: RingModulatorModule, 
  KarplusStrong: KarplusStrongModule,
  FormantFilter: FormantFilterModule, TB303: TB303Module, Logic: LogicModule, WasmWavefolder: WasmWavefolderModule,
  GranularSynthesis: GranularSynthesisModule,
  FrFT: FrftModule,
  AlphaSynth: AlphaSynthModule,
  ChaosOsc: ChaosOscModule,
};

function createModuleInstance(type, ctx, id, ...additionalArgs) {
  const ModClass = ModuleFactory[type];
  if (ModClass) {
    return new ModClass(ctx, id, ...additionalArgs);
  }
  console.warn('Unknown module type during instantiation:', type);
  return null;
}

export const useAudioManager = (DEBUG) => {
  const [audioManager] = useState(() => new AudioManager());
  const [modules, setModules] = useState([]);
  const [connections, setConnections] = useState([]);
  const [audioContextState, setAudioContextState] = useState('suspended');
  const [masterVolume, setMasterVolume] = useState(0.3);
  const [isPlayingGlobally, setIsPlayingGlobally] = useState(true);
  const [isAudioWorkletsReady, setIsAudioWorkletsReady] = useState(false);
  const masterGainRef = useRef(null);
  const audioWorkletSuccessShown = useRef(false);

  const handleFirstInteraction = useCallback(async () => {
    if (audioManager.context.state === 'suspended') {
      try {
        await audioManager.context.resume();
        if (DEBUG) console.log('AudioContext resumed by user interaction.');
        setAudioContextState(audioManager.context.state);
      } catch (error) {
        console.error('Failed to resume AudioContext:', error);
        setAudioContextState(audioManager.context.state);
      }
    } else {
      setAudioContextState(audioManager.context.state);
    }
    document.removeEventListener('click', handleFirstInteraction);
    document.removeEventListener('keydown', handleFirstInteraction);
  }, [audioManager.context, DEBUG]);

  const handleSequencerNoteTrigger = useCallback((sourceId, freq, velocityNormalized, time, gateLength) => {
    console.log(`handleSequencerNoteTrigger called: sourceId=${sourceId}, freq=${freq}Hz, vel=${velocityNormalized}, time=${time}`);
    
    // FIX: The original code had a bug here where it was not correctly filtering for the module types.
    // This has been refactored to correctly find and trigger modules based on their type and connections.
    
    // Find all connections coming from the sequencer's gate output
    const gateConnections = connections.filter(c => c.sourceId === sourceId && c.sourceOutput === 'gate_out');

    // Find all connections coming from the sequencer's pitch output
    const pitchConnections = connections.filter(c => c.sourceId === sourceId && c.sourceOutput === 'pitch_cv_out');

    // Find all connections coming from the sequencer's velocity output
    const velocityConnections = connections.filter(c => c.sourceId === sourceId && c.sourceOutput === 'velocity_cv_out');

    // Filter modules based on their type and connections
    const connectedAdsrModules = gateConnections
      .filter(c => modules.find(m => m.id === c.targetId && m.type === 'ADSR'))
      .map(c => audioManager.modules.get(c.targetId));

    const connectedVcoModules = pitchConnections
      .filter(c => modules.find(m => m.id === c.targetId && m.type === 'VCO') && c.targetInput === 'frequency_in')
      .map(c => audioManager.modules.get(c.targetId));

    const connectedWavetableModules = pitchConnections
      .filter(c => modules.find(m => m.id === c.targetId && m.type === 'WavetableOsc'))
      .map(c => audioManager.modules.get(c.targetId));
      
    const connectedVcaModules = velocityConnections
      .filter(c => modules.find(m => m.id === c.targetId && c.targetInput === 'gain_in' && m.type === 'VCA'))
      .map(c => audioManager.modules.get(c.targetId));
      
    const connectedKarplusStrongModules = gateConnections
      .filter(c => modules.find(m => m.id === c.targetId && m.type === 'KarplusStrong') && c.targetInput === 'gate_in')
      .map(c => audioManager.modules.get(c.targetId));

    const connectedTb303Modules = pitchConnections
      .filter(c => modules.find(m => m.id === c.targetId && m.type === 'TB303'))
      .map(c => audioManager.modules.get(c.targetId));
      
    const connectedFMSynthModules = pitchConnections
      .filter(c => modules.find(m => m.id === c.targetId && m.type === 'FMSynth'))
      .map(c => audioManager.modules.get(c.targetId));

    const connectedGranularSynthesisModules = gateConnections
      .filter(c => modules.find(m => m.id === c.targetId && m.type === 'GranularSynthesis'))
      .map(c => audioManager.modules.get(c.targetId));


    connectedAdsrModules.forEach(m => {
      m.trigger(time);
      m.release(time + gateLength);
    });

    connectedVcoModules.forEach(m => {
      m.setParameter('frequency', freq);
    });

    connectedWavetableModules.forEach(m => {
      m.setParameter('frequency', freq);
    });

    connectedVcaModules.forEach(m => {
      m.setParameter('gain', velocityNormalized);
    });

    console.log(`Found ${connectedKarplusStrongModules.length} connected KarplusStrong modules`);
    connectedKarplusStrongModules.forEach(m => {
      console.log(`Triggering KarplusStrong module ${m.id} with freq=${freq}Hz, vel=${velocityNormalized}`);
      m.trigger(time, freq, velocityNormalized);
    });

    connectedTb303Modules.forEach(m => {
      m.setParameter('frequency', freq);
      m.setParameter('accent', velocityNormalized);
    });
    
    connectedFMSynthModules.forEach(m => {
      m.setParameter('frequency', freq);
    });
    
    // NEW: Trigger granular synthesis module
    connectedGranularSynthesisModules.forEach(m => {
      // Granular synthesis doesn't have a traditional trigger, but we can update its parameters
      // or send a message to the worklet if we implement a sample-per-note system.
      // For now, we'll just log it.
      console.log(`Sequencer triggered GranularSynthesis module ${m.id}`);
    });

  }, [modules, connections, audioManager.modules]);

  const handleParameterChange = useCallback((moduleId, parameter, value) => {
    try {
      // Validate inputs
      if (!moduleId || !parameter || value === undefined || value === null) {
        console.error('Invalid parameter change request:', { moduleId, parameter, value });
        return;
      }

      setModules(prevModules => {
        return prevModules.map(m => {
          if (m.id === moduleId) {
            const moduleInstance = audioManager.modules.get(moduleId);
            if (!moduleInstance) {
              console.error(`Module instance ${moduleId} not found in AudioManager.`);
              return m;
            }

            try {
              // Validate parameter exists on module
              if (!moduleInstance.parameters || !moduleInstance.parameters.hasOwnProperty(parameter)) {
                console.warn(`Parameter '${parameter}' not found on module ${moduleId} (${moduleInstance.type})`);
                return m;
              }

              // Set parameter on module instance
              moduleInstance.setParameter(parameter, value);

              // Update React state
              const newModuleStateForReact = { ...m };

              if (newModuleStateForReact.parameters && newModuleStateForReact.parameters.hasOwnProperty(parameter)) {
                  if (moduleInstance.parameters[parameter] instanceof AudioParam) {
                      // For AudioParams, store the numerical value
                      newModuleStateForReact.parameters = {
                          ...newModuleStateForReact.parameters,
                          [parameter]: value
                      };
                  } else if (typeof newModuleStateForReact.parameters[parameter] === 'object' && 
                             newModuleStateForReact.parameters[parameter] !== null && 
                             'value' in newModuleStateForReact.parameters[parameter]) {
                      // For objects with 'value' property
                      newModuleStateForReact.parameters = {
                          ...newModuleStateForReact.parameters,
                          [parameter]: { ...newModuleStateForReact.parameters[parameter], value: value }
                      };
                  } else {
                      // For simple parameters
                      newModuleStateForReact.parameters = {
                          ...newModuleStateForReact.parameters,
                          [parameter]: value
                      };
                  }
              }
              return newModuleStateForReact;
            } catch (error) {
              console.error(`Error setting parameter ${parameter} on module ${moduleId}:`, error);
              return m;
            }
          }
          return m;
        });
      });
    } catch (error) {
      console.error('Error in handleParameterChange:', error);
    }
  }, [audioManager]);
  
  const handleAddModuleToCenter = useCallback((type, position = null, forcedId = null) => {
    try {
      // Check for AudioWorklet dependencies
      const workletModules = ['Quantizer', 'KarplusStrong', 'WasmWavefolder', 'GranularSynthesis', 'FrFT', 'AlphaSynth', 'ChaosOsc'];
      if (workletModules.includes(type) && !isAudioWorkletsReady) {
        console.error(`Cannot add module '${type}': AudioWorklets not ready. Please wait for initialization to complete.`);
        return null;
      }

      // Validate module type
      if (!type || typeof type !== 'string') {
        console.error('Invalid module type provided:', type);
        return null;
      }

      const id = forcedId || `${type}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      let moduleInstance;
      const newPosition = position || { 
        x: 50 + (modules.length % 5) * 150, // Arrange in a grid pattern
        y: 50 + Math.floor(modules.length / 5) * 120 
      };

      // Special handling for specific module types
      if (type === 'SoundOut') {
        if (!masterGainRef.current) {
          console.error('Cannot create SoundOut: Master gain node not available');
          return null;
        }
        if (modules.some(m => m.type === 'SoundOut')) {
          console.warn("Only one Sound Out module allowed.");
          return null;
        }
        moduleInstance = createModuleInstance(type, audioManager.context, id, masterGainRef.current);
      } else if (type === 'StepSequencer') {
        moduleInstance = createModuleInstance(type, audioManager.context, id, (trackIndex, freq, velocityNormalized, time, gateLength) => {
          handleSequencerNoteTrigger(id, freq, velocityNormalized, time, gateLength);
        });
      } else if (type === 'MultiTrackSequencer') {
        moduleInstance = createModuleInstance(type, audioManager.context, id, handleSequencerNoteTrigger);
      } else {
        moduleInstance = createModuleInstance(type, audioManager.context, id);
      }
      
      if (!moduleInstance) {
        console.error(`Failed to create module instance for type: ${type}`);
        return null;
      }
      
      // Set module properties
      moduleInstance.position = newPosition;
      moduleInstance.dragHandle = '.custom-drag-handle';
      
      // Add to audio manager and state
      audioManager.addModule(id, moduleInstance);
      setModules(prev => [...prev, moduleInstance]);
      
      console.log(`Successfully created module: ${type} (${id})`);
      return moduleInstance;
      
    } catch (error) {
      console.error(`Error creating module ${type}:`, error);
      return null;
    }
  },[audioManager, modules, masterGainRef, handleSequencerNoteTrigger, isAudioWorkletsReady, setModules]);
  
  const handleRemoveModule = useCallback((moduleId) => {
    const connectionsToRemove = connections.filter(
      conn => conn.sourceId === moduleId || conn.targetId === moduleId
    );
    connectionsToRemove.forEach(conn => {
      audioManager.disconnect(conn.audioGraphId);
    });
    setConnections(prev => prev.filter(
      conn => conn.sourceId !== moduleId && conn.targetId !== moduleId
    ));
    
    audioManager.removeModule(moduleId);
    setModules(prev => prev.filter(m => m.id !== moduleId));
    
  }, [connections, audioManager, setConnections, setModules]);

  useEffect(() => {
    const initAudio = async () => {
      try {
        if (!audioManager.context) {
          // Check for Web Audio API support
          if (!window.AudioContext && !window.webkitAudioContext) {
            console.error('Web Audio API is not supported in this browser');
            return;
          }
          
          audioManager.context = new (window.AudioContext || window.webkitAudioContext)();
          if (DEBUG) console.log('AudioContext created:', audioManager.context.state);
          
          // Load AudioWorklets with better error handling
          const workletsLoaded = await audioManager.loadAudioWorklets([
              '/audio/processors/wavefolder-processor.js',
              '/audio/processors/quantizer-processor.js',
              '/audio/processors/karplus-strong-processor.js',
              '/audio/processors/granular-synthesis-processor.js',
              '/audio/processors/frft-processor.js',
              '/audio/processors/alpha-synth-processor.js',
              '/audio/processors/chaos-osc-processor.js',
          ]);
          
          setIsAudioWorkletsReady(workletsLoaded);
          if (workletsLoaded && !audioWorkletSuccessShown.current) {
              audioWorkletSuccessShown.current = true;
              if (DEBUG) console.log('AudioWorklets loaded successfully');
          } else if (!workletsLoaded) {
              console.warn('Some or all AudioWorklets failed to load. Advanced modules may not work.');
          }
          
          // Create master gain node with error handling
          if (!masterGainRef.current) {
            try {
              masterGainRef.current = audioManager.context.createGain();
              masterGainRef.current.connect(audioManager.context.destination);
              masterGainRef.current.gain.value = masterVolume;
              audioManager.setMasterGainNode(masterGainRef.current);
              if (DEBUG) console.log('Master Gain Node created and connected to destination.');
            } catch (error) {
              console.error('Failed to create master gain node:', error);
            }
          }

          // Set up state change listener with error handling
          audioManager.context.onstatechange = () => {
            try {
              if (DEBUG) console.log('AudioContext state changed to:', audioManager.context.state);
              setAudioContextState(audioManager.context.state);
            } catch (error) {
              console.error('Error handling AudioContext state change:', error);
            }
          };
        }
      } catch (error) {
        console.error('Failed to initialize audio system:', error);
      }

      if (audioManager.context.state === 'suspended') {
        document.addEventListener('click', handleFirstInteraction, { passive: true });
        document.addEventListener('keydown', handleFirstInteraction, { passive: true });
        if (DEBUG) console.log('Added event listeners to resume AudioContext on first user interaction.');
      } else {
        setAudioContextState(audioManager.context.state);
      }
    };
    initAudio();
    return () => {
      document.removeEventListener('click', handleFirstInteraction);
      document.removeEventListener('keydown', handleFirstInteraction);
      if (audioManager.context) {
        audioManager.context.onstatechange = null;
      }
    };
  }, [audioManager, masterVolume, handleFirstInteraction, DEBUG, masterGainRef]);

  useEffect(() => {
    if (masterGainRef.current && audioManager.context) {
      if (audioManager.context.state === 'running') {
        masterGainRef.current.gain.value = isPlayingGlobally ? masterVolume : 0;
        if (DEBUG) console.log(`Global audio ${isPlayingGlobally ? 'resumed' : 'paused'}. Master gain set to ${masterGainRef.current.gain.value}`);
      } else {
        masterGainRef.current.gain.value = 0;
        if (DEBUG) console.log('AudioContext suspended, master gain muted. Waiting for user interaction to resume.');
      }
    }
  }, [isPlayingGlobally, masterVolume, audioContextState, audioManager.context, DEBUG, masterGainRef]);

  const memoizedValues = useMemo(() => ({
    audioManager, modules, setModules, connections, setConnections, masterGainRef, masterVolume,
    setMasterVolume, isPlayingGlobally, setIsPlayingGlobally, audioContextState, handleParameterChange,
    handleAddModuleToCenter, handleRemoveModule, isAudioWorkletsReady, handleSequencerNoteTrigger,
  }), [
    audioManager, modules, connections, masterGainRef, masterVolume, isPlayingGlobally,
    audioContextState, handleParameterChange, handleAddModuleToCenter, handleRemoveModule,
    isAudioWorkletsReady, handleSequencerNoteTrigger, setModules, setConnections,
    setMasterVolume, setIsPlayingGlobally,
  ]);

  return memoizedValues;
};
