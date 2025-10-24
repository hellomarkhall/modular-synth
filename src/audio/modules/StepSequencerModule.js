// =========================================================
// src/audio/modules/StepSequencerModule.js
// REFACTORED: Final Debugged Version with additional features
// =========================================================
import { SynthModule } from './SynthModule.js'; 
import { midiNoteToFrequency } from '../../utils/midiUtils.js';
import { SIGNAL_TYPES } from '../../utils/signalTypes.js';

// StepSequencer Module
class StepSequencerModule extends SynthModule {
  constructor(context, id, onNoteTrigger) {
    super(context, 'StepSequencer', id);
    this.onNoteTrigger = onNoteTrigger; 
    this.context = context;
    
    // Initial sequence data
    this.sequence = Array(16).fill(null).map((_, i) => ({
      active: i % 4 === 0, // A simple pattern to start
      note: 60,
      velocity: 100,
      cvValue: 0.5, // New parameter for per-step CV automation
      gateLength: 0.25,
    })); 
    
    this.tempo = 120; 
    this.isPlaying = false;
    this.isExternalClock = false; 
    this.currentStepIndex = 0;
    this.playbackDirection = 1; // 1 for forward, -1 for reverse
    this.playbackMode = 'forward'; // New parameter: forward, reverse, ping-pong, random
    this.animationFrameId = null;
    this.nextNoteTime = 0; 
    this.scheduleAheadTime = 0.1; 
    this.lastClockInput = 0;
    
    // Web Audio API nodes for output
    // Create a constant source for the gate output that we can control
    this.gateOutNode = context.createConstantSource();
    this.gateOutNode.start();
    this.gateOutNode.offset.value = 0; // Start at 0
    
    this.pitchCvOutNode = context.createConstantSource(); 
    this.pitchCvOutNode.start(); 
    this.pitchCvOutNode.offset.value = 0; // Start at 0
    
    this.cvOutNode = context.createConstantSource(); // New node for per-step CV output
    this.cvOutNode.start();
    this.cvOutNode.offset.value = 0; // Start at 0
    
    // Clock input gain node for detecting external clock pulses
    this.clockInputNode = context.createGain();
    this.clockInputNode.gain.value = 0; 
    
    this.inputs = {
      'clock_in': this.clockInputNode,
    };

    this.outputs = {
      'gate_out': this.gateOutNode,
      'pitch_cv_out': this.pitchCvOutNode,
      'cv_out': this.cvOutNode,
    };

    // Define signal types for inputs and outputs
    this.inputTypes = {
      'clock_in': 'CLOCK',
    };

    this.outputTypes = {
      'gate_out': 'GATE',
      'pitch_cv_out': 'FREQUENCY',
      'cv_out': 'CV',
    };

    // Parameters for React component to read
    this.parameters = {
      tempo: { value: this.tempo }, 
      sequence: { value: this.sequence },
      isExternalClock: { value: this.isExternalClock },
      playbackMode: { value: this.playbackMode },
    };
    
    console.log(`StepSequencerModule ${id} initialized.`);
  }

  // Scheduling loop for internal clock mode
  schedulerLoop() {
    // Schedule notes in the future
    while (this.nextNoteTime < this.context.currentTime + this.scheduleAheadTime) {
      const stepIndex = this.currentStepIndex;
      console.log(`StepSequencer ${this.id}: Scheduling step ${stepIndex} at time ${this.nextNoteTime} (current: ${this.context.currentTime})`);
      this.scheduleNote(stepIndex, this.nextNoteTime);
      
      // Calculate next note time
      const secondsPerBeat = 60.0 / this.tempo;
      // We assume a step is a 16th note, so length is 0.25 beats
      this.nextNoteTime += 0.25 * secondsPerBeat;
      
      // Advance step index based on playback mode
      this.nextStep();
    }

    // Keep the loop running with requestAnimationFrame for better timing
    if (this.isPlaying && !this.isExternalClock) {
      this.animationFrameId = requestAnimationFrame(() => this.schedulerLoop());
    }
  }

  // Function to check for a clock pulse from an external source
  pollClockInput() {
    // Check for a rising edge on the clock input
    const clockValue = this.clockInputNode.gain.value;
    if (clockValue > 0.1 && this.lastClockInput <= 0.1) {
      // Trigger the next step on a positive clock pulse
      const stepIndex = this.currentStepIndex;
      this.scheduleNote(stepIndex, this.context.currentTime);
      this.nextStep();
    }
    this.lastClockInput = clockValue;
    
    // Keep the polling loop running
    if (this.isPlaying && this.isExternalClock) {
      this.animationFrameId = requestAnimationFrame(() => this.pollClockInput());
    }
  }

