// =========================================================
// === FILE: public/audio/processors/karplus-strong-processor.js ===
// =========================================================
/**
 * A Web Audio API AudioWorkletProcessor for Karplus-Strong synthesis.
 * This processor runs on the audio rendering thread for sample-accurate DSP,
 * which is essential for stable, glitch-free audio.
 */
class KarplusStrongProcessor extends AudioWorkletProcessor {
  // Define AudioParam properties that can be automated and connected to by other modules.
  static get parameterDescriptors() {
    return [
      { name: 'frequency', defaultValue: 440, minValue: 20, maxValue: 2000 },
      { name: 'damping', defaultValue: 2000, minValue: 100, maxValue: 10000 },
      { name: 'feedback', defaultValue: 0.995, minValue: 0, maxValue: 0.999 },
    ];
  }

  constructor() {
    super();

    // The state for the Karplus-Strong algorithm.
    this.delayBuffer = null;
    this.bufferSize = 0;
    this.writeIndex = 0;
    this.pluckAmplitude = 0.7;

    // Filter state (a simple one-pole lowpass filter for the decay).
    this.filterZ1 = 0;
    this.filterA = 0;

    // Listen for messages from the main thread (KarplusStrongModule.js).
    this.port.onmessage = (event) => {
      const { type, frequency, amplitude } = event.data;
      switch (type) {
        case 'pluck':
          // When a 'pluck' message is received, re-initialize the buffer.
          this.pluckAmplitude = amplitude;
          this.initializePluck(frequency);
          break;
      }
    };
  }

  /**
   * Initializes the delay buffer with noise to simulate the "pluck" of a string.
   */
  initializePluck(frequency) {
    // Clamp the frequency to a safe range to avoid extreme values.
    const clampedFreq = Math.max(20, Math.min(2000, frequency));
    this.bufferSize = Math.floor(sampleRate / clampedFreq);
    
    // Re-create the buffer if the size has changed.
    if (!this.delayBuffer || this.delayBuffer.length !== this.bufferSize) {
        this.delayBuffer = new Float32Array(this.bufferSize);
    }
    
    // Fill the entire buffer with random noise, which is the most reliable
    // way to create a proper pluck impulse for this algorithm.
    for (let i = 0; i < this.bufferSize; i++) {
        this.delayBuffer[i] = (Math.random() * 2 - 1) * this.pluckAmplitude;
    }
    
    // Reset the write index.
    this.writeIndex = 0;
  }

  /**
   * The core DSP function that processes a single sample.
   */
  karplusStrong(damping, feedback) {
    if (!this.delayBuffer || this.bufferSize === 0) return 0;
    
    // The read index is one sample ahead of the write index.
    const readIndex = (this.writeIndex + 1) % this.bufferSize;
    const delayedSample = this.delayBuffer[readIndex];

    // Apply a simple low-pass filter to the delayed sample.
    // The filter coefficient 'A' is determined by the damping parameter.
    this.filterA = 1 - (damping * 0.0001);
    const filteredSample = (delayedSample * this.filterA) + (this.filterZ1 * (1 - this.filterA));
    this.filterZ1 = filteredSample;
    
    // The new sample is the filtered delayed sample multiplied by the feedback.
    const newSample = filteredSample * feedback;
    
    // Write the new sample back into the buffer at the current write index.
    this.delayBuffer[this.writeIndex] = newSample;
    this.writeIndex = (this.writeIndex + 1) % this.bufferSize;
    
    return newSample;
  }

  /**
   * The main process method called by the Web Audio API for each block of samples.
   */
  process(inputs, outputs, parameters) {
    const output = outputs[0];
    const outputChannel = output[0];
    
    // Get parameter values from the `parameters` object.
    const damping = parameters.damping[0];
    const feedback = parameters.feedback[0];

    // Check if the buffer is initialized and output is valid.
    if (!outputChannel || !this.delayBuffer) {
        // If not, return true to keep the processor alive.
        return true;
    }

    // Process each sample in the output buffer.
    for (let i = 0; i < outputChannel.length; i++) {
        outputChannel[i] = this.karplusStrong(damping, feedback);
    }
    
    return true; // Keep the processor alive.
  }
}

try {
  // Register the processor with the AudioWorklet system.
  registerProcessor('karplus-strong-processor', KarplusStrongProcessor);
} catch (e) {
  // Catch the error in a live reloading environment.
}
