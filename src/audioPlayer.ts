export class AudioPlayer {
  private audioContext: AudioContext | null = null;
  private isPlaying = false;
  private scheduledTime = 0;

  init() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({
        sampleRate: 24000,
      });
    }
  }

  playAudio(float32Data: Float32Array) {
    if (!this.audioContext) return;
    
    // Ensure we are playing at the correct time (gapless playback)
    const currentTime = this.audioContext.currentTime;
    if (this.scheduledTime < currentTime) {
      this.scheduledTime = currentTime;
    }

    const audioBuffer = this.audioContext.createBuffer(1, float32Data.length, 24000);
    audioBuffer.getChannelData(0).set(float32Data);

    const source = this.audioContext.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(this.audioContext.destination);
    source.start(this.scheduledTime);

    this.scheduledTime += audioBuffer.duration;
  }

  stop() {
    this.scheduledTime = 0;
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
  }

  resume() {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
  }
}
