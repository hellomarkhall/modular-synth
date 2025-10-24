import { SynthModule } from './SynthModule.js'; // Import the base class, ensure .js extension
import { SIGNAL_TYPES } from '../../utils/signalTypes.js';

class VCFModule extends SynthModule {
  constructor(context, id) {
    super(context, 'VCF', id);
    
    this.filter = context.createBiquadFilter(); // Web Audio BiquadFilterNode
    
    this.parameters = {
      frequency: this.filter.frequency, // AudioParam for cutoff frequency
      resonance: this.filter.Q, // AudioParam for resonance (Q-factor)
      type: { value: 'lowpass' } // Plain object for filter type
    };
    
    this.inputs = {
      'audio_in': this.filter, // Audio input to the filter
      'freq_cv': this.filter.frequency // Control voltage input for frequency (modulates frequency AudioParam)
    };
    this.outputs = {
      'audio_out': this.filter // Audio output from the filter
    };

    // Define signal types
    this.inputTypes = {
      'audio_in': 'AUDIO',
      'freq_cv': 'FREQUENCY'
    };
    this.outputTypes = {
      'audio_out': 'AUDIO'
    };
    
    this.filter.frequency.value = 100; // Default cutoff frequency (very low for immediate effect)
    this.filter.Q.value = 10; // Default resonance (high for more noticeable effect)
    this.filter.type = 'lowpass'; // Default filter type
    console.log(`VCFModule ${id} initialized. Default Freq: ${this.filter.frequency.value}, Q: ${this.filter.Q.value}`);
  }

  // Sets the filter type.
  setFilterType(type) {
    // Validate type to ensure it's a valid BiquadFilterType
    const validTypes = ['lowpass', 'highpass', 'bandpass', 'lowshelf', 'highshelf', 'peaking', 'notch', 'allpass'];
    if (validTypes.includes(type)) {
      this.filter.type = type;
      this.parameters.type.value = type; // Ensure internal parameter state is updated
      console.log(`VCFModule ${this.id}: Filter type set to ${type}`);
    } else {
      console.warn(`VCFModule ${this.id}: Invalid filter type '${type}'.`);
    }
  }

  // Override setParameter to handle filter type separately
  setParameter(param, value) {
    if (param === 'type') {
      this.setFilterType(value); // Call the specific filter type setter
    } else {
      // For 'frequency' and 'resonance' (which are AudioParams), call the super method
      super.setParameter(param, value); 
    }
  }
}

export { VCFModule };
