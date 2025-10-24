// =========================================================
// src/audio/modules/SynthModule.js
// =========================================================
// This is the base class for all your synth modules.
// It is well-structured and already includes a case for KarplusStrong.

class SynthModule extends EventTarget {
  constructor(context, type, id) {
    super(); // Call EventTarget constructor
    this.context = context;
    this.type = type;
    this.id = id;
    this.inputs = {}; // To be populated by subclasses
    this.outputs = {}; // To be populated by subclasses
    this.inputTypes = {}; // Signal types for inputs
    this.outputTypes = {}; // Signal types for outputs
    this.parameters = {}; // To be populated by subclasses
    this.position = { x: 0, y: 0 }; // Default position for React Flow
    this.dragHandle = '.custom-drag-handle'; // Default drag handle class

    console.log(`SynthModule created: ${this.type} with ID: ${this.id}`);
  }

  /**
   * Connects an output of this module to an input of another module or an AudioParam.
   * This is a utility method for internal module connections, not for AudioManager.
   * @param {AudioNode|AudioParam} sourceNode - The output node/param of this module.
   * @param {AudioNode|AudioParam} destination - The input node/param of the target.
   * @param {number} [outputIndex=0] - The index of the output on the source node.
   * @param {number} [inputIndex=0] - The index of the input on the destination node.
   */
  connect(sourceNode, destination, outputIndex = 0, inputIndex = 0) {
    try {
      if (destination instanceof AudioParam) {
        sourceNode.connect(destination);
      } else if (destination instanceof AudioNode) {
        sourceNode.connect(destination, outputIndex, inputIndex);
      } else {
        console.warn(`SynthModule ${this.id}: Invalid destination for connection.`);
      }
    } catch (e) {
      console.error(`SynthModule ${this.id}: Error connecting nodes:`, e);
    }
  }

  /**
   * Disconnects an output of this module from a specific destination.
   * @param {AudioNode|AudioParam} sourceNode - The output node/param of this module.
   * @param {AudioNode|AudioParam} [destination] - The specific destination to disconnect from. If null, disconnects all.
   */
  disconnect(sourceNode, destination) {
    try {
      if (destination) {
        sourceNode.disconnect(destination);
      } else {
        sourceNode.disconnect(); // Disconnect all connections from this sourceNode
      }
    } catch (e) {
      console.warn(`SynthModule ${this.id}: Error disconnecting node (might not have been connected or invalid):`, e.message);
    }
  }

  /**
   * Sets a parameter value for the module.
   * Subclasses should override this for specific parameter handling.
   * @param {string} param - The name of the parameter.
   * @param {*} value - The value to set.
   */
  setParameter(param, value) {
    if (this.parameters[param] instanceof AudioParam) {
      this.parameters[param].value = value;
    } else if (this.parameters.hasOwnProperty(param) && typeof this.parameters[param] === 'object' && 'value' in this.parameters[param]) {
      // For parameters stored as plain objects with a 'value' property
      this.parameters[param].value = value;
    } else if (this.parameters.hasOwnProperty(param)) {
      // For direct properties on the parameters object (e.g., string types)
      this.parameters[param] = value;
    } else {
      console.warn(`SynthModule ${this.id}: Parameter '${param}' not found or not settable.`);
    }
  }

