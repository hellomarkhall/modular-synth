// =========================================================
// === FILE: src/audio/modules/KarplusStrongModule.js ===
// =========================================================
// The main-thread class for our new Karplus-Strong synthesis module.
// It creates and manages an AudioWorkletNode that handles the core DSP,
// ensuring the algorithm runs on a dedicated audio thread for stability.

import { SynthModule } from './SynthModule.js';
import { SIGNAL_TYPES } from '../../utils/signalTypes.js';

class KarplusStrongModule extends SynthModule {
  constructor(context, id) {
    super(context, 'KarplusStrong', id);

    this.context = context;
    this.lastGateInput = 0; // To detect a rising edge on the trigger_in input

    try {
      // Create the AudioWorkletNode. The name 'karplus-strong-processor' must
      // match the name we register in the processor file.
      this.audioWorkletNode = new AudioWorkletNode(this.context, 'karplus-strong-processor');
      console.log(`KarplusStrongModule ${id}: AudioWorkletNode created successfully`);
    } catch (error) {
      console.error(`KarplusStrongModule ${id}: Failed to create AudioWorkletNode:`, error);
      throw error;
    }

    // Create a GainNode to handle the main output volume.
    this.outputGain = this.context.createGain(); 
    this.outputGain.gain.value = 0.5; // Set a reasonable default volume

    // FIX: Add the AnalyserNode here and connect the worklet through it.
    this.analyser = this.context.createAnalyser();
    this.analyser.fftSize = 2048;
    this.analyser.smoothingTimeConstant = 0.8;
    
    // FIX: Connect the AudioWorklet's output to the analyser, and the analyser's output to the main output gain.
    this.audioWorkletNode.connect(this.analyser);
    this.analyser.connect(this.outputGain);
    
    // Create a new gain node for the trigger input
    this.triggerInputNode = this.context.createGain();

    // Define parameters. The core DSP parameters are AudioParams on the AudioWorklet,
    // while the pluckAmplitude is a one-shot value sent via message.
    this.parameters = {
      frequency: this.audioWorkletNode.parameters.get('frequency'),
      damping: this.audioWorkletNode.parameters.get('damping'),
      feedback: this.audioWorkletNode.parameters.get('feedback'),
      pluckAmplitude: { value: 0.7 },
    };

    // Verify critical parameters exist before setting values
    if (!this.parameters.frequency || !this.parameters.damping || 
        !this.parameters.feedback) {
      console.error('Some AudioParams are missing:', {
        frequency: !!this.parameters.frequency,
        damping: !!this.parameters.damping,
        feedback: !!this.parameters.feedback,
      });
      throw new Error('Failed to get AudioParams from AudioWorkletNode');
    }

    // Set default values. We use setValueAtTime for a smooth start.
    const currentTime = this.context.currentTime;
    this.parameters.frequency.setValueAtTime(440, currentTime);
    this.parameters.damping.setValueAtTime(2000, currentTime);
    this.parameters.feedback.setValueAtTime(0.995, currentTime);
    
    // Define inputs with clear, consistent naming
    this.inputs = {
      'frequency_in': this.audioWorkletNode.parameters.get('frequency'),
      'damping_in': this.audioWorkletNode.parameters.get('damping'),
      'feedback_in': this.audioWorkletNode.parameters.get('feedback'),
      'gate_in': this.triggerInputNode,
    };
    
    // Define outputs with clear naming
    this.outputs = {
      'audio_out': this.outputGain,
    };

    // Define signal types for inputs and outputs
    this.inputTypes = {
      'frequency_in': 'FREQUENCY',
      'damping_in': 'CV',
      'feedback_in': 'CV',
      'gate_in': 'GATE',
    };

    this.outputTypes = {
      'audio_out': 'AUDIO',
    };
    
    // Create an AnalyserNode to detect gate signals from ConstantSource
    this.gateAnalyser = this.context.createAnalyser();
    this.gateAnalyser.fftSize = 32; // Small FFT for fast response
    this.gateAnalyser.smoothingTimeConstant = 0;
    
    // Connect the trigger input through the analyser for detection
    this.triggerInputNode.connect(this.gateAnalyser);
    
    // Use AnalyserNode to detect gate changes
    this.gateBuffer = new Float32Array(this.gateAnalyser.frequencyBinCount);
    this.intervalId = setInterval(() => {
      this.gateAnalyser.getFloatTimeDomainData(this.gateBuffer);
      // Get RMS value for more reliable detection
      let sum = 0;
      for (let i = 0; i < this.gateBuffer.length; i++) {
        sum += this.gateBuffer[i] * this.gateBuffer[i];
      }
      const gateValue = Math.sqrt(sum / this.gateBuffer.length);
      
      if (gateValue > 0.1 && this.lastGateInput <= 0.1) {
        console.log(`KarplusStrong ${this.id}: Gate trigger detected! RMS: ${gateValue}`);
        // Get the current frequency from the frequency input
        const currentFreq = this.audioWorkletNode.parameters.get('frequency').value;
        this.trigger(this.context.currentTime, currentFreq, this.getParameter('pluckAmplitude'));
      }
      this.lastGateInput = gateValue;
    }, 5); // Poll every 5ms for responsive triggering
    
    console.log(`KarplusStrongModule ${id} initialized successfully`);
  }

