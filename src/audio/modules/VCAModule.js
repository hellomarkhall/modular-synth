import { SynthModule } from './SynthModule.js';
import { SIGNAL_TYPES } from '../../utils/signalTypes.js'; // Import the base class, ensure .js extension

class VCAModule extends SynthModule {
  constructor(context, id) {
    super(context, 'VCA', id);
    
    this.gainNode = context.createGain(); // Web Audio GainNode for amplification
    
    this.parameters = {
      gain: this.gainNode.gain // 'gain' is an AudioParam
    };
    
    this.inputs = {
      'audio_in': this.gainNode, // Audio input to the VCA
      'gain_in': this.gainNode.gain // Control voltage input for gain (modulates the gain AudioParam)
    };
    this.outputs = {
      'audio_out': this.gainNode // Audio output from the VCA
    };

    // Define signal types
    this.inputTypes = {
      'audio_in': 'AUDIO',
      'gain_in': 'CV',
    };
    this.outputTypes = {
      'audio_out': 'AUDIO',
    };
    
    this.gainNode.gain.value = 0.5; // Default gain
    console.log(`VCAModule ${id} initialized. Default gain: ${this.gainNode.gain.value}`);
  }

  // No special setParameter override needed as 'gain' is an AudioParam
  // and is handled by the base SynthModule's setParameter.
}

export { VCAModule };
