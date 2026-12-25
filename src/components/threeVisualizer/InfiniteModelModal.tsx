import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  Upload,
  Box,
  Layers,
  Dices,
  Globe,
  FileCode,
  Check,
  Search,
  X,
  Play,
  ArrowRight,
  Maximize2,
  Info,
  ExternalLink,
  Cpu,
  Rocket
} from 'lucide-react';
import { Topic3DModel, ModelArchetype } from '../../types';
import { CURATED_ACTUAL_MODELS, CuratedActualModel } from './actualModelLoader';

interface InfiniteModelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectInfiniteModel: (seed: string, topicName?: string) => void;
  onLoadActualFile: (file: File) => void;
  onLoadActualUrl: (url: string, name: string) => void;
  onSelectTopic: (topic: string, archetype?: ModelArchetype) => void;
  currentSeed?: string;
}

const ASTRONOMICAL_SEED_PRESETS = [
  { label: '10^38 User Universe', seed: '100000000000000000000000000000000000000', icon: '🌌' },
  { label: 'Hyperion Star-Cruiser', seed: '984719284719284719', icon: '🚀' },
  { label: 'Apex Cyber-Mech Mk-IX', seed: '7774201337999888', icon: '🤖' },
  { label: 'Dyson Stellar Sphere', seed: '3141592653589793238', icon: '⭐' },
  { label: 'Quantum Tokamak Fusion', seed: '2718281828459045235', icon: '⚛️' },
  { label: 'Bio-Organic Leviathan', seed: '1618033988749894848', icon: '🧬' },
  { label: '4D Hyper-Tesseract', seed: '9999999999999999999', icon: '🔮' },
  { label: 'Ancient Alien Stargate', seed: '8888888888888888888', icon: '🌀' }
];