  /**
   * Triggers a pluck by sending a message to the AudioWorklet.
   * @param {number} [time=this.context.currentTime] - The Web Audio API time to schedule the event.
   * @param {number} [frequency] - The frequency for the pluck.
   * @param {number} [amplitude] - The amplitude of the pluck.
   */
  trigger(time = this.context.currentTime, frequency, amplitude) {
    const finalFrequency = frequency !== undefined ? frequency : this.getParameter('frequency');
    const finalAmplitude = amplitude !== undefined ? amplitude : this.getParameter('pluckAmplitude');

    console.log(`KarplusStrongModule ${this.id}: Triggering pluck - freq: ${finalFrequency}Hz, amp: ${finalAmplitude}`);

    // FIX: Add a check to ensure the port is ready before sending the message.
    if (this.audioWorkletNode && this.audioWorkletNode.port) {
      // Send a message to the AudioWorklet to perform the pluck operation on the audio thread.
      this.audioWorkletNode.port.postMessage({
        type: 'pluck',
        frequency: finalFrequency,
        amplitude: finalAmplitude
      });
    } else {
      console.warn(`KarplusStrongModule ${this.id}: AudioWorklet port not ready. Pluck message not sent.`);
    }
  }

  /**
   * Set parameter values with proper AudioParam or message handling.
   */
  setParameter(param, value) {
    if (this.parameters.hasOwnProperty(param)) {
      const p = this.parameters[param];
      if (p instanceof AudioParam) {
        // Use setValueAtTime for immediate parameter changes on AudioParams.
        p.setValueAtTime(value, this.context.currentTime);
        console.log(`KarplusStrongModule ${this.id}: Parameter '${param}' set to ${value}`);
      } else if (typeof p === 'object' && 'value' in p) {
        // For plain objects, update the value and send a message if necessary.
        p.value = value;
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
    // Clear the polling interval when the module is disposed.
    clearInterval(this.intervalId);
    if (this.audioWorkletNode) {
      this.audioWorkletNode.disconnect();
      if (this.audioWorkletNode.port) {
         this.audioWorkletNode.port.close();
      }
    }
    if (this.outputGain) {
      this.outputGain.disconnect();
    }
    if (this.gateAnalyser) {
      this.gateAnalyser.disconnect();
    }
    this.triggerInputNode.disconnect();
    super.dispose();
    console.log(`KarplusStrongModule ${this.id} disposed`);
  }
}

export { KarplusStrongModule };
