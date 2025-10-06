import React, { useRef, useEffect, useCallback } from 'react';

// Oscilloscope Visualizer Component
const OscilloscopeVisualizer = ({ analyserNode, canvasWidth = 200, canvasHeight = 100 }) => {
  const canvasRef = useRef(null);
  const animationFrameRef = useRef(null);
  
  // FIX: Add a conditional check to ensure analyserNode is not null or undefined
  if (!analyserNode) {
    return null; // Return nothing if the node isn't ready
  }

  // Re-initialize dataArray if fftSize changes (handled by module.setParameter)
  const dataArray = new Uint8Array(analyserNode.frequencyBinCount); 

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const canvasCtx = canvas.getContext('2d');

    // Get the current time domain data
    analyserNode.getByteTimeDomainData(dataArray);

    canvasCtx.clearRect(0, 0, canvasWidth, canvasHeight);
    canvasCtx.fillStyle = '#1f2937'; // Background color of the scope
    canvasCtx.fillRect(0, 0, canvasWidth, canvasHeight);

    canvasCtx.lineWidth = 2;
    canvasCtx.strokeStyle = '#22c55e'; // Green waveform color

    canvasCtx.beginPath();

    const sliceWidth = canvasWidth * 1.0 / analyserNode.frequencyBinCount;
    let x = 0;

    for(let i = 0; i < analyserNode.frequencyBinCount; i++) {
      const v = dataArray[i] / 128.0; // Data is 0-255, normalize to 0-2
      const y = v * canvasHeight / 2;

      if (i === 0) {
        canvasCtx.moveTo(x, y);
      } else {
        canvasCtx.lineTo(x, y);
      }

      x += sliceWidth;
    }

    canvasCtx.lineTo(canvasWidth, canvasHeight / 2); // Draw to the right edge
    canvasCtx.stroke();

    animationFrameRef.current = requestAnimationFrame(draw);
  }, [analyserNode, canvasWidth, canvasHeight, dataArray]); // Include dataArray in dependencies

  useEffect(() => {
    animationFrameRef.current = requestAnimationFrame(draw);

    // Cleanup: cancel the animation frame loop when component unmounts
    return () => {
      cancelAnimationFrame(animationFrameRef.current);
    };
  }, [draw]); // Rerun effect if 'draw' function changes

  return (
    <canvas 
        ref={canvasRef} 
        width={canvasWidth} 
        height={canvasHeight}
        style={{ display: 'block', borderRadius: '4px' }} // Basic styling for the canvas
    ></canvas>
  );
};

export default OscilloscopeVisualizer;
