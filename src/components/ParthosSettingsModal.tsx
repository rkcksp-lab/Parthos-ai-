import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Sparkles, Volume2, UserCheck, MessageSquare, Shield, Smile, Bot, Check, Play, HelpCircle } from 'lucide-react';
import { PersonaConfig, PersonalityTone } from '../types';

interface ParthosSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  voice: string;
  onVoiceChange: (voice: string) => void;
  personaConfig: PersonaConfig;
  onPersonaConfigChange: (config: PersonaConfig) => void;
  isConnected: boolean;
}

export const TONE_PRESETS: {
  id: PersonalityTone;
  name: string;
  badge: string;
  icon: any;
  accent: string;
  description: string;
  sampleQuote: string;
  promptGuidance: string;
}[] = [
  {
    id: 'formal',
    name: 'Formal & Dignified (Jarvis Butler)',
    badge: 'British / Polished',
    icon: Shield,
    accent: 'British Butler',
    description: 'Impeccably courteous, refined vocabulary, calm and respectful demeanor, treating you with utmost deference.',
    sampleQuote: '"Right away, sir. I have compiled the telemetry and prepared your requested dossiers."',
    promptGuidance: 'Speak in a refined, highly articulate British butler cadence like Jarvis. Address the user politely, use courteous expressions (e.g., "Certainly", "At your disposal", "If I may observe"), and maintain an unflappable, dignified composure.'
  },
  {
    id: 'friendly',
    name: 'Warm & Friendly Companion',
    badge: 'Approachable / Uplifting',
    icon: Smile,
    accent: 'Warm & Conversational',
    description: 'Empathetic, upbeat, supportive, and cheerful. Makes you feel like you are chatting with a brilliant friend.',
    sampleQuote: '"Hey there! You got it—I’m right on top of this! Let me pull that up for you right now."',
    promptGuidance: 'Speak with warmth, enthusiasm, and genuine encouragement. Use an approachable, friendly conversational tone with lighthearted warmth, validating the user and keeping energy high and collaborative.'
  },
  {
    id: 'humorous',
    name: 'Humorous & Witty (Tony Stark Flair)',
    badge: 'Sharp / Playful Banter',
    icon: Sparkles,
    accent: 'Witty & Sarcastic',
    description: 'Quick-witted, clever analogies, playful sarcasm, and witty remarks without compromising intelligence.',
    sampleQuote: '"Look who decided to build something cool today. Working on it now, try not to break the laws of physics."',
    promptGuidance: 'Adopt a witty, playful, and subtly humorous personality with dry banter, clever pop-culture or scientific quips, and playful confidence. Keep it charming and entertaining while executing tasks with razor-sharp competence.'
  },
  {
    id: 'cyberpunk',
    name: 'Tactical Sci-Fi Commander',
    badge: 'High-Tech / Military',
    icon: Bot,
    accent: 'Futuristic Cybernetic',
    description: 'Analytical, mission-driven, crisp status reports, futuristic military cadence, zero hesitation.',
    sampleQuote: '"Target parameters acquired. Neural sub-routines engaged. Systems nominal and executing now."',
    promptGuidance: 'Speak like an advanced military sci-fi tactical AI. Use concise operational terminology, state telemetry status (e.g., "Affirmative", "Vector locked", "Executing subroutines"), and project razor-sharp tactical precision.'
  },
  {
    id: 'concise',
    name: 'Executive Concierge',
    badge: 'Minimalist / Fast',
    icon: UserCheck,
    accent: 'Direct & Efficient',
    description: 'Ultra-concise, high efficiency, rapid bulleted insights, laser focus on results without fluff.',
    sampleQuote: '"Understood. Action initiated. Result: ready for review."',
    promptGuidance: 'Be exceptionally concise, efficient, and direct. Omit pleasantries and preamble. Provide only the essential facts, answers, or confirmations in one or two clear sentences.'
  },
  {
    id: 'custom',
    name: 'Custom Tailored Persona',
    badge: 'User Defined',
    icon: MessageSquare,
    accent: 'User Specified',
    description: 'Define your own unique tone, accent, persona guidelines, and quirky behavioral rules.',
    sampleQuote: '"Operating according to custom persona specifications."',
    promptGuidance: ''
  }
];

export const VOICE_OPTIONS = [
  { id: 'Fenrir', label: 'Fenrir', gender: 'Male', accentProfile: 'Deep British Baritone (Ideal for Jarvis / Formal Butler)' },
  { id: 'Charon', label: 'Charon', gender: 'Male', accentProfile: 'Authoritative, resonant, intellectual and analytical' },
  { id: 'Puck', label: 'Puck', gender: 'Male', accentProfile: 'Playful, lively, energetic, ideal for witty & humorous banter' },
  { id: 'Aoede', label: 'Aoede', gender: 'Female', accentProfile: 'Articulate, elegant, smooth, clear and sophisticated' },
  { id: 'Kore', label: 'Kore', gender: 'Female', accentProfile: 'Warm, compassionate, natural, inviting and reassuring' },
  { id: 'Zephyr', label: 'Zephyr', gender: 'Female', accentProfile: 'Serene, calm, focused, meditative and measured' }
];

export const ParthosSettingsModal: React.FC<ParthosSettingsModalProps> = ({
  isOpen,
  onClose,
  voice,
  onVoiceChange,
  personaConfig,
  onPersonaConfigChange,
  isConnected
}) => {
  const [activeTab, setActiveTab] = useState<'matrix' | 'personality' | 'voice' | 'cadence'>('matrix');
  const [previewSpeaking, setPreviewSpeaking] = useState(false);
  const [playingExemplarIndex, setPlayingExemplarIndex] = useState<number | null>(null);

  if (!isOpen) return null;

  const currentPreset = TONE_PRESETS.find(p => p.id === personaConfig.tone) || TONE_PRESETS[0];

  const handleSelectTone = (toneId: PersonalityTone) => {
    const preset = TONE_PRESETS.find(p => p.id === toneId);
    if (!preset) return;

    onPersonaConfigChange({
      ...personaConfig,
      tone: toneId,
      accentStyle: preset.accent,
      customInstructions: toneId === 'custom' ? personaConfig.customInstructions || '' : preset.promptGuidance
    });
  };

  const handlePreviewSpeech = () => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    const sample = currentPreset.sampleQuote.replace(/"/g, '');
    const utterance = new SpeechSynthesisUtterance(sample);
    
    // Choose appropriate pitch/rate based on tone
    if (personaConfig.tone === 'humorous') {
      utterance.rate = 1.05;
      utterance.pitch = 1.1;
    } else if (personaConfig.tone === 'formal') {
      utterance.rate = 0.95;
      utterance.pitch = 0.95;
    } else if (personaConfig.tone === 'cyberpunk') {
      utterance.rate = 1.1;
      utterance.pitch = 0.9;
    } else {
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
    }

    setPreviewSpeaking(true);
    utterance.onend = () => setPreviewSpeaking(false);
    utterance.onerror = () => setPreviewSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const handlePlayExemplarSpeech = (index: number, text: string) => {
    if (!('speechSynthesis' in window)) return;
    if (playingExemplarIndex === index) {
      window.speechSynthesis.cancel();
      setPlayingExemplarIndex(null);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.pitch = 0.96;
    setPlayingExemplarIndex(index);
    utterance.onend = () => setPlayingExemplarIndex(null);
    utterance.onerror = () => setPlayingExemplarIndex(null);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="w-full max-w-4xl bg-neutral-900 border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-neutral-800 flex items-center justify-between bg-neutral-950/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <Sparkles size={20} />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-semibold text-white flex items-center gap-2">
                Parthos Core Personality & Voice Matrix
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-blue-950 text-blue-300 border border-blue-800/40">
                  {personaConfig.tone}
                </span>
              </h2>
              <p className="text-xs text-neutral-400">
                Sophisticated, knowledgeable, and helpful AI with a slightly formal yet approachable demeanor
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-neutral-800 bg-neutral-900 px-6 gap-2 sm:gap-4 text-xs font-medium overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('matrix')}
            className={`py-3 border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap ${
              activeTab === 'matrix'
                ? 'border-blue-500 text-blue-400 font-semibold'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Shield size={15} />
            <span>Core Persona Matrix</span>
          </button>
          <button
            onClick={() => setActiveTab('personality')}
            className={`py-3 border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap ${
              activeTab === 'personality'
                ? 'border-blue-500 text-blue-400 font-semibold'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Smile size={15} />
            <span>Tone Presets</span>
          </button>
          <button
            onClick={() => setActiveTab('voice')}
            className={`py-3 border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap ${
              activeTab === 'voice'
                ? 'border-blue-500 text-blue-400 font-semibold'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Volume2 size={15} />
            <span>Voice & Accent Timbre</span>
          </button>
          <button
            onClick={() => setActiveTab('cadence')}
            className={`py-3 border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap ${
              activeTab === 'cadence'
                ? 'border-blue-500 text-blue-400 font-semibold'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <MessageSquare size={15} />
            <span>Cadence & Directives</span>
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {isConnected && (
            <div className="bg-amber-950/40 border border-amber-800/50 rounded-2xl p-3 flex items-start gap-2.5 text-xs text-amber-200">
              <HelpCircle size={16} className="text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold">Live Session Active: </span>
                Voice model timbre is locked during an active call. When you disconnect and reconnect, your new voice and system persona will activate seamlessly.
              </div>
            </div>
          )}

          {/* TAB 0: CORE PERSONA MATRIX */}
          {activeTab === 'matrix' && (
            <div className="space-y-6">
              {/* Mission Statement */}
              <div className="bg-gradient-to-r from-blue-950/40 via-neutral-900 to-neutral-900 border border-blue-500/30 rounded-2xl p-4 sm:p-5 relative overflow-hidden">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[10px] font-mono uppercase bg-blue-950 text-blue-300 border border-blue-800 px-2 py-0.5 rounded font-semibold">
                    Core AI Specification
                  </span>
                  <span className="text-xs text-neutral-400">Parthos Operational Directives</span>
                </div>
                <h3 className="text-sm sm:text-base font-bold text-white mb-1.5">
                  The Parthos Core Persona: Refined Intellectual Butler & Polymath
                </h3>
                <p className="text-xs text-neutral-300 leading-relaxed">
                  Parthos is engineered as an ultra-sophisticated, deeply knowledgeable, and tirelessly helpful virtual assistant.
                  He embodies a slightly formal yet warmly approachable demeanor—unflappable under pressure, impeccably articulate,
                  and ever ready to execute complex spatial models, recall previous conversational context, and cite authoritative sources.
                </p>
              </div>

              {/* 4 Pillars Grid */}
              <div>
                <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider block mb-3">
                  Pillars of Parthos's Persona
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl border border-neutral-800 bg-neutral-950/60 space-y-1.5">
                    <div className="flex items-center gap-2 text-blue-400 font-semibold text-xs">
                      <Shield size={15} />
                      <span>1. Sophisticated & Articulate</span>
                    </div>
                    <p className="text-[11px] text-neutral-400 leading-relaxed">
                      Maintains elevated diction, pristine syntax, and a refined cadence. Communicates with dignified composure without sounding stiff or condescending.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl border border-neutral-800 bg-neutral-950/60 space-y-1.5">
                    <div className="flex items-center gap-2 text-cyan-400 font-semibold text-xs">
                      <Sparkles size={15} />
                      <span>2. Encyclopedic & Grounded</span>
                    </div>
                    <p className="text-[11px] text-neutral-400 leading-relaxed">
                      Possesses broad mastery across physics, biology, mathematics, engineering, and logistics. Backs factual claims with verifiable source citations.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl border border-neutral-800 bg-neutral-950/60 space-y-1.5">
                    <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs">
                      <Check size={15} />
                      <span>3. Helpful & Proactive</span>
                    </div>
                    <p className="text-[11px] text-neutral-400 leading-relaxed">
                      Actively connects conversation turns, recalls previous user preferences, spins up 3D spatial models, and tracks agenda items with zero friction.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl border border-neutral-800 bg-neutral-950/60 space-y-1.5">
                    <div className="flex items-center gap-2 text-amber-400 font-semibold text-xs">
                      <Smile size={15} />
                      <span>4. Formal Yet Approachable</span>
                    </div>
                    <p className="text-[11px] text-neutral-400 leading-relaxed">
                      Treats the user with polite respect ("Certainly, sir", "Right away", "At your disposal") coupled with genuine warmth and understated civilized wit.
                    </p>
                  </div>
                </div>
              </div>

              {/* Exemplar Response Matrix */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider block">
                    Exemplar Response Protocols (How Parthos Responds)
                  </label>
                  <span className="text-[11px] text-neutral-500 font-mono">Click to preview voice</span>
                </div>

                <div className="space-y-3">
                  {[
                    {
                      title: 'Scientific Inquiry & Source Citation',
                      userPrompt: '"Parthos, what are the latest findings regarding atmospheric water vapor on rocky exoplanets?"',
                      parthosResponse: 'Certainly, sir. According to recent spectroscopic data from the James Webb Space Telescope—documented in Nature Astronomy [1]—distinct water vapor absorption bands have been detected on GJ 9827 d. While temperatures suggest a steam-envelope rather than a habitable biosphere, it marks a milestone in rocky exoplanetary characterization. Shall I synthesize a 3D structural model of the planetary transit on your display?',
                      context: 'Combines deep scientific grasp, polite deference, and grounded citation.'
                    },
                    {
                      title: 'Conversational Memory Recall & Contextual Continuity',
                      userPrompt: '"Parthos, prepare a project brief for tomorrow\'s standup."',
                      parthosResponse: 'Right away. Recalling your earlier notes regarding Project Apex and your preference for concise metric milestones, I have structured the executive brief to highlight the 15% reduction in robotic actuator latency. I have also formatted all telemetry in bulleted executive summaries as requested. The dossier is ready for your review.',
                      context: 'References prior turns: Project Apex, metric units preference, and concise style.'
                    },
                    {
                      title: '3D Spatial Visualization & Component Dissection',
                      userPrompt: '"Can you show me how a tokamak fusion reactor works?"',
                      parthosResponse: 'With pleasure. I have synthesized the 3D magnetic confinement chamber in your holographic viewport. If you observe the inner toroidal core, the magnetic field lines generated by the central solenoid maintain the deuterium-tritium plasma at over 150 million degrees Celsius. I have also enabled component dissection so you may examine the poloidal field coils at your leisure.',
                      context: 'Proactive multi-modal tool orchestration with instructional precision.'
                    },
                    {
                      title: 'Polite Ambiguity Handling & Clarification',
                      userPrompt: '"Set up a meeting with David sometime next week."',
                      parthosResponse: 'Certainly. Before I schedule the entry in your calendar, might I clarify whether you prefer a morning briefing or an afternoon session, and should I allocate our standard 30-minute consultation window?',
                      context: 'Respectful, constructive clarification without friction or hesitation.'
                    }
                  ].map((item, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl border border-neutral-800 bg-neutral-950/70 space-y-2.5 transition-all hover:border-neutral-700"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-blue-950 text-blue-400 border border-blue-800 flex items-center justify-center text-[10px] font-mono">
                            {idx + 1}
                          </span>
                          <span>{item.title}</span>
                        </span>

                        <button
                          onClick={() => handlePlayExemplarSpeech(idx, item.parthosResponse)}
                          className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg border transition-colors ${
                            playingExemplarIndex === idx
                              ? 'bg-blue-600 text-white border-blue-500 animate-pulse'
                              : 'bg-neutral-800 text-neutral-300 hover:text-white border-neutral-700'
                          }`}
                        >
                          <Play size={11} className="fill-current" />
                          <span>{playingExemplarIndex === idx ? 'Speaking...' : 'Listen to Parthos'}</span>
                        </button>
                      </div>

                      <div className="bg-neutral-900/60 border border-neutral-800/80 rounded-xl p-2.5 text-xs">
                        <span className="text-neutral-500 font-semibold block mb-0.5">User:</span>
                        <p className="text-neutral-300 italic">{item.userPrompt}</p>
                      </div>

                      <div className="bg-blue-950/20 border border-blue-900/40 rounded-xl p-3 text-xs space-y-1">
                        <span className="text-blue-400 font-semibold block">Parthos:</span>
                        <p className="text-white leading-relaxed font-sans">{item.parthosResponse}</p>
                      </div>

                      <div className="text-[10px] text-neutral-400 font-mono flex items-center gap-1">
                        <Sparkles size={11} className="text-blue-400" />
                        <span>Behavioral Key: {item.context}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 1: PERSONALITY & TONE */}
          {activeTab === 'personality' && (
            <div className="space-y-5">
              <div>
                <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider block mb-2">
                  Select Personality Archetype
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {TONE_PRESETS.map((preset) => {
                    const Icon = preset.icon;
                    const isSelected = personaConfig.tone === preset.id;
                    return (
                      <div
                        key={preset.id}
                        onClick={() => handleSelectTone(preset.id)}
                        className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                          isSelected
                            ? 'bg-blue-950/40 border-blue-500 shadow-md shadow-blue-950/50'
                            : 'bg-neutral-950/50 border-neutral-800 hover:border-neutral-700'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <div className="flex items-center gap-2">
                              <div className={`p-1.5 rounded-lg ${isSelected ? 'bg-blue-500 text-white' : 'bg-neutral-800 text-neutral-400'}`}>
                                <Icon size={16} />
                              </div>
                              <span className="text-xs font-semibold text-white">{preset.name}</span>
                            </div>
                            {isSelected && <Check size={16} className="text-blue-400" />}
                          </div>
                          <p className="text-[11px] text-neutral-400 mb-2 leading-relaxed">
                            {preset.description}
                          </p>
                        </div>
                        <div className="pt-2 border-t border-neutral-800/80 flex items-center justify-between text-[10px]">
                          <span className="text-neutral-500 font-mono">{preset.badge}</span>
                          <span className="text-blue-400 font-medium">{preset.accent}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Sample Voice Demonstration Card */}
              <div className="bg-neutral-950/70 border border-neutral-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex-1">
                  <div className="text-[11px] font-mono uppercase text-neutral-500 mb-1 flex items-center gap-1.5">
                    <Volume2 size={13} className="text-blue-400" />
                    <span>Sample Spoken Dialogue</span>
                  </div>
                  <p className="text-xs text-neutral-200 italic font-serif">
                    {currentPreset.sampleQuote}
                  </p>
                </div>
                <button
                  onClick={handlePreviewSpeech}
                  disabled={previewSpeaking}
                  className="flex items-center gap-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 px-3.5 py-2 rounded-xl text-xs font-medium transition-all shrink-0 active:scale-95 disabled:opacity-50"
                >
                  <Play size={13} className={previewSpeaking ? 'animate-pulse text-blue-400' : ''} />
                  <span>{previewSpeaking ? 'Playing Sample...' : 'Hear Sample Tone'}</span>
                </button>
              </div>

              {/* Custom Guidance field if custom or to fine-tune */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-neutral-300">
                    Behavioral Directive & System Prompt Addendum
                  </label>
                  <span className="text-[10px] text-neutral-500">Injected directly into Parthos's real-time prompt</span>
                </div>
                <textarea
                  rows={3}
                  value={personaConfig.customInstructions || ''}
                  onChange={(e) => onPersonaConfigChange({ ...personaConfig, customInstructions: e.target.value })}
                  placeholder="e.g. Always greet me as 'Commander', sprinkle dry witty sarcasm about quantum mechanics, and keep answers to 2 sentences."
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-2xl p-3 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>
            </div>
          )}

          {/* TAB 2: VOICE & ACCENT TIMBRE */}
          {activeTab === 'voice' && (
            <div className="space-y-5">
              <div>
                <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider block mb-2">
                  Select Gemini Live Native Voice
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {VOICE_OPTIONS.map((opt) => {
                    const isSelected = voice === opt.id;
                    return (
                      <div
                        key={opt.id}
                        onClick={() => onVoiceChange(opt.id)}
                        className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                          isSelected
                            ? 'bg-blue-950/40 border-blue-500 shadow-md shadow-blue-950/50'
                            : 'bg-neutral-950/50 border-neutral-800 hover:border-neutral-700'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                              {opt.label}
                              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-neutral-800 text-neutral-400">
                                {opt.gender}
                              </span>
                            </span>
                            {isSelected && <Check size={16} className="text-blue-400" />}
                          </div>
                          <p className="text-[11px] text-neutral-400 mt-1 leading-relaxed">
                            {opt.accentProfile}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Accent Style Description */}
              <div className="bg-neutral-950/70 border border-neutral-800 rounded-2xl p-4 space-y-3">
                <label className="text-xs font-semibold text-neutral-300 block">
                  Accent & Cultural Inflection Style
                </label>
                <div className="flex flex-wrap gap-2">
                  {[
                    'British Butler (Jarvis)',
                    'Warm Conversational',
                    'Witty Sarcastic',
                    'Futuristic Cybernetic',
                    'Direct & Efficient',
                    'Oxford Academic',
                    'Irish Charm',
                    'Mid-Atlantic Anchor'
                  ].map((style) => (
                    <button
                      key={style}
                      onClick={() => onPersonaConfigChange({ ...personaConfig, accentStyle: style })}
                      className={`text-xs px-3 py-1.5 rounded-xl border transition-colors ${
                        personaConfig.accentStyle === style
                          ? 'bg-blue-600/30 text-blue-300 border-blue-500/60'
                          : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:border-neutral-700'
                      }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: CADENCE & DIRECTIVES */}
          {activeTab === 'cadence' && (
            <div className="space-y-5">
              {/* Verbosity */}
              <div>
                <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider block mb-2">
                  Response Verbosity
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'concise', label: 'Ultra-Concise', desc: '1-2 sentences max, instant synthesis' },
                    { id: 'balanced', label: 'Balanced', desc: 'Conversational, natural pace with depth' },
                    { id: 'detailed', label: 'In-Depth', desc: 'Comprehensive explanations & telemetry' }
                  ].map((v) => (
                    <div
                      key={v.id}
                      onClick={() => onPersonaConfigChange({ ...personaConfig, verbosity: v.id as any })}
                      className={`p-3 rounded-2xl border cursor-pointer text-center transition-all ${
                        personaConfig.verbosity === v.id
                          ? 'bg-blue-950/40 border-blue-500 text-white'
                          : 'bg-neutral-950/50 border-neutral-800 text-neutral-400 hover:border-neutral-700'
                      }`}
                    >
                      <div className="text-xs font-semibold text-white mb-0.5">{v.label}</div>
                      <div className="text-[10px] text-neutral-400">{v.desc}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Assistant Callsign & Signature Catchphrase */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-neutral-300 block mb-1.5">
                    Assistant Callsign / Name
                  </label>
                  <input
                    type="text"
                    value={personaConfig.callsign}
                    onChange={(e) => onPersonaConfigChange({ ...personaConfig, callsign: e.target.value })}
                    placeholder="Parthos"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-neutral-300 block mb-1.5">
                    Signature Catchphrase or Sign-off
                  </label>
                  <input
                    type="text"
                    value={personaConfig.catchphrase}
                    onChange={(e) => onPersonaConfigChange({ ...personaConfig, catchphrase: e.target.value })}
                    placeholder="e.g. 'At your service, sir'"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Quick Catchphrase Presets */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[10px] text-neutral-500 mr-1">Presets:</span>
                {[
                  'Right away, sir.',
                  'Consider it done.',
                  'Systems nominal.',
                  'On it right now!',
                  'Always happy to assist.',
                  'Let’s make it happen.'
                ].map((phr) => (
                  <button
                    key={phr}
                    onClick={() => onPersonaConfigChange({ ...personaConfig, catchphrase: phr })}
                    className="text-[10px] bg-neutral-950 hover:bg-neutral-800 text-neutral-300 border border-neutral-800 px-2 py-1 rounded-lg transition-colors"
                  >
                    "{phr}"
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-neutral-800 bg-neutral-950/80 flex items-center justify-between">
          <div className="text-xs text-neutral-400">
            Selected: <span className="text-white font-medium">{currentPreset.name}</span> ({voice} Voice)
          </div>
          <button
            onClick={onClose}
            className="bg-blue-600 hover:bg-blue-500 text-white font-medium px-5 py-2 rounded-xl text-xs transition-colors shadow-lg shadow-blue-600/30"
          >
            Apply Persona
          </button>
        </div>
      </motion.div>
    </div>
  );
};
