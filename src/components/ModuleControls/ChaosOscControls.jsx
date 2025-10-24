import React, { useEffect, useRef, useState } from 'react';
import OscilloscopeVisualizer from './OscilloscopeVisualizer.jsx';

const ChaosOscControls = ({ module, onParameterChange }) => {
  const [sigma, setSigma] = useState(module.getParameter('sigma'));
  const [rho, setRho] = useState(module.getParameter('rho'));
  const [beta, setBeta] = useState(module.getParameter('beta'));
  const [rate, setRate] = useState(module.getParameter('rate'));
  const [gain, setGain] = useState(module.getParameter('gain'));
  const [out, setOut] = useState(module.getParameter('outputLevel'));
  const [sigmaAmt, setSigmaAmt] = useState(module.getParameter('sigmaCvAmt') ?? 0);
  const [rhoAmt, setRhoAmt] = useState(module.getParameter('rhoCvAmt') ?? 0);
  const [betaAmt, setBetaAmt] = useState(module.getParameter('betaCvAmt') ?? 0);

  const pending = useRef({});
  const rafId = useRef(0);

  const flush = () => {
    const p = pending.current;
    pending.current = {};
    rafId.current = 0;
    for (const k of Object.keys(p)) onParameterChange(module.id, k, p[k]);
  };
  const schedule = (key, value) => {
    pending.current[key] = value;
    if (!rafId.current) rafId.current = requestAnimationFrame(flush);
  };
  useEffect(() => () => { if (rafId.current) cancelAnimationFrame(rafId.current); }, []);

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:12, padding:8 }}>
      <div style={{ border:'1px solid #4b5563', borderRadius:4, overflow:'hidden' }}>
        {module?.analyser && <OscilloscopeVisualizer analyserNode={module.analyser} canvasWidth={250} canvasHeight={100} />}
      </div>

      <LabeledSlider label="Sigma" min={6} max={14} step={0.1} value={sigma} onChange={(v)=>{ setSigma(v); schedule('sigma', v); }} />
      <LabeledSlider label="Rho"   min={18} max={40} step={0.1} value={rho}   onChange={(v)=>{ setRho(v); schedule('rho', v); }} />
      <LabeledSlider label="Beta"  min={1.5} max={3.2} step={0.001} value={beta} onChange={(v)=>{ setBeta(v); schedule('beta', v); }} />
      <LabeledSlider label="Rate"  min={0} max={10} step={0.01} value={rate} onChange={(v)=>{ setRate(v); schedule('rate', v); }} />
      <LabeledSlider label="Gain"  min={0} max={1} step={0.01} value={gain} onChange={(v)=>{ setGain(v); schedule('gain', v); }} />

      <hr style={{ margin:'8px 0', opacity:0.3 }} />

      <LabeledSlider label="Sigma CV Amt" min={-5} max={5} step={0.01} value={sigmaAmt}
        onChange={(v)=>{ setSigmaAmt(v); schedule('sigmaCvAmt', v); }} />
      <LabeledSlider label="Rho CV Amt"   min={-5} max={5} step={0.01} value={rhoAmt}
        onChange={(v)=>{ setRhoAmt(v); schedule('rhoCvAmt', v); }} />
      <LabeledSlider label="Beta CV Amt"  min={-5} max={5} step={0.01} value={betaAmt}
        onChange={(v)=>{ setBetaAmt(v); schedule('betaCvAmt', v); }} />

      <LabeledSlider label="Output" min={0} max={1} step={0.01} value={out} onChange={(v)=>{ setOut(v); schedule('outputLevel', v); }} />
    </div>
  );
};

const LabeledSlider = ({ label, min, max, step, value, onChange }) => (
  <div>
    <label style={{ display:'block', fontSize:12, color:'#4b5563', marginBottom:6, fontWeight:500 }}>{label}</label>
    <input type="range" min={min} max={max} step={step} value={value}
      onChange={(e)=>onChange(parseFloat(e.target.value))}
      style={{ width:'100%', height:8, background:'#d1d5db', borderRadius:8, appearance:'none', cursor:'pointer' }} />
    <div style={{ fontSize:12, textAlign:'center', color:'#6b7280', marginTop:4 }}>
      {Number.isFinite(value) ? value.toFixed(step < 0.01 ? 3 : (step < 0.1 ? 2 : 1)) : '—'}
    </div>
  </div>
);

export default ChaosOscControls;
