import { SynthModule } from './SynthModule.js'; // Ensure .js extension
import { SIGNAL_TYPES } from '../../utils/signalTypes.js';

class ClockModule extends SynthModule {
  constructor(context, id) {
    super(context, 'Clock', id);

    this.context = context;
    this.tempo = 120; // BPM
    this.isPlaying = false;
    this.intervalId = null;
    this.nextTickTime = 0; // For precise scheduling
    this.scheduleAheadTime = 0.1; // seconds, how far ahead to schedule
    this.lookahead = 25; // ms, how often to call scheduler

    this.gateOutNode = context.createGain(); // For gate signal (0 or 1)
    this.triggerOutNode = context.createGain(); // For trigger signal (short pulse)

    // Define parameters
    this.parameters = {
      tempo: { value: this.tempo } // Tempo is a plain object parameter
    };

    // Define outputs
    this.outputs = {
      'clock_out': this.gateOutNode,
      'trigger_out': this.triggerOutNode
    };

    // Define signal types
    this.inputTypes = {};
    this.outputTypes = {
      'clock_out': 'CLOCK',
      'trigger_out': 'GATE',
    };

    // Set initial output values to 0
    this.gateOutNode.gain.value = 0;
    this.triggerOutNode.gain.value = 0;

    console.log(`ClockModule ${id} initialized.`);
  }

  // --- FIX: Rework the scheduler to be more efficient.
  // The old scheduler was a recursive loop that could block the main thread.
  // The new one only schedules a single tick at a time.
  // The setInterval loop calls this, but this function only schedules one event.
  scheduleNextTick() {
    const secondsPerBeat = 60.0 / this.tempo;
    this.scheduleTick(this.nextTickTime);
    this.nextTickTime += secondsPerBeat; // Advance the nextTickTime
  }

  scheduleTick(time) {
    // Clock output: high for a portion of the beat
    const beatDuration = 60.0 / this.tempo; // Duration of one beat in seconds
    const gateLength = 0.5; // Clock is high for 50% of the beat duration

    this.gateOutNode.gain.setValueAtTime(1, time); // Clock high
    this.gateOutNode.gain.setValueAtTime(0, time + beatDuration * gateLength); // Clock low

    // Trigger output: short pulse
    const triggerDuration = 0.01; // 10ms pulse
    this.triggerOutNode.gain.setValueAtTime(1, time); // Trigger high
    this.triggerOutNode.gain.setValueAtTime(0, time + triggerDuration); // Trigger low

    console.log(`ClockModule ${this.id}: Tick scheduled at ${time.toFixed(3)}`);
  }

  start() {
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.nextTickTime = this.context.currentTime; // Start scheduling from now
    this.intervalId = setInterval(() => {
      if (this.nextTickTime < this.context.currentTime + this.scheduleAheadTime) {
        this.scheduleNextTick();
      }
    }, this.lookahead);
    console.log(`ClockModule ${this.id} started.`);
  }
  // --- END FIX ---

  stop() {
    if (!this.isPlaying) return;
    this.isPlaying = false;
    clearInterval(this.intervalId);
    this.intervalId = null;
    // Reset outputs to 0 on stop
    this.gateOutNode.gain.cancelScheduledValues(this.context.currentTime);
    this.gateOutNode.gain.setValueAtTime(0, this.context.currentTime);
    this.triggerOutNode.gain.cancelScheduledValues(this.context.currentTime);
    this.triggerOutNode.gain.setValueAtTime(0, this.context.currentTime);
    console.log(`ClockModule ${this.id} stopped.`);
  }

  // Override setParameter to handle tempo changes.
  // Tempo is a plain object parameter, so we handle it directly.
  // If there were AudioParams, super.setParameter would be called.
  setParameter(param, value) {
    if (param === 'tempo') {
      this.parameters.tempo.value = value; // Update the internal tempo value
      this.tempo = value; // Also update the direct tempo property for scheduler logic
      // If playing, restart interval to apply new tempo immediately
      if (this.isPlaying) {
        clearInterval(this.intervalId);
        this.intervalId = setInterval(() => {
          if (this.nextTickTime < this.context.currentTime + this.scheduleAheadTime) {
            this.scheduleNextTick();
          }
        }, this.lookahead);
      }
      console.log(`ClockModule ${this.id}: Tempo set to ${value}`);
    } else {
      super.setParameter(param, value); // Call super for any other parameters (e.g., AudioParams)
    }
  }

  // Dispose method to clean up resources
  dispose() {
    this.stop(); // Stop the clock and clear intervals
    if (this.gateOutNode) {
      this.gateOutNode.disconnect();
    }
    if (this.triggerOutNode) {
      this.triggerOutNode.disconnect();
    }
    super.dispose();
    console.log(`ClockModule ${this.id} disposed`);
  }
}

export { ClockModule };
