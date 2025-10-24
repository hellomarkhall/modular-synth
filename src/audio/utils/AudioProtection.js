// =========================================================
// Audio Protection Utilities
// =========================================================
// Utilities to prevent loud pops, clicks, and dangerous audio levels

export class SoftLimiter {
  constructor(context, threshold = -6, ratio = 10) {
    this.context = context;
    this.threshold = threshold; // dB
    this.ratio = ratio;
    
    // Create a dynamics compressor configured as a soft limiter
    this.compressor = context.createDynamicsCompressor();
    this.compressor.threshold.setValueAtTime(threshold, context.currentTime);
    this.compressor.knee.setValueAtTime(2, context.currentTime); // Soft knee
    this.compressor.ratio.setValueAtTime(ratio, context.currentTime);
    this.compressor.attack.setValueAtTime(0.001, context.currentTime); // 1ms attack
    this.compressor.release.setValueAtTime(0.1, context.currentTime); // 100ms release
    
    // Add a small makeup gain to compensate for compression
    this.makeupGain = context.createGain();
    this.makeupGain.gain.setValueAtTime(1.2, context.currentTime);
    
    this.compressor.connect(this.makeupGain);
  }
  
  get input() {
    return this.compressor;
  }
  
  get output() {
    return this.makeupGain;
  }
  
  connect(destination) {
    this.makeupGain.connect(destination);
  }
  
  disconnect() {
    this.makeupGain.disconnect();
  }
}

export class ClickSuppressor {
  constructor(context) {
    this.context = context;
    
    // High-pass filter to remove DC offset that can cause clicks
    this.dcBlocker = context.createBiquadFilter();
    this.dcBlocker.type = 'highpass';
    this.dcBlocker.frequency.setValueAtTime(5, context.currentTime); // Remove very low frequencies
    this.dcBlocker.Q.setValueAtTime(0.7, context.currentTime);
    
    // Low-pass filter to remove harsh high frequencies
    this.smoother = context.createBiquadFilter();
    this.smoother.type = 'lowpass';
    this.smoother.frequency.setValueAtTime(18000, context.currentTime); // Remove harsh highs
    this.smoother.Q.setValueAtTime(0.7, context.currentTime);
    
    this.dcBlocker.connect(this.smoother);
  }
  
  get input() {
    return this.dcBlocker;
  }
  
  get output() {
    return this.smoother;
  }
  
  connect(destination) {
    this.smoother.connect(destination);
  }
  
  disconnect() {
    this.smoother.disconnect();
  }
}

export class SafeGain {
  constructor(context, maxGain = 2.0) {
    this.context = context;
    this.maxGain = maxGain;
    
    this.gainNode = context.createGain();
    this.gainNode.gain.setValueAtTime(1, context.currentTime);
  }
  
  get input() {
    return this.gainNode;
  }
  
  get output() {
    return this.gainNode;
  }
  
  get gain() {
    return this.gainNode.gain;
  }
  
  // Safe parameter setting with ramping to prevent clicks
  setGainSafely(value, rampTime = 0.01) {
    const clampedValue = Math.max(0, Math.min(this.maxGain, value));
    const currentTime = this.context.currentTime;
    
    this.gainNode.gain.cancelScheduledValues(currentTime);
    this.gainNode.gain.setValueAtTime(this.gainNode.gain.value, currentTime);
    this.gainNode.gain.linearRampToValueAtTime(clampedValue, currentTime + rampTime);
  }
  
  connect(destination) {
    this.gainNode.connect(destination);
  }
  
  disconnect() {
    this.gainNode.disconnect();
  }
}

// Utility function to wrap any audio node with protection
export function wrapWithProtection(context, audioNode) {
  const clickSuppressor = new ClickSuppressor(context);
  const softLimiter = new SoftLimiter(context, -12, 6); // Gentler limiting
  
  // Chain: input -> clickSuppressor -> softLimiter -> output
  audioNode.connect(clickSuppressor.input);
  clickSuppressor.connect(softLimiter.input);
  
  return {
    input: audioNode,
    output: softLimiter.output,
    connect: (destination) => softLimiter.connect(destination),
    disconnect: () => softLimiter.disconnect()
  };
}