import { SynthModule } from './SynthModule.js'; // Ensure .js extension
import { SIGNAL_TYPES } from '../../utils/signalTypes.js';

class MixerModule extends SynthModule {
  constructor(context, id) {
    super(context, 'Mixer', id);

    this.inputGain1 = context.createGain(); // Gain node for input 1
    this.inputGain2 = context.createGain(); // Gain node for input 2
    this.inputGain3 = context.createGain(); // NEW: Gain node for input 3
    this.inputGain4 = context.createGain(); // NEW: Gain node for input 4
    this.outputGain = context.createGain(); // Master output gain

    // Connect inputs to the output gain
    this.inputGain1.connect(this.outputGain);
    this.inputGain2.connect(this.outputGain);
    this.inputGain3.connect(this.outputGain); // NEW: Connect input 3
    this.inputGain4.connect(this.outputGain); // NEW: Connect input 4

    // Define parameters
    this.parameters = {
      gain1: this.inputGain1.gain, // Gain for input 1
      gain2: this.inputGain2.gain, // Gain for input 2
      gain3: this.inputGain3.gain, // NEW: Gain for input 3
      gain4: this.inputGain4.gain, // NEW: Gain for input 4
      masterGain: this.outputGain.gain // Master output gain
    };

    // Define inputs
    this.inputs = {
      'audio_in_1': this.inputGain1, // Audio input 1
      'audio_in_2': this.inputGain2,  // Audio input 2
      'audio_in_3': this.inputGain3,  // NEW: Audio input 3
      'audio_in_4': this.inputGain4   // NEW: Audio input 4
    };

    // Define outputs
    this.outputs = {
      'audio_out': this.outputGain // Master audio output
    };

    // Define signal types
    this.inputTypes = {
      'audio_in_1': 'AUDIO',
      'audio_in_2': 'AUDIO',
      'audio_in_3': 'AUDIO',
      'audio_in_4': 'AUDIO'
    };
    this.outputTypes = {
      'audio_out': 'AUDIO'
    };

    // Set default values
    this.inputGain1.gain.value = 0.5;
    this.inputGain2.gain.value = 0.5;
    this.inputGain3.gain.value = 0.5; // NEW: Default gain for input 3
    this.inputGain4.gain.value = 0.5; // NEW: Default gain for input 4
    this.outputGain.gain.value = 1.0;

    console.log(`MixerModule ${id} initialized with 4 inputs.`); // Updated log
  }

  // No special setParameter override needed as all parameters are AudioParams
  // and are handled by the base SynthModule's setParameter.
}

export { MixerModule };
