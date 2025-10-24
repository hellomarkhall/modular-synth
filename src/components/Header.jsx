// =========================================================
// === FILE: src/components/Header.jsx (Updated) ===
// =========================================================
import React from 'react';
import { Play, Volume2, VolumeX, Pause, Save, FolderOpen } from 'lucide-react';
import SignalTypeLegend from './SignalTypeLegend.jsx';

const Header = ({
  startAudio,
  isPlayingGlobally,
  setIsPlayingGlobally,
  masterVolume,
  handleMasterVolumeChange,
  // MODIFIED: These props will now trigger modal opening, not direct save/load
  onOpenSaveModal,
  onOpenLoadModal,
  isSaving, // Still needed for button disabled state
  isLoadingPatches, // Still needed for button disabled state
  audioContextState,
  // MIDI PROPS
  midiAccess,
  midiInputs,
  selectedMidiInput,
  midiStatus,
  requestMidiAccess,
  handleMidiInputChange,
}) => {
  return (
    <div style={{backgroundColor: '#fff', borderBottom: '1px solid #e5e7eb', padding: '12px', boxShadow: '0 1px 2px 0 rgba(0,0,0,0.05)', flexShrink: '0'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', maxWidth: '1280px', margin: '0 auto', flexWrap: 'wrap', gap: '16px'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0}}>
          <h1 style={{fontSize: '1.1rem', fontWeight: '700', color: '#1f2937', fontFamily: 'Poppins, sans-serif', flexShrink: 0}}>Modular Synthesizer</h1>
          <span style={{fontSize: '0.75rem', color: '#6b7280', fontWeight: '500'}}>Built by Mark Hall</span>
          <span style={{fontSize: '0.75rem', color: '#6b7280', fontWeight: '500'}}>v5.14.0</span>
        </div>

        <div style={{display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', flexGrow: 1, justifyContent: 'flex-end'}}>
          {/* Global Play/Stop Button */}
          <button
            onClick={() => {
              // If audio context is suspended, try to start it first
              if (audioContextState === 'suspended') {
                startAudio(); // This attempts to resume the context
              } else {
                // Otherwise, toggle global play/pause state
                setIsPlayingGlobally(prev => !prev);
              }
            }}
            // Disable if audio context is suspended AND we're trying to play (it needs user interaction)
            disabled={audioContextState === 'suspended' && !isPlayingGlobally}
            style={{display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '5px', fontSize: '0.8rem', fontWeight: '500', transition: 'all 0.3s', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', backgroundColor: isPlayingGlobally ? '#ef4444' : '#22c55e', color: '#fff', flexShrink: 0}}
          >
            {isPlayingGlobally ? <Pause size={14} /> : <Play size={14} />}
            <span style={{marginLeft: '4px'}}>{isPlayingGlobally ? 'Stop' : 'Play'}</span>
          </button>

          {/* Master Volume Control */}
          <div style={{display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#ffffff', padding: '6px', borderRadius: '5px', border: '1px solid #e5e7eb', boxShadow: 'inset 0 2px 4px 0 rgba(0,0,0,0.06)', flexShrink: 0}}>
            <VolumeX size={14} style={{color: '#6b7280'}} />
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={masterVolume}
              onChange={(e) => handleMasterVolumeChange(parseFloat(e.target.value))}
              style={{width: '80px', height: '6px', backgroundColor: '#d1d5db', borderRadius: '5px', appearance: 'none', cursor: 'pointer'}}
            />
            <Volume2 size={14} style={{color: '#6b7280'}} />
            <span style={{fontSize: '0.7rem', color: '#4b5563', fontWeight: '500', marginLeft: '2px'}}>{Math.round(masterVolume * 100)}%</span>
          </div>

          {/* Save/Load Buttons - MODIFIED TO OPEN MODALS */}
          <button
            onClick={onOpenSaveModal} // Call the new prop to open save modal
            style={{display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '5px', fontSize: '0.8rem', fontWeight: '500', transition: 'all 0.3s', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', backgroundColor: '#3b82f6', color: '#fff', flexShrink: 0}}
            disabled={isSaving}
          >
            <Save size={14} />
            {isSaving ? 'Saving...' : 'Save'}
          </button>
          <button
            onClick={onOpenLoadModal} // Call the new prop to open load modal
            style={{display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '5px', fontSize: '0.8rem', fontWeight: '500', transition: 'all 0.3s', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', backgroundColor: '#a855f7', color: '#fff', flexShrink: 0}}
            disabled={isLoadingPatches}
          >
            <FolderOpen size={14} />
            {isLoadingPatches ? 'Loading...' : 'Load'}
          </button>

          {/* Signal Types Legend */}
          <SignalTypeLegend />

          {/* NEW: MIDI Control Panel - Integrated directly into button row, frame removed */}
          <div style={{display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0, padding: '0px 0px', margin: '0 0'}}> {/* Removed border, borderRadius, boxShadow, adjusted padding/margin */}
            <h3 style={{fontSize: '0.75rem', fontWeight: '700', color: '#1f2937', fontFamily: 'Poppins, sans-serif', flexShrink: 0}}>MIDI:</h3>
            <button
              onClick={requestMidiAccess}
              disabled={midiAccess !== null}
              style={{padding: '4px 8px', borderRadius: '5px', fontSize: '0.75rem', cursor: 'pointer', backgroundColor: midiAccess ? '#d1fae5' : '#e0f2f7', color: midiAccess ? '#065f46' : '#075985', border: midiAccess ? '1px solid #a7f3d0' : '1px solid #a5f3fc', flexShrink: 0}}
            >
              {midiAccess ? 'Enabled' : 'Enable'}
            </button>
            {midiInputs.length > 0 && (
              <select
                value={selectedMidiInput}
                onChange={handleMidiInputChange}
                style={{padding: '4px', borderRadius: '5px', border: '1px solid #d1d5db', fontSize: '0.75rem', backgroundColor: '#fff', flexShrink: 0}}
              >
                <option value="">Select Device</option>
                {midiInputs.map(input => (
                  <option key={input.id} value={input.id}>
                    {input.name}
                  </option>
                ))}
              </select>
            )}
            <span style={{fontSize: '0.75rem', color: '#4b5563', flexShrink: 0}}>{midiStatus}</span>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Header;
