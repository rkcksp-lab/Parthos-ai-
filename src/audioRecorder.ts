import { downsampleBuffer, float32ArrayToBase64 } from './audioUtils';

export class AudioRecorder {
  private audioContext: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private processor: ScriptProcessorNode | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private analyser: AnalyserNode | null = null;

  async start(
    onData: (base64Audio: string) => void,
    onVolume?: (volume: number) => void,
    onWaveform?: (waveformData: Uint8Array, frequencyData: Uint8Array) => void
  ) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('MediaDevices API not supported in this browser.');
    }
    
    this.mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const inputSampleRate = this.audioContext.sampleRate;

    this.source = this.audioContext.createMediaStreamSource(this.mediaStream);

    // High-resolution AnalyserNode for real-time waveform & frequency visualization
    this.analyser = this.audioContext.createAnalyser();
    this.analyser.fftSize = 256; // 128 frequency bins, 256 time-domain samples
    this.analyser.smoothingTimeConstant = 0.65;
    this.source.connect(this.analyser);
    
    // ScriptProcessorNode is easiest to inline without an external worklet file
    this.processor = this.audioContext.createScriptProcessor(4096, 1, 1);

    this.processor.onaudioprocess = (e) => {
      const inputData = e.inputBuffer.getChannelData(0);
      
      // Calculate RMS volume
      if (onVolume) {
        let sum = 0;
        for (let i = 0; i < inputData.length; i++) {
          sum += inputData[i] * inputData[i];
        }
        const rms = Math.sqrt(sum / inputData.length);
        const volume = Math.min(1, rms * 12); // scale for visual responsiveness
        onVolume(volume);
      }

      if (onWaveform && this.analyser) {
        const timeData = new Uint8Array(this.analyser.fftSize);
        const freqData = new Uint8Array(this.analyser.frequencyBinCount);
        this.analyser.getByteTimeDomainData(timeData);
        this.analyser.getByteFrequencyData(freqData);
        onWaveform(timeData, freqData);
      }

      const downsampled = downsampleBuffer(inputData, inputSampleRate, 16000);
      const base64Audio = float32ArrayToBase64(downsampled);
      onData(base64Audio);
    };

    this.source.connect(this.processor);
    this.processor.connect(this.audioContext.destination);
  }

  getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }

  getAudioContext(): AudioContext | null {
    return this.audioContext;
  }

  stop() {
    if (this.analyser) {
      this.analyser.disconnect();
      this.analyser = null;
    }
    if (this.processor) {
      this.processor.disconnect();
      this.processor.onaudioprocess = null;
      this.processor = null;
    }
    if (this.source) {
      this.source.disconnect();
      this.source = null;
    }
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach(t => t.stop());
      this.mediaStream = null;
    }
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
  }
}
