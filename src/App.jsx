// =========================================================
// === FILE: src/App.jsx ===
// =========================================================

import React from 'react';
import MainApp from './MainApp.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import './index.css';
import '@xyflow/react/dist/style.css';

// Import your custom hooks
import { useAudioManager } from './hooks/useAudioManager.jsx';
import { useFirebase } from './hooks/useFirebase.jsx';
import { useMidi } from './hooks/useMidi.jsx';

const App = () => {
    // This debug flag is used to conditionally log messages across the app.
    // It should be set to 'false' for production builds.
    const DEBUG = true;
    
    // The useAudioManager hook is the core of the audio engine. It manages the Web Audio API context,
    // modules, and connections.
    const {
        audioManager, modules, setModules, connections, setConnections, masterGainRef, masterVolume,
        setMasterVolume, isPlayingGlobally, setIsPlayingGlobally, audioContextState, handleParameterChange,
        handleAddModuleToCenter, handleRemoveModule, isAudioWorkletsReady, handleSequencerNoteTrigger,
    } = useAudioManager(DEBUG);

    // The useFirebase hook handles all data persistence and authentication.
    const {
        firebaseReady, userId, isInitializingFirebase, isSaving, isLoadingPatches,
        savedPatches, setSavedPatches, savePatchName, setSavePatchName, handleSavePatch,
        handleLoadPatches, applyLoadedPatch, saveStatus, setSaveStatus,
        showLoadModal, setShowLoadModal, showSaveModal, setShowSaveModal,
    } = useFirebase(
        audioManager, modules, connections, setModules, setConnections, handleRemoveModule,
        handleAddModuleToCenter, DEBUG
    );

    // The useMidi hook manages MIDI device connectivity and input events.
    const {
        midiAccess, midiInputs, selectedMidiInput, setSelectedMidiInput,
        midiStatus, setMidiStatus, requestMidiAccess, handleMidiInputChange,
    } = useMidi(audioManager, modules, connections, DEBUG);
    
    return (
        <ErrorBoundary>
            <MainApp
            // Pass all the state and handler functions as props to MainApp
            audioManager={audioManager}
            modules={modules}
            setModules={setModules}
            connections={connections}
            setConnections={setConnections}
            masterGainRef={masterGainRef}
            masterVolume={masterVolume}
            setMasterVolume={setMasterVolume}
            isPlayingGlobally={isPlayingGlobally}
            setIsPlayingGlobally={setIsPlayingGlobally}
            audioContextState={audioContextState}
            handleParameterChange={handleParameterChange}
            handleAddModuleToCenter={handleAddModuleToCenter}
            handleRemoveModule={handleRemoveModule}
            isAudioWorkletsReady={isAudioWorkletsReady}
            handleSequencerNoteTrigger={handleSequencerNoteTrigger}

            firebaseReady={firebaseReady}
            userId={userId}
            isInitializingFirebase={isInitializingFirebase}
            isSaving={isSaving}
            isLoadingPatches={isLoadingPatches}
            savedPatches={savedPatches}
            setSavedPatches={setSavedPatches}
            savePatchName={savePatchName}
            setSavePatchName={setSavePatchName}
            handleSavePatch={handleSavePatch}
            handleLoadPatches={handleLoadPatches}
            applyLoadedPatch={applyLoadedPatch}
            saveStatus={saveStatus}
            setSaveStatus={setSaveStatus}
            showLoadModal={showLoadModal}
            setShowLoadModal={setShowLoadModal}
            showSaveModal={showSaveModal}
            setShowSaveModal={setShowSaveModal}

            midiAccess={midiAccess}
            midiInputs={midiInputs}
            selectedMidiInput={selectedMidiInput}
            setSelectedMidiInput={setSelectedMidiInput}
            midiStatus={midiStatus}
            setMidiStatus={setMidiStatus}
            requestMidiAccess={requestMidiAccess}
            handleMidiInputChange={handleMidiInputChange}
        />
        </ErrorBoundary>
    );
};

export default App;
