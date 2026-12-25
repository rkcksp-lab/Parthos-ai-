import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Sparkles,
  Bell,
  CheckSquare,
  Network,
  Cpu,
  Calendar,
  Mail,
  Home,
  Music,
  Code2,
  Plus,
  Trash2,
  Clock,
  CheckCircle2,
  Circle,
  ExternalLink,
  Search,
  Layers,
  ArrowRight,
  ShieldCheck,
  Zap,
  Mic,
  GraduationCap
} from 'lucide-react';
import { ReminderItem, TodoItem, IntegrationItem } from '../types';

interface ParthosHubModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'architecture' | 'reminders' | 'todos' | 'integrations';
  reminders: ReminderItem[];
  onAddReminder: (reminder: Omit<ReminderItem, 'id' | 'createdAt'>) => void;
  onToggleReminder: (id: string) => void;
  onDeleteReminder: (id: string) => void;
  todos: TodoItem[];
  onAddTodo: (todo: Omit<TodoItem, 'id' | 'createdAt'>) => void;
  onToggleTodo: (id: string) => void;
  onDeleteTodo: (id: string) => void;
  onSimulateVoiceCommand?: (command: string) => void;
}

export const ParthosHubModal: React.FC<ParthosHubModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'architecture',
  reminders,
  onAddReminder,
  onToggleReminder,
  onDeleteReminder,
  todos,
  onAddTodo,
  onToggleTodo,
  onDeleteTodo,
  onSimulateVoiceCommand
}) => {
  const [activeTab, setActiveTab] = useState<'architecture' | 'reminders' | 'todos' | 'integrations'>(initialTab);

  // New reminder form state
  const [newReminderTitle, setNewReminderTitle] = useState('');
  const [newReminderTime, setNewReminderTime] = useState('');
  const [newReminderPriority, setNewReminderPriority] = useState<'low' | 'medium' | 'high'>('medium');

  // New todo form state
  const [newTodoText, setNewTodoText] = useState('');
  const [newTodoCategory, setNewTodoCategory] = useState<'Work' | 'Personal' | 'Research' | 'Ideas' | 'Urgent'>('Work');
  const [newTodoPriority, setNewTodoPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [todoFilter, setTodoFilter] = useState<string>('all');

  if (!isOpen) return null;

  const handleCreateReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReminderTitle.trim()) return;

    onAddReminder({
      title: newReminderTitle.trim(),
      dueTime: newReminderTime.trim() || 'In 1 hour',
      priority: newReminderPriority,
      completed: false
    });

    setNewReminderTitle('');
    setNewReminderTime('');
  };

  const handleCreateTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTodoText.trim()) return;

    onAddTodo({
      text: newTodoText.trim(),
      category: newTodoCategory,
      priority: newTodoPriority,
      completed: false
    });

    setNewTodoText('');
  };

  const filteredTodos = todos.filter(t => {
    if (todoFilter === 'all') return true;
    if (todoFilter === 'active') return !t.completed;
    if (todoFilter === 'completed') return t.completed;
    return t.category.toLowerCase() === todoFilter.toLowerCase();
  });

  const completedTodosCount = todos.filter(t => t.completed).length;
  const todoProgress = todos.length > 0 ? Math.round((completedTodosCount / todos.length) * 100) : 0;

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
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Cpu size={20} />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-semibold text-white flex items-center gap-2">
                Parthos Command & Capabilities Hub
              </h2>
              <p className="text-xs text-neutral-400">
                Core assistant functionalities, reminders, task execution, and external integrations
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

        {/* Tab Navigation */}
        <div className="flex border-b border-neutral-800 bg-neutral-900 px-6 gap-3 sm:gap-6 text-xs font-medium overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('architecture')}
            className={`py-3 border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap ${
              activeTab === 'architecture'
                ? 'border-cyan-500 text-cyan-400 font-semibold'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Layers size={15} />
            <span>Architecture & Core Functions</span>
          </button>
          <button
            onClick={() => setActiveTab('reminders')}
            className={`py-3 border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap ${
              activeTab === 'reminders'
                ? 'border-cyan-500 text-cyan-400 font-semibold'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Bell size={15} />
            <span>Reminders & Alerts</span>
            {reminders.filter(r => !r.completed).length > 0 && (
              <span className="text-[10px] px-1.5 py-0.2 bg-amber-500/20 text-amber-300 rounded-full font-mono border border-amber-500/30">
                {reminders.filter(r => !r.completed).length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('todos')}
            className={`py-3 border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap ${
              activeTab === 'todos'
                ? 'border-cyan-500 text-cyan-400 font-semibold'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <CheckSquare size={15} />
            <span>To-Do & Tasks</span>
            {todos.length > 0 && (
              <span className="text-[10px] px-1.5 py-0.2 bg-blue-500/20 text-blue-300 rounded-full font-mono border border-blue-500/30">
                {completedTodosCount}/{todos.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('integrations')}
            className={`py-3 border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap ${
              activeTab === 'integrations'
                ? 'border-cyan-500 text-cyan-400 font-semibold'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Network size={15} />
            <span>External Integrations Center</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* TAB 1: ARCHITECTURE & CORE FUNCTIONALITIES */}
          {activeTab === 'architecture' && (
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-blue-950/40 via-neutral-900 to-cyan-950/30 border border-blue-800/40 rounded-3xl p-5">
                <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono uppercase tracking-wider mb-1">
                  <ShieldCheck size={16} />
                  <span>System Architecture Specification</span>
                </div>
                <h3 className="text-base font-semibold text-white mb-2">
                  Parthos: Next-Generation Real-Time Multimodal AI Assistant
                </h3>
                <p className="text-xs text-neutral-300 leading-relaxed">
                  Parthos is architected as an intelligent voice concierge operating with sub-second latency, integrating real-time bidirectional audio streaming, computer vision, 3D spatial simulation, document synthesis, and automated task execution.
                </p>
              </div>

              {/* Core Capabilities Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* 1. Natural Language Conversation */}
                <div className="bg-neutral-950/60 border border-neutral-800 rounded-2xl p-4 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-blue-400 mb-2">
                      <Mic size={18} />
                      <h4 className="text-sm font-semibold text-white">1. Natural Language Voice Pipeline</h4>
                    </div>
                    <p className="text-xs text-neutral-400 leading-relaxed mb-3">
                      Full-duplex bidirectional audio streaming via WebSockets using Gemini Live API (<code className="text-blue-300 font-mono">gemini-3.1-flash-live-preview</code>) with raw 16kHz PCM audio buffers. Features barge-in interruption detection and voice activity monitoring.
                    </p>
                  </div>
                  <div className="bg-neutral-900/90 rounded-xl p-2.5 text-[11px] font-mono text-neutral-400 border border-neutral-800">
                    <span className="text-cyan-400 font-semibold">Implementation:</span> AudioRecorder &rarr; Float32 PCM &rarr; Live WebSocket &rarr; AudioPlayer queue &rarr; Speaker.
                  </div>
                </div>

                {/* 2. Answering Questions & Grounded Search */}
                <div className="bg-neutral-950/60 border border-neutral-800 rounded-2xl p-4 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-emerald-400 mb-2">
                      <Search size={18} />
                      <h4 className="text-sm font-semibold text-white">2. Question Answering & Fact Retrieval</h4>
                    </div>
                    <p className="text-xs text-neutral-400 leading-relaxed mb-3">
                      Equipped with the <code className="text-emerald-300 font-mono">search_web</code> tool backed by Google Search grounding on Gemini 2.5 Flash. Accurately synthesizes breaking news, scientific facts, code references, and documentation.
                    </p>
                  </div>
                  <div className="bg-neutral-900/90 rounded-xl p-2.5 text-[11px] font-mono text-neutral-400 border border-neutral-800">
                    <span className="text-emerald-400 font-semibold">Implementation:</span> Custom tool dispatch executes Gemini search retrieval &rarr; returns concise factual summary back to voice loop.
                  </div>
                </div>

                {/* 3. Setting Reminders */}
                <div className="bg-neutral-950/60 border border-neutral-800 rounded-2xl p-4 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-amber-400 mb-2">
                      <Bell size={18} />
                      <h4 className="text-sm font-semibold text-white">3. Reminders & Temporal Alerts</h4>
                    </div>
                    <p className="text-xs text-neutral-400 leading-relaxed mb-3">
                      Natural language scheduling using <code className="text-amber-300 font-mono">set_reminder</code>, <code className="text-amber-300 font-mono">list_reminders</code>, and <code className="text-amber-300 font-mono">delete_reminder</code>. Translates relative expressions ("in 20 minutes") into structured timestamps.
                    </p>
                  </div>
                  <div className="bg-neutral-900/90 rounded-xl p-2.5 text-[11px] font-mono text-neutral-400 border border-neutral-800">
                    <span className="text-amber-400 font-semibold">Implementation:</span> Tool call parses title & time &rarr; updates local state & localStorage &rarr; fires browser audio/visual notifications.
                  </div>
                </div>

                {/* 4. Managing To-Do Lists */}
                <div className="bg-neutral-950/60 border border-neutral-800 rounded-2xl p-4 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-purple-400 mb-2">
                      <CheckSquare size={18} />
                      <h4 className="text-sm font-semibold text-white">4. To-Do & Task Management</h4>
                    </div>
                    <p className="text-xs text-neutral-400 leading-relaxed mb-3">
                      Task lifecycle management through <code className="text-purple-300 font-mono">add_todo_item</code>, <code className="text-purple-300 font-mono">complete_todo_item</code>, and category sorting (Work, Personal, Research, Ideas, Urgent).
                    </p>
                  </div>
                  <div className="bg-neutral-900/90 rounded-xl p-2.5 text-[11px] font-mono text-neutral-400 border border-neutral-800">
                    <span className="text-purple-400 font-semibold">Implementation:</span> Voice intents update state array &rarr; action item chips render in main view &rarr; persists across refreshes.
                  </div>
                </div>

                {/* 5. Live Vision & Screen Share */}
                <div className="bg-neutral-950/60 border border-neutral-800 rounded-2xl p-4 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-cyan-400 mb-2">
                      <Zap size={18} />
                      <h4 className="text-sm font-semibold text-white">5. Live Vision & Screen Sharing</h4>
                    </div>
                    <p className="text-xs text-neutral-400 leading-relaxed mb-3">
                      Real-time desktop display capture via <code className="text-cyan-300 font-mono">getDisplayMedia</code> and webcam feeds sampled at 1 frame per second. Parthos can inspect user code, debug errors, read slides, and analyze documents.
                    </p>
                  </div>
                  <div className="bg-neutral-900/90 rounded-xl p-2.5 text-[11px] font-mono text-neutral-400 border border-neutral-800">
                    <span className="text-cyan-400 font-semibold">Implementation:</span> Canvas frame downscaling (480px) &rarr; JPEG compression &rarr; sendRealtimeInput video chunks.
                  </div>
                </div>

                {/* 6. 3D Spatial Hologram & Video Theater */}
                <div className="bg-neutral-950/60 border border-neutral-800 rounded-2xl p-4 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-indigo-400 mb-2">
                      <Sparkles size={18} />
                      <h4 className="text-sm font-semibold text-white">6. 3D Holograms & Video Theater</h4>
                    </div>
                    <p className="text-xs text-neutral-400 leading-relaxed mb-3">
                      Holographic Three.js procedural rendering and automated multi-scene cinematic video presentations on any topic requested in conversation.
                    </p>
                  </div>
                  <div className="bg-neutral-900/90 rounded-xl p-2.5 text-[11px] font-mono text-neutral-400 border border-neutral-800">
                    <span className="text-indigo-400 font-semibold">Implementation:</span> Tool call <code className="text-indigo-300 font-mono">visualize_3d_topic</code> and <code className="text-indigo-300 font-mono">generate_and_present_video</code>.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: REMINDERS & ALERTS */}
          {activeTab === 'reminders' && (
            <div className="space-y-6">
              {/* Add Reminder Form */}
              <form onSubmit={handleCreateReminder} className="bg-neutral-950/70 border border-neutral-800 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                    <Plus size={14} className="text-amber-400" />
                    <span>Create New Reminder</span>
                  </span>
                  <span className="text-[10px] text-neutral-500 font-mono">Or speak: "Parthos, remind me to..."</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={newReminderTitle}
                    onChange={(e) => setNewReminderTitle(e.target.value)}
                    placeholder="Reminder title (e.g., Review PR #42)"
                    className="sm:col-span-1 bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                  />
                  <input
                    type="text"
                    value={newReminderTime}
                    onChange={(e) => setNewReminderTime(e.target.value)}
                    placeholder="When (e.g., Today at 5:00 PM, In 30 min)"
                    className="bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                  />
                  <div className="flex gap-2">
                    <select
                      value={newReminderPriority}
                      onChange={(e) => setNewReminderPriority(e.target.value as any)}
                      className="bg-neutral-900 border border-neutral-800 rounded-xl px-2 py-2 text-xs text-white focus:outline-none focus:border-amber-500 flex-1"
                    >
                      <option value="low">Low Priority</option>
                      <option value="medium">Medium Priority</option>
                      <option value="high">High Priority</option>
                    </select>
                    <button
                      type="submit"
                      className="bg-amber-600 hover:bg-amber-500 text-white font-medium px-4 py-2 rounded-xl text-xs transition-colors shrink-0 flex items-center gap-1"
                    >
                      <Plus size={14} />
                      <span>Add</span>
                    </button>
                  </div>
                </div>
              </form>

              {/* Reminders List */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-neutral-400 font-mono uppercase">
                  <span>Scheduled Reminders ({reminders.length})</span>
                  <span>Status</span>
                </div>

                {reminders.length === 0 ? (
                  <div className="text-center py-10 bg-neutral-950/40 border border-dashed border-neutral-800 rounded-2xl">
                    <Bell size={28} className="mx-auto text-neutral-600 mb-2" />
                    <p className="text-xs text-neutral-400">No active reminders.</p>
                    <p className="text-[11px] text-neutral-500 mt-1">
                      Say "Parthos, remind me to check the server logs in 15 minutes" or add one above.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {reminders.map((rem) => (
                      <div
                        key={rem.id}
                        className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                          rem.completed
                            ? 'bg-neutral-950/30 border-neutral-800/50 opacity-60'
                            : 'bg-neutral-950/70 border-neutral-800 hover:border-neutral-700'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <button
                            onClick={() => onToggleReminder(rem.id)}
                            className="text-neutral-400 hover:text-amber-400 transition-colors"
                          >
                            {rem.completed ? (
                              <CheckCircle2 size={18} className="text-emerald-400" />
                            ) : (
                              <Circle size={18} />
                            )}
                          </button>
                          <div className="min-w-0">
                            <h4 className={`text-xs font-semibold truncate ${rem.completed ? 'line-through text-neutral-500' : 'text-white'}`}>
                              {rem.title}
                            </h4>
                            <div className="flex items-center gap-2 mt-0.5 text-[11px] text-neutral-400">
                              <span className="flex items-center gap-1 text-amber-300">
                                <Clock size={12} />
                                <span>{rem.dueTime}</span>
                              </span>
                              <span className="text-neutral-600">•</span>
                              <span className={`text-[10px] uppercase font-mono px-1.5 rounded ${
                                rem.priority === 'high' ? 'bg-red-950 text-red-300 border border-red-800/40' :
                                rem.priority === 'medium' ? 'bg-amber-950 text-amber-300 border border-amber-800/40' :
                                'bg-neutral-800 text-neutral-400'
                              }`}>
                                {rem.priority}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => onDeleteReminder(rem.id)}
                            className="p-1.5 text-neutral-500 hover:text-red-400 rounded-lg transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: TO-DO & TASK MANAGER */}
          {activeTab === 'todos' && (
            <div className="space-y-6">
              {/* Progress Summary */}
              <div className="bg-neutral-950/70 border border-neutral-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex-1 w-full">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-semibold text-white">Daily Productivity Pulse</span>
                    <span className="font-mono text-blue-400">{completedTodosCount} of {todos.length} done ({todoProgress}%)</span>
                  </div>
                  <div className="w-full bg-neutral-900 h-2 rounded-full overflow-hidden border border-neutral-800">
                    <div
                      className="bg-gradient-to-r from-blue-600 to-cyan-400 h-full transition-all duration-500"
                      style={{ width: `${todoProgress}%` }}
                    />
                  </div>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  {['all', 'active', 'completed', 'Work', 'Personal'].map((f) => (
                    <button
                      key={f}
                      onClick={() => setTodoFilter(f)}
                      className={`text-[11px] px-2.5 py-1 rounded-xl border transition-colors capitalize ${
                        todoFilter === f
                          ? 'bg-blue-600/30 text-blue-300 border-blue-500/50'
                          : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:border-neutral-700'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              {/* Add Todo Form */}
              <form onSubmit={handleCreateTodo} className="bg-neutral-950/70 border border-neutral-800 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                    <Plus size={14} className="text-blue-400" />
                    <span>Add New Task</span>
                  </span>
                  <span className="text-[10px] text-neutral-500 font-mono">Or speak: "Parthos, add to my to-do list..."</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <input
                    type="text"
                    value={newTodoText}
                    onChange={(e) => setNewTodoText(e.target.value)}
                    placeholder="Task description (e.g., Prepare slide deck on Quantum Computing)"
                    className="sm:col-span-2 bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-blue-500"
                  />
                  <select
                    value={newTodoCategory}
                    onChange={(e) => setNewTodoCategory(e.target.value as any)}
                    className="bg-neutral-900 border border-neutral-800 rounded-xl px-2 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="Work">Work</option>
                    <option value="Personal">Personal</option>
                    <option value="Research">Research</option>
                    <option value="Ideas">Ideas</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                  <div className="flex gap-2">
                    <select
                      value={newTodoPriority}
                      onChange={(e) => setNewTodoPriority(e.target.value as any)}
                      className="bg-neutral-900 border border-neutral-800 rounded-xl px-2 py-2 text-xs text-white focus:outline-none focus:border-blue-500 flex-1"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Med</option>
                      <option value="high">High</option>
                    </select>
                    <button
                      type="submit"
                      className="bg-blue-600 hover:bg-blue-500 text-white font-medium px-4 py-2 rounded-xl text-xs transition-colors shrink-0 flex items-center gap-1"
                    >
                      <Plus size={14} />
                      <span>Add</span>
                    </button>
                  </div>
                </div>
              </form>

              {/* Todos List */}
              <div className="space-y-2">
                {filteredTodos.length === 0 ? (
                  <div className="text-center py-10 bg-neutral-950/40 border border-dashed border-neutral-800 rounded-2xl">
                    <CheckSquare size={28} className="mx-auto text-neutral-600 mb-2" />
                    <p className="text-xs text-neutral-400">No tasks in this view.</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {filteredTodos.map((t) => (
                      <div
                        key={t.id}
                        className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                          t.completed
                            ? 'bg-neutral-950/30 border-neutral-800/50 opacity-60'
                            : 'bg-neutral-950/70 border-neutral-800 hover:border-neutral-700'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <button
                            onClick={() => onToggleTodo(t.id)}
                            className="text-neutral-400 hover:text-blue-400 transition-colors"
                          >
                            {t.completed ? (
                              <CheckCircle2 size={18} className="text-emerald-400" />
                            ) : (
                              <Circle size={18} />
                            )}
                          </button>
                          <div className="min-w-0">
                            <h4 className={`text-xs font-semibold truncate ${t.completed ? 'line-through text-neutral-500' : 'text-white'}`}>
                              {t.text}
                            </h4>
                            <div className="flex items-center gap-2 mt-0.5 text-[11px] text-neutral-400">
                              <span className="text-[10px] font-mono px-1.5 rounded bg-neutral-800 text-blue-300">
                                {t.category}
                              </span>
                              <span className="text-neutral-600">•</span>
                              <span className={`text-[10px] uppercase font-mono px-1.5 rounded ${
                                t.priority === 'high' ? 'bg-red-950 text-red-300' :
                                t.priority === 'medium' ? 'bg-amber-950 text-amber-300' :
                                'bg-neutral-800 text-neutral-400'
                              }`}>
                                {t.priority}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => onDeleteTodo(t.id)}
                            className="p-1.5 text-neutral-500 hover:text-red-400 rounded-lg transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: EXTERNAL INTEGRATIONS CENTER */}
          {activeTab === 'integrations' && (
            <div className="space-y-6">
              <div className="bg-neutral-950/60 border border-neutral-800 rounded-2xl p-4">
                <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono uppercase mb-1">
                  <Network size={16} />
                  <span>External Ecosystem Integrations</span>
                </div>
                <h3 className="text-sm font-semibold text-white mb-1">
                  Extend Parthos Across Your Digital Life & Smart Environment
                </h3>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Parthos includes built-in live tool declarations and handlers for scheduling calendar events, triaging emails, smart home device control, and music streaming. Explore and test each integration below:
                </p>
              </div>

              {/* Integrations Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* 1. Google Calendar / Workspace */}
                <div className="bg-neutral-950/70 border border-neutral-800 rounded-2xl p-4 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2 text-blue-400">
                        <Calendar size={18} />
                        <h4 className="text-sm font-semibold text-white">Google Calendar & Tasks</h4>
                      </div>
                      <span className="text-[10px] bg-emerald-950 text-emerald-300 border border-emerald-800/40 px-2 py-0.5 rounded-full font-mono">
                        Active Tool Ready
                      </span>
                    </div>
                    <p className="text-xs text-neutral-400 mb-3 leading-relaxed">
                      Voice scheduling, meeting conflict detection, daily briefing recitation, and Google Workspace OAuth sync.
                    </p>
                    <div className="space-y-1 text-[11px] text-neutral-300 mb-4 bg-neutral-900/60 p-2.5 rounded-xl border border-neutral-800 font-mono">
                      <div><span className="text-blue-400">Tool:</span> create_calendar_event(title, date_time)</div>
                      <div><span className="text-neutral-500">Voice command:</span> "Parthos, schedule sync with engineering tomorrow at 10 AM"</div>
                    </div>
                  </div>
                  {onSimulateVoiceCommand && (
                    <button
                      onClick={() => onSimulateVoiceCommand("Schedule a team sync meeting tomorrow at 10 AM")}
                      className="w-full flex items-center justify-center gap-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 py-2 rounded-xl text-xs font-medium transition-colors"
                    >
                      <Zap size={13} className="text-blue-400" />
                      <span>Simulate Calendar Voice Action</span>
                    </button>
                  )}
                </div>

                {/* 2. Email Clients (Gmail / Outlook) */}
                <div className="bg-neutral-950/70 border border-neutral-800 rounded-2xl p-4 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2 text-red-400">
                        <Mail size={18} />
                        <h4 className="text-sm font-semibold text-white">Gmail & Email Assistant</h4>
                      </div>
                      <span className="text-[10px] bg-blue-950 text-blue-300 border border-blue-800/40 px-2 py-0.5 rounded-full font-mono">
                        Drafting & Triage
                      </span>
                    </div>
                    <p className="text-xs text-neutral-400 mb-3 leading-relaxed">
                      Scans unread urgent emails, summarizes long threads into 3 bullets, and dictates replies with formal or friendly tone matching your persona.
                    </p>
                    <div className="space-y-1 text-[11px] text-neutral-300 mb-4 bg-neutral-900/60 p-2.5 rounded-xl border border-neutral-800 font-mono">
                      <div><span className="text-red-400">Tool:</span> create_document / send_email</div>
                      <div><span className="text-neutral-500">Voice command:</span> "Parthos, draft an email to the client summarizing our sprint deliverables"</div>
                    </div>
                  </div>
                  {onSimulateVoiceCommand && (
                    <button
                      onClick={() => onSimulateVoiceCommand("Draft a formal email update on project status")}
                      className="w-full flex items-center justify-center gap-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 py-2 rounded-xl text-xs font-medium transition-colors"
                    >
                      <Zap size={13} className="text-red-400" />
                      <span>Simulate Email Drafting Action</span>
                    </button>
                  )}
                </div>

                {/* 3. Smart Home & IoT (Home Assistant / Hue) */}
                <div className="bg-neutral-950/70 border border-neutral-800 rounded-2xl p-4 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2 text-amber-400">
                        <Home size={18} />
                        <h4 className="text-sm font-semibold text-white">Smart Home & IoT Controls</h4>
                      </div>
                      <span className="text-[10px] bg-emerald-950 text-emerald-300 border border-emerald-800/40 px-2 py-0.5 rounded-full font-mono">
                        Active Tool Ready
                      </span>
                    </div>
                    <p className="text-xs text-neutral-400 mb-3 leading-relaxed">
                      Connects with Home Assistant, Philips Hue, and Nest thermostats to adjust ambient lighting, activate focus scenes, and manage temperatures.
                    </p>
                    <div className="space-y-1 text-[11px] text-neutral-300 mb-4 bg-neutral-900/60 p-2.5 rounded-xl border border-neutral-800 font-mono">
                      <div><span className="text-amber-400">Tool:</span> control_smart_home(device, action, level)</div>
                      <div><span className="text-neutral-500">Voice command:</span> "Parthos, set the lab lights to deep blue and dim to 40%"</div>
                    </div>
                  </div>
                  {onSimulateVoiceCommand && (
                    <button
                      onClick={() => onSimulateVoiceCommand("Set the lab lights to cyberpunk blue and dim to 40%")}
                      className="w-full flex items-center justify-center gap-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 py-2 rounded-xl text-xs font-medium transition-colors"
                    >
                      <Zap size={13} className="text-amber-400" />
                      <span>Simulate Smart Home Voice Action</span>
                    </button>
                  )}
                </div>

                {/* 4. Music Streaming (Spotify & Apple Music) */}
                <div className="bg-neutral-950/70 border border-neutral-800 rounded-2xl p-4 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2 text-green-400">
                        <Music size={18} />
                        <h4 className="text-sm font-semibold text-white">Spotify & Audio Streaming</h4>
                      </div>
                      <span className="text-[10px] bg-emerald-950 text-emerald-300 border border-emerald-800/40 px-2 py-0.5 rounded-full font-mono">
                        Active Tool Ready
                      </span>
                    </div>
                    <p className="text-xs text-neutral-400 mb-3 leading-relaxed">
                      Voice playback control, focus playlist search, ambient synthwave background generation, and volume adjustments.
                    </p>
                    <div className="space-y-1 text-[11px] text-neutral-300 mb-4 bg-neutral-900/60 p-2.5 rounded-xl border border-neutral-800 font-mono">
                      <div><span className="text-green-400">Tool:</span> control_music(action, query)</div>
                      <div><span className="text-neutral-500">Voice command:</span> "Parthos, play some electronic synthwave for deep focus"</div>
                    </div>
                  </div>
                  {onSimulateVoiceCommand && (
                    <button
                      onClick={() => onSimulateVoiceCommand("Play electronic ambient synthwave for focus")}
                      className="w-full flex items-center justify-center gap-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 py-2 rounded-xl text-xs font-medium transition-colors"
                    >
                      <Zap size={13} className="text-green-400" />
                      <span>Simulate Music Voice Action</span>
                    </button>
                  )}
                </div>

                {/* 5. Exam Preparation & Study Mode */}
                <div className="bg-neutral-950/70 border border-neutral-800 rounded-2xl p-4 flex flex-col justify-between sm:col-span-2">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2 text-cyan-400">
                        <GraduationCap size={18} />
                        <h4 className="text-sm font-semibold text-white">Exam Strategic Defense & Study Mode</h4>
                      </div>
                      <span className="text-[10px] bg-cyan-950 text-cyan-300 border border-cyan-800/40 px-2 py-0.5 rounded-full font-mono">
                        Active Protocol Ready
                      </span>
                    </div>
                    <p className="text-xs text-neutral-400 mb-3 leading-relaxed">
                      Activates Parthos Study Mode. Parthos prompts for your examination timeline and syllabus, then synthesizes a day-by-day revision roadmap, active recall flashcards, mock quizzes, Pomodoro focus timer, and 3D concept visualizations.
                    </p>
                    <div className="space-y-1 text-[11px] text-neutral-300 mb-4 bg-neutral-900/60 p-2.5 rounded-xl border border-neutral-800 font-mono">
                      <div><span className="text-cyan-400">Tool:</span> activate_study_mode(subject, days_remaining)</div>
                      <div><span className="text-neutral-500">Voice command:</span> "Parthos, activate study mode" &rarr; "I have 5 days for my Molecular Biology exam"</div>
                    </div>
                  </div>
                  {onSimulateVoiceCommand && (
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => {
                          onSimulateVoiceCommand("Parthos activate study mode");
                          onClose();
                        }}
                        className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white py-2 rounded-xl text-xs font-medium transition-all shadow-md shadow-blue-900/30"
                      >
                        <Zap size={13} className="text-white" />
                        <span>Simulate: "Parthos activate study mode"</span>
                      </button>
                      <button
                        onClick={() => {
                          onSimulateVoiceCommand("Parthos activate study mode for Molecular Biology in 5 days");
                          onClose();
                        }}
                        className="flex-1 flex items-center justify-center gap-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 py-2 rounded-xl text-xs font-medium transition-colors"
                      >
                        <Zap size={13} className="text-cyan-400" />
                        <span>Simulate with Days & Subject</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-neutral-800 bg-neutral-950/80 flex items-center justify-between">
          <div className="text-xs text-neutral-400 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
            <span>Parthos Engine: Voice • Vision • 3D Holograms • Tasks & Reminders</span>
          </div>
          <button
            onClick={onClose}
            className="bg-neutral-800 hover:bg-neutral-700 text-white font-medium px-4 py-2 rounded-xl text-xs transition-colors"
          >
            Close Hub
          </button>
        </div>
      </motion.div>
    </div>
  );
};
