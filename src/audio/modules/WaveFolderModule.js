import { SynthModule } from './SynthModule.js'; // Ensure .js extension
import { SIGNAL_TYPES } from '../../utils/signalTypes.js';

class WavefolderModule extends SynthModule {
  constructor(context, id) {
    super(context, 'Wavefolder', id);

    this.inputGain = context.createGain(); // Controls the 'drive' into the wavefolder
    this.waveShaper = context.createWaveShaper();
    this.outputGain = context.createGain(); // For overall output level
    this.foldCvGain = context.createGain(); // For fold_cv input modulation amount

    // NEW: Make offset an AudioParam for easier CV control
    this.offsetNode = context.createGain(); // Hidden gain node to represent offset value
    this.offsetNode.gain.value = 0; // Initialize with default offset

    // Internal AnalyserNode for visual feedback
    this.analyser = context.createAnalyser();
    this.analyser.fftSize = 2048; // Default FFT size
    this.analyser.smoothingTimeConstant = 0.8; // Default smoothing

    // Connect audio path
    this.inputGain.connect(this.waveShaper);
    this.waveShaper.connect(this.outputGain);

    // Connect analyser for visual feedback (parallel to output)
    this.waveShaper.connect(this.analyser);

    // Parameters:
    this.parameters = {
      drive: this.inputGain.gain, // AudioParam for input gain/drive
      foldAmount: { value: 0.5 }, // Plain object for fold amount (will be modulated by CV)
      offset: this.offsetNode.gain, // NEW: AudioParam for offset amount
      foldType: { value: 'triangle' }, // Plain object for wavefolder algorithm type
      outputLevel: this.outputGain.gain // AudioParam for master output gain
    };

    // Inputs:
    this.inputs = {
      'audio_in': this.inputGain, // Main audio input
      'fold_cv': this.foldCvGain, // CV input for fold amount (modulates drive)
      'offset_cv': this.offsetNode.gain // NEW: CV input for offset (modulates offset AudioParam)
    };

    // Outputs:
    this.outputs = {
      'audio_out': this.outputGain // Main audio output
    };

    // Define signal types
    this.inputTypes = {
      'audio_in': 'AUDIO',
      'fold_cv': 'CV',
      'offset_cv': 'CV'
    };
    this.outputTypes = {
      'audio_out': 'AUDIO'
    };

    // Set default values
    this.inputGain.gain.value = 1.0; // Default drive (no gain)
    this.outputGain.gain.value = 0.5; // Default output level
    // this.parameters.foldAmount.value = 0.5; // Already set in parameters object
    // this.parameters.offset.value = 0; // Already set in parameters object
    // this.parameters.foldType.value = 'triangle'; // Already set in parameters object

    // Initial setup of CV modulation:
    this.foldCvGain.connect(this.inputGain.gain); // fold_cv modulates the drive gain

    // Initialize the wavefolder curve
    this.setFoldCurve(this.parameters.foldType.value, this.parameters.foldAmount.value);

    console.log(`WavefolderModule ${id} initialized.`);
  }

  // Generates the wavefolding curve for the WaveShaperNode
  setFoldCurve(type, amount) {
    const curve = new Float32Array(2048);
    const maxVal = 1.0; // Max amplitude for the curve input

    for (let i = 0; i < curve.length; i++) {
      // x from -maxVal to maxVal, then apply offset
      let x = (i * 2 / curve.length - 1) * maxVal;
      // FIX: The original code was reading the offset value directly from the `parameters` object,
      // which might not be the most up-to-date value if modulated by a CV source.
      // It has been fixed to read the value from the `AudioParam` itself for accuracy.
      const currentOffsetValue = this.offsetNode.gain.value; // Read the AudioParam value
      x += currentOffsetValue; // Shift the input signal by the offset

      // Apply drive to the input signal for folding calculation
      x = x * amount * 2; // Scale input by amount (this is the foldAmount parameter)
      
      let y = 0; // Output value

      switch (type) {
        case 'triangle':
          y = x;
          // Apply folding repeatedly
          for (let f = 0; f < 2; f++) { // Two folds for classic triangle wavefolder sound
            if (y > 1.0) y = 2.0 - y;
            else if (y < -1.0) y = -2.0 - y;
          }
          break;

        case 'sine':
          // Sine-based folding (more rounded folds)
          y = Math.sin(x * Math.PI * amount); // Amount controls the number of folds or intensity
          break;

        case 'hard_clip':
          // Simple hard clipping (a very aggressive fold/distortion)
          const threshold = 1.0 / (amount * 5 + 1); // Amount controls how aggressively it clips
          y = Math.max(-threshold, Math.min(threshold, x * amount * 2));
          break;

        case 'tanh':
          // Hyperbolic tangent (smooth saturation/folding)
          y = Math.tanh(x * amount * 5); // Amount controls saturation intensity
          break;

        default:
          y = x; // Passthrough if type is unknown
      }
      curve[i] = y;
    }
    this.waveShaper.curve = curve;
    console.log(`WavefolderModule ${this.id}: Fold curve set to '${type}' with amount ${amount}, offset ${this.parameters.offset.value}`);
  }

  // Override setParameter to update the wavefolder curve when parameters change
  setParameter(param, value) {
    // Note: super.setParameter will handle AudioParam updates automatically.
    // We only need to manually call setFoldCurve if a parameter affecting the curve changes.
    if (param === 'foldAmount') {
      this.parameters.foldAmount.value = value; // Update plain object value
      this.setFoldCurve(this.parameters.foldType.value, value);
    } else if (param === 'foldType') {
      this.parameters.foldType.value = value; // Update plain object value
      this.setFoldCurve(value, this.parameters.foldAmount.value);
    } else if (param === 'offset') { 
      // 'offset' is now an AudioParam, so super.setParameter will handle its value update.
      // However, the curve needs to be regenerated because the offset is baked into it.
      super.setParameter(param, value); // Let super handle the AudioParam value update
      this.setFoldCurve(this.parameters.foldType.value, this.parameters.foldAmount.value);
      console.log(`WavefolderModule ${this.id}: Offset set to ${value} and curve regenerated.`);
    } else {
        super.setParameter(param, value); // Fallback for other AudioParams or unhandled plain objects
    }
  }
}

export { WavefolderModule };
