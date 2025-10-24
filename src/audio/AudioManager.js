// =========================================================
// === FILE: src/audio/AudioManager.js (UPDATED) ===
// =========================================================

class AudioManager {
  constructor() {
    this.context = null; // The Web Audio API AudioContext
    this.modules = new Map(); // Stores ALL active audio modules by their ID
    this.connections = []; // Stores ALL logical connections as an array
    this.isPlaying = false; // Tracks if audio is currently playing (though not directly used for playbook state here)
    this.masterGainNode = null; // Reference to the global master gain node
    this.currentMasterOutputNode = null; // Tracks which specific audio node is connected to master

    // Flag to ensure AudioWorklets are loaded only once
    this.audioWorkletsLoaded = false;
    
    // Audio protection system
    this.protectionLimiter = null; // Limiter to prevent loud pops
    this.protectionCompressor = null; // Compressor for additional protection
    this.emergencyMute = false; // Emergency mute flag
    this.lastPeakTime = 0; // Track when last peak occurred
  }

  // Initializes the AudioContext. It will resume if suspended (e.g., due to browser policies).
  async initialize() {
    if (!this.context) {
      this.context = new (window.AudioContext || window.webkitAudioContext)();
      if (this.context.state === 'suspended') {
        console.log('AudioContext was suspended, attempting to resume...');
        await this.context.resume();
      }
    }
    console.log('AudioContext initialized:', this.context.state);
    return this.context;
  }

  /**
   * Loads AudioWorklet processors into the AudioContext.
   * This should be called once the AudioContext is initialized and resumed.
   */
  async loadAudioWorklets(workletUrls) {
    if (this.audioWorkletsLoaded || !this.context) {
      console.log('AudioWorklets already loaded or context not ready.');
      return this.audioWorkletsLoaded;
    }
    
    if (!Array.isArray(workletUrls) || workletUrls.length === 0) {
      console.warn('No AudioWorklet URLs provided');
      return false;
    }
    
    try {
      console.log(`Loading ${workletUrls.length} AudioWorklet processors...`);
      
      // Load worklets with individual error handling
      const results = await Promise.allSettled(
        workletUrls.map(async (url) => {
          try {
            await this.context.audioWorklet.addModule(url);
            console.log(`✓ Loaded: ${url}`);
            return { url, success: true };
          } catch (error) {
            console.error(`✗ Failed to load: ${url}`, error);
            return { url, success: false, error };
          }
        })
      );

      const successful = results.filter(r => r.status === 'fulfilled' && r.value.success);
      const failed = results.filter(r => r.status === 'rejected' || !r.value.success);

      console.log(`AudioWorklet loading complete: ${successful.length}/${workletUrls.length} successful`);
      
      if (failed.length > 0) {
        console.warn('Some AudioWorklets failed to load:', failed.map(f => f.value?.url || 'unknown'));
      }
      
      this.audioWorkletsLoaded = successful.length > 0; // Consider successful if at least one loaded
      return this.audioWorkletsLoaded;
    } catch (e) {
      console.error('Critical error loading AudioWorklets:', e);
      console.error('This is likely a server configuration issue. Ensure the processor files are in the public/audio/processors/ directory and are being served with the correct MIME type (text/javascript).');
      return false;
    }
  }

  // Sets the master gain node for the AudioManager to use for final output.
  setMasterGainNode(node) {
    this.masterGainNode = node;
    this.setupAudioProtection();
    console.log('AudioManager received masterGainNode with audio protection.');
  }

