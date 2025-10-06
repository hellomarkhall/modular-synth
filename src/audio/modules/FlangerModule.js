// =========================================================
// src/audio/modules/FlangerModule.js
// =========================================================
import { SynthModule } from './SynthModule.js';

class FlangerModule extends SynthModule {
  constructor(context, id) {
    super(context, 'Flanger', id);
    
    // Create the core Web Audio API nodes for the flanger effect
    this.inputGain = context.createGain(); // Primary input gain for the module
    this.lfo = context.createOscillator(); // LFO to modulate the delay time
    this.delayNode = context.createDelay(1.0); // Delay node with a max delay of 1s
    this.feedbackGain = context.createGain(); // Gain for the feedback loop
    this.outputGain = context.createGain(); // Output gain for the module
    this.wetGain = context.createGain(); // Gain for the wet (flanged) signal
    this.dryGain = context.createGain(); // Gain for the dry (unaffected) signal
    this.outputMixer = context.createGain(); // Final mixer to combine dry and wet signals

    // LFO parameters
    this.lfo.type = 'sine'; // Default LFO waveform
    this.lfo.frequency.value = 0.8; // Default LFO rate in Hz
    this.lfo.start(0);

    // Initial parameter values
    this.delayNode.delayTime.value = 0.005; // Base delay time in seconds (typically very short)
    this.feedbackGain.gain.value = 0.5; // Amount of feedback (0 to 1)
    this.lfoDepth = 0.003; // Modulation depth (amount the LFO changes the delay time)
    this.mix = 0.5; // Dry/wet mix

    // Internal Connections
    // LFO to delay time via a gain node (LFO Depth)
    this.lfoDepthGain = context.createGain();
    this.lfoDepthGain.gain.value = this.lfoDepth;
    this.lfo.connect(this.lfoDepthGain);
    this.lfoDepthGain.connect(this.delayNode.delayTime);

    // Dry path: Input -> Dry Gain -> Output Mixer
    this.inputGain.connect(this.dryGain);
    this.dryGain.connect(this.outputMixer);

    // Wet path: Input -> Delay -> Feedback Gain -> Delay (feedback loop)
    // Delay -> Wet Gain -> Output Mixer
    this.inputGain.connect(this.delayNode);
    this.delayNode.connect(this.wetGain);
    this.delayNode.connect(this.feedbackGain);
    this.feedbackGain.connect(this.delayNode); // Feedback loop

    this.wetGain.connect(this.outputMixer);

    // Define the module's parameters, inputs, and outputs
    this.parameters = {
      delayTime: this.delayNode.delayTime, // Base delay time
      feedback: this.feedbackGain.gain, // Feedback amount
      depth: { value: this.lfoDepth }, // LFO depth (not a native AudioParam)
      rate: this.lfo.frequency, // LFO rate
      lfoWaveform: { value: this.lfo.type }, // LFO waveform type (not a native AudioParam)
      mix: { value: this.mix }, // Dry/wet mix (not a native AudioParam)
    };

    this.inputs = {
      'audio_in': this.inputGain, // Primary audio input
      'lfo_rate_cv': this.lfo.frequency, // CV for LFO rate
      'lfo_depth_cv': this.lfoDepthGain.gain, // CV for LFO depth
    };

    this.outputs = {
      'audio_out': this.outputMixer, // Final audio output
    };

    console.log(`FlangerModule ${id} initialized.`);
  }

  // Override setParameter to handle non-AudioParam parameters and special logic
  setParameter(param, value) {
    switch (param) {
      case 'lfoWaveform':
        const validTypes = ['sine', 'square', 'sawtooth', 'triangle'];
        if (validTypes.includes(value)) {
          this.lfo.type = value;
          this.parameters.lfoWaveform.value = value;
          console.log(`FlangerModule ${this.id}: LFO waveform set to ${value}`);
        } else {
          console.warn(`FlangerModule ${this.id}: Invalid LFO waveform type '${value}'.`);
        }
        break;
      case 'depth':
        this.lfoDepth = value;
        this.lfoDepthGain.gain.value = value;
        this.parameters.depth.value = value;
        console.log(`FlangerModule ${this.id}: LFO depth set to ${value}`);
        break;
      case 'mix':
        this.mix = value;
        this.dryGain.gain.value = 1 - value;
        this.wetGain.gain.value = value;
        this.parameters.mix.value = value;
        console.log(`FlangerModule ${this.id}: Mix set to ${value}, Dry: ${1 - value}, Wet: ${value}`);
        break;
      default:
        // For other parameters (AudioParams), call the base class method
        super.setParameter(param, value);
        break;
    }
  }

  // Override the dispose method to stop the LFO when the module is removed
  dispose() {
    this.lfo.stop();
    this.lfo.disconnect();
    this.inputGain.disconnect();
    this.delayNode.disconnect();
    this.feedbackGain.disconnect();
    this.outputGain.disconnect();
    this.wetGain.disconnect();
    this.dryGain.disconnect();
    this.outputMixer.disconnect();
    super.dispose();
  }
}

export { FlangerModule };
