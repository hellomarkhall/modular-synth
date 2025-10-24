let wasm=null, mem=null, outPtr=0, outView=null, fnProcess=null;
let x=0.01, y=0.0, z=0.0;
let dcXPrev=0.0, dcYPrev=0.0;
let makeupEnv=1.0;
let silentBlocks=0;

function clamp(v,a,b){return v<a?a:(v>b?b:v);}
function reseed(){
  x = (Math.random()*2-1)*0.02 + 0.01;
  y = (Math.random()*2-1)*0.02;
  z = (Math.random()*2-1)*0.02;
  makeupEnv = 1.0;
}

class ChaosOscProcessor extends AudioWorkletProcessor {
  static get parameterDescriptors(){
    return [
      { name:'sigma', defaultValue:10.0, minValue:6.0,  maxValue:14.0, automationRate:'k-rate' },
      { name:'rho',   defaultValue:28.0, minValue:18.0, maxValue:40.0, automationRate:'k-rate' },
      { name:'beta',  defaultValue:2.667,minValue:1.5,  maxValue:3.2,  automationRate:'k-rate' },
      { name:'rate',  defaultValue:2.0,  minValue:0.0,  maxValue:10.0, automationRate:'k-rate' },
      { name:'gain',  defaultValue:0.5,  minValue:0.0,  maxValue:1.0,  automationRate:'k-rate' }
    ];
  }

  constructor(){
    super();
    this.sS=10.0; this.rS=28.0; this.bS=2.667; this.rateS=2.0; this.gS=0.5;
    this.port.onmessage = async ev => {
      const d=ev.data||{};
      if(d.type==='init_wasm' && d.wasmBinary){
        try{
          const {instance}=await WebAssembly.instantiate(d.wasmBinary,{});
          wasm=instance.exports; mem=wasm.memory;
          outPtr=wasm._get_output_buffer_ptr?.()|0;
          outView = outPtr ? new Float32Array(mem.buffer,outPtr,128) : null;
          fnProcess = wasm._process || null;
          this.port.postMessage({type:'wasm_ready'});
        }catch(e){
          this.port.postMessage({type:'wasm_error',data:String(e)});
        }
      }
    };
  }

  rk4Step(sigma,rho,beta,dt){
    const dx1 = sigma*(y-x);
    const dy1 = x*(rho - z) - y;
    const dz1 = x*y - beta*z;

    const x2 = x + 0.5*dx1*dt;
    const y2 = y + 0.5*dy1*dt;
    const z2 = z + 0.5*dz1*dt;

    const dx2 = sigma*(y2-x2);
    const dy2 = x2*(rho - z2) - y2;
    const dz2 = x2*y2 - beta*z2;

    const x3 = x + 0.5*dx2*dt;
    const y3 = y + 0.5*dy2*dt;
    const z3 = z + 0.5*dz2*dt;

    const dx3 = sigma*(y3-x3);
    const dy3 = x3*(rho - z3) - y3;
    const dz3 = x3*y3 - beta*z3;

    const x4 = x + dx3*dt;
    const y4 = y + dy3*dt;
    const z4 = z + dz3*dt;

    const dx4 = sigma*(y4-x4);
    const dy4 = x4*(rho - z4) - y4;
    const dz4 = x4*y4 - beta*z4;

    x += (dx1 + 2*dx2 + 2*dx3 + dx4) * (dt/6);
    y += (dy1 + 2*dy2 + 2*dy3 + dy4) * (dt/6);
    z += (dz1 + 2*dz2 + 2*dz3 + dz4) * (dt/6);

    if(!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)){
      reseed();
    } else {
      x = clamp(x,-200,200);
      y = clamp(y,-200,200);
      z = clamp(z,-200,200);
    }
  }

  process(inputs, outputs, parameters){
    const out = outputs[0];
    if(!out || !out[0]) return true;
    const L = out[0], R = out[1] || null, n = L.length;

    const sT = parameters.sigma[0];
    const rT = parameters.rho[0];
    const bT = parameters.beta[0];
    const rateT = parameters.rate[0];
    const gT = parameters.gain[0];

    const slew = 0.12;
    this.sS += (sT - this.sS)*slew;
    this.rS += (rT - this.rS)*slew;
    this.bS += (bT - this.bS)*slew;
    this.rateS += (rateT - this.rateS)*slew;
    this.gS += (gT - this.gS)*slew;

    const sub = 32;
    const dt = clamp(this.rateS,0.0,10.0) * 30.0 / sampleRate / sub;

    let rmsAcc=0.0, peak=0.0;

    for(let i=0;i<n;i++){
      for(let s=0;s<sub;s++){
        this.rk4Step(this.sS, this.rS, this.bS, dt);
      }

      let raw = x*0.035 + y*0.02 + z*0.01;

      raw += (Math.random()-0.5) * 1e-12;

      const hp = raw - dcXPrev + 0.995*dcYPrev;
      dcXPrev = raw;
      dcYPrev = hp;

      let shaped = Math.tanh(hp);

      if (Math.abs(shaped) < 1e-20) shaped = 0.0;

      let v = shaped * this.gS * makeupEnv;

      L[i]=v; if(R) R[i]=v;
      rmsAcc += v*v;
      const a = Math.abs(v); if(a>peak) peak=a;
    }

    const rms = Math.sqrt(rmsAcc/n);
    const target = clamp(0.35/(rms+1e-6), 0.7, 6.0);
    makeupEnv += (target - makeupEnv)*0.08;

    if(rms < 1e-6 || peak < 1e-6){
      silentBlocks++;
      if(silentBlocks>=1){ reseed(); silentBlocks=0; }
    } else {
      silentBlocks=0;
    }

    return true;
  }
}

registerProcessor('chaos-osc-processor', ChaosOscProcessor);
