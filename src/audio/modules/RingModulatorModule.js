// src/audio/modules/RingModulatorModule.js

import { SynthModule } from './SynthModule.js';
import { SIGNAL_TYPES } from '../../utils/signalTypes.js';

/**
 * @class RingModulatorModule
 * @description Implements a Ring Modulator effect using Web Audio API.
 * A ring modulator multiplies two input signals (audio and carrier).
 * The output contains the sum and difference frequencies of the inputs,
 * often resulting in metallic, bell-like, or robotic sounds.
 * @augments SynthModule
 */
export class RingModulatorModule extends SynthModule {
    /**
     * @param {AudioContext} audioContext - The audio context.
     * @param {string} type - The type of the module (e.g., 'RingModulator').
     * @param {string} id - The ID of the module.
     */
    constructor(audioContext, type, id) { // FIX: Added 'type' argument
        super(audioContext, type, id); // FIX: Passed 'type' to super
        this.name = "Ring Modulator"; // This can stay as a descriptive name
        this.type = type; // Ensure the type property is correctly set
        // The id is now correctly set by the super constructor

        // Create two gain nodes for the inputs.
        // The core idea of ring modulation is multiplication. In Web Audio API,
        // this is typically achieved by using a GainNode where its 'gain' AudioParam
        // is modulated by another signal.
        // So, input1 (audio) will pass through a GainNode, and input2 (carrier)
        // will modulate the gain of that GainNode.

        /**
         * @property {GainNode} input1Gain - Gain node for the primary audio input.
         * The gain of this node will be modulated by input2.
         */
        this.input1Gain = this.audioContext.createGain();
        this.input1Gain.gain.value = 0; // Initialize gain to 0, it will be modulated

        /**
         * @property {GainNode} outputGain - Main output gain to control the overall level.
         */
        this.outputGain = this.audioContext.createGain();
        this.outputGain.gain.value = 0.5; // Default output level

        // Connect input1 to the input1Gain node
        this.input = this.input1Gain; // Primary audio input for the module

        // Create a separate input for the carrier signal (input2)
        // This will be a dedicated AudioParam for the gain of input1Gain.
        /**
         * @property {AudioParam} carrierInput - The AudioParam of input1Gain that will be modulated
         * by the carrier signal. This acts as the second input.
         */
        this.carrierInput = this.input1Gain.gain; // Carrier signal modulates the gain of input1Gain

        // Connect input1Gain to the outputGain
        this.input1Gain.connect(this.outputGain);

        // Define the output of the module
        this.output = this.outputGain;

        // Define module parameters for UI and saving/loading
        this.parameters = {
            outputGain: this.outputGain.gain,
        };

        // Define inputs and outputs for React Flow
        this.inputs = {
            'audio_in': this.input,
            'carrier_in': this.carrierInput, // Carrier input is an AudioParam
        };
        this.outputs = {
            'audio_out': this.output,
        };

        // Define signal types
        this.inputTypes = {
            'audio_in': 'AUDIO',
            'carrier_in': 'AUDIO'
        };
        this.outputTypes = {
            'audio_out': 'AUDIO'
        };

        // Removed: this.setupPorts(); // This line was previously removed and should remain removed
    }

    /**
     * Sets a parameter for the Ring Modulator.
     * @param {string} key - The name of the parameter.
     * @param {number} value - The new value for the parameter.
     */
    setParameter(key, value) {
        // Access DEBUG from the super class (SynthModule)
        const DEBUG = this.DEBUG; 

        if (this.parameters[key] && this.parameters[key] instanceof AudioParam) {
            this.parameters[key].value = value;
            if (DEBUG) console.log(`RingModulator: Parameter ${key} set to ${value}`);
        } else if (key === 'outputGain') {
            // Fallback for direct value setting if not an AudioParam
            this.outputGain.gain.value = value;
            if (DEBUG) console.log(`RingModulator: Direct outputGain set to ${value}`);
        } else {
            if (DEBUG) console.warn(`RingModulator: Parameter ${key} not found or not settable.`);
        }
    }

    /**
     * Gets the current value of a parameter.
     * @param {string} key - The name of the parameter.
     * @returns {number|AudioParam} The current value or the AudioParam itself.
     */
    getParameter(key) {
        // Access DEBUG from the super class (SynthModule)
        const DEBUG = this.DEBUG; 

        if (this.parameters[key]) {
            return this.parameters[key] instanceof AudioParam ? this.parameters[key].value : this.parameters[key];
        }
        if (key === 'outputGain') {
            return this.outputGain.gain.value;
        }
        if (DEBUG) console.warn(`RingModulator: Parameter ${key} not found.`);
        return undefined;
    }

    /**
     * Disposes of the module, disconnecting all nodes.
     */
    dispose() {
        super.dispose();
        // Disconnect all internal nodes
        if (this.input1Gain) this.input1Gain.disconnect();
        if (this.outputGain) this.outputGain.disconnect();
        if (this.DEBUG) console.log('RingModulatorModule disposed');
    }
}