  // Setup audio protection system to prevent loud pops and feedback
  setupAudioProtection() {
    if (!this.context || !this.masterGainNode) return;

    try {
      // Create a compressor to smooth out sudden volume spikes
      this.protectionCompressor = this.context.createDynamicsCompressor();
      this.protectionCompressor.threshold.setValueAtTime(-24, this.context.currentTime); // Start compressing at -24dB
      this.protectionCompressor.knee.setValueAtTime(30, this.context.currentTime); // Soft knee
      this.protectionCompressor.ratio.setValueAtTime(12, this.context.currentTime); // Strong compression
      this.protectionCompressor.attack.setValueAtTime(0.003, this.context.currentTime); // Fast attack (3ms)
      this.protectionCompressor.release.setValueAtTime(0.25, this.context.currentTime); // Medium release

      // Create a limiter as final protection
      this.protectionLimiter = this.context.createDynamicsCompressor();
      this.protectionLimiter.threshold.setValueAtTime(-3, this.context.currentTime); // Hard limit at -3dB
      this.protectionLimiter.knee.setValueAtTime(0, this.context.currentTime); // Hard knee
      this.protectionLimiter.ratio.setValueAtTime(20, this.context.currentTime); // Brick wall limiting
      this.protectionLimiter.attack.setValueAtTime(0.001, this.context.currentTime); // Very fast attack (1ms)
      this.protectionLimiter.release.setValueAtTime(0.1, this.context.currentTime); // Fast release

      // Create an analyser to monitor for dangerous levels
      this.protectionAnalyser = this.context.createAnalyser();
      this.protectionAnalyser.fftSize = 256;
      this.protectionAnalyser.smoothingTimeConstant = 0.8;

      // Reconnect the master gain through the protection chain
      this.masterGainNode.disconnect();
      this.masterGainNode.connect(this.protectionCompressor);
      this.protectionCompressor.connect(this.protectionLimiter);
      this.protectionLimiter.connect(this.protectionAnalyser);
      this.protectionAnalyser.connect(this.context.destination);

      // Start monitoring for dangerous levels
      this.startAudioMonitoring();

      console.log('Audio protection system enabled: Compressor → Limiter → Analyser → Output');
    } catch (error) {
      console.error('Failed to setup audio protection:', error);
      // Fallback: direct connection
      this.masterGainNode.connect(this.context.destination);
    }
  }

  // Monitor audio levels and implement emergency protection
  startAudioMonitoring() {
    if (!this.protectionAnalyser) return;

    const bufferLength = this.protectionAnalyser.frequencyBinCount;
    const dataArray = new Float32Array(bufferLength);
    let consecutiveHighPeaks = 0;
    const maxConsecutivePeaks = 3; // Allow 3 consecutive high peaks before emergency action

    const monitor = () => {
      this.protectionAnalyser.getFloatTimeDomainData(dataArray);
      
      // Find peak level
      let peak = 0;
      for (let i = 0; i < bufferLength; i++) {
        const absValue = Math.abs(dataArray[i]);
        if (absValue > peak) peak = absValue;
      }

      // Convert to dB
      const peakDb = 20 * Math.log10(peak);

      // Check for dangerous levels (above -6dB)
      if (peakDb > -6) {
        consecutiveHighPeaks++;
        this.lastPeakTime = this.context.currentTime;
        
        if (consecutiveHighPeaks >= maxConsecutivePeaks && !this.emergencyMute) {
          console.warn(`🚨 EMERGENCY AUDIO PROTECTION: Peak level ${peakDb.toFixed(1)}dB detected, applying emergency attenuation`);
          this.applyEmergencyProtection();
        }
      } else {
        consecutiveHighPeaks = Math.max(0, consecutiveHighPeaks - 1);
      }

      // Continue monitoring
      if (!this.emergencyMute) {
        requestAnimationFrame(monitor);
      }
    };

    monitor();
  }

  // Apply emergency protection when dangerous levels are detected
  applyEmergencyProtection() {
    if (!this.masterGainNode || this.emergencyMute) return;

    this.emergencyMute = true;
    const currentTime = this.context.currentTime;
    
    // Quickly fade down to prevent pop, then fade back up gradually
    this.masterGainNode.gain.cancelScheduledValues(currentTime);
    this.masterGainNode.gain.setValueAtTime(this.masterGainNode.gain.value, currentTime);
    this.masterGainNode.gain.exponentialRampToValueAtTime(0.01, currentTime + 0.05); // Quick fade down
    
    // Wait a moment, then gradually fade back up to a safer level
    setTimeout(() => {
      const restoreTime = this.context.currentTime;
      this.masterGainNode.gain.exponentialRampToValueAtTime(0.3, restoreTime + 1.0); // Gradual fade up to 30%
      
      setTimeout(() => {
        this.emergencyMute = false;
        this.startAudioMonitoring(); // Resume monitoring
        console.log('🔊 Audio protection: Normal operation resumed at reduced level');
      }, 1000);
    }, 100);
  }

