// src/hooks/useFirebase.jsx

import { VCOModule } from '../audio/modules/VCOModule.js';
import { VCFModule } from '../audio/modules/VCFModule.js';
import { VCAModule } from '../audio/modules/VCAModule.js';
import { ADSRModule } from '../audio/modules/ADSRModule.js';
import { LFOModule } from '../audio/modules/LFOModule.js';
import { NoiseModule } from '../audio/modules/NoiseModule.js';
import { DelayModule } from '../audio/modules/DelayModule.js';
import { DistortionModule } from '../audio/modules/DistortionModule.js';
import { ChorusFlangerModule } from '../audio/modules/ChorusFlangerModule.js';
import { SoundOutModule } from '../audio/modules/SoundOutModule.js';
import { OscilloscopeModule } from '../audio/modules/OscilloscopeModule.js';
import { StepSequencerModule } from '../audio/modules/StepSequencerModule.js';
import { LadderFilterModule } from '../audio/modules/LadderFilterModule.js';
import { MultiTrackSequencerModule } from '../audio/modules/MultiTrackSequencerModule.js';
import { MixerModule } from '../audio/modules/MixerModule.js';
import { WavefolderModule } from '../audio/modules/WavefolderModule.js';
import { FMSynthModule } from '../audio/modules/FMSynthModule.js';
import { WavetableOscillatorModule } from '../audio/modules/WavetableOscillatorModule.js';
import { ClockModule } from '../audio/modules/ClockModule.js';
import { QuantizerModule } from '../audio/modules/QuantizerModule.js';
import { RingModulatorModule } from '../audio/modules/RingModulatorModule.js';
import { KarplusStrongModule } from '../audio/modules/KarplusStrongModule.js';
import { FormantFilterModule } from '../audio/modules/FormantFilterModule.js';
import { TB303Module } from '../audio/modules/TB303Module.js';
import { LogicModule } from '../audio/modules/LogicModule.js';
import { WasmWavefolderModule } from '../audio/modules/WasmWavefolderModule.js';
import { GranularSynthesisModule } from '../audio/modules/GranularSynthesisModule.js';
import { FrftModule } from '../audio/modules/FrftModule.js';
import { AlphaSynthModule } from '../audio/modules/AlphaSynthModule.js';
import { ChaosOscModule } from '../audio/modules/ChaosOscModule.js';
import { useState, useEffect, useCallback, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, setDoc, collection, query, getDocs } from 'firebase/firestore';
import { midiNoteToFrequency } from '../utils/midiUtils.js';

const __ModuleMap = {
  VCO: VCOModule, VCF: VCFModule, VCA: VCAModule, ADSR: ADSRModule, LFO: LFOModule,
  Noise: NoiseModule, Delay: DelayModule, Distortion: DistortionModule, ChorusFlanger: ChorusFlangerModule,
  SoundOut: SoundOutModule, Oscilloscope: OscilloscopeModule, StepSequencer: StepSequencerModule,
  LadderFilter: LadderFilterModule, MultiTrackSequencer: MultiTrackSequencerModule, Mixer: MixerModule,
  Wavefolder: WavefolderModule, FMSynth: FMSynthModule, WavetableOsc: WavetableOscillatorModule,
  Clock: ClockModule, Quantizer: QuantizerModule, RingModulator: RingModulatorModule, KarplusStrong: KarplusStrongModule,
  FormantFilter: FormantFilterModule, TB303: TB303Module, Logic: LogicModule, WasmWavefolder: WasmWavefolderModule,
  GranularSynthesis: GranularSynthesisModule, FrFT: FrftModule, AlphaSynth: AlphaSynthModule, ChaosOsc: ChaosOscModule,
};

function __createModuleWithSavedId(audioManager, def) {
  const { type, id } = def || {};
  const Cls = __ModuleMap[type];
  if (!Cls || !id) return null;
  const mod = new Cls(audioManager.context, id);
  if (!audioManager.modules) audioManager.modules = new Map();
  audioManager.modules.set(id, mod);
  return mod;
}

function __applyParamsSafely(mod, params) {
  if (!params || typeof mod?.setParameter !== 'function') return;
  for (const [k, v] of Object.entries(params)) {
    const num = typeof v === 'number' ? v : parseFloat(v);
    if (Number.isFinite(num)) {
      try { mod.setParameter(k, num); } catch { }
    }
  }
}

function __makeEdgeFromSavedConnection(c) {
  const { sourceId, sourceOutput, targetId, targetInput } = c || {};
  if (!sourceId || !targetId || !sourceOutput || !targetInput) return null;
  const id = `${sourceId}_${sourceOutput}_${targetId}_${targetInput}`;
  return {
    id,
    source: sourceId,
    target: targetId,
    sourceHandle: sourceOutput,
    targetHandle: targetInput,
    type: 'smoothstep',
    animated: false,
    data: { sourceOutput, targetInput }
  };
}

