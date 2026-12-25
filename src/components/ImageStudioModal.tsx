import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Sparkles, Loader2, Image as ImageIcon, Download, Wand2, Eye } from 'lucide-react';
import { GeneratedImage } from '../types';

interface ImageStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerate: (prompt: string, aspectRatio: string) => Promise<void>;
  isGenerating: boolean;
  generatedImages: GeneratedImage[];
  onSelectImage: (image: GeneratedImage) => void;
}

const ASPECT_RATIOS = [
  { label: '1:1 Square', value: '1:1' },
  { label: '16:9 Landscape', value: '16:9' },
  { label: '9:16 Portrait', value: '9:16' },
  { label: '4:3 Standard', value: '4:3' },
  { label: '3:4 Portrait', value: '3:4' },
];

const STYLE_PRESETS = [
  { label: 'Cinematic Photorealism', suffix: ', 8k resolution, cinematic lighting, photorealistic, octane render' },
  { label: 'Cyberpunk Neo-City', suffix: ', cyberpunk style, neon lights, volumetric fog, high tech aesthetic' },
  { label: 'Studio Anime', suffix: ', modern anime aesthetic, vibrant studio lighting, makoto shinkai style, detailed' },
  { label: '3D Pixar Character', suffix: ', 3D rendered character, pixar style, soft rim lighting, ultra detailed textures' },
  { label: 'Dark Fantasy Concept', suffix: ', dark fantasy concept art, atmospheric, moody lighting, intricate details' },
  { label: 'Minimalist Vector', suffix: ', minimalist modern vector art, clean lines, bold color palette, flat design' },
];

const SAMPLE_PROMPTS = [
  "A futuristic floating city at sunset with cascading sky waterfalls and flying vehicles",
  "A majestic cybernetic white tiger with glowing cyan circuitry in a bamboo forest",
  "An astronaut relaxing in a cozy mid-century modern cafe on Mars with starfield view",
  "A surreal glass biome floating in deep space filled with glowing bioluminescent flora",
];

