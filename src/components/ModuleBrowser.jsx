// =========================================================
// === FILE: src/components/ModuleBrowser.jsx (UPDATED) ===
// =========================================================
// This file is updated to include the new Granular Synthesis module.

import React from 'react';
import {Clock, Cog, Keyboard, LayoutGrid, Radio, Sigma, SlidersHorizontal, Sparkles, Waves, X} from 'lucide-react';
// REMOVED IMPORT: The TOUR_STEPS array is no longer used by this component.
// import { TOUR_STEPS } from './TutorialOverlay.jsx';

const getModuleInfo = (type) => {
  const moduleInfoMap = {
    'FrFT': { icon: <Sigma size={16} />, description: 'Fractional Fourier Transform - Advanced spectral processing' },
    'ChaosOsc': { icon: <Sigma size={16} />, description: 'Lorenz chaos oscillator (WASM) — organic drones & textures' },
    'AlphaSynth': { icon: <Sigma size={16} />, description: 'Alpha-Synthesis - α-stable generator' },
  };
  return moduleInfoMap[type] || { icon: <Cog size={16} />, description: 'Unknown module type' };
};

const ModuleBrowser = ({ onAddModuleToCenter, isTutorialActive, tutorial, isAudioWorkletsReady }) => {
  return (
    <div style={{marginBottom: '32px', padding: '16px', backgroundColor: '#fff', borderRadius: '5px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06)', border: '1px solid #e5e7eb'}}>
      <h2 style={{fontSize: '1.125rem', fontWeight: '600', color: '#1f2937', fontFamily: 'Poppins, sans-serif', marginBottom: '16px'}}>Add New Modules</h2>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: '12px'}}>
        {[
          'VCO', 'VCF', 'VCA', 'ADSR', 'LFO', 'Noise', 'Delay', 'Distortion', 'ChorusFlanger',
          'Oscilloscope', 'StepSequencer', 'SoundOut', 'LadderFilter', 'MultiTrackSequencer',
          'Mixer', 'Wavefolder', 'FMSynth', 'WavetableOsc', 'Clock', 'Quantizer',
          'KarplusStrong', 'FormantFilter', 'TB303', 'Logic', 'WasmWavefolder', 'GranularSynthesis',
          'FrFT', 'ChaosOsc', 'AlphaSynth' // NEW: Add the AlphaSynth module to the list
        ].map(type => {
          const { icon, description } = getModuleInfo(type);
          // NEW: AlphaSynth is an AudioWorklet module, so add it here.
          const isAudioWorkletModule = ['Quantizer', 'KarplusStrong', 'WasmWavefolder', 'GranularSynthesis', 'FrFT', 'ChaosOsc', 'AlphaSynth'].includes(type);
          
          return (
            <button
              key={type}
              id={`add-${type}-button`}
              onClick={() => onAddModuleToCenter(type)}
              title={description}
              disabled={isTutorialActive || (isAudioWorkletModule && !isAudioWorkletsReady)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                border: '1px solid #d1d5db',
                backgroundColor: (isAudioWorkletModule && !isAudioWorkletsReady) ? '#f3f4f6' : '#fff',
                cursor: (isAudioWorkletModule && !isAudioWorkletsReady) ? 'not-allowed' : 'pointer',
                transition: 'background-color 0.2s',
                padding: '8px 16px',
                borderRadius: '5px',
                fontSize: '0.8rem',
                fontWeight: '500',
                boxShadow: '0 1px 2px 0 rgba(0,0,0,0.05)',
                opacity: (isAudioWorkletModule && !isAudioWorkletsReady) ? 0.5 : 1,
                pointerEvents: (isAudioWorkletModule && !isAudioWorkletsReady) ? 'none' : 'auto',
              }}
            >
              {type}
              {icon}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default ModuleBrowser;
