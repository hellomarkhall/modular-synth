// src/components/ModuleControls/RingModulatorControls.jsx

import React from 'react';
// import { Knob } from 'react-throttle-knob'; // This import is now commented out

/**
 * @typedef {object} RingModulatorControlsProps
 * @property {object} module - The module instance for the Ring Modulator.
 * @property {function(string, string, number): void} onParameterChange - Callback to update module parameters.
 */

/**
 * @component RingModulatorControls
 * @description React component for controlling the parameters of the Ring Modulator module.
 * @param {RingModulatorControlsProps} props - The props for the component.
 */
const RingModulatorControls = React.memo(({ module, onParameterChange }) => {
    // Use local state for responsive UI
    const [localOutputGain, setLocalOutputGain] = React.useState(module.getParameter('outputGain'));

    // Sync local state with module when it changes
    React.useEffect(() => {
        setLocalOutputGain(module.getParameter('outputGain'));
    }, [module]);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '10px' }}>
            {/* Output Gain Control */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px' }}>
                {/* Text color changed to dark for readability on light background */}
                <label htmlFor={`outputGain-${module.id}`} style={{ fontSize: '0.75rem', color: '#333' }}>Output Gain</label>
                <input
                    id={`outputGain-${module.id}`}
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={localOutputGain}
                    onChange={(e) => {
                        const newValue = parseFloat(e.target.value);
                        setLocalOutputGain(newValue);
                        onParameterChange(module.id, 'outputGain', newValue);
                    }}
                    style={{
                        width: '100%',
                        height: '8px',
                        background: '#ccc', // Lighter track background for light theme
                        borderRadius: '4px',
                        outline: 'none',
                        WebkitAppearance: 'none',
                        appearance: 'none',
                        cursor: 'pointer',
                        // Styles for the thumb (Chrome/Safari)
                        '::-webkit-slider-thumb': {
                            WebkitAppearance: 'none',
                            appearance: 'none',
                            width: '18px',
                            height: '18px',
                            borderRadius: '50%',
                            background: '#3b82f6', // Keep blue thumb for accent
                            border: '1px solid #666', // Darker border for contrast
                            boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                            marginTop: '-5px',
                        },
                        // Styles for the track (Firefox)
                        '::-moz-range-thumb': {
                            width: '18px',
                            height: '18px',
                            borderRadius: '50%',
                            background: '#3b82f6',
                            border: '1px solid #666',
                            boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                        },
                        // Styles for the track (Firefox)
                        '::-moz-range-track': {
                            background: '#ccc',
                            borderRadius: '4px',
                        }
                    }}
                />
                {/* Text color changed to dark for readability on light background */}
                <span style={{ fontSize: '0.65rem', color: '#333' }}>{currentOutputGain.toFixed(2)}</span>
            </div>
            {/* If you install 'react-throttle-knob', you can uncomment and use the Knob component like this:
            <Knob
                value={currentOutputGain}
                onChange={(value) => onParameterChange(module.id, 'outputGain', value)}
                min={0}
                max={1}
                step={0.01}
                label="Output Gain"
                size={40}
            />
            */}
        </div>
    );
});

RingModulatorControls.displayName = 'RingModulatorControls';

export default RingModulatorControls;
