import { SynthModule } from './SynthModule.js'; // Import the base class, ensure .js extension
import { SIGNAL_TYPES } from '../../utils/signalTypes.js';

// SoundOut Module (New)
// This module represents the final output to the speakers.
class SoundOutModule extends SynthModule {
    constructor(context, id, masterGainNode) {
        super(context, 'SoundOut', id);
        this.inputNode = context.createGain(); // Use a gain node as the input for flexibility
        this.inputs = {
            'audio_in': this.inputNode
        };
        
        // Define signal types
        this.inputTypes = {
            'audio_in': 'AUDIO',
        };
        this.outputTypes = {}; // No outputs
        
        // Connect its input directly to the master gain node
        this.inputNode.connect(masterGainNode);
        console.log(`SoundOutModule ${id} initialized and connected to master gain.`);
        console.log(`SoundOutModule ${id} inputTypes:`, this.inputTypes);
    }

    // No parameters or specific setParameter override needed as it's a simple passthrough to masterGainNode.
}

export { SoundOutModule };
