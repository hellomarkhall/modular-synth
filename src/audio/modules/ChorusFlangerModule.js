import { SynthModule } from './SynthModule.js'; // Import the base class, ensure .js extension
import { SIGNAL_TYPES } from '../../utils/signalTypes.js';

class ChorusFlangerModule extends SynthModule {
    constructor(context, id) {
        super(context, 'ChorusFlanger', id);
        this.delayNode = context.createDelay(0.02); // Max delay for chorus/flanger (20ms)
        this.lfo = context.createOscillator();
        this.lfoGain = context.createGain(); // Controls depth of LFO modulation
        this.feedbackGain = context.createGain(); // For flanger feedback
        this.dryGain = context.createGain();
        this.wetGain = context.createGain();
        this.outputMixer = context.createGain();

        // LFO setup
        this.lfo.type = 'sine';
        this.lfo.frequency.value = 0.5; // Default LFO rate (0.5 Hz)
        this.lfo.start();

        // LFO connects to delay time
        this.lfo.connect(this.lfoGain);
        this.lfoGain.connect(this.delayNode.delayTime); // LFO modulates delay time

        // Signal path
        this.inputNode = context.createGain(); // Module's primary input node
        this.inputNode.connect(this.dryGain); // Dry signal path
        this.inputNode.connect(this.delayNode); // Wet signal path

        // Feedback loop for flanger
        this.delayNode.connect(this.feedbackGain);
        this.feedbackGain.connect(this.inputNode); // Feedback into the input of the effect

        this.delayNode.connect(this.wetGain); // Delayed signal to wet gain

        // Mix dry and wet signals
        this.dryGain.connect(this.outputMixer);
        this.wetGain.connect(this.outputMixer);

        this.parameters = {
            delayTime: this.delayNode.delayTime, // Base delay time (AudioParam)
            depth: this.lfoGain.gain, // LFO modulation depth (AudioParam)
            rate: this.lfo.frequency, // LFO frequency (AudioParam)
            feedback: this.feedbackGain.gain, // Feedback amount (AudioParam)
            mix: { value: 0.5 } // Dry/wet mix (plain value)
        };
        this.inputs = {
            'audio_in': this.inputNode
        };
        this.outputs = {
            'audio_out': this.outputMixer
        };

        // Define signal types
        this.inputTypes = {
            'audio_in': 'AUDIO'
        };
        this.outputTypes = {
            'audio_out': 'AUDIO'
        };

        // Set default values (tuned for a noticeable chorus effect initially)
        this.delayNode.delayTime.value = 0.005; // 5ms base delay
        this.lfoGain.gain.value = 0.003; // LFO depth (3ms swing)
        this.lfo.frequency.value = 0.8; // LFO rate 0.8 Hz
        this.feedbackGain.gain.value = 0; // Default to chorus (no feedback)
        this.dryGain.gain.value = 1 - this.parameters.mix.value;
        this.wetGain.gain.value = this.parameters.mix.value;

        console.log(`ChorusFlangerModule ${id} initialized.`);
    }

    // Override setParameter to handle mix separately
    setParameter(param, value) {
        // Call super.setParameter for AudioParam properties (delayTime, depth, rate, feedback)
        if (this.parameters[param] instanceof AudioParam) { // Check if it's an AudioParam
            super.setParameter(param, value);
        } else if (param === 'mix') {
            this.parameters.mix.value = value;
            this.dryGain.gain.value = 1 - value;
            this.wetGain.gain.value = value;
            console.log(`ChorusFlangerModule ${this.id}: Mix set to ${value}, Dry: ${1-value}, Wet: ${value}`);
        } else {
             console.warn(`ChorusFlangerModule ${this.id}: Parameter '${param}' not found or not handled.`);
        }
    }
}

export { ChorusFlangerModule };
