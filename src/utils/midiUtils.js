// Helper function to convert MIDI note number to frequency (A4 = 440Hz)
const midiNoteToFrequency = (note) => {
  return 440 * Math.pow(2, (note - 69) / 12);
};

export { midiNoteToFrequency };