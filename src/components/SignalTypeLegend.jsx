import React, { useState } from 'react';
import { Info } from 'lucide-react';
import { SIGNAL_TYPES } from '../utils/signalTypes.js';

const SignalTypeLegend = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div style={{ position: 'relative' }}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          padding: '6px 12px',
          backgroundColor: '#f8fafc',
          border: '1px solid #e2e8f0',
          borderRadius: '6px',
          fontSize: '12px',
          color: '#64748b',
          cursor: 'pointer',
          transition: 'all 0.2s',
        }}
        onMouseEnter={(e) => {
          e.target.style.backgroundColor = '#f1f5f9';
          e.target.style.borderColor = '#cbd5e1';
        }}
        onMouseLeave={(e) => {
          e.target.style.backgroundColor = '#f8fafc';
          e.target.style.borderColor = '#e2e8f0';
        }}
      >
        <Info size={14} />
        Signal Types
      </button>

      {isOpen && (
        <div style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          marginTop: '4px',
          backgroundColor: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: '8px',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
          padding: '12px',
          minWidth: '200px',
          zIndex: 1000,
        }}>
          <h4 style={{
            fontSize: '14px',
            fontWeight: '600',
            color: '#1e293b',
            margin: '0 0 8px 0',
          }}>
            Signal Types
          </h4>
          
          {Object.entries(SIGNAL_TYPES).map(([key, type]) => (
            <div key={key} style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '6px',
              padding: '4px',
              borderRadius: '4px',
            }}>
              <span style={{
                fontSize: '12px',
                fontWeight: 'bold',
                color: type.color,
                minWidth: '20px',
                textAlign: 'center',
                backgroundColor: `${type.color}15`,
                padding: '2px 4px',
                borderRadius: '3px',
              }}>
                {type.symbol}
              </span>
              <div>
                <div style={{
                  fontSize: '12px',
                  fontWeight: '500',
                  color: '#374151',
                }}>
                  {type.name}
                </div>
                <div style={{
                  fontSize: '11px',
                  color: '#64748b',
                }}>
                  {type.description}
                </div>
              </div>
            </div>
          ))}
          
          <div style={{
            marginTop: '8px',
            paddingTop: '8px',
            borderTop: '1px solid #f1f5f9',
            fontSize: '11px',
            color: '#64748b',
          }}>
            Matching colors can connect to each other
          </div>
        </div>
      )}
    </div>
  );
};

export default SignalTypeLegend;