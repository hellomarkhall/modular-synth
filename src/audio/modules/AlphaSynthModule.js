// =========================================================
// === FILE: src/audio/modules/AlphaSynthModule.js ===
// =========================================================
// The main-thread class for the Alpha-Synthesis module.
// It creates and manages an AudioWorkletNode that handles the core DSP
// via a WebAssembly binary.

import { SynthModule } from './SynthModule.js';
import { SIGNAL_TYPES } from '../../utils/signalTypes.js';

class AlphaSynthModule extends SynthModule {
  constructor(context, id) {
    super(context, 'AlphaSynth', id);

    this.context = context;
    this.isWasmLoaded = false;
    this.wasmLoadError = null;

    try {
      this.audioWorkletNode = new AudioWorkletNode(this.context, 'alpha-synth-processor');
      console.log(`AlphaSynth Module ${id}: AudioWorkletNode created successfully.`);
    } catch (error) {
      console.error(`AlphaSynth Module ${id}: Failed to create AudioWorkletNode:`, error);
      throw error;
    }

    this.outputGain = this.context.createGain(); 
    this.outputGain.gain.value = 0.5;

    this.analyser = this.context.createAnalyser();
    this.analyser.fftSize = 2048;
    this.analyser.smoothingTimeConstant = 0.8;
    
    this.audioWorkletNode.connect(this.analyser);
    this.analyser.connect(this.outputGain);
    
    this.parameters = {
      alpha: this.audioWorkletNode.parameters.get('alpha'),
      sweepSpeed: this.audioWorkletNode.parameters.get('sweepSpeed'),
      gain: this.audioWorkletNode.parameters.get('gain'),
      outputLevel: this.outputGain.gain,
    };

    if (!this.parameters.alpha || !this.parameters.sweepSpeed || !this.parameters.gain) {
      console.error('Some AudioParams are missing from AudioWorkletNode.');
      throw new Error('Failed to get AudioParams from AudioWorkletNode.');
    }

    const currentTime = this.context.currentTime;
    this.parameters.alpha.setValueAtTime(0.5, currentTime);
    this.parameters.sweepSpeed.setValueAtTime(0, currentTime);
    this.parameters.gain.setValueAtTime(0.5, currentTime);

    this.inputs = {
      'gain_cv': this.audioWorkletNode.parameters.get('gain'),
      'alpha_cv': this.audioWorkletNode.parameters.get('alpha'),
      'sweep_speed_cv': this.audioWorkletNode.parameters.get('sweepSpeed'),
    };
    
    this.outputs = {
      'audio_out': this.outputGain,
    };

    // Define signal types
    this.inputTypes = {
      'gain_cv': 'CV',
      'alpha_cv': 'CV',
      'sweep_speed_cv': 'CV'
    };
    this.outputTypes = {
      'audio_out': 'AUDIO'
    };
    
    this.audioWorkletNode.port.onmessage = (event) => {
      const { type, data } = event.data;
      if (type === 'wasm_ready') {
        this.isWasmLoaded = true;
        console.log(`AlphaSynth Module ${id}: Wasm module ready.`);
      } else if (type === 'wasm_error') {
        this.wasmLoadError = data;
        console.error(`AlphaSynth Module ${id}: Wasm error:`, data);
      }
    };
    
    console.log(`AlphaSynth Module ${id} initialized successfully.`);
    
    this.loadWasm();
  }
  
  async loadWasm() {
    try {
      const wasmUrl = '/audio/processors/alpha-synth-wasm.wasm';
      const response = await fetch(wasmUrl);
      const wasmBinary = await response.arrayBuffer();

      this.audioWorkletNode.port.postMessage({
        type: 'init_wasm',
        wasmBinary: wasmBinary,
      });
    } catch (error) {
      this.wasmLoadError = error;
      console.error(`AlphaSynth Module ${this.id}: Error loading Wasm binary:`, error);
    }
  }

  setParameter(param, value) {
    if (this.parameters.hasOwnProperty(param)) {
      const p = this.parameters[param];
      if (p instanceof AudioParam) {
        if (param === 'sweepSpeed') {
           p.setValueAtTime(Math.min(10, value), this.context.currentTime);
           // FIX: Added a debug log here.
           console.log(`AlphaSynthModule ${this.id}: setParameter for sweepSpeed to ${value}`);
        } else {
           p.setValueAtTime(value, this.context.currentTime);
           // FIX: Added a debug log here.
           console.log(`AlphaSynthModule ${this.id}: setParameter for ${param} to ${value}`);
        }
      } else if (typeof p === 'object' && 'value' in p) {
        p.value = value;
      }
      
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
    console.log(`AlphaSynth Module ${this.id} disposed.`);
  }
}

export { AlphaSynthModule };
