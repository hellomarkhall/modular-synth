// src/components/Modals/SavePatchModal.jsx
// This file does not need to be changed as it does not rely on the notification system
import React, { useState, useEffect } from 'react';

const SavePatchModal = ({ isOpen, onClose, onSave, savePatchName, setSavePatchName, isSaving }) => {
  // Local state for input field to allow immediate user typing feedback
  const [localPatchName, setLocalPatchName] = useState(savePatchName);
  const [errorMessage, setErrorMessage] = useState('');

  // Sync local state with prop when modal opens or savePatchName changes externally
  useEffect(() => {
    if (isOpen) {
      setLocalPatchName(savePatchName);
      setErrorMessage(''); // Clear error message when modal opens
    }
  }, [isOpen, savePatchName]);

  const handleSaveClick = async () => {
    if (!localPatchName.trim()) {
      setErrorMessage('Patch name cannot be empty.');
      return;
    }
    setErrorMessage(''); // Clear previous errors

    // Call the onSave function passed from App.jsx
    const success = await onSave(localPatchName.trim());
    if (success) {
      onClose(); // Close modal on successful save
    } else {
      // If onSave returns false (e.g., filename already exists), show error
      setErrorMessage('Failed to save patch. Name might already exist or there was a Firebase error. Check console.');
    }
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000,
      fontFamily: 'Inter, sans-serif'
    }}>
      <div style={{
        backgroundColor: '#fff',
        padding: '30px',
        borderRadius: '7px',
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)',
        width: '90%',
        maxWidth: '400px',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        border: '1px solid #e5e7eb'
      }}>
        <h2 style={{
          fontSize: '1rem',
          fontWeight: '600',
          color: '#1f2937',
          marginBottom: '10px',
          textAlign: 'center'
        }}>Save Current Patch</h2>

        <input
          type="text"
          value={localPatchName}
          onChange={(e) => setLocalPatchName(e.target.value)}
          placeholder="Enter patch name"
          style={{
            width: '100%',
            padding: '12px',
            borderRadius: '3px',
            border: '1px solid #d1d5db',
            fontSize: '0.85rem',
            boxSizing: 'border-box',
            outline: 'none',
            transition: 'border-color 0.2s, box-shadow 0.2s'
          }}
          onFocus={(e) => e.target.style.borderColor = '#667eea'}
          onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
        />

        {errorMessage && (
          <p style={{ color: '#ef4444', fontSize: '0.875rem', textAlign: 'center', margin: '-10px 0 0 0' }}>
            {errorMessage}
          </p>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px' }}>
          <button
            onClick={onClose}
            style={{
              flex: 1,
              padding: '12px 20px',
              borderRadius: '5px',
              border: '1px solid #d1d5db',
              backgroundColor: '#f3f4f6',
              color: '#374151',
              fontSize: '0.8rem',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'background-color 0.2s, border-color 0.2s',
              boxShadow: '0 1px 2px 0 rgba(0,0,0,0.05)'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#e5e7eb'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#f3f4f6'}
          >
            Cancel
          </button>
          <button
            onClick={handleSaveClick}
            disabled={isSaving}
            style={{
              flex: 1,
              padding: '12px 20px',
              borderRadius: '5px',
              border: 'none',
              backgroundColor: isSaving ? '#93c5fd' : '#3b82f6',
              color: 'white',
              fontSize: '0.8rem',
              fontWeight: '600',
              cursor: isSaving ? 'not-allowed' : 'pointer',
              transition: 'background-color 0.2s',
              boxShadow: '0 1px 2px 0 rgba(0,0,0,0.05)'
            }}
            onMouseEnter={(e) => !isSaving && (e.target.style.backgroundColor = '#2563eb')}
            onMouseLeave={(e) => !isSaving && (e.target.style.backgroundColor = '#3b82f6')}
          >
            {isSaving ? 'Saving...' : 'Save Patch'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SavePatchModal;
