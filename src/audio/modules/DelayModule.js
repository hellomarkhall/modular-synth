import { SynthModule } from './SynthModule.js'; // Import the base class, ensure .js extension
import { SIGNAL_TYPES } from '../../utils/signalTypes.js';

class DelayModule extends SynthModule {
    constructor(context, id) {
        super(context, 'Delay', id);
        this.delayNode = context.createDelay(2.0); // Max delay time of 2 seconds
        this.feedbackGain = context.createGain();
        this.dryGain = context.createGain(); // For dry signal path
        this.wetGain = context.createGain(); // For wet signal path
        this.outputMixer = context.createGain(); // Sums dry and wet signals

        // Internal connections:
        // Input -> dryGain -> outputMixer
        // Input -> delayNode -> feedbackGain -> delayNode (feedback loop)
        // delayNode -> wetGain -> outputMixer

        this.inputNode = context.createGain(); // Module's primary input node

        // Connect module input to dry path and delay path
        this.inputNode.connect(this.dryGain);
        this.inputNode.connect(this.delayNode);

        // Setup feedback loop
        this.delayNode.connect(this.feedbackGain);
        this.feedbackGain.connect(this.delayNode);

        // Connect delayed signal to wet gain
        this.delayNode.connect(this.wetGain);

        // Mix dry and wet signals at the output mixer
        this.dryGain.connect(this.outputMixer);
        this.wetGain.connect(this.outputMixer);


        this.parameters = {
            delayTime: this.delayNode.delayTime,
            feedback: this.feedbackGain.gain,
            mix: { value: 0.6 } // Dry/wet mix (plain object to store value)
        };
        this.inputs = {
            'audio_in': this.inputNode // Module's primary audio input
        };
        this.outputs = {
            'audio_out': this.outputMixer // Module's primary audio output
        };

        // Define signal types
        this.inputTypes = {
            'audio_in': 'AUDIO'
        };
        this.outputTypes = {
            'audio_out': 'AUDIO'
        };

        this.delayNode.delayTime.value = 0.8; // Default delay time (adjusted)
        this.feedbackGain.gain.value = 0.7; // Default feedback (adjusted)
        
        // Set initial mix values
        this.dryGain.gain.value = 1 - this.parameters.mix.value;
        this.wetGain.gain.value = this.parameters.mix.value;

        console.log(`DelayModule ${id} initialized.`);
    }

    // Override setParameter to handle mix separately
    setParameter(param, value) {
        // Call super.setParameter for AudioParam properties (delayTime, feedback)
        if (this.parameters[param] instanceof AudioParam) { // Check if it's an AudioParam
            super.setParameter(param, value); 
        } else if (param === 'mix') {
            this.parameters.mix.value = value;
            this.dryGain.gain.value = 1 - value;
            this.wetGain.gain.value = value;
            console.log(`DelayModule ${this.id}: Mix set to ${value}, Dry: ${1-value}, Wet: ${value}`);
        } else {
             console.warn(`DelayModule ${this.id}: Parameter '${param}' not found or not handled.`);
        }
    }
}

export { DelayModule };
