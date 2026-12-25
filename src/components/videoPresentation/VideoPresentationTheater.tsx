import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'motion/react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Volume1,
  Maximize2,
  Minimize2,
  Download,
  Film,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  X,
  Radio,
  Layers,
  CheckCircle2,
  MessageSquare,
  Share2,
  RefreshCw,
  Music,
  Sliders,
  Disc3
} from 'lucide-react';
import { VideoPresentation, VideoScene, RecordedVideo } from '../../types';
import { build3DSceneForTopic, ModelBuildResult } from '../threeVisualizer/modelGenerator';
import { ambientMusicEngine, AmbientStyle, AMBIENT_STYLE_META } from './ambientMusicEngine';

interface VideoPresentationTheaterProps {
  presentation: VideoPresentation | null;
  videoUrl?: string | null;
  isOpen: boolean;
  onClose: () => void;
  onAskParthos?: (question: string) => void;
  onRegenerate?: () => void;
  onSaveToGallery?: (video: RecordedVideo) => void;
}

export const VideoPresentationTheater: React.FC<VideoPresentationTheaterProps> = ({
  presentation,
  videoUrl,
  isOpen,
  onClose,
  onAskParthos,
  onRegenerate,
  onSaveToGallery
}) => {
  if (!isOpen || !presentation) return null;

  const [currentSceneIdx, setCurrentSceneIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [playbackTime, setPlaybackTime] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [useVideoFile, setUseVideoFile] = useState<boolean>(!!videoUrl);
  const [spokenNarration, setSpokenNarration] = useState(true);

  // Ambient Background Music Layer States
  const [ambientVolume, setAmbientVolume] = useState<number>(0.35);
  const [isAmbientMuted, setIsAmbientMuted] = useState<boolean>(false);
  const [activeAmbientStyle, setActiveAmbientStyle] = useState<AmbientStyle>(
    (presentation.style as AmbientStyle) || 'cinematic'
  );
  const [isStyleDropdownOpen, setIsStyleDropdownOpen] = useState<boolean>(false);

  // References
  const theaterRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const speechUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Three.js References
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const currentBuildRef = useRef<ModelBuildResult | null>(null);
  const animFrameRef = useRef<number | null>(null);

  const currentScene: VideoScene = presentation.scenes[currentSceneIdx] || presentation.scenes[0];

  // Initialize Ambient Music Engine on load and stop on unmount
  useEffect(() => {
    const style = (presentation.style as AmbientStyle) || 'cinematic';
    setActiveAmbientStyle(style);
    ambientMusicEngine.start(style, isAmbientMuted ? 0 : ambientVolume);

    return () => {
      ambientMusicEngine.stop();
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [presentation.id]);

  // Sync ambient style changes
  useEffect(() => {
    ambientMusicEngine.setStyle(activeAmbientStyle);
  }, [activeAmbientStyle]);

  // Sync ambient volume & mute changes
  useEffect(() => {
    if (isAmbientMuted) {
      ambientMusicEngine.setVolume(0);
    } else {
      ambientMusicEngine.setVolume(ambientVolume);
    }
  }, [ambientVolume, isAmbientMuted]);

  // Sync play / pause with ambient music engine
  useEffect(() => {
    if (isPlaying) {
      ambientMusicEngine.resume();
    } else {
      ambientMusicEngine.pause();
    }
  }, [isPlaying]);

  // Speech Narration Synthesis for Parthos voice presentation with smart audio ducking
  const speakCurrentScene = (scene: VideoScene) => {
    if (!spokenNarration || isMuted) return;
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(scene.narration);
      utterance.rate = 1.0 * playbackSpeed;
      utterance.pitch = 0.95; // Authoritative tone for Parthos

      // Pick a clean English voice if available
      const voices = window.speechSynthesis.getVoices();
      const preferred = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Daniel')));
      if (preferred) utterance.voice = preferred;

      // Duck ambient background music when speech starts, restore on finish
      utterance.onstart = () => {
        ambientMusicEngine.duckForNarration(true);
      };
      utterance.onend = () => {
        ambientMusicEngine.duckForNarration(false);
      };
      utterance.onerror = () => {
        ambientMusicEngine.duckForNarration(false);
      };

      speechUtteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn("Speech synthesis unavailable:", e);
      ambientMusicEngine.duckForNarration(false);
    }
  };

  // Trigger speech on scene change
  useEffect(() => {
    if (isPlaying && spokenNarration) {
      speakCurrentScene(currentScene);
    } else {
      ambientMusicEngine.duckForNarration(false);
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    }
    return () => {
      ambientMusicEngine.duckForNarration(false);
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [currentSceneIdx, isPlaying, spokenNarration, isMuted]);

  // Three.js Scene Setup for Real-time 3D Presentation Canvas
  useEffect(() => {
    if (!canvasRef.current || useVideoFile) return;

    const canvas = canvasRef.current;
    const width = canvas.clientWidth || 800;
    const height = canvas.clientHeight || 450;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 3, 12);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    rendererRef.current = renderer;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0x38bdf8, 2.0);
    dirLight1.position.set(12, 16, 12);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x818cf8, 1.4);
    dirLight2.position.set(-12, -10, -12);
    scene.add(dirLight2);

    const pointLight = new THREE.PointLight(0x0284c7, 3.5, 25);
    pointLight.position.set(0, 0, -8);
    scene.add(pointLight);

    const grid = new THREE.GridHelper(24, 24, 0x1e293b, 0x0f172a);
    grid.position.y = -4.5;
    scene.add(grid);

    // Build model
    const buildResult = build3DSceneForTopic({
      id: 'theater-model',
      topic: presentation.topic,
      archetype: currentScene.archetype,
      details: presentation.title
    }, false);
    scene.add(buildResult.group);
    currentBuildRef.current = buildResult;

    let sceneClock = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animFrameRef.current = requestAnimationFrame(animate);

      const delta = clock.getDelta() * playbackSpeed;
      const elapsedTime = clock.getElapsedTime();

      if (isPlaying) {
        sceneClock += delta;
        setPlaybackTime(prev => {
          const next = prev + delta;
          // Check if scene duration elapsed
          const sceneDuration = currentScene.durationSeconds || 6;
          if (next >= sceneDuration) {
            // Next scene or loop
            if (currentSceneIdx < presentation.scenes.length - 1) {
              setCurrentSceneIdx(c => c + 1);
            } else {
              setCurrentSceneIdx(0); // loop back
            }
            return 0;
          }
          return next;
        });
      }

      // Camera motion choreography based on active scene
      const sceneProgress = Math.min(1, playbackTime / (currentScene.durationSeconds || 6));
      let azimuth = elapsedTime * 0.45;
      let polar = 1.15;
      let dist = 12.0;

      if (currentScene.cameraMotion === 'zoom_in') {
        dist = 14.0 - sceneProgress * 4.5;
        polar = 1.1 + Math.sin(sceneProgress * Math.PI) * 0.2;
      } else if (currentScene.cameraMotion === 'macro_dive') {
        dist = 11.0 - Math.sin(sceneProgress * Math.PI) * 4.0;
        azimuth = elapsedTime * 0.35 + sceneProgress * 0.9;
        polar = 1.0;
      } else if (currentScene.cameraMotion === 'spiral_elevation') {
        dist = 11.5;
        polar = 1.4 - sceneProgress * 0.6;
        azimuth = elapsedTime * 0.6;
      } else if (currentScene.cameraMotion === 'lateral_pan') {
        dist = 12.5;
        azimuth = 0.5 + (sceneProgress - 0.5) * 1.6;
        polar = 1.2;
      }

      const camX = dist * Math.sin(polar) * Math.sin(azimuth);
      const camY = dist * Math.cos(polar);
      const camZ = dist * Math.sin(polar) * Math.cos(azimuth);
      camera.position.set(camX, camY, camZ);
      camera.lookAt(0, 0, 0);

      if (currentBuildRef.current) {
        currentBuildRef.current.update(delta, elapsedTime);
      }

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!canvas || !renderer || !camera) return;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      renderer.dispose();
    };
  }, [presentation, currentSceneIdx, isPlaying, useVideoFile, playbackSpeed]);

  const handleNextScene = () => {
    if (currentSceneIdx < presentation.scenes.length - 1) {
      setCurrentSceneIdx(c => c + 1);
      setPlaybackTime(0);
    }
  };

  const handlePrevScene = () => {
    if (currentSceneIdx > 0) {
      setCurrentSceneIdx(c => c - 1);
      setPlaybackTime(0);
    }
  };

  const handleDownload = () => {
    if (videoUrl) {
      const a = document.createElement('a');
      a.href = videoUrl;
      a.download = `parthos-presentation-${presentation.topic.toLowerCase().replace(/\s+/g, '-')}.webm`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const handleAskAboutScene = () => {
    if (onAskParthos) {
      onAskParthos(`Explain more about ${currentScene.title} and ${currentScene.subtitle} in the context of ${presentation.topic}.`);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center p-2 sm:p-6"
      onClick={onClose}
    >
      <motion.div
        ref={theaterRef}
        initial={{ scale: 0.94, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.94, opacity: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className={`relative bg-neutral-950 border border-neutral-800 rounded-3xl overflow-hidden flex flex-col shadow-2xl shadow-blue-950/60 w-full ${
          isFullscreen ? 'fixed inset-2 h-[98vh] z-50' : 'max-w-5xl max-h-[94vh] h-[780px]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Holographic Presentation Bar */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-neutral-800/80 bg-neutral-900/80 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-600/20 text-blue-400 border border-blue-500/30">
              <Film size={18} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] bg-blue-950 text-blue-300 border border-blue-800/40 px-2 py-0.5 rounded-full font-mono flex items-center gap-1">
                  <Radio size={10} className="text-blue-400 animate-pulse" /> PRESENTING LIVE
                </span>
                <h3 className="text-sm font-semibold text-white tracking-wide truncate max-w-xs sm:max-w-md">
                  {presentation.title}
                </h3>
              </div>
              <p className="text-[11px] text-neutral-400 hidden sm:block truncate max-w-lg">
                {presentation.synopsis}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* View Mode Switcher (if video file exists) */}
            {videoUrl && (
              <button
                onClick={() => setUseVideoFile(!useVideoFile)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                  useVideoFile
                    ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-600/20'
                    : 'bg-neutral-900 text-neutral-300 border-neutral-800 hover:text-white'
                }`}
              >
                <Layers size={13} />
                <span>{useVideoFile ? 'Video Stream' : 'Live 3D Stage'}</span>
              </button>
            )}

            {/* Ambient Background Music Layer Controller & Volume Slider */}
            <div className="relative flex items-center gap-1.5 bg-neutral-950/80 border border-neutral-800/90 px-2.5 py-1.5 rounded-2xl shadow-inner">
              {/* Music Mute/Unmute Toggle */}
              <button
                onClick={() => setIsAmbientMuted(!isAmbientMuted)}
                className={`p-1 rounded-lg transition-colors ${
                  isAmbientMuted || ambientVolume === 0
                    ? 'text-red-400 hover:text-red-300'
                    : 'text-cyan-400 hover:text-cyan-300'
                }`}
                title={isAmbientMuted ? "Unmute Ambient Music" : "Mute Ambient Music"}
              >
                {isAmbientMuted || ambientVolume === 0 ? (
                  <VolumeX size={15} />
                ) : ambientVolume < 0.5 ? (
                  <Volume1 size={15} />
                ) : (
                  <Volume2 size={15} />
                )}
              </button>

              <div className="flex items-center gap-1.5">
                <Music
                  size={13}
                  className={`shrink-0 transition-transform ${
                    isAmbientMuted || !isPlaying
                      ? 'text-neutral-500'
                      : 'text-cyan-400 animate-pulse'
                  }`}
                />
                <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider hidden sm:inline">
                  BGM
                </span>

                {/* Volume Range Slider */}
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={isAmbientMuted ? 0 : ambientVolume}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setAmbientVolume(val);
                    if (isAmbientMuted && val > 0) setIsAmbientMuted(false);
                  }}
                  className="w-14 sm:w-20 h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-cyan-400 hover:accent-cyan-300 transition-all"
                  title={`Ambient Music Volume: ${Math.round((isAmbientMuted ? 0 : ambientVolume) * 100)}%`}
                />

                <span className="text-[10px] font-mono text-cyan-300 w-7 text-right">
                  {Math.round((isAmbientMuted ? 0 : ambientVolume) * 100)}%
                </span>
              </div>

              {/* Style Dropdown Trigger */}
              <div className="relative">
                <button
                  onClick={() => setIsStyleDropdownOpen(!isStyleDropdownOpen)}
                  className="flex items-center gap-1 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white px-2 py-0.5 rounded-lg border border-neutral-800 text-[10px] font-mono transition-colors"
                  title="Choose Cinematic Ambient Music Style"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                  <span className="hidden md:inline">{AMBIENT_STYLE_META[activeAmbientStyle]?.badge || 'Ambient'}</span>
                  <ChevronDown size={11} className="text-neutral-400" />
                </button>

                {/* Dropdown Menu */}
                {isStyleDropdownOpen && (
                  <div
                    className="absolute right-0 top-full mt-2 w-64 bg-neutral-950 border border-neutral-800 rounded-2xl shadow-2xl p-2 z-50 flex flex-col gap-1 backdrop-blur-2xl"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="px-2 py-1 text-[10px] font-mono text-neutral-400 uppercase border-b border-neutral-800/80 mb-0.5 flex items-center justify-between">
                      <span>Ambient Audio Style</span>
                      <span className="text-cyan-400">Adaptive</span>
                    </div>
                    {(Object.keys(AMBIENT_STYLE_META) as AmbientStyle[]).map((key) => {
                      const meta = AMBIENT_STYLE_META[key];
                      const isSelected = activeAmbientStyle === key;
                      return (
                        <button
                          key={key}
                          onClick={() => {
                            setActiveAmbientStyle(key);
                            setIsStyleDropdownOpen(false);
                          }}
                          className={`flex flex-col text-left px-2.5 py-1.5 rounded-xl transition-all text-xs ${
                            isSelected
                              ? 'bg-blue-600/25 border border-blue-500/50 text-white shadow-sm'
                              : 'hover:bg-neutral-900 text-neutral-300 border border-transparent'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-[11px] flex items-center gap-1.5">
                              <span className={`w-1.5 h-1.5 rounded-full bg-gradient-to-r ${meta.color}`} />
                              {meta.label}
                            </span>
                            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-neutral-900 text-cyan-300 border border-neutral-800">
                              {meta.tempoBpm} BPM
                            </span>
                          </div>
                          <span className="text-[10px] text-neutral-400 leading-tight mt-0.5">
                            {meta.description}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Parthos Voice Narration toggle */}
            <button
              onClick={() => {
                setSpokenNarration(!spokenNarration);
                if (spokenNarration && typeof window !== 'undefined' && window.speechSynthesis) {
                  window.speechSynthesis.cancel();
                }
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-2xl border text-xs transition-colors ${
                spokenNarration
                  ? 'bg-blue-600/20 text-blue-300 border-blue-500/50'
                  : 'bg-neutral-900 text-neutral-500 border-neutral-800'
              }`}
              title={spokenNarration ? "Parthos voice narration active" : "Voice narration muted"}
            >
              {spokenNarration ? <Volume2 size={15} /> : <VolumeX size={15} />}
              <span className="text-[10px] font-mono hidden sm:inline">VOICE</span>
            </button>

            {/* Fullscreen Toggle */}
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-2 rounded-xl bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800 transition-colors"
            >
              {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800 transition-colors ml-1"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Presentation Stage (Center) */}
        <div className="relative flex-1 bg-black flex items-center justify-center overflow-hidden">
          {/* Ambient Glow backing */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-950/30 via-black to-black pointer-events-none" />

          {useVideoFile && videoUrl ? (
            <video
              ref={videoRef}
              src={videoUrl}
              controls={false}
              autoPlay
              loop
              playsInline
              className="w-full h-full object-contain relative z-10"
            />
          ) : (
            <canvas
              ref={canvasRef}
              className="w-full h-full object-contain relative z-10 cursor-grab active:cursor-grabbing block"
            />
          )}

          {/* Holographic Watermark Badge */}
          <div className="absolute top-4 left-4 z-20 pointer-events-none flex items-center gap-1.5 bg-neutral-950/70 backdrop-blur-md px-3 py-1 rounded-xl border border-neutral-800 text-[11px] text-blue-400 font-mono shadow-lg">
            <Sparkles size={12} />
            <span>PARTHOS PRESENTATION ENGINE</span>
          </div>

          {/* Act Badge & Scene Teleprompter Overlay */}
          <div className="absolute top-4 right-4 z-20 pointer-events-none flex items-center gap-2">
            <div className="bg-neutral-950/80 backdrop-blur-md border border-neutral-800 px-3 py-1 rounded-xl text-xs font-mono text-neutral-300">
              ACT {currentScene.actNumber} OF {presentation.scenes.length}
            </div>
          </div>

          {/* Interactive Floating Teleprompter & Key Takeaways Card */}
          <div className="absolute bottom-6 left-4 right-4 sm:left-8 sm:right-8 z-20 pointer-events-auto">
            <motion.div
              key={currentScene.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="bg-neutral-900/90 backdrop-blur-xl border border-blue-500/40 rounded-2xl p-4 sm:p-5 shadow-2xl shadow-black/80"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2 pb-2 border-b border-neutral-800/80">
                <div>
                  <span className="text-[11px] font-mono text-blue-400 uppercase tracking-widest">
                    {currentScene.title}
                  </span>
                  <h4 className="text-sm sm:text-base font-semibold text-white">
                    {currentScene.subtitle}
                  </h4>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleAskAboutScene}
                    className="flex items-center gap-1.5 text-xs bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white border border-blue-500/40 px-3 py-1.5 rounded-xl transition-colors shrink-0"
                  >
                    <MessageSquare size={13} />
                    <span>Ask Parthos</span>
                  </button>
                </div>
              </div>

              {/* Spoken Narration Script Teleprompter */}
              <p className="text-xs sm:text-sm text-neutral-200 leading-relaxed font-sans mb-3">
                "{currentScene.narration}"
              </p>

              {/* Key Technical Bullets */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {currentScene.keyBullets.map((bullet, bIdx) => (
                  <div
                    key={bIdx}
                    className="flex items-center gap-1.5 text-[11px] text-neutral-300 bg-neutral-950/60 border border-neutral-800/80 px-2.5 py-1.5 rounded-lg"
                  >
                    <CheckCircle2 size={12} className="text-blue-400 shrink-0" />
                    <span className="truncate">{bullet}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Bottom Timeline, Chapter Strips, and Master Controls */}
        <div className="px-5 py-3.5 bg-neutral-900 border-t border-neutral-800/80 flex flex-col gap-3">
          {/* Chapter Timeline Navigation Strip */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {presentation.scenes.map((scene, sIdx) => (
              <button
                key={scene.id}
                onClick={() => {
                  setCurrentSceneIdx(sIdx);
                  setPlaybackTime(0);
                }}
                className={`flex-1 min-w-[140px] text-left p-2 rounded-xl border transition-all ${
                  currentSceneIdx === sIdx
                    ? 'bg-blue-600/20 border-blue-500/60 text-white shadow-md'
                    : 'bg-neutral-950/60 border-neutral-800 text-neutral-400 hover:border-neutral-700'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-mono text-blue-400 mb-0.5">
                  <span>ACT {scene.actNumber}</span>
                  <span>{scene.durationSeconds}s</span>
                </div>
                <div className="text-xs font-medium truncate">{scene.title.replace(/^Act [IVX]+:\s*/, '')}</div>
              </button>
            ))}
          </div>

          {/* Master Transport Controls */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrevScene}
                disabled={currentSceneIdx === 0}
                className="p-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white disabled:opacity-40 transition-colors"
                title="Previous Scene"
              >
                <ChevronLeft size={16} />
              </button>

              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="flex items-center justify-center w-10 h-10 rounded-xl bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/30 transition-transform active:scale-95"
              >
                {isPlaying ? <Pause size={18} /> : <Play size={18} className="fill-current ml-0.5" />}
              </button>

              <button
                onClick={handleNextScene}
                disabled={currentSceneIdx === presentation.scenes.length - 1}
                className="p-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white disabled:opacity-40 transition-colors"
                title="Next Scene"
              >
                <ChevronRight size={16} />
              </button>

              {/* Playback Speed selector */}
              <button
                onClick={() => {
                  const speeds = [1, 1.25, 1.5, 0.75];
                  const nextSpeed = speeds[(speeds.indexOf(playbackSpeed) + 1) % speeds.length];
                  setPlaybackSpeed(nextSpeed);
                }}
                className="px-2.5 py-1.5 rounded-xl bg-neutral-800 text-neutral-300 hover:text-white text-xs font-mono border border-neutral-700 transition-colors"
              >
                {playbackSpeed}x
              </button>
            </div>

            <div className="text-xs text-neutral-400 font-mono hidden md:flex items-center gap-2.5">
              <span>{presentation.totalDurationSeconds}s Total</span>
              <span className="text-neutral-600">•</span>
              <span className="flex items-center gap-1.5 text-cyan-400 bg-neutral-950/80 px-2.5 py-1 rounded-lg border border-neutral-800">
                <Music size={12} className={isAmbientMuted || !isPlaying ? "text-neutral-500" : "animate-pulse text-cyan-400"} />
                <span>Score: {AMBIENT_STYLE_META[activeAmbientStyle]?.label || presentation.style}</span>
              </span>
            </div>

            <div className="flex items-center gap-2">
              {onRegenerate && (
                <button
                  onClick={onRegenerate}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700 transition-colors"
                >
                  <RefreshCw size={13} />
                  <span className="hidden sm:inline">Re-Generate</span>
                </button>
              )}

              {videoUrl && (
                <button
                  onClick={handleDownload}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-medium bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white shadow-lg shadow-blue-600/20 transition-all"
                >
                  <Download size={13} />
                  <span>Download Video</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
