// =========================================================
// src/components/ModuleControls/WavetableOscillatorControls.jsx (New Feature)
// =========================================================
import React from 'react';
import OscilloscopeVisualizer from './OscilloscopeVisualizer.jsx'; 

const WavetableOscillatorControls = ({ module, onParameterChange }) => {
  // Define a custom color scheme for this advanced module
  const textColor = '#e5e7eb'; // Light gray for text
  const labelColor = '#9ca3af'; // Slightly darker gray for labels
  const inputBg = '#374151'; // Dark gray for input backgrounds
  const inputBorder = '#4b5563'; // Even darker gray for input borders
  const sliderTrackBg = '#4b5563'; // Dark gray for slider track
  const sliderFill = '#60a5fa'; // Blue for slider fill
  const buttonBg = '#1f2937'; // Dark background for buttons
  const buttonBorder = '#4b5563'; // Dark border for buttons
  const buttonHoverBg = '#374151'; // Darker hover for buttons

  // Helper for consistent slider styling
  const getSliderStyle = (value, min, max) => ({
    width: '100%', height: '8px', borderRadius: '8px', appearance: 'none', cursor: 'pointer',
    backgroundColor: sliderTrackBg,
    background: `linear-gradient(to right, ${sliderFill} 0%, ${sliderFill} ${((value - min) / (max - min)) * 100}%, ${sliderTrackBg} ${((value - min) / (max - min)) * 100}%, ${sliderTrackBg} 100%)`
  });

  const getSelectStyle = () => ({
    width: '100%', backgroundColor: inputBg, border: `1px solid ${inputBorder}`, fontSize: '0.75rem', borderRadius: '6px', padding: '8px 4px',
    color: textColor,
    appearance: 'none', // Remove default arrow
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='%23${textColor.substring(1)}'%3E%3Cpath fill-rule='evenodd' d='M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z' clip-rule='evenodd'/%3E%3C/svg%3E")`, // Custom arrow
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'right 0.5rem center',
    backgroundSize: '1.5em 1.5em',
  });

  // Get available wavetable names from the module's wavetableBank
  const wavetableNames = Array.from(module.wavetableBank.keys());

  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: '16px', padding: '8px'}}>
      {/* Oscilloscope Visualizer */}
      <div style={{ marginBottom: '16px', border: `1px solid ${inputBorder}`, borderRadius: '4px', overflow: 'hidden' }}>
        <OscilloscopeVisualizer analyserNode={module.analyser} canvasWidth={250} canvasHeight={100} />
      </div>

      {/* Frequency */}
      <div>
        <label style={{display: 'block', fontSize: '0.75rem', color: labelColor, marginBottom: '8px', fontWeight: '500'}}>Frequency</label>
        <input
          type="range"
          min="20"
          max="2000"
          value={module.getParameter('frequency')}
          onChange={(e) => onParameterChange(module.id, 'frequency', parseFloat(e.target.value))}
          style={getSliderStyle(module.getParameter('frequency'), 20, 2000)}
        />
        <div style={{fontSize: '0.75rem', textAlign: 'center', color: textColor, marginTop: '4px'}}>{Math.round(module.getParameter('frequency'))}Hz</div>
      </div>

      {/* Wavetable Selection */}
      <div>
        <label style={{display: 'block', fontSize: '0.75rem', color: labelColor, marginBottom: '8px', fontWeight: '500'}}>Wavetable</label>
        <select
          value={module.parameters.wavetableName.value}
          onChange={(e) => onParameterChange(module.id, 'wavetableName', e.target.value)}
          style={getSelectStyle()}
        >
          {wavetableNames.map(name => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
      </div>

      {/* Wave Position */}
      <div>
        <label style={{display: 'block', fontSize: '0.75rem', color: labelColor, marginBottom: '8px', fontWeight: '500'}}>Wave Position</label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.001"
          value={module.parameters.wavePosition.value}
          onChange={(e) => onParameterChange(module.id, 'wavePosition', parseFloat(e.target.value))}
          style={getSliderStyle(module.parameters.wavePosition.value, 0, 1)}
        />
        <div style={{fontSize: '0.75rem', textAlign: 'center', color: textColor, marginTop: '4px'}}>{module.parameters.wavePosition.value.toFixed(3)}</div>
      </div>

      {/* Phase Offset */}
      <div>
        <label style={{display: 'block', fontSize: '0.75rem', color: labelColor, marginBottom: '8px', fontWeight: '500'}}>Phase Offset</label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.001"
          value={module.parameters.phaseOffset.value}
          onChange={(e) => onParameterChange(module.id, 'phaseOffset', parseFloat(e.target.value))}
          style={getSliderStyle(module.parameters.phaseOffset.value, 0, 1)}
        />
        <div style={{fontSize: '0.75rem', textAlign: 'center', color: textColor, marginTop: '4px'}}>{module.parameters.phaseOffset.value.toFixed(3)}</div>
      </div>

      {/* NEW: PWM */}
      <div>
        <label style={{display: 'block', fontSize: '0.75rem', color: labelColor, marginBottom: '8px', fontWeight: '500'}}>PWM</label>
        <input
          type="range"
          min="0.01" // Cannot be 0 or 1 for a proper square wave
          max="0.99"
          step="0.01"
          value={module.parameters.pwm.value}
          onChange={(e) => onParameterChange(module.id, 'pwm', parseFloat(e.target.value))}
          style={getSliderStyle(module.parameters.pwm.value, 0.01, 0.99)}
        />
        <div style={{fontSize: '0.75rem', textAlign: 'center', color: textColor, marginTop: '4px'}}>{module.parameters.pwm.value.toFixed(2)}</div>
      </div>

      {/* NEW: Interpolation Type */}
      <div>
        <label style={{display: 'block', fontSize: '0.75rem', color: labelColor, marginBottom: '8px', fontWeight: '500'}}>Interpolation</label>
        <select
          value={module.parameters.interpolation.value}
          onChange={(e) => onParameterChange(module.id, 'interpolation', e.target.value)}
          style={getSelectStyle()}
        >
          <option value="linear">Linear</option>
          <option value="cubic">Cubic</option>
        </select>
      </div>

      {/* Output Level */}
      <div style={{marginTop: '16px', borderTop: `1px solid ${inputBorder}`, paddingTop: '16px'}}>
        <label style={{display: 'block', fontSize: '0.75rem', color: labelColor, marginBottom: '8px', fontWeight: '500'}}>Output Level</label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={module.getParameter('outputLevel')}
          onChange={(e) => onParameterChange(module.id, 'outputLevel', parseFloat(e.target.value))}
          style={getSliderStyle(module.getParameter('outputLevel'), 0, 1)}
        />
        <div style={{fontSize: '0.75rem', textAlign: 'center', color: textColor, marginTop: '4px'}}>{module.getParameter('outputLevel').toFixed(2)}</div>
      </div>
    </div>
  );
};

export default WavetableOscillatorControls;
