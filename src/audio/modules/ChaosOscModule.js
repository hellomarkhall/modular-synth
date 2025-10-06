import { SynthModule } from './SynthModule.js';

class ChaosOscModule extends SynthModule {
  constructor(context, id) {
    super(context, 'ChaosOsc', id);
    this.context = context;

    this.node = new AudioWorkletNode(this.context, 'chaos-osc-processor');

    this.outputGain = this.context.createGain();
    this.outputGain.gain.value = 0.5;

    this.analyser = this.context.createAnalyser();
    this.analyser.fftSize = 2048;
    this.analyser.smoothingTimeConstant = 0.85;

    this.node.connect(this.analyser);
    this.analyser.connect(this.outputGain);

    this.parameters = {
      sigma: this.node.parameters.get('sigma'),
      rho: this.node.parameters.get('rho'),
      beta: this.node.parameters.get('beta'),
      rate: this.node.parameters.get('rate'),
      gain: this.node.parameters.get('gain'),
      outputLevel: this.outputGain.gain,
    };

    const t = this.context.currentTime;
    this.parameters.sigma.setValueAtTime(10.0, t);
    this.parameters.rho.setValueAtTime(28.0, t);
    this.parameters.beta.setValueAtTime(2.667, t);
    this.parameters.rate.setValueAtTime(2.0, t);
    this.parameters.gain.setValueAtTime(0.5, t);

    this.inputs = {};
    this.outputs = { audio_out: this.outputGain };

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
    if (this.parameters[param] instanceof AudioParam) {
      this.parameters[param].setValueAtTime(value, this.context.currentTime);
    } else if (param === 'outputLevel') {
      this.outputGain.gain.setValueAtTime(value, this.context.currentTime);
    } else {
      super.setParameter(param, value);
    }
  }

  getParameter(param) {
    if (this.parameters[param] instanceof AudioParam) return this.parameters[param].value;
    if (param === 'outputLevel') return this.outputGain.gain.value;
    return super.getParameter(param);
  }

  dispose() {
    try { this.node.disconnect(); } catch {}
    try { this.analyser.disconnect(); } catch {}
    try { this.outputGain.disconnect(); } catch {}
    super.dispose();
  }
}

export { ChaosOscModule };
