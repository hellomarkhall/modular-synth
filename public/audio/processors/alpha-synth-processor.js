/**
 * AlphaSynthProcessor — true α-stable synthesis (Chambers–Mallows–Stuck).
 * Uses existing params:
 *  - alpha       ∈ (0.1, 2]   : stability (2≈Gaussian, 1=Cauchy)
 *  - sweepSpeed  ∈ [0,10]     : remapped to β∈[-1,1] skewness
 *  - gain        ∈ [0,1]      : output gain
 *
 * Notes:
 * - We keep the old 'init_wasm' message for compatibility; it is ignored.
 * - Output is generated directly (no WASM).
 */

class AlphaSynthProcessor extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [
      { name: 'alpha', defaultValue: 1.8, minValue: 0.1, maxValue: 2.0, automationRate: 'k-rate' },
      { name: 'sweepSpeed', defaultValue: 5.0, minValue: 0.0, maxValue: 10.0, automationRate: 'a-rate' }, // mapped to β
      { name: 'gain', defaultValue: 0.3, minValue: 0.0, maxValue: 1.0, automationRate: 'a-rate' },
    ];
  }

  constructor() {
    super();
    // Compat: accept 'init_wasm' and immediately signal ready so existing module code doesn't block.
    this.port.onmessage = (e) => {
      if (e?.data?.type === 'init_wasm') {
        this.port.postMessage({ type: 'wasm_ready' });
      }
    };
    // Simple PRNG (xorshift32) to avoid heavy Math.random() calls in tight loop.
    this._seed = 0x12345678 ^ Math.floor(Math.random() * 0xffffffff);
  }

  _randUniform() {
    // Return U in (0,1)
    this._seed ^= this._seed << 13; this._seed |= 0; // force 32-bit
    this._seed ^= this._seed >>> 17; this._seed |= 0;
    this._seed ^= this._seed << 5;  this._seed |= 0;
    // Convert to (0,1)
    const u = (this._seed >>> 0) / 0xffffffff;
    // keep away from 0 to avoid log(0)
    return u <= 1e-12 ? 1e-12 : (u >= 1 - 1e-12 ? 1 - 1e-12 : u);
  }

  _randCMS(alpha, beta) {
    // Chambers–Mallows–Stuck α-stable generator
    // alpha in (0,2], beta in [-1,1]
    const PI = Math.PI;
    const HALF_PI = Math.PI / 2;

    // Draw U ~ Uniform(-π/2, π/2), W ~ Exp(1)
    const U = (this._randUniform() - 0.5) * Math.PI; // (-π/2, π/2)
    const W = -Math.log(this._randUniform());        // Exp(1)

    if (Math.abs(alpha - 1.0) > 1e-3) {
      const phi = beta * Math.tan(alpha * HALF_PI);
      const B = Math.atan(phi) / alpha;
      const S = Math.pow(1 + phi * phi, 1 / (2 * alpha));

      // X = S * sin(α(U + B)) / (cos U)^{1/α} * [ cos(U - α(U + B)) / W ]^{(1-α)/α}
      const sinPart = Math.sin(alpha * (U + B));
      const cosU = Math.cos(U);
      const denom = Math.pow(Math.max(1e-12, cosU), 1 / alpha);
      const inner = Math.cos(U - alpha * (U + B)) / W;
      const powExp = (1 - alpha) / alpha;
      let X = S * (sinPart / denom) * Math.pow(Math.max(1e-12, inner), powExp);
      if (!Number.isFinite(X)) X = 0;
      return X;
    } else {
      // α = 1 (Cauchy case with skewness)
      // X = (2/π) * [ (π/2 + βU)*tan(U) - β * ln( (π/2)*W*cos(U) / (π/2 + βU) ) ]
      const L = HALF_PI + beta * U;
      const tanU = Math.tan(U);
      const cosU = Math.cos(U);
      const num = HALF_PI * W * Math.max(1e-12, cosU);
      const den = Math.max(1e-12, L);
      let X = (2 / PI) * (L * tanU - beta * Math.log(num / den));
      if (!Number.isFinite(X)) X = 0;
      return X;
    }
  }

  process(inputs, outputs, parameters) {
    const out = outputs[0][0];
    if (!out) return true;

    const aParam = parameters.alpha;
    const sParam = parameters.sweepSpeed; // will remap to β
    const gParam = parameters.gain;

    const N = out.length;

    // Precompute constant alpha if k-rate
    const alphaK = aParam.length === 1 ? aParam[0] : null;

    for (let i = 0; i < N; i++) {
      const a = alphaK !== null ? alphaK : aParam[i] || aParam[0];
      // Map sweepSpeed [0..10] → beta [-1..1]
      const rawSweep = sParam.length === 1 ? sParam[0] : sParam[i];
      let beta = (rawSweep - 5.0) / 5.0;
      if (beta < -1) beta = -1; else if (beta > 1) beta = 1;

      const gain = gParam.length === 1 ? gParam[0] : gParam[i];

      // Clamp alpha to safe range (avoid degenerate)
      const alpha = Math.min(2.0, Math.max(0.1, a));

      // Generate α-stable sample
      let x = this._randCMS(alpha, beta);

      // Soft clip to [-1,1] & scale
      // Scale down a bit to keep headroom for heavy tails
      let y = Math.tanh(x) * gain;

      // Safety: NaN/Inf guard
      if (!Number.isFinite(y)) y = 0;

      out[i] = y;
    }

    return true;
  }
}

try {
  registerProcessor('alpha-synth-processor', AlphaSynthProcessor);
  // console.log('AlphaSynth (α-stable) processor registered');
} catch (e) {
  // eslint-disable-next-line no-console
  console.error('Failed to register AlphaSynth processor:', e);
}
