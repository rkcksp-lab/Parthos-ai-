export interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  aspectRatio: string;
  timestamp: number;
}

export type ModelArchetype =
  | 'dna'
  | 'heart'
  | 'atom'
  | 'solar_system'
  | 'brain'
  | 'black_hole'
  | 'engine'
  | 'drone'
  | 'molecule'
  | 'architecture'
  | 'quantum_computer'
  | 'procedural'
  | 'infinite'
  | 'actual_model';

export interface Topic3DModel {
  id: string;
  topic: string;
  archetype: ModelArchetype;
  details: string;
  tags?: string[];
  annotations?: { title: string; desc: string; pos?: [number, number, number] }[];
  colorTheme?: string;
  seed?: string;
  modelUrl?: string;
  fileFormat?: string;
  isActualModel?: boolean;
  uploadedFile?: File;
  stats?: {
    vertices: number;
    triangles: number;
    meshes: number;
    materials: number;
    dimensions?: { x: number; y: number; z: number };
  };
}

export interface VideoScene {
  id: string;
  actNumber: number;
  title: string;
  subtitle: string;
  narration: string;
  durationSeconds: number;
  archetype: ModelArchetype;
  cameraMotion: 'orbit_smooth' | 'macro_dive' | 'spiral_elevation' | 'lateral_pan' | 'dramatic_zoom' | 'zoom_in';
  keyBullets: string[];
  visualTheme: string;
}

export interface VideoPresentation {
  id: string;
  topic: string;
  title: string;
  synopsis: string;
  style: 'documentary' | 'cyberpunk' | 'cinematic' | 'deep_explainer';
  scenes: VideoScene[];
  totalDurationSeconds: number;
  videoUrl?: string;
  timestamp: number;
}

export interface RecordedVideo {
  id: string;
  topic: string;
  url: string;
  timestamp: number;
  durationSeconds: number;
  presentation?: VideoPresentation;
}

export interface StudyFlashcard {
  id: string;
  question: string;
  answer: string;
  hint?: string;
  mastered?: boolean;
}

export interface StudyMockQuestion {
  id: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  selectedAnswer?: number;
}

export interface StudyDayTask {
  id: string;
  text: string;
  completed: boolean;
}

export interface StudyDayMilestone {
  day: number;
  title: string;
  focus: string;
  estimatedHours: number;
  tasks: StudyDayTask[];
  completed?: boolean;
}

export interface StudyPlan {
  id: string;
  subject: string;
  daysRemaining: number;
  examDate?: string;
  targetGoal: string;
  dailyHoursTarget: number;
  dailyMilestones: StudyDayMilestone[];
  flashcards: StudyFlashcard[];
  mockQuestions: StudyMockQuestion[];
  keyConcepts: string[];
  notes?: string;
  related3DTopic?: string;
  createdAt: number;
}

export interface ActionItem {
  id: string;
  type: 'url' | 'download' | 'image' | 'model3d' | 'video' | 'presentation' | 'reminder' | 'todo' | 'integration' | 'memory' | 'knowledge' | 'study';
  url: string;
  name: string;
  imageUrl?: string;
  modelData?: Topic3DModel;
  presentationData?: VideoPresentation;
  knowledgeData?: KnowledgeSynthesisResult;
  memoryData?: MemoryItem;
  studyData?: StudyPlan;
  meta?: any;
}

export interface MemoryItem {
  id: string;
  category: 'preference' | 'topic' | 'fact' | 'project' | 'profile';
  key: string;
  value: string;
  timestamp: number;
  pinned?: boolean;
  source?: string;
}

export interface ExternalSourceCitation {
  id: string;
  title: string;
  url: string;
  domain: string;
  snippet?: string;
  relevanceScore?: number;
}

export interface KnowledgeSynthesisResult {
  id: string;
  query: string;
  headline: string;
  synthesis: string;
  keyTakeaways: string[];
  sources: ExternalSourceCitation[];
  timestamp: number;
  category?: string;
}

export type PersonalityTone = 'formal' | 'friendly' | 'humorous' | 'cyberpunk' | 'concise' | 'custom';

export interface PersonaConfig {
  tone: PersonalityTone;
  customInstructions?: string;
  accentStyle: string;
  verbosity: 'concise' | 'balanced' | 'detailed';
  catchphrase: string;
  callsign: string;
}

export interface ReminderItem {
  id: string;
  title: string;
  dueTime: string;
  priority: 'low' | 'medium' | 'high';
  completed: boolean;
  createdAt: number;
}

export interface TodoItem {
  id: string;
  text: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  category: 'Work' | 'Personal' | 'Research' | 'Ideas' | 'Urgent';
  dueDate?: string;
  createdAt: number;
}

export interface IntegrationItem {
  id: string;
  name: string;
  category: 'Calendar' | 'Email' | 'Smart Home' | 'Music & Media' | 'Developer';
  description: string;
  status: 'connected' | 'simulated' | 'ready';
  icon: string;
  capabilities: string[];
  sampleCommand: string;
}


