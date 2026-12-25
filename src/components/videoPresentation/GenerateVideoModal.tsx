import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Film,
  Sparkles,
  Play,
  X,
  Clock,
  Sliders,
  Compass,
  Zap,
  CheckCircle2,
  Atom,
  Dna,
  Heart,
  Orbit,
  Cpu,
  Brain
} from 'lucide-react';
import { VideoPresentation, RecordedVideo } from '../../types';
import { generatePresentationStoryboard, renderPresentationVideo } from './videoGeneratorEngine';

interface GenerateVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPresentationReady: (presentation: VideoPresentation, videoUrl: string) => void;
  initialTopic?: string;
}

const PRESET_TOPICS = [
  { topic: "Event Horizon & Black Holes", icon: Orbit, label: "Black Holes", style: "cinematic" as const },
  { topic: "Molecular Architecture of DNA", icon: Dna, label: "DNA & Genetics", style: "documentary" as const },
  { topic: "Cardiac Hemodynamics & Heart Anatomy", icon: Heart, label: "Human Heart", style: "deep_explainer" as const },
  { topic: "Superconducting Quantum Qubits", icon: Cpu, label: "Quantum Computing", style: "cyberpunk" as const },
  { topic: "Synaptic Neural Networks of the Brain", icon: Brain, label: "Neural Brain", style: "deep_explainer" as const },
  { topic: "Atomic Orbitals & Electron Waves", icon: Atom, label: "Quantum Atom", style: "documentary" as const },
];