  // Connects a specific audio node directly to the master output.
  // Disconnects any previously connected node from master first.
  // Pass null to disconnect everything from master.
  connectToMasterOutput = (outputNode) => {
    if (!this.masterGainNode) {
      console.warn('Master Gain Node not set in AudioManager. Cannot connect to master output.');
      return;
    }

    // Disconnect currently connected node from master, if any
    if (this.currentMasterOutputNode) {
      try {
        // Ensure that currentMasterOutputNode is an AudioNode before attempting to disconnect
        if (this.currentMasterOutputNode instanceof AudioNode) {
          this.currentMasterOutputNode.disconnect(this.masterGainNode);
          console.log('Disconnected previous master output:', this.currentMasterOutputNode);
        } else {
          console.warn('Previous master output node is not an AudioNode, cannot disconnect.');
        }
      } catch (e) {
        console.warn('Error disconnecting previous master output (might not have been connected or invalid node):', e.message);
      }
    }

    // Connect the new outputNode to master, if provided
    if (outputNode) {
      try {
        // FIX: Ensure outputNode is an AudioNode before connecting.
        if (outputNode instanceof AudioNode) {
          outputNode.connect(this.masterGainNode);
          this.currentMasterOutputNode = outputNode;
          console.log('Connected new master output:', outputNode);
        } else {
          console.error('Failed to connect: Provided outputNode is not an AudioNode.');
        }
      } catch (e) {
        console.error('Failed to connect new master output:', e);
      }
    } else {
      this.currentMasterOutputNode = null;
      console.log('Master output cleared (nothing connected).');
    }
  }

  // Adds a module to the manager's collection.
  addModule(id, module) {
    this.modules.set(id, module);
    console.log('Module added to AudioManager:', module.type, module.id);
  }

  /**
   * Removes a module and all its associated connections.
   * This method now uses the module's `dispose` method if available,
   * and correctly filters connections from the array.
   * @param {string} id - The ID of the module to remove.
   */
  removeModule(id) {
    console.log('Attempting to remove module and its connections:', id);

    const moduleToRemove = this.modules.get(id);
    if (!moduleToRemove) {
      console.warn(`Module ${id} not found in AudioManager.`);
      return;
    }

    // Call the module's dispose method if it exists, for proper cleanup (e.g., stopping oscillators)
    if (typeof moduleToRemove.dispose === 'function') {
      try {
        moduleToRemove.dispose();
        console.log(`Module ${id} dispose method called.`);
      } catch (e) {
        console.warn(`Error during dispose for module ${id}:`, e.message);
      }
    } else {
      // Fallback for modules without a dispose method: manually disconnect outputs
      // This is less ideal but provides a basic cleanup.
      Object.values(moduleToRemove.outputs).forEach(outputNode => {
        try {
          // Ensure outputNode is an AudioNode before disconnecting
          if (outputNode instanceof AudioNode) {
            outputNode.disconnect();
            console.log(`Disconnected all outputs for module ${id} (no dispose method).`);
          } else {
            console.warn(`Output node for module ${id} is not an AudioNode, skipping disconnect.`);
          }
        } catch (e) {
          console.warn(`Error disconnecting outputs for module ${id}:`, e.message);
        }
      });
    }

    // Disconnect all incoming and outgoing connections related to this module from the Web Audio API graph
    // And then filter them out from the internal connections array
    this.connections = this.connections.filter(conn => {
      const isSourceFromModule = conn.sourceId === id;
      const isTargetToModule = conn.targetId === id;

      if (isSourceFromModule || isTargetToModule) {
        // This connection involves the module being removed, so disconnect it from Web Audio API
        this.disconnectNodes(conn);
        console.log(`Disconnected and removed logical connection ${conn.id} involving module ${id}`);
        return false; // Filter out this connection from the new array
      }
      return true; // Keep connections that do not involve this module
    });

    this.modules.delete(id); // Remove the module from the map
    console.log(`Module ${id} removed from AudioManager.`);
  }

