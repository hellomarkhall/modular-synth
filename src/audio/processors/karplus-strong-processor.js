// =========================================================
// public/audio/processors/karplus-strong-processor.js (Fixed)
// =========================================================
/**
 * A Web Audio API AudioWorkletProcessor for Karplus-Strong synthesis.
 * This processor runs on the audio rendering thread for sample-accurate DSP.
 */
class KarplusStrongProcessor extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [
      { name: 'frequency', defaultValue: 440, minValue: 20, maxValue: 2000 },
      { name: 'damping', defaultValue: 2000, minValue: 100, maxValue: 10000 },
      { name: 'feedback', defaultValue: 0.995, minValue: 0, maxValue: 0.999 },
    ];
  }

  constructor() {
    super();

    // The state for the Karplus-Strong algorithm
    this.delayBuffer = null;
    this.bufferSize = 0;
    this.readIndex = 0;
    this.writeIndex = 0;
    this.pluckAmplitude = 0.7;

    // Filter state (a simple one-pole lowpass filter)
    this.filterZ1 = 0;
    this.filterA = 0;

    this.port.onmessage = (event) => {
      const { type, param, value, frequency, amplitude } = event.data;
      switch (type) {
        case 'set_parameter':
          // Update internal parameters based on messages from the main thread.
          if (param === 'pluckAmplitude') {
              this.pluckAmplitude = value;
          } else if (param === 'frequency') {
              // Recalculate buffer size if frequency changes
              this.initializePluck(value);
          }
          break;
        case 'pluck':
          // Start a new pluck action by re-initializing the buffer with a noise burst.
          this.pluckAmplitude = amplitude;
          this.initializePluck(frequency);
          break;
      }
    };
  }

  /**
   * Initializes the delay buffer with noise and sets up the filter.
   */
  initializePluck(frequency) {
    const clampedFreq = Math.max(20, Math.min(2000, frequency));
    this.bufferSize = Math.floor(sampleRate / clampedFreq);
    
    if (!this.delayBuffer || this.delayBuffer.length !== this.bufferSize) {
        this.delayBuffer = new Float32Array(this.bufferSize);
    }
    
    // FIX: The core issue was in how the buffer was initialized. The single impulse method
    // was not reliable enough to start a sustained sound. This fix reintroduces filling the entire
    // buffer with random noise, which is the most reliable way to create a proper pluck impulse
    // for this algorithm to function correctly.
    for (let i = 0; i < this.bufferSize; i++) {
        this.delayBuffer[i] = (Math.random() * 2 - 1) * this.pluckAmplitude;
    }
    
    this.writeIndex = 0;
  }

  /**
   * Processes a single audio sample through the delay line and lowpass filter.
   */
  karplusStrong(damping, feedback) {
    if (!this.delayBuffer || this.bufferSize === 0) return 0;
    
    const readIndex = (this.writeIndex + 1) % this.bufferSize;
    const delayedSample = this.delayBuffer[readIndex];

    this.filterA = 1 - (damping * 0.0001);
    const filteredSample = (delayedSample * this.filterA) + (this.filterZ1 * (1 - this.filterA));
    this.filterZ1 = filteredSample;
    
    const newSample = filteredSample * feedback;
    
    this.delayBuffer[this.writeIndex] = newSample;
    this.writeIndex = (this.writeIndex + 1) % this.bufferSize;
    
    return newSample;
  }

  process(inputs, outputs, parameters) {
    const output = outputs[0];
    const outputChannel = output[0];
    const damping = parameters.damping[0];
    const feedback = parameters.feedback[0];

    for (let i = 0; i < outputChannel.length; i++) {
        outputChannel[i] = this.karplusStrong(damping, feedback);
    }
    
    return true;
  }
}

try {
  registerProcessor('karplus-strong-processor', KarplusStrongProcessor);
} catch (e) {
  // Catch the error in a live reloading environment
}
