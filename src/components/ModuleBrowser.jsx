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
    // Oscillators & Sound Sources
    'VCO': { icon: <Waves size={16} />, description: 'Voltage Controlled Oscillator - Generate basic waveforms (sine, saw, square, triangle)' },
    'LFO': { icon: <Waves size={16} />, description: 'Low Frequency Oscillator - Modulation source for creating vibrato, tremolo, and movement' },
    'Noise': { icon: <Radio size={16} />, description: 'White Noise Generator - Random signal source for percussion and texture' },
    'WavetableOsc': { icon: <Waves size={16} />, description: 'Wavetable Oscillator - Morphing between complex waveforms for evolving timbres' },
    'FMSynth': { icon: <Waves size={16} />, description: 'FM Synthesizer - Frequency modulation synthesis for bell-like and metallic sounds' },
    'TB303': { icon: <Waves size={16} />, description: 'TB-303 Emulation - Classic acid bass synthesizer with resonant filter' },
    'KarplusStrong': { icon: <Waves size={16} />, description: 'Karplus-Strong Synthesis - Physical modeling for plucked string sounds' },
    'GranularSynthesis': { icon: <Sparkles size={16} />, description: 'Granular Synthesizer - Break audio into grains for texture and time-stretching' },
    'ChaosOsc': { icon: <Sigma size={16} />, description: 'Lorenz Chaos Oscillator - Organic, unpredictable waveforms using chaos mathematics' },
    'AlphaSynth': { icon: <Sigma size={16} />, description: 'Alpha-Stable Synthesis - Advanced stochastic sound generation' },
    
    // Filters
    'VCF': { icon: <SlidersHorizontal size={16} />, description: 'Voltage Controlled Filter - Shape sound by removing frequencies (low-pass, high-pass)' },
    'LadderFilter': { icon: <SlidersHorizontal size={16} />, description: 'Moog Ladder Filter - Classic analog-style resonant filter with warm character' },
    'FormantFilter': { icon: <SlidersHorizontal size={16} />, description: 'Formant Filter - Vocal-like filtering that emphasizes speech frequencies' },
    'Wavefolder': { icon: <SlidersHorizontal size={16} />, description: 'Wave Folder - Add harmonics by folding waveforms for aggressive distortion' },
    'WasmWavefolder': { icon: <SlidersHorizontal size={16} />, description: 'WASM Wave Folder - High-performance wave folding with WebAssembly' },
    
    // Amplifiers & Dynamics
    'VCA': { icon: <LayoutGrid size={16} />, description: 'Voltage Controlled Amplifier - Control volume and amplitude modulation' },
    'ADSR': { icon: <LayoutGrid size={16} />, description: 'ADSR Envelope - Shape sounds over time (Attack, Decay, Sustain, Release)' },
    'Mixer': { icon: <LayoutGrid size={16} />, description: 'Audio Mixer - Combine multiple audio signals with individual level control' },
    
    // Effects
    'Delay': { icon: <Clock size={16} />, description: 'Digital Delay - Echo and repeat effects with feedback control' },
    'Distortion': { icon: <Radio size={16} />, description: 'Distortion - Add harmonic saturation and overdrive to signals' },
    'ChorusFlanger': { icon: <Waves size={16} />, description: 'Chorus/Flanger - Modulated delay for thickness, movement, and swoosh effects' },
    
    // Sequencers & Timing
    'StepSequencer': { icon: <Keyboard size={16} />, description: 'Step Sequencer - Program rhythmic patterns and melodic sequences' },
    'MultiTrackSequencer': { icon: <Keyboard size={16} />, description: 'Multi-Track Sequencer - Advanced sequencer with multiple independent tracks' },
    'Clock': { icon: <Clock size={16} />, description: 'Master Clock - Synchronize timing across multiple sequencers and modules' },
    
    // Utilities
    'Quantizer': { icon: <LayoutGrid size={16} />, description: 'CV Quantizer - Snap control voltages to musical scales and notes' },
    'Logic': { icon: <Cog size={16} />, description: 'Logic Gates - Boolean operations (AND, OR, NOT) for gate signal processing' },
    'RingModulator': { icon: <Radio size={16} />, description: 'Ring Modulator - Multiply two signals for metallic and bell-like timbres' },
    
    // Analysis & Output
    'Oscilloscope': { icon: <LayoutGrid size={16} />, description: 'Oscilloscope - Visualize audio waveforms in real-time' },
    'SoundOut': { icon: <Radio size={16} />, description: 'Audio Output - Final output to speakers or headphones' },
    
    // Advanced Processing
    'FrFT': { icon: <Sigma size={16} />, description: 'Fractional Fourier Transform - Advanced spectral processing and analysis' },
  };
  return moduleInfoMap[type] || { icon: <Cog size={16} />, description: 'Audio processing module' };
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
