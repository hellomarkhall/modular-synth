// =========================================================
// demoPatches.js (Updated File)
//
// A collection of more complex and well-organized demo patches
// to showcase the synthesizer's capabilities.
// =========================================================

export const demoPatches = [
  {
    id: 'demo-1',
    filename: 'Arpeggiated Pluck Synth',
    description: 'A classic melodic arpeggio using a sequencer, VCO, and ADSR.',
    modules: [
      {
        type: 'StepSequencer',
        id: 'Sequencer_demo_1',
        position: { x: 50, y: 150 },
        parameters: {
          sequence: [60, 64, 67, 72, 67, 64], // C major arpeggio
          steps: 8,
          tempo: 120
        },
        dragHandle: '.custom-drag-handle',
      },
      {
        type: 'VCO',
        id: 'VCO_demo_1',
        position: { x: 300, y: 50 },
        parameters: { waveform: 'sine', frequency: 220, detune: 0 },
        dragHandle: '.custom-drag-handle',
      },
      {
        type: 'ADSR',
        id: 'ADSR_demo_1',
        position: { x: 300, y: 350 },
        parameters: { attack: 0.01, decay: 0.2, sustain: 0.2, release: 0.3 },
        dragHandle: '.custom-drag-handle',
      },
      {
        type: 'LFO',
        id: 'LFO_demo_1',
        position: { x: 50, y: 350 },
        parameters: { waveform: 'sine', frequency: 0.5, gain: 1000 },
        dragHandle: '.custom-drag-handle',
      },
      {
        type: 'VCF',
        id: 'VCF_demo_1',
        position: { x: 450, y: 50 },
        parameters: { type: 'lowpass', frequency: 1500, Q: 2 },
        dragHandle: '.custom-drag-handle',
      },
      {
        type: 'VCA',
        id: 'VCA_demo_1',
        position: { x: 600, y: 150 },
        parameters: { gain: 0.5 },
        dragHandle: '.custom-drag-handle',
      },
      {
        type: 'SoundOut',
        id: 'SoundOut_demo_1',
        position: { x: 800, y: 150 },
        parameters: {},
        dragHandle: '.custom-drag-handle',
      }
    ],
    connections: [
      // Pitch from Sequencer to VCO
      { sourceId: 'Sequencer_demo_1', sourceOutput: 'pitch_cv_out', targetId: 'VCO_demo_1', targetInput: 'frequency_in', color: '#ef4444' },
      // Gate from Sequencer to ADSR
      { sourceId: 'Sequencer_demo_1', sourceOutput: 'gate_out', targetId: 'ADSR_demo_1', targetInput: 'gate_in', color: '#f59e0b' },
      // LFO to VCF frequency modulation
      { sourceId: 'LFO_demo_1', sourceOutput: 'audio_out', targetId: 'VCF_demo_1', targetInput: 'frequency_in', color: '#10b981' },
      // ADSR to VCF frequency modulation
      { sourceId: 'ADSR_demo_1', sourceOutput: 'cv_out', targetId: 'VCF_demo_1', targetInput: 'frequency_in', color: '#3b82f6' },
      // ADSR to VCA gain control
      { sourceId: 'ADSR_demo_1', sourceOutput: 'cv_out', targetId: 'VCA_demo_1', targetInput: 'gain_in', color: '#3b82f6' },
      // VCO audio to VCF audio in
      { sourceId: 'VCO_demo_1', sourceOutput: 'audio_out', targetId: 'VCF_demo_1', targetInput: 'audio_in', color: '#ef4444' },
      // VCF audio to VCA audio in
      { sourceId: 'VCF_demo_1', sourceOutput: 'audio_out', targetId: 'VCA_demo_1', targetInput: 'audio_in', color: '#f59e0b' },
      // Final audio out
      { sourceId: 'VCA_demo_1', sourceOutput: 'audio_out', targetId: 'SoundOut_demo_1', targetInput: 'audio_in', color: '#10b981' },
    ]
  },
  {
    id: 'demo-2',
    filename: 'Deep Dubstep Bass',
    description: 'A growling, wobbling bass sound with LFO modulation and wavefolding.',
    modules: [
        {
            type: 'VCO',
            id: 'VCO_demo_2',
            position: { x: 50, y: 100 },
            parameters: { waveform: 'square', frequency: 55, detune: 0 },
            dragHandle: '.custom-drag-handle',
        },
        {
            type: 'VCF',
            id: 'VCF_demo_2',
            position: { x: 250, y: 100 },
            parameters: { type: 'lowpass', frequency: 1500, Q: 8 },
            dragHandle: '.custom-drag-handle',
        },
        {
            type: 'LFO',
            id: 'LFO_demo_2',
            position: { x: 250, y: 300 },
            parameters: { waveform: 'sine', frequency: 5, gain: 200 },
            dragHandle: '.custom-drag-handle',
        },
        {
            type: 'RingModulator',
            id: 'RingModulator_demo_2',
            position: { x: 450, y: 100 },
            parameters: { frequency: 100 },
            dragHandle: '.custom-drag-handle',
        },
        {
            type: 'Distortion',
            id: 'Distortion_demo_2',
            position: { x: 600, y: 100 },
            parameters: { curve_amount: 10 },
            dragHandle: '.custom-drag-handle',
        },
        {
            type: 'SoundOut',
            id: 'SoundOut_demo_2',
            position: { x: 800, y: 100 },
            parameters: {},
            dragHandle: '.custom-drag-handle',
        }
    ],
    connections: [
        // VCO audio to VCF audio in
        { sourceId: 'VCO_demo_2', sourceOutput: 'audio_out', targetId: 'VCF_demo_2', targetInput: 'audio_in', color: '#ef4444' },
        // LFO audio to VCF Frequency modulation
        { sourceId: 'LFO_demo_2', sourceOutput: 'audio_out', targetId: 'VCF_demo_2', targetInput: 'frequency_in', color: '#f59e0b' },
        // VCF audio to Ring Modulator
        { sourceId: 'VCF_demo_2', sourceOutput: 'audio_out', targetId: 'RingModulator_demo_2', targetInput: 'audio_in_1', color: '#3b82f6' },
        // Connect the original VCO as the second input for the ring modulator
        { sourceId: 'VCO_demo_2', sourceOutput: 'audio_out', targetId: 'RingModulator_demo_2', targetInput: 'audio_in_2', color: '#ef4444' },
        // Ring Modulator audio to Distortion
        { sourceId: 'RingModulator_demo_2', sourceOutput: 'audio_out', targetId: 'Distortion_demo_2', targetInput: 'audio_in', color: '#10b981' },
        // Final audio out
        { sourceId: 'Distortion_demo_2', sourceOutput: 'audio_out', targetId: 'SoundOut_demo_2', targetInput: 'audio_in', color: '#10b981' },
    ]
  },
  {
    id: 'demo-3',
    filename: 'Ethereal Pad',
    description: 'A lush, evolving pad sound using a wavetable oscillator and chorus effect.',
    modules: [
        {
            type: 'WavetableOsc',
            id: 'Wavetable_demo_3',
            position: { x: 50, y: 150 },
            parameters: { frequency: 110 },
            dragHandle: '.custom-drag-handle',
        },
        {
            type: 'ADSR',
            id: 'ADSR_demo_3',
            position: { x: 50, y: 300 },
            parameters: { attack: 1.5, decay: 0.5, sustain: 0.5, release: 2.0 },
            dragHandle: '.custom-drag-handle',
        },
        {
            type: 'VCA',
            id: 'VCA_demo_3',
            position: { x: 300, y: 150 },
            parameters: { gain: 0.5 },
            dragHandle: '.custom-drag-handle',
        },
        {
            type: 'ChorusFlanger',
            id: 'Chorus_demo_3',
            position: { x: 500, y: 150 },
            parameters: { feedback: 0.2, wet: 0.5, rate: 0.2 },
            dragHandle: '.custom-drag-handle',
        },
        {
            type: 'Delay',
            id: 'Delay_demo_3',
            position: { x: 650, y: 150 },
            parameters: { delay_time: 0.4, feedback: 0.5, wet: 0.3 },
            dragHandle: '.custom-drag-handle',
        },
        {
            type: 'SoundOut',
            id: 'SoundOut_demo_3',
            position: { x: 850, y: 150 },
            parameters: {},
            dragHandle: '.custom-drag-handle',
        }
    ],
    connections: [
        { sourceId: 'Wavetable_demo_3', sourceOutput: 'audio_out', targetId: 'VCA_demo_3', targetInput: 'audio_in', color: '#ef4444' },
        { sourceId: 'ADSR_demo_3', sourceOutput: 'cv_out', targetId: 'VCA_demo_3', targetInput: 'gain_in', color: '#f59e0b' },
        { sourceId: 'VCA_demo_3', sourceOutput: 'audio_out', targetId: 'Chorus_demo_3', targetInput: 'audio_in', color: '#3b82f6' },
        { sourceId: 'Chorus_demo_3', sourceOutput: 'audio_out', targetId: 'Delay_demo_3', targetInput: 'audio_in', color: '#10b981' },
        { sourceId: 'Delay_demo_3', sourceOutput: 'audio_out', targetId: 'SoundOut_demo_3', targetInput: 'audio_in', color: '#10b981' },
    ]
  },
];
