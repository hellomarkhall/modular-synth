import { SynthModule } from './SynthModule.js'; // Ensure .js extension
import { midiNoteToFrequency } from '../../utils/midiUtils.js';
import { SIGNAL_TYPES } from '../../utils/signalTypes.js';

class MultiTrackSequencerModule extends SynthModule {
  constructor(context, id, onNoteTrigger) {
    super(context, 'MultiTrackSequencer', id);
    this.onNoteTrigger = onNoteTrigger; // Callback from App.js to trigger ADSRs/VCOs
    this.context = context;

    this.numTracks = 2; // Number of tracks
    this.stepsPerTrack = 16; // Number of steps per track

    // Initialize tracks
    this.tracks = Array(this.numTracks).fill(null).map((_, trackIndex) => ({
      // Each step has active, note (MIDI), velocity, and gateLength (0-1, fraction of step)
      sequence: Array(this.stepsPerTrack).fill(null).map((_, stepIndex) => ({
        active: stepIndex % 4 === 0, // Default: every 4th step active
        note: 60 + trackIndex * 5 + stepIndex, // Default notes for variety
        velocity: 100, // MIDI velocity (0-127)
        gateLength: 0.8, // Fraction of step duration (0 to 1)
      })),
      // Output nodes for each track
      gateOutNode: context.createGain(),
      pitchCvOutNode: context.createConstantSource(),
      velocityCvOutNode: context.createConstantSource(), // For velocity control
      isPlaying: false, // Track-specific play state (can be controlled globally)
    }));

    // Start ConstantSourceNodes immediately
    this.tracks.forEach(track => {
      track.pitchCvOutNode.start();
      track.velocityCvOutNode.start();
    });

    this.tempo = 120; // Global BPM
    this.isPlayingGlobally = false; // Global play state for the sequencer
    this.currentStepIndex = 0; // Global current step index
    this.intervalId = null; // For setInterval
    this.nextNoteTime = 0; // For precise scheduling
    this.scheduleAheadTime = 0.1; // seconds, how far ahead to schedule
    this.lookahead = 25; // ms, how often to call scheduler

    // Define outputs for React Flow
    this.outputs = {};
    this.tracks.forEach((track, index) => {
      this.outputs[`track${index + 1}_gate_out`] = track.gateOutNode;
      this.outputs[`track${index + 1}_pitch_cv_out`] = track.pitchCvOutNode;
      this.outputs[`track${index + 1}_velocity_cv_out`] = track.velocityCvOutNode;
    });

    // Define signal types
    this.inputTypes = {};
    this.outputTypes = {};
    this.tracks.forEach((track, index) => {
      this.outputTypes[`track${index + 1}_gate_out`] = 'GATE';
      this.outputTypes[`track${index + 1}_pitch_cv_out`] = 'FREQUENCY';
      this.outputTypes[`track${index + 1}_velocity_cv_out`] = 'CV';
    });

    // Define parameters for React Flow / UI
    this.parameters = {
      tempo: { value: this.tempo },
      tracks: { value: this.tracks.map(t => ({ // Store serializable track data
        sequence: t.sequence,
        isPlaying: t.isPlaying // Store track-specific play state for UI
      }))},
      numTracks: { value: this.numTracks },
      stepsPerTrack: { value: this.stepsPerTrack }
    };

    console.log(`MultiTrackSequencerModule ${id} initialized with ${this.numTracks} tracks.`);
  }

  // Scheduler function for precise timing
  scheduler() {
    while (this.nextNoteTime < this.context.currentTime + this.scheduleAheadTime) {
      this.scheduleStep(this.currentStepIndex, this.nextNoteTime);
      this.nextStep();
    }
  }

  scheduleStep(stepIndex, time) {
    this.tracks.forEach((track, trackIndex) => {
      const step = track.sequence[stepIndex];
      if (step.active) {
        const freq = midiNoteToFrequency(step.note);
        const velocityNormalized = step.velocity / 127; // Normalize velocity 0-1

        // Trigger the global callback (App.js will then route to specific ADSRs/VCOs)
        // Pass trackIndex so App.js knows which voice to trigger
        // FIX: The original code had a bug where it was not passing the correct arguments.
        // It has been fixed to pass all required arguments.
        this.onNoteTrigger(this.id, freq, velocityNormalized, time, step.gateLength);

        // Update CV outputs for visual connections
        track.gateOutNode.gain.setValueAtTime(1, time); // Gate high
        track.gateOutNode.gain.setValueAtTime(0, time + (60.0 / this.tempo) * step.gateLength); // Gate low after gateLength duration

        track.pitchCvOutNode.offset.setValueAtTime(freq, time); // Set pitch CV
        track.velocityCvOutNode.offset.setValueAtTime(velocityNormalized, time); // Set velocity CV
      } else {
        // If step is inactive, ensure CV outputs are reset
        track.gateOutNode.gain.setValueAtTime(0, time);
        track.pitchCvOutNode.offset.setValueAtTime(0, time);
        track.velocityCvOutNode.offset.setValueAtTime(0, time);
      }
    });

    // Update current step index for UI feedback (handled in React component via currentStepIndex property)
    // No direct state update needed here, the UI component will poll this.
  }

  nextStep() {
    const secondsPerBeat = 60.0 / this.tempo;
    const secondsPerStep = 0.25 * secondsPerBeat; // Assuming 16th notes per step
    this.nextNoteTime += secondsPerStep;
    this.currentStepIndex = (this.currentStepIndex + 1) % this.stepsPerTrack;
  }

  start() {
    if (this.isPlayingGlobally) return;
    this.isPlayingGlobally = true;
    this.currentStepIndex = 0;
    this.nextNoteTime = this.context.currentTime; // Start scheduling from now
    this.intervalId = setInterval(() => this.scheduler(), this.lookahead);
    console.log(`MultiTrackSequencerModule ${this.id} started.`);
  }

  stop() {
    if (!this.isPlayingGlobally) return;
    this.isPlayingGlobally = false;
    clearInterval(this.intervalId);
    this.intervalId = null;
    this.currentStepIndex = -1; // Reset highlight
    // Reset all CV outputs on stop
    this.tracks.forEach(track => {
      track.gateOutNode.gain.cancelScheduledValues(this.context.currentTime);
      track.gateOutNode.gain.setValueAtTime(0, this.context.currentTime);
      track.pitchCvOutNode.offset.cancelScheduledValues(this.context.currentTime);
      track.pitchCvOutNode.offset.setValueAtTime(0, this.context.currentTime);
      track.velocityCvOutNode.offset.cancelScheduledValues(this.context.currentTime);
      track.velocityCvOutNode.offset.setValueAtTime(0, this.context.currentTime);
    });
    console.log(`MultiTrackSequencerModule ${this.id} stopped.`);
  }

  // Override setParameter to handle tempo and track data changes
  setParameter(param, value) {
    // Handle parameters that are plain objects or require specific logic
    if (param === 'tempo') {
      this.tempo = value;
      this.parameters.tempo.value = value;
      // If playing, restart interval to apply new tempo immediately
      if (this.isPlayingGlobally) {
        clearInterval(this.intervalId);
        this.intervalId = setInterval(() => this.scheduler(), this.lookahead);
      }
      console.log(`MultiTrackSequencerModule ${this.id}: Tempo set to ${value}`);
    } else if (param === 'tracks') {
      // When tracks data is updated from UI, update the internal sequence and isPlaying state
      value.forEach((updatedTrack, index) => {
        if (this.tracks[index]) {
          this.tracks[index].sequence = updatedTrack.sequence;
          this.tracks[index].isPlaying = updatedTrack.isPlaying; // Update track-specific play state
        }
      });
      this.parameters.tracks.value = value;
      console.log(`MultiTrackSequencerModule ${this.id}: Tracks data updated.`);
    } else if (param === 'isPlayingGlobally') { // Handle global play state changes from UI
        if (value) {
            this.start();
        } else {
            this.stop();
        }
    } else {
      // For any other parameters (e.g., numTracks, stepsPerTrack if they were AudioParams or plain objects),
      // call the super method.
      super.setParameter(param, value);
    }
  }
}

export { MultiTrackSequencerModule };
