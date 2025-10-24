import React, { useState } from 'react';
import { X, FileText, Calendar } from 'lucide-react';

const LoadPatchModal = ({ showLoadModal, setShowLoadModal, savedPatches, applyLoadedPatch }) => {
  const [selectedPatch, setSelectedPatch] = useState(null);

  if (!showLoadModal) {
    return null;
  }

  const handlePatchSelect = (patch) => {
    setSelectedPatch(patch);
  };

  const handleLoad = () => {
    if (selectedPatch) {
      applyLoadedPatch(selectedPatch);
      setShowLoadModal(false);
    }
  };

  const handleClose = () => {
    setShowLoadModal(false);
    setSelectedPatch(null);
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '16px',
    }}>
      <div style={{
        backgroundColor: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '12px',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        width: '100%',
        maxWidth: '480px',
        maxHeight: '80vh',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '20px 24px 16px',
          borderBottom: '1px solid #f1f5f9',
        }}>
          <div>
            <h2 style={{
              fontSize: '18px',
              fontWeight: '600',
              color: '#0f172a',
              margin: 0,
              lineHeight: '1.4',
            }}>
              Load Patch
            </h2>
            <p style={{
              fontSize: '14px',
              color: '#64748b',
              margin: '2px 0 0 0',
            }}>
              Select a saved patch to load
            </p>
          </div>
          <button
            onClick={handleClose}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: '#64748b',
              padding: '4px',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = '#f1f5f9';
              e.target.style.color = '#334155';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = 'transparent';
              e.target.style.color = '#64748b';
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div style={{
          flex: 1,
          overflowY: 'auto',
          padding: '16px 24px',
        }}>
          {savedPatches.length === 0 ? (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '48px 16px',
              textAlign: 'center',
            }}>
              <FileText size={48} style={{ color: '#cbd5e1', marginBottom: '16px' }} />
              <h3 style={{
                fontSize: '16px',
                fontWeight: '500',
                color: '#334155',
                margin: '0 0 8px 0',
              }}>
                No saved patches
              </h3>
              <p style={{
                fontSize: '14px',
                color: '#64748b',
                margin: 0,
                lineHeight: '1.5',
              }}>
                Create and save your first patch to see it here
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {savedPatches.map(patch => (
                <div
                  key={patch.id}
                  onClick={() => handlePatchSelect(patch)}
                  style={{
                    padding: '12px 16px',
                    border: `1px solid ${selectedPatch && selectedPatch.id === patch.id ? '#3b82f6' : '#e2e8f0'}`,
                    backgroundColor: selectedPatch && selectedPatch.id === patch.id ? '#eff6ff' : '#ffffff',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    position: 'relative',
                  }}
                  onMouseEnter={(e) => {
                    if (selectedPatch && selectedPatch.id === patch.id) return;
                    e.target.style.borderColor = '#cbd5e1';
                    e.target.style.backgroundColor = '#f8fafc';
                  }}
                  onMouseLeave={(e) => {
                    if (selectedPatch && selectedPatch.id === patch.id) return;
                    e.target.style.borderColor = '#e2e8f0';
                    e.target.style.backgroundColor = '#ffffff';
                  }}
                >
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '4px',
                  }}>
                    <h4 style={{
                      fontSize: '14px',
                      fontWeight: '500',
                      color: '#0f172a',
                      margin: 0,
                      lineHeight: '1.4',
                    }}>
                      {patch.filename}
                    </h4>
                    {selectedPatch && selectedPatch.id === patch.id && (
                      <div style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor: '#3b82f6',
                      }} />
                    )}
                  </div>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}>
                    <Calendar size={12} style={{ color: '#94a3b8' }} />
                    <span style={{
                      fontSize: '12px',
                      color: '#64748b',
                      lineHeight: '1.4',
                    }}>
                      {new Date(patch.timestamp).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{
          padding: '16px 24px 20px',
          borderTop: '1px solid #f1f5f9',
          display: 'flex',
          justifyContent: 'flex-end',
          gap: '12px',
        }}>
          <button
            onClick={handleClose}
            style={{
              padding: '8px 16px',
              backgroundColor: 'transparent',
              color: '#64748b',
              border: '1px solid #e2e8f0',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = '#f8fafc';
              e.target.style.borderColor = '#cbd5e1';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = 'transparent';
              e.target.style.borderColor = '#e2e8f0';
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleLoad}
            disabled={!selectedPatch}
            style={{
              padding: '8px 16px',
              backgroundColor: selectedPatch ? '#3b82f6' : '#e2e8f0',
              color: selectedPatch ? '#ffffff' : '#94a3b8',
              border: 'none',
              borderRadius: '6px',
              cursor: selectedPatch ? 'pointer' : 'not-allowed',
              fontSize: '14px',
              fontWeight: '500',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              if (selectedPatch) {
                e.target.style.backgroundColor = '#2563eb';
              }
            }}
            onMouseLeave={(e) => {
              if (selectedPatch) {
                e.target.style.backgroundColor = '#3b82f6';
              }
            }}
          >
            Load Patch
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoadPatchModal;
