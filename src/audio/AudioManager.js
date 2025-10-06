// =========================================================
// === FILE: src/audio/AudioManager.js (UPDATED) ===
// =========================================================

class AudioManager {
  constructor() {
    this.context = null; // The Web Audio API AudioContext
    this.modules = new Map(); // Stores ALL active audio modules by their ID
    this.connections = []; // Stores ALL logical connections as an array
    this.isPlaying = false; // Tracks if audio is currently playing (though not directly used for playback state here)
    this.masterGainNode = null; // Reference to the global master gain node
    this.currentMasterOutputNode = null; // Tracks which specific audio node is connected to master

    // Flag to ensure AudioWorklets are loaded only once
    this.audioWorkletsLoaded = false;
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
      // console.log('AudioWorklets already loaded or context not ready.');
      return;
    }
    try {
      // FIX: Use Promise.all to ensure all modules are loaded before resolving.
      // This has been updated to accept an array of URLs for flexibility.
      const workletPromises = workletUrls.map(url => this.context.audioWorklet.addModule(url));

      await Promise.all(workletPromises);

      console.log('AudioWorklet: All processors loaded successfully.');
      
      this.audioWorkletsLoaded = true;
      return true; // Return a success flag
    } catch (e) {
      console.error('Error loading AudioWorklet module:', e);
      console.error('This is likely a server configuration issue. Ensure the processor files are in the public/audio/processors/ directory and are being served with the correct MIME type (text/javascript).');
      return false; // Return a failure flag
    }
  }

  // Sets the master gain node for the AudioManager to use for final output.
  setMasterGainNode(node) {
    this.masterGainNode = node;
    console.log('AudioManager received masterGainNode.');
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
    const sourceModule = this.modules.get(sourceId);
    const targetModule = this.modules.get(targetId);

    if (!sourceModule || !targetModule) {
      console.error('Connect failed: Source or target module not found.');
      return null;
    }

    const sourceNode = sourceModule.outputs[sourceOutput];
    const targetNode = targetModule.inputs[targetInput];

    if (!sourceNode) {
      console.error(`Connect failed: Source output '${sourceOutput}' not found on module '${sourceId}'.`);
      return null;
    }
    if (!targetNode) {
      console.error(`Connect failed: Target input '${targetInput}' not found on module '${targetId}'.`);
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
