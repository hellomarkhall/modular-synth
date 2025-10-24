import { SynthModule } from './SynthModule.js'; // Import the base class, ensure .js extension
import { SIGNAL_TYPES } from '../../utils/signalTypes.js';

class DistortionModule extends SynthModule {
    constructor(context, id) {
        super(context, 'Distortion', id);
        this.waveShaper = context.createWaveShaper();
        this.gainNode = context.createGain(); // Output gain

        this.waveShaper.connect(this.gainNode);

        this.parameters = {
            amount: { value: 50 } // Distortion amount (plain object to store value)
        };
        this.inputs = {
            'audio_in': this.waveShaper
        };
        this.outputs = {
            'audio_out': this.gainNode
        };

        // Define signal types
        this.inputTypes = {
            'audio_in': 'AUDIO'
        };
        this.outputTypes = {
            'audio_out': 'AUDIO'
        };

        this.setDistortionCurve(this.parameters.amount.value);
        this.gainNode.gain.value = 0.5; // Compensate for volume increase from distortion
        console.log(`DistortionModule ${id} initialized.`);
    }

    // Creates the distortion curve
    setDistortionCurve(amount) {
        const k = typeof amount === 'number' ? amount : 50;
        const n_samples = 44100;
        const curve = new Float32Array(n_samples);
        const deg = Math.PI / 180;
        for (let i = 0; i < n_samples; i++) {
            const x = i * 2 / n_samples - 1;
            curve[i] = (3 + k) * x * 20 * deg / (Math.PI + k * Math.abs(x));
        }
        this.waveShaper.curve = curve;
        console.log(`DistortionModule ${this.id}: Distortion curve set with amount ${amount}`);
    }

    // Override setParameter to handle distortion amount
    setParameter(param, value) {
        if (param === 'amount') {
            this.parameters.amount.value = value; // Update internal parameter state
            this.setDistortionCurve(value);
            console.log(`DistortionModule ${this.id}: Amount set to ${value}`);
        } else {
            // Call super.setParameter for other potential AudioParam properties (though none currently)
            super.setParameter(param, value); 
        }
    }
}

export { DistortionModule };
