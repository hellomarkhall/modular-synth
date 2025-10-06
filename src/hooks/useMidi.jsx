// src/hooks/useMidi.jsx

import { useState, useEffect, useCallback } from 'react';
import { midiNoteToFrequency } from '../utils/midiUtils.js';

export const useMidi = (audioManager, modules, connections, DEBUG) => {
  const [midiAccess, setMidiAccess] = useState(null);
  const [midiInputs, setMidiInputs] = useState([]);
  const [selectedMidiInput, setSelectedMidiInput] = useState('');
  const [midiStatus, setMidiStatus] = useState('Not connected');

  const onMIDIMessage = useCallback((event) => {
    const [command, note, velocity] = event.data;
    const now = audioManager.context.currentTime;

    if ((command === 144 && velocity > 0) || command === 153) {
      if (DEBUG) console.log(`MIDI Note On: Note=${note}, Velocity=${velocity}`);
      const frequency = midiNoteToFrequency(note);

      modules.forEach(m => {
        const pitchConnections = connections.filter(c => c.targetId === m.id && c.targetInput === 'freq_cv');
        const isPitchModulated = pitchConnections.length > 0;

        const gateConnections = connections.filter(c => c.targetId === m.id && c.targetInput === 'gate_in');
        const isGateModulated = gateConnections.length > 0;

        if (m.type === 'ADSR' && !isGateModulated) {
          if (DEBUG) console.log(`Triggering ADSR module ${m.id}`);
          m.trigger(now);
        } else if (m.type === 'VCO' && !isPitchModulated) {
          if (DEBUG) console.log(`Setting frequency on VCO module ${m.id}`);
          m.setParameter('frequency', frequency);
        } else if (m.type === 'WavetableOsc' && !isPitchModulated) {
          if (DEBUG) console.log(`Setting frequency on WavetableOsc module ${m.id}`);
          m.setParameter('frequency', frequency);
        } else if (m.type === 'VCA') {
          if (DEBUG) console.log(`Setting gain on VCA module ${m.id}`);
          m.setParameter('gain', velocity / 127);
        } else if (m.type === 'KarplusStrong') {
          if (DEBUG) console.log(`Plucking KarplusStrong module ${m.id}`);
          m.trigger(now, frequency, m.getParameter('pluckAmplitude'));
        } else if (m.type === 'TB303') {
          m.setParameter('frequency', frequency);
          m.setParameter('accent', velocity / 127);
        }
      });
    } else if (command === 128 || (command === 144 && velocity === 0)) {
      if (DEBUG) console.log(`MIDI Note Off: Note=${note}`);
      modules.forEach(m => {
        const gateConnections = connections.filter(c => c.targetId === m.id && c.targetInput === 'gate_in');
        const isGateModulated = gateConnections.length > 0;

        if (m.type === 'ADSR' && !isGateModulated) {
          if (DEBUG) console.log(`Releasing ADSR module ${m.id}`);
          m.release(now);
        }
      });
    }
  }, [audioManager, modules, connections, DEBUG]);

  const requestMidiAccess = useCallback(async () => {
    if (!navigator.requestMIDIAccess) {
      setMidiStatus('Web MIDI API is not supported in this browser.');
      return;
    }

    try {
      const access = await navigator.requestMIDIAccess({ sysex: false });
      setMidiAccess(access);
      setMidiStatus('MIDI access granted.');

      const inputs = Array.from(access.inputs.values());
      setMidiInputs(inputs);
      if (inputs.length > 0) {
        setSelectedMidiInput(inputs[0].id);
        inputs[0].onmidimessage = onMIDIMessage;
        setMidiStatus(`Connected to: ${inputs[0].name}`);
      } else {
        setMidiStatus('No MIDI input devices found.');
      }

      access.onstatechange = (event) => {
        const updatedInputs = Array.from(access.inputs.values());
        setMidiInputs(updatedInputs);
        if (event.port.type === 'input') {
          if (event.port.state === 'connected') {
            setMidiStatus(`MIDI device connected: ${event.port.name}`);
            if (event.port.id === selectedMidiInput || !selectedMidiInput) {
              event.port.onmidimessage = onMIDIMessage;
              setSelectedMidiInput(event.port.id);
            }
          } else {
            setMidiStatus(`MIDI device disconnected: ${event.port.name}`);
            if (event.port.id === selectedMidiInput) {
              event.port.onmidimessage = null;
              setSelectedMidiInput('');
            }
          }
        }
      };

    } catch (error) {
      console.error('Failed to get MIDI access:', error);
      setMidiStatus(`Failed to get MIDI access: ${error.message}`);
    }
  }, [onMIDIMessage, selectedMidiInput]);

  const handleMidiInputChange = useCallback((event) => {
    const newDeviceId = event.target.value;
    setSelectedMidiInput(newDeviceId);

    midiInputs.forEach(input => {
      if (input.onmidimessage && input.id !== newDeviceId) {
        input.onmidimessage = null;
        if (DEBUG) console.log(`Detached MIDI listener from ${input.name}`);
      }
    });

    const selectedDevice = midiInputs.find(input => input.id === newDeviceId);
    if (selectedDevice) {
      selectedDevice.onmidimessage = onMIDIMessage;
      setMidiStatus(`Connected to: ${selectedDevice.name}`);
      if (DEBUG) console.log(`Attached MIDI listener to ${selectedDevice.name}`);
    } else {
      setMidiStatus('No MIDI device selected.');
    }
  }, [midiInputs, onMIDIMessage, DEBUG]);

  useEffect(() => {
    return () => {
      if (midiAccess) {
        midiAccess.inputs.forEach(input => {
          input.onmidimessage = null;
        });
        midiAccess.onstatechange = null;
      }
    };
  }, [midiAccess]);
  
  return {
    midiAccess, midiInputs, selectedMidiInput, setSelectedMidiInput,
    midiStatus, setMidiStatus, requestMidiAccess, handleMidiInputChange
  };
};
