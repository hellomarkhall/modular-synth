// =========================================================
// === FILE: src/MainApp.jsx ===
// =========================================================
import React, { useState, useRef, useEffect, useCallback, memo, useLayoutEffect } from 'react';
import { ChaosOscModule } from './audio/modules/ChaosOscModule.js';
import { ReactFlow, addEdge, applyNodeChanges, applyEdgeChanges, Controls, Background, MiniMap } from '@xyflow/react';
import { areSignalTypesCompatible, getSignalType } from './utils/signalTypes.js';

// Import components
import CustomModuleNode from './components/CustomModuleNode.jsx';
import Header from './components/Header.jsx';
import SavePatchModal from './components/Modals/SavePatchModal.jsx';
import LoadPatchModal from './components/Modals/LoadPatchModal.jsx';
import ModuleBrowser from './components/ModuleBrowser.jsx';



// Import Lucide React icons for module categories
import { Radio, SlidersHorizontal, Waves, Sigma, Cog, LayoutGrid, Keyboard, Clock, Sparkles, X } from 'lucide-react';

const MainApp = (props) => {
  const DEBUG = true;

  const {
    audioManager, modules, setModules, connections, setConnections, masterGainRef, masterVolume,
    setMasterVolume, isPlayingGlobally, setIsPlayingGlobally, audioContextState, handleParameterChange,
    handleAddModuleToCenter, handleRemoveModule, isAudioWorkletsReady, handleSequencerNoteTrigger,
    firebaseReady, userId, isInitializingFirebase, isSaving, isLoadingPatches, savedPatches,
    setSavedPatches, savePatchName, setSavePatchName, handleSavePatch, handleLoadPatches,
    applyLoadedPatch, saveStatus, setSaveStatus, showLoadModal, setShowLoadModal, showSaveModal,
    setShowSaveModal, midiAccess, midiInputs, selectedMidiInput, setSelectedMidiInput,
    midiStatus, setMidiStatus, requestMidiAccess, handleMidiInputChange,
  } = props;
  
  const reactFlowWrapperRef = useRef(null);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);

  const nodeTypes = {
    customModule: CustomModuleNode,
  };

  const startAudio = useCallback(async () => {
    try {
      if (audioManager.context && audioManager.context.state === 'suspended') {
        await audioManager.context.resume();
        if (DEBUG) console.log('AudioContext resumed by user interaction.');
      }
      setIsPlayingGlobally(true);
    } catch (error) {
      console.error('Failed to start audio:', error);
    }
  }, [audioManager, DEBUG, setIsPlayingGlobally]);

  const handleMasterVolumeChange = useCallback((value) => {
    setMasterVolume(value);
    if (masterGainRef.current) {
      masterGainRef.current.gain.value = isPlayingGlobally ? value : 0;
      if (DEBUG) console.log('Master Volume set to:', value);
    }
  }, [isPlayingGlobally, DEBUG, setMasterVolume, masterGainRef]);

  const onNodesChange = useCallback(
    (changes) => {
      setNodes((nds) => applyNodeChanges(changes, nds));
      changes.forEach(change => {
        if (change.type === 'position' && change.position) {
          if (DEBUG) {
            console.log(`Node ${change.id} moved to: x=${change.position.x}, y=${change.position.y}`);
          }
          const moduleInstance = audioManager.modules.get(change.id);
          if (moduleInstance) {
            moduleInstance.position = change.position;
          }
        }
      });
    },
    [audioManager, DEBUG]
  );

  const onEdgesChange = useCallback(
    (changes) => {
      setEdges((eds) => applyEdgeChanges(changes, eds));
      changes.forEach(change => {
        if (change.type === 'remove') {
          const removedEdge = connections.find(c => c.id === change.id);
          if (removedEdge) {
            audioManager.disconnect(removedEdge.audioGraphId);
            setConnections(prev => prev.filter(c => c.id !== change.id));
            if (DEBUG) {
              console.log(`React Flow edge ${change.id} removed, corresponding audio connection disconnected.`);
            }
          }
        }
      });
    },
    [connections, audioManager, DEBUG, setConnections]
  );
  
  const onConnect = useCallback(
    (connection) => {
      try {
        // Validate connection object
        if (!connection || !connection.source || !connection.target || !connection.sourceHandle || !connection.targetHandle) {
          console.error('Invalid connection object:', connection);
          setSaveStatus('Error: Invalid connection parameters.');
          setTimeout(() => setSaveStatus(null), 3000);
          return;
        }

        // Get source and target modules to check signal type compatibility
        const sourceModule = audioManager.modules.get(connection.source);
        const targetModule = audioManager.modules.get(connection.target);
        
        if (!sourceModule || !targetModule) {
          console.error('Connection failed: Module not found', {
            source: connection.source,
            target: connection.target,
            sourceFound: !!sourceModule,
            targetFound: !!targetModule
          });
          setSaveStatus('Error: Source or target module not found.');
          setTimeout(() => setSaveStatus(null), 3000);
          return;
        }

        // Validate that the handles exist
        if (!sourceModule.outputs || !sourceModule.outputs[connection.sourceHandle]) {
          console.error(`Source output '${connection.sourceHandle}' not found on module ${connection.source}`);
          setSaveStatus(`Error: Output '${connection.sourceHandle}' not found.`);
          setTimeout(() => setSaveStatus(null), 3000);
          return;
        }

        if (!targetModule.inputs || !targetModule.inputs[connection.targetHandle]) {
          console.error(`Target input '${connection.targetHandle}' not found on module ${connection.target}`);
          setSaveStatus(`Error: Input '${connection.targetHandle}' not found.`);
          setTimeout(() => setSaveStatus(null), 3000);
          return;
        }

        const outputType = sourceModule.outputTypes?.[connection.sourceHandle] || 'CV';
        const inputType = targetModule.inputTypes?.[connection.targetHandle] || 'CV';
        
        // Check signal type compatibility
        if (!areSignalTypesCompatible(outputType, inputType)) {
          console.warn(`Signal type mismatch: ${outputType} → ${inputType}`);
          setSaveStatus(`Error: Cannot connect ${outputType} output to ${inputType} input. Check signal types.`);
          setTimeout(() => setSaveStatus(null), 5000);
          return;
        }

        // Use signal type color for the connection
        const signalTypeColor = sourceModule.outputTypes?.[connection.sourceHandle] 
          ? getSignalType(outputType).color 
          : '#3b82f6';
        
        const audioConnection = audioManager.connect(
          connection.source,
          connection.sourceHandle,
          connection.target,
          connection.targetHandle
        );

        if (audioConnection) {
          const reactFlowEdgeId = crypto.randomUUID();
          setEdges((eds) => addEdge({
            id: reactFlowEdgeId,
            source: connection.source,
            sourceHandle: connection.sourceHandle,
            target: connection.target,
            targetHandle: connection.targetHandle,
            animated: true,
            type: 'smoothstep',
            style: { strokeWidth: 3, stroke: signalTypeColor }
          }, eds));

          setConnections(prev => [...prev, {
            id: reactFlowEdgeId,
            audioGraphId: audioConnection.id,
            sourceId: connection.source,
            sourceOutput: connection.sourceHandle,
            targetId: connection.target,
            targetInput: connection.targetHandle,
            color: signalTypeColor,
          }]);
          
          if (DEBUG) {
            console.log(`✓ Connection created: ${connection.source}:${connection.sourceHandle} → ${connection.target}:${connection.targetHandle} (${outputType} → ${inputType})`);
          }
          setSaveStatus('Connection made successfully!');
          setTimeout(() => setSaveStatus(null), 2000);
        } else {
          console.error('AudioManager failed to create connection');
          setSaveStatus('Error: Failed to create audio connection. Check console for details.');
          setTimeout(() => setSaveStatus(null), 5000);
        }
      } catch (error) {
        console.error('Error creating connection:', error);
        setSaveStatus('Error: Connection failed due to unexpected error.');
        setTimeout(() => setSaveStatus(null), 5000);
      }
    },
    [audioManager, DEBUG, setEdges, setConnections, setSaveStatus]
  );
  
  const handleAddModule = useCallback((type) => {
    handleAddModuleToCenter(type);
  }, [handleAddModuleToCenter]);

  const onOpenSaveModal = useCallback(() => {
    setShowSaveModal(true);
  }, [setShowSaveModal]);

  const onOpenLoadModal = useCallback(async () => {
    await handleLoadPatches();
    setShowLoadModal(true);
  }, [handleLoadPatches, setShowLoadModal]);
  
  useEffect(() => {
    const rfNodes = modules.map(m => {
      const actualModuleInstance = audioManager.modules.get(m.id);
      if (!actualModuleInstance) {
        console.warn(`Module instance ${m.id} not found in AudioManager during node mapping.`);
        return null;
      }
      
      return {
        id: m.id,
        type: 'customModule',
        position: (actualModuleInstance.position || m.position || { x: 50, y: 50 }),
        dragHandle: actualModuleInstance.dragHandle || null,
        data: {
          module: actualModuleInstance,
          onParameterChange: handleParameterChange,
          onRemoveModule: handleRemoveModule,
          allModules: modules,
          allConnections: connections,
          isConnectable: true,
        },
      };
    }).filter(Boolean);

    const rfEdges = connections.map(c => {
      return {
        id: c.id,
        source: c.sourceId,
        sourceHandle: c.sourceOutput,
        target: c.targetId,
        targetHandle: c.targetInput,
        animated: true,
        type: 'smoothstep',
        style: {
          strokeWidth: 3,
          stroke: c.color,
        },
      };
    });

    // only update state if the arrays actually changed (cheap shallow compare)
    const nodesChanged =
      rfNodes.length !== nodes.length ||
      rfNodes.some((n, i) => {
        const old = nodes[i];
        return !old || old.id !== n.id || old.position?.x !== n.position?.x || old.position?.y !== n.position?.y;
      });

    const edgesChanged =
      rfEdges.length !== edges.length ||
      rfEdges.some((e, i) => {
        const old = edges[i];
        return (
          !old ||
          old.id !== e.id ||
          old.source !== e.source ||
          old.target !== e.target ||
          old.sourceHandle !== e.sourceHandle ||
          old.targetHandle !== e.targetHandle
        );
      });

    if (nodesChanged) setNodes(rfNodes);
    if (edgesChanged) setEdges(rfEdges);
  }, [modules, connections, handleParameterChange, handleRemoveModule, audioManager]);


  return (
    <div style={{minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#f3f4f6', fontFamily: 'sans-serif', WebkitFontSmoothing: 'antialiased'}}>
      <Header
        startAudio={startAudio}
        isPlayingGlobally={isPlayingGlobally}
        setIsPlayingGlobally={setIsPlayingGlobally}
        masterVolume={masterVolume}
        handleMasterVolumeChange={handleMasterVolumeChange}
        onOpenSaveModal={onOpenSaveModal}
        onOpenLoadModal={onOpenLoadModal}
        isSaving={isSaving}
        isLoadingPatches={isLoadingPatches}
        audioContextState={audioContextState}
        midiAccess={midiAccess}
        midiInputs={midiInputs}
        selectedMidiInput={selectedMidiInput}
        midiStatus={midiStatus}
        requestMidiAccess={requestMidiAccess}
        handleMidiInputChange={handleMidiInputChange}

      />

      <SavePatchModal
        isOpen={showSaveModal}
        onClose={() => setShowSaveModal(false)}
        onSave={async (name) => {
          setSavePatchName(name);
          const success = await handleSavePatch(name);
          return success;
        }}
        savePatchName={savePatchName}
        setSavePatchName={setSavePatchName}
        isSaving={isSaving}
      />

      <LoadPatchModal
        showLoadModal={showLoadModal}
        setShowLoadModal={setShowLoadModal}
        savedPatches={savedPatches}
        applyLoadedPatch={applyLoadedPatch}
      />
      
      {saveStatus && (
        <div style={{
          position: 'fixed',
          top: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          backgroundColor: saveStatus.startsWith('Error') ? '#ef4444' : '#10b981',
          color: 'white',
          padding: '10px 20px',
          borderRadius: '5px',
          zIndex: 1000,
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
          opacity: 0.9,
          transition: 'opacity 0.3s ease-in-out',
        }}>
          {saveStatus}
        </div>
      )}

      <div style={{flex: '1', display: 'flex', overflow: 'hidden'}}>
        <div style={{flex: '1', padding: '24px', overflowY: 'auto', backgroundColor: '#f3f4f6'}}>
          <div style={{width: '100%', height: '100%', display: 'flex', flexDirection: 'column'}}>
            <ModuleBrowser 
              onAddModuleToCenter={handleAddModule} 
              isAudioWorkletsReady={isAudioWorkletsReady}
              isTutorialActive={false}
              tutorial={null}
            />

            {modules.length === 0 ? (
              <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', height: '256px', color: '#6b7280', backgroundColor: '#fff', borderRadius: '5px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06)', border: '1px solid #e5e7eb'}}>
                <div style={{textAlign: 'center', padding: '24px'}}>
                  <p style={{marginBottom: '12px', fontSize: '1rem', fontWeight: '500'}}>No modules added yet.</p>
                  <p style={{fontSize: '0.875rem', color: '#4b5563'}}>Click the buttons above to start building your synthesizer!</p>
                  <p style={{fontSize: '0.75rem', color: '#6b7280', marginTop: '8px'}}>Remember to add a 'Sound Out' module to hear your creation!</p>
                </div>
              </div>
            ) : (
              <div
                ref={reactFlowWrapperRef}
                style={{flex: '1', minHeight: '500px', border: '1px solid #e5e7eb', borderRadius: '5px', overflow: 'hidden', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06)'}}>
                <ReactFlow
                  onInit={setReactFlowInstance}
                  nodes={nodes}
                  edges={edges}
                  nodeTypes={nodeTypes}
                  onNodesChange={onNodesChange}
                  onEdgesChange={onEdgesChange}
                  onConnect={onConnect}
                  fitView
                  panOnScroll
                  panOnDrag
                  zoomOnScroll
                  zoomOnPinch
                  zoomOnDoubleClick
                  defaultViewport={{ x: -400, y: -400, zoom: 1 }}
                  minZoom={0.25}
                  maxZoom={2}
                  preventScrolling={false}
                  nodesDraggable={true}
                  nodesConnectable={true}
                  nodeExtent={undefined}
                >
                  <MiniMap style={{backgroundColor: '#f3f4f6'}} />
                  <Controls />
                  <Background variant="dots" gap={12} size={1} />
                </ReactFlow>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MainApp;
