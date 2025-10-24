import { SynthModule } from './SynthModule.js'; // Import the base class, ensure .js extension
import { SIGNAL_TYPES } from '../../utils/signalTypes.js';

class NoiseModule extends SynthModule {
    constructor(context, id) {
        super(context, 'Noise', id);
        this.bufferSource = context.createBufferSource();
        this.gainNode = context.createGain();

        // Create a buffer of white noise
        const bufferSize = context.sampleRate * 1; // 1 second of noise
        const buffer = context.createBuffer(1, bufferSize, context.sampleRate);
        const output = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1; // Generate random values between -1 and 1
        }
        this.bufferSource.buffer = buffer;
        this.bufferSource.loop = true; // Loop the noise
        this.bufferSource.start(); // Start playing noise immediately

        this.bufferSource.connect(this.gainNode);

        this.parameters = {
            gain: this.gainNode.gain // 'gain' is an AudioParam
        };
        this.inputs = {}; // Noise module typically has no audio inputs
        this.outputs = {
            'audio_out': this.gainNode
        };

        // Define signal types
        this.inputTypes = {};
        this.outputTypes = {
            'audio_out': 'AUDIO'
        };

        this.gainNode.gain.value = 0.5; // Default gain
        console.log(`NoiseModule ${id} initialized. Noise started.`);
    }

    // No special setParameter override needed as 'gain' is an AudioParam
    // and is handled by the base SynthModule's setParameter.
}

export { NoiseModule };