export const InfiniteModelModal: React.FC<InfiniteModelModalProps> = ({
  isOpen,
  onClose,
  onSelectInfiniteModel,
  onLoadActualFile,
  onLoadActualUrl,
  onSelectTopic,
  currentSeed = '100000000000000000000000000000000000000'
}) => {
  const [activeTab, setActiveTab] = useState<'infinite' | 'upload' | 'curated'>('infinite');
  const [seedInput, setSeedInput] = useState<string>(currentSeed);
  const [modelUrlInput, setModelUrlInput] = useState<string>('');
  const [urlModelName, setUrlModelName] = useState<string>('');
  const [searchFilter, setSearchFilter] = useState<string>('');
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const generateRandomSeed = () => {
    // Generate an astronomical 38-digit number seed
    let s = '';
    for (let i = 0; i < 38; i++) {
      s += Math.floor(Math.random() * 10).toString();
    }
    setSeedInput(s);
  };

  const handleApplySeed = (seedToApply?: string) => {
    const s = seedToApply || seedInput.trim();
    if (!s) return;
    onSelectInfiniteModel(s);
    onClose();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      onLoadActualFile(files[0]);
      onClose();
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onLoadActualFile(e.dataTransfer.files[0]);
      onClose();
    }
  };

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modelUrlInput.trim()) return;
    const name = urlModelName.trim() || 'Custom 3D Asset';
    onLoadActualUrl(modelUrlInput.trim(), name);
    onClose();
  };

  const filteredCurated = CURATED_ACTUAL_MODELS.filter(
    (m) =>
      m.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
      m.category.toLowerCase().includes(searchFilter.toLowerCase()) ||
      m.description.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-neutral-950 border border-blue-500/40 rounded-2xl shadow-2xl shadow-blue-950/60 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Top Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-neutral-800 bg-gradient-to-r from-neutral-950 via-blue-950/30 to-neutral-950">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/30">
              <Sparkles size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white tracking-wide">
                  Parthos 3D Multiverse & Model Vault
                </h2>
                <span className="text-[10px] bg-blue-950 text-blue-300 border border-blue-700/50 px-2 py-0.5 rounded-full font-mono font-semibold">
                  10³⁸ MODELS
                </span>
              </div>
              <p className="text-xs text-neutral-400">
                Infinite procedural 3D model synthesizer and actual .glb / .gltf / .obj file loader.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-neutral-800 px-4 sm:px-6 bg-neutral-900/50 gap-2">
          <button
            onClick={() => setActiveTab('infinite')}
            className={`flex items-center gap-2 py-3 px-3 text-xs font-medium border-b-2 transition-colors ${
              activeTab === 'infinite'
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Dices size={15} />
            <span>10³⁸ Infinite Synthesizer</span>
          </button>

          <button
            onClick={() => setActiveTab('upload')}
            className={`flex items-center gap-2 py-3 px-3 text-xs font-medium border-b-2 transition-colors ${
              activeTab === 'upload'
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Upload size={15} />
            <span>Load Actual 3D File (.glb/.obj)</span>
          </button>

          <button
            onClick={() => setActiveTab('curated')}
            className={`flex items-center gap-2 py-3 px-3 text-xs font-medium border-b-2 transition-colors ${
              activeTab === 'curated'
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Box size={15} />
            <span>Curated Real 3D Library</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* TAB 1: INFINITE 10^38 SYNTHESIZER */}
          {activeTab === 'infinite' && (
            <div className="space-y-6">
              {/* Seed Control Box */}
              <div className="bg-neutral-900/70 border border-neutral-800 rounded-2xl p-4 sm:p-5 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
                  <Globe size={140} className="text-blue-500" />
                </div>

                <div className="relative z-10 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                        <Dices size={16} className="text-blue-400" />
                        <span>Deterministic Seed Engine (10³⁸ Combinations)</span>
                      </h3>
                      <p className="text-xs text-neutral-400">
                        Enter any numerical or text seed. Every seed synthesizes a completely unique 3D structure.
                      </p>
                    </div>

                    <button
                      onClick={generateRandomSeed}
                      className="flex items-center gap-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs px-3 py-1.5 rounded-xl border border-neutral-700 transition-colors w-fit"
                    >
                      <Dices size={13} className="text-yellow-400" />
                      <span>Randomize Astronomical Seed</span>
                    </button>
                  </div>

                  {/* Seed Input Form */}
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={seedInput}
                      onChange={(e) => setSeedInput(e.target.value)}
                      placeholder="Enter any seed (e.g. 100000000000000000000000000000000000000)..."
                      className="flex-1 bg-black/60 border border-neutral-700 rounded-xl px-3.5 py-2 text-xs font-mono text-cyan-300 placeholder-neutral-500 focus:outline-none focus:border-blue-500"
                    />

                    <button
                      onClick={() => handleApplySeed()}
                      className="bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-medium px-5 py-2 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30 transition-all shrink-0"
                    >
                      <Sparkles size={14} />
                      <span>Synthesize 3D Model</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Astronomical Seed Presets Grid */}
              <div>
                <h4 className="text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-3">
                  Astronomical Seed Presets
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {ASTRONOMICAL_SEED_PRESETS.map((preset) => (
                    <button
                      key={preset.seed}
                      onClick={() => {
                        setSeedInput(preset.seed);
                        handleApplySeed(preset.seed);
                      }}
                      className="flex flex-col text-left p-3 rounded-xl border border-neutral-800/80 bg-neutral-900/60 hover:bg-neutral-800/80 hover:border-blue-500/50 transition-all group"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-lg">{preset.icon}</span>
                        <ArrowRight size={13} className="text-neutral-500 group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all" />
                      </div>
                      <span className="text-xs font-medium text-white group-hover:text-blue-300">
                        {preset.label}
                      </span>
                      <span className="text-[10px] font-mono text-neutral-500 truncate mt-0.5">
                        Seed: {preset.seed}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Exploded Dissection Feature Information */}
              <div className="p-4 rounded-xl bg-blue-950/30 border border-blue-800/40 flex items-start gap-3">
                <Layers className="text-blue-400 shrink-0 mt-0.5" size={18} />
                <div className="text-xs text-neutral-300 space-y-1">
                  <span className="font-semibold text-white">Full Interactive 3D Dissection:</span>
                  <p className="text-neutral-400 leading-relaxed">
                    Every generated infinite model features articulate sub-assemblies. You can drag the
                    "Dissect / Explode" slider to separate the hull plates, internal cores, energy coils, and thrusters in real-time 3D.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: LOAD ACTUAL 3D FILE */}
          {activeTab === 'upload' && (
            <div className="space-y-6">
              {/* Drag and Drop Box */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingFile(true);
                }}
                onDragLeave={() => setIsDraggingFile(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-3 ${
                  isDraggingFile
                    ? 'border-blue-400 bg-blue-500/10 scale-[1.01]'
                    : 'border-neutral-800 hover:border-blue-500/60 bg-neutral-900/40 hover:bg-neutral-900/80'
                }`}
              >
                <div className="p-3.5 rounded-2xl bg-neutral-800 text-blue-400 border border-neutral-700">
                  <Upload size={24} />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-white">
                    Drag and drop your actual 3D model here
                  </h4>
                  <p className="text-xs text-neutral-400 mt-1">
                    Supports <span className="text-blue-300 font-mono">.GLB</span>,{' '}
                    <span className="text-blue-300 font-mono">.GLTF</span>,{' '}
                    <span className="text-blue-300 font-mono">.OBJ</span>, and{' '}
                    <span className="text-blue-300 font-mono">.STL</span> files
                  </p>
                </div>

                <div className="flex items-center gap-2 mt-2">
                  <span className="text-[11px] bg-neutral-800 text-neutral-300 px-3 py-1 rounded-lg border border-neutral-700">
                    Browse Local File
                  </span>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".glb,.gltf,.obj,.stl"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>

              {/* Or Load from Remote URL */}
              <div className="bg-neutral-900/60 border border-neutral-800 rounded-2xl p-4 sm:p-5">
                <h4 className="text-xs font-semibold text-white flex items-center gap-2 mb-2">
                  <Globe size={14} className="text-blue-400" />
                  <span>Load 3D Model from Web URL</span>
                </h4>
                <form onSubmit={handleUrlSubmit} className="space-y-3">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="url"
                      value={modelUrlInput}
                      onChange={(e) => setModelUrlInput(e.target.value)}
                      placeholder="https://example.com/models/spacecraft.glb"
                      className="flex-1 bg-black/60 border border-neutral-700 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-blue-500"
                    />
                    <input
                      type="text"
                      value={urlModelName}
                      onChange={(e) => setUrlModelName(e.target.value)}
                      placeholder="Model Name (optional)"
                      className="w-full sm:w-48 bg-black/60 border border-neutral-700 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-blue-500"
                    />
                    <button
                      type="submit"
                      disabled={!modelUrlInput.trim()}
                      className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-medium px-4 py-2 rounded-xl transition-colors shrink-0"
                    >
                      Load URL
                    </button>
                  </div>
                  <p className="text-[11px] text-neutral-500">
                    Direct public links to raw .glb, .gltf, or .obj files with CORS enabled.
                  </p>
                </form>
              </div>
            </div>
          )}

          {/* TAB 3: CURATED REAL 3D LIBRARY */}
          {activeTab === 'curated' && (
            <div className="space-y-4">
              {/* Search bar */}
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
                <input
                  type="text"
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  placeholder="Search real 3D models (Helmet, Truck, Camera, Lantern)..."
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Models Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredCurated.map((model) => (
                  <div
                    key={model.id}
                    className="p-3.5 rounded-xl border border-neutral-800 bg-neutral-900/60 hover:bg-neutral-800/80 hover:border-blue-500/50 transition-all flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-2xl">{model.thumbnail}</span>
                        <span className="text-[10px] font-mono uppercase bg-neutral-800 text-cyan-300 px-2 py-0.5 rounded border border-neutral-700">
                          {model.category}
                        </span>
                      </div>
                      <h4 className="text-xs font-semibold text-white">{model.name}</h4>
                      <p className="text-[11px] text-neutral-400 mt-1 line-clamp-2">
                        {model.description}
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        onLoadActualUrl(model.url, model.name);
                        onClose();
                      }}
                      className="w-full flex items-center justify-center gap-1.5 bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white border border-blue-500/40 py-1.5 rounded-lg text-xs font-medium transition-all"
                    >
                      <Play size={12} className="fill-current" />
                      <span>Inspect in 3D</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