  /**
   * Establishes a connection between two module's audio nodes.
   * Ensures only one connection targets a specific input.
   * @param {string} sourceId - The ID of the source module.
   * @param {string} sourceOutput - The name of the output jack on the source module.
   * @param {string} targetId - The ID of the target module.
   * @param {string} targetInput - The name of the input jack on the target module.
   * @returns {object|null} An object representing the connection, or null if connection failed.
   */
  connect(sourceId, sourceOutput, targetId, targetInput) {
    console.log(`AudioManager.connect: Attempting to connect ${sourceId}:${sourceOutput} -> ${targetId}:${targetInput}`);
    
    // Validate input parameters
    if (!sourceId || !sourceOutput || !targetId || !targetInput) {
      console.error('Connect failed: Invalid parameters', { sourceId, sourceOutput, targetId, targetInput });
      return null;
    }
    
    const sourceModule = this.modules.get(sourceId);
    const targetModule = this.modules.get(targetId);

    if (!sourceModule || !targetModule) {
      console.error('Connect failed: Source or target module not found.');
      console.error(`Source module (${sourceId}):`, sourceModule ? 'found' : 'NOT FOUND');
      console.error(`Target module (${targetId}):`, targetModule ? 'found' : 'NOT FOUND');
      console.error('Available modules:', Array.from(this.modules.keys()));
      return null;
    }

    const sourceNode = sourceModule.outputs[sourceOutput];
    const targetNode = targetModule.inputs[targetInput];

    console.log(`Source module outputs:`, Object.keys(sourceModule.outputs));
    console.log(`Target module inputs:`, Object.keys(targetModule.inputs));
    console.log(`Source node (${sourceOutput}):`, sourceNode);
    console.log(`Target node (${targetInput}):`, targetNode);

    if (!sourceNode) {
      console.error(`Connect failed: Source output '${sourceOutput}' not found on module '${sourceId}'.`);
      console.error(`Available outputs:`, Object.keys(sourceModule.outputs));
      return null;
    }
    if (!targetNode) {
      console.error(`Connect failed: Target input '${targetInput}' not found on module '${targetId}'.`);
      console.error(`Available inputs:`, Object.keys(targetModule.inputs));
      return null;
    }

    // Before creating a new connection, remove any existing connection
    // that targets the same input to prevent multiple connections to one input.
    // This maintains a one-source-to-one-input paradigm for the UI.
    this.connections = this.connections.filter(conn => {
      if (conn.targetId === targetId && conn.targetInput === targetInput) {
        this.disconnectNodes(conn);
        console.log('Removed existing connection to target input:', conn.id);
        return false; // Filter out this connection
      }
      return true; // Keep other connections
    });

    try {
      // Check for potential feedback loops before connecting
      if (this.wouldCreateFeedbackLoop(sourceId, targetId)) {
        console.warn(`🔄 Prevented potential feedback loop: ${sourceId} -> ${targetId}`);
        return null;
      }

      // Temporarily reduce master volume during connection to prevent pops
      const originalGain = this.masterGainNode ? this.masterGainNode.gain.value : 1;
      if (this.masterGainNode && originalGain > 0.1) {
        this.masterGainNode.gain.setValueAtTime(originalGain * 0.1, this.context.currentTime);
      }

      // Check if the targetNode is an AudioParam (e.g., gain, frequency)
      const isAudioParam = targetNode instanceof AudioParam;
      if (isAudioParam) {
        // Ensure sourceNode is an AudioNode before connecting to AudioParam
        if (sourceNode instanceof AudioNode) {
          sourceNode.connect(targetNode);
          console.log(`Connected AudioNode to AudioParam: ${sourceId}:${sourceOutput} -> ${targetId}:${targetInput}`);
        } else {
          console.error(`Connect failed: Source '${sourceOutput}' is not an AudioNode, cannot connect to AudioParam.`);
          return null;
        }
      } else {
        // Assume it's an AudioNode. Ensure both are AudioNodes.
        if (sourceNode instanceof AudioNode && targetNode instanceof AudioNode) {
          sourceNode.connect(targetNode);
          console.log(`Connected AudioNode to AudioNode: ${sourceId}:${sourceOutput} -> ${targetId}:${targetInput}`);
        } else {
          console.error(`Connect failed: Source or target is not an AudioNode.`);
          return null;
        }
      }

      // Restore master volume gradually after connection
      if (this.masterGainNode && originalGain > 0.1) {
        setTimeout(() => {
          if (this.masterGainNode) {
            this.masterGainNode.gain.exponentialRampToValueAtTime(originalGain, this.context.currentTime + 0.1);
          }
        }, 50);
      }

      const connection = {
        id: `${sourceId}_${sourceOutput}_${targetId}_${targetInput}_${Date.now()}`, // Unique ID for the connection
        sourceId,
        sourceOutput,
        targetId,
        targetInput,
        sourceNode, // Store actual node references for easier disconnection
        targetNode,
        isAudioParam // Store type for correct disconnection
      };

      this.connections.push(connection); // Add to the list of connections
      return connection;
    } catch (e) {
      console.error(`Error connecting ${sourceId}:${sourceOutput} to ${targetId}:${targetInput}:`, e);
      return null;
    }
  }

