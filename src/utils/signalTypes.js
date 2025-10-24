// =========================================================
// Signal Type System for Modular Synth
// =========================================================
// This defines the different types of signals and their visual representations

export const SIGNAL_TYPES = {
  AUDIO: {
    symbol: '♪',
    color: '#ef4444', // Red
    name: 'Audio',
    description: 'Audio signals (sound)'
  },
  GATE: {
    symbol: '⚡',
    color: '#f59e0b', // Orange/Yellow
    name: 'Gate',
    description: 'Gate/Trigger signals (on/off)'
  },
  CV: {
    symbol: '~',
    color: '#3b82f6', // Blue
    name: 'CV',
    description: 'Control Voltage (modulation)'
  },
  FREQUENCY: {
    symbol: 'Hz',
    color: '#8b5cf6', // Purple
    name: 'Frequency',
    description: 'Frequency/Pitch control'
  },
  CLOCK: {
    symbol: '⏱',
    color: '#10b981', // Green
    name: 'Clock',
    description: 'Clock/Timing signals'
  }
};

// Helper function to get signal type info
export const getSignalType = (signalType) => {
  return SIGNAL_TYPES[signalType] || SIGNAL_TYPES.CV;
};

// Helper function to check if two signal types are compatible
export const areSignalTypesCompatible = (outputType, inputType) => {
  // Define compatibility rules
  const compatibilityMatrix = {
    AUDIO: ['AUDIO'],
    GATE: ['GATE', 'CV'],
    CV: ['CV', 'GATE', 'FREQUENCY'],
    FREQUENCY: ['FREQUENCY', 'CV'],
    CLOCK: ['CLOCK', 'GATE', 'CV']
  };
  
  return compatibilityMatrix[outputType]?.includes(inputType) || false;
};