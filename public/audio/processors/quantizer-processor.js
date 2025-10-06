// =========================================================
// === FILE: public/audio/processors/quantizer-processor.js ===
// =========================================================
// Define musical scales as semitone intervals from the root
const SCALES = {
  'chromatic': [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  'major': [0, 2, 4, 5, 7, 9, 11],
  'minor': [0, 2, 3, 5, 7, 8, 10], // Natural Minor
  'pentatonic_major': [0, 2, 4, 7, 9],
  'blues': [0, 3, 5, 6, 7, 10],
};

// MIDI note values for root notes (C4 = 60, A4 = 69)
const ROOT_NOTE_MIDI_OFFSETS = {
  'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5,
  'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11,
};

/**
 * Converts a frequency (Hz) to its nearest MIDI note number.
 * @param {number} frequency - The frequency in Hz.
 * @returns {number} The nearest MIDI note number.
 */
function frequencyToMidi(frequency) {
  // Ensure frequency is positive to avoid log errors
  if (frequency <= 0) return 0;
  // Formula: MIDI = 69 + 12 * log2(freq / 440)
  return 69 + 12 * Math.log2(frequency / 440);
}

/**
 * Converts a MIDI note number to its corresponding frequency (Hz).
 * @param {number} midiNote - The MIDI note number.
 * @returns {number} The frequency in Hz.
 */
function midiToFrequency(midiNote) {
  // Formula: freq = 440 * 2^((midiNote - 69) / 12)
  return 440 * Math.pow(2, (midiNote - 69) / 12);
}

/**
 * QuantizerProcessor: An AudioWorkletProcessor that quantizes incoming control voltage (CV)
 * to musical notes based on a selected scale and root note.
 */
class QuantizerProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    // Initialize internal state for scale and root note
    this.currentScaleIntervals = SCALES['chromatic']; // Default to chromatic
    this.currentRootNoteOffset = ROOT_NOTE_MIDI_OFFSETS['C']; // Default to C

    // Listen for messages from the main thread (QuantizerModule.js)
    this.port.onmessage = (event) => {
      if (event.data.type === 'updateParams') {
        const { scale, rootNote } = event.data.payload;
        if (SCALES[scale]) {
          this.currentScaleIntervals = SCALES[scale];
        } else {
          console.warn(`QuantizerProcessor: Unknown scale '${scale}'. Retaining current scale.`);
        }
        if (ROOT_NOTE_MIDI_OFFSETS[rootNote] !== undefined) {
          this.currentRootNoteOffset = ROOT_NOTE_MIDI_OFFSETS[rootNote];
        } else {
          console.warn(`QuantizerProcessor: Unknown root note '${rootNote}'. Retaining current root note.`);
        }
        // console.log(`QuantizerProcessor: Params updated - Scale: ${scale}, Root: ${rootNote}`);
      }
    };
  }

  /**
   * Processes the audio inputs and generates outputs.
   * This method runs on the audio rendering thread.
   * @param {Float32Array[][]} inputs - Array of input audio buffers.
   * @param {Float32Array[][]} outputs - Array of output audio buffers.
   * @param {Object} parameters - Object of AudioParam values (not used directly for CV in this design,
   * parameters are passed via message port for scale/root).
   */
  process(inputs, outputs, parameters) {
    const input = inputs[0]; // Assuming one input
    const output = outputs[0]; // Assuming one output

    // We process only the first channel, as CV is typically mono
    const inputChannel = input[0];
    const outputChannel = output[0];

    if (!inputChannel || !outputChannel) {
      // If no input or output, just fill output with silence (0)
      // This can happen if no connections are made.
      outputChannel.fill(0);
      return true;
    }

    for (let i = 0; i < inputChannel.length; i++) {
      const inputValue = inputChannel[i]; // This is the incoming CV (frequency in Hz)

      // Convert input frequency to a floating-point MIDI note number
      // Handle cases where inputValue might be 0 or negative (e.g., disconnected input)
      const midiFloat = frequencyToMidi(inputValue > 0 ? inputValue : 0.001); // Avoid log(0) or log(negative)

      // Calculate the octave of the input MIDI note
      // A4 (440Hz) is MIDI 69. C4 is MIDI 60.
      // An octave is 12 semitones.
      // E.g., MIDI 60-71 is one octave.
      const octave = Math.floor(midiFloat / 12); // This gives the octave relative to C-0

      // Calculate the MIDI note relative to the current octave's C (0-11)
      const noteInOctave = (midiFloat % 12 + 12) % 12; // Ensure positive modulo result

      // Find the closest note in the current scale
      let quantizedNoteInOctave = 0;
      let minDistance = Infinity;

      for (const interval of this.currentScaleIntervals) {
        // Calculate distance to the current interval (semitone)
        // Consider wrapping around for notes near the octave boundary (e.g., B to C)
        let distance = Math.abs(noteInOctave - interval);
        // Also check distance in the "other direction" across the octave boundary
        distance = Math.min(distance, Math.abs(noteInOctave - (interval + 12)));
        distance = Math.min(distance, Math.abs(noteInOctave - (interval - 12)));

        if (distance < minDistance) {
          minDistance = distance;
          quantizedNoteInOctave = interval;
        }
      }

      // Reconstruct the quantized MIDI note number, applying the root note offset
      // The `octave * 12` correctly places it in the right octave.
      // `quantizedNoteInOctave` is 0-11.
      // `this.currentRootNoteOffset` is 0-11.
      let quantizedMidiNote = (octave * 12) + quantizedNoteInOctave + this.currentRootNoteOffset;

      // Convert back to frequency
      const quantizedFrequency = midiToFrequency(quantizedMidiNote);

      // Set the output value
      outputChannel[i] = quantizedFrequency;
    }

    return true; // Keep the processor alive
  }
}

// Register the AudioWorkletProcessor
// The error was here: it was trying to register karplus-strong-processor instead of quantizer-processor
registerProcessor('quantizer-processor', QuantizerProcessor);
