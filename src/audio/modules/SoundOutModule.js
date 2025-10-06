import { SynthModule } from './SynthModule.js'; // Import the base class, ensure .js extension

// SoundOut Module (New)
// This module represents the final output to the speakers.
class SoundOutModule extends SynthModule {
    constructor(context, id, masterGainNode) {
        super(context, 'SoundOut', id);
        this.inputNode = context.createGain(); // Use a gain node as the input for flexibility
        this.inputs = {
            'audio_in': this.inputNode
        };
        // Connect its input directly to the master gain node
        this.inputNode.connect(masterGainNode);
        console.log(`SoundOutModule ${id} initialized and connected to master gain.`);
    }

    // No parameters or specific setParameter override needed as it's a simple passthrough to masterGainNode.
}

export { SoundOutModule };