  // Check if connecting these modules would create a feedback loop
  wouldCreateFeedbackLoop(sourceId, targetId) {
    // Simple check: prevent direct loops (A -> B -> A)
    const existingConnections = this.connections.filter(conn => 
      conn.sourceId === targetId && conn.targetId === sourceId
    );
    
    if (existingConnections.length > 0) {
      return true; // Direct feedback loop detected
    }

    // More complex check: prevent indirect loops (A -> B -> C -> A)
    const visited = new Set();
    const checkPath = (currentId, originalSource) => {
      if (visited.has(currentId)) return false;
      if (currentId === originalSource) return true; // Loop found
      
      visited.add(currentId);
      
      // Find all modules that this module connects to
      const outgoingConnections = this.connections.filter(conn => conn.sourceId === currentId);
      
      for (const conn of outgoingConnections) {
        if (checkPath(conn.targetId, originalSource)) {
          return true; // Loop found in deeper path
        }
      }
      
      return false;
    };

    return checkPath(targetId, sourceId);
  }

  /**
   * Disconnects the actual Web Audio API nodes for a given logical connection.
   * Uses the stored `isAudioParam` flag for correct disconnection.
   * @param {object} connection - The connection object containing sourceNode, targetNode, and isAudioParam.
   */
  disconnectNodes(connection) {
    if (!connection || !connection.sourceNode || !connection.targetNode) {
      console.warn('Attempted to disconnect invalid connection object:', connection);
      return;
    }

    try {
      if (connection.isAudioParam) {
        // For AudioParam, disconnect specific connection
        // Ensure sourceNode is an AudioNode before disconnecting from AudioParam
        if (connection.sourceNode instanceof AudioNode) {
          connection.sourceNode.disconnect(connection.targetNode);
          console.log(`Actual AudioParam disconnected: ${connection.id}`);
        } else {
          console.warn(`Source node for connection ${connection.id} is not an AudioNode, cannot disconnect from AudioParam.`);
        }
      } else {
        // For AudioNode, disconnect specific connection
        // Ensure both are AudioNodes before disconnecting
        if (connection.sourceNode instanceof AudioNode && connection.targetNode instanceof AudioNode) {
          connection.sourceNode.disconnect(connection.targetNode);
          console.log(`Actual AudioNode disconnected: ${connection.id}`);
        } else {
          console.warn(`Source or target node for connection ${connection.id} is not an AudioNode, cannot disconnect.`);
        }
      }
    } catch (e) {
      // Catch and ignore errors if the connection doesn't exist (e.g., already disconnected)
      console.warn(`Error during disconnect for connection ${connection.id}:`, e);
    }
  }

  /**
   * Removes a logical connection by its ID and disconnects the associated audio nodes.
   * @param {string} connectionId - The ID of the connection to disconnect.
   */
  disconnect(connectionId) {
    const connIndex = this.connections.findIndex(c => c.id === connectionId);
    if (connIndex >= 0) {
      const conn = this.connections[connIndex];
      this.disconnectNodes(conn); // Disconnect nodes first
      this.connections.splice(connIndex, 1); // Remove from the connections array
      console.log('Logical connection removed:', connectionId);
    } else {
      console.warn('Attempted to remove non-existent logical connection:', connectionId);
    }
  }
}

export { AudioManager };
