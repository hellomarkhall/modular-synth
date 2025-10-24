// =========================================================
// src/audio/modules/TB303Module.js
// =========================================================
import { SynthModule } from './SynthModule.js';

class TB303Module extends SynthModule {
  constructor(context, id) {
    // Call the parent constructor with the module type 'TB303'
    super(context, 'TB303', id);

    // Create the core Web Audio API nodes
    // The TB-303 has a simple oscillator and a resonant filter.
    this.oscillator = this.context.createOscillator();
    this.filter = this.context.createBiquadFilter();
    this.gainNode = this.context.createGain(); // Controls the final volume (for accent)
    
    // Set the default TB-303 waveform and start the oscillator
    // The TB-303 primarily uses Sawtooth and Square waves.
    this.oscillator.type = 'sawtooth';
    this.oscillator.start();

    // Set the filter type to lowpass, as in the original TB-303
    this.filter.type = 'lowpass';
    this.filter.frequency.value = 1000; // Default cutoff frequency
    this.filter.Q.value = 5; // Default resonance (Q factor)

    // Connect the nodes in the signal chain: Oscillator -> Filter -> Gain -> Output
    this.oscillator.connect(this.filter);
    this.filter.connect(this.gainNode);

    // Define the module's parameters, inputs, and outputs
    this.parameters = {
      // AudioParams allow modulation by other modules' outputs
      frequency: this.oscillator.frequency,
      waveform: { value: 'sawtooth' }, // We handle this separately, as it's not an AudioParam
      cutoff: this.filter.frequency,
      resonance: this.filter.Q,
      accent: this.gainNode.gain,
    };
    
    // Inputs are the points other modules can connect to.
    this.inputs = {
      'freq_cv': this.oscillator.frequency, // Pitch control
      'cutoff_cv': this.filter.frequency,  // Filter cutoff control
      'accent_cv': this.gainNode.gain,     // Accent control
    };

    // Outputs are the points this module's signal can be sent from.
    this.outputs = {
      'audio_out': this.gainNode,
    };

    // Define signal types
    this.inputTypes = {
      'freq_cv': 'FREQUENCY',
      'cutoff_cv': 'FREQUENCY',
      'accent_cv': 'CV'
    };
    this.outputTypes = {
      'audio_out': 'AUDIO'
    };
    
    console.log(`TB303Module ${id} initialized with Sawtooth waveform.`);
  }

  /**
   * Sets the waveform type of the oscillator.
   * @param {string} type - The waveform type ('sawtooth' or 'square').
   */
  setWaveform(type) {
    const validTypes = ['sawtooth', 'square'];
    if (validTypes.includes(type)) {
      this.oscillator.type = type;
      this.parameters.waveform.value = type;
      console.log(`TB303Module ${this.id}: Waveform set to ${type}`);
    } else {
      console.warn(`TB303Module ${this.id}: Invalid waveform type '${type}'. Must be 'sawtooth' or 'square'.`);
    }
  }

  /**
   * Overrides the base setParameter to handle the waveform parameter separately.
   * @param {string} param - The name of the parameter.
   * @param {*} value - The value to set.
   */
  setParameter(param, value) {
    if (param === 'waveform') {
      this.setWaveform(value);
    } else {
      super.setParameter(param, value);
    }
  }

  // Dispose method to stop the oscillator and clean up.
  dispose() {
    this.oscillator.stop();
    this.oscillator.disconnect();
    this.filter.disconnect();
    this.gainNode.disconnect();
    console.log(`TB303Module ${this.id} disposed.`);
  }
}

export { TB303Module };
