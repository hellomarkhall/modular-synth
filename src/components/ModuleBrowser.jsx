// =========================================================
// === FILE: src/components/ModuleBrowser.jsx (UPDATED) ===
// =========================================================
// This file is updated to include the new Granular Synthesis module.

import React from 'react';
import { Radio, SlidersHorizontal, Waves, Sigma, Cog, LayoutGrid, Keyboard, Clock, Sparkles, X } from 'lucide-react';
// REMOVED IMPORT: The TOUR_STEPS array is no longer used by this component.
// import { TOUR_STEPS } from './TutorialOverlay.jsx';

const getModuleInfo = (type) => {
  const moduleInfoMap = {
    'VCO': { icon: <Radio size={16} />, description: 'Voltage Controlled Oscillator - Generates waveforms' },
    'VCF': { icon: <SlidersHorizontal size={16} />, description: 'Voltage Controlled Filter - Shapes frequency content' },
    'VCA': { icon: <Cog size={16} />, description: 'Voltage Controlled Amplifier - Controls volume' },
    'ADSR': { icon: <Waves size={16} />, description: 'Attack Decay Sustain Release - Envelope generator' },
    'LFO': { icon: <Waves size={16} />, description: 'Low Frequency Oscillator - Modulation source' },
    'Noise': { icon: <Radio size={16} />, description: 'Noise Generator - Random signal source' },
    'Delay': { icon: <Waves size={16} />, description: 'Delay Effect - Echo and feedback' },
    'Distortion': { icon: <Waves size={16} />, description: 'Distortion Effect - Harmonic saturation' },
    'ChorusFlanger': { icon: <Waves size={16} />, description: 'Chorus/Flanger - Modulation effects' },
    'Oscilloscope': { icon: <Cog size={16} />, description: 'Oscilloscope - Visual waveform display' },
    'StepSequencer': { icon: <LayoutGrid size={16} />, description: 'Step Sequencer - Pattern generator' },
    'LadderFilter': { icon: <Waves size={16} />, description: 'Ladder Filter - Moog-style filter' },
    'MultiTrackSequencer': { icon: <LayoutGrid size={16} />, description: 'Multi-track Sequencer - Advanced pattern generator' },
    'Mixer': { icon: <SlidersHorizontal size={16} />, description: 'Mixer - Combine multiple signals' },
    'Wavefolder': { icon: <Waves size={16} />, description: 'Wavefolder - Harmonic distortion' },
    'FMSynth': { icon: <Radio size={16} />, description: 'FM Synthesizer - Frequency modulation synthesis' },
    'WavetableOsc': { icon: <Waves size={16} />, description: 'Wavetable Oscillator - Complex waveform generation' },
    'Clock': { icon: <Cog size={16} />, description: 'Clock - Generates a tempo-synced pulse' },
    'Quantizer': { icon: <Cog size={16} />, description: 'Quantizer - Snaps CV to musical notes' },
    'SoundOut': { icon: <Cog size={16} />, description: 'Audio Output - Final output stage' },
    'KarplusStrong': { icon: <Waves size={16} />, description: 'Karplus-Strong String Synthesis - Plucked string sounds' },
    'FormantFilter': { icon: <SlidersHorizontal size={16} />, description: 'Formant Filter - Creates vowel-like sounds' },
    'TB303': { icon: <Radio size={16} />, description: 'TB-303 Bass Line Synthesizer - Resonant low-pass filter' },
    'Logic': { icon: <Sigma size={16} />, description: 'Logic Module - Performs AND/OR/XOR operations on gate signals' },
    'WasmWavefolder': { icon: <Waves size={16} />, description: 'Wasm Wavefolder - High-performance wavefolder using WebAssembly' },
    'GranularSynthesis': { icon: <Waves size={16} />, description: 'Granular Synthesis - Creates unique textures from audio grains' },
    'FrFT': { icon: <Sigma size={16} />, description: 'Fractional Fourier Transform - Advanced spectral processing' },
    'AlphaSynth': { icon: <Sigma size={16} />, description: 'Alpha-Synthesis - Generates sound in a hybrid time-frequency domain' }, // NEW: Add the AlphaSynth module info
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
          'FrFT', 'AlphaSynth' // NEW: Add the AlphaSynth module to the list
        ].map(type => {
          const { icon, description } = getModuleInfo(type);
          // NEW: AlphaSynth is an AudioWorklet module, so add it here.
          const isAudioWorkletModule = ['Quantizer', 'KarplusStrong', 'WasmWavefolder', 'GranularSynthesis', 'FrFT', 'AlphaSynth'].includes(type);
          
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
