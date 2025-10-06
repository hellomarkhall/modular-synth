// =========================================================
// LoadPatchModal.jsx (New and Updated Version)
// =========================================================
import React, { useState } from 'react';
import { X } from 'lucide-react';

const LoadPatchModal = ({ showLoadModal, setShowLoadModal, savedPatches, demoPatches, applyLoadedPatch }) => {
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
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
    }}>
      <div style={{
        backgroundColor: '#fff',
        padding: '24px',
        borderRadius: '8px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        width: '90%',
        maxWidth: '600px',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        maxHeight: '90vh',
      }}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px'}}>
          <h2 style={{fontSize: '1.25rem', fontWeight: 'bold', color: '#1f2937'}}>Load a Patch</h2>
          <button onClick={handleClose} style={{background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280'}}>
            <X size={24} />
          </button>
        </div>

        <div style={{flex: '1', overflowY: 'auto', marginBottom: '16px'}}>
          {/* User Saved Patches Section */}
          <div style={{marginBottom: '24px'}}>
            <h3 style={{fontSize: '1rem', fontWeight: 'semibold', color: '#4b5563', marginBottom: '8px'}}>My Saved Patches</h3>
            {savedPatches.length === 0 ? (
              <p style={{color: '#6b7280', fontSize: '0.875rem'}}>You have no saved patches.</p>
            ) : (
              <ul style={{listStyle: 'none', padding: 0}}>
                {savedPatches.map(patch => (
                  <li
                    key={patch.id}
                    onClick={() => handlePatchSelect(patch)}
                    style={{
                      padding: '12px',
                      border: `1px solid ${selectedPatch && selectedPatch.id === patch.id ? '#3b82f6' : '#e5e7eb'}`,
                      backgroundColor: selectedPatch && selectedPatch.id === patch.id ? '#eff6ff' : '#f9fafb',
                      borderRadius: '5px',
                      marginBottom: '8px',
                      cursor: 'pointer',
                      transition: 'border-color 0.2s, background-color 0.2s'
                    }}
                  >
                    <p style={{fontWeight: '500', color: '#1f2937'}}>{patch.filename}</p>
                    <p style={{fontSize: '0.75rem', color: '#6b7280'}}>Saved: {new Date(patch.timestamp).toLocaleDateString()}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
          
          {/* Demo Patches Section */}
          <div>
            <h3 style={{fontSize: '1rem', fontWeight: 'semibold', color: '#4b5563', marginBottom: '8px'}}>Demo Patches</h3>
            <ul style={{listStyle: 'none', padding: 0}}>
              {demoPatches.map((patch, index) => (
                <li
                  key={index}
                  onClick={() => handlePatchSelect(patch)}
                  style={{
                    padding: '12px',
                    border: `1px solid ${selectedPatch && selectedPatch.id === patch.id ? '#3b82f6' : '#e5e7eb'}`,
                    backgroundColor: selectedPatch && selectedPatch.id === patch.id ? '#eff6ff' : '#f9fafb',
                    borderRadius: '5px',
                    marginBottom: '8px',
                    cursor: 'pointer',
                    transition: 'border-color 0.2s, background-color 0.2s'
                  }}
                >
                  <p style={{fontWeight: '500', color: '#1f2937'}}>{patch.filename}</p>
                  <p style={{fontSize: '0.75rem', color: '#6b7280'}}>{patch.description}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div style={{display: 'flex', justifyContent: 'flex-end', paddingTop: '16px', borderTop: '1px solid #e5e7eb'}}>
          <button
            onClick={handleLoad}
            disabled={!selectedPatch}
            style={{
              padding: '10px 24px',
              backgroundColor: selectedPatch ? '#3b82f6' : '#d1d5db',
              color: '#fff',
              border: 'none',
              borderRadius: '5px',
              cursor: selectedPatch ? 'pointer' : 'not-allowed',
              fontWeight: '600',
              transition: 'background-color 0.2s',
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