  // New function to handle step advancement logic
  nextStep() {
    switch (this.playbackMode) {
      case 'forward':
        this.currentStepIndex = (this.currentStepIndex + 1) % this.sequence.length;
        break;
      case 'reverse':
        this.currentStepIndex = (this.currentStepIndex - 1 + this.sequence.length) % this.sequence.length;
        break;
      case 'ping-pong':
        if (this.currentStepIndex === this.sequence.length - 1) {
          this.playbackDirection = -1;
        } else if (this.currentStepIndex === 0 && this.playbackDirection === -1) {
          this.playbackDirection = 1;
        }
        this.currentStepIndex = (this.currentStepIndex + this.playbackDirection + this.sequence.length) % this.sequence.length;
        break;
      case 'random':
        let newIndex = this.currentStepIndex;
        while (newIndex === this.currentStepIndex) {
          newIndex = Math.floor(Math.random() * this.sequence.length);
        }
        this.currentStepIndex = newIndex;
        break;
    }
  }

  scheduleNote(stepIndex, time) {
    const step = this.sequence[stepIndex];
    if (step.active) {
      const freq = midiNoteToFrequency(step.note);
      
      console.log(`StepSequencer ${this.id}: Scheduling step ${stepIndex}, freq: ${freq}Hz, gate: 1, time: ${time}`);
      
      // FIX: The original code did not pass velocity and gateLength to the onNoteTrigger callback.
      // Now it passes all required arguments for a complete signal.
      this.onNoteTrigger(this.id, freq, step.velocity / 127, time, step.gateLength); 

      // Trigger our internal CV outputs
      this.gateOutNode.offset.setValueAtTime(1, time); 
      this.gateOutNode.offset.setValueAtTime(0, time + step.gateLength); 
      this.pitchCvOutNode.offset.setValueAtTime(freq, time); 
      this.cvOutNode.offset.setValueAtTime(step.cvValue, time);
    } else {
      // Deactivate gate and pitch CV if step is inactive
      this.gateOutNode.offset.setValueAtTime(0, time);
      this.pitchCvOutNode.offset.setValueAtTime(0, time);
      this.cvOutNode.offset.setValueAtTime(0, time);
    }
  }

  start() {
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.currentStepIndex = 0;
    this.nextNoteTime = this.context.currentTime;
    
    console.log(`StepSequencerModule ${this.id} starting with tempo ${this.tempo}, isExternalClock: ${this.isExternalClock}`);
    
    if (this.isExternalClock) {
      // Use requestAnimationFrame for a more performant polling loop
      this.pollClockInput();
      console.log(`StepSequencerModule ${this.id} started, listening for external clock.`);
    } else {
      // Use requestAnimationFrame for the internal timing loop
      this.schedulerLoop();
      console.log(`StepSequencerModule ${this.id} started with internal clock at ${this.context.currentTime}`);
    }
  }

  stop() {
    if (!this.isPlaying) return;
    this.isPlaying = false;
    
    // Clean up animation frame
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    
    this.currentStepIndex = 0;
    
    // Immediately reset outputs to prevent hanging notes
    try {
      this.gateOutNode.offset.cancelScheduledValues(this.context.currentTime);
      this.gateOutNode.offset.setValueAtTime(0, this.context.currentTime);
      this.pitchCvOutNode.offset.cancelScheduledValues(this.context.currentTime);
      this.pitchCvOutNode.offset.setValueAtTime(0, this.context.currentTime);
      this.cvOutNode.offset.cancelScheduledValues(this.context.currentTime);
      this.cvOutNode.offset.setValueAtTime(0, this.context.currentTime);
    } catch (error) {
      console.warn(`Error resetting StepSequencer outputs:`, error);
    }
    
    this.lastClockInput = 0;
    console.log(`StepSequencerModule ${this.id} stopped.`);
  }

  setParameter(param, value) {
    if (param === 'tempo') {
      this.parameters.tempo.value = value;
      this.tempo = value; 
      if (this.isPlaying && !this.isExternalClock) {
        // Restart the scheduler with the new tempo
        cancelAnimationFrame(this.animationFrameId);
        this.schedulerLoop();
      }
    } else if (param === 'sequence') {
      this.parameters.sequence.value = value;
      this.sequence = value;
    } else if (param === 'isExternalClock') {
      this.parameters.isExternalClock.value = value;
      this.isExternalClock = value;
      if (this.isPlaying) {
        this.stop();
        this.start();
      }
    } else if (param === 'playbackMode') {
      this.parameters.playbackMode.value = value;
      this.playbackMode = value;
      // Reset state for ping-pong and random modes
      this.currentStepIndex = 0;
      this.playbackDirection = 1;
    } else {
      super.setParameter(param, value);
    }
  }

  // Dispose method to clean up resources
  dispose() {
    this.stop(); // Stop the sequencer and clean up animation frames
    
    try {
      // Disconnect and stop all audio nodes
      if (this.gateOutNode) {
        this.gateOutNode.stop();
        this.gateOutNode.disconnect();
      }
      if (this.pitchCvOutNode) {
        this.pitchCvOutNode.stop();
        this.pitchCvOutNode.disconnect();
      }
      if (this.cvOutNode) {
        this.cvOutNode.stop();
        this.cvOutNode.disconnect();
      }
      if (this.clockInputNode) {
        this.clockInputNode.disconnect();
      }
    } catch (error) {
      console.warn(`Error disposing StepSequencer nodes:`, error);
    }
    
    super.dispose();
    console.log(`StepSequencerModule ${this.id} disposed`);
  }
}

export { StepSequencerModule };
