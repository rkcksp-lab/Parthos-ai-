import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Activity, Radio, Waves, Sparkles, Volume2, Sliders } from 'lucide-react';

export type WaveformStyle = 'radial' | 'ribbon' | 'cyber' | 'fusion';

interface MicWaveformVisualizerProps {
  analyser: AnalyserNode | null;
  isConnected: boolean;
  isConnecting: boolean;
  volume: number;
  buttonRadius?: number; // default ~48px (for 96px w-24 button)
  containerSize?: number; // default ~260px
}

interface Particle {
  angle: number;
  dist: number;
  speed: number;
  size: number;
  alpha: number;
  hue: number;
}

export const MicWaveformVisualizer: React.FC<MicWaveformVisualizerProps> = ({
  analyser,
  isConnected,
  isConnecting,
  volume,
  buttonRadius = 48,
  containerSize = 260,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [style, setStyle] = useState<WaveformStyle>('radial');
  const [boost, setBoost] = useState<number>(1.2);
  const [showStyleMenu, setShowStyleMenu] = useState(false);

  // Sound detection state
  const isSpeaking = isConnected && volume > 0.035;
  const smoothedVolumeRef = useRef<number>(0);
  const phaseRef = useRef<number>(0);
  const shockwavesRef = useRef<Array<{ radius: number; maxRadius: number; alpha: number; speed: number }>>([]);
  const particlesRef = useRef<Particle[]>([]);

  // Initialize particles once
  useEffect(() => {
    const particles: Particle[] = [];
    const count = 36;
    for (let i = 0; i < count; i++) {
      particles.push({
        angle: (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.2,
        dist: buttonRadius + Math.random() * 50,
        speed: 0.3 + Math.random() * 0.8,
        size: 1 + Math.random() * 2.2,
        alpha: 0.2 + Math.random() * 0.5,
        hue: 195 + Math.random() * 40, // cyan to blue
      });
    }
    particlesRef.current = particles;
  }, [buttonRadius]);

  // Main 60FPS Canvas Animation Loop
  useEffect(() => {
    let animationFrameId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Buffer arrays for AnalyserNode
    const fftSize = analyser ? analyser.fftSize : 256;
    const binCount = analyser ? analyser.frequencyBinCount : 128;
    const timeData = new Uint8Array(fftSize);
    const freqData = new Uint8Array(binCount);

    const render = () => {
      // Retina scaling
      const dpr = window.devicePixelRatio || 1;
      const width = containerSize;
      const height = containerSize;

      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const centerX = width / 2;
      const centerY = height / 2;

      // Extract real audio data if connected
      let currentRms = volume;
      if (analyser && isConnected) {
        try {
          analyser.getByteTimeDomainData(timeData);
          analyser.getByteFrequencyData(freqData);

          // Calculate instant energy
          let sum = 0;
          for (let i = 0; i < freqData.length; i++) {
            sum += freqData[i];
          }
          const avgFreq = sum / (freqData.length * 255);
          currentRms = Math.max(volume, avgFreq);
        } catch {
          // ignore transient analyser read errors
        }
      }

      // Smooth volume transition for natural organic fluid feel
      smoothedVolumeRef.current += (currentRms - smoothedVolumeRef.current) * 0.28;
      const v = Math.min(1.5, smoothedVolumeRef.current * boost);
      phaseRef.current += 0.03 + v * 0.08;
      const phase = phaseRef.current;

      // Trigger acoustic shockwave on voice surge
      if (isConnected && v > 0.32 && Math.random() < 0.22) {
        if (shockwavesRef.current.length < 4) {
          shockwavesRef.current.push({
            radius: buttonRadius + 4,
            maxRadius: buttonRadius + 65 + v * 30,
            alpha: 0.7,
            speed: 1.6 + v * 2.5,
          });
        }
      }

      // Render shockwaves
      if (isConnected) {
        for (let i = shockwavesRef.current.length - 1; i >= 0; i--) {
          const sw = shockwavesRef.current[i];
          sw.radius += sw.speed;
          sw.alpha *= 0.94;

          if (sw.radius >= sw.maxRadius || sw.alpha < 0.02) {
            shockwavesRef.current.splice(i, 1);
            continue;
          }

          ctx.beginPath();
          ctx.arc(centerX, centerY, sw.radius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(56, 189, 248, ${sw.alpha * 0.6})`;
          ctx.lineWidth = 1.5;
          ctx.shadowBlur = 8;
          ctx.shadowColor = 'rgba(56, 189, 248, 0.8)';
          ctx.stroke();
          ctx.shadowBlur = 0;
        }
      }

      // Render Active Waveforms based on chosen style
      if (isConnected || isConnecting) {
        // LAYER 1: Ambient or Speech-driven Glow Halo
        const glowRadius = buttonRadius + 14 + v * 24;
        const radialGlow = ctx.createRadialGradient(
          centerX,
          centerY,
          buttonRadius - 8,
          centerX,
          centerY,
          glowRadius
        );
        const glowAlpha = isConnected ? 0.15 + v * 0.45 : 0.12;
        radialGlow.addColorStop(0, `rgba(59, 130, 246, ${glowAlpha * 0.8})`);
        radialGlow.addColorStop(0.6, `rgba(56, 189, 248, ${glowAlpha * 0.5})`);
        radialGlow.addColorStop(1, 'rgba(147, 51, 234, 0)');

        ctx.beginPath();
        ctx.arc(centerX, centerY, glowRadius, 0, Math.PI * 2);
        ctx.fillStyle = radialGlow;
        ctx.fill();

        // LAYER 2: Waveform Visualizations
        if (style === 'radial' || style === 'fusion') {
          drawRadialEqualizer(ctx, centerX, centerY, buttonRadius, freqData, v, phase, isConnected);
        }

        if (style === 'ribbon' || style === 'fusion') {
          drawLiquidOscilloscope(ctx, centerX, centerY, buttonRadius, timeData, v, phase, isConnected);
        }

        if (style === 'cyber' || style === 'fusion') {
          drawCyberRings(ctx, centerX, centerY, buttonRadius, freqData, v, phase, isConnected);
        }

        // LAYER 3: Sound-Reactive Particle Embers
        drawParticles(ctx, centerX, centerY, buttonRadius, v, isConnected);
      } else {
        // Standby subtle target perimeter ring
        ctx.beginPath();
        ctx.arc(centerX, centerY, buttonRadius + 8, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
        ctx.setLineDash([4, 6]);
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.restore();
      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationFrameId);
  }, [analyser, isConnected, isConnecting, volume, style, boost, buttonRadius, containerSize]);

  // Visualizer 1: Radial 360-Degree Equalizer Bars
  const drawRadialEqualizer = (
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    freqData: Uint8Array,
    v: number,
    phase: number,
    connected: boolean
  ) => {
    const barsCount = 48;
    const innerRadius = r + 5;
    const maxBarLength = 48 * Math.max(0.3, boost);

    for (let i = 0; i < barsCount; i++) {
      const angle = (i / barsCount) * Math.PI * 2 - Math.PI / 2;

      // Symmetric mirroring so left and right look balanced and aesthetic
      const mirrorIndex = i < barsCount / 2 ? i : barsCount - i;
      const dataIndex = Math.floor((mirrorIndex / (barsCount / 2)) * (freqData.length * 0.6));
      const rawVal = connected && freqData.length > 0 ? freqData[dataIndex] / 255 : 0;

      // Idle wave modulation when not speaking
      const idleWave = Math.sin(phase * 1.5 + i * 0.35) * 0.12 + 0.14;
      const combined = connected ? Math.max(idleWave, rawVal * (0.8 + v * 1.2)) : idleWave;
      const barHeight = Math.max(3, combined * maxBarLength);

      const x1 = cx + Math.cos(angle) * innerRadius;
      const y1 = cy + Math.sin(angle) * innerRadius;
      const x2 = cx + Math.cos(angle) * (innerRadius + barHeight);
      const y2 = cy + Math.sin(angle) * (innerRadius + barHeight);

      // Color interpolation: Cyan -> Blue -> Neon Violet -> Gold on peaks
      let strokeColor = 'rgba(56, 189, 248, 0.55)';
      if (combined > 0.65) {
        strokeColor = 'rgba(244, 208, 63, 0.95)'; // Gold highlight on peak voice
      } else if (combined > 0.38) {
        strokeColor = 'rgba(168, 85, 247, 0.85)'; // Electric Purple
      } else if (combined > 0.18) {
        strokeColor = 'rgba(56, 189, 248, 0.75)'; // Vivid Cyan
      } else {
        strokeColor = 'rgba(59, 130, 246, 0.45)'; // Cobalt Blue
      }

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineWidth = combined > 0.35 ? 2.5 : 1.8;
      ctx.lineCap = 'round';
      ctx.strokeStyle = strokeColor;

      // Glow effect on active speech
      if (combined > 0.25) {
        ctx.shadowBlur = 6;
        ctx.shadowColor = strokeColor;
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
  };

  // Visualizer 2: Liquid Oscilloscope Spline Ribbon
  const drawLiquidOscilloscope = (
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    timeData: Uint8Array,
    v: number,
    phase: number,
    connected: boolean
  ) => {
    const pointsCount = 64;
    const baseRadius = r + 18 + v * 12;
    const points: Array<{ x: number; y: number }> = [];

    for (let i = 0; i < pointsCount; i++) {
      const angle = (i / pointsCount) * Math.PI * 2;
      const sampleIdx = Math.floor((i / pointsCount) * timeData.length);
      const rawSample = connected && timeData.length > 0 ? (timeData[sampleIdx] - 128) / 128 : 0;

      // Organic fluid breathing harmonics
      const harmonic1 = Math.sin(angle * 4 + phase) * (3 + v * 8);
      const harmonic2 = Math.cos(angle * 7 - phase * 1.4) * (2 + v * 6);
      const audioDisplacement = rawSample * (20 + v * 30);

      const rad = baseRadius + harmonic1 + harmonic2 + audioDisplacement;
      points.push({
        x: cx + Math.cos(angle) * rad,
        y: cy + Math.sin(angle) * rad,
      });
    }

    if (points.length < 3) return;

    // Draw primary glowing ribbon
    ctx.beginPath();
    ctx.moveTo((points[0].x + points[pointsCount - 1].x) / 2, (points[0].y + points[pointsCount - 1].y) / 2);

    for (let i = 0; i < pointsCount; i++) {
      const next = points[(i + 1) % pointsCount];
      const midX = (points[i].x + next.x) / 2;
      const midY = (points[i].y + next.y) / 2;
      ctx.quadraticCurveTo(points[i].x, points[i].y, midX, midY);
    }

    ctx.closePath();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = isSpeaking ? 'rgba(56, 189, 248, 0.95)' : 'rgba(59, 130, 246, 0.65)';
    ctx.shadowBlur = isSpeaking ? 12 : 6;
    ctx.shadowColor = 'rgba(56, 189, 248, 0.9)';
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Draw secondary trailing echo ribbon for holographic depth
    ctx.beginPath();
    const echoRadius = baseRadius + 8 + v * 6;
    for (let i = 0; i < pointsCount; i++) {
      const angle = (i / pointsCount) * Math.PI * 2;
      const echoDisplacement = Math.sin(angle * 3 - phase * 0.8) * (2 + v * 4);
      const x = cx + Math.cos(angle) * (echoRadius + echoDisplacement);
      const y = cy + Math.sin(angle) * (echoRadius + echoDisplacement);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 5]);
    ctx.strokeStyle = 'rgba(168, 85, 247, 0.4)';
    ctx.stroke();
    ctx.setLineDash([]);
  };

  // Visualizer 3: Cyber Matrix Tech Rings
  const drawCyberRings = (
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    freqData: Uint8Array,
    v: number,
    phase: number,
    connected: boolean
  ) => {
    // Rotating segment ring 1
    const ring1Radius = r + 15 + v * 10;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(phase * 0.4);

    const segments = 12;
    for (let i = 0; i < segments; i++) {
      const startAngle = (i / segments) * Math.PI * 2;
      const endAngle = startAngle + (Math.PI * 2) / segments * 0.55;
      ctx.beginPath();
      ctx.arc(0, 0, ring1Radius, startAngle, endAngle);
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(56, 189, 248, 0.7)' : 'rgba(168, 85, 247, 0.5)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();

    // Counter-rotating segment ring 2
    const ring2Radius = r + 32 + v * 16;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-phase * 0.6);

    const outerSegments = 8;
    for (let i = 0; i < outerSegments; i++) {
      const startAngle = (i / outerSegments) * Math.PI * 2;
      const endAngle = startAngle + (Math.PI * 2) / outerSegments * 0.35;
      ctx.beginPath();
      ctx.arc(0, 0, ring2Radius, startAngle, endAngle);
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.restore();

    // Frequency tick-marks at 4 compass cardinal points
    const cardinalAngles = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2];
    cardinalAngles.forEach((ang) => {
      const x1 = cx + Math.cos(ang) * (r + 4);
      const y1 = cy + Math.sin(ang) * (r + 4);
      const x2 = cx + Math.cos(ang) * (r + 14 + v * 14);
      const y2 = cy + Math.sin(ang) * (r + 14 + v * 14);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.stroke();
    });
  };

  // Sound-Reactive Particle Embers
  const drawParticles = (
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    v: number,
    connected: boolean
  ) => {
    const particles = particlesRef.current;
    const maxDist = r + 60 + v * 25;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      // When user speaks, particles move faster and burst outward
      const speedMultiplier = connected ? 1 + v * 3.5 : 0.4;
      p.dist += p.speed * speedMultiplier;

      // Recycle particles when they drift beyond outer perimeter
      if (p.dist > maxDist) {
        p.dist = r + 6 + Math.random() * 8;
        p.angle = Math.random() * Math.PI * 2;
      }

      const x = cx + Math.cos(p.angle) * p.dist;
      const y = cy + Math.sin(p.angle) * p.dist;
      const lifeFraction = (p.dist - r) / (maxDist - r);
      const alpha = Math.max(0, (1 - lifeFraction) * (p.alpha + v * 0.5));

      ctx.beginPath();
      ctx.arc(x, y, p.size * (1 + v * 0.6), 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${p.hue}, 90%, 65%, ${alpha})`;
      ctx.fill();
    }
  };

  return (
    <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
      {/* 60FPS Reactive Waveform Canvas */}
      <canvas
        ref={canvasRef}
        style={{ width: containerSize, height: containerSize }}
        className="w-full h-full object-contain pointer-events-none z-0"
      />

      {/* Floating HUD Indicator & Waveform Mode Switcher */}
      <div className="absolute -bottom-8 sm:-bottom-9 left-1/2 -translate-x-1/2 flex items-center gap-2 pointer-events-auto z-20">
        <AnimatePresence mode="wait">
          {isConnected ? (
            <motion.div
              key="connected-badge"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className={`flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-mono border backdrop-blur-md transition-all shadow-md ${
                isSpeaking
                  ? 'bg-blue-950/90 text-cyan-300 border-cyan-400/60 shadow-cyan-900/40 ring-1 ring-cyan-400/40'
                  : 'bg-neutral-900/80 text-neutral-400 border-neutral-800 shadow-black/40'
              }`}
            >
              <span className="relative flex h-2 w-2">
                <span
                  className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    isSpeaking ? 'bg-cyan-400' : 'bg-blue-400'
                  }`}
                ></span>
                <span
                  className={`relative inline-flex rounded-full h-2 w-2 ${
                    isSpeaking ? 'bg-cyan-400' : 'bg-blue-500'
                  }`}
                ></span>
              </span>

              <span className="font-semibold tracking-wide">
                {isSpeaking ? 'LIVE VOICE DETECTED' : 'LISTENING'}
              </span>

              {/* Real-time speech intensity bar */}
              <div className="w-12 h-1.5 bg-neutral-800 rounded-full overflow-hidden flex items-center">
                <motion.div
                  className="h-full bg-gradient-to-r from-blue-500 via-cyan-400 to-purple-400 rounded-full"
                  style={{ width: `${Math.min(100, Math.max(6, volume * 150))}%` }}
                />
              </div>

              {/* Quick style switcher trigger */}
              <button
                onClick={() => setShowStyleMenu(!showStyleMenu)}
                className="hover:text-white transition-colors ml-0.5 text-neutral-400"
                title="Change Waveform Visualizer Style"
              >
                <Sliders size={12} />
              </button>
            </motion.div>
          ) : isConnecting ? (
            <motion.div
              key="connecting-badge"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono bg-yellow-950/80 text-yellow-300 border border-yellow-700/50 backdrop-blur-md"
            >
              <Radio size={12} className="animate-spin text-yellow-400" />
              <span>SYNCING NEURAL LINK...</span>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {/* Waveform Style Selector Flyout Menu */}
      <AnimatePresence>
        {showStyleMenu && isConnected && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-neutral-900/95 border border-neutral-700/80 rounded-2xl p-2.5 shadow-2xl backdrop-blur-xl pointer-events-auto z-40 min-w-[210px]"
          >
            <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-neutral-800 text-[10px] uppercase font-mono text-neutral-400">
              <span className="flex items-center gap-1">
                <Waves size={12} className="text-cyan-400" /> Waveform Matrix
              </span>
              <button
                onClick={() => setShowStyleMenu(false)}
                className="text-neutral-500 hover:text-white text-xs px-1"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5 mb-2">
              {[
                { id: 'radial', label: 'Radial Pulse', icon: Radio },
                { id: 'ribbon', label: 'Liquid Wave', icon: Waves },
                { id: 'cyber', label: 'Cyber Ring', icon: Activity },
                { id: 'fusion', label: 'Full Fusion', icon: Sparkles },
              ].map((item) => {
                const Icon = item.icon;
                const isSelected = style === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setStyle(item.id as WaveformStyle);
                      setShowStyleMenu(false);
                    }}
                    className={`flex items-center gap-1.5 px-2 py-1.5 rounded-xl text-[11px] font-medium border text-left transition-all ${
                      isSelected
                        ? 'bg-blue-600/30 border-blue-500/80 text-cyan-300'
                        : 'bg-neutral-800/60 border-neutral-700/40 text-neutral-300 hover:bg-neutral-800'
                    }`}
                  >
                    <Icon size={12} className={isSelected ? 'text-cyan-400' : 'text-neutral-400'} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Sensitivity multiplier */}
            <div className="pt-1.5 border-t border-neutral-800/80 flex items-center justify-between text-[10px] text-neutral-400 font-mono">
              <span className="flex items-center gap-1">
                <Volume2 size={10} /> Gain Boost:
              </span>
              <div className="flex items-center gap-1">
                {[0.8, 1.2, 1.8].map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => setBoost(lvl)}
                    className={`px-1.5 py-0.5 rounded text-[10px] font-mono transition-colors ${
                      boost === lvl
                        ? 'bg-cyan-500 text-black font-bold'
                        : 'bg-neutral-800 text-neutral-400 hover:text-white'
                    }`}
                  >
                    {lvl}x
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
