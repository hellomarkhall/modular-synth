// =========================================================
// src/audio/modules/WavetableOscillatorModule.js (Fixed and Refactored)
// =========================================================
import { SynthModule } from './SynthModule.js';

/**
 * @class WavetableOscillatorModule
 * @description Generates complex, evolving waveforms by interpolating through a bank of wavetables.
 * This module uses a WaveShaperNode for high-quality, continuous waveform morphing.
 */
class WavetableOscillatorModule extends SynthModule {
  constructor(context, id) {
    super(context, 'WavetableOsc', id);

    this.oscillator = context.createOscillator(); // Base oscillator for pitch and phase
    this.waveShaper = context.createWaveShaper(); // For shaping the waveform based on wavetable
    this.outputGain = context.createGain(); // Master output gain

    // CV input gain nodes. These will not be connected directly to AudioParams,
    // but their `gain.value` will be read to modulate the parameters.
    this.freqCvGain = context.createGain(); 
    this.wavePosCvGain = context.createGain();
    this.phaseOffsetCvGain = context.createGain();
    this.pwmCvGain = context.createGain();

    // Analyser for visual feedback
    this.analyser = context.createAnalyser();
    this.analyser.fftSize = 2048;
    this.analyser.smoothingTimeConstant = 0.8;

    // Internal state for wavetable bank
    this.wavetableBank = new Map();
    this.numFramesPerWavetable = 64;
    this.frameResolution = 2048;
    this.oversampleFactor = 4;

    // Generate predefined wavetables
    this.generateDefaultWavetables();

    // Connect audio path: Oscillator -> WaveShaper -> OutputGain
    this.oscillator.type = 'sine'; // Use sine for clean base
    this.oscillator.connect(this.waveShaper);
    this.waveShaper.connect(this.outputGain);

    // Connect analyser to output for visualization
    this.outputGain.connect(this.analyser);

    // Start the base oscillator
    this.oscillator.start();

    // Parameters for UI binding and serialization
    this.parameters = {
      frequency: this.oscillator.frequency,
      wavetableName: { value: 'SawToSine' },
      wavePosition: { value: 0.0 },
      phaseOffset: { value: 0.0 },
      pwm: { value: 0.5 },
      interpolation: { value: 'linear' },
      outputLevel: this.outputGain.gain,
    };

    // Inputs. CV inputs are connected to dedicated GainNodes for easy modulation.
    this.inputs = {
      'freq_cv': this.freqCvGain,
      'wave_pos_cv': this.wavePosCvGain,
      'phase_offset_cv': this.phaseOffsetCvGain,
      'pwm_cv': this.pwmCvGain,
    };

    // Outputs
    this.outputs = {
      'audio_out': this.outputGain,
    };

    // Define signal types
    this.inputTypes = {
      'freq_cv': 'FREQUENCY',
      'wave_pos_cv': 'CV',
      'phase_offset_cv': 'CV',
      'pwm_cv': 'CV'
    };
    this.outputTypes = {
      'audio_out': 'AUDIO'
    };

    // Connect freq_cv directly to the oscillator's frequency AudioParam
    this.freqCvGain.connect(this.oscillator.frequency); 
    
    // Set initial wavetable and position
    this.setWavetableName(this.parameters.wavetableName.value);
    this.setWavetablePosition(this.parameters.wavePosition.value);
    this.setPhaseOffset(this.parameters.phaseOffset.value);
    this.setPwm(this.parameters.pwm.value);
    this.setInterpolationType(this.parameters.interpolation.value);

    console.log(`WavetableOscillatorModule ${id} initialized.`);
  }

  // --- Wavetable Generation Functions ---
  cubicInterpolate(y0, y1, y2, y3, mu) {
    const mu2 = mu * mu;
    const a0 = y3 - y2 - y0 + y1;
    const a1 = y0 - y1 - a0;
    const a2 = y2 - y0;
    const a3 = y1;
    return a0 * mu * mu2 + a1 * mu2 + a2 * mu + a3;
  }

  generateWaveformFrame(type, resolution, phaseShift = 0, pwmValue = 0.5) {
    const frame = new Float32Array(resolution);
    for (let j = 0; j < resolution; j++) {
      const x = (j / resolution) * 2 * Math.PI;
      const phaseX = x + (phaseShift * 2 * Math.PI);

      switch (type) {
        case 'sine':
          frame[j] = Math.sin(phaseX);
          break;
        case 'saw':
          frame[j] = (phaseX / Math.PI) - 1;
          break;
        case 'square':
          const clampedPwm = Math.max(0.01, Math.min(0.99, pwmValue));
          frame[j] = phaseX < (clampedPwm * 2 * Math.PI) ? 1 : -1;
          break;
        case 'triangle':
          frame[j] = Math.abs((phaseX / Math.PI) - 1) * 2 - 1;
          break;
        case 'noise':
          frame[j] = Math.random() * 2 - 1;
          break;
        default:
          frame[j] = 0;
      }
    }
    return frame;
  }

