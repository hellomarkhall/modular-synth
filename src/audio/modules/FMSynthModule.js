// src/audio/modules/FMSynthModule.js

import { SynthModule } from './SynthModule.js'; // Ensure .js extension

class FMSynthModule extends SynthModule { // Changed from export default
  constructor(context, id) { // Changed audioCtx to context for consistency
    super(context, 'FMSynth', id);

    this.context = context; // Changed audioCtx to context
    console.log(`FMSynthModule ${id} constructor called.`);

    // === Oscillators ===
    this.op1 = context.createOscillator(); // Carrier
    this.op2 = context.createOscillator(); // Modulator
    console.log(`FMSynthModule ${id}: Oscillators created.`);

    // === Gains ===
    this.op1Gain = context.createGain(); // Controls output level of Op1
    this.op2Gain = context.createGain(); // Controls modulation depth (mod index)
    console.log(`FMSynthModule ${id}: Gain nodes created.`);

    // === Routing ===
    // Op2 (modulator) output connects to Op2Gain (modulation depth control)
    this.op2.connect(this.op2Gain);
    // Op2Gain output modulates Op1's frequency
    this.op2Gain.connect(this.op1.frequency); // FM modulation
    // Op1 (carrier) output connects to Op1Gain (carrier level control)
    this.op1.connect(this.op1Gain);
    // Main output gain node for the module
    this.output = context.createGain();
    // Op1Gain output connects to the module's main output
    this.op1Gain.connect(this.output);
    console.log(`FMSynthModule ${id}: Audio graph connected.`);

    // === Analyser for Oscilloscope ===
    this.analyser = context.createAnalyser();
    this.output.connect(this.analyser);
    console.log(`FMSynthModule ${id}: Analyser connected.`);

    // === Defaults ===
    this.baseFreq = 220; // Internal base frequency for calculations
    this.op1.type = 'sine';
    this.op2.type = 'sine';
    console.log(`FMSynthModule ${id}: Default waveforms set.`);

    // Set initial gain values directly on the AudioParams
    // These will also be reflected in the 'parameters' object below
    this.op2Gain.gain.value = 50; // Initial modulation index (depth)
    this.op1Gain.gain.value = 0.3; // Initial carrier output gain
    this.output.gain.value = 1; // Initial module output level
    console.log(`FMSynthModule ${id}: Initial gain values set.`);

    // === Define Inputs and Outputs for React Flow and AudioManager ===
    this.inputs = {
      'mod_in': this.op2Gain.gain, // Allows external control of modulation index
      // 'base_freq_cv' connects directly to op1.frequency.
      // If an external connection is made here, it will override the internal frequency calculation for op1.
      // If the intention is for it to modulate the *baseFreq* before ratios, the routing needs adjustment.
      'base_freq_cv': this.op1.frequency
    };
    this.outputs = {
      'audio_out': this.output, // Main audio output of the FM synth
    };

    // Define signal types
    this.inputTypes = {
      'mod_in': 'CV',
      'base_freq_cv': 'FREQUENCY'
    };
    this.outputTypes = {
      'audio_out': 'AUDIO'
    };

    console.log(`FMSynthModule ${id}: Inputs and Outputs defined.`);

    // === Parameters for UI Binding ===
    // 'frequency' is a plain object, representing the master base frequency.
    // op1.frequency and op2.frequency are derived from this and their respective ratios.
    this.parameters = {
      frequency: { value: this.baseFreq }, // Master frequency control (plain object)
      op1Ratio: { value: 1 }, // Multiplier for Op1 frequency (plain object)
      op1Waveform: { value: 'sine' }, // Op1 waveform type (plain object)
      op2Ratio: { value: 2 }, // Multiplier for Op2 frequency (plain object)
      op2Waveform: { value: 'sine' }, // Op2 waveform type (plain object)
      op2ModIndex: this.op2Gain.gain, // Modulation depth control (AudioParam)
      outputLevel: this.output.gain, // Module's overall output gain (AudioParam)
      algorithm: { value: '1->2' } // Placeholder for future routing algorithms
    };
    console.log(`FMSynthModule ${id}: Parameters defined.`);

    // Set initial oscillator frequencies using the defined parameters
    // This ensures they start at the correct frequency based on initial settings
    this.op1.frequency.value = this.parameters.frequency.value * this.parameters.op1Ratio.value;
    this.op2.frequency.value = this.parameters.frequency.value * this.parameters.op2Ratio.value;
    console.log(`FMSynthModule ${id}: Initial op1 frequency: ${this.op1.frequency.value}Hz, op2 frequency: ${this.op2.frequency.value}Hz`);

    // Start oscillators immediately. They will produce sound if connected to output.
    this.op1.start();
    this.op2.start();
    console.log(`FMSynthModule ${id}: Oscillators started.`);
  }

