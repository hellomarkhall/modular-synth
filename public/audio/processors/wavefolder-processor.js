// =========================================================
// === FILE: public/audio/processors/wavefolder-processor.js ===
// =========================================================
// This is the AudioWorkletProcessor file. It runs on the audio thread.
// It's responsible for loading the Wasm module and using it to process audio.

// === Global scope variables for Wasm memory and functions ===
let wasmMemory = null;
let wasmExports = null;

// Memory layout in Wasm (documented for clarity):
// 0x000 - 0x1FF (512 bytes): Input buffer (128 samples * 4 bytes)
// 0x200 - 0x3FF (512 bytes): Output buffer (128 samples * 4 bytes)
const INPUT_BUFFER_PTR = 0x000;
const OUTPUT_BUFFER_PTR = 0x200;
const MAX_BUFFER_SIZE_SAMPLES = 128;

// Function to initialize Wasm with proper error handling
const initWasm = async (wasmBinary) => {
  if (wasmExports) return; // Already initialized
  
  try {
    console.log('AudioWorklet: Starting Wasm initialization...');
    
    // Create memory instance with sufficient space
    const memory = new WebAssembly.Memory({ initial: 256, maximum: 256 });
    
    const importObject = {
      env: {
        memory: memory,
        // The `abort` function is required by Emscripten-compiled Wasm.
        abort: () => console.error('Wasm aborted.'),
        // Add other common Emscripten imports if needed
        __syscall_fcntl64: () => 0,
        __syscall_openat: () => -1,
        emscripten_resize_heap: () => false,
      }
    };
    
    const wasmModule = await WebAssembly.instantiate(wasmBinary, importObject);
    wasmExports = wasmModule.instance.exports;
    
    // CRITICAL FIX: Use the memory from the Wasm module exports
    // This ensures we're using the same memory the Wasm code sees
    wasmMemory = new Float32Array(wasmExports.memory.buffer);
    
    console.log('AudioWorklet: Wasm module instantiated successfully.');
    console.log('AudioWorklet: Memory buffer size:', wasmMemory.length);
    
  } catch (e) {
    console.error('AudioWorklet: Error instantiating Wasm module:', e);
    wasmExports = null;
    wasmMemory = null;
  }
};

class WavefolderProcessor extends AudioWorkletProcessor {
  constructor() {
    super();

    // Parameters with default values
    this.isWasmReady = false;
    this.drive = 2.0;
    this.foldAmount = 1.0;
    this.outputLevel = 0.7;
    this.foldType = 0; // 0=Simple, 1=Soft, 2=Hard, 3=Sin, 4=Asymmetric, 5=Multi
    this.iterations = 2;
    this.curve = 1.0;
    this.asymmetry = 0.0;
    this.initializationAttempted = false;

    // Listen for messages from the main thread
    this.port.onmessage = async (event) => {
      const { type, params, wasmBinary } = event.data;
      
      if (type === 'init_wasm' && !this.initializationAttempted) {
        this.initializationAttempted = true;
        
        try {
          await initWasm(wasmBinary);
          
          if (wasmExports && wasmMemory) {
            this.isWasmReady = true;
            
            // Set initial parameters
            if (params) {
              if ('drive' in params) this.drive = params.drive;
              if ('foldAmount' in params) this.foldAmount = params.foldAmount;
              if ('outputLevel' in params) this.outputLevel = params.outputLevel;
              if ('foldType' in params) this.foldType = params.foldType;
              if ('iterations' in params) this.iterations = params.iterations;
              if ('curve' in params) this.curve = params.curve;
              if ('asymmetry' in params) this.asymmetry = params.asymmetry;
            }
            
            console.log('AudioWorklet: Wavefolder processor ready.');
          } else {
            console.error('AudioWorklet: Wasm initialization failed - exports or memory null');
          }
        } catch (error) {
          console.error('AudioWorklet: Error during Wasm initialization:', error);
        }
        
      } else if (type === 'updateParams' && this.isWasmReady) {
        // Update parameters only if Wasm is ready
        if (params) {
          if ('drive' in params) {
            this.drive = Math.max(0, Math.min(10, params.drive));
          }
          if ('foldAmount' in params) {
            this.foldAmount = Math.max(0, Math.min(10, params.foldAmount));
          }
          if ('outputLevel' in params) {
            this.outputLevel = Math.max(0, Math.min(1, params.outputLevel));
          }
          if ('foldType' in params) {
            this.foldType = Math.max(0, Math.min(5, Math.floor(params.foldType)));
          }
          if ('iterations' in params) {
            this.iterations = Math.max(1, Math.min(8, Math.floor(params.iterations)));
          }
          if ('curve' in params) {
            this.curve = Math.max(0.1, Math.min(5, params.curve));
          }
          if ('asymmetry' in params) {
            this.asymmetry = Math.max(-1, Math.min(1, params.asymmetry));
          }
        }
      }
    };
  }

  process(inputs, outputs, parameters) {
    const input = inputs[0];
    const output = outputs[0];

    // Ensure we have valid input and output
    if (!input || !input[0] || !output || !output[0]) {
      return true;
    }

    const inputChannel = input[0];
    const outputChannel = output[0];
    const numSamples = inputChannel.length;

    // If Wasm isn't ready, pass through silence or bypass
    if (!this.isWasmReady || !wasmExports || !wasmMemory) {
      // Could implement a JavaScript fallback here if desired
      outputChannel.fill(0);
      return true;
    }

    // Safety check: ensure buffer size doesn't exceed our allocated space
    if (numSamples > MAX_BUFFER_SIZE_SAMPLES) {
      console.warn(`AudioWorklet: Buffer size ${numSamples} exceeds maximum ${MAX_BUFFER_SIZE_SAMPLES}`);
      outputChannel.fill(0);
      return true;
    }

    // Check if memory buffer is large enough
    const requiredSize = (OUTPUT_BUFFER_PTR / 4) + numSamples;
    if (wasmMemory.length < requiredSize) {
      console.error(`AudioWorklet: Wasm memory too small. Required: ${requiredSize}, Available: ${wasmMemory.length}`);
      outputChannel.fill(0);
      return true;
    }

    try {
      // Copy input data to Wasm memory
      const inputBufferStart = INPUT_BUFFER_PTR / 4;
      for (let i = 0; i < numSamples; i++) {
        wasmMemory[inputBufferStart + i] = inputChannel[i];
      }

      // Call the Wasm wavefold function with all parameters
      wasmExports.wavefold(
        INPUT_BUFFER_PTR,
        OUTPUT_BUFFER_PTR,
        numSamples,
        this.drive,
        this.foldAmount,
        this.outputLevel,
        this.foldType,
        this.iterations,
        this.curve,
        this.asymmetry
      );
      
      // Copy output data from Wasm memory back to JavaScript
      const outputBufferStart = OUTPUT_BUFFER_PTR / 4;
      for (let i = 0; i < numSamples; i++) {
        outputChannel[i] = wasmMemory[outputBufferStart + i];
      }

    } catch (error) {
      console.error('AudioWorklet: Error in Wasm processing:', error);
      // On error, output silence to prevent audio artifacts
      outputChannel.fill(0);
    }

    return true;
  }
}

registerProcessor('wavefolder-processor', WavefolderProcessor);