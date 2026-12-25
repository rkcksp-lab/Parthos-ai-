import React from 'react';
import { motion } from 'motion/react';
import { X, Download, Film, Sparkles, Play, Check, RefreshCw } from 'lucide-react';
import { RecordedVideo } from '../../types';

interface VideoPlayerModalProps {
  video: RecordedVideo | null;
  onClose: () => void;
  onRecordNew?: () => void;
}

export const VideoPlayerModal: React.FC<VideoPlayerModalProps> = ({ video, onClose, onRecordNew }) => {
  if (!video) return null;

  const handleDownload = () => {
    const a = document.createElement('a');
    a.href = video.url;
    a.download = `parthos-3d-visual-${video.topic.toLowerCase().replace(/\s+/g, '-')}.webm`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.92, opacity: 0 }}
        transition={{ type: 'spring', damping: 26, stiffness: 320 }}
        className="relative bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl shadow-blue-950/50"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-800 bg-neutral-900/90">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-600/20 text-blue-400 border border-blue-500/30">
              <Film size={18} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-white tracking-wide">3D Cinematic Video Visualization</h3>
                <span className="text-[10px] bg-blue-950 text-blue-300 border border-blue-800/40 px-2 py-0.5 rounded-full font-mono">
                  {video.durationSeconds}s WebM
                </span>
              </div>
              <p className="text-xs text-neutral-400">Topic: {video.topic}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-white p-1.5 rounded-lg hover:bg-neutral-800 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Video Player */}
        <div className="p-4 sm:p-6 flex-1 flex items-center justify-center bg-black/70 overflow-hidden relative">
          <div className="relative rounded-xl overflow-hidden border border-neutral-800 shadow-2xl max-h-[60vh] w-full flex items-center justify-center bg-neutral-950">
            <video
              src={video.url}
              controls
              autoPlay
              loop
              playsInline
              className="max-h-[60vh] w-full object-contain rounded-lg"
            />
            {/* Holographic Watermark Badge */}
            <div className="absolute top-3 left-3 pointer-events-none flex items-center gap-1.5 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-md border border-neutral-800 text-[11px] text-blue-400 font-mono">
              <Sparkles size={12} />
              <span>PARTHOS 3D VISION</span>
            </div>
          </div>
        </div>

        {/* Footer info & actions */}
        <div className="p-4 sm:p-5 border-t border-neutral-800 bg-neutral-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="text-xs text-neutral-400">
            Generated from real-time WebGL rendering with orbital camera path.
          </div>
          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            {onRecordNew && (
              <button
                onClick={() => {
                  onClose();
                  onRecordNew();
                }}
                className="flex items-center gap-1.5 text-xs bg-neutral-800 hover:bg-neutral-700 text-neutral-200 px-3 py-2 rounded-lg transition-colors border border-neutral-700"
              >
                <RefreshCw size={14} />
                <span>Re-Record</span>
              </button>
            )}
            <button
              onClick={handleDownload}
              className="flex items-center gap-1.5 text-xs bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-medium px-4 py-2 rounded-lg transition-colors shadow-lg shadow-blue-600/25"
            >
              <Download size={14} />
              <span>Download Video (.webm)</span>
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