export const GenerateVideoModal: React.FC<GenerateVideoModalProps> = ({
  isOpen,
  onClose,
  onPresentationReady,
  initialTopic = ''
}) => {
  if (!isOpen) return null;

  const [topic, setTopic] = useState(initialTopic || "Event Horizon & Black Holes");
  const [style, setStyle] = useState<VideoPresentation['style']>('cinematic');
  const [durationPreset, setDurationPreset] = useState<'quick' | 'medium' | 'deep'>('medium');
  const [isGenerating, setIsGenerating] = useState(false);
  const [progressPercent, setProgressPercent] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');

  const handleStartGeneration = async () => {
    if (!topic.trim()) return;

    setIsGenerating(true);
    setProgressPercent(10);
    setStatusMessage("Composing presentation storyboard & narrative acts...");

    try {
      const durationMultiplier = durationPreset === 'quick' ? 0.75 : durationPreset === 'deep' ? 1.35 : 1.0;
      const storyboard = generatePresentationStoryboard(topic.trim(), style, durationMultiplier);

      setProgressPercent(25);
      setStatusMessage("Choreographing 3D orbital camera paths and visual assets...");

      // Render actual video stream with Web Audio & Three.js canvas capture
      const videoBlobUrl = await renderPresentationVideo(storyboard, (percent, msg) => {
        setProgressPercent(percent);
        setStatusMessage(msg);
      });

      storyboard.videoUrl = videoBlobUrl;

      // Close creator modal and trigger the presentation theater!
      setTimeout(() => {
        setIsGenerating(false);
        onPresentationReady(storyboard, videoBlobUrl);
      }, 500);

    } catch (err) {
      console.error("Video generation failed:", err);
      setIsGenerating(false);
      alert("Encountered an issue compiling the presentation video. Please try again.");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
      onClick={() => !isGenerating && onClose()}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="relative bg-neutral-950 border border-neutral-800 rounded-3xl p-6 sm:p-7 max-w-xl w-full shadow-2xl shadow-blue-950/40"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-5 pb-4 border-b border-neutral-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/30">
              <Film size={22} />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                Generate & Present Video
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-blue-950 text-blue-300 border border-blue-800/50">
                  AI Theater
                </span>
              </h2>
              <p className="text-xs text-neutral-400">
                Direct Parthos to compose a 3D cinematic video and present it live with voice narration.
              </p>
            </div>
          </div>

          {!isGenerating && (
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800 transition-colors"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Form Body or Loading Progress */}
        {isGenerating ? (
          <div className="py-8 flex flex-col items-center justify-center text-center">
            {/* Holographic Spinning Reel */}
            <div className="relative w-24 h-24 mb-6">
              <div className="absolute inset-0 rounded-full border-4 border-blue-500/20 border-t-blue-500 animate-spin" />
              <div className="absolute inset-3 rounded-full border-4 border-indigo-500/20 border-b-indigo-400 animate-spin [animation-direction:reverse]" />
              <div className="absolute inset-0 flex items-center justify-center text-blue-400">
                <Sparkles size={28} className="animate-pulse" />
              </div>
            </div>

            <h3 className="text-base font-semibold text-white mb-1.5">
              Directing & Rendering Presentation
            </h3>
            <p className="text-xs text-neutral-400 max-w-sm mb-5 h-8">
              {statusMessage || "Processing multi-scene composition..."}
            </p>

            {/* Progress Bar */}
            <div className="w-full bg-neutral-900 border border-neutral-800 rounded-full h-3 overflow-hidden mb-2">
              <div
                className="bg-gradient-to-r from-blue-600 via-cyan-500 to-indigo-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="flex justify-between w-full text-[11px] font-mono text-neutral-500">
              <span>Rendering 3D Stages</span>
              <span>{progressPercent}%</span>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Topic Input */}
            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1.5">
                Presentation Topic or Question
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g., The Physics of Black Holes, CRISPR, Turbofan Engines..."
                  className="w-full px-4 py-3 bg-neutral-900/90 border border-neutral-800 rounded-2xl text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                />
              </div>
            </div>

            {/* Quick Presets */}
            <div>
              <span className="block text-[11px] font-mono text-neutral-400 uppercase tracking-wider mb-2">
                Quick Topics
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {PRESET_TOPICS.map((preset) => {
                  const Icon = preset.icon;
                  const isSelected = topic === preset.topic;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setTopic(preset.topic);
                        setStyle(preset.style);
                      }}
                      className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs text-left transition-all ${
                        isSelected
                          ? 'bg-blue-600/20 border-blue-500/80 text-white shadow-sm'
                          : 'bg-neutral-900/60 border-neutral-800/80 text-neutral-300 hover:border-neutral-700'
                      }`}
                    >
                      <Icon size={14} className="text-blue-400 shrink-0" />
                      <span className="truncate">{preset.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Style Selector */}
            <div>
              <span className="block text-[11px] font-mono text-neutral-400 uppercase tracking-wider mb-2">
                Cinematic Style
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'cinematic', label: 'Cinematic IMAX', desc: 'Cosmic & sweeping' },
                  { id: 'documentary', label: 'Documentary', desc: 'Scientific & clean' },
                  { id: 'cyberpunk', label: 'Cyber Hologram', desc: 'Futuristic HUD' },
                  { id: 'deep_explainer', label: 'Deep Explainer', desc: 'Step-by-step' }
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStyle(s.id as any)}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      style === s.id
                        ? 'bg-blue-600/20 border-blue-500 text-white'
                        : 'bg-neutral-900/60 border-neutral-800 text-neutral-400 hover:border-neutral-700'
                    }`}
                  >
                    <div className="text-xs font-medium text-white">{s.label}</div>
                    <div className="text-[10px] text-neutral-400 truncate">{s.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Duration Selector */}
            <div>
              <span className="block text-[11px] font-mono text-neutral-400 uppercase tracking-wider mb-2">
                Presentation Length
              </span>
              <div className="flex gap-2">
                {[
                  { id: 'quick', label: '15s Teaser', count: '3 Acts' },
                  { id: 'medium', label: '20-25s Standard', count: '3 Acts' },
                  { id: 'deep', label: '30-35s Deep Dive', count: '4 Acts' }
                ].map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDurationPreset(d.id as any)}
                    className={`flex-1 p-2 rounded-xl border text-center transition-all ${
                      durationPreset === d.id
                        ? 'bg-blue-600/20 border-blue-500 text-white'
                        : 'bg-neutral-900/60 border-neutral-800 text-neutral-400'
                    }`}
                  >
                    <div className="text-xs font-medium">{d.label}</div>
                    <div className="text-[10px] text-neutral-500">{d.count}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-3 border-t border-neutral-800/80 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-xs font-medium text-neutral-400 hover:text-white transition-colors"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleStartGeneration}
                disabled={!topic.trim()}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white shadow-lg shadow-blue-600/30 transition-all active:scale-95 disabled:opacity-50"
              >
                <Sparkles size={15} />
                <span>Generate & Present Video</span>
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};
