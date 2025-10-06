import React from 'react';

const SCALES = [
  { label: 'Chromatic', value: 'chromatic' },
  { label: 'Major', value: 'major' },
  { label: 'Minor', value: 'minor' },
  { label: 'Pentatonic Major', value: 'pentatonic_major' },
  { label: 'Blues', value: 'blues' },
];

const ROOT_NOTES = [
  { label: 'C', value: 'C' }, { label: 'C#', value: 'C#' }, { label: 'D', value: 'D' },
  { label: 'D#', value: 'D#' }, { label: 'E', value: 'E' }, { label: 'F', value: 'F' },
  { label: 'F#', value: 'F#' }, { label: 'G', value: 'G' }, { label: 'G#', value: 'G#' },
  { label: 'A', value: 'A' }, { label: 'A#', value: 'A#' }, { label: 'B', value: 'B' },
];

const QuantizerControls = ({ module, onParameterChange }) => {
  // Get current values using module.getParameter (which fetches from the actual module instance)
  const currentScale = module.getParameter('scale');
  const currentRootNote = module.getParameter('rootNote');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '8px' }}>
      <div>
        <label style={{ display: 'block', fontSize: '0.75rem', color: '#4b5563', marginBottom: '8px', fontWeight: '500' }}>Scale</label>
        <select
          value={currentScale}
          onChange={(e) => onParameterChange(module.id, 'scale', e.target.value)}
          style={{ width: '100%', backgroundColor: '#fff', border: '1px solid #d1d5db', fontSize: '0.75rem', borderRadius: '6px', padding: '8px 4px' }}
        >
          {SCALES.map(scale => (
            <option key={scale.value} value={scale.value}>{scale.label}</option>
          ))}
        </select>
      </div>

      <div>
        <label style={{ display: 'block', fontSize: '0.75rem', color: '#4b5563', marginBottom: '8px', fontWeight: '500' }}>Root Note</label>
        <select
          value={currentRootNote}
          onChange={(e) => onParameterChange(module.id, 'rootNote', e.target.value)}
          style={{ width: '100%', backgroundColor: '#fff', border: '1px solid #d1d5db', fontSize: '0.75rem', borderRadius: '6px', padding: '8px 4px' }}
        >
          {ROOT_NOTES.map(note => (
            <option key={note.value} value={note.value}>{note.label}</option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default QuantizerControls;
