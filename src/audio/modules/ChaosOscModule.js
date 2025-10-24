import { SynthModule } from './SynthModule.js';
import { SIGNAL_TYPES } from '../../utils/signalTypes.js';

class ChaosOscModule extends SynthModule {
  constructor(context, id) {
    super(context, 'ChaosOsc', id);
    this.context = context;

    this.node = new AudioWorkletNode(this.context, 'chaos-osc-processor');

    this.outputGain = this.context.createGain();
    this.outputGain.gain.value = 0.6;

    this.analyser = this.context.createAnalyser();
    this.analyser.fftSize = 2048;
    this.analyser.smoothingTimeConstant = 0.85;

    this.node.connect(this.analyser);
    this.analyser.connect(this.outputGain);

    this.sigmaCvGain = this.context.createGain();
    this.rhoCvGain   = this.context.createGain();
    this.betaCvGain  = this.context.createGain();
    this.sigmaCvGain.gain.value = 0.0;
    this.rhoCvGain.gain.value   = 0.0;
    this.betaCvGain.gain.value  = 0.0;

    this.sigmaCvGain.connect(this.node.parameters.get('sigma'));
    this.rhoCvGain.connect(this.node.parameters.get('rho'));
    this.betaCvGain.connect(this.node.parameters.get('beta'));

    this.parameters = {
      sigma: this.node.parameters.get('sigma'),
      rho: this.node.parameters.get('rho'),
      beta: this.node.parameters.get('beta'),
      rate: this.node.parameters.get('rate'),
      gain: this.node.parameters.get('gain'),
      outputLevel: this.outputGain.gain
    };

    const t = this.context.currentTime;
    this.parameters.sigma.setValueAtTime(10.0, t);
    this.parameters.rho.setValueAtTime(28.0, t);
    this.parameters.beta.setValueAtTime(2.667, t);
    this.parameters.rate.setValueAtTime(2.0, t);
    this.parameters.gain.setValueAtTime(0.6, t);

    this.inputs = {
      sigma_cv_in: this.sigmaCvGain,
      rho_cv_in:   this.rhoCvGain,
      beta_cv_in:  this.betaCvGain
    };
    this.outputs = { audio_out: this.outputGain };

    // Define signal types
    this.inputTypes = {
      sigma_cv_in: 'CV',
      rho_cv_in: 'CV',
      beta_cv_in: 'CV'
    };
    this.outputTypes = {
      audio_out: 'AUDIO'
    };

    this.node.port.onmessage = (e) => {
      const { type, data } = e.data || {};
      if (type === 'wasm_error') console.error(`ChaosOsc ${id}: wasm error`, data);
    };

    this.loadWasm();
  }

  async loadWasm() {
    try {
      const res = await fetch('/audio/processors/chaos-osc.wasm');
      const bin = await res.arrayBuffer();
      this.node.port.postMessage({ type: 'init_wasm', wasmBinary: bin });
    } catch (e) {
      console.error(`ChaosOsc ${this.id}: failed to load wasm`, e);
    }
  }

  setParameter(param, value) {
    if (param === 'sigmaCvAmt') { this.sigmaCvGain.gain.setValueAtTime(value, this.context.currentTime); return; }
    if (param === 'rhoCvAmt')   { this.rhoCvGain.gain.setValueAtTime(value, this.context.currentTime);   return; }
    if (param === 'betaCvAmt')  { this.betaCvGain.gain.setValueAtTime(value, this.context.currentTime);  return; }

    const p = this.parameters[param];
    if (p instanceof AudioParam) {
      p.setValueAtTime(value, this.context.currentTime);
    } else if (param === 'outputLevel') {
      this.outputGain.gain.setValueAtTime(value, this.context.currentTime);
    } else {
      super.setParameter(param, value);
    }
  }

  getParameter(param) {
    if (param === 'sigmaCvAmt') return this.sigmaCvGain.gain.value;
    if (param === 'rhoCvAmt')   return this.rhoCvGain.gain.value;
    if (param === 'betaCvAmt')  return this.betaCvGain.gain.value;

    const p = this.parameters[param];
    if (p instanceof AudioParam) return p.value;
    if (param === 'outputLevel') return this.outputGain.gain.value;
    return super.getParameter(param);
  }

  dispose() {
    try { this.node.disconnect(); } catch {}
    try { this.analyser.disconnect(); } catch {}
    try { this.outputGain.disconnect(); } catch {}
    try { this.sigmaCvGain.disconnect(); } catch {}
    try { this.rhoCvGain.disconnect(); } catch {}
    try { this.betaCvGain.disconnect(); } catch {}
    super.dispose();
  }
}

export { ChaosOscModule };
