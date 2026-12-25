import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Brain,
  X,
  Plus,
  Trash2,
  Pin,
  PinOff,
  Search,
  Sparkles,
  ShieldCheck,
  RotateCcw,
  Tag,
  CheckCircle2,
  Clock,
  Layers,
  HelpCircle,
  Lightbulb
} from 'lucide-react';
import { MemoryItem } from '../types';

interface ParthosMemoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  memories: MemoryItem[];
  onAddMemory: (memory: Omit<MemoryItem, 'id' | 'timestamp'>) => void;
  onDeleteMemory: (id: string) => void;
  onTogglePin: (id: string) => void;
  onClearMemories: () => void;
  onApplyPresetMemoryBatch?: (presetName: string) => void;
}

const CATEGORY_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  preference: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/30' },
  profile: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/30' },
  project: { bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/30' },
  topic: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/30' },
  fact: { bg: 'bg-cyan-500/10', text: 'text-cyan-400', border: 'border-cyan-500/30' }
};

export const ParthosMemoryModal: React.FC<ParthosMemoryModalProps> = ({
  isOpen,
  onClose,
  memories,
  onAddMemory,
  onDeleteMemory,
  onTogglePin,
  onClearMemories,
  onApplyPresetMemoryBatch
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  // Form states
  const [newKey, setNewKey] = useState('');
  const [newValue, setNewValue] = useState('');
  const [newCategory, setNewCategory] = useState<MemoryItem['category']>('preference');
  const [newPinned, setNewPinned] = useState(true);

  if (!isOpen) return null;

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKey.trim() || !newValue.trim()) return;

    onAddMemory({
      key: newKey.trim(),
      value: newValue.trim(),
      category: newCategory,
      pinned: newPinned,
      source: 'User configured'
    });

    setNewKey('');
    setNewValue('');
    setShowAddForm(false);
  };

  const filteredMemories = memories.filter((m) => {
    const matchesCategory = activeCategory === 'all' || m.category === activeCategory;
    const matchesSearch =
      m.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.value.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const sortedMemories = [...filteredMemories].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    return b.timestamp - a.timestamp;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl bg-neutral-950 border border-blue-500/40 rounded-3xl shadow-2xl shadow-blue-950/50 overflow-hidden flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-neutral-800 bg-gradient-to-r from-neutral-950 via-blue-950/30 to-neutral-950">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-blue-500/10 text-blue-400 border border-blue-500/30 shadow-inner">
              <Brain size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white tracking-wide">
                  Parthos Conversational Memory Matrix
                </h2>
                <span className="text-[10px] bg-blue-950 text-blue-300 border border-blue-700/50 px-2 py-0.5 rounded-full font-mono font-semibold">
                  {memories.length} ACTIVE
                </span>
              </div>
              <p className="text-xs text-neutral-400">
                Session memory recall: Parthos retains user preferences, topics, and contextual facts across turns.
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

        {/* Telemetry info banner */}
        <div className="bg-blue-950/20 border-b border-neutral-800/80 px-5 py-2.5 flex items-center justify-between text-xs text-neutral-300 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck size={14} className="text-blue-400" />
            <span>Conditioning live voice & reasoning with active session memory.</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white px-2.5 py-1 rounded-lg text-xs font-medium transition-colors"
            >
              <Plus size={13} />
              <span>Add Memory</span>
            </button>
            {memories.length > 0 && (
              <button
                onClick={onClearMemories}
                className="flex items-center gap-1 text-neutral-400 hover:text-red-400 text-xs px-2 py-1 rounded-lg hover:bg-red-500/10 transition-colors"
                title="Clear current session memories"
              >
                <Trash2 size={13} />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Add Memory Drawer Form */}
        <AnimatePresence>
          {showAddForm && (
            <motion.form
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              onSubmit={handleAddSubmit}
              className="border-b border-neutral-800 bg-neutral-900/60 p-4 space-y-3 overflow-hidden"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-neutral-400 block mb-1">
                    Memory Key / Subject
                  </label>
                  <input
                    type="text"
                    value={newKey}
                    onChange={(e) => setNewKey(e.target.value)}
                    placeholder="e.g. Tone Preference, Current Project, User Name"
                    className="w-full bg-black/60 border border-neutral-700 rounded-xl px-3 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-blue-500"
                    required
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-[11px] font-semibold text-neutral-400 block mb-1">
                    Value / Stored Detail
                  </label>
                  <input
                    type="text"
                    value={newValue}
                    onChange={(e) => setNewValue(e.target.value)}
                    placeholder="e.g. Prefers metric units, concise bullet points, and British formal address"
                    className="w-full bg-black/60 border border-neutral-700 rounded-xl px-3 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-blue-500"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
                <div className="flex items-center gap-3">
                  <label className="text-[11px] font-semibold text-neutral-400">Category:</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as any)}
                    className="bg-black/60 border border-neutral-700 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-blue-500 capitalize"
                  >
                    <option value="preference">Preference</option>
                    <option value="profile">Profile</option>
                    <option value="project">Project</option>
                    <option value="topic">Topic</option>
                    <option value="fact">Fact</option>
                  </select>

                  <label className="flex items-center gap-1.5 text-xs text-neutral-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newPinned}
                      onChange={(e) => setNewPinned(e.target.checked)}
                      className="rounded accent-blue-500"
                    />
                    <span>Pin as high priority</span>
                  </label>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="text-xs text-neutral-400 hover:text-white px-3 py-1"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium px-4 py-1.5 rounded-xl transition-colors"
                  >
                    Save Memory
                  </button>
                </div>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Filter and Search Bar */}
        <div className="p-4 border-b border-neutral-800 bg-neutral-900/40 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto scrollbar-none pb-1 sm:pb-0">
            {['all', 'preference', 'profile', 'project', 'topic', 'fact'].map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`text-xs px-2.5 py-1 rounded-lg capitalize transition-colors font-medium ${
                  activeCategory === cat
                    ? 'bg-blue-600 text-white'
                    : 'bg-neutral-800/80 text-neutral-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-60">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search memories..."
              className="w-full bg-black/60 border border-neutral-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Memory Items List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-2.5">
          {sortedMemories.length === 0 ? (
            <div className="text-center py-12 px-4 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-neutral-800 text-neutral-500 flex items-center justify-center mx-auto">
                <Brain size={24} />
              </div>
              <p className="text-sm text-neutral-300 font-medium">No active memories in this view</p>
              <p className="text-xs text-neutral-500 max-w-md mx-auto">
                Parthos automatically captures user preferences and topics as you speak, or you can record memories manually.
              </p>
              <button
                onClick={() => setShowAddForm(true)}
                className="inline-flex items-center gap-1.5 bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/40 text-xs px-3 py-1.5 rounded-xl transition-colors"
              >
                <Plus size={13} />
                <span>Create First Memory</span>
              </button>
            </div>
          ) : (
            sortedMemories.map((mem) => {
              const catStyle = CATEGORY_COLORS[mem.category] || CATEGORY_COLORS.preference;
              return (
                <div
                  key={mem.id}
                  className={`p-3.5 rounded-2xl border bg-neutral-900/60 hover:bg-neutral-900 transition-all flex items-start justify-between gap-3 group ${
                    mem.pinned ? 'border-blue-500/40 bg-blue-950/10' : 'border-neutral-800/80'
                  }`}
                >
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded-md border font-semibold ${catStyle.bg} ${catStyle.text} ${catStyle.border}`}
                      >
                        {mem.category}
                      </span>
                      <h4 className="text-xs font-bold text-white tracking-wide">{mem.key}</h4>
                      {mem.pinned && (
                        <span className="text-[10px] text-blue-400 flex items-center gap-1 font-mono">
                          <Pin size={10} className="fill-blue-400" /> Pinned
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-neutral-300 leading-relaxed font-sans">{mem.value}</p>
                    {mem.source && (
                      <p className="text-[10px] text-neutral-500 font-mono">
                        Source: {mem.source}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => onTogglePin(mem.id)}
                      className={`p-1.5 rounded-lg border text-xs transition-colors ${
                        mem.pinned
                          ? 'bg-blue-600/20 text-blue-300 border-blue-500/40'
                          : 'bg-neutral-800 text-neutral-400 hover:text-white border-neutral-700'
                      }`}
                      title={mem.pinned ? 'Unpin' : 'Pin to top'}
                    >
                      {mem.pinned ? <PinOff size={13} /> : <Pin size={13} />}
                    </button>
                    <button
                      onClick={() => onDeleteMemory(mem.id)}
                      className="p-1.5 rounded-lg bg-neutral-800 text-neutral-400 hover:text-red-400 border border-neutral-700 transition-colors"
                      title="Delete memory"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer with Presets & Quick Actions */}
        <div className="p-4 border-t border-neutral-800 bg-neutral-950 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-neutral-400">
          <div className="flex items-center gap-2">
            <Lightbulb size={14} className="text-yellow-400" />
            <span>Say to Parthos: <em>"Remember that I prefer metric units"</em> or <em>"Recall my current project"</em></span>
          </div>
          <button
            onClick={onClose}
            className="w-full sm:w-auto bg-neutral-800 hover:bg-neutral-700 text-neutral-200 px-4 py-1.5 rounded-xl transition-colors text-center"
          >
            Close Vault
          </button>
        </div>
      </div>
    </div>
  );
};
