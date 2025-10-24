// =========================================================
// === FILE: src/audio/modules/GranularSynthesisModule.js ===
// =========================================================
// The main-thread class for our new Granular Synthesis module.
// It creates and manages an AudioWorkletNode that handles the core DSP,
// ensuring the algorithm runs on a dedicated audio thread for stability.

import { SynthModule } from './SynthModule.js';
import { SIGNAL_TYPES } from '../../utils/signalTypes.js';

class GranularSynthesisModule extends SynthModule {
  constructor(context, id) {
    super(context, 'GranularSynthesis', id);

    this.context = context;

    try {
      // Create the AudioWorkletNode. The name 'granular-synthesis-processor' must
      // match the name we register in the processor file.
      this.audioWorkletNode = new AudioWorkletNode(this.context, 'granular-synthesis-processor');
      console.log(`GranularSynthesisModule ${id}: AudioWorkletNode created successfully`);
    } catch (error) {
      console.error(`GranularSynthesisModule ${id}: Failed to create AudioWorkletNode:`, error);
      throw error;
    }

    // Create a GainNode to handle the main output volume.
    this.outputGain = this.context.createGain(); 
    this.outputGain.gain.value = 0.5; // Set a reasonable default volume

    // Add an AnalyserNode for visualization
    this.analyser = this.context.createAnalyser();
    this.analyser.fftSize = 2048;
    this.analyser.smoothingTimeConstant = 0.8;
    
    // Connect the AudioWorklet's output to the analyser, and the analyser's output to the main output gain.
    this.audioWorkletNode.connect(this.analyser);
    this.analyser.connect(this.outputGain);
    
    // Define parameters. The core DSP parameters are AudioParams on the AudioWorklet,
    // while others are one-shot values sent via message.
    this.parameters = {
      position: this.audioWorkletNode.parameters.get('position'),
      grainSize: this.audioWorkletNode.parameters.get('grainSize'),
      density: this.audioWorkletNode.parameters.get('density'),
      spread: this.audioWorkletNode.parameters.get('spread'),
      pitch: this.audioWorkletNode.parameters.get('pitch'),
      sample: { value: 0 }, // Plain object to select the sample
      outputLevel: this.outputGain.gain,
    };

    // Verify critical parameters exist before setting values
    if (!this.parameters.position || !this.parameters.grainSize || 
        !this.parameters.density || !this.parameters.spread || !this.parameters.pitch) {
      console.error('Some AudioParams are missing from AudioWorkletNode');
      throw new Error('Failed to get AudioParams from AudioWorkletNode');
    }

    // Set default values. We use setValueAtTime for a smooth start.
    const currentTime = this.context.currentTime;
    this.parameters.position.setValueAtTime(0.5, currentTime);
    this.parameters.grainSize.setValueAtTime(0.1, currentTime);
    this.parameters.density.setValueAtTime(0.5, currentTime);
    this.parameters.spread.setValueAtTime(0, currentTime);
    this.parameters.pitch.setValueAtTime(1, currentTime);
    
    // Define inputs.
    this.inputs = {
      'position_cv': this.audioWorkletNode.parameters.get('position'),
      'grain_size_cv': this.audioWorkletNode.parameters.get('grainSize'),
      'density_cv': this.audioWorkletNode.parameters.get('density'),
      'pitch_cv': this.audioWorkletNode.parameters.get('pitch'),
      'audio_in': this.audioWorkletNode, // Allow audio to be fed in
    };
    
    // Define outputs.
    this.outputs = {
      'audio_out': this.outputGain,
    };

    // Define signal types
    this.inputTypes = {
      'position_cv': 'CV',
      'grain_size_cv': 'CV',
      'density_cv': 'CV',
      'pitch_cv': 'CV',
      'audio_in': 'AUDIO'
    };
    this.outputTypes = {
      'audio_out': 'AUDIO'
    };
    
    console.log(`GranularSynthesisModule ${id} initialized successfully`);
  }
  
  /**
   * Set parameter values with proper AudioParam or message handling.
   */
  setParameter(param, value) {
    if (this.parameters.hasOwnProperty(param)) {
      const p = this.parameters[param];
      if (p instanceof AudioParam) {
        p.setValueAtTime(value, this.context.currentTime);
      } else if (typeof p === 'object' && 'value' in p) {
        p.value = value;
      }
      
      // Send a message to the AudioWorklet for non-AudioParam parameters or to trigger actions.
      if (this.audioWorkletNode && this.audioWorkletNode.port) {
        this.audioWorkletNode.port.postMessage({
          type: 'update_param',
          param: param,
          value: value
        });
      }
    } else {
      super.setParameter(param, value);
    }
  }

  /**
   * Get parameter values. This is crucial for the UI to display the correct state.
   */
  getParameter(param) {
    if (this.parameters.hasOwnProperty(param)) {
      const p = this.parameters[param];
      if (p instanceof AudioParam) {
        return p.value;
      } else if (typeof p === 'object' && 'value' in p) {
        return p.value;
      }
      return p;
    }
    return super.getParameter(param);
  }
  
  /**
   * Dispose of the module's audio nodes to prevent memory leaks.
   */
  dispose() {
    if (this.audioWorkletNode) {
      this.audioWorkletNode.disconnect();
      if (this.audioWorkletNode.port) {
         this.audioWorkletNode.port.close();
      }
    }
    if (this.outputGain) {
      this.outputGain.disconnect();
    }
    this.analyser.disconnect();
    super.dispose();
    console.log(`GranularSynthesisModule ${this.id} disposed`);
  }
}

export { GranularSynthesisModule };