  /**
   * Gets a parameter value for the module, including default fallbacks.
   * This method is now part of the base class for all modules.
   * @param {string} paramName - The name of the parameter to get.
   * @returns {*} The current value of the parameter or its default.
   */
  getParameter(paramName) {
    let value;
    // First, try to get the value from the module instance's parameters
    if (this.parameters && Object.prototype.hasOwnProperty.call(this.parameters, paramName)) {
      const paramRef = this.parameters[paramName];
      if (paramRef instanceof AudioParam) {
        value = paramRef.value;
      } else if (typeof paramRef === 'object' && paramRef !== null && 'value' in paramRef) {
        value = paramRef.value;
      } else {
        value = paramRef; // Fallback for direct properties (e.g., string types like waveform)
      }
    }

    // If value is still undefined or null, apply defaults based on module type
    if (value === undefined || value === null) {
        switch (this.type) { // Use this.type here
            case 'VCO':
                if (paramName === 'frequency') return 440;
                if (paramName === 'detune') return 0;
                if (paramName === 'waveform') return 'sawtooth';
                break;
            case 'VCF':
                if (paramName === 'frequency') return 1000;
                if (paramName === 'resonance') return 1;
                if (paramName === 'type') return 'lowpass';
                break;
            case 'VCA':
                if (paramName === 'gain') return 0.5;
                break;
            case 'ADSR':
                if (paramName === 'attack') return 0.1;
                if (paramName === 'decay') return 0.3;
                if (paramName === 'sustain') return 0.7;
                if (paramName === 'release') return 0.5;
                break;
            case 'LFO':
                if (paramName === 'frequency') return 2;
                if (paramName === 'waveform') return 'sine';
                if (paramName === 'amplitude') return 100;
                break;
            case 'Noise':
                if (paramName === 'gain') return 0.5;
                break;
            case 'Delay':
                if (paramName === 'delayTime') return 0.8;
                if (paramName === 'feedback') return 0.7;
                if (paramName === 'mix') return 0.6;
                break;
            case 'Distortion':
                if (paramName === 'amount') return 50;
                break;
            case 'ChorusFlanger':
                if (paramName === 'delayTime') return 0.005;
                if (paramName === 'depth') return 0.003;
                if (paramName === 'rate') return 0.8;
                if (paramName === 'feedback') return 0;
                if (paramName === 'mix') return 0.5;
                break;
            case 'LadderFilter':
                if (paramName === 'frequency') return 1000;
                if (paramName === 'resonance') return 1;
                if (paramName === 'drive') return 1;
                break;
            case 'MultiTrackSequencer':
                if (paramName === 'tempo') return 120;
                // 'tracks' parameter is complex, handled by module directly.
                break;
            case 'Mixer':
                if (paramName === 'gain1') return 0.5;
                if (paramName === 'gain2') return 0.5;
                if (paramName === 'gain3') return 0.5;
                if (paramName === 'gain4') return 0.5;
                if (paramName === 'masterGain') return 1.0;
                break;
            case 'Wavefolder':
                if (paramName === 'drive') return 1.0;
                if (paramName === 'foldAmount') return 0.5;
                if (paramName === 'offset') return 0;
                if (paramName === 'foldType') return 'triangle';
                if (paramName === 'outputLevel') return 0.5;
                break;
            case 'FMSynth':
                // For FMSynth, its own setParameter/getParameter handles complex logic
                // so we might just return the value or a specific default here.
                if (paramName === 'frequency') return 220;
                if (paramName === 'op1Ratio') return 1;
                if (paramName === 'op1Waveform') return 'sine';
                if (paramName === 'op2Ratio') return 2;
                if (paramName === 'op2Waveform') return 'sine';
                if (paramName === 'op2ModIndex') return 50;
                if (paramName === 'outputLevel') return 1;
                if (paramName === 'algorithm') return '1->2';
                break;
            case 'WavetableOsc':
                if (paramName === 'frequency') return 440;
                if (paramName === 'wavetableName') return 'SawToSine';
                if (paramName === 'wavePosition') return 0;
                if (paramName === 'phaseOffset') return 0;
                if (paramName === 'pwm') return 0.5;
                if (paramName === 'interpolation') return 'linear';
                if (paramName === 'outputLevel') return 0.5;
                break;
            case 'Clock':
                if (paramName === 'tempo') return 120;
                break;
            case 'Quantizer':
                if (paramName === 'scale') return 'chromatic';
                if (paramName === 'rootNote') return 'C';
                break;
            case 'Oscilloscope':
                if (paramName === 'fftSize') return 2048;
                if (paramName === 'smoothingTimeConstant') return 0.8;
                break;
            case 'RingModulator':
                if (paramName === 'mix') return 0.5;
                if (paramName === 'carrierGain') return 1.0;
                break;
            // NEW: KarplusStrongModule defaults
            case 'KarplusStrong':
                if (paramName === 'frequency') return 440;
                if (paramName === 'damping') return 2000;
                if (paramName === 'feedback') return 0.98;
                if (paramName === 'pluckAmplitude') return 0.5;
                break;
            // NEW: FormantFilterModule defaults
            case 'FormantFilter':
                if (paramName === 'vowel') return 'A';
                if (paramName === 'spread') return 0;
                if (paramName === 'resonance') return 2;
                if (paramName === 'mix') return 0.5;
                if (paramName === 'gain') return 1.0;
                break;
            // NEW: FlangerModule defaults
            case 'Flanger':
                if (paramName === 'rate') return 0.8;
                if (paramName === 'depth') return 0.003;
                if (paramName === 'feedback') return 0.5;
                if (paramName === 'mix') return 0.5;
                if (paramName === 'lfoWaveform') return 'sine';
                break;
            // NEW: TB303Module defaults
            case 'TB303':
                if (paramName === 'frequency') return 440;
                if (paramName === 'waveform') return 'sawtooth';
                if (paramName === 'cutoff') return 1000;
                if (paramName === 'resonance') return 5;
                if (paramName === 'accent') return 0.7;
                break;
            default:
                // If no specific default is found, return the the value as is, or undefined.
                return value;
        }
    }
    // If a value was found (not undefined/null) from actualModuleInstance or a specific default, return it.
    return value;
  }

  /**
   * Disposes of the module's Web Audio API resources.
   * Subclasses should override this to disconnect their specific nodes.
   */
  dispose() {
    console.warn(`SynthModule ${this.id}: dispose method not implemented by subclass.`);
    // Default dispose: attempt to disconnect all outputs.
    Object.values(this.outputs).forEach(outputNode => {
      try {
        if (outputNode instanceof AudioNode) {
          outputNode.disconnect();
        }
      } catch (e) {
        console.warn(`SynthModule ${this.id}: Error during default dispose for output:`, e.message);
      }
    });
  }
}

export { SynthModule };
