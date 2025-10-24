import { SynthModule } from './SynthModule.js'; // Import the base class, ensure .js extension
import { SIGNAL_TYPES } from '../../utils/signalTypes.js';

class LadderFilterModule extends SynthModule { // Renamed class
  constructor(context, id) {
    super(context, 'LadderFilter', id); // Renamed type
    
    // Create a series of four lowpass filters
    this.filter1 = context.createBiquadFilter();
    this.filter2 = context.createBiquadFilter();
    this.filter3 = context.createBiquadFilter();
    this.filter4 = context.createBiquadFilter();

    // Input gain for 'drive' or saturation
    this.driveGain = context.createGain();

    // Connect them in series
    this.driveGain.connect(this.filter1);
    this.filter1.connect(this.filter2);
    this.filter2.connect(this.filter3);
    this.filter3.connect(this.filter4);

    // Set all filters to lowpass type
    this.filter1.type = 'lowpass';
    this.filter2.type = 'lowpass';
    this.filter3.type = 'lowpass';
    this.filter4.type = 'lowpass';

    // Parameters:
    // Cutoff frequency: All filters share the same frequency AudioParam
    this.parameters = {
      frequency: this.filter1.frequency, // Control the frequency of the first filter
      resonance: this.filter1.Q, // Control the Q of the first filter
      drive: this.driveGain.gain // Control the input gain
    };

    // Inputs:
    // audio_in: Connects to the driveGain node
    // freq_cv: Connects to the frequency of all filters for CV control
    this.inputs = {
      'audio_in': this.driveGain,
      'freq_cv': this.filter1.frequency // CV input for frequency
    };

    // Outputs:
    // audio_out: The output of the last filter in the chain
    this.outputs = {
      'audio_out': this.filter4
    };

    // Define signal types
    this.inputTypes = {
      'audio_in': 'AUDIO',
      'freq_cv': 'FREQUENCY'
    };
    this.outputTypes = {
      'audio_out': 'AUDIO'
    };

    // Set default values
    this.filter1.frequency.value = 1000; // Default cutoff (1kHz)
    this.filter2.frequency.value = 1000;
    this.filter3.frequency.value = 1000;
    this.filter4.frequency.value = 1000;

    this.filter1.Q.value = 1; // Default resonance (Q)
    this.filter2.Q.value = 1; // Apply Q to all filters for a more pronounced effect
    this.filter3.Q.value = 1;
    this.filter4.Q.value = 1;

    this.driveGain.gain.value = 1; // Default drive (no gain)

    console.log(`LadderFilterModule ${id} initialized.`);
  }

  // Override setParameter to link all filter frequencies and Qs
  setParameter(param, value) {
    // Call super.setParameter first to handle the parameter if it's an AudioParam
    super.setParameter(param, value); 

    if (param === 'frequency') {
      // Directly set the value for all filter frequencies
      this.filter1.frequency.value = value;
      this.filter2.frequency.value = value;
      this.filter3.frequency.value = value;
      this.filter4.frequency.value = value;
      console.log(`LadderFilter ${this.id}: Frequency set to ${value}`);
    } else if (param === 'resonance') {
      // Directly set the Q value for all filters
      this.filter1.Q.value = value;
      this.filter2.Q.value = value;
      this.filter3.Q.value = value;
      this.filter4.Q.value = value;
      console.log(`LadderFilter ${this.id}: Resonance set to ${value}`);
    } else if (param === 'drive') {
        // Drive is an AudioParam, already handled by super.setParameter, 
        // but we can add a specific log here if needed.
        // this.driveGain.gain.value = value; // This line is redundant if super.setParameter handles it
        console.log(`LadderFilter ${this.id}: Drive set to ${value}`);
    }
  }
}

export { LadderFilterModule };
