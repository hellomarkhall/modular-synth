// =========================================================
// === FILE: public/audio/processors/frft-processor.js (FIXED) ===
// =========================================================

let frftFunction = null;
let wasmMemory = null;
let wasmOutputBuffer = null;

class FrftProcessor extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [
      { name: 'alpha', defaultValue: 0.5, minValue: 0, maxValue: 1 },
      { name: 'sweepSpeed', defaultValue: 0, minValue: 0, maxValue: 10 },
      { name: 'gain', defaultValue: 0.5, minValue: 0, maxValue: 1 },
    ];
  }

  constructor() {
    super();
    this.isWasmReady = false;
    
    this.port.onmessage = async (event) => {
      if (event.data.type === 'init_wasm') {
        const wasmBinary = event.data.wasmBinary;
        try {
          const wasmModule = await WebAssembly.instantiate(wasmBinary, {
            env: {
              // We'll let Emscripten manage the memory
            }
          });
          
          frftFunction = wasmModule.instance.exports._process;
          wasmMemory = wasmModule.instance.exports.memory;
          
          // Get the pointer to the static output buffer from the C++ side.
          const outputBufferPtr = wasmModule.instance.exports._get_output_buffer_ptr();
          
          // Create a Float32Array view of the WASM memory at the allocated
          // buffer pointer. The buffer size is 128 (defined in C++).
          wasmOutputBuffer = new Float32Array(wasmMemory.buffer, outputBufferPtr, 128);

          this.isWasmReady = true;
          console.log('Frft Processor: WASM loaded and ready to generate audio');
          this.port.postMessage({ type: 'wasm_ready' });
        } catch (error) {
          console.error("Frft Processor: Failed to load WebAssembly module.", error);
          this.port.postMessage({ type: 'wasm_error', data: error.toString() });
        }
      }
    };
  }
  
  process(inputs, outputs, parameters) {
    const outputChannel = outputs[0][0];
    
    if (!outputChannel) {
      return true;
    }

    // If WASM isn't ready, output silence
    if (!this.isWasmReady || !frftFunction || !wasmOutputBuffer) {
      // FIX: Loop through and set each sample to 0.0, avoiding .fill()
      for (let i = 0; i < outputChannel.length; ++i) {
        outputChannel[i] = 0.0;
      }
      return true;
    }

    const alpha = parameters.alpha[0];
    const sweepSpeed = parameters.sweepSpeed[0];
    const gain = parameters.gain[0];
    const bufferSize = outputChannel.length;

    // Calculate frequency based on sweepSpeed
    const baseFrequency = 440;
    const frequency = baseFrequency * (1 + sweepSpeed);

    // Call the WASM function with the correct parameters
    frftFunction(
      0,                    // outPtr (0 means use internal buffer)
      bufferSize,           // frames
      frequency,            // freq
      alpha,                // alpha
      gain,                 // gain  
      sampleRate            // sampleRate
    );

    // Copy the processed data from WASM memory to the Web Audio API output
    for (let i = 0; i < bufferSize; i++) {
      outputChannel[i] = wasmOutputBuffer[i];
    }

    // Debug: Log if we're generating non-zero audio
    const hasAudio = outputChannel.some(sample => Math.abs(sample) > 0.001);
    if (hasAudio) {
      console.log('FrFT: Generating audio samples, first sample:', outputChannel[0]);
    } else {
      console.log('FrFT: Output is silent, gain:', gain, 'frequency:', frequency);
    }

    return true;
  }
}

try {
  registerProcessor('frft-processor', FrftProcessor);
  console.log('FrFT processor registered successfully');
} catch (e) {
  console.error('Failed to register FrFT processor:', e);
}
