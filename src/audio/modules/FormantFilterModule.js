// src/audio/modules/FormantFilterModule.js
import { SynthModule } from './SynthModule.js'; // Ensure .js extension
import { SIGNAL_TYPES } from '../../utils/signalTypes.js';

/**
 * Implements a Formant Filter module to simulate vowel-like filtering.
 * Uses multiple parallel bandpass filters.
 */
class FormantFilterModule extends SynthModule {
  constructor(context, id) {
    super(context, 'FormantFilter', id);

    this.inputGain = context.createGain(); // Input gain for overall level control
    this.outputGain = context.createGain(); // Output gain for overall volume
    this.dryGain = context.createGain(); // For dry signal in mix
    this.wetGain = context.createGain(); // For wet signal in mix

    // Formant frequency profiles (simplified for 3 filters)
    this.formantProfiles = {
      'A': [{ f: 800, q: 2 }, { f: 1150, q: 2 }, { f: 2900, q: 2 }],
      'E': [{ f: 400, q: 2 }, { f: 1600, q: 2 }, { f: 2700, q: 2 }],
      'I': [{ f: 250, q: 2 }, { f: 1950, q: 2 }, { f: 2600, q: 2 }],
      'O': [{ f: 450, q: 2 }, { f: 800, q: 2 }, { f: 2800, q: 2 }],
      'U': [{ f: 250, q: 2 }, { f: 600, q: 2 }, { f: 2700, q: 2 }],
    };

    // Parameters - IMPORTANT: Define this BEFORE calling setVowel or other methods that use it.
    this.parameters = {
      vowel: { value: 'A' }, // String parameter for vowel selection
      spread: { value: 0 }, // Detune/shift formants slightly
      resonance: { value: 2 }, // Q of the bandpass filters
      mix: { value: 0.5 }, // Wet/dry mix
      gain: this.outputGain.gain, // Overall output gain
    };

    // Array to hold the bandpass filters
    this.filters = [];
    const numFilters = 3; // Using 3 filters as per instructions for simplicity

    for (let i = 0; i < numFilters; i++) {
      const filter = context.createBiquadFilter();
      filter.type = 'bandpass';
      this.filters.push(filter);
      this.inputGain.connect(filter); // Connect input to each filter
      filter.connect(this.wetGain); // Connect each filter to the wet gain
    }

    // Connect input to dry gain for mix
    this.inputGain.connect(this.dryGain);

    // Connect dry and wet gains to the output gain
    this.dryGain.connect(this.outputGain);
    this.wetGain.connect(this.outputGain);

    // Default settings - now called AFTER parameters are defined
    this.setVowel('A'); // Default vowel to 'A'
    this.wetGain.gain.value = 1.0; // Default to full wet
    this.dryGain.gain.value = 0.0; // Default to full dry
    this.outputGain.gain.value = 1.0; // Default overall output gain


    // Inputs
    this.inputs = {
      'audio_in': this.inputGain,
      'cv_vowel': { node: null, type: 'cv' }, // CV input for sweeping vowels (will need custom logic)
      'cv_spread': { node: null, type: 'cv' },
      'cv_resonance': { node: null, type: 'cv' },
      'cv_mix': { node: null, type: 'cv' },
      'cv_gain': this.outputGain.gain,
    };

    // Outputs
    this.outputs = {
      'audio_out': this.outputGain,
    };

    // Define signal types
    this.inputTypes = {
      'audio_in': 'AUDIO',
      'cv_vowel': 'CV',
      'cv_spread': 'CV',
      'cv_resonance': 'CV',
      'cv_mix': 'CV',
      'cv_gain': 'CV'
    };
    this.outputTypes = {
      'audio_out': 'AUDIO'
    };

    console.log(`FormantFilterModule ${id} initialized.`);
  }

  /**
   * Sets the vowel formant and updates filter frequencies and Q values.
   * @param {string} vowelType - The vowel to set ('A', 'E', 'I', 'O', 'U').
   */
  setVowel(vowelType) {
    const profile = this.formantProfiles[vowelType.toUpperCase()];
    if (!profile) {
      console.warn(`FormantFilterModule ${this.id}: Invalid vowel type '${vowelType}'.`);
      return;
    }

    this.parameters.vowel.value = vowelType.toUpperCase(); // Update internal state

    this.filters.forEach((filter, index) => {
      if (profile[index]) {
        filter.frequency.value = profile[index].f + this.parameters.spread.value;
        filter.Q.value = this.parameters.resonance.value;
      }
    });
    console.log(`FormantFilterModule ${this.id}: Vowel set to ${vowelType}.`);
  }

  /**
   * Updates the spread of the formants.
   * @param {number} spreadValue - The amount to spread the formants (Hz).
   */
  setSpread(spreadValue) {
    this.parameters.spread.value = spreadValue;
    this.setVowel(this.parameters.vowel.value); // Re-apply vowel to update frequencies with new spread
    console.log(`FormantFilterModule ${this.id}: Spread set to ${spreadValue}.`);
  }

  /**
   * Updates the resonance (Q) of the filters.
   * @param {number} resonanceValue - The Q value.
   */
  setResonance(resonanceValue) {
    this.parameters.resonance.value = resonanceValue;
    this.filters.forEach(filter => {
      filter.Q.value = resonanceValue;
    });
    console.log(`FormantFilterModule ${this.id}: Resonance set to ${resonanceValue}.`);
  }

  /**
   * Updates the wet/dry mix.
   * @param {number} mixValue - The mix ratio (0-1).
   */
  setMix(mixValue) {
    this.parameters.mix.value = mixValue;
    this.wetGain.gain.value = mixValue;
    this.dryGain.gain.value = 1 - mixValue;
    console.log(`FormantFilterModule ${this.id}: Mix set to ${mixValue}.`);
  }

  /**
   * Overrides setParameter to handle specific Formant Filter parameters.
   * @param {string} param - The name of the parameter to set.
   * @param {*} value - The value to set the parameter to.
   */
  setParameter(param, value) {
    switch (param) {
      case 'vowel':
        this.setVowel(value);
        break;
      case 'spread':
        this.setSpread(value);
        break;
      case 'resonance':
        this.setResonance(value);
        break;
      case 'mix':
        this.setMix(value);
        break;
      case 'gain':
        this.outputGain.gain.value = value;
        this.parameters.gain.value = value; // Update internal state for UI
        break;
      default:
        console.warn(`FormantFilterModule ${this.id}: Unknown parameter '${param}'.`);
        break;
    }
  }

  /**
   * Disposes of the module's Web Audio API resources.
   */
  dispose() {
    this.inputGain.disconnect();
    this.outputGain.disconnect();
    this.dryGain.disconnect();
    this.wetGain.disconnect();
    this.filters.forEach(filter => filter.disconnect());
    console.log(`FormantFilterModule ${this.id} disposed.`);
  }
}

export { FormantFilterModule };