export const ImageStudioModal: React.FC<ImageStudioModalProps> = ({
  isOpen,
  onClose,
  onGenerate,
  isGenerating,
  generatedImages,
  onSelectImage,
}) => {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [activeTab, setActiveTab] = useState<'create' | 'gallery'>('create');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isGenerating) return;
    setErrorMessage(null);
    try {
      await onGenerate(prompt, aspectRatio);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Image generation failed. Please try again.');
    }
  };

  const handleApplyPreset = (suffix: string) => {
    if (!prompt.trim()) {
      setPrompt(`A futuristic scene${suffix}`);
    } else {
      setPrompt((prev) => `${prev.trim()}${suffix}`);
    }
  };

  const handleApplySample = (sample: string) => {
    setPrompt(sample);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="relative bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl shadow-blue-950/40"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-800 bg-neutral-900/90">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-600/10 text-blue-400 border border-blue-500/20">
              <Sparkles size={20} />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white tracking-wide">Gemini Image Studio</h2>
              <p className="text-xs text-neutral-400">Generate stunning visuals with Gemini's image generation</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="bg-neutral-950 p-1 rounded-lg border border-neutral-800 flex text-xs">
              <button
                type="button"
                onClick={() => setActiveTab('create')}
                className={`px-3 py-1 rounded-md transition-colors ${
                  activeTab === 'create' ? 'bg-blue-600 text-white font-medium' : 'text-neutral-400 hover:text-white'
                }`}
              >
                Create
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('gallery')}
                className={`px-3 py-1 rounded-md transition-colors flex items-center gap-1.5 ${
                  activeTab === 'gallery' ? 'bg-blue-600 text-white font-medium' : 'text-neutral-400 hover:text-white'
                }`}
              >
                <span>Gallery</span>
                {generatedImages.length > 0 && (
                  <span className="bg-blue-400/20 text-blue-300 text-[10px] px-1.5 py-0.2 rounded-full">
                    {generatedImages.length}
                  </span>
                )}
              </button>
            </div>

            <button
              onClick={onClose}
              className="text-neutral-400 hover:text-white p-1.5 rounded-lg hover:bg-neutral-800 transition-colors ml-2"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {activeTab === 'create' ? (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Prompt input */}
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
                  <Wand2 size={14} className="text-blue-400" />
                  Image Description / Prompt
                </label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe what you want to visualize (e.g. A cyberpunk samurai in neon rain, photorealistic, 8k)..."
                  rows={3}
                  disabled={isGenerating}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-blue-500/80 focus:ring-1 focus:ring-blue-500/80 resize-none transition-all"
                />
              </div>

              {/* Sample ideas */}
              <div className="space-y-2">
                <span className="text-xs text-neutral-500">Quick Prompt Suggestions:</span>
                <div className="flex flex-wrap gap-1.5">
                  {SAMPLE_PROMPTS.map((sample, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleApplySample(sample)}
                      className="text-xs bg-neutral-950/80 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 hover:text-white px-2.5 py-1 rounded-lg transition-colors text-left truncate max-w-full"
                    >
                      {sample}
                    </button>
                  ))}
                </div>
              </div>

              {/* Style Presets */}
              <div className="space-y-2">
                <span className="text-xs text-neutral-500">Style Enhancers:</span>
                <div className="flex flex-wrap gap-1.5">
                  {STYLE_PRESETS.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleApplyPreset(preset.suffix)}
                      className="text-xs bg-blue-950/40 hover:bg-blue-900/60 border border-blue-800/40 text-blue-300 hover:text-blue-100 px-2.5 py-1 rounded-lg transition-colors"
                    >
                      + {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Aspect Ratio Picker */}
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  Aspect Ratio
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {ASPECT_RATIOS.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setAspectRatio(item.value)}
                      className={`text-xs px-3 py-2 rounded-xl border text-center transition-all ${
                        aspectRatio === item.value
                          ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-600/20 font-medium'
                          : 'bg-neutral-950 text-neutral-400 border-neutral-800 hover:border-neutral-700 hover:text-neutral-200'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {errorMessage && (
                <div className="p-3 rounded-xl bg-red-950/50 border border-red-800/60 text-xs text-red-200">
                  {errorMessage}
                </div>
              )}

              {/* Generate Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={!prompt.trim() || isGenerating}
                  className="w-full py-3.5 px-4 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-medium rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-blue-600/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 size={18} className="animate-spin text-white" />
                      <span>Generating with Gemini Imagen...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={18} />
                      <span>Generate Image</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            /* Gallery tab */
            <div className="space-y-4">
              {generatedImages.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-neutral-950 border border-neutral-800 flex items-center justify-center text-neutral-600 mb-3">
                    <ImageIcon size={32} />
                  </div>
                  <h3 className="text-sm font-medium text-neutral-300 mb-1">No images generated yet</h3>
                  <p className="text-xs text-neutral-500 max-w-xs mb-4">
                    Ask Parthos by voice ("Parthos, generate an image of...") or type a prompt in the Create tab!
                  </p>
                  <button
                    onClick={() => setActiveTab('create')}
                    className="text-xs bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                  >
                    Create Your First Image
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {generatedImages.map((img) => (
                    <div
                      key={img.id}
                      className="group relative rounded-xl overflow-hidden border border-neutral-800 bg-neutral-950 aspect-square hover:border-blue-500/50 transition-all cursor-pointer"
                      onClick={() => onSelectImage(img)}
                    >
                      <img
                        src={img.url}
                        alt={img.prompt}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-2.5 flex flex-col justify-between">
                        <span className="self-end text-[10px] bg-black/60 backdrop-blur-xs text-blue-300 px-1.5 py-0.5 rounded border border-neutral-700">
                          {img.aspectRatio}
                        </span>
                        <div>
                          <p className="text-[11px] text-neutral-200 line-clamp-2 leading-tight mb-1">
                            {img.prompt}
                          </p>
                          <div className="flex items-center gap-1 text-[10px] text-blue-400 font-medium">
                            <Eye size={12} />
                            <span>Click to view</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};