  /**
   * Retrieves the current value of a module parameter.
   * Handles both AudioParam and plain object parameters.
   * @param {string} param - The name of the parameter.
   * @returns {number|string} The value of the parameter.
   */
  getParameter(param) {
    const paramRef = this.parameters[param];
    if (paramRef instanceof AudioParam) {
      // If it's an AudioParam, return its current value
      return paramRef.value;
    }
    // If it's a plain object with a 'value' property, return that value
    // Otherwise, return undefined or handle as needed
    return paramRef?.value;
  }

  /**
   * Sets the value of a module parameter.
   * Updates AudioParams smoothly and handles internal logic for derived parameters.
   * @param {string} param - The name of the parameter to set.
   * @param {number|string} value - The new value for the parameter.
   */
  setParameter(param, value) {
    const paramRef = this.parameters[param];
    console.log(`FMSynthModule ${this.id}: setParameter called for '${param}' with value: ${value}`);

    if (paramRef instanceof AudioParam) {
      // For AudioParams, use setValueAtTime for smooth changes
      paramRef.setValueAtTime(value, this.context.currentTime); // Changed audioCtx to context
      console.log(`  AudioParam '${param}' set to: ${paramRef.value}`);
    } else if (paramRef && typeof paramRef === 'object' && 'value' in paramRef) {
      // For plain objects with a 'value' property, update the value directly
      paramRef.value = value;
      console.log(`  Plain parameter '${param}' value set to: ${paramRef.value}`);
    } else {
      // Fallback for parameters not explicitly defined as AudioParam or { value: X }
      // This case should ideally not be hit if all parameters are properly defined in this.parameters
      this.parameters[param] = value;
      console.warn(`  FMSynthModule ${this.id}: Parameter '${param}' not found in expected format, setting directly.`);
    }

    // Handle specific logic for parameters that affect multiple AudioParams or internal state
    switch (param) {
      case 'frequency':
        this.baseFreq = value; // Update the internal base frequency
        // Update both oscillator frequencies based on the new baseFreq and their current ratios
        this.op1.frequency.setValueAtTime(this.baseFreq * this.parameters.op1Ratio.value, this.context.currentTime); // Changed audioCtx to context
        this.op2.frequency.setValueAtTime(this.baseFreq * this.parameters.op2Ratio.value, this.context.currentTime); // Changed audioCtx to context
        console.log(`  'frequency' updated. op1.freq: ${this.op1.frequency.value}, op2.freq: ${this.op2.frequency.value}`);
        break;
      case 'op1Ratio':
        // Update op1 frequency based on the current baseFreq and the new op1Ratio
        this.op1.frequency.setValueAtTime(this.baseFreq * value, this.context.currentTime); // Changed audioCtx to context
        console.log(`  'op1Ratio' updated. op1.freq: ${this.op1.frequency.value}`);
        break;
      case 'op2Ratio':
        // Update op2 frequency based on the current baseFreq and the new op2Ratio
        this.op2.frequency.setValueAtTime(this.baseFreq * value, this.context.currentTime); // Changed audioCtx to context
        console.log(`  'op2Ratio' updated. op2.freq: ${this.op2.frequency.value}`);
        break;
      case 'op1Waveform':
        this.op1.type = value;
        console.log(`  'op1Waveform' set to: ${this.op1.type}`);
        break;
      case 'op2Waveform':
        this.op2.type = value;
        console.log(`  'op2Waveform' set to: ${this.op2.type}`);
        break;
      case 'op2ModIndex':
      case 'outputLevel':
        // These are AudioParams, handled by the generic AudioParam setting above.
        // No additional specific logic needed here.
        break;
      case 'algorithm':
        // Placeholder: extend later to support multiple routing modes
        console.log(`  'algorithm' set to: ${value} (logic not yet implemented)`);
        break;
    }
  }

  /**
   * Disposes of the module's audio nodes to prevent memory leaks.
   */
  dispose() {
    console.log(`FMSynthModule ${this.id}: Disposing module.`);
    try {
      this.op1.stop();
      this.op1.disconnect();
      this.op2.stop();
      this.op2.disconnect();
      this.op2Gain.disconnect();
      this.op1Gain.disconnect();
      this.output.disconnect();
      this.analyser.disconnect();
      console.log(`FMSynthModule ${this.id}: All nodes disconnected and stopped.`);
    } catch (e) {
      console.warn(`FMSynthModule ${this.id} dispose error:`, e);
    }
  }
}
export { FMSynthModule }; // Changed to named export
