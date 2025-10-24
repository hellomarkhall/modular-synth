// =========================================================
// src/audio/modules/SimpleStepSequencerModule.js (Final Fixes)
// =========================================================
import { SynthModule } from './SynthModule.js';
import { midiNoteToFrequency } from '../../utils/midiUtils.js';
import { SIGNAL_TYPES } from '../../utils/signalTypes.js';

/**
 * @class SimpleStepSequencerModule
 * @description A simple, self-timing step sequencer module.
 * This module is robust and runs on its own internal clock for simplicity.
 */
class SimpleStepSequencerModule extends SynthModule {
  constructor(context, id) {
    super(context, 'SimpleSequencer', id);

    this.context = context;
    
    this.sequence = Array(8).fill(null).map((_, i) => ({
      active: i % 2 === 0, 
      note: 60 + i, 
      gateLength: 0.8,
    })); 
    this.tempo = 120;
    this.isPlaying = false;
    this.currentStepIndex = 0;
    this.intervalId = null;
    this.nextNoteTime = 0; 
    this.scheduleAheadTime = 0.1;
    this.lookahead = 25;
    
    this.gateOutNode = context.createGain(); 
    this.pitchCvOutNode = context.createConstantSource(); 
    this.pitchCvOutNode.start(); 

    this.outputs = {
      'gate_out': this.gateOutNode,
      'pitch_cv_out': this.pitchCvOutNode
    };

    // Define signal types
    this.inputTypes = {};
    this.outputTypes = {
      'gate_out': 'GATE',
      'pitch_cv_out': 'FREQUENCY'
    };

    this.parameters = {
      tempo: { value: this.tempo }, 
      sequence: { value: this.sequence }
    };
    
    console.log(`SimpleStepSequencerModule ${id} initialized.`);
  }

  scheduler() {
    while (this.nextNoteTime < this.context.currentTime + this.scheduleAheadTime) {
      const stepIndex = this.currentStepIndex;
      this.scheduleNote(stepIndex, this.nextNoteTime);
      
      const secondsPerBeat = 60.0 / this.tempo;
      this.nextNoteTime += secondsPerBeat;
      this.currentStepIndex = (this.currentStepIndex + 1) % this.sequence.length;
    }
  }

  scheduleNote(stepIndex, time) {
    const step = this.sequence[stepIndex];
    if (step.active) {
      const freq = midiNoteToFrequency(step.note);
      const beatDuration = 60.0 / this.tempo;
      const gateLength = beatDuration * step.gateLength;
      
      // --- FIX: Correctly schedule the gate output signal
      this.gateOutNode.gain.cancelScheduledValues(time);
      this.gateOutNode.gain.setValueAtTime(1, time);
      this.gateOutNode.gain.setValueAtTime(0, time + gateLength);
      
      this.pitchCvOutNode.offset.cancelScheduledValues(time);
      this.pitchCvOutNode.offset.setValueAtTime(freq, time);
    } else {
      this.gateOutNode.gain.cancelScheduledValues(time);
      this.gateOutNode.gain.setValueAtTime(0, time);
      this.pitchCvOutNode.offset.cancelScheduledValues(time);
      this.pitchCvOutNode.offset.setValueAtTime(0, time);
    }
  }

  start() {
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.currentStepIndex = 0;
    this.nextNoteTime = this.context.currentTime;
    this.scheduler();
    this.intervalId = setInterval(() => this.scheduler(), this.lookahead);
    console.log(`SimpleStepSequencerModule ${this.id} started.`);
  }

  stop() {
    if (!this.isPlaying) return;
    this.isPlaying = false;
    clearInterval(this.intervalId);
    this.intervalId = null;
    this.currentStepIndex = 0;
    this.gateOutNode.gain.cancelScheduledValues(this.context.currentTime);
    this.gateOutNode.gain.setValueAtTime(0, this.context.currentTime);
    this.pitchCvOutNode.offset.cancelScheduledValues(this.context.currentTime);
    this.pitchCvOutNode.offset.setValueAtTime(0, this.context.currentTime);
    console.log(`SimpleStepSequencerModule ${this.id} stopped.`);
  }
  
  dispose() {
    this.stop();
    this.gateOutNode.disconnect();
    this.pitchCvOutNode.disconnect();
    super.dispose();
  }

  setParameter(param, value) {
    if (param === 'tempo') {
      this.parameters.tempo.value = value;
      this.tempo = value; 
      if (this.isPlaying) {
        clearInterval(this.intervalId);
        this.intervalId = setInterval(() => this.scheduler(), this.lookahead);
      }
      console.log(`SimpleStepSequencerModule ${this.id}: Tempo set to ${value}`);
    } else if (param === 'sequence') {
      this.parameters.sequence.value = value;
      this.sequence = value;
      console.log(`SimpleStepSequencerModule ${this.id}: Sequence updated.`);
    } else {
      super.setParameter(param, value);
    }
  }
}

export { SimpleStepSequencerModule };
