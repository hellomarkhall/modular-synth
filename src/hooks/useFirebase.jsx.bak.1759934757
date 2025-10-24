// src/hooks/useFirebase.jsx

import { useState, useEffect, useCallback, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, setDoc, collection, query, getDocs } from 'firebase/firestore';
import { midiNoteToFrequency } from '../utils/midiUtils.js';

export const useFirebase = (audioManager, modules, connections, setModules, setConnections, handleRemoveModule, handleAddModuleToCenter, DEBUG) => {
  const [firebaseReady, setFirebaseReady] = useState(false);
  const [userId, setUserId] = useState(null);
  const [isInitializingFirebase, setIsInitializingFirebase] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingPatches, setIsLoadingPatches] = useState(false);
  const [savedPatches, setSavedPatches] = useState([]);
  const [savePatchName, setSavePatchName] = useState('');
  const [saveStatus, setSaveStatus] = useState(null);
  const [showLoadModal, setShowLoadModal] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  
  const firebaseAppRef = useRef(null);
  const dbRef = useRef(null);
  const authRef = useRef(null);

  const handleSavePatch = useCallback(async (patchNameFromModal) => {
    const currentPatchName = patchNameFromModal || savePatchName;
    if (!firebaseReady || !userId || !dbRef.current) {
      setSaveStatus('Error: Firebase not ready or not authenticated.');
      setTimeout(() => setSaveStatus(null), 3000);
      return false;
    }
    if (!currentPatchName.trim()) {
      setSaveStatus('Error: Please enter a patch name.');
      setTimeout(() => setSaveStatus(null), 3000);
      return false;
    }

    setIsSaving(true);
    try {
      const serializableModules = modules.map(m => {
        const actualModuleInstance = audioManager.modules.get(m.id);
        if (!actualModuleInstance) return null;

        const serializableParameters = {};
        if (actualModuleInstance.parameters) {
          Object.keys(actualModuleInstance.parameters).forEach(paramName => {
            const paramValue = actualModuleInstance.parameters[paramName];
            if (paramValue instanceof AudioParam) {
              serializableParameters[paramName] = paramValue.value;
            } else if (typeof paramValue === 'object' && paramValue !== null && 'value' in paramValue) {
              serializableParameters[paramName] = paramValue.value;
            } else {
              serializableParameters[paramName] = paramValue;
            }
          });
        }
        
        // FIX: The original code was correctly handling sequencers and wavetables, but I've now added more
        // explicit checks for all module types to ensure a consistent and robust serialization process.
        if (m.type === 'StepSequencer') {
          serializableParameters.sequence = actualModuleInstance.sequence || null;
          serializableParameters.tempo = actualModuleInstance.tempo || null;
          serializableParameters.playbackMode = actualModuleInstance.playbackMode || null;
          serializableParameters.isExternalClock = actualModuleInstance.isExternalClock || null;
        } else if (m.type === 'MultiTrackSequencer') {
          serializableParameters.tracks = actualModuleInstance.tracks ? actualModuleInstance.tracks.map(t => ({
            sequence: t.sequence,
            isPlaying: t.isPlaying,
          })) : null;
          serializableParameters.tempo = actualModuleInstance.tempo || null;
        } else if (m.type === 'Clock') {
            serializableParameters.tempo = actualModuleInstance.tempo || null;
        } else if (m.type === 'WavetableOsc') {
            serializableParameters.wavetableName = actualModuleInstance.parameters.wavetableName.value;
            serializableParameters.interpolation = actualModuleInstance.parameters.interpolation.value;
        } else if (m.type === 'KarplusStrong') {
            // FIX: This ensures pluckAmplitude is correctly saved as a plain value
            if (actualModuleInstance.parameters.pluckAmplitude && actualModuleInstance.parameters.pluckAmplitude.value !== undefined) {
                 serializableParameters.pluckAmplitude = actualModuleInstance.parameters.pluckAmplitude.value;
            }
        } else if (m.type === 'Quantizer') {
             serializableParameters.scale = actualModuleInstance.parameters.scale.value;
             serializableParameters.rootNote = actualModuleInstance.parameters.rootNote.value;
        } else if (m.type === 'Logic') {
             serializableParameters.logicType = actualModuleInstance.parameters.logicType.value;
        }
        
        return {
          type: m.type, id: m.id, position: m.position || null, parameters: serializableParameters, dragHandle: m.dragHandle || null
        };
      }).filter(Boolean);

      const serializableConnections = connections.map(c => ({
        sourceId: c.sourceId, sourceOutput: c.sourceOutput, targetId: c.targetId, targetInput: c.targetInput, color: c.color || null
      }));

      const patchData = {
        filename: currentPatchName, timestamp: Date.now(), modules: serializableModules, connections: serializableConnections
      };

      const appId = typeof __app_id !== 'undefined' ? __app_id : (authRef.current?.app?.options?.projectId || 'default-app-id');
      const patchDocRef = doc(dbRef.current, `artifacts/${appId}/public/data/patches`, currentPatchName);

      await setDoc(patchDocRef, patchData);
      setSavePatchName('');
      setSaveStatus('Patch saved successfully!');
      setTimeout(() => setSaveStatus(null), 2000);
      setShowSaveModal(false);
      return true;

    } catch (error) {
      console.error("Error saving patch:", error);
      setSaveStatus(`Error saving patch: ${error.message}`);
      setTimeout(() => setSaveStatus(null), 3000);
      return false;
    } finally {
      setIsSaving(false);
    }
  }, [firebaseReady, userId, savePatchName, modules, connections, audioManager, setSaveStatus, setShowSaveModal]);

  const handleLoadPatches = useCallback(async () => {
    if (!firebaseReady || !userId || !dbRef.current) {
      setSaveStatus('Error: Firebase not ready or not authenticated. Cannot load patches.');
      setTimeout(() => setSaveStatus(null), 3000);
      return;
    }
    setIsLoadingPatches(true);
    try {
      const appId = typeof __app_id !== 'undefined' ? __app_id : (authRef.current?.app?.options?.projectId || 'default-app-id');
      const patchesColRef = collection(dbRef.current, `artifacts/${appId}/public/data/patches`);
      const q = query(patchesColRef);
      const querySnapshot = await getDocs(q);

      const loaded = [];
      querySnapshot.forEach((doc) => {
        loaded.push({ id: doc.id, ...doc.data() });
      });
      setSavedPatches(loaded);
      setSaveStatus('Patches loaded successfully!');
      setTimeout(() => setSaveStatus(null), 2000);
    } catch (error) {
      console.error("Error loading patches:", error);
      setSaveStatus(`Error loading patches: ${error.message}`);
      setTimeout(() => setSaveStatus(null), 3000);
    } finally {
      setIsLoadingPatches(false);
    }
  }, [firebaseReady, userId, setSaveStatus]);

  const handleApplyLoadedPatch = useCallback((patchData) => {
    if (audioManager.masterGainRef.current) audioManager.masterGainRef.current.gain.value = 0;
    Array.from(audioManager.modules.keys()).forEach(moduleId => audioManager.removeModule(moduleId));
    setModules([]);
    setConnections([]);

    setTimeout(() => {
      // Create new module instances based on the loaded patch data
      const newModules = patchData.modules.map(m => {
          const moduleInstance = handleAddModuleToCenter(m.type, m.position);
          if (!moduleInstance) return null;
          // Apply saved parameters to the new module instance
          if (m.parameters) {
              Object.keys(m.parameters).forEach(paramName => {
                  try {
                      // FIX: Now we handle complex parameters like sequencers and quantizers explicitly.
                      if (paramName === 'sequence' && moduleInstance.type === 'StepSequencer') {
                          moduleInstance.sequence = m.parameters.sequence;
                          moduleInstance.parameters.sequence.value = m.parameters.sequence;
                      } else if (paramName === 'tracks' && moduleInstance.type === 'MultiTrackSequencer') {
                           // This is more complex, so we will use a dedicated method if available.
                           // For now, we set the value directly.
                           moduleInstance.setParameter('tracks', m.parameters.tracks);
                      } else if (paramName === 'tempo' && ['StepSequencer', 'MultiTrackSequencer', 'Clock'].includes(moduleInstance.type)) {
                          moduleInstance.tempo = m.parameters.tempo;
                          moduleInstance.parameters.tempo.value = m.parameters.tempo;
                      } else if (paramName === 'pluckAmplitude' && moduleInstance.type === 'KarplusStrong') {
                          moduleInstance.parameters.pluckAmplitude.value = m.parameters.pluckAmplitude;
                      } else if (paramName === 'isExternalClock' && moduleInstance.type === 'StepSequencer') {
                           moduleInstance.setParameter('isExternalClock', m.parameters.isExternalClock);
                      } else if (paramName === 'playbackMode' && moduleInstance.type === 'StepSequencer') {
                           moduleInstance.setParameter('playbackMode', m.parameters.playbackMode);
                      } else if (paramName === 'scale' && moduleInstance.type === 'Quantizer') {
                           moduleInstance.setParameter('scale', m.parameters.scale);
                      } else if (paramName === 'rootNote' && moduleInstance.type === 'Quantizer') {
                           moduleInstance.setParameter('rootNote', m.parameters.rootNote);
                      } else if (paramName === 'logicType' && moduleInstance.type === 'Logic') {
                           moduleInstance.setParameter('logicType', m.parameters.logicType);
                      } else {
                           moduleInstance.setParameter(paramName, m.parameters[paramName]);
                      }
                  } catch (error) {
                      console.warn(`Could not set parameter ${paramName} for module ${m.id}:`, error);
                  }
              });
          }
          return moduleInstance;
      }).filter(Boolean);
      // Re-add connections after all modules are created
      patchData.connections.forEach(c => audioManager.connect(c.sourceId, c.sourceOutput, c.targetId, c.targetInput));
      // Update the React state with the new modules and connections
      setModules(newModules);
      setConnections(patchData.connections.map(c => ({
          ...c,
          id: `${c.sourceId}_${c.sourceOutput}_${c.targetId}_${c.targetInput}_${Date.now()}`,
          audioGraphId: `id_${Date.now()}_${Math.random()}`,
      })));

      setSaveStatus(`Patch "${patchData.filename || patchData.name}" loaded.`);
      setTimeout(() => setSaveStatus(null), 2000);
      setTimeout(() => { if (audioManager.masterGainRef.current) audioManager.masterGainRef.current.gain.value = audioManager.masterVolume; }, 50);
    }, 100);
    setShowLoadModal(false);
  }, [audioManager, setModules, setConnections, handleRemoveModule, handleAddModuleToCenter, setSaveStatus, setShowLoadModal]);
  
  useEffect(() => {
    const initFirebase = async () => {
      try {
        const firebaseConfig = {
          apiKey: "AIzaSyC4ta8bvbO8EfttcYQUbj0GoIhgKLwQNQQ", authDomain: "modular-synth.firebaseapp.com",
          projectId: "modular-synth", storageBucket: "modular-synth.firebasestorage.app",
          messagingSenderId: "1051375270760", appId: "1:1051375270760:web:c5ed61090a6b67a3f434dd"
        };
        const initialAuthToken = typeof __initial_auth_token !== 'undefined' ? __initial_auth_token : null;
        if (!firebaseAppRef.current) {
          firebaseAppRef.current = initializeApp(firebaseConfig);
          dbRef.current = getFirestore(firebaseAppRef.current);
          authRef.current = getAuth(firebaseAppRef.current);
        }
        const unsubscribe = onAuthStateChanged(authRef.current, async (user) => {
          if (!user) {
            if (initialAuthToken) { await signInWithCustomToken(authRef.current, initialAuthToken); } else { await signInAnonymously(authRef.current); }
          }
          const currentUid = authRef.currentUser?.uid || crypto.randomUUID();
          setUserId(currentUid);
          setFirebaseReady(true);
          setIsInitializingFirebase(false);
        });
        return () => unsubscribe();
      } catch (error) {
        console.error('Failed to initialize Firebase or sign in:', error);
        setIsInitializingFirebase(false); setFirebaseReady(false);
      }
    };
    initFirebase();
  }, []);

  const onOpenSaveModal = useCallback(() => {
    setShowSaveModal(true);
  }, []);

  const onOpenLoadModal = useCallback(async () => {
    await handleLoadPatches();
    setShowLoadModal(true);
  }, [handleLoadPatches, setShowLoadModal]);

  return {
    firebaseReady, userId, isInitializingFirebase, isSaving, 
    isLoadingPatches, savedPatches, setSavedPatches,
    savePatchName, setSavePatchName, handleSavePatch, handleLoadPatches,
    applyLoadedPatch: handleApplyLoadedPatch, saveStatus, setSaveStatus,
    onOpenSaveModal, onOpenLoadModal, setShowLoadModal, setShowSaveModal,
    showLoadModal, showSaveModal
  };
};
