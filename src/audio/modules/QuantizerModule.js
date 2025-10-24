// src/audio/modules/QuantizerModule.js

import { SynthModule } from './SynthModule.js'; // Import the base class, ensure .js extension
import { SIGNAL_TYPES } from '../../utils/signalTypes.js';

class QuantizerModule extends SynthModule { // Changed from export default
  constructor(context, id) { // Changed audioCtx to context for consistency
    super(context, 'Quantizer', id); // Call parent constructor with module type 'Quantizer'

    this.context = context; // Changed audioCtx to context

    // Create the AudioWorkletNode for the quantizer logic
    // The name 'quantizer-processor' must match the name registered in quantizer-processor.js
    this.quantizerNode = new AudioWorkletNode(context, 'quantizer-processor'); // Changed audioCtx to context
    // console.log(`QuantizerModule ${id}: AudioWorkletNode created.`);

    // === Define Inputs and Outputs for React Flow and AudioManager ===
    // Input: 'cv_in' for the control voltage (frequency) to be quantized
    this.inputs = {
      'cv_in': this.quantizerNode, // Connect directly to the worklet node's input
    };

    // Output: 'cv_out' for the quantized control voltage (frequency)
    this.outputs = {
      'cv_out': this.quantizerNode, // Output comes directly from the worklet node
    };

    // Define signal types
    this.inputTypes = {
      'cv_in': 'CV'
    };
    this.outputTypes = {
      'cv_out': 'FREQUENCY'
    };

    // === Parameters for UI Binding ===
    // These parameters will be sent to the AudioWorklet via its message port
    this.parameters = {
      scale: { value: 'chromatic' }, // Plain object for scale type
      rootNote: { value: 'C' },      // Plain object for root note
    };

    // Send initial parameters to the AudioWorklet processor
    this.quantizerNode.port.postMessage({
      type: 'updateParams',
      payload: {
        scale: this.parameters.scale.value,
        rootNote: this.parameters.rootNote.value,
      },
    });
    // console.log(`QuantizerModule ${id}: Initial parameters sent to worklet.`);
  }

  /**
   * Retrieves the current value of a module parameter.
   * For Quantizer, these are plain objects.
   * @param {string} param - The name of the parameter.
   * @returns {string} The value of the parameter.
   */
  getParameter(param) {
    const paramRef = this.parameters[param];
    return paramRef?.value; // Return the value property for plain objects
  }

  /**
   * Sets the value of a module parameter and sends it to the AudioWorklet.
   * @param {string} param - The name of the parameter to set.
   * @param {string} value - The new value for the parameter.
   */
  setParameter(param, value) {
    const paramRef = this.parameters[param];

    if (paramRef && typeof paramRef === 'object' && 'value' in paramRef) {
      paramRef.value = value; // Update the internal state
      // console.log(`QuantizerModule ${this.id}: Parameter '${param}' updated to: ${value}`);

      // Send the updated parameters to the AudioWorklet processor
      this.quantizerNode.port.postMessage({
        type: 'updateParams',
        payload: {
          scale: this.parameters.scale.value,
          rootNote: this.parameters.rootNote.value,
        },
      });
    } else {
      console.warn(`QuantizerModule ${this.id}: Attempted to set unknown or unhandled parameter: ${param}`);
      // Call super.setParameter for any parameters that might be AudioParams (though none currently here)
      super.setParameter(param, value); 
    }
  }

  /**
   * Disposes of the module's audio nodes.
   */
  dispose() {
    // console.log(`QuantizerModule ${this.id}: Disposing module.`);
    try {
      this.quantizerNode.disconnect();
      this.quantizerNode.port.close(); // Close the message port
    } catch (e) {
      console.warn(`QuantizerModule ${this.id} dispose error:`, e);
    }
  }
}
export { QuantizerModule }; // Changed to named export
