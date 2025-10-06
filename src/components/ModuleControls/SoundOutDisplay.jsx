import React from 'react';

const SoundOutDisplay = () => {
  return (
    <div style={{textAlign: 'center', padding: '32px 0'}}>
        <p style={{fontSize: '0.875rem', color: '#4b5563'}}>This module sends audio to your speakers.</p>
        <p style={{fontSize: '0.75rem', color: '#6b7280', marginTop: '8px'}}>Connect other modules' audio outputs here.</p>
    </div>
  );
};

export default SoundOutDisplay;