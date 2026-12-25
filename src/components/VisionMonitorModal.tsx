import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Monitor,
  Camera,
  ScreenShare,
  ScreenShareOff,
  X,
  Radio,
  Eye,
  Sparkles,
  CameraOff,
  Maximize2,
  Minimize2,
  Copy,
  Check,
  Download,
  HelpCircle
} from 'lucide-react';

interface VisionMonitorModalProps {
  isOpen: boolean;
  onClose: () => void;
  videoSource: 'camera' | 'screen' | 'none';
  isScreenSharing: boolean;
  onStartScreenShare: () => void;
  onStopScreenShare: () => void;
  onSwitchToCamera: () => void;
  activeStream: MediaStream | null;
  cameraError: string | null;
  onAskParthos: (query: string) => void;
}

export const VisionMonitorModal: React.FC<VisionMonitorModalProps> = ({
  isOpen,
  onClose,
  videoSource,
  isScreenSharing,
  onStartScreenShare,
  onStopScreenShare,
  onSwitchToCamera,
  activeStream,
  cameraError,
  onAskParthos,
}) => {
  const modalVideoRef = useRef<HTMLVideoElement>(null);
  const [resolution, setResolution] = useState<{ width: number; height: number } | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [snapshotSuccess, setSnapshotSuccess] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);

  // Bind active stream to modal's video element
  useEffect(() => {
    if (modalVideoRef.current && activeStream) {
      modalVideoRef.current.srcObject = activeStream;
      const track = activeStream.getVideoTracks()[0];
      if (track) {
        const settings = track.getSettings();
        if (settings.width && settings.height) {
          setResolution({ width: settings.width, height: settings.height });
        }
      }
    }
  }, [activeStream, videoSource]);

  // Handle resolution update on loadedmetadata
  const handleLoadedMetadata = () => {
    if (modalVideoRef.current) {
      setResolution({
        width: modalVideoRef.current.videoWidth,
        height: modalVideoRef.current.videoHeight,
      });
    }
  };

  // Keyboard shortcut ESC to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isFullscreen) {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isFullscreen, onClose]);

  const handleTakeSnapshot = () => {
    if (!modalVideoRef.current) return;
    const v = modalVideoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = v.videoWidth || 1280;
    canvas.height = v.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      if (videoSource === 'camera') {
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `parthos_${videoSource}_snapshot_${Date.now()}.png`;
      a.click();
      setSnapshotSuccess(true);
      setTimeout(() => setSnapshotSuccess(false), 2500);
    }
  };

  const toggleFullscreen = () => {
    if (!modalRef.current) return;
    if (!document.fullscreenElement) {
      modalRef.current.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xl flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <motion.div
        ref={modalRef}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.2 }}
        className="relative w-full max-w-5xl bg-neutral-950 border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-neutral-800/80 bg-neutral-900/60 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              {isScreenSharing ? (
                <div className="p-2 rounded-xl bg-emerald-950/80 border border-emerald-800/80 text-emerald-400">
                  <Monitor size={18} />
                </div>
              ) : (
                <div className="p-2 rounded-xl bg-blue-950/80 border border-blue-800/80 text-blue-400">
                  <Camera size={18} />
                </div>
              )}
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold tracking-wide text-white">
                    {isScreenSharing ? 'Live Screen Share Feed' : 'Live Camera Vision'}
                  </h3>
                  <span className="flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800/80">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    LIVE
                  </span>
                </div>
                <p className="text-[11px] text-neutral-400 font-mono">
                  {isScreenSharing
                    ? 'Parthos AI is analyzing your shared screen'
                    : 'Parthos AI is viewing your camera environment'}
                </p>
              </div>
            </div>
          </div>

          {/* Quick source toggle and actions */}
          <div className="flex items-center gap-2">
            {isScreenSharing ? (
              <button
                onClick={onStopScreenShare}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-950/70 hover:bg-red-900/80 text-red-300 border border-red-800/80 text-xs font-medium transition-colors"
                title="Stop sharing screen"
              >
                <ScreenShareOff size={14} />
                <span>Stop Sharing</span>
              </button>
            ) : (
              <button
                onClick={onStartScreenShare}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-950/70 hover:bg-emerald-900/80 text-emerald-300 border border-emerald-800/80 text-xs font-medium transition-colors"
                title="Share your screen with Parthos"
              >
                <ScreenShare size={14} />
                <span>Share Screen</span>
              </button>
            )}

            {!isScreenSharing && (
              <button
                onClick={onSwitchToCamera}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-neutral-800 text-xs transition-colors"
              >
                <Camera size={14} />
                <span>Reset Cam</span>
              </button>
            )}

            <button
              onClick={handleTakeSnapshot}
              className="p-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-neutral-800 transition-colors"
              title="Save snapshot image"
            >
              {snapshotSuccess ? <Check size={16} className="text-emerald-400" /> : <Download size={16} />}
            </button>

            <button
              onClick={toggleFullscreen}
              className="p-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-neutral-800 transition-colors"
              title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
            >
              {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white border border-neutral-800 transition-colors"
              title="Close monitor"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Video Canvas / Screen Area */}
        <div className="relative flex-1 bg-black flex items-center justify-center min-h-[360px] sm:min-h-[480px] overflow-hidden">
          {cameraError && !isScreenSharing ? (
            <div className="flex flex-col items-center gap-3 text-neutral-500 p-8 text-center max-w-sm">
              <CameraOff size={40} className="text-neutral-600" />
              <p className="text-sm font-medium text-neutral-300">{cameraError}</p>
              <p className="text-xs text-neutral-500">
                You can still share your screen with Parthos by clicking the button below.
              </p>
              <button
                onClick={onStartScreenShare}
                className="mt-2 flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-900/30 transition-all"
              >
                <ScreenShare size={15} />
                <span>Share Screen Instead</span>
              </button>
            </div>
          ) : (
            <>
              <video
                ref={modalVideoRef}
                autoPlay
                playsInline
                muted
                onLoadedMetadata={handleLoadedMetadata}
                className={`w-full h-full object-contain max-h-[70vh] ${
                  videoSource === 'camera' ? 'transform -scale-x-100' : ''
                }`}
              />

              {/* Stream Telemetry HUD Overlay */}
              <div className="absolute top-4 left-4 flex flex-col gap-1.5 pointer-events-none">
                <div className="flex items-center gap-2 bg-black/70 backdrop-blur-md border border-neutral-800/80 px-2.5 py-1 rounded-lg text-[11px] font-mono text-neutral-300 shadow-md">
                  <Radio size={12} className="text-emerald-400 animate-pulse" />
                  <span>
                    SOURCE: <strong className="text-white uppercase">{videoSource}</strong>
                  </span>
                  {resolution && (
                    <span className="text-neutral-400">
                      • {resolution.width}×{resolution.height}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5 bg-black/70 backdrop-blur-md border border-neutral-800/80 px-2.5 py-0.5 rounded-lg text-[10px] font-mono text-neutral-400 shadow-md">
                  <span>AI FEED: 1 FPS ACTIVE</span>
                  <span className="text-cyan-400">• GEMINI LIVE VISION</span>
                </div>
              </div>

              {/* Watermark badge */}
              <div className="absolute bottom-4 right-4 pointer-events-none">
                <div className="flex items-center gap-1.5 bg-black/70 backdrop-blur-md border border-neutral-800/80 px-2.5 py-1 rounded-lg text-[10px] font-mono text-neutral-400">
                  <Sparkles size={11} className="text-blue-400" />
                  <span>PARTHOS NEURAL EYE</span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Quick Voice / Question Prompt Bar */}
        <div className="px-5 py-3 border-t border-neutral-800/80 bg-neutral-900/40 backdrop-blur-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-neutral-400">
            <HelpCircle size={14} className="text-blue-400 shrink-0" />
            <span>Ask Parthos about this screen:</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
            <button
              onClick={() => onAskParthos("What do you see on my screen? Please summarize it.")}
              className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-neutral-800/80 hover:bg-neutral-700 text-neutral-200 border border-neutral-700/60 transition-colors"
            >
              "Summarize this screen"
            </button>
            <button
              onClick={() => onAskParthos("Please review the code visible on my screen and check for bugs or improvements.")}
              className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-neutral-800/80 hover:bg-neutral-700 text-neutral-200 border border-neutral-700/60 transition-colors"
            >
              "Review this code"
            </button>
            <button
              onClick={() => onAskParthos("Explain the diagram or architecture on my screen in detail.")}
              className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-neutral-800/80 hover:bg-neutral-700 text-neutral-200 border border-neutral-700/60 transition-colors"
            >
              "Explain diagram"
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
