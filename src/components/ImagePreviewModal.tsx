import React from 'react';
import { motion } from 'motion/react';
import { X, Download, Copy, Check, Sparkles } from 'lucide-react';
import { GeneratedImage } from '../types';

interface ImagePreviewModalProps {
  image: GeneratedImage | null;
  onClose: () => void;
}

export const ImagePreviewModal: React.FC<ImagePreviewModalProps> = ({ image, onClose }) => {
  const [copied, setCopied] = React.useState(false);

  if (!image) return null;

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(image.prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const a = document.createElement('a');
    a.href = image.url;
    a.download = `parthos-generated-${image.id}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="relative bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl shadow-blue-950/40"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-800 bg-neutral-900/90">
          <div className="flex items-center gap-2 text-blue-400">
            <Sparkles size={18} />
            <span className="font-medium text-sm tracking-wide text-white">Gemini Generated Image</span>
            <span className="text-xs bg-blue-950/80 text-blue-300 border border-blue-800/40 px-2 py-0.5 rounded-full">
              {image.aspectRatio}
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-white p-1 rounded-lg hover:bg-neutral-800 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Image View */}
        <div className="p-4 flex-1 flex items-center justify-center bg-black/50 overflow-hidden min-h-[280px]">
          <img
            src={image.url}
            alt={image.prompt}
            referrerPolicy="no-referrer"
            className="max-h-[60vh] max-w-full rounded-lg object-contain shadow-lg border border-neutral-800/80"
          />
        </div>

        {/* Footer info & actions */}
        <div className="p-5 border-t border-neutral-800 bg-neutral-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex-1 pr-2">
            <p className="text-xs text-neutral-500 uppercase tracking-wider mb-1 font-medium">Prompt</p>
            <p className="text-sm text-neutral-300 line-clamp-2">{image.prompt}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleCopyPrompt}
              className="flex items-center gap-1.5 text-xs bg-neutral-800 hover:bg-neutral-700 text-neutral-200 px-3 py-2 rounded-lg transition-colors border border-neutral-700/50"
            >
              {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
              <span>{copied ? 'Copied' : 'Copy Prompt'}</span>
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center gap-1.5 text-xs bg-blue-600 hover:bg-blue-500 text-white font-medium px-4 py-2 rounded-lg transition-colors shadow-md shadow-blue-600/20"
            >
              <Download size={14} />
              <span>Download Image</span>
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
