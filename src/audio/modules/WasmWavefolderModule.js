// =========================================================
// === FILE: src/audio/modules/WasmWavefolderModule.js ===
// =========================================================
// This is the main-thread JavaScript class for our new module.
// It's responsible for creating the AudioWorkletNode and
// communicating with it via the message port.

import { SynthModule } from './SynthModule.js';
import { SIGNAL_TYPES } from '../../utils/signalTypes.js';

class WasmWavefolderModule extends SynthModule {
  constructor(context, id) {
    super(context, 'WasmWavefolder', id);

    // Initialize state
    this.isWasmLoaded = false;
    this.wasmLoadError = null;

    try {
      // Create the AudioWorkletNode. The name 'wavefolder-processor' must
      // match the name we register in the processor file.
      this.audioWorkletNode = new AudioWorkletNode(this.context, 'wavefolder-processor');

      // Create a GainNode to handle the main output volume.
      this.outputGain = this.context.createGain();
      this.analyser = this.context.createAnalyser();
      
      // Configure analyser for better visualization
      this.analyser.fftSize = 2048;
      this.analyser.smoothingTimeConstant = 0.8;
      
      // Connect the nodes: worklet -> analyser -> output gain
      this.audioWorkletNode.connect(this.analyser);
      this.analyser.connect(this.outputGain);

      // Define the module's parameters
      this.parameters = {
        drive: { value: 2.0 },
        foldAmount: { value: 1.0 },
        outputLevel: this.outputGain.gain,
        foldType: { value: 0 }, // 0=Simple, 1=Soft, 2=Hard, 3=Sin, 4=Asymmetric, 5=Multi
        iterations: { value: 2 },
        curve: { value: 1.0 },
        asymmetry: { value: 0.0 },
      };

      // Input and output connections
      this.inputs = {
        'audio_in': this.audioWorkletNode,
      };

      this.outputs = {
        'audio_out': this.outputGain,
      };

      // Define signal types
      this.inputTypes = {
        'audio_in': 'AUDIO'
      };
      this.outputTypes = {
        'audio_out': 'AUDIO'
      };

      // Listen for messages from the AudioWorklet
      this.audioWorkletNode.port.onmessage = (event) => {
        const { type, data } = event.data;
        if (type === 'wasm_ready') {
          this.isWasmLoaded = true;
          console.log(`WasmWavefolderModule ${id}: Wasm module ready.`);
        } else if (type === 'wasm_error') {
          this.wasmLoadError = data;
          console.error(`WasmWavefolderModule ${id}: Wasm error:`, data);
        }
      };

      console.log(`WasmWavefolderModule ${id} initialized with AudioWorklet.`);
      
      // Load the Wasm module asynchronously
      this.loadWasm();
      
    } catch (error) {
      console.error(`WasmWavefolderModule ${id}: Error during initialization:`, error);
      throw error;
    }
  }

  // Asynchronous function to fetch and send the Wasm module to the AudioWorklet
  async loadWasm() {
    try {
      const wasmUrl = '/audio/processors/wavefolder-wasm.wasm';
      
      console.log(`WasmWavefolderModule ${this.id}: Fetching Wasm from ${wasmUrl}...`);
      const response = await fetch(wasmUrl);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const contentType = response.headers.get('content-type');
      if (contentType && !contentType.includes('application/wasm')) {
        console.warn(`WasmWavefolderModule ${this.id}: Unexpected content-type: ${contentType}`);
      }
      
      const wasmBinary = await response.arrayBuffer();
      
      if (wasmBinary.byteLength === 0) {
        throw new Error('Wasm binary is empty');
      }

      console.log(`WasmWavefolderModule ${this.id}: Wasm binary loaded (${wasmBinary.byteLength} bytes)`);
      
      // Send the binary data and initial parameters to the AudioWorklet
      this.audioWorkletNode.port.postMessage({
        type: 'init_wasm',
        wasmBinary: wasmBinary,
        params: {
          drive: this.parameters.drive.value,
          foldAmount: this.parameters.foldAmount.value,
          outputLevel: this.parameters.outputLevel.value,
          foldType: this.parameters.foldType.value,
          iterations: this.parameters.iterations.value,
          curve: this.parameters.curve.value,
          asymmetry: this.parameters.asymmetry.value,
        }
      });
      
      console.log(`WasmWavefolderModule ${this.id}: Wasm binary sent to AudioWorklet.`);
      
    } catch (error) {
      this.wasmLoadError = error;
      console.error(`WasmWavefolderModule ${this.id}: Error loading Wasm binary:`, error);
      
      // Could implement a JavaScript fallback here
      // For now, just log the error and continue
    }
  }

  // Override setParameter to send updates to the AudioWorklet
  setParameter(param, value) {
    if (param in this.parameters) {
      // Validate parameter values
      let clampedValue = value;
      switch (param) {
        case 'drive':
          clampedValue = Math.max(0, Math.min(10, value));
          break;
        case 'foldAmount':
          clampedValue = Math.max(0, Math.min(10, value));
          break;
        case 'outputLevel':
          clampedValue = Math.max(0, Math.min(1, value));
          break;
        case 'foldType':
          clampedValue = Math.max(0, Math.min(5, Math.floor(value)));
          break;
        case 'iterations':
          clampedValue = Math.max(1, Math.min(8, Math.floor(value)));
          break;
        case 'curve':
          clampedValue = Math.max(0.1, Math.min(5, value));
          break;
        case 'asymmetry':
          clampedValue = Math.max(-1, Math.min(1, value));
          break;
      }

      // Update the parameter
      if (this.parameters[param] instanceof AudioParam) {
        this.parameters[param].setValueAtTime(clampedValue, this.context.currentTime);
      } else {
        this.parameters[param].value = clampedValue;
      }
      
      // FIX: Only send messages to the AudioWorklet if the WASM module is loaded and ready.
      if (this.isWasmLoaded && this.audioWorkletNode && this.audioWorkletNode.port) {
        this.audioWorkletNode.port.postMessage({
          type: 'updateParams',
          params: {
            [param]: clampedValue,
          },
        });
      }
      
      console.log(`WasmWavefolderModule ${this.id}: Parameter '${param}' set to ${clampedValue}.`);
    } else {
      super.setParameter(param, value);
    }
  }

  // Override getParameter to handle the plain object parameters
  getParameter(paramName) {
    const paramRef = this.parameters[paramName];
    if (paramRef instanceof AudioParam) {
      return paramRef.value;
    } else if (typeof paramRef === 'object' && paramRef !== null && 'value' in paramRef) {
      return paramRef.value;
    }
    return super.getParameter(paramName);
  }

  // Get the current status of the module
  getStatus() {
    if (this.wasmLoadError) {
      return { status: 'error', error: this.wasmLoadError };
    } else if (this.isWasmLoaded) {
      return { status: 'ready' };
    } else {
      return { status: 'loading' };
    }
  }

  // Method to check if the module is ready for use
  isReady() {
    return this.isWasmLoaded && !this.wasmLoadError;
  }

  // Dispose of the module's nodes to prevent memory leaks
  dispose() {
    try {
      if (this.audioWorkletNode) {
        this.audioWorkletNode.disconnect();
        if (this.audioWorkletNode.port) {
          this.audioWorkletNode.port.close();
        }
      }
      
      if (this.outputGain) {
        this.outputGain.disconnect();
      }
      
      if (this.analyser) {
        this.analyser.disconnect();
      }
      
    } catch (error) {
      console.error(`WasmWavefolderModule ${this.id}: Error during disposal:`, error);
    }
    
    super.dispose();
  }
}

export { WasmWavefolderModule };
