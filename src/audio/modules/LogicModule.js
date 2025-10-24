// =========================================================
// src/audio/modules/LogicModule.js
// =========================================================
import { SynthModule } from './SynthModule.js';
import { SIGNAL_TYPES } from '../../utils/signalTypes.js';

/**
 * @class LogicModule
 * @description A module that performs a logical operation on two gate/trigger signals.
 * It is a non-audio module that outputs a control voltage (CV) based on the inputs.
 * The output is a gate signal (0V or 1V).
 * The inputs are monitored for gate signals (values > 0).
 */
class LogicModule extends SynthModule {
  constructor(context, id) {
    super(context, 'Logic', id);

    // Initial state and parameters
    this.logicType = 'and'; // Default logic type
    this.inputAState = 0; // The state of the first input gate (0 or 1)
    this.inputBState = 0; // The state of the second input gate (0 or 1)

    // The core Web Audio API nodes. Logic modules don't process audio,
    // they process control voltages (CV) which are simple numerical values.
    // We use a ConstantSourceNode to generate a CV output.
    this.inputA = context.createGain();
    this.inputB = context.createGain();
    this.outputCV = context.createConstantSource();
    this.outputCV.offset.value = 0;
    this.outputCV.start();

    // Define the module's parameters, inputs, and outputs
    this.parameters = {
      logicType: { value: this.logicType },
    };

    this.inputs = {
      'gate_in_a': this.inputA,
      'gate_in_b': this.inputB,
    };

    this.outputs = {
      'gate_out': this.outputCV,
    };

    // Define signal types
    this.inputTypes = {
      'gate_in_a': 'GATE',
      'gate_in_b': 'GATE'
    };
    this.outputTypes = {
      'gate_out': 'GATE'
    };

    // This is the processing function that updates the output based on inputs
    // We use a listener on the audio context's time to check for changes
    // to avoid the performance overhead of a ScriptProcessorNode or AudioWorklet for this simple logic.
    this.intervalId = setInterval(() => {
      // Get the current input states.
      const currentInputA = this.inputA.gain.value > 0 ? 1 : 0;
      const currentInputB = this.inputB.gain.value > 0 ? 1 : 0;

      // Only re-calculate if the state of inputs has changed
      if (currentInputA !== this.inputAState || currentInputB !== this.inputBState) {
        this.inputAState = currentInputA;
        this.inputBState = currentInputB;
        this.updateOutput();
      }
    }, 10); // Check every 10ms

    console.log(`LogicModule ${id} initialized.`);
  }

  /**
   * @description Updates the output control voltage based on the current logic type and input states.
   */
  updateOutput() {
    let outputValue = 0;
    switch (this.logicType) {
      case 'and':
        outputValue = (this.inputAState && this.inputBState) ? 1 : 0;
        break;
      case 'or':
        outputValue = (this.inputAState || this.inputBState) ? 1 : 0;
        break;
      case 'xor':
        outputValue = (this.inputAState ^ this.inputBState) ? 1 : 0;
        break;
      default:
        outputValue = 0;
        break;
    }
    this.outputCV.offset.value = outputValue;
  }

  /**
   * @description Sets a module parameter.
   * @param {string} param - The name of the parameter.
   * @param {*} value - The new value for the parameter.
   */
  setParameter(param, value) {
    switch (param) {
      case 'logicType':
        if (['and', 'or', 'xor'].includes(value)) {
          this.logicType = value;
          this.parameters.logicType.value = value;
          this.updateOutput();
          console.log(`LogicModule ${this.id}: Logic type set to ${value}`);
        } else {
          console.warn(`LogicModule ${this.id}: Invalid logic type '${value}'.`);
        }
        break;
      default:
        super.setParameter(param, value);
        break;
    }
  }

  /**
   * @description Disposes the module and stops the interval listener.
   */
  dispose() {
    clearInterval(this.intervalId);
    this.inputA.disconnect();
    this.inputB.disconnect();
    this.outputCV.disconnect();
    this.outputCV.stop();
    super.dispose();
  }
}

export { LogicModule };
