import { SynthModule } from './SynthModule.js'; // Import the base class, ensure .js extension
import { SIGNAL_TYPES } from '../../utils/signalTypes.js';

class LFOModule extends SynthModule {
  constructor(context, id) {
    super(context, 'LFO', id);
    
    this.oscillator = context.createOscillator(); // Web Audio OscillatorNode
    this.gainNode = context.createGain(); // Web Audio GainNode for amplitude control
    
    this.oscillator.connect(this.gainNode); // Connect LFO to its output gain
    
    this.parameters = {
      frequency: this.oscillator.frequency, // AudioParam for LFO rate
      waveform: { value: 'sine' }, // Plain object for waveform type
      amplitude: this.gainNode.gain // AudioParam for LFO amplitude
    };
    
    this.inputs = {}; // LFO typically doesn't have audio inputs
    this.outputs = {
      'cv_out': this.gainNode // Control voltage output
    };

    // Define signal types
    this.inputTypes = {};
    this.outputTypes = {
      'cv_out': 'CV'
    };
    
    this.oscillator.frequency.value = 2; // Default LFO frequency (2 Hz)
    this.oscillator.type = 'sine'; // Default waveform
    this.gainNode.gain.value = 100; // Default amplitude (can be used to modulate other params)
    this.oscillator.start(); // Start the LFO immediately
    console.log(`LFOModule ${id} initialized. Oscillator started.`);
  }

  // Sets the waveform type of the LFO.
  setWaveform(type) {
    if (['sine', 'square', 'sawtooth', 'triangle'].includes(type)) {
      this.oscillator.type = type;
      this.parameters.waveform.value = type; // Ensure internal parameter state is updated
      console.log(`LFOModule ${this.id}: Waveform set to ${type}`);
    } else {
      console.warn(`LFOModule ${this.id}: Invalid waveform type '${type}'. Must be 'sine', 'square', 'sawtooth', or 'triangle'.`);
    }
  }

  // Override setParameter to handle waveform separately
  setParameter(param, value) {
    if (param === 'waveform') {
      this.setWaveform(value); // Call the specific waveform setter
    } else {
      // For 'frequency' and 'amplitude' (which are AudioParams), call the super method
      super.setParameter(param, value); 
    }
  }
}

export { LFOModule };