  generateDefaultWavetables() {
    // Wavetable 1: Saw to Sine Morph
    const sawToSineFrames = [];
    for (let i = 0; i < this.numFramesPerWavetable; i++) {
      const morphFactor = i / (this.numFramesPerWavetable - 1);
      const frame = new Float32Array(this.frameResolution);
      for (let j = 0; j < this.frameResolution; j++) {
        const x = (j / this.frameResolution) * 2 * Math.PI;
        const sine = Math.sin(x);
        const saw = (x / Math.PI) - 1;
        frame[j] = sine * (1 - morphFactor) + saw * morphFactor;
      }
      sawToSineFrames.push(frame);
    }
    this.wavetableBank.set('SawToSine', sawToSineFrames);

    // Wavetable 2: Basic Shapes (Sine, Tri, Saw, Square, Noise)
    const basicShapesFrames = [];
    basicShapesFrames.push(this.generateWaveformFrame('sine', this.frameResolution));
    basicShapesFrames.push(this.generateWaveformFrame('triangle', this.frameResolution));
    basicShapesFrames.push(this.generateWaveformFrame('saw', this.frameResolution));
    basicShapesFrames.push(this.generateWaveformFrame('square', this.frameResolution, 0, 0.5));
    basicShapesFrames.push(this.generateWaveformFrame('noise', this.frameResolution));
    while (basicShapesFrames.length < this.numFramesPerWavetable) {
      const prevFrame = basicShapesFrames[basicShapesFrames.length - 1];
      const nextBaseShapeIndex = (basicShapesFrames.length - 5) % 5;
      const nextFrameBase = [
        this.generateWaveformFrame('sine', this.frameResolution),
        this.generateWaveformFrame('triangle', this.frameResolution),
        this.generateWaveformFrame('saw', this.frameResolution),
        this.generateWaveformFrame('square', this.frameResolution, 0, 0.5),
        this.generateWaveformFrame('noise', this.frameResolution)
      ][nextBaseShapeIndex];

      const interpFactor = (basicShapesFrames.length % (this.numFramesPerWavetable / 5)) / (this.numFramesPerWavetable / 5);
      const newFrame = new Float32Array(this.frameResolution);
      for (let j = 0; j < this.frameResolution; j++) {
        newFrame[j] = prevFrame[j] * (1 - interpFactor) + nextFrameBase[j] * interpFactor;
      }
      basicShapesFrames.push(newFrame);
    }
    this.wavetableBank.set('BasicShapes', basicShapesFrames);

    // Wavetable 3: Pulse Width Modulation (PWM) - morphing square
    const pwmFrames = [];
    for (let i = 0; i < this.numFramesPerWavetable; i++) {
      const pulseWidth = 0.05 + (i / (this.numFramesPerWavetable - 1)) * 0.9;
      pwmFrames.push(this.generateWaveformFrame('square', this.frameResolution, 0, pulseWidth));
    }
    this.wavetableBank.set('PWM', pwmFrames);

    // Wavetable 4: Harmonic Series (simple additive)
    const harmonicFrames = [];
    for (let i = 0; i < this.numFramesPerWavetable; i++) {
        const numHarmonics = Math.floor(1 + (i / (this.numFramesPerWavetable - 1)) * 10);
        const frame = new Float32Array(this.frameResolution);
        for (let j = 0; j < this.frameResolution; j++) {
            const x = (j / this.frameResolution) * 2 * Math.PI;
            let sum = 0;
            for (let h = 1; h <= numHarmonics; h++) {
                sum += Math.sin(x * h) / h;
            }
            frame[j] = sum * 0.5;
        }
        harmonicFrames.push(frame);
    }
    this.wavetableBank.set('HarmonicSeries', harmonicFrames);


    console.log(`WavetableOscillatorModule ${this.id}: Generated default wavetables.`);
  }

  // --- Parameter Setters ---
  setWavetableName(name) {
    if (this.wavetableBank.has(name)) {
      this.parameters.wavetableName.value = name;
      this.updateWaveShaperCurve();
      console.log(`WavetableOscillatorModule ${this.id}: Wavetable set to ${name}`);
    } else {
      console.warn(`WavetableOscillatorModule ${this.id}: Wavetable '${name}' not found.`);
    }
  }

  setWavetablePosition(position) {
    this.parameters.wavePosition.value = position;
    this.updateWaveShaperCurve();
    console.log(`WavetableOscillatorModule ${this.id}: Wave position set to ${position.toFixed(2)}`);
  }

  setPhaseOffset(offset) {
    this.parameters.phaseOffset.value = offset; 
    this.updateWaveShaperCurve();
    console.log(`WavetableOscillatorModule ${this.id}: Phase offset set to ${offset.toFixed(2)}`);
  }

  setPwm(value) {
    this.parameters.pwm.value = value;
    this.updateWaveShaperCurve();
    console.log(`WavetableOscillatorModule ${this.id}: PWM set to ${value.toFixed(2)}`);
  }

  setInterpolationType(type) {
    this.parameters.interpolation.value = type;
    this.updateWaveShaperCurve();
    console.log(`WavetableOscillatorModule ${this.id}: Interpolation type set to ${type}`);
  }

