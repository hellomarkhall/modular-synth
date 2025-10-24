import { SynthModule } from './SynthModule.js'; // Import the base class, ensure .js extension
import { SIGNAL_TYPES } from '../../utils/signalTypes.js';

// Oscilloscope Module (New)
// This module represents the final output to the speakers.
class OscilloscopeModule extends SynthModule {
  constructor(context, id) {
    super(context, 'Oscilloscope', id);
    
    this.inputNode = context.createGain(); // Input node for the module
    this.analyser = context.createAnalyser(); // Web Audio AnalyserNode
    this.outputNode = context.createGain(); // Output node for the module (passes audio through)

    // Connect the input node to both the analyser AND the output node
    this.inputNode.connect(this.analyser);
    this.inputNode.connect(this.outputNode); // <--- This passes the signal through

    this.analyser.fftSize = 2048; // Default FFT size, can be param
    this.bufferLength = this.analyser.frequencyBinCount; // Number of data points
    this.dataArray = new Uint8Array(this.bufferLength); // Array to hold waveform data

    this.inputs = {
      'audio_in': this.inputNode // Audio input to the module
    };
    this.outputs = {
      'audio_out': this.outputNode // Audio output from the module
    };

    // Define signal types
    this.inputTypes = {
      'audio_in': 'AUDIO'
    };
    this.outputTypes = {
      'audio_out': 'AUDIO'
    }; 

    this.parameters = {
      // Expose fftSize and smoothingTimeConstant as plain object parameters
      // as they are direct properties of AnalyserNode, not AudioParams.
      fftSize: { value: this.analyser.fftSize }, 
      smoothingTimeConstant: { value: this.analyser.smoothingTimeConstant } 
    };

    console.log(`OscilloscopeModule ${id} initialized. AnalyserNode created.`);
  }

  // Override setParameter to update analyser properties
  setParameter(param, value) {
    // Check if the parameter is one we handle specifically for AnalyserNode properties
    if (param === 'fftSize') {
      this.parameters.fftSize.value = value; // Update internal parameter state
      this.analyser.fftSize = value; // Apply to the AnalyserNode
      this.bufferLength = this.analyser.frequencyBinCount; // Recalculate buffer length
      this.dataArray = new Uint8Array(this.bufferLength); // Reinitialize data array
      console.log(`OscilloscopeModule ${this.id}: fftSize set to ${value}`);
    } else if (param === 'smoothingTimeConstant') {
      this.parameters.smoothingTimeConstant.value = value; // Update internal parameter state
      this.analyser.smoothingTimeConstant = value; // Apply to the AnalyserNode
      console.log(`OscilloscopeModule ${this.id}: smoothingTimeConstant set to ${value}`);
    } else {
      // Call super.setParameter for any other parameters (e.g., AudioParams, though none currently here)
      super.setParameter(param, value); 
    }
  }

  // Method to get current waveform data
  getWaveform() {
    this.analyser.getByteTimeDomainData(this.dataArray); // Get waveform data
    return this.dataArray;
  }

  // Method to get current frequency data (optional, for spectrum visualizer)
  getFrequencyData() {
    this.analyser.getByteFrequencyData(this.dataArray); // Get frequency data
    return this.dataArray;
  }
}

export { OscilloscopeModule };
