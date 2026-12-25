import React from 'react';
import { motion } from 'motion/react';
import { X, Film, Play, Download, Trash2, Calendar, Clock, Sparkles } from 'lucide-react';
import { RecordedVideo } from '../../types';

interface VideoGalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
  videos: RecordedVideo[];
  onPlayVideo: (video: RecordedVideo) => void;
  onPresentVideo?: (video: RecordedVideo) => void;
  onOpenGenerator?: () => void;
  onDeleteVideo?: (id: string) => void;
}

export const VideoGalleryModal: React.FC<VideoGalleryModalProps> = ({
  isOpen,
  onClose,
  videos,
  onPlayVideo,
  onPresentVideo,
  onOpenGenerator,
  onDeleteVideo
}) => {
  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="relative bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden max-w-2xl w-full max-h-[88vh] flex flex-col shadow-2xl shadow-blue-950/40"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-800 bg-neutral-900/90">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-600/20 text-blue-400 border border-blue-500/30">
              <Film size={20} />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white tracking-wide">Video Visualizations & Presentations</h3>
              <p className="text-xs text-neutral-400">Cinematic video flythroughs & AI-narrated presentations</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onOpenGenerator && (
              <button
                onClick={() => {
                  onClose();
                  onOpenGenerator();
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white shadow-md transition-all"
              >
                <Sparkles size={13} />
                <span>Generate Video</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="text-neutral-400 hover:text-white p-1.5 rounded-lg hover:bg-neutral-800 transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {videos.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-16 h-16 rounded-2xl bg-neutral-950 border border-neutral-800 flex items-center justify-center text-neutral-600 mb-3">
                <Film size={32} />
              </div>
              <h4 className="text-sm font-medium text-neutral-300 mb-1">No videos recorded yet</h4>
              <p className="text-xs text-neutral-500 max-w-xs mb-4">
                Click "Present Video" on any 3D model or ask Parthos: "Parthos, generate a video on black holes and present it!"
              </p>
              {onOpenGenerator && (
                <button
                  onClick={() => {
                    onClose();
                    onOpenGenerator();
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/30"
                >
                  <Sparkles size={14} />
                  <span>Generate Video Presentation</span>
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {videos.map((vid) => (
                <div
                  key={vid.id}
                  className="group bg-neutral-950 border border-neutral-800 hover:border-blue-500/50 rounded-xl overflow-hidden p-3 flex flex-col justify-between transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-semibold text-white truncate">{vid.topic}</span>
                      <span className="text-[10px] bg-blue-950 text-blue-300 border border-blue-800/40 px-2 py-0.5 rounded-full font-mono shrink-0">
                        {vid.durationSeconds}s
                      </span>
                    </div>

                    {/* Mini video preview */}
                    <div
                      onClick={() => onPlayVideo(vid)}
                      className="relative rounded-lg overflow-hidden bg-black/60 aspect-video flex items-center justify-center cursor-pointer border border-neutral-800/60 group-hover:border-blue-500/30"
                    >
                      <video src={vid.url} className="w-full h-full object-cover" preload="metadata" />
                      <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 flex items-center justify-center transition-all">
                        <div className="w-10 h-10 rounded-full bg-blue-600/90 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                          <Play size={18} className="fill-current ml-0.5" />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-3 pt-2 border-t border-neutral-800/60">
                    {onPresentVideo ? (
                      <button
                        onClick={() => onPresentVideo(vid)}
                        className="flex items-center gap-1 text-[11px] text-blue-400 hover:text-blue-300 font-medium"
                        title="Open in Presentation Theater"
                      >
                        <Film size={12} />
                        <span>Present</span>
                      </button>
                    ) : (
                      <span className="text-[10px] text-neutral-500">
                        {new Date(vid.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    )}

                    <div className="flex items-center gap-2">
                      {onDeleteVideo && (
                        <button
                          onClick={() => onDeleteVideo(vid.id)}
                          className="p-1 text-neutral-500 hover:text-red-400 transition-colors"
                          title="Delete Video"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                      <a
                        href={vid.url}
                        download={`parthos-video-${vid.topic.toLowerCase().replace(/\s+/g, '-')}.webm`}
                        className="flex items-center gap-1 text-[11px] text-neutral-400 hover:text-white font-medium"
                      >
                        <Download size={12} />
                        <span>Download</span>
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};
