// =========================================================
// === FILE: src/components/CustomModuleNode.jsx (UPDATED) ===
// =========================================================
// This file is updated to use a ModuleControlsFactory for cleaner code.
// It also properly renders the WasmWavefolder's controls.

import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { X } from 'lucide-react';
import { getSignalType } from '../utils/signalTypes.js';

// NEW: Import the centralized ModuleControls mapping
import { ModuleControls } from './ModuleControls/ModuleControlsFactory.js';
import OscilloscopeVisualizer from './ModuleControls/OscilloscopeVisualizer.jsx';


const StopPropagationWrapper = ({ children }) => (
  <div
    onPointerDown={(e) => e.stopPropagation()}
    onPointerMove={(e) => e.stopPropagation()}
    onMouseDown={(e) => e.stopPropagation()}
    onMouseMove={(e) => e.stopPropagation()}
    onTouchStart={(e) => e.stopPropagation()}
    onTouchMove={(e) => e.stopPropagation()}
    onClick={(e) => e.stopPropagation()}
    onDoubleClick={(e) => e.stopPropagation()}
    style={{ pointerEvents: 'auto' }}
  >
    {children}
  </div>
);

const CustomModuleNode = memo(({ id, data, isConnectable }) => {
  const { module, onParameterChange, onRemoveModule, allModules, allConnections } = data;

  const handleStyle = {
    width: 10,
    height: 10,
    background: '#ffffff',
    border: '3px solid #333',
    borderRadius: '30px',
  };

  const renderControls = () => {
    // === REFACTORED: Use the ModuleControls factory pattern ===
    const ControlsComponent = ModuleControls[module.type];
    
    // FIX: Special case for the Oscilloscope to pass the correct prop
    if (module.type === 'Oscilloscope') {
      // Pass the specific analyserNode property instead of the whole module
      return <OscilloscopeVisualizer analyserNode={module.analyser} />;
    }

    if (ControlsComponent) {
        const commonProps = { module, onParameterChange };
        // Special props for sequencers that need access to more state
        if (['StepSequencer', 'MultiTrackSequencer'].includes(module.type)) {
            return <ControlsComponent {...commonProps} allModules={allModules} allConnections={allConnections} />;
        }
        return <ControlsComponent {...commonProps} />;
    }

    // Fallback for modules without a dedicated control component
    // NEW: Add a diagnostic log to the default case
    console.warn(`No controls component found for module type: ${module.type}. This is the default message.`);
    return <div style={{ color: '#ef4444', fontSize: '1.8rem', padding: '8px' }}>No controls for {module.type}</div>;
  };

  return (
    <div
      className="react-flow__node-custom"
      style={{
        border: '0px solid #000000',
        borderRadius: '0px',
        boxShadow: '0 2px 5px rgba(0, 0, 0, 0.1)',
        minHeight: 150,
        backgroundColor: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'visible',
        position: 'relative',
      }}
    >
      <div
        className="custom-drag-handle"
        style={{
          padding: '8px 12px',
          backgroundColor: '#eee',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          cursor: 'grab',
          fontSize: '0.875rem',
          fontWeight: '600',
          color: '#000000',
        }}
      >
        {module.type}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={() => onRemoveModule(id)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#000000' }}
            title="Remove Module"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      <StopPropagationWrapper>
        <div style={{ flexGrow: 1, padding: '12px', display: 'flex', flexDirection: 'column' }}>
          {renderControls()}
        </div>
      </StopPropagationWrapper>

      <div style={{ padding: '8px 12px', borderTop: '1px solid #ccc', fontSize: '0.75rem', color: '#000000' }}>
        <h5 style={{ marginBottom: '4px', fontWeight: 'bold', color: '#333' }}>INPUTS</h5>
        {Object.entries(module.inputs).map(([key], index) => {
          const signalType = getSignalType(module.inputTypes?.[key] || 'CV');
          return (
            <div key={key} style={{
              display: 'flex',
              alignItems: 'center',
              marginBottom: '4px',
              position: 'relative',
              paddingLeft: '10px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span style={{
                  fontSize: '10px',
                  fontWeight: 'bold',
                  color: signalType.color,
                  minWidth: '16px',
                  textAlign: 'center'
                }}>
                  {signalType.symbol}
                </span>
                <span>{key.replace(/_/g, ' ').toUpperCase()}</span>
              </div>
              <Handle
                type="target"
                position={Position.Left}
                id={key}
                style={{
                  ...handleStyle,
                  backgroundColor: signalType.color,
                  left: -15,
                  top: '50%',
                  transform: 'translateY(-50%)'
                }}
                isConnectable={isConnectable}
              />
            </div>
          );
        })}
      </div>

      <div style={{ padding: '8px 12px', borderTop: '1px solid #ccc', fontSize: '0.75rem', color: '#000000' }}>
        <h5 style={{ marginBottom: '4px', fontWeight: 'bold', color: '#333' }}>OUTPUTS</h5>
        {Object.entries(module.outputs).map(([key], index) => {
          const signalType = getSignalType(module.outputTypes?.[key] || 'CV');
          return (
            <div key={key} style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              marginBottom: '4px',
              position: 'relative',
              paddingRight: '10px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span>{key.replace(/_/g, ' ').toUpperCase()}</span>
                <span style={{
                  fontSize: '10px',
                  fontWeight: 'bold',
                  color: signalType.color,
                  minWidth: '16px',
                  textAlign: 'center'
                }}>
                  {signalType.symbol}
                </span>
              </div>
              <Handle
                type="source"
                position={Position.Right}
                id={key}
                style={{
                  ...handleStyle,
                  backgroundColor: signalType.color,
                  right: -15,
                  top: '50%',
                  transform: 'translateY(-50%)'
                }}
                isConnectable={isConnectable}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
});

export default CustomModuleNode;