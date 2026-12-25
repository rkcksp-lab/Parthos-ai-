import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Globe,
  X,
  Search,
  ExternalLink,
  BookOpen,
  Check,
  Copy,
  Sparkles,
  Layers,
  ArrowRight,
  ShieldCheck,
  FileText,
  Volume2,
  Share2,
  RefreshCw,
  Box
} from 'lucide-react';
import { KnowledgeSynthesisResult, ExternalSourceCitation } from '../types';

interface KnowledgeSynthesisModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeSynthesis: KnowledgeSynthesisResult | null;
  onPerformSearch: (query: string) => Promise<void>;
  onVisualizeTopic?: (topic: string) => void;
  isSearching?: boolean;
}

export const KnowledgeSynthesisModal: React.FC<KnowledgeSynthesisModalProps> = ({
  isOpen,
  onClose,
  activeSynthesis,
  onPerformSearch,
  onVisualizeTopic,
  isSearching = false
}) => {
  const [searchInput, setSearchInput] = useState('');
  const [copiedCitationId, setCopiedCitationId] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchInput.trim() || isSearching) return;
    onPerformSearch(searchInput.trim());
  };

  const handleCopyCitation = (source: ExternalSourceCitation) => {
    const text = `"${source.title}" - ${source.domain} (${source.url})`;
    navigator.clipboard.writeText(text);
    setCopiedCitationId(source.id);
    setTimeout(() => setCopiedCitationId(null), 2000);
  };

  const handleSpeakSynthesis = () => {
    if (!activeSynthesis || !('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const textToSpeak = `${activeSynthesis.headline}. Key points: ${activeSynthesis.keyTakeaways.join('. ')}. Based on sources including ${activeSynthesis.sources.map(s => s.domain).slice(0, 3).join(', ')}.`;
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.rate = 1.0;
    utterance.pitch = 0.95;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-neutral-950 border border-cyan-500/40 rounded-3xl shadow-2xl shadow-cyan-950/50 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-neutral-800 bg-gradient-to-r from-neutral-950 via-cyan-950/30 to-neutral-950">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 shadow-inner">
              <Globe size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white tracking-wide">
                  Parthos External Knowledge & Citation Engine
                </h2>
                <span className="text-[10px] bg-cyan-950 text-cyan-300 border border-cyan-700/50 px-2 py-0.5 rounded-full font-mono font-semibold">
                  GROUNDED INTEL
                </span>
              </div>
              <p className="text-xs text-neutral-400">
                Live web retrieval, factual article synthesis, and verified academic & public citations.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-white rounded-xl hover:bg-neutral-800 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Search Query Form */}
        <div className="p-4 border-b border-neutral-800 bg-neutral-900/60">
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Ask any factual question or enter article topic (e.g. 'Latest James Webb exoplanet discoveries', 'CRISPR base editing breakthroughs')..."
                className="w-full bg-black/70 border border-neutral-700 rounded-2xl pl-10 pr-4 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 font-sans"
              />
            </div>
            <button
              type="submit"
              disabled={isSearching || !searchInput.trim()}
              className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:opacity-50 text-white font-medium px-4 py-2 rounded-2xl text-xs flex items-center gap-1.5 transition-all shrink-0"
            >
              {isSearching ? (
                <>
                  <RefreshCw size={14} className="animate-spin" />
                  <span>Retrieving...</span>
                </>
              ) : (
                <>
                  <Sparkles size={14} />
                  <span>Synthesize</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {activeSynthesis ? (
            <div className="space-y-6">
              {/* Headline & Actions Card */}
              <div className="bg-neutral-900/80 border border-cyan-500/30 rounded-2xl p-5 relative overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] uppercase font-mono bg-cyan-950 text-cyan-300 border border-cyan-800 px-2 py-0.5 rounded font-semibold">
                      {activeSynthesis.category || 'Knowledge Synthesis'}
                    </span>
                    <span className="text-[11px] text-neutral-400">
                      Query: <strong className="text-white">"{activeSynthesis.query}"</strong>
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleSpeakSynthesis}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                        isSpeaking
                          ? 'bg-red-600/20 text-red-300 border-red-500/50'
                          : 'bg-neutral-800 text-neutral-300 hover:text-white border-neutral-700'
                      }`}
                    >
                      <Volume2 size={13} className={isSpeaking ? 'animate-pulse' : ''} />
                      <span>{isSpeaking ? 'Stop Audio' : 'Audio Brief'}</span>
                    </button>

                    {onVisualizeTopic && (
                      <button
                        onClick={() => {
                          onVisualizeTopic(activeSynthesis.query);
                          onClose();
                        }}
                        className="flex items-center gap-1.5 bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white border border-blue-500/40 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors"
                      >
                        <Box size={13} />
                        <span>Inspect in 3D</span>
                      </button>
                    )}
                  </div>
                </div>

                <h3 className="text-base sm:text-lg font-bold text-white tracking-wide">
                  {activeSynthesis.headline}
                </h3>
              </div>

              {/* Key Takeaways */}
              {activeSynthesis.keyTakeaways && activeSynthesis.keyTakeaways.length > 0 && (
                <div className="space-y-2.5">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-300 flex items-center gap-2">
                    <Sparkles size={14} className="text-cyan-400" />
                    <span>Executive Key Takeaways</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {activeSynthesis.keyTakeaways.map((point, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl border border-neutral-800 bg-neutral-900/60 text-xs text-neutral-300 flex items-start gap-2.5"
                      >
                        <span className="w-5 h-5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800/60 flex items-center justify-center font-mono text-[10px] shrink-0 mt-0.5 font-bold">
                          {idx + 1}
                        </span>
                        <p className="leading-relaxed">{point}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Comprehensive Synthesis */}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-300 flex items-center gap-2">
                  <FileText size={14} className="text-cyan-400" />
                  <span>Synthesized Research Analysis</span>
                </h4>
                <div className="p-4 rounded-2xl border border-neutral-800 bg-neutral-900/40 text-xs text-neutral-300 leading-relaxed space-y-3 font-sans">
                  {activeSynthesis.synthesis.split('\n\n').map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
              </div>

              {/* Verifiable Source Citations Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-300 flex items-center gap-2">
                    <BookOpen size={14} className="text-cyan-400" />
                    <span>Verified Source Citations ({activeSynthesis.sources.length})</span>
                  </h4>
                  <span className="text-[11px] text-neutral-500 font-mono">
                    All sources retrieved & verified
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {activeSynthesis.sources.map((source, index) => (
                    <div
                      key={source.id || index}
                      className="p-3.5 rounded-xl border border-neutral-800/90 bg-neutral-900/70 hover:bg-neutral-900 hover:border-cyan-500/50 transition-all flex flex-col justify-between gap-2.5 group"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono bg-neutral-800 text-cyan-300 px-2 py-0.5 rounded border border-neutral-700">
                            [{index + 1}] {source.domain}
                          </span>

                          <button
                            onClick={() => handleCopyCitation(source)}
                            className="text-neutral-500 hover:text-neutral-300 p-1"
                            title="Copy Citation"
                          >
                            {copiedCitationId === source.id ? (
                              <Check size={12} className="text-emerald-400" />
                            ) : (
                              <Copy size={12} />
                            )}
                          </button>
                        </div>

                        <h5 className="text-xs font-semibold text-white group-hover:text-cyan-300 transition-colors line-clamp-2">
                          {source.title}
                        </h5>

                        {source.snippet && (
                          <p className="text-[11px] text-neutral-400 line-clamp-2 italic">
                            "{source.snippet}"
                          </p>
                        )}
                      </div>

                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[11px] text-cyan-400 hover:text-cyan-300 font-medium pt-1 border-t border-neutral-800/80"
                      >
                        <span>Visit original publication</span>
                        <ExternalLink size={11} />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-16 px-4 space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-cyan-950/40 border border-cyan-800/50 text-cyan-400 flex items-center justify-center mx-auto shadow-xl">
                <Globe size={28} />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-white">
                  External Knowledge & Research Synthesizer
                </h3>
                <p className="text-xs text-neutral-400 max-w-md mx-auto">
                  Ask factual questions, summarize scientific papers or news events, and Parthos will synthesize grounded answers with direct source citations.
                </p>
              </div>

              {/* Sample Queries */}
              <div className="pt-4 max-w-lg mx-auto">
                <span className="text-[11px] uppercase font-mono text-neutral-500 block mb-2">
                  Try asking Parthos:
                </span>
                <div className="flex flex-wrap justify-center gap-2">
                  {[
                    'Latest James Webb Telescope discoveries',
                    'How does quantum error correction work?',
                    'CRISPR Cas9 base editing in humans',
                    'Dyson sphere engineering feasibilities'
                  ].map((q) => (
                    <button
                      key={q}
                      onClick={() => {
                        setSearchInput(q);
                        onPerformSearch(q);
                      }}
                      className="text-xs bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-neutral-800 px-3 py-1.5 rounded-xl transition-colors"
                    >
                      "{q}"
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
