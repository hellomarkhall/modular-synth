// =========================================================
// Performance Monitoring Utilities
// =========================================================

export class PerformanceMonitor {
  constructor() {
    this.metrics = new Map();
    this.isEnabled = process.env.NODE_ENV === 'development';
  }

  startTimer(name) {
    if (!this.isEnabled) return;
    this.metrics.set(name, performance.now());
  }

  endTimer(name) {
    if (!this.isEnabled) return;
    const startTime = this.metrics.get(name);
    if (startTime) {
      const duration = performance.now() - startTime;
      console.log(`⏱️ ${name}: ${duration.toFixed(2)}ms`);
      this.metrics.delete(name);
      return duration;
    }
  }

  measureAsync(name, asyncFn) {
    if (!this.isEnabled) return asyncFn();
    
    return new Promise(async (resolve, reject) => {
      this.startTimer(name);
      try {
        const result = await asyncFn();
        this.endTimer(name);
        resolve(result);
      } catch (error) {
        this.endTimer(name);
        reject(error);
      }
    });
  }

  logMemoryUsage() {
    if (!this.isEnabled || !performance.memory) return;
    
    const memory = performance.memory;
    console.log('🧠 Memory Usage:', {
      used: `${(memory.usedJSHeapSize / 1024 / 1024).toFixed(2)} MB`,
      total: `${(memory.totalJSHeapSize / 1024 / 1024).toFixed(2)} MB`,
      limit: `${(memory.jsHeapSizeLimit / 1024 / 1024).toFixed(2)} MB`
    });
  }

  monitorAudioContext(context) {
    if (!this.isEnabled || !context) return;
    
    const logStats = () => {
      console.log('🎵 Audio Context Stats:', {
        state: context.state,
        sampleRate: context.sampleRate,
        currentTime: context.currentTime.toFixed(2),
        baseLatency: context.baseLatency?.toFixed(4) || 'N/A',
        outputLatency: context.outputLatency?.toFixed(4) || 'N/A'
      });
    };

    // Log stats every 10 seconds
    const interval = setInterval(logStats, 10000);
    
    // Return cleanup function
    return () => clearInterval(interval);
  }
}

// Global instance
export const perfMonitor = new PerformanceMonitor();

// Utility functions
export const measureTime = (name, fn) => {
  perfMonitor.startTimer(name);
  const result = fn();
  perfMonitor.endTimer(name);
  return result;
};

export const measureTimeAsync = (name, asyncFn) => {
  return perfMonitor.measureAsync(name, asyncFn);
};