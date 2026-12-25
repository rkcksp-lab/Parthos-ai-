import React, { useState, useEffect, useRef, FormEvent } from 'react';
import {
  GraduationCap,
  Calendar,
  Clock,
  CheckCircle2,
  Circle,
  HelpCircle,
  BookOpen,
  Sparkles,
  ArrowRight,
  RotateCcw,
  Play,
  Pause,
  Award,
  Box,
  Brain,
  ChevronRight,
  RefreshCw,
  X,
  Target,
  Zap,
  Flame,
  Check,
  Volume2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { StudyPlan, StudyDayMilestone, StudyFlashcard, StudyMockQuestion } from '../types';
import { playParthosChime } from '../audioUtils';

interface StudyModeModalProps {
  isOpen: boolean;
  onClose: () => void;
  activePlan: StudyPlan | null;
  onSavePlan: (plan: StudyPlan) => void;
  onGeneratePlan: (subject: string, days: number, targetGoal?: string) => Promise<void>;
  isGenerating: boolean;
  onLaunch3DModel?: (topic: string) => void;
  onAskParthos?: (question: string) => void;
}

export function StudyModeModal({
  isOpen,
  onClose,
  activePlan,
  onSavePlan,
  onGeneratePlan,
  isGenerating,
  onLaunch3DModel,
  onAskParthos
}: StudyModeModalProps) {
  const [activeTab, setActiveTab] = useState<'roadmap' | 'flashcards' | 'quiz' | 'pomodoro' | 'concepts'>('roadmap');
  const [showConfig, setShowConfig] = useState(!activePlan);

  // Form states for exam intake
  const [subjectInput, setSubjectInput] = useState(activePlan?.subject || 'Advanced Molecular Biology');
  const [daysInput, setDaysInput] = useState<number>(activePlan?.daysRemaining || 5);
  const [dailyHours, setDailyHours] = useState<number>(activePlan?.dailyHoursTarget || 3);
  const [targetGoal, setTargetGoal] = useState<string>(activePlan?.targetGoal || 'Mastery (A+ Grade)');

  // Flashcards state
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [flashcardsList, setFlashcardsList] = useState<StudyFlashcard[]>(activePlan?.flashcards || []);

  // Mock quiz state
  const [mockQuizList, setMockQuizList] = useState<StudyMockQuestion[]>(activePlan?.mockQuestions || []);
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Pomodoro timer state
  const [pomodoroMode, setPomodoroMode] = useState<'work' | 'break'>('work');
  const [pomodoroTimeLeft, setPomodoroTimeLeft] = useState(25 * 60);
  const [isPomodoroRunning, setIsPomodoroRunning] = useState(false);
  const [completedPomodoros, setCompletedPomodoros] = useState(0);
  const pomodoroIntervalRef = useRef<number | null>(null);

  // Custom question state for asking Parthos
  const [parthosQuery, setParthosQuery] = useState('');

  // Update internal states when activePlan updates
  useEffect(() => {
    if (activePlan) {
      setSubjectInput(activePlan.subject);
      setDaysInput(activePlan.daysRemaining);
      setDailyHours(activePlan.dailyHoursTarget);
      setTargetGoal(activePlan.targetGoal);
      setFlashcardsList(activePlan.flashcards);
      setMockQuizList(activePlan.mockQuestions);
    }
  }, [activePlan]);

  // Pomodoro countdown effect
  useEffect(() => {
    if (isPomodoroRunning) {
      pomodoroIntervalRef.current = window.setInterval(() => {
        setPomodoroTimeLeft(prev => {
          if (prev <= 1) {
            playParthosChime('success');
            if (pomodoroMode === 'work') {
              setCompletedPomodoros(c => c + 1);
              setPomodoroMode('break');
              return 5 * 60;
            } else {
              setPomodoroMode('work');
              return 25 * 60;
            }
          }
          return prev - 1;
        });
      }, 1000) as unknown as number;
    } else {
      if (pomodoroIntervalRef.current) {
        clearInterval(pomodoroIntervalRef.current);
        pomodoroIntervalRef.current = null;
      }
    }
    return () => {
      if (pomodoroIntervalRef.current) clearInterval(pomodoroIntervalRef.current);
    };
  }, [isPomodoroRunning, pomodoroMode]);

  const handleToggleTask = (dayIndex: number, taskId: string) => {
    if (!activePlan) return;
    const updatedMilestones = activePlan.dailyMilestones.map((m, dIdx) => {
      if (dIdx !== dayIndex) return m;
      const updatedTasks = m.tasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t);
      const allDone = updatedTasks.every(t => t.completed);
      return { ...m, tasks: updatedTasks, completed: allDone };
    });

    const updatedPlan: StudyPlan = {
      ...activePlan,
      dailyMilestones: updatedMilestones
    };
    onSavePlan(updatedPlan);
    playParthosChime('success');
  };

  const handleToggleFlashcardMastery = (cardId: string) => {
    if (!activePlan) return;
    const updated = flashcardsList.map(c => c.id === cardId ? { ...c, mastered: !c.mastered } : c);
    setFlashcardsList(updated);
    onSavePlan({ ...activePlan, flashcards: updated });
    playParthosChime('success');
  };

  const handleSelectQuizOption = (qIdx: number, optionIdx: number) => {
    if (quizSubmitted) return;
    const updated = [...mockQuizList];
    updated[qIdx] = { ...updated[qIdx], selectedAnswer: optionIdx };
    setMockQuizList(updated);
  };

  const handleSubmitQuiz = () => {
    setQuizSubmitted(true);
    playParthosChime('success');
  };

  const handleResetQuiz = () => {
    setQuizSubmitted(false);
    setMockQuizList(prev => prev.map(q => ({ ...q, selectedAnswer: undefined })));
  };

  const handleStartGeneration = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!subjectInput.trim() || daysInput < 1) return;
    await onGeneratePlan(subjectInput.trim(), daysInput, targetGoal);
    setShowConfig(false);
    setActiveTab('roadmap');
  };

  // Format pomodoro time
  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Milestone completion percentage
  const totalTasks = activePlan?.dailyMilestones.flatMap(m => m.tasks).length || 0;
  const completedTasks = activePlan?.dailyMilestones.flatMap(m => m.tasks).filter(t => t.completed).length || 0;
  const completionPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Flashcards mastery
  const masteredCount = flashcardsList.filter(c => c.mastered).length;

  // Quiz score
  const quizAnswered = mockQuizList.filter(q => q.selectedAnswer !== undefined).length;
  const quizCorrect = mockQuizList.filter(q => q.selectedAnswer === q.answerIndex).length;
  const quizPercent = mockQuizList.length > 0 ? Math.round((quizCorrect / mockQuizList.length) * 100) : 0;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ type: "spring", duration: 0.35, bounce: 0.15 }}
        className="w-full max-w-5xl max-h-[92vh] bg-neutral-950 border border-neutral-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden text-neutral-100 relative"
      >
        {/* Modal Top Header */}
        <div className="px-5 sm:px-8 py-4 border-b border-neutral-800/80 bg-neutral-900/60 backdrop-blur-md flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-900/30 text-white shrink-0">
              <GraduationCap size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold tracking-wide text-white">Parthos Study Mode</h2>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-blue-950 text-blue-300 border border-blue-800/50">
                  Exam Intelligence Protocol
                </span>
              </div>
              <p className="text-xs text-neutral-400">
                {activePlan ? `${activePlan.subject} • ${activePlan.daysRemaining} Days Countdown` : 'Configure your upcoming examination plan'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {activePlan && (
              <button
                onClick={() => setShowConfig(!showConfig)}
                className={`text-xs px-3 py-1.5 rounded-xl border transition-all flex items-center gap-1.5 font-medium ${
                  showConfig
                    ? 'bg-blue-600 text-white border-blue-500'
                    : 'bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border-neutral-800'
                }`}
                title="Reconfigure exam subject or remaining days"
              >
                <Calendar size={13} />
                <span>{showConfig ? 'Close Setup' : 'Edit Exam'}</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 flex items-center justify-center text-neutral-400 hover:text-white transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Configuration Drawer / Setup View */}
        <AnimatePresence>
          {(showConfig || !activePlan) && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="bg-neutral-900/90 border-b border-neutral-800/80 px-5 sm:px-8 py-5 overflow-hidden shrink-0"
            >
              <div className="max-w-3xl mx-auto space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                      <Sparkles size={16} className="text-cyan-400" />
                      <span>Parthos Exam Intake Questionnaire</span>
                    </h3>
                    <p className="text-xs text-neutral-400 mt-0.5">
                      "Tell me how many days remain until your examination, and what subject shall we prepare for, sir?"
                    </p>
                  </div>
                </div>

                <form onSubmit={handleStartGeneration} className="space-y-4">
                  {/* Subject input + fast presets */}
                  <div>
                    <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                      Subject, Course, or Syllabus Topic:
                    </label>
                    <input
                      type="text"
                      value={subjectInput}
                      onChange={(e) => setSubjectInput(e.target.value)}
                      placeholder="e.g. Molecular Biology, Quantum Mechanics, AP US History, Data Structures..."
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-blue-500 transition-colors"
                      required
                    />
                    <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                      <span className="text-[10px] text-neutral-500 font-mono">Suggested:</span>
                      {[
                        'Molecular Biology & Genetics',
                        'Quantum Physics & Atomic Theory',
                        'Human Anatomy & Cardiovascular System',
                        'Organic Chemistry Mechanisms',
                        'Computer Science: Algorithms & Graph Theory'
                      ].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setSubjectInput(preset)}
                          className="text-[10px] bg-neutral-800/80 hover:bg-neutral-800 text-neutral-300 hover:text-white px-2 py-0.5 rounded-lg border border-neutral-700/50 transition-colors truncate max-w-[200px]"
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Days remaining + quick presets */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-neutral-300 mb-1.5 flex items-center justify-between">
                        <span>Days Remaining Until Exam:</span>
                        <span className="text-cyan-400 font-mono font-bold text-xs">{daysInput} Days</span>
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={60}
                        value={daysInput}
                        onChange={(e) => setDaysInput(Math.max(1, parseInt(e.target.value) || 1))}
                        className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500 transition-colors font-mono"
                      />
                      <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                        {[1, 3, 5, 7, 14, 30].map((d) => (
                          <button
                            key={d}
                            type="button"
                            onClick={() => setDaysInput(d)}
                            className={`text-[10px] font-mono px-2 py-0.5 rounded-lg border transition-all ${
                              daysInput === d
                                ? 'bg-cyan-950 text-cyan-300 border-cyan-500/60 font-semibold'
                                : 'bg-neutral-800/60 text-neutral-400 border-neutral-700/50 hover:text-white'
                            }`}
                          >
                            {d === 1 ? '1 Day (Sprint)' : `${d} Days`}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-neutral-300 mb-1.5 flex items-center justify-between">
                        <span>Target Daily Study Time:</span>
                        <span className="text-blue-400 font-mono font-bold text-xs">{dailyHours} Hours/Day</span>
                      </label>
                      <div className="flex items-center gap-2">
                        {[2, 3, 4, 6].map((hrs) => (
                          <button
                            key={hrs}
                            type="button"
                            onClick={() => setDailyHours(hrs)}
                            className={`flex-1 text-xs py-2 rounded-xl border text-center transition-all ${
                              dailyHours === hrs
                                ? 'bg-blue-600 text-white border-blue-500 font-semibold shadow-md shadow-blue-900/40'
                                : 'bg-neutral-950 text-neutral-300 border-neutral-800 hover:bg-neutral-800'
                            }`}
                          >
                            {hrs}h / day
                          </button>
                        ))}
                      </div>
                      <p className="text-[10px] text-neutral-500 mt-2">
                        Total preparation buffer: ~{daysInput * dailyHours} structured study hours.
                      </p>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <div className="flex items-center justify-end gap-3 pt-2">
                    {activePlan && (
                      <button
                        type="button"
                        onClick={() => setShowConfig(false)}
                        className="text-xs px-4 py-2 rounded-xl text-neutral-400 hover:text-white"
                      >
                        Cancel
                      </button>
                    )}
                    <button
                      type="submit"
                      disabled={isGenerating || !subjectInput.trim()}
                      className="flex items-center gap-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-medium px-5 py-2.5 rounded-xl text-xs shadow-lg shadow-blue-900/40 transition-all border border-blue-400/40 disabled:opacity-50 active:scale-95"
                    >
                      {isGenerating ? (
                        <>
                          <RefreshCw size={14} className="animate-spin text-white" />
                          <span>Parthos Synthesizing Curriculum...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles size={14} />
                          <span>Generate Tailored Exam Plan</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content Area */}
        {activePlan ? (
          <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
            {/* Countdown HUD & Stats Banner */}
            <div className="bg-neutral-900/40 border-b border-neutral-800/80 px-5 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-4">
                {/* Big Days Badge */}
                <div className="flex items-baseline gap-1.5 bg-gradient-to-br from-blue-950/80 to-indigo-950/80 border border-blue-500/40 px-3.5 py-1.5 rounded-2xl shadow-inner">
                  <span className="text-xl sm:text-2xl font-black font-mono text-cyan-300">
                    {activePlan.daysRemaining}
                  </span>
                  <span className="text-[10px] uppercase font-mono tracking-wider text-blue-300 font-bold">
                    {activePlan.daysRemaining === 1 ? 'Day Left' : 'Days Left'}
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                    <span>{activePlan.subject}</span>
                    <span className="text-[10px] text-emerald-400 bg-emerald-950/80 border border-emerald-800/50 px-2 py-0.2 rounded-md font-mono">
                      {completionPercent}% Completed
                    </span>
                  </h3>
                  <div className="flex items-center gap-3 text-[11px] text-neutral-400 mt-0.5">
                    <span>{activePlan.dailyMilestones.length} Days Mapped</span>
                    <span>•</span>
                    <span>{masteredCount}/{flashcardsList.length} Flashcards Mastered</span>
                    {mockQuizList.length > 0 && (
                      <>
                        <span>•</span>
                        <span>Quiz: {quizPercent}%</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Quick Hologram Visualizer Button */}
              {onLaunch3DModel && (
                <button
                  onClick={() => onLaunch3DModel(activePlan.related3DTopic || activePlan.subject)}
                  className="flex items-center gap-1.5 bg-neutral-900 hover:bg-neutral-800 text-blue-300 border border-blue-500/40 px-3 py-1.5 rounded-xl text-xs font-medium transition-all active:scale-95 shadow-md shadow-blue-950/30"
                  title="Visualize this subject in Parthos 3D Holographic view"
                >
                  <Box size={14} className="text-blue-400" />
                  <span>Visualize 3D Model</span>
                </button>
              )}
            </div>

            {/* Navigation Tabs */}
            <div className="px-5 sm:px-8 border-b border-neutral-800 bg-neutral-950/60 flex items-center gap-2 overflow-x-auto scrollbar-none shrink-0 py-2">
              <button
                onClick={() => setActiveTab('roadmap')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all shrink-0 ${
                  activeTab === 'roadmap'
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-900/30'
                    : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
                }`}
              >
                <Calendar size={13} />
                <span>Daily Roadmap ({activePlan.dailyMilestones.length} Days)</span>
              </button>

              <button
                onClick={() => setActiveTab('flashcards')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all shrink-0 ${
                  activeTab === 'flashcards'
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-900/30'
                    : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
                }`}
              >
                <RotateCcw size={13} />
                <span>Active Recall Flashcards ({flashcardsList.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('quiz')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all shrink-0 ${
                  activeTab === 'quiz'
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-900/30'
                    : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
                }`}
              >
                <HelpCircle size={13} />
                <span>Mock Exam Quiz ({mockQuizList.length} Qs)</span>
              </button>

              <button
                onClick={() => setActiveTab('pomodoro')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all shrink-0 ${
                  activeTab === 'pomodoro'
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-900/30'
                    : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
                }`}
              >
                <Clock size={13} />
                <span>Pomodoro Focus ({formatTimer(pomodoroTimeLeft)})</span>
              </button>

              <button
                onClick={() => setActiveTab('concepts')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all shrink-0 ${
                  activeTab === 'concepts'
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-900/30'
                    : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
                }`}
              >
                <BookOpen size={13} />
                <span>High-Yield Cheat Sheet</span>
              </button>
            </div>

            {/* Tab Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-8 scrollbar-thin scrollbar-thumb-neutral-800">
              {/* TAB 1: ROADMAP */}
              {activeTab === 'roadmap' && (
                <div className="space-y-4 max-w-4xl mx-auto">
                  <div className="flex items-center justify-between text-xs text-neutral-400 pb-2 border-b border-neutral-800/80">
                    <span className="font-mono uppercase tracking-wider">Exam Countdown Syllabus</span>
                    <span className="font-mono text-cyan-400">Target: {activePlan.targetGoal}</span>
                  </div>

                  <div className="space-y-4">
                    {activePlan.dailyMilestones.map((milestone, dIdx) => {
                      const allTasksDone = milestone.tasks.every(t => t.completed);
                      const isSprintDay = milestone.day === activePlan.daysRemaining;

                      return (
                        <div
                          key={milestone.day}
                          className={`rounded-2xl border p-4 transition-all ${
                            allTasksDone
                              ? 'bg-emerald-950/20 border-emerald-900/50'
                              : isSprintDay
                              ? 'bg-blue-950/20 border-blue-500/40 shadow-lg shadow-blue-950/20'
                              : 'bg-neutral-900/40 border-neutral-800/80'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3 mb-2.5">
                            <div className="flex items-center gap-2.5">
                              <span className="w-8 h-8 rounded-xl bg-blue-950 border border-blue-800/60 text-cyan-300 font-mono font-bold text-xs flex items-center justify-center shrink-0">
                                D{milestone.day}
                              </span>
                              <div>
                                <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                                  <span>{milestone.title}</span>
                                  {allTasksDone && (
                                    <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-0.5">
                                      <CheckCircle2 size={12} /> Complete
                                    </span>
                                  )}
                                </h4>
                                <p className="text-xs text-neutral-400">{milestone.focus}</p>
                              </div>
                            </div>

                            <span className="text-[11px] font-mono text-neutral-400 bg-neutral-900 px-2.5 py-1 rounded-lg border border-neutral-800 shrink-0">
                              ⏱️ {milestone.estimatedHours} hrs
                            </span>
                          </div>

                          {/* Tasks checklist */}
                          <div className="space-y-1.5 pl-10 mt-3">
                            {milestone.tasks.map((task) => (
                              <button
                                key={task.id}
                                onClick={() => handleToggleTask(dIdx, task.id)}
                                className="w-full flex items-center gap-2 text-left py-1 px-2 rounded-lg hover:bg-neutral-800/40 transition-colors group"
                              >
                                {task.completed ? (
                                  <CheckCircle2 size={15} className="text-emerald-400 shrink-0" />
                                ) : (
                                  <Circle size={15} className="text-neutral-500 group-hover:text-blue-400 shrink-0" />
                                )}
                                <span className={`text-xs ${task.completed ? 'line-through text-neutral-500' : 'text-neutral-200'}`}>
                                  {task.text}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 2: ACTIVE RECALL FLASHCARDS */}
              {activeTab === 'flashcards' && (
                <div className="max-w-2xl mx-auto space-y-6 flex flex-col items-center">
                  <div className="w-full flex items-center justify-between text-xs text-neutral-400">
                    <span className="font-mono">
                      Card {currentCardIndex + 1} of {flashcardsList.length}
                    </span>
                    <span className="font-mono text-cyan-400">
                      Mastered: {masteredCount}/{flashcardsList.length}
                    </span>
                  </div>

                  {flashcardsList.length > 0 ? (
                    <>
                      {/* Flip Card Container */}
                      <div
                        onClick={() => setIsFlipped(!isFlipped)}
                        className="w-full h-72 sm:h-80 relative cursor-pointer select-none perspective-1000 group"
                      >
                        <motion.div
                          animate={{ rotateY: isFlipped ? 180 : 0 }}
                          transition={{ duration: 0.45, ease: "easeInOut" }}
                          className="w-full h-full relative [transform-style:preserve-3d]"
                        >
                          {/* Front of Card */}
                          <div className="absolute inset-0 w-full h-full bg-neutral-900 border border-neutral-800 rounded-3xl p-6 sm:p-8 flex flex-col justify-between [backface-visibility:hidden] shadow-xl group-hover:border-blue-500/50 transition-colors">
                            <div className="flex items-center justify-between text-[11px] font-mono text-blue-400">
                              <span className="uppercase tracking-wider">Active Recall • Question</span>
                              <span className="text-neutral-500">Click to reveal answer 🔄</span>
                            </div>

                            <div className="my-auto text-center">
                              <p className="text-base sm:text-lg font-medium text-white leading-relaxed">
                                {flashcardsList[currentCardIndex]?.question}
                              </p>
                              {flashcardsList[currentCardIndex]?.hint && (
                                <p className="text-xs text-neutral-500 mt-3 italic">
                                  Hint: {flashcardsList[currentCardIndex]?.hint}
                                </p>
                              )}
                            </div>

                            <div className="flex items-center justify-between text-[11px] text-neutral-500 font-mono">
                              <span>Parthos Revision Engine</span>
                              <span>{flashcardsList[currentCardIndex]?.mastered ? '⭐ Mastered' : 'Needs Practice'}</span>
                            </div>
                          </div>

                          {/* Back of Card */}
                          <div className="absolute inset-0 w-full h-full bg-gradient-to-br from-neutral-900 via-blue-950/40 to-neutral-900 border border-blue-500/60 rounded-3xl p-6 sm:p-8 flex flex-col justify-between [backface-visibility:hidden] [transform:rotateY(180deg)] shadow-xl">
                            <div className="flex items-center justify-between text-[11px] font-mono text-emerald-400">
                              <span className="uppercase tracking-wider">Concept Key & Explanation</span>
                              <span className="text-neutral-500">Click to flip back 🔄</span>
                            </div>

                            <div className="my-auto text-center">
                              <p className="text-sm sm:text-base text-neutral-100 leading-relaxed font-sans">
                                {flashcardsList[currentCardIndex]?.answer}
                              </p>
                            </div>

                            <div className="flex items-center justify-between text-[11px] text-neutral-400 font-mono">
                              <span>Verified High-Yield</span>
                              <span className="text-cyan-300">Retain for Exam Day</span>
                            </div>
                          </div>
                        </motion.div>
                      </div>

                      {/* Flashcard Action Controls */}
                      <div className="w-full flex items-center justify-between gap-3 pt-2">
                        <button
                          onClick={() => {
                            setIsFlipped(false);
                            setCurrentCardIndex(prev => (prev > 0 ? prev - 1 : flashcardsList.length - 1));
                          }}
                          className="px-4 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-300 text-xs font-mono border border-neutral-800 transition-colors"
                        >
                          Previous
                        </button>

                        <button
                          onClick={() => handleToggleFlashcardMastery(flashcardsList[currentCardIndex].id)}
                          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium border transition-all ${
                            flashcardsList[currentCardIndex]?.mastered
                              ? 'bg-emerald-600 text-white border-emerald-500 shadow-md shadow-emerald-950/40'
                              : 'bg-neutral-900 text-neutral-300 border-neutral-800 hover:border-emerald-500/60'
                          }`}
                        >
                          <Check size={14} />
                          <span>{flashcardsList[currentCardIndex]?.mastered ? 'Mastered!' : 'Mark as Mastered'}</span>
                        </button>

                        <button
                          onClick={() => {
                            setIsFlipped(false);
                            setCurrentCardIndex(prev => (prev < flashcardsList.length - 1 ? prev + 1 : 0));
                          }}
                          className="px-4 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-300 text-xs font-mono border border-neutral-800 transition-colors flex items-center gap-1"
                        >
                          <span>Next</span>
                          <ChevronRight size={14} />
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-12 text-neutral-500">No flashcards currently generated.</div>
                  )}
                </div>
              )}

              {/* TAB 3: MOCK EXAM QUIZ */}
              {activeTab === 'quiz' && (
                <div className="max-w-3xl mx-auto space-y-6">
                  <div className="flex items-center justify-between text-xs text-neutral-400 pb-2 border-b border-neutral-800/80">
                    <span className="font-mono uppercase tracking-wider">Exam Simulation Chamber</span>
                    {quizSubmitted && (
                      <span className="font-mono text-emerald-400 font-bold">
                        Score: {quizCorrect}/{mockQuizList.length} ({quizPercent}%)
                      </span>
                    )}
                  </div>

                  <div className="space-y-6">
                    {mockQuizList.map((question, qIdx) => {
                      const isCorrect = question.selectedAnswer === question.answerIndex;

                      return (
                        <div
                          key={question.id}
                          className="bg-neutral-900/60 border border-neutral-800/80 rounded-2xl p-5 space-y-3"
                        >
                          <div className="flex items-start gap-2.5">
                            <span className="w-6 h-6 rounded-lg bg-blue-950 text-cyan-300 font-mono text-xs flex items-center justify-center shrink-0 mt-0.5 font-bold">
                              {qIdx + 1}
                            </span>
                            <h4 className="text-sm font-medium text-white leading-snug">{question.question}</h4>
                          </div>

                          {/* Options */}
                          <div className="space-y-2 pt-1 pl-8">
                            {question.options.map((opt, optIdx) => {
                              const isSelected = question.selectedAnswer === optIdx;
                              const isTargetCorrect = optIdx === question.answerIndex;

                              let btnClasses = 'bg-neutral-950 border-neutral-800 text-neutral-300 hover:border-neutral-700';

                              if (quizSubmitted) {
                                if (isTargetCorrect) {
                                  btnClasses = 'bg-emerald-950/60 border-emerald-500 text-emerald-200 font-semibold';
                                } else if (isSelected && !isTargetCorrect) {
                                  btnClasses = 'bg-red-950/60 border-red-500 text-red-200';
                                }
                              } else if (isSelected) {
                                btnClasses = 'bg-blue-950/80 border-blue-500 text-blue-200 font-medium shadow-md shadow-blue-950/40';
                              }

                              return (
                                <button
                                  key={optIdx}
                                  onClick={() => handleSelectQuizOption(qIdx, optIdx)}
                                  disabled={quizSubmitted}
                                  className={`w-full text-left text-xs px-3.5 py-2.5 rounded-xl border transition-all flex items-center justify-between ${btnClasses}`}
                                >
                                  <span>{opt}</span>
                                  {quizSubmitted && isTargetCorrect && (
                                    <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                                  )}
                                </button>
                              );
                            })}
                          </div>

                          {/* Explanation after submission */}
                          {quizSubmitted && (
                            <div className="pl-8 pt-2">
                              <div className={`p-3 rounded-xl text-xs font-mono border ${
                                isCorrect
                                  ? 'bg-emerald-950/30 border-emerald-800/40 text-emerald-300'
                                  : 'bg-neutral-950 border-neutral-800 text-neutral-300'
                              }`}>
                                <span className="font-bold text-white block mb-1">
                                  {isCorrect ? '✅ Correct Rationale:' : '❌ Parthos Analysis:'}
                                </span>
                                {question.explanation}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Submit / Reset Actions */}
                  <div className="flex items-center justify-center gap-3 pt-4">
                    {!quizSubmitted ? (
                      <button
                        onClick={handleSubmitQuiz}
                        disabled={quizAnswered === 0}
                        className="bg-blue-600 hover:bg-blue-500 text-white font-medium px-6 py-2.5 rounded-xl text-xs shadow-lg shadow-blue-900/30 transition-all border border-blue-400/40 disabled:opacity-50"
                      >
                        Grade My Examination ({quizAnswered}/{mockQuizList.length} Answered)
                      </button>
                    ) : (
                      <button
                        onClick={handleResetQuiz}
                        className="bg-neutral-900 hover:bg-neutral-800 text-neutral-200 font-medium px-6 py-2.5 rounded-xl text-xs border border-neutral-800 transition-all flex items-center gap-2"
                      >
                        <RotateCcw size={14} />
                        <span>Retake Mock Exam</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 4: POMODORO FOCUS */}
              {activeTab === 'pomodoro' && (
                <div className="max-w-md mx-auto space-y-6 flex flex-col items-center text-center py-4">
                  <div className="space-y-1">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-blue-400">
                      {pomodoroMode === 'work' ? 'Deep Work Focus Block' : 'Brain Regeneration Break'}
                    </span>
                    <h3 className="text-lg font-bold text-white">Parthos High-Focus Chamber</h3>
                  </div>

                  {/* Circular Timer Display */}
                  <div className="relative w-56 h-56 flex items-center justify-center">
                    <svg className="w-full h-full -rotate-90">
                      <circle
                        cx="112"
                        cy="112"
                        r="96"
                        className="stroke-neutral-800"
                        strokeWidth="8"
                        fill="transparent"
                      />
                      <circle
                        cx="112"
                        cy="112"
                        r="96"
                        className={pomodoroMode === 'work' ? "stroke-cyan-400" : "stroke-emerald-400"}
                        strokeWidth="8"
                        strokeDasharray={2 * Math.PI * 96}
                        strokeDashoffset={
                          2 * Math.PI * 96 * (1 - pomodoroTimeLeft / (pomodoroMode === 'work' ? 25 * 60 : 5 * 60))
                        }
                        strokeLinecap="round"
                        fill="transparent"
                        style={{ transition: 'stroke-dashoffset 1s linear' }}
                      />
                    </svg>

                    <div className="absolute flex flex-col items-center">
                      <span className="text-4xl font-mono font-bold text-white tracking-wider">
                        {formatTimer(pomodoroTimeLeft)}
                      </span>
                      <span className="text-xs text-neutral-400 mt-1">
                        {pomodoroMode === 'work' ? '25 Min Focus' : '5 Min Break'}
                      </span>
                    </div>
                  </div>

                  {/* Controls */}
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setIsPomodoroRunning(!isPomodoroRunning)}
                      className={`flex items-center gap-2 px-6 py-2.5 rounded-2xl text-xs font-semibold shadow-lg transition-all ${
                        isPomodoroRunning
                          ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-950/40'
                          : 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-900/40'
                      }`}
                    >
                      {isPomodoroRunning ? <Pause size={14} /> : <Play size={14} />}
                      <span>{isPomodoroRunning ? 'Pause Session' : 'Start Focus Block'}</span>
                    </button>

                    <button
                      onClick={() => {
                        setIsPomodoroRunning(false);
                        setPomodoroTimeLeft(pomodoroMode === 'work' ? 25 * 60 : 5 * 60);
                      }}
                      className="p-2.5 rounded-2xl bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white border border-neutral-800 transition-colors"
                      title="Reset Timer"
                    >
                      <RotateCcw size={15} />
                    </button>
                  </div>

                  {/* Completed streak counter */}
                  <div className="flex items-center gap-2 text-xs font-mono text-neutral-400 bg-neutral-900/80 px-4 py-2 rounded-xl border border-neutral-800">
                    <Flame size={14} className="text-amber-400" />
                    <span>Focus Blocks Finished Today: <strong className="text-white">{completedPomodoros}</strong></span>
                  </div>
                </div>
              )}

              {/* TAB 5: HIGH YIELD CONCEPTS */}
              {activeTab === 'concepts' && (
                <div className="max-w-3xl mx-auto space-y-4">
                  <div className="flex items-center justify-between text-xs text-neutral-400 pb-2 border-b border-neutral-800/80">
                    <span className="font-mono uppercase tracking-wider">Formula & Concept Defense Sheet</span>
                    <span className="font-mono text-cyan-400">High-Yield Synthesis</span>
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    {activePlan.keyConcepts.map((concept, idx) => (
                      <div
                        key={idx}
                        className="bg-neutral-900/60 border border-neutral-800/80 rounded-2xl p-4 flex items-start gap-3 hover:border-blue-500/40 transition-colors"
                      >
                        <span className="w-6 h-6 rounded-lg bg-blue-950 text-cyan-300 font-mono text-xs flex items-center justify-center shrink-0 mt-0.5 font-bold">
                          {idx + 1}
                        </span>
                        <p className="text-xs text-neutral-200 leading-relaxed font-sans">{concept}</p>
                      </div>
                    ))}
                  </div>

                  {activePlan.notes && (
                    <div className="bg-neutral-900/40 border border-neutral-800 rounded-2xl p-4 mt-4">
                      <h4 className="text-xs font-semibold text-white mb-1 flex items-center gap-1.5 font-mono">
                        <Sparkles size={13} className="text-cyan-400" />
                        <span>Parthos Examination Strategy Notes:</span>
                      </h4>
                      <p className="text-xs text-neutral-300 leading-relaxed whitespace-pre-line">
                        {activePlan.notes}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Bottom Quick Voice / Prompt Bar to Parthos */}
            {onAskParthos && (
              <div className="px-5 sm:px-8 py-3 border-t border-neutral-800/80 bg-neutral-950/80 flex items-center gap-2 shrink-0">
                <Brain size={16} className="text-blue-400 shrink-0" />
                <input
                  type="text"
                  value={parthosQuery}
                  onChange={(e) => setParthosQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && parthosQuery.trim()) {
                      onAskParthos(`In our study plan for ${activePlan.subject}: ${parthosQuery.trim()}`);
                      setParthosQuery('');
                      onClose();
                    }
                  }}
                  placeholder={`Ask Parthos to tutor or test you on ${activePlan.subject}...`}
                  className="flex-1 bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-blue-500"
                />
                <button
                  onClick={() => {
                    if (parthosQuery.trim()) {
                      onAskParthos(`In our study plan for ${activePlan.subject}: ${parthosQuery.trim()}`);
                      setParthosQuery('');
                      onClose();
                    }
                  }}
                  className="bg-blue-600 hover:bg-blue-500 text-white text-xs px-3.5 py-2 rounded-xl font-medium transition-all shrink-0"
                >
                  Ask Tutor
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Empty placeholder if no active plan */
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-neutral-400 space-y-3">
            <GraduationCap size={48} className="text-blue-500 animate-pulse" />
            <h3 className="text-base font-semibold text-white">Study Mode Protocol Ready</h3>
            <p className="text-xs max-w-sm">
              Use the intake form above or ask Parthos verbally: <br />
              <strong className="text-blue-300">"Parthos activate study mode"</strong> to synthesize your roadmap.
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
