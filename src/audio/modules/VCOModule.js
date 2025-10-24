import { SynthModule } from './SynthModule.js';
import { SIGNAL_TYPES } from '../../utils/signalTypes.js';
import { SoftLimiter } from '../utils/AudioProtection.js'; // Import the base class, ensure .js extension

class VCOModule extends SynthModule {
  constructor(context, id) {
    super(context, 'VCO', id);
    
    this.oscillator = context.createOscillator(); // Web Audio OscillatorNode
    this.gainNode = context.createGain(); // Web Audio GainNode for output
    
    // Add soft limiting to prevent harsh oscillator pops
    this.limiter = new SoftLimiter(context, -12, 4);
    
    this.oscillator.connect(this.gainNode); // Connect oscillator to its output gain
    this.gainNode.connect(this.limiter.input); // Connect through limiter
    
    this.parameters = {
      frequency: this.oscillator.frequency, // AudioParam for frequency
      waveform: { value: 'sawtooth' }, // Plain object for waveform type
      detune: this.oscillator.detune // AudioParam for detune
    };
    
    this.inputs = {
      'frequency_in': this.oscillator.frequency // Control voltage input for frequency (modulates frequency AudioParam)
    };
    this.outputs = {
      'audio_out': this.limiter.output // Audio output through limiter
    };

    // Define signal types
    this.inputTypes = {
      'frequency_in': 'FREQUENCY',
    };
    this.outputTypes = {
      'audio_out': 'AUDIO',
    };
    
    this.oscillator.frequency.value = 440; // Default frequency
    this.oscillator.type = 'sawtooth'; // Default waveform
    this.oscillator.start(); // Start the oscillator immediately
    console.log(`VCOModule ${id} initialized. Oscillator started.`);
  }

  // Sets the waveform type of the oscillator.
  setWaveform(type) {
    // Validate type to ensure it's a valid OscillatorType
    const validTypes = ['sine', 'square', 'sawtooth', 'triangle'];
    if (validTypes.includes(type)) {
      this.oscillator.type = type;
      this.parameters.waveform.value = type; // Ensure internal parameter state is updated
      console.log(`VCOModule ${this.id}: Waveform set to ${type}`);
    } else {
      console.warn(`VCOModule ${this.id}: Invalid waveform type '${type}'. Must be 'sine', 'square', 'sawtooth', or 'triangle'.`);
    }
  }

  // Override setParameter to handle waveform separately
  setParameter(param, value) {
    if (param === 'waveform') {
      this.setWaveform(value); // Call the specific waveform setter
    } else {
      // For 'frequency' and 'detune' (which are AudioParams), call the super method
      super.setParameter(param, value); 
    }
  }
}

export { VCOModule };
