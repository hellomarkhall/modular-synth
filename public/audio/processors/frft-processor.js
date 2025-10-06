class FrftProcessor extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [
      { name: 'alpha', defaultValue: 0.5, minValue: 0.0, maxValue: 1.0, automationRate: 'k-rate' },
      { name: 'frequency', defaultValue: 1000.0, minValue: 20.0, maxValue: 20000.0, automationRate: 'k-rate' },
      { name: 'depth', defaultValue: 0.5, minValue: 0.0, maxValue: 1.0, automationRate: 'a-rate' }
    ];
  }

  constructor() {
    super();
    this.N = 128;
    this.M = 256;
    this._initBuffers();

    this.port.onmessage = (e) => {
      if (e?.data?.type === 'init_wasm') this.port.postMessage({ type: 'wasm_ready' });
    };

    this._lastKey = null;
  }

  _initBuffers() {
    const M = this.M, N = this.N;
    this.reA = new Float32Array(M); this.imA = new Float32Array(M);
    this.reB = new Float32Array(M); this.imB = new Float32Array(M);
    this.reC = new Float32Array(M); this.imC = new Float32Array(M);

    this.chirpPreRe = new Float32Array(N);
    this.chirpPreIm = new Float32Array(N);
    this.chirpPostRe = new Float32Array(N);
    this.chirpPostIm = new Float32Array(N);
    this.chirpKernelRe = new Float32Array(M);
    this.chirpKernelIm = new Float32Array(M);

    this.bitrev = this._makeBitrev(M);
    this.twRe = new Float32Array(M >> 1);
    this.twIm = new Float32Array(M >> 1);
    this._makeTwiddles(M, this.twRe, this.twIm);

    this.hann = new Float32Array(N);
    for (let n = 0; n < N; n++) this.hann[n] = 0.5 * (1 - Math.cos(2 * Math.PI * n / (N - 1)));
  }

  _makeBitrev(n) {
    const br = new Uint16Array(n);
    let i = 0;
    for (let j = 1; j < n - 1; j++) {
      let bit = n >> 1;
      for (; i & bit; bit >>= 1) i &= ~bit;
      i |= bit;
      br[j] = i;
    }
    return br;
  }

  _makeTwiddles(n, re, im) {
    for (let k = 0; k < (n >> 1); k++) {
      const ang = -2 * Math.PI * k / n;
      re[k] = Math.cos(ang);
      im[k] = Math.sin(ang);
    }
  }

  _fft(re, im, inverse = false) {
    const n = re.length, br = this.bitrev;
    for (let i = 1; i < n - 1; i++) {
      const j = br[i];
      if (i < j) {
        let tr = re[i]; re[i] = re[j]; re[j] = tr;
        let ti = im[i]; im[i] = im[j]; im[j] = ti;
      }
    }
    for (let len = 2; len <= n; len <<= 1) {
      const half = len >> 1;
      const step = (n >> 1) / half;
      for (let i = 0; i < n; i += len) {
        let w = 0;
        for (let j = 0; j < half; j++, w += step) {
          const wr = this.twRe[w];
          const wi = inverse ? -this.twIm[w] : this.twIm[w];
          const xr = re[i + j + half], xi = im[i + j + half];
          const tr = wr * xr - wi * xi;
          const ti = wr * xi + wi * xr;
          re[i + j + half] = re[i + j] - tr;
          im[i + j + half] = im[i + j] - ti;
          re[i + j] += tr;
          im[i + j] += ti;
        }
      }
    }
    if (inverse) {
      const invN = 1 / n;
      for (let i = 0; i < n; i++) { re[i] *= invN; im[i] *= invN; }
    }
  }

  _ensureChirps(alpha, kappa) {
    const key = (Math.round(alpha * 1000) << 16) ^ Math.round(kappa * 1000);
    if (key === this._lastKey) return;
    this._lastKey = key;

    const N = this.N, M = this.M;
    const eps = 1e-6;
    const phi = Math.max(eps, Math.min(Math.PI / 2 - eps, alpha * (Math.PI / 2)));
    const cot = 1 / Math.tan(phi);
    const cN = kappa * cot / N;

    for (let n = 0; n < N; n++) {
      const phase = -Math.PI * cN * n * n;
      const c = Math.cos(phase), s = Math.sin(phase);
      this.chirpPreRe[n] = c;  this.chirpPreIm[n] = s;
      this.chirpPostRe[n] = c; this.chirpPostIm[n] = s;
    }

    for (let m = 0; m < M; m++) { this.chirpKernelRe[m] = 0; this.chirpKernelIm[m] = 0; }
    for (let k = -(N - 1); k <= (N - 1); k++) {
      const phase = Math.PI * cN * k * k;
      const idx = (k + M) % M;
      this.chirpKernelRe[idx] = Math.cos(phase);
      this.chirpKernelIm[idx] = Math.sin(phase);
    }
    this.reB.set(this.chirpKernelRe); this.imB.set(this.chirpKernelIm);
    this._fft(this.reB, this.imB, false);
  }

  _frftBlock(input, alpha, kappa) {
    const N = this.N, M = this.M;

    if (alpha <= 1e-4) return input;

    if (1 - alpha <= 1e-4) {
      this.reA.fill(0); this.imA.fill(0);
      for (let n = 0; n < N; n++) this.reA[n] = input[n];
      this._fft(this.reA, this.imA, false);
      const out = new Float32Array(N);
      for (let n = 0; n < N; n++) out[n] = this.reA[n] * (1 / 64);
      return out;
    }

    this._ensureChirps(alpha, kappa);

    this.reA.fill(0); this.imA.fill(0);
    for (let n = 0; n < N; n++) {
      const xr = input[n], xi = 0;
      const cr = this.chirpPreRe[n], ci = this.chirpPreIm[n];
      this.reA[n] = xr * cr - xi * ci;
      this.imA[n] = xr * ci + xi * cr;
    }
    this._fft(this.reA, this.imA, false);

    for (let k = 0; k < M; k++) {
      const ar = this.reA[k], ai = this.imA[k];
      const br = this.reB[k], bi = this.imB[k];
      this.reC[k] = ar * br - ai * bi;
      this.imC[k] = ar * bi + ai * br;
    }
    this._fft(this.reC, this.imC, true);

    const out = new Float32Array(N);
    const start = N - 1;
    for (let n = 0; n < N; n++) {
      const idx = start + n;
      const yr = this.reC[idx], yi = this.imC[idx];
      const cr = this.chirpPostRe[n], ci = this.chirpPostIm[n];
      const zr = yr * cr - yi * ci;
      out[n] = zr * (1 / Math.sqrt(N));
    }
    return out;
  }

  process(inputs, outputs, parameters) {
    const input = inputs[0] && inputs[0][0];
    const out = outputs[0][0];
    if (!out) return true;

    if (!input) { out.fill(0); return true; }

    const aParam = parameters.alpha;
    const fParam = parameters.frequency;
    const dParam = parameters.depth;

    const alpha = (aParam.length === 1 ? aParam[0] : aParam[0]) || 0.0;
    const depth = (dParam.length === 1 ? dParam[0] : dParam[0]) || 0.0;

    const freqHz = (fParam.length === 1 ? fParam[0] : fParam[0]) || 1000.0;
    const logNorm = Math.max(0, Math.min(1, Math.log(freqHz / 20) / Math.log(20000 / 20)));
    const kappa = 0.25 + 3.75 * logNorm;

    const N = this.N;
    const x = new Float32Array(N);
    for (let i = 0; i < N; i++) x[i] = (input[i] || 0) * this.hann[i];

    const y = this._frftBlock(x, alpha, kappa);

    const wet = Math.max(0, Math.min(1, depth));
    const dry = 1 - wet;
    for (let i = 0; i < N; i++) {
      out[i] = dry * (input[i] || 0) + wet * y[i];
    }
    return true;
  }
}

try { registerProcessor('frft-processor', FrftProcessor); }
catch (e) { console.error('Failed to register FrFT processor:', e); }
