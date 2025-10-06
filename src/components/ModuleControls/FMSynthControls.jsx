import React, { useState, useEffect } from 'react';
import OscilloscopeVisualizer from './OscilloscopeVisualizer.jsx';

const FMSynthControls = ({ module, onParameterChange }) => {
  const textColor = '#e5e7eb';
  const labelColor = '#9ca3af';
  const inputBg = '#374151';
  const inputBorder = '#4b5563';
  const sliderTrackBg = '#4b5563';
  const sliderFill = '#60a5fa';

  const getSliderStyle = (value, min, max) => ({
    width:'100%', height:'8px', borderRadius:'8px', appearance:'none', cursor:'pointer',
    backgroundColor: sliderTrackBg,
    background: `linear-gradient(to right, ${sliderFill} 0%, ${sliderFill} ${((value-min)/(max-min))*100}%, ${sliderTrackBg} ${((value-min)/(max-min))*100}%, ${sliderTrackBg} 100%)`
  });

  const [frequency, setFrequency] = useState(module.getParameter('frequency'));
  const [op1Ratio, setOp1Ratio] = useState(module.getParameter('op1Ratio'));
  const [op1Waveform, setOp1Waveform] = useState(module.getParameter('op1Waveform'));
  const [op2Ratio, setOp2Ratio] = useState(module.getParameter('op2Ratio'));
  const [op2Waveform, setOp2Waveform] = useState(module.getParameter('op2Waveform'));
  const [op2ModIndex, setOp2ModIndex] = useState(module.getParameter('op2ModIndex'));
  const [algorithm, setAlgorithm] = useState(module.getParameter('algorithm'));
  const [outputLevel, setOutputLevel] = useState(module.getParameter('outputLevel'));

  useEffect(() => {
    setFrequency(module.getParameter('frequency'));
    setOp1Ratio(module.getParameter('op1Ratio'));
    setOp1Waveform(module.getParameter('op1Waveform'));
    setOp2Ratio(module.getParameter('op2Ratio'));
    setOp2Waveform(module.getParameter('op2Waveform'));
    setOp2ModIndex(module.getParameter('op2ModIndex'));
    setAlgorithm(module.getParameter('algorithm'));
    setOutputLevel(module.getParameter('outputLevel'));
  }, [module]);

  return (
    <div style={{display:'flex', flexDirection:'column', gap:'16px', padding:'8px'}} onPointerDown={(e)=>e.stopPropagation()}>
      <div style={{ marginBottom:'16px', border:`1px solid ${inputBorder}`, borderRadius:'4px', overflow:'hidden' }}>
        {module && module.analyser && (<OscilloscopeVisualizer analyserNode={module.analyser} canvasWidth={250} canvasHeight={100} />)}
      </div>

      <div>
        <label style={{display:'block', fontSize:'0.75rem', color:labelColor, marginBottom:'8px', fontWeight:'500'}}>Carrier Frequency</label>
        <input type="range" min="20" max="2000" value={frequency}
          onChange={(e)=>{ const v=parseFloat(e.target.value); setFrequency(v); onParameterChange(module.id,'frequency',v); }}
          style={getSliderStyle(frequency,20,2000)} />
        <div style={{fontSize:'0.75rem', textAlign:'center', color:textColor, marginTop:'4px'}}>{Math.round(frequency)}Hz</div>
      </div>

      <div>
        <label style={{display:'block', fontSize:'0.75rem', color:labelColor, marginBottom:'8px', fontWeight:'500'}}>Op1 Ratio</label>
        <input type="range" min="0.1" max="16" step="0.1" value={op1Ratio}
          onChange={(e)=>{ const v=parseFloat(e.target.value); setOp1Ratio(v); onParameterChange(module.id,'op1Ratio',v); }}
          style={getSliderStyle(op1Ratio,0.1,16)} />
        <div style={{fontSize:'0.75rem', textAlign:'center', color:textColor, marginTop:'4px'}}>{op1Ratio.toFixed(2)}</div>
      </div>

      <div>
        <label style={{display:'block', fontSize:'0.75rem', color:labelColor, marginBottom:'8px', fontWeight:'500'}}>Op1 Waveform</label>
        <select value={op1Waveform} onChange={(e)=>{ setOp1Waveform(e.target.value); onParameterChange(module.id,'op1Waveform',e.target.value); }}
          style={{width:'100%', backgroundColor: inputBg, border:`1px solid ${inputBorder}`, fontSize:'0.75rem', borderRadius:'6px', padding:'8px 4px', color:textColor}}>
          <option value="sine">Sine</option>
          <option value="sawtooth">Sawtooth</option>
          <option value="square">Square</option>
          <option value="triangle">Triangle</option>
        </select>
      </div>

      <div>
        <label style={{display:'block', fontSize:'0.75rem', color:labelColor, marginBottom:'8px', fontWeight:'500'}}>Op2 Ratio</label>
        <input type="range" min="0.1" max="16" step="0.1" value={op2Ratio}
          onChange={(e)=>{ const v=parseFloat(e.target.value); setOp2Ratio(v); onParameterChange(module.id,'op2Ratio',v); }}
          style={getSliderStyle(op2Ratio,0.1,16)} />
        <div style={{fontSize:'0.75rem', textAlign:'center', color:textColor, marginTop:'4px'}}>{op2Ratio.toFixed(2)}</div>
      </div>

      <div>
        <label style={{display:'block', fontSize:'0.75rem', color:labelColor, marginBottom:'8px', fontWeight:'500'}}>Op2 Waveform</label>
        <select value={op2Waveform} onChange={(e)=>{ setOp2Waveform(e.target.value); onParameterChange(module.id,'op2Waveform',e.target.value); }}
          style={{width:'100%', backgroundColor: inputBg, border:`1px solid ${inputBorder}`, fontSize:'0.75rem', borderRadius:'6px', padding:'8px 4px', color:textColor}}>
          <option value="sine">Sine</option>
          <option value="sawtooth">Sawtooth</option>
          <option value="square">Square</option>
          <option value="triangle">Triangle</option>
        </select>
      </div>

      <div>
        <label style={{display:'block', fontSize:'0.75rem', color:labelColor, marginBottom:'8px', fontWeight:'500'}}>Op2 Mod Index</label>
        <input type="range" min="0" max="100" step="0.1" value={op2ModIndex}
          onChange={(e)=>{ const v=parseFloat(e.target.value); setOp2ModIndex(v); onParameterChange(module.id,'op2ModIndex',v); }}
          style={getSliderStyle(op2ModIndex,0,100)} />
        <div style={{fontSize:'0.75rem', textAlign:'center', color:textColor, marginTop:'4px'}}>{op2ModIndex.toFixed(1)}</div>
      </div>

      <div>
        <label style={{display:'block', fontSize:'0.75rem', color:labelColor, marginBottom:'8px', fontWeight:'500'}}>Algorithm</label>
        <select value={algorithm} onChange={(e)=>{ const v=e.target.value; setAlgorithm(v); onParameterChange(module.id,'algorithm',v); }}
          style={{width:'100%', backgroundColor: inputBg, border:`1px solid ${inputBorder}`, fontSize:'0.75rem', borderRadius:'6px', padding:'8px 4px', color:textColor}}>
          <option value="serial">Serial</option>
          <option value="parallel">Parallel</option>
          <option value="feedback">Feedback</option>
        </select>
      </div>

      <div style={{marginTop:'16px', borderTop:`1px solid ${inputBorder}`, paddingTop:'16px'}}>
        <label style={{display:'block', fontSize:'0.75rem', color:labelColor, marginBottom:'8px', fontWeight:'500'}}>Output Level</label>
        <input type="range" min="0" max="1" step="0.01" value={outputLevel}
          onChange={(e)=>{ const v=parseFloat(e.target.value); setOutputLevel(v); onParameterChange(module.id,'outputLevel',v); }}
          style={getSliderStyle(outputLevel,0,1)} />
        <div style={{fontSize:'0.75rem', textAlign:'center', color:textColor, marginTop:'4px'}}>{outputLevel.toFixed(2)}</div>
      </div>
    </div>
  );
};

export default FMSynthControls;
