// =========================================================
// src/audio/modules/ADSRModule.js
// REFACTORED: Now accepts an optional `startTime` parameter for precise scheduling.
// =========================================================
import { SynthModule } from './SynthModule.js';
import { SIGNAL_TYPES } from '../../utils/signalTypes.js'; // Ensure .js extension

class ADSRModule extends SynthModule {
  constructor(context, id) {
    super(context, 'ADSR', id);
    
    this.envelopeNode = context.createGain(); // A GainNode to act as the envelope's output
    this.isTriggered = false; // Internal state to track if the envelope is active
    
    this.parameters = {
      attack: { value: 0.1 },
      decay: { value: 0.3 },
      sustain: { value: 0.7 },
      release: { value: 0.5 }
    };
    
    // Add a 'gate_in' input.
    // IMPORTANT: This node itself does NOT automatically trigger the ADSR within this module.
    // The `trigger()` and `release()` methods must be called externally (e.g., by a sequencer or UI)
    // to control the envelope. The `gate_in` input is primarily for visual representation
    // in a modular patching environment and for potential future direct audio-rate control
    // if an AudioWorklet or similar listener were implemented.
    this.gateInputNode = context.createGain();
    this.gateInputNode.gain.value = 0; // Start with no gate signal
    this.lastGateInput = 0; // For gate edge detection
    
    this.inputs = {
      'gate_in': this.gateInputNode // Gate input for triggering the ADSR
    }; 
    this.outputs = {
      'cv_out': this.envelopeNode // Control voltage output (the envelope shape)
    };

    // Define signal types
    this.inputTypes = {
      'gate_in': 'GATE',
    };
    this.outputTypes = {
      'cv_out': 'CV',
    };
    
    this.envelopeNode.gain.value = 0; // Start with gain at 0
    
    // Add gate detection for automatic triggering
    this.gateAnalyser = this.context.createAnalyser();
    this.gateAnalyser.fftSize = 32;
    this.gateAnalyser.smoothingTimeConstant = 0;
    this.gateInputNode.connect(this.gateAnalyser);
    
    this.gateBuffer = new Float32Array(this.gateAnalyser.frequencyBinCount);
    this.intervalId = setInterval(() => {
      this.gateAnalyser.getFloatTimeDomainData(this.gateBuffer);
      let sum = 0;
      for (let i = 0; i < this.gateBuffer.length; i++) {
        sum += this.gateBuffer[i] * this.gateBuffer[i];
      }
      const gateValue = Math.sqrt(sum / this.gateBuffer.length);
      
      // Trigger on rising edge
      if (gateValue > 0.1 && this.lastGateInput <= 0.1) {
        console.log(`ADSR ${this.id}: Gate trigger detected! RMS: ${gateValue}`);
        this.trigger();
      }
      // Release on falling edge
      else if (gateValue <= 0.1 && this.lastGateInput > 0.1) {
        console.log(`ADSR ${this.id}: Gate release detected! RMS: ${gateValue}`);
        this.release();
      }
      this.lastGateInput = gateValue;
    }, 5);
    
    console.log(`ADSRModule ${id} initialized. Envelope gain: ${this.envelopeNode.gain.value}`);
  }

  // Triggers the ADSR envelope.
  // Added startTime parameter for precise scheduling.
  trigger(startTime = this.context.currentTime) {
    const now = startTime; // Use provided startTime or current time
    // Get parameter values from the .value property of the stored objects
    const { attack, decay, sustain } = this.parameters;
    
    this.envelopeNode.gain.cancelScheduledValues(now); // Clear any pending gain changes
    this.envelopeNode.gain.setValueAtTime(0, now); // Start from 0
    this.envelopeNode.gain.linearRampToValueAtTime(1, now + attack.value); // Attack phase
    this.envelopeNode.gain.linearRampToValueAtTime(sustain.value, now + attack.value + decay.value); // Decay to sustain level
    
    this.isTriggered = true;
    console.log(`ADSRModule ${this.id}: Triggered at ${now}. Gain target: ${sustain.value} at ${now + attack.value + decay.value}`);
  }

  // Releases the ADSR envelope.
  // Added releaseTime parameter for precise scheduling.
  release(releaseTime = this.context.currentTime) {
    if (this.isTriggered) {
      const now = releaseTime; // Use provided releaseTime or current time
      const currentValue = this.envelopeNode.gain.value;
      
      this.envelopeNode.gain.cancelScheduledValues(now); // Clear pending changes
      this.envelopeNode.gain.setValueAtTime(currentValue, now); // Start release from current value
      this.envelopeNode.gain.linearRampToValueAtTime(0, now + this.parameters.release.value); // Release phase to 0
      
      this.isTriggered = false;
      console.log(`ADSRModule ${this.id}: Released at ${now}. Current gain: ${currentValue}, fading to 0 by ${now + this.parameters.release.value}`);
    }
  }

  // Override setParameter to handle parameter updates for plain objects.
  // These parameters (attack, decay, sustain, release) are not AudioParams themselves.
  setParameter(name, value) {
    if (this.parameters[name] && typeof this.parameters[name] === 'object' && 'value' in this.parameters[name]) {
      this.parameters[name].value = value;
      console.log(`ADSRModule ${this.id}: Parameter '${name}' set to ${value}`);
    } else {
      // Call super.setParameter for any parameters that might be AudioParams (though none currently in ADSR)
      super.setParameter(name, value);
    }
  }

  // Dispose method to clean up resources
  dispose() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
    if (this.gateAnalyser) {
      this.gateAnalyser.disconnect();
    }
    if (this.gateInputNode) {
      this.gateInputNode.disconnect();
    }
    if (this.envelopeNode) {
      this.envelopeNode.disconnect();
    }
    super.dispose();
    console.log(`ADSRModule ${this.id} disposed`);
  }
}

export { ADSRModule };



