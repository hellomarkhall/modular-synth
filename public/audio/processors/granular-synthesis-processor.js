// =========================================================
// === FILE: src/audio/processors/granular-synthesis-processor.js ===
// =========================================================
// An AudioWorkletProcessor for Granular Synthesis.
// This processor runs on the audio rendering thread for sample-accurate DSP.

class GranularSynthesisProcessor extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [
      { name: 'position', defaultValue: 0.5, minValue: 0, maxValue: 1 },
      { name: 'grainSize', defaultValue: 0.1, minValue: 0.01, maxValue: 1 },
      { name: 'density', defaultValue: 0.5, minValue: 0, maxValue: 1 },
      { name: 'spread', defaultValue: 0, minValue: 0, maxValue: 1 },
      { name: 'pitch', defaultValue: 1, minValue: 0.1, maxValue: 4 }
    ];
  }

  constructor() {
    super();

    // The audio data for our samples
    this.samples = [];
    
    // A simple, hardcoded audio sample for demonstration purposes.
    // In a real app, this would be loaded from a file.
    const sampleRate = 44100;
    const duration = 2; // seconds
    const numSamples = sampleRate * duration;
    const sampleBuffer = new Float32Array(numSamples);
    for (let i = 0; i < numSamples; i++) {
        const t = i / sampleRate;
        // Simple sine wave
        sampleBuffer[i] = Math.sin(2 * Math.PI * 440 * t);
    }
    this.samples.push(sampleBuffer);

    this.numSamples = this.samples[0].length;
    this.currentSampleIndex = 0; // Index of the currently selected sample
    
    // State for grain generation
    this.grainTimer = 0;
    this.grains = [];

    this.port.onmessage = (event) => {
      const { type, param, value } = event.data;
      if (type === 'update_param') {
          if (param === 'sample') {
              this.currentSampleIndex = value;
              this.numSamples = this.samples[this.currentSampleIndex].length;
          }
      }
    };
  }
  
  process(inputs, outputs, parameters) {
    const output = outputs[0];
    const outputChannel = output[0];
    
    const positionParam = parameters.position;
    const grainSizeParam = parameters.grainSize;
    const densityParam = parameters.density;
    const spreadParam = parameters.spread;
    const pitchParam = parameters.pitch;

    const sample = this.samples[this.currentSampleIndex];

    for (let i = 0; i < outputChannel.length; i++) {
        // Update grain timer and create new grains
        this.grainTimer -= 1;
        const newGrainThreshold = 1 / (densityParam[0] * 10 + 0.1);
        if (this.grainTimer <= 0) {
            this.grainTimer = newGrainThreshold * sampleRate;
            
            // Create a new grain
            this.grains.push({
                start: Math.floor(positionParam[0] * this.numSamples),
                size: Math.floor(grainSizeParam[0] * sampleRate * 0.1), // Grain size in samples
                pos: 0,
                spread: (Math.random() - 0.5) * spreadParam[0] * 100,
                pitch: pitchParam[0] * (1 + (Math.random() - 0.5) * spreadParam[0] * 0.5),
            });
        }
        
        // Render grains
        let sampleSum = 0;
        this.grains.forEach(grain => {
            const index = Math.floor(grain.start + (grain.pos * grain.pitch) + grain.spread);
            if (index >= 0 && index < this.numSamples) {
                // Apply a simple window function to prevent clicks
                const window = 0.5 * (1 - Math.cos(2 * Math.PI * grain.pos / grain.size));
                sampleSum += sample[index] * window;
            }
            grain.pos += 1;
        });

        // Remove old grains
        this.grains = this.grains.filter(grain => grain.pos < grain.size);

        outputChannel[i] = sampleSum;
    }
    
    return true;
  }
}

try {
  registerProcessor('granular-synthesis-processor', GranularSynthesisProcessor);
} catch (e) {
  // Catch the error in a live reloading environment
}