  /**
   * Generates and applies a new WaveShaper curve based on the current parameters.
   * This is the core logic for the wavetable synthesis.
   */
  updateWaveShaperCurve() {
    const currentWavetableFrames = this.wavetableBank.get(this.parameters.wavetableName.value);
    if (!currentWavetableFrames || currentWavetableFrames.length === 0) {
      console.warn(`WavetableOscillatorModule ${this.id}: No wavetable frames available for curve update.`);
      this.waveShaper.curve = new Float32Array(this.frameResolution).fill(0);
      return;
    }

    // Apply CV modulation to parameters
    const cvModulationAmount = 0.5; // A factor to scale the CV input
    const modulatedWavePosition = this.parameters.wavePosition.value + (this.wavePosCvGain.gain.value * cvModulationAmount); 
    const modulatedPhaseOffset = this.parameters.phaseOffset.value + (this.phaseOffsetCvGain.gain.value * cvModulationAmount);
    const modulatedPwm = this.parameters.pwm.value + (this.pwmCvGain.gain.value * cvModulationAmount);

    const clampedWavePosition = Math.max(0, Math.min(1, modulatedWavePosition));
    const wrappedPhaseOffset = (modulatedPhaseOffset % 1 + 1) % 1;
    const clampedPwm = Math.max(0.01, Math.min(0.99, modulatedPwm));

    const maxFrameIndex = currentWavetableFrames.length > 1 ? currentWavetableFrames.length - 1 : 0;
    const frameIndex = clampedWavePosition * maxFrameIndex;
    const lowerFrameIndex = Math.floor(frameIndex);
    const upperFrameIndex = Math.min(Math.ceil(frameIndex), maxFrameIndex); // Clamp upper index

    const lowerFrame = currentWavetableFrames[lowerFrameIndex];
    const upperFrame = currentWavetableFrames[upperFrameIndex];

    const currentWaveform = new Float32Array(this.frameResolution * this.oversampleFactor);

    for (let i = 0; i < currentWaveform.length; i++) {
        const x_input_normalized = (i / currentWaveform.length) * 2 - 1;
        const phaseShifted_x_input = x_input_normalized + (wrappedPhaseOffset * 2 - 1); 
        const sampleIndexInFrame = ((phaseShifted_x_input + 1) / 2) * this.frameResolution;

        const j = Math.floor(sampleIndexInFrame); 
        const mu = sampleIndexInFrame - j; 

        const j_clamped = Math.max(0, Math.min(this.frameResolution - 1, j));
        const j_next_clamped = Math.max(0, Math.min(this.frameResolution - 1, j + 1));

        let interpolatedSample;

        // Interpolate within the lower and upper frames
        let interpolated_lower;
        let interpolated_upper;

        if (this.parameters.interpolation.value === 'linear') {
            interpolated_lower = lowerFrame[j_clamped] * (1 - mu) + (lowerFrame[j_next_clamped] || 0) * mu;
            if (upperFrame) {
                 interpolated_upper = upperFrame[j_clamped] * (1 - mu) + (upperFrame[j_next_clamped] || 0) * mu;
            } else {
                 interpolated_upper = interpolated_lower;
            }
        } else { // Cubic interpolation
            const y0_lower = lowerFrame[Math.max(0, j_clamped - 1)] || 0;
            const y1_lower = lowerFrame[j_clamped];
            const y2_lower = lowerFrame[j_next_clamped];
            const y3_lower = lowerFrame[Math.min(this.frameResolution - 1, j_clamped + 2)] || 0;
            interpolated_lower = this.cubicInterpolate(y0_lower, y1_lower, y2_lower, y3_lower, mu);

            if (upperFrame) {
                const y0_upper = upperFrame[Math.max(0, j_clamped - 1)] || 0;
                const y1_upper = upperFrame[j_clamped];
                const y2_upper = upperFrame[j_next_clamped];
                const y3_upper = upperFrame[Math.min(this.frameResolution - 1, j_clamped + 2)] || 0;
                interpolated_upper = this.cubicInterpolate(y0_upper, y1_upper, y2_upper, y3_upper, mu);
            } else {
                 interpolated_upper = interpolated_lower;
            }
        }

        // Interpolate between the two interpolated frames
        const frameInterpFactor = frameIndex - lowerFrameIndex;
        interpolatedSample = interpolated_lower * (1 - frameInterpFactor) + interpolated_upper * frameInterpFactor;
        
        currentWaveform[i] = interpolatedSample;
    }
    this.waveShaper.curve = currentWaveform;
  }

  setParameter(param, value) {
    switch (param) {
      case 'frequency':
      case 'outputLevel':
        super.setParameter(param, value);
        break;
      case 'wavetableName':
        this.setWavetableName(value);
        break;
      case 'wavePosition':
        this.setWavetablePosition(value);
        break;
      case 'phaseOffset':
        this.setPhaseOffset(value);
        break;
      case 'pwm':
        this.setPwm(value);
        break;
      case 'interpolation':
        this.setInterpolationType(value);
        break;
      default:
        super.setParameter(param, value);
        break;
    }
    console.log(`WavetableOscillatorModule ${this.id}: Parameter '${param}' set to ${value}`);
  }
}

export { WavetableOscillatorModule };