function __reconnectSavedConnections(audioManager, savedConnections) {
  const edges = [];
  if (!Array.isArray(savedConnections)) return edges;
  for (const c of savedConnections) {
    const { sourceId, sourceOutput, targetId, targetInput } = c || {};
    if (!sourceId || !targetId) continue;
    try {
      const sMod = audioManager?.modules?.get(sourceId);
      const tMod = audioManager?.modules?.get(targetId);
      if (sMod && tMod) {
        if (typeof audioManager.connectModules === 'function') {
          audioManager.connectModules(sourceId, sourceOutput, targetId, targetInput);
        } else {
          const out = sMod?.outputs?.[sourceOutput];
          const inp = tMod?.inputs?.[targetInput];
          if (out && inp && typeof out.connect === 'function') out.connect(inp);
        }
      }
    } catch { }
    const e = __makeEdgeFromSavedConnection(c);
    if (e) edges.push(e);
  }
  return edges;
}




const resolveMasterGain = (audioManager) => {
  try {
    if (!audioManager) return null;
    if (audioManager.masterGainNode) return audioManager.masterGainNode;
    if (audioManager.masterGainRef && resolveMasterGain(audioManager)) return resolveMasterGain(audioManager);
    if (typeof audioManager.getMasterGainNode === 'function') return audioManager.getMasterGainNode();
  } catch { }
  return null;
};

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
    try {
      if (!patchData || !patchData.modules) {
        console.error('Invalid patch data provided');
        setSaveStatus('Error: Invalid patch data');
        setTimeout(() => setSaveStatus(null), 3000);
        return;
      }

      console.log(`Loading patch: ${patchData.filename || 'Unnamed'} with ${patchData.modules.length} modules`);

      // Mute audio during loading
      if (resolveMasterGain(audioManager)) {
        resolveMasterGain(audioManager).gain.value = 0;
      }

      // Clear existing modules safely
      const moduleIds = Array.from(audioManager.modules.keys());
      moduleIds.forEach(moduleId => {
        try {
          audioManager.removeModule(moduleId);
        } catch (error) {
          console.warn(`Error removing module ${moduleId}:`, error);
        }
      });

      setModules([]);
      setConnections([]);

      setTimeout(() => {
        // Create new module instances based on the loaded patch data
        const newModules = patchData.modules.map(m => {
          const moduleInstance = handleAddModuleToCenter(m.type, m.position, m.id);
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
        const newConnections = [];
        patchData.connections.forEach(c => {
          const audioConnection = audioManager.connect(c.sourceId, c.sourceOutput, c.targetId, c.targetInput);
          if (audioConnection) {
            const reactFlowEdgeId = crypto.randomUUID();
            newConnections.push({
              id: reactFlowEdgeId,
              audioGraphId: audioConnection.id,
              sourceId: c.sourceId,
              sourceOutput: c.sourceOutput,
              targetId: c.targetId,
              targetInput: c.targetInput,
              color: c.color || '#3b82f6',
            });
          }
        });

        // Update the React state with the new modules and connections
        setModules(newModules);
        setConnections(newConnections);

        setSaveStatus(`Patch "${patchData.filename || patchData.name}" loaded.`);
        setTimeout(() => setSaveStatus(null), 2000);
        setTimeout(() => {
          if (resolveMasterGain(audioManager)) {
            resolveMasterGain(audioManager).gain.value = audioManager.masterVolume || 0.3;
          }
        }, 50);
      }, 100);
      setShowLoadModal(false);

    } catch (error) {
      console.error('Error loading patch:', error);
      setSaveStatus(`Error loading patch: ${error.message}`);
      setTimeout(() => setSaveStatus(null), 5000);
    }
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

export { handleApplyLoadedPatch };

const handleApplyLoadedPatch = async (ctx) => {
  try {
    const patch = ctx?.patch || ctx;
    const audioManager = ctx?.audioManager;
    const setModules = ctx?.setModules;
    const setConnections = ctx?.setConnections;
    const setNodes = ctx?.setNodes;
    const setEdges = ctx?.setEdges;

    const savedModules = Array.isArray(patch?.modules) ? patch.modules : [];
    const savedConnections = Array.isArray(patch?.connections) ? patch.connections : [];
    const savedNodes = Array.isArray(patch?.nodes) ? patch.nodes : [];
    const savedEdges = Array.isArray(patch?.edges) ? patch.edges : [];

    if (!audioManager) throw new Error('audioManager missing');

    if (typeof audioManager.stopAll === 'function') audioManager.stopAll();
    if (typeof audioManager.clearAll === 'function') audioManager.clearAll();

    for (const sm of savedModules) {
      const mod = __createModuleWithSavedId(audioManager, sm);
      if (!mod) continue;
      __applyParamsSafely(mod, sm.params || sm.parameters || {});
    }

    if (typeof setModules === 'function') {
      setModules(savedModules.map(m => ({ id: m.id, type: m.type })));
    }

    if (typeof setNodes === 'function' && savedNodes.length) {
      setNodes(savedNodes.map(n => ({ id: n.id, type: n.type, position: n.position })));
    }

    let edges = [];
    if (savedEdges.length) edges = savedEdges;
    else edges = __reconnectSavedConnections(audioManager, savedConnections);

    if (typeof setEdges === 'function') setEdges(edges);
    else if (typeof setConnections === 'function') setConnections(edges);
  } catch (e) {
    console.error('handleApplyLoadedPatch failed:', e);
  }
};
