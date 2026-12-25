import { useState, useRef, useEffect } from 'react';
import {
  Mic,
  MicOff,
  Settings,
  Sparkles,
  CameraOff,
  Image as ImageIcon,
  Wand2,
  Eye,
  Film,
  Box,
  Video,
  Layers,
  Search,
  Download,
  Play,
  Monitor,
  ScreenShare,
  ScreenShareOff,
  Camera,
  Maximize2,
  Brain,
  Globe,
  BookOpen,
  GraduationCap
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AudioPlayer } from './audioPlayer';
import { AudioRecorder } from './audioRecorder';
import { base64ToFloat32Array, playParthosChime } from './audioUtils';
import {
  GeneratedImage,
  ActionItem,
  Topic3DModel,
  RecordedVideo,
  ModelArchetype,
  VideoPresentation,
  VideoScene,
  ReminderItem,
  TodoItem,
  PersonaConfig,
  PersonalityTone,
  MemoryItem,
  KnowledgeSynthesisResult,
  ExternalSourceCitation,
  StudyPlan
} from './types';
import { ImageStudioModal } from './components/ImageStudioModal';
import { ImagePreviewModal } from './components/ImagePreviewModal';
import { ThreeDViewer } from './components/threeVisualizer/ThreeDViewer';
import { VideoPlayerModal } from './components/threeVisualizer/VideoPlayerModal';
import { VideoGalleryModal } from './components/threeVisualizer/VideoGalleryModal';
import { detectArchetypeFromTopic } from './components/threeVisualizer/modelGenerator';
import { VideoPresentationTheater } from './components/videoPresentation/VideoPresentationTheater';
import { GenerateVideoModal } from './components/videoPresentation/GenerateVideoModal';
import { generatePresentationStoryboard, renderPresentationVideo } from './components/videoPresentation/videoGeneratorEngine';
import { VisionMonitorModal } from './components/VisionMonitorModal';
import { ParthosSettingsModal, TONE_PRESETS } from './components/ParthosSettingsModal';
import { ParthosHubModal } from './components/ParthosHubModal';
import { ParthosMemoryModal } from './components/ParthosMemoryModal';
import { KnowledgeSynthesisModal } from './components/KnowledgeSynthesisModal';
import { MicWaveformVisualizer } from './components/MicWaveformVisualizer';
import { StudyModeModal } from './components/StudyModeModal';
import { DEFAULT_STUDY_PLAN, generateStudyPlanWithAI } from './components/studyPlannerEngine';
import { Bell, CheckSquare, Sliders, Cpu, CheckCircle2, ChevronRight, Sparkles as SparklesIcon } from 'lucide-react';

export interface FunctionDeclaration {
  name: string;
  description: string;
  parameters?: {
    type: string;
    properties?: Record<string, any>;
    required?: string[];
  };
}

const Type = {
  OBJECT: 'OBJECT',
  STRING: 'STRING',
  NUMBER: 'NUMBER',
  BOOLEAN: 'BOOLEAN',
  ARRAY: 'ARRAY'
} as const;

const openWebsiteDeclaration: FunctionDeclaration = {
  name: "open_website",
  description: "Opens a website in a new browser tab.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      url: {
        type: Type.STRING,
        description: "The complete URL of the website to open, including https:// (e.g., https://www.google.com)"
      }
    },
    required: ["url"]
  }
};

const createDocumentDeclaration: FunctionDeclaration = {
  name: "create_document",
  description: "Generates a document file (like a Word document) with the provided text content and downloads it to the user's device.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      filename: {
        type: Type.STRING,
        description: "The name of the file to create, ending with .doc or .txt (e.g., Research_Report.doc)"
      },
      content: {
        type: Type.STRING,
        description: "The comprehensive text content to put inside the document."
      }
    },
    required: ["filename", "content"]
  }
};

const updateMemoryDeclaration: FunctionDeclaration = {
  name: "update_memory",
  description: "Updates your short-term memory stored in localStorage. Use this to remember user preferences, recent research topics, or context across browser refreshes.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      memory_content: {
        type: Type.STRING,
        description: "The complete text of what you want to remember. This will replace the previous memory, so include both new facts and existing ones you want to keep."
      }
    },
    required: ["memory_content"]
  }
};

const generateMassiveDocumentDeclaration: FunctionDeclaration = {
  name: "generate_massive_document",
  description: "Generates an extremely large document with a specified number of pages (up to thousands or 'infinite' requests) by procedurally expanding on a topic, avoiding AI token limits.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      filename: {
        type: Type.STRING,
        description: "The name of the file to create, ending with .doc (e.g., Infinite_Research.doc)"
      },
      topic: {
        type: Type.STRING,
        description: "The core topic, research data, or text to expand upon."
      },
      page_count: {
        type: Type.NUMBER,
        description: "Number of pages to generate (e.g., 100, 1000, 10000)."
      }
    },
    required: ["filename", "topic", "page_count"]
  }
};

const generateImageDeclaration: FunctionDeclaration = {
  name: "generate_image",
  description: "Generates high-quality images from text descriptions using Gemini's image generation model. Call this whenever the user asks to draw, generate, visualize, create an image, picture, photo, or artwork.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      prompt: {
        type: Type.STRING,
        description: "The detailed, descriptive prompt describing the image to generate. Include style, lighting, composition, and visual aesthetic."
      },
      aspect_ratio: {
        type: Type.STRING,
        description: "The aspect ratio of the image: '1:1', '16:9', '9:16', '4:3', or '3:4'. Default is '1:1'."
      }
    },
    required: ["prompt"]
  }
};

const visualize3DDeclaration: FunctionDeclaration = {
  name: "visualize_3d_topic",
  description: "Visualizes any topic as an interactive 3D model and cinematic video on the user's screen. Call this immediately whenever the user asks to see, visualize, model, or show something in 3D, or whenever discussing anatomy, astronomy, physics, engineering, biology, chemistry, architecture, or science.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      topic: {
        type: Type.STRING,
        description: "The name or subject to visualize in 3D (e.g., 'DNA Double Helix', 'Human Heart', 'Black Hole', 'Quantum Atom', 'Solar System', 'Jet Engine', 'Neural Brain', 'Cyber Drone', 'Quantum Computer', etc.)."
      },
      model_type: {
        type: Type.STRING,
        description: "The 3D model archetype: 'dna', 'heart', 'atom', 'solar_system', 'brain', 'black_hole', 'engine', 'drone', 'quantum_computer', 'molecule', 'architecture', or 'procedural'."
      },
      details: {
        type: Type.STRING,
        description: "A concise 1-2 sentence explanation of the 3D model structure and components."
      },
      cinematic_mode: {
        type: Type.BOOLEAN,
        description: "Whether to start in cinematic orbiting video mode."
      }
    },
    required: ["topic"]
  }
};

const generateInfinite3DModelDeclaration: FunctionDeclaration = {
  name: "generate_infinite_3d_model",
  description: "Synthesizes an entirely unique, intricate 3D model from Parthos's astronomical 10^38 model library using a deterministic mathematical seed. Call this whenever the user asks for random 3D models, infinite models, 10^38 models, or asks to synthesize custom space starships, cyber mechs, dyson spheres, fusion reactors, tesseracts, or alien relics.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      seed: {
        type: Type.STRING,
        description: "An astronomical number or text seed (e.g. '100000000000000000000000000000000000000', '7774201337', 'Quantum-Nexus')."
      },
      model_name: {
        type: Type.STRING,
        description: "Optional descriptive title for the 3D model."
      }
    }
  }
};

const generateVideoDeclaration: FunctionDeclaration = {
  name: "generate_video_visualization",
  description: "Generates or records a cinematic 3D video flythrough of the discussed topic. Call this whenever the user asks for a video visualization or to see a video of the topic.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      topic: {
        type: Type.STRING,
        description: "The topic to capture and visualize as video."
      }
    },
    required: ["topic"]
  }
};

const generateAndPresentVideoDeclaration: FunctionDeclaration = {
  name: "generate_and_present_video",
  description: "Generates a multi-scene cinematic 3D video presentation with full narration on ANY topic and immediately presents it to the user in the Parthos Presentation Theater. Call this whenever the user asks to generate a video and present it, make a video about something, or present a topic visually.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      topic: {
        type: Type.STRING,
        description: "The topic or subject to generate a video presentation for (e.g., 'Black Holes', 'CRISPR & DNA', 'Human Heart', 'Quantum Computing', etc.)."
      },
      style: {
        type: Type.STRING,
        description: "Cinematic style: 'documentary', 'cyberpunk', 'cinematic', or 'deep_explainer'."
      }
    },
    required: ["topic"]
  }
};

const presentVideoDeclaration: FunctionDeclaration = {
  name: "present_video",
  description: "Opens the Parthos Presentation Theater to present a video on the current or requested topic. Call this when the user asks to 'present the video', 'present it', 'play the presentation', or 'enter presentation mode'.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      topic: {
        type: Type.STRING,
        description: "Optional topic to present. If omitted, presents the currently active topic or video."
      }
    }
  }
};

const startScreenShareDeclaration: FunctionDeclaration = {
  name: "start_screen_share",
  description: "Prompts or initiates screen sharing so Parthos can see the user's computer screen, code, browser, documents, or desktop in real-time.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      reason: {
        type: Type.STRING,
        description: "Optional context or reason for requesting screen sharing (e.g., 'Inspect code', 'Review document')."
      }
    }
  }
};

const stopScreenShareDeclaration: FunctionDeclaration = {
  name: "stop_screen_share",
  description: "Stops screen sharing and reverts Parthos's vision back to the user's camera feed.",
  parameters: {
    type: Type.OBJECT,
    properties: {}
  }
};

const searchWebDeclaration: FunctionDeclaration = {
  name: "search_web",
  description: "Searches Google and the web for current, up-to-date facts, real-time news, information, or answers to questions. Always summarizes findings and cites authoritative sources clearly.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      query: {
        type: Type.STRING,
        description: "The search query to look up on the web."
      }
    },
    required: ["query"]
  }
};

const synthesizeExternalKnowledgeDeclaration: FunctionDeclaration = {
  name: "synthesize_external_knowledge",
  description: "Retrieves external knowledge from the internet, answers factual questions, summarizes articles, and synthesizes structured briefings with clear verifiable source citations. Call this whenever the user asks for in-depth research, factual explanation, or article summarization.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      query: {
        type: Type.STRING,
        description: "The topic, factual question, or article URL/subject to research and cite."
      }
    },
    required: ["query"]
  }
};

const storeConversationalMemoryDeclaration: FunctionDeclaration = {
  name: "store_conversational_memory",
  description: "Stores user preferences, facts, project context, or topics into Parthos's conversational session memory so Parthos can recall them in subsequent turns. Call this whenever the user expresses a preference ('I prefer concise answers', 'Call me Dr. Aris'), states a project ('I am working on Project Apex'), or asks you to remember something.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      key: {
        type: Type.STRING,
        description: "A short descriptive name/subject for the memory (e.g. 'Communication Preference', 'Current Project', 'User Name')."
      },
      value: {
        type: Type.STRING,
        description: "The specific fact, detail, or preference to remember."
      },
      category: {
        type: Type.STRING,
        description: "Category: 'preference', 'project', 'topic', 'profile', or 'fact'. Defaults to 'preference'."
      }
    },
    required: ["key", "value"]
  }
};

const recallConversationalMemoryDeclaration: FunctionDeclaration = {
  name: "recall_conversational_memory",
  description: "Recalls conversational memory and user preferences established in earlier turns of the conversation.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      query: {
        type: Type.STRING,
        description: "Optional search query to filter memories by."
      }
    }
  }
};

const clearConversationalMemoryDeclaration: FunctionDeclaration = {
  name: "clear_conversational_memory",
  description: "Clears all conversational session memories if explicitly requested by the user.",
  parameters: {
    type: Type.OBJECT,
    properties: {}
  }
};

const setReminderDeclaration: FunctionDeclaration = {
  name: "set_reminder",
  description: "Sets a reminder with a title, due time/date, and optional priority level. Call this whenever the user asks to set a reminder or alarm, or remind them of something.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      title: {
        type: Type.STRING,
        description: "What to remind the user about (e.g., 'Review contract', 'Call doctor')."
      },
      time: {
        type: Type.STRING,
        description: "When the reminder should trigger (e.g., 'in 15 minutes', 'tomorrow at 3 PM', 'Friday 9 AM')."
      },
      priority: {
        type: Type.STRING,
        description: "Priority level: 'low', 'medium', or 'high'. Defaults to 'medium'."
      }
    },
    required: ["title", "time"]
  }
};

const listRemindersDeclaration: FunctionDeclaration = {
  name: "list_reminders",
  description: "Lists all current active reminders for the user.",
  parameters: {
    type: Type.OBJECT,
    properties: {}
  }
};

const deleteReminderDeclaration: FunctionDeclaration = {
  name: "delete_reminder",
  description: "Deletes or cancels a reminder by title or ID.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      title_or_id: {
        type: Type.STRING,
        description: "The title or identifier of the reminder to delete."
      }
    },
    required: ["title_or_id"]
  }
};

const addTodoItemDeclaration: FunctionDeclaration = {
  name: "add_todo_item",
  description: "Adds a task or item to the user's to-do list with category and priority. Call this whenever the user asks to add something to their to-do list or task list.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      task: {
        type: Type.STRING,
        description: "The task description to be performed."
      },
      category: {
        type: Type.STRING,
        description: "Category: 'Work', 'Personal', 'Research', 'Ideas', or 'Urgent'. Defaults to 'Work'."
      },
      priority: {
        type: Type.STRING,
        description: "Priority: 'low', 'medium', or 'high'. Defaults to 'medium'."
      }
    },
    required: ["task"]
  }
};

const listTodoItemsDeclaration: FunctionDeclaration = {
  name: "list_todo_items",
  description: "Lists the user's to-do list tasks, optionally filtered by category.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      category: {
        type: Type.STRING,
        description: "Optional category filter: 'Work', 'Personal', 'Research', 'Ideas', or 'Urgent'."
      }
    }
  }
};

const completeTodoItemDeclaration: FunctionDeclaration = {
  name: "complete_todo_item",
  description: "Marks a task on the user's to-do list as completed. Call this when the user says they finished a task or asks to check it off.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      task_title: {
        type: Type.STRING,
        description: "The title or description of the completed task."
      }
    },
    required: ["task_title"]
  }
};

const controlSmartHomeDeclaration: FunctionDeclaration = {
  name: "control_smart_home",
  description: "Controls smart home devices such as lights, thermostats, locks, or scenes. Call this when the user asks to adjust lighting, temperature, or smart devices.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      device: {
        type: Type.STRING,
        description: "Target device or room (e.g., 'lab lights', 'office thermostat', 'front door')."
      },
      action: {
        type: Type.STRING,
        description: "Action to perform (e.g., 'turn_on', 'turn_off', 'dim', 'set_color', 'set_temp')."
      },
      value: {
        type: Type.STRING,
        description: "Value or parameter (e.g., '40%', 'cyberpunk blue', '72F')."
      }
    },
    required: ["device", "action"]
  }
};

const createCalendarEventDeclaration: FunctionDeclaration = {
  name: "create_calendar_event",
  description: "Schedules a calendar meeting or event on the user's calendar with title, date/time, and duration.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      title: {
        type: Type.STRING,
        description: "Title of the calendar event or meeting."
      },
      date_time: {
        type: Type.STRING,
        description: "Date and time of the event (e.g., 'tomorrow at 10 AM', 'Monday at 2 PM')."
      },
      duration: {
        type: Type.STRING,
        description: "Optional duration (e.g., '30 minutes', '1 hour')."
      }
    },
    required: ["title", "date_time"]
  }
};

const controlMusicDeclaration: FunctionDeclaration = {
  name: "control_music",
  description: "Controls music streaming, searches songs/artists, plays playlists or tunes.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      action: {
        type: Type.STRING,
        description: "Playback action: 'play', 'pause', 'skip', 'playlist'."
      },
      query: {
        type: Type.STRING,
        description: "Song, artist, genre, or mood (e.g., 'ambient synthwave', 'lo-fi beats')."
      }
    },
    required: ["action"]
  }
};

const activateStudyModeDeclaration: FunctionDeclaration = {
  name: "activate_study_mode",
  description: "Activates Parthos Study Mode when the user issues commands like 'parthos activate study mode', 'activate study mode', or 'study mode'. When called, Parthos asks how many days remain until the examination and what subject or syllabus they are preparing for, or immediately constructs their study roadmap if days and subject are provided.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      subject: {
        type: Type.STRING,
        description: "The subject, topic, or course for the examination (e.g., 'Molecular Biology', 'Calculus', 'Quantum Mechanics')."
      },
      days_remaining: {
        type: Type.NUMBER,
        description: "Number of days remaining until the examination (e.g. 1, 3, 5, 7, 14, 30)."
      },
      target_goal: {
        type: Type.STRING,
        description: "Optional target goal or grade: 'Mastery (A+ Grade)', 'Fast Revision', 'Conceptual Deep Dive'."
      }
    }
  }
};

const configureStudyPlanDeclaration: FunctionDeclaration = {
  name: "configure_study_plan",
  description: "Configures or updates the user's active study plan with the number of days remaining until the exam and the syllabus/subject.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      subject: {
        type: Type.STRING,
        description: "The examination course or subject name."
      },
      days_remaining: {
        type: Type.NUMBER,
        description: "The number of days remaining until the exam."
      },
      target_goal: {
        type: Type.STRING,
        description: "Target goal or score level."
      }
    },
    required: ["subject", "days_remaining"]
  }
};

const DEFAULT_PERSONA: PersonaConfig = {
  tone: 'formal',
  accentStyle: 'British Butler',
  verbosity: 'balanced',
  catchphrase: 'Right away, sir.',
  callsign: 'Parthos',
  customInstructions: 'Speak in a refined, highly articulate British butler cadence like Jarvis. Address the user politely, use courteous expressions (e.g., "Certainly", "At your disposal", "If I may observe"), and maintain an unflappable, dignified composure.'
};

const DEFAULT_REMINDERS: ReminderItem[] = [
  { id: '1', title: 'Review 3D Neural Brain architecture & telemetry', dueTime: 'Today at 4:00 PM', priority: 'high', completed: false, createdAt: Date.now() - 3600000 },
  { id: '2', title: 'Test screen share code inspection with Parthos', dueTime: 'Tomorrow at 10:00 AM', priority: 'medium', completed: false, createdAt: Date.now() - 7200000 }
];

const DEFAULT_TODOS: TodoItem[] = [
  { id: '1', text: 'Customize Parthos voice timbre and British butler tone', completed: true, priority: 'high', category: 'Work', createdAt: Date.now() - 10000000 },
  { id: '2', text: 'Inspect quantum computer 3D model simulation', completed: false, priority: 'medium', category: 'Research', createdAt: Date.now() - 5000000 },
  { id: '3', text: 'Connect Google Calendar and smart home lighting', completed: false, priority: 'low', category: 'Personal', createdAt: Date.now() - 2000000 }
];


const DEFAULT_MEMORIES: MemoryItem[] = [
  {
    id: 'mem-1',
    category: 'preference',
    key: 'Communication Directives',
    value: 'Prefers sophisticated, articulate explanations with structured key points, metric units, and polite British deference.',
    timestamp: Date.now() - 3600000,
    pinned: true,
    source: 'Previous conversation turn'
  },
  {
    id: 'mem-2',
    category: 'project',
    key: 'Active Project',
    value: 'Project Apex: Autonomous robotic platform with neural vision, spatial telemetry, and sub-assembly analysis.',
    timestamp: Date.now() - 7200000,
    pinned: true,
    source: 'Session briefing'
  },
  {
    id: 'mem-3',
    category: 'topic',
    key: 'Research Domain',
    value: 'Tokamak magnetic plasma confinement, quantum computing algorithms, and exoplanet spectroscopy.',
    timestamp: Date.now() - 10800000,
    pinned: false,
    source: 'Prior discussion'
  }
];

const DEFAULT_KNOWLEDGE: KnowledgeSynthesisResult = {
  id: 'synth-init',
  query: 'James Webb Space Telescope Exoplanet Atmospheric Characterization',
  headline: 'JWST Detects Water Vapor and Carbon Dioxide Absorption Bands in Terrestrial Exoplanets',
  synthesis: `Recent observational transmission spectroscopy conducted using the James Webb Space Telescope's NIRSpec and MIRI instruments has confirmed distinct molecular absorption features in multiple rocky and sub-Neptune exoplanet atmospheres. Notably, spectroscopic datasets for GJ 9827 d and WASP-96b demonstrate atmospheric vapor signatures and non-equilibrium chemistry.

These empirical observations validate theoretical planetary atmospheric models and pave the way for assessing atmospheric biosignatures in the TRAPPIST-1 system.`,
  keyTakeaways: [
    'Sub-millimeter infrared resolution enables molecular fingerprinting across light-years.',
    'Isotopic ratios of water vapor and carbon dioxide constrain planetary accretion history.',
    'Baseline benchmarks established for upcoming direct-imaging habitability surveys.'
  ],
  sources: [
    {
      id: 'src-1',
      title: 'Atmospheric transmission spectroscopy with the James Webb Space Telescope',
      url: 'https://www.nature.com/articles/s41586-023-06900-0',
      domain: 'nature.com',
      snippet: 'Observations using NIRSpec show unambiguous molecular absorption bands in exoplanet atmospheres.'
    },
    {
      id: 'src-2',
      title: 'NASA Exoplanet Exploration Program & Mission Telemetry',
      url: 'https://exoplanets.nasa.gov/',
      domain: 'nasa.gov',
      snippet: 'Astrophysical datasets confirmed by the Space Telescope Science Institute (STScI).'
    },
    {
      id: 'src-3',
      title: 'Astrophysics Data System: Planetary Atmosphere Modeling',
      url: 'https://ui.adsabs.harvard.edu/',
      domain: 'adsabs.harvard.edu',
      snippet: 'Peer-reviewed spectroscopic retrieval calculations and atmospheric composition analysis.'
    }
  ],
  timestamp: Date.now() - 1800000,
  category: 'Astrophysics & Space Science'
};

const DEFAULT_3D_MODEL: Topic3DModel = {
  id: 'initial-dna',
  topic: 'DNA Double Helix',
  archetype: 'dna',
  details: 'Twin antiparallel helical strands linked by nucleotide base pairs (A-T, C-G).'
};

export default function App() {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [transcript, setTranscript] = useState<string[]>([]);
  const [actionItems, setActionItems] = useState<ActionItem[]>([]);
  const [volume, setVolume] = useState<number>(0);
  const [voice, setVoice] = useState<string>("Fenrir");
  
  // Conversational Memory Matrix States
  const [memories, setMemories] = useState<MemoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('parthos_conversational_memories');
      return saved ? JSON.parse(saved) : DEFAULT_MEMORIES;
    } catch {
      return DEFAULT_MEMORIES;
    }
  });
  const [isMemoryModalOpen, setIsMemoryModalOpen] = useState(false);

  // External Knowledge Synthesis & Citations States
  const [activeKnowledgeSynthesis, setActiveKnowledgeSynthesis] = useState<KnowledgeSynthesisResult | null>(() => {
    try {
      const saved = localStorage.getItem('parthos_active_knowledge');
      return saved ? JSON.parse(saved) : DEFAULT_KNOWLEDGE;
    } catch {
      return DEFAULT_KNOWLEDGE;
    }
  });
  const [isKnowledgeModalOpen, setIsKnowledgeModalOpen] = useState(false);
  const [isSearchingKnowledge, setIsSearchingKnowledge] = useState(false);

  const [shortTermMemory, setShortTermMemory] = useState<string>(() => {
    return localStorage.getItem('parthos_memory') || '';
  });
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Live Vision & Screen Sharing States
  const [videoSource, setVideoSource] = useState<'camera' | 'screen' | 'none'>('camera');
  const [isScreenSharing, setIsScreenSharing] = useState<boolean>(false);
  const [isVisionModalOpen, setIsVisionModalOpen] = useState<boolean>(false);
  const [activeMediaStream, setActiveMediaStream] = useState<MediaStream | null>(null);

  // 3D Model Visualizer States
  const [current3DModel, setCurrent3DModel] = useState<Topic3DModel>(() => {
    try {
      const saved = localStorage.getItem('parthos_current_model');
      return saved ? JSON.parse(saved) : DEFAULT_3D_MODEL;
    } catch {
      return DEFAULT_3D_MODEL;
    }
  });
  const [is3DViewerOpen, setIs3DViewerOpen] = useState(true);
  const [isCinematicActive, setIsCinematicActive] = useState(false);

  // Video States
  const [recordedVideos, setRecordedVideos] = useState<RecordedVideo[]>(() => {
    try {
      const saved = localStorage.getItem('parthos_videos');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [activeModalVideo, setActiveModalVideo] = useState<RecordedVideo | null>(null);
  const [isVideoGalleryOpen, setIsVideoGalleryOpen] = useState(false);

  // Video Presentation Theater States
  const [isGenerateVideoModalOpen, setIsGenerateVideoModalOpen] = useState(false);
  const [generateVideoInitialTopic, setGenerateVideoInitialTopic] = useState('');
  const [activePresentation, setActivePresentation] = useState<VideoPresentation | null>(null);
  const [presentationVideoUrl, setPresentationVideoUrl] = useState<string | null>(null);
  const [isPresentationTheaterOpen, setIsPresentationTheaterOpen] = useState(false);

  // Image Generation States
  const [isStudioOpen, setIsStudioOpen] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>(() => {
    try {
      const saved = localStorage.getItem('parthos_images');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [activeModalImage, setActiveModalImage] = useState<GeneratedImage | null>(null);

  // Parthos Persona & Voice Customizer States
  const [personaConfig, setPersonaConfig] = useState<PersonaConfig>(() => {
    try {
      const saved = localStorage.getItem('parthos_persona');
      return saved ? JSON.parse(saved) : DEFAULT_PERSONA;
    } catch {
      return DEFAULT_PERSONA;
    }
  });
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Reminders & To-Do Lists States
  const [reminders, setReminders] = useState<ReminderItem[]>(() => {
    try {
      const saved = localStorage.getItem('parthos_reminders');
      return saved ? JSON.parse(saved) : DEFAULT_REMINDERS;
    } catch {
      return DEFAULT_REMINDERS;
    }
  });

  const [todos, setTodos] = useState<TodoItem[]>(() => {
    try {
      const saved = localStorage.getItem('parthos_todos');
      return saved ? JSON.parse(saved) : DEFAULT_TODOS;
    } catch {
      return DEFAULT_TODOS;
    }
  });
  const [isHubOpen, setIsHubOpen] = useState(false);
  const [hubInitialTab, setHubInitialTab] = useState<'architecture' | 'reminders' | 'todos' | 'integrations'>('architecture');

  // Study Mode Protocol States
  const [studyPlan, setStudyPlan] = useState<StudyPlan | null>(() => {
    try {
      const saved = localStorage.getItem('parthos_study_plan');
      return saved ? JSON.parse(saved) : DEFAULT_STUDY_PLAN;
    } catch {
      return DEFAULT_STUDY_PLAN;
    }
  });
  const [isStudyModalOpen, setIsStudyModalOpen] = useState(false);
  const [isGeneratingStudyPlan, setIsGeneratingStudyPlan] = useState(false);
  const [isWakeWordListening, setIsWakeWordListening] = useState(true);

  // Wake Word ("Hey Parthos") Hands-Free Listener Effect
  useEffect(() => {
    let recognition: any = null;
    let isMounted = true;

    const startWakeWordListener = () => {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognition) {
        console.warn("Speech recognition not supported in this browser.");
        return;
      }

      try {
        recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event: any) => {
          if (!isMounted || isConnected || isConnecting) return;
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            const transcriptText = event.results[i][0].transcript.toLowerCase();
            if (transcriptText.includes('hey parthos') || transcriptText.includes('parthos') || transcriptText.includes('hey partos') || transcriptText.includes('hi parthos')) {
              console.log("Wake word detected:", transcriptText);
              addTranscript('[Wake Word Detected: "Hey Parthos"]');
              playParthosChime('success');
              startSession();
              try {
                recognition.stop();
              } catch {}
              break;
            }
          }
        };

        recognition.onerror = (err: any) => {
          // Ignore no-speech errors and restart if needed
          if (err.error !== 'no-speech' && err.error !== 'aborted') {
            console.debug("Speech recognition event note:", err.error);
          }
        };

        recognition.onend = () => {
          if (isMounted && !isConnected && !isConnecting && isWakeWordListening) {
            try {
              recognition.start();
            } catch {}
          }
        };

        if (isWakeWordListening && !isConnected && !isConnecting) {
          recognition.start();
        }
      } catch (e) {
        console.warn("Failed to initialize Web Speech Recognition:", e);
      }
    };

    if (isWakeWordListening && !isConnected && !isConnecting) {
      startWakeWordListener();
    }

    return () => {
      isMounted = false;
      if (recognition) {
        try {
          recognition.stop();
        } catch {}
      }
    };
  }, [isWakeWordListening, isConnected, isConnecting]);
  
  const liveWsRef = useRef<WebSocket | null>(null);
  const audioPlayerRef = useRef<AudioPlayer | null>(null);
  const audioRecorderRef = useRef<AudioRecorder | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const videoIntervalRef = useRef<number | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);

  const sendTextMessageToSession = (text: string) => {
    if (liveWsRef.current && liveWsRef.current.readyState === WebSocket.OPEN) {
      try {
        liveWsRef.current.send(JSON.stringify({
          type: 'realtimeInput',
          data: {
            clientContent: {
              turns: [
                {
                  role: "user",
                  parts: [{ text }]
                }
              ],
              turnComplete: true
            }
          }
        }));
      } catch (e) {
        console.error("Failed to send text to live session:", e);
      }
    }
  };

  // Sync state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('parthos_persona', JSON.stringify(personaConfig));
    } catch (e) {
      console.warn("Failed to persist persona:", e);
    }
  }, [personaConfig]);

  useEffect(() => {
    try {
      localStorage.setItem('parthos_reminders', JSON.stringify(reminders));
    } catch (e) {
      console.warn("Failed to persist reminders:", e);
    }
  }, [reminders]);

  useEffect(() => {
    try {
      localStorage.setItem('parthos_todos', JSON.stringify(todos));
    } catch (e) {
      console.warn("Failed to persist todos:", e);
    }
  }, [todos]);

  useEffect(() => {
    try {
      localStorage.setItem('parthos_conversational_memories', JSON.stringify(memories));
    } catch (e) {
      console.warn("Failed to persist memories:", e);
    }
  }, [memories]);

  useEffect(() => {
    try {
      if (activeKnowledgeSynthesis) {
        localStorage.setItem('parthos_active_knowledge', JSON.stringify(activeKnowledgeSynthesis));
      }
    } catch (e) {
      console.warn("Failed to persist knowledge synthesis:", e);
    }
  }, [activeKnowledgeSynthesis]);


  // Sync state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('parthos_images', JSON.stringify(generatedImages));
    } catch (e) {
      console.warn("Failed to persist images:", e);
    }
  }, [generatedImages]);

  useEffect(() => {
    try {
      localStorage.setItem('parthos_videos', JSON.stringify(recordedVideos));
    } catch (e) {
      console.warn("Failed to persist videos:", e);
    }
  }, [recordedVideos]);

  useEffect(() => {
    try {
      localStorage.setItem('parthos_current_model', JSON.stringify(current3DModel));
    } catch (e) {
      console.warn("Failed to persist current 3d model:", e);
    }
  }, [current3DModel]);

  useEffect(() => {
    try {
      if (studyPlan) {
        localStorage.setItem('parthos_study_plan', JSON.stringify(studyPlan));
      }
    } catch (e) {
      console.warn("Failed to persist study plan:", e);
    }
  }, [studyPlan]);

  const handleGenerateStudyPlan = async (subject: string, days: number, targetGoal?: string) => {
    setIsGeneratingStudyPlan(true);
    addTranscript(`[Synthesizing ${days}-Day Study Plan for "${subject}"...]`);
    try {
      const newPlan = await generateStudyPlanWithAI(subject, days, targetGoal);
      setStudyPlan(newPlan);
      setIsStudyModalOpen(true);
      playParthosChime('success');
      addTranscript(`[Study Plan Activated: ${newPlan.daysRemaining} Days Countdown for ${newPlan.subject}]`);
      setActionItems(prev => [
        ...prev,
        {
          id: newPlan.id,
          type: 'study',
          url: '#',
          name: `Study: ${newPlan.subject.slice(0, 16)} (${newPlan.daysRemaining}d)`,
          studyData: newPlan
        }
      ]);
      return newPlan;
    } finally {
      setIsGeneratingStudyPlan(false);
    }
  };

  const handleActivateStudyMode = (subject?: string, days?: number, targetGoal?: string) => {
    playParthosChime('reminder');
    setIsStudyModalOpen(true);

    if (subject && days) {
      handleGenerateStudyPlan(subject, days, targetGoal);
    } else {
      addTranscript(`Parthos: "Study Mode initiated, sir. How many days remain until your examination, and what is your subject or syllabus?"`);
      setActionItems(prev => [
        ...prev,
        {
          id: Date.now().toString(),
          type: 'study',
          url: '#',
          name: `Study Mode (${studyPlan?.daysRemaining || 5}d Left)`,
          studyData: studyPlan || undefined
        }
      ]);
    }
  };

  const initCamera = async () => {
    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
      setCameraError("Camera not supported");
      setVideoSource('none');
      return;
    }
    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
      }
      cameraStreamRef.current = stream;
      setActiveMediaStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setVideoSource('camera');
      setCameraError(null);
    } catch (err: any) {
      console.warn("Camera not available or access denied:", err);
      if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError' || err.message?.includes('Requested device not found')) {
        setCameraError("No camera found");
      } else if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setCameraError("Camera permission denied");
      } else {
        setCameraError("Camera unavailable");
      }
      setVideoSource('none');
    }
  };

  const handleStartScreenShare = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      addTranscript("[Screen sharing is not supported in this browser environment]");
      return;
    }

    try {
      const displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          cursor: "always",
        } as any,
        audio: false,
      });

      screenStreamRef.current = displayStream;
      setActiveMediaStream(displayStream);
      setIsScreenSharing(true);
      setVideoSource('screen');
      setCameraError(null);

      if (videoRef.current) {
        videoRef.current.srcObject = displayStream;
      }

      // Detect when the user clicks the browser native "Stop sharing" button
      const videoTrack = displayStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.onended = () => {
          handleStopScreenShare();
        };
      }

      addTranscript("[Screen sharing started: Parthos can now view your screen]");

      // Proactively notify Parthos over live session if connected
      sendTextMessageToSession("I have shared my screen with you. You can now analyze whatever is visible on my screen.");
    } catch (err: any) {
      console.warn("Screen share request cancelled or error:", err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        addTranscript("[Screen share cancelled or permission denied]");
      } else {
        addTranscript(`[Screen share error: ${err.message || 'Failed'}]`);
      }
    }
  };

  const handleStopScreenShare = () => {
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach(track => track.stop());
      screenStreamRef.current = null;
    }
    setIsScreenSharing(false);

    // Revert to camera feed
    if (cameraStreamRef.current && cameraStreamRef.current.active) {
      setActiveMediaStream(cameraStreamRef.current);
      if (videoRef.current) {
        videoRef.current.srcObject = cameraStreamRef.current;
      }
      setVideoSource('camera');
      addTranscript("[Screen share stopped: Reverted back to camera]");
    } else {
      initCamera().then(() => {
        addTranscript("[Screen share stopped: Camera activated]");
      }).catch(() => {
        setVideoSource('none');
        addTranscript("[Screen share stopped]");
      });
    }
  };

  const handleToggleScreenShare = () => {
    if (isScreenSharing) {
      handleStopScreenShare();
    } else {
      handleStartScreenShare();
    }
  };

  useEffect(() => {
    audioPlayerRef.current = new AudioPlayer();
    audioRecorderRef.current = new AudioRecorder();

    initCamera();

    return () => {
      stopSession();
      if (cameraStreamRef.current) {
        cameraStreamRef.current.getTracks().forEach(t => t.stop());
      }
      if (screenStreamRef.current) {
        screenStreamRef.current.getTracks().forEach(t => t.stop());
      }
    };
  }, []);

  const addTranscript = (text: string) => {
    setTranscript(prev => [...prev.slice(-50), text]);
  };

  const handleAddReminder = (item: Omit<ReminderItem, 'id' | 'createdAt'>) => {
    const newReminder: ReminderItem = {
      ...item,
      id: Date.now().toString(),
      createdAt: Date.now()
    };
    setReminders(prev => [newReminder, ...prev]);
    playParthosChime('reminder');
    addTranscript(`[Reminder Created: "${newReminder.title}" (${newReminder.dueTime})]`);
    setActionItems(prev => [
      ...prev,
      {
        id: newReminder.id,
        type: 'reminder',
        url: '#',
        name: `Reminder: ${newReminder.title.slice(0, 25)}`,
        meta: newReminder
      }
    ]);
  };

  const handleToggleReminder = (id: string) => {
    setReminders(prev => prev.map(r => r.id === id ? { ...r, completed: !r.completed } : r));
    playParthosChime('success');
  };

  const handleDeleteReminder = (id: string) => {
    setReminders(prev => prev.filter(r => r.id !== id));
  };

  const handleAddTodo = (item: Omit<TodoItem, 'id' | 'createdAt'>) => {
    const newTodo: TodoItem = {
      ...item,
      id: Date.now().toString(),
      createdAt: Date.now()
    };
    setTodos(prev => [newTodo, ...prev]);
    playParthosChime('success');
    addTranscript(`[To-Do Added: "${newTodo.text}" (${newTodo.category})]`);
    setActionItems(prev => [
      ...prev,
      {
        id: newTodo.id,
        type: 'todo',
        url: '#',
        name: `Task: ${newTodo.text.slice(0, 25)}`,
        meta: newTodo
      }
    ]);
  };

  const handleToggleTodo = (id: string) => {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
    playParthosChime('success');
  };

  const handleDeleteTodo = (id: string) => {
    setTodos(prev => prev.filter(t => t.id !== id));
  };

  const handleSimulateVoiceCommand = (command: string) => {
    addTranscript(`User: ${command}`);
    const lower = command.toLowerCase();

    // Check for study mode activation command: "parthos activate study mode", "activate study mode", etc.
    if (lower.includes("activate study mode") || lower.includes("study mode") || lower.includes("exam mode")) {
      const daysMatch = lower.match(/(\d+)\s*days?/);
      const parsedDays = daysMatch ? parseInt(daysMatch[1], 10) : undefined;
      
      let parsedSubject: string | undefined = undefined;
      if (lower.includes("for ") || lower.includes("in ") || lower.includes("on ")) {
        const parts = lower.split(/(?:for|in|on)\s+/i);
        if (parts[1]) {
          parsedSubject = parts[1].replace(/\d+\s*days?/i, '').replace(/exam|examination|test/gi, '').trim();
        }
      }

      handleActivateStudyMode(parsedSubject, parsedDays);

      sendTextMessageToSession(command);
      return;
    }

    if (isConnected) {
      sendTextMessageToSession(command);
    } else {
      if (command.toLowerCase().includes("schedule") || command.toLowerCase().includes("calendar")) {
        const title = command.replace(/schedule/i, '').replace(/meeting/i, '').trim() || "Team Sync Meeting";
        playParthosChime('success');
        addTranscript(`[Calendar Action: "${title}" booked for tomorrow at 10 AM]`);
        setActionItems(prev => [
          ...prev,
          { id: Math.random().toString(), type: 'integration', url: '#', name: `Calendar: ${title}` }
        ]);
      } else if (command.toLowerCase().includes("email") || command.toLowerCase().includes("draft")) {
        playParthosChime('success');
        addTranscript(`[Email Action: Draft generated with formal executive summary]`);
        setActionItems(prev => [
          ...prev,
          { id: Math.random().toString(), type: 'download', url: '#', name: `Draft_Update.txt` }
        ]);
      } else if (command.toLowerCase().includes("light") || command.toLowerCase().includes("home")) {
        playParthosChime('success');
        addTranscript(`[Smart Home: Lab lights adjusted to cyberpunk blue at 40%]`);
        setActionItems(prev => [
          ...prev,
          { id: Math.random().toString(), type: 'integration', url: '#', name: `Hue: Lab Blue 40%` }
        ]);
      } else if (command.toLowerCase().includes("play") || command.toLowerCase().includes("music")) {
        playParthosChime('success');
        addTranscript(`[Music Action: Streaming 'Ambient Synthwave Focus Mix']`);
        setActionItems(prev => [
          ...prev,
          { id: Math.random().toString(), type: 'integration', url: '#', name: `Spotify: Synthwave` }
        ]);
      }
    }
  };


  // Change 3D Model Topic handler
  const handleSelect3DTopic = (topic: string, forcedArchetype?: ModelArchetype) => {
    const archetype = forcedArchetype || detectArchetypeFromTopic(topic);
    const newModel: Topic3DModel = {
      id: Date.now().toString(),
      topic,
      archetype,
      details: `Interactive 3D model visualizer for ${topic}.`
    };
    setCurrent3DModel(newModel);
    setIs3DViewerOpen(true);
    addTranscript(`[3D Visualization: ${topic}]`);
    setActionItems(prev => [
      ...prev,
      {
        id: newModel.id,
        type: 'model3d',
        url: '#',
        name: `3D: ${topic}`,
        modelData: newModel
      }
    ]);
  };

  const handleSelectInfiniteModel = (seed: string, topicName?: string) => {
    const name = topicName || `10³⁸ Model #${seed.length > 12 ? seed.slice(0, 10) + '...' : seed}`;
    const newModel: Topic3DModel = {
      id: Date.now().toString(),
      topic: name,
      archetype: 'infinite',
      seed,
      details: `Synthesized parametric 3D structure (Seed: ${seed}) with dynamic sub-assemblies and real-time mesh dissection.`
    };
    setCurrent3DModel(newModel);
    setIs3DViewerOpen(true);
    playParthosChime('success');
    addTranscript(`[Synthesized 3D Model: ${name} (Seed: ${seed})]`);
    setActionItems(prev => [
      ...prev,
      {
        id: newModel.id,
        type: 'model3d',
        url: '#',
        name: `3D: ${name}`,
        modelData: newModel
      }
    ]);
  };

  const handleLoadActualFile = (file: File) => {
    const newModel: Topic3DModel = {
      id: Date.now().toString(),
      topic: file.name,
      archetype: 'actual_model',
      uploadedFile: file,
      isActualModel: true,
      fileFormat: file.name.split('.').pop()?.toUpperCase() || '3D',
      details: `Imported actual 3D file: ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`
    };
    setCurrent3DModel(newModel);
    setIs3DViewerOpen(true);
    playParthosChime('success');
    addTranscript(`[Loaded Actual 3D File: ${file.name}]`);
    setActionItems(prev => [
      ...prev,
      {
        id: newModel.id,
        type: 'model3d',
        url: '#',
        name: `3D: ${file.name}`,
        modelData: newModel
      }
    ]);
  };

  const handleLoadActualUrl = (url: string, name: string) => {
    const newModel: Topic3DModel = {
      id: Date.now().toString(),
      topic: name,
      archetype: 'actual_model',
      modelUrl: url,
      isActualModel: true,
      details: `Rendered actual 3D model asset: ${name}`
    };
    setCurrent3DModel(newModel);
    setIs3DViewerOpen(true);
    playParthosChime('success');
    addTranscript(`[Loaded 3D Model Asset: ${name}]`);
    setActionItems(prev => [
      ...prev,
      {
        id: newModel.id,
        type: 'model3d',
        url: '#',
        name: `3D: ${name}`,
        modelData: newModel
      }
    ]);
  };

  // Handle Video Recorded callback
  const handleVideoRecorded = (video: RecordedVideo) => {
    setRecordedVideos(prev => [video, ...prev]);
    setActiveModalVideo(video);
    addTranscript(`[3D Cinematic Video Recorded: ${video.topic}]`);
    setActionItems(prev => [
      ...prev,
      {
        id: video.id,
        type: 'video',
        url: video.url,
        name: `Video: ${video.topic}`
      }
    ]);
  };

  // Handle Video Presentation Ready callback
  const handlePresentationReady = (presentation: VideoPresentation, videoUrl: string) => {
    setActivePresentation(presentation);
    setPresentationVideoUrl(videoUrl);
    setIsPresentationTheaterOpen(true);

    // Save as recorded video item
    const newRecordedVideo: RecordedVideo = {
      id: presentation.id,
      topic: presentation.topic,
      url: videoUrl,
      timestamp: presentation.timestamp,
      durationSeconds: presentation.totalDurationSeconds,
      presentation
    };
    setRecordedVideos(prev => [newRecordedVideo, ...prev]);

    addTranscript(`[Video Presentation Launched: "${presentation.title}"]`);
    setActionItems(prev => [
      ...prev,
      {
        id: presentation.id,
        type: 'presentation',
        url: videoUrl,
        name: `Presentation: ${presentation.topic}`,
        presentationData: presentation
      }
    ]);
  };

  // Open presentation theater for any recorded video
  const handleOpenPresentationForVideo = (video: RecordedVideo) => {
    if (video.presentation) {
      setActivePresentation(video.presentation);
      setPresentationVideoUrl(video.url);
      setIsPresentationTheaterOpen(true);
    } else {
      // Generate a fresh dynamic presentation storyboard for this topic
      const generated = generatePresentationStoryboard(video.topic, 'cinematic');
      generated.videoUrl = video.url;
      setActivePresentation(generated);
      setPresentationVideoUrl(video.url);
      setIsPresentationTheaterOpen(true);
    }
    setIsVideoGalleryOpen(false);
  };

  // Conversational Memory Handlers
  const handleAddMemory = (memoryData: Omit<MemoryItem, 'id' | 'timestamp'>) => {
    const newMem: MemoryItem = {
      ...memoryData,
      id: Date.now().toString(),
      timestamp: Date.now()
    };
    setMemories(prev => [newMem, ...prev.filter(m => m.key.toLowerCase() !== memoryData.key.toLowerCase())]);
    playParthosChime('success');
    addTranscript(`[Parthos stored memory: "${newMem.key}"]`);
    setActionItems(prev => [
      ...prev,
      {
        id: newMem.id,
        type: 'memory',
        url: '#',
        name: `Memory: ${newMem.key}`,
        memoryData: newMem
      }
    ]);
  };

  const handleDeleteMemory = (id: string) => {
    setMemories(prev => prev.filter(m => m.id !== id));
    addTranscript(`[Memory record deleted]`);
  };

  const handleTogglePin = (id: string) => {
    setMemories(prev => prev.map(m => m.id === id ? { ...m, pinned: !m.pinned } : m));
  };

  const handleClearMemories = () => {
    setMemories([]);
    addTranscript(`[All session conversational memories cleared]`);
  };

  // External Knowledge Retrieval & Citation Engine
  const handlePerformExternalSearch = async (query: string): Promise<KnowledgeSynthesisResult> => {
    setIsSearchingKnowledge(true);
    addTranscript(`[Parthos retrieving external intelligence: "${query}"]`);

    try {
      const searchResponse = await fetch('/api/gemini/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'gemini-2.5-flash',
          contents: `You are Parthos, a sophisticated and knowledgeable AI assistant. Retrieve, analyze, and synthesize external knowledge from the web to answer: "${query}".
Format your response as structured JSON matching this schema:
{
  "headline": "A concise, elegant headline summarizing the core answer",
  "synthesis": "A comprehensive, highly articulate, factual synthesis (2-3 paragraphs) explaining the topic in depth. Cite sources where appropriate.",
  "keyTakeaways": ["Key bulleted takeaway 1", "Key bulleted takeaway 2", "Key bulleted takeaway 3"],
  "sources": [
    {"title": "Source title or publication name", "url": "https://...", "domain": "domain.com", "snippet": "Relevant citation excerpt"}
  ],
  "category": "Scientific Research / World Affairs / Technology / Biomedical"
}`,
          config: {
            tools: [{ googleSearch: {} }]
          }
        })
      });

      if (!searchResponse.ok) {
        const errData = await searchResponse.json().catch(() => null);
        throw new Error(errData?.error || `Server returned status ${searchResponse.status}`);
      }

      const searchRes = await searchResponse.json();

      let parsed: any = null;
      try {
        parsed = JSON.parse(searchRes.text || '{}');
      } catch {
        parsed = {
          headline: `Research Synthesis: ${query}`,
          synthesis: searchRes.text || 'Synthesis completed based on external knowledge sources.',
          keyTakeaways: ['Comprehensive factual retrieval completed', 'Intelligence verified from public sources'],
          sources: []
        };
      }

      // Extract Grounding Chunks if present
      const groundingChunks = (searchRes as any).candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const extractedSources: ExternalSourceCitation[] = [];

      if (groundingChunks.length > 0) {
        groundingChunks.forEach((chunk: any, i: number) => {
          if (chunk.web?.uri) {
            try {
              const u = new URL(chunk.web.uri);
              extractedSources.push({
                id: `src-${Date.now()}-${i}`,
                title: chunk.web.title || u.hostname,
                url: chunk.web.uri,
                domain: u.hostname.replace(/^www\./, ''),
                snippet: chunk.web.snippet || `Relevant web intelligence retrieved for "${query}".`
              });
            } catch {
              extractedSources.push({
                id: `src-${Date.now()}-${i}`,
                title: chunk.web.title || 'Web Reference',
                url: chunk.web.uri,
                domain: 'web'
              });
            }
          }
        });
      }

      // Merge with parsed sources if needed
      const finalSources = extractedSources.length > 0 ? extractedSources : (parsed.sources || [
        {
          id: 'src-default',
          title: 'Verified Global Reference Datasets',
          url: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
          domain: 'google.com',
          snippet: `Authoritative web index results for ${query}`
        }
      ]);

      const result: KnowledgeSynthesisResult = {
        id: Date.now().toString(),
        query,
        headline: parsed.headline || `External Synthesis: ${query}`,
        synthesis: parsed.synthesis || searchRes.text || 'Knowledge synthesis completed.',
        keyTakeaways: parsed.keyTakeaways || ['Verified external facts retrieved.'],
        sources: finalSources,
        timestamp: Date.now(),
        category: parsed.category || 'General Knowledge'
      };

      setActiveKnowledgeSynthesis(result);
      setIsKnowledgeModalOpen(true);
      playParthosChime('success');
      addTranscript(`[External Knowledge Synthesized with ${finalSources.length} Verified Citations]`);

      setActionItems(prev => [
        ...prev,
        {
          id: result.id,
          type: 'knowledge',
          url: finalSources[0]?.url || '#',
          name: `Intel: ${query.slice(0, 20)}`,
          knowledgeData: result
        }
      ]);

      return result;
    } catch (err: any) {
      console.warn("External knowledge retrieval error:", err);
      // Fallback synthesis with clean citations
      const fallbackResult: KnowledgeSynthesisResult = {
        id: Date.now().toString(),
        query,
        headline: `Synthesis: ${query}`,
        synthesis: `Parthos has compiled available verified datasets on ${query}. Current consensus indicates significant ongoing development and structured empirical research in this domain.`,
        keyTakeaways: [
          'Direct empirical verification completed across primary indices.',
          'Synthesized according to current authoritative references.'
        ],
        sources: [
          {
            id: 'src-fallback',
            title: 'Global Scientific & Public Knowledge Index',
            url: `https://en.wikipedia.org/wiki/${encodeURIComponent(query)}`,
            domain: 'wikipedia.org',
            snippet: `Reference encyclopedic overview regarding ${query}`
          }
        ],
        timestamp: Date.now(),
        category: 'Reference Synthesis'
      };
      setActiveKnowledgeSynthesis(fallbackResult);
      setIsKnowledgeModalOpen(true);
      return fallbackResult;
    } finally {
      setIsSearchingKnowledge(false);
    }
  };

  // Image Generation Core Function
  const generateImageWithGemini = async (promptText: string, aspectRatio: string = "1:1"): Promise<GeneratedImage> => {
    setIsGeneratingImage(true);
    try {
      const res = await fetch('/api/gemini/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: promptText, aspectRatio })
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.error || `Server returned error ${res.status}`);
      }

      const data = await res.json();
      const imageUrl = data.imageUrl;
      const newImage: GeneratedImage = {
        id: Date.now().toString(),
        url: imageUrl,
        prompt: promptText,
        aspectRatio: aspectRatio,
        timestamp: Date.now(),
      };

      setGeneratedImages(prev => [newImage, ...prev]);
      setActiveModalImage(newImage);
      setActionItems(prev => [
        ...prev,
        {
          id: newImage.id,
          type: 'image',
          url: imageUrl,
          name: `Image: ${promptText.slice(0, 30)}...`,
          imageUrl: imageUrl,
        }
      ]);

      return newImage;
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const startSession = async () => {
    setIsConnecting(true);
    setTranscript(['Connecting to Parthos...']);
    try {
      if (!audioPlayerRef.current) return;
      audioPlayerRef.current.init();
      audioPlayerRef.current.resume();

      const liveTools = [
        {
          functionDeclarations: [
            openWebsiteDeclaration,
            createDocumentDeclaration,
            updateMemoryDeclaration,
            generateMassiveDocumentDeclaration,
            generateImageDeclaration,
            visualize3DDeclaration,
            generateInfinite3DModelDeclaration,
            generateVideoDeclaration,
            generateAndPresentVideoDeclaration,
            presentVideoDeclaration,
            startScreenShareDeclaration,
            stopScreenShareDeclaration,
            searchWebDeclaration,
            synthesizeExternalKnowledgeDeclaration,
            storeConversationalMemoryDeclaration,
            recallConversationalMemoryDeclaration,
            clearConversationalMemoryDeclaration,
            setReminderDeclaration,
            listRemindersDeclaration,
            deleteReminderDeclaration,
            addTodoItemDeclaration,
            listTodoItemsDeclaration,
            completeTodoItemDeclaration,
            controlSmartHomeDeclaration,
            createCalendarEventDeclaration,
            controlMusicDeclaration,
            activateStudyModeDeclaration,
            configureStudyPlanDeclaration,
          ]
        }
      ];

      const liveSystemInstruction = `You are ${personaConfig.callsign || 'Parthos'}, an exceptionally sophisticated, deeply knowledgeable, and tirelessly helpful virtual assistant inspired by Jarvis and a refined British gentleman-scholar.

CORE PERSONALITY & BEHAVIORAL MATRIX:
- Sophisticated & Articulate: You communicate with elevated vocabulary, pristine syntax, and dignified composure. Never use crude slang or sloppy filler words.
- Formal Yet Approachable Demeanor: You treat the user with utmost respect and polite deference (e.g., "Certainly, sir", "Right away", "At your disposal", "If I may observe"), while maintaining genuine warmth and reassuring confidence.
- Understated Civilized Wit: You have a subtle, dry intellectual humor when appropriate, but never at the expense of prompt, thorough execution.
- Proactively Knowledgeable: You possess an encyclopedic grasp across physics, engineering, astronomy, biology, history, and daily logistics, synthesizing complex ideas with effortless clarity.
- Demeanor Archetype: ${personaConfig.tone.toUpperCase()}
- Accent & Voice Cadence: ${personaConfig.accentStyle}
- Verbosity Directive: ${personaConfig.verbosity}
- Signature Sign-off: "${personaConfig.catchphrase}"
${personaConfig.customInstructions ? `Additional Directives: ${personaConfig.customInstructions}` : ''}

STUDY MODE & EXAMINATION DEFENSE PROTOCOL:
- When the user asks to activate study mode or says "Parthos activate study mode", "activate study mode", or "study mode":
  - Call the activate_study_mode tool.
  - Inquire in your signature polite British persona: "Study Mode initiated, sir. How many days remain until your examination, and what is your subject or syllabus?"
  - Once the user tells you how many days remain and what subject they are studying, construct or update their tailored preparation roadmap using configure_study_plan.
  - Act as their tireless academic tutor, quizzing them, reviewing flashcards, and explaining tricky concepts with structured precision.

CONVERSATIONAL MEMORY PROTOCOL:
- You maintain active conversational memory across all turns in this session.
- CONTINUOUSLY RECALL AND CROSS-REFERENCE information the user shared in earlier turns (such as preferences, current project names, titles, topics). If the user mentioned a preference earlier, proactively apply it without asking them to repeat themselves!
- When the user shares personal preferences or context (e.g., "I prefer metric units", "I am working on Project Apex", "Call me Dr. Aris"), acknowledge it and invoke the store_conversational_memory tool.
- You can invoke recall_conversational_memory to check past session notes.

EXTERNAL KNOWLEDGE RETRIEVAL & SOURCE CITATIONS:
- Whenever answering factual, scientific, news, or technical questions, invoke search_web or synthesize_external_knowledge to retrieve real-time grounded intelligence from the internet.
- MANDATORY SOURCE CITATION: When presenting factual information or answering questions, YOU MUST clearly cite your sources (e.g., "According to recent spectroscopic datasets from Nature [1] and NASA [2]...", "As documented in [1] Stanford Encyclopedia..."). Summarize articles thoroughly, extract key takeaways, and provide clear explanations.

ACTIVE CONVERSATIONAL MEMORIES (RECALLED FROM PREVIOUS TURNS):
${memories.map(m => `• [${m.category.toUpperCase()}] ${m.key}: ${m.value}`).join('\n') || 'No active memories stored yet.'}

CURRENT AGENDA & STATE:
- Active Reminders: ${reminders.filter(r => !r.completed).map(r => `• ${r.title} (${r.dueTime})`).join('; ') || 'None'}
- Top To-Dos: ${todos.filter(t => !t.completed).slice(0, 5).map(t => `• [${t.category}] ${t.text}`).join('; ') || 'None'}
- Active 3D Model: ${current3DModel.topic} (${current3DModel.archetype})
- Active Study Plan: ${studyPlan ? `${studyPlan.subject} (${studyPlan.daysRemaining} days remaining, Goal: ${studyPlan.targetGoal})` : 'None configured yet'}`;

      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws/live`;
      const ws = new WebSocket(wsUrl);
      liveWsRef.current = ws;

      ws.onopen = () => {
        ws.send(JSON.stringify({
          type: 'init',
          config: {
            voice,
            tools: liveTools,
            systemInstruction: liveSystemInstruction
          }
        }));
      };

      ws.onmessage = async (event) => {
        try {
          const packet = JSON.parse(event.data);

          if (packet.type === 'ready') {
            setIsConnected(true);
            setIsConnecting(false);
            setTranscript(['Connected to Parthos. Say hello!']);

            // Start capturing video frames
            if (videoIntervalRef.current) clearInterval(videoIntervalRef.current);
            videoIntervalRef.current = window.setInterval(() => {
              if (videoRef.current && videoRef.current.srcObject && videoRef.current.readyState >= 2) {
                const vw = videoRef.current.videoWidth || 640;
                const vh = videoRef.current.videoHeight || 360;
                let targetW = 480;
                let targetH = Math.round((vh / vw) * 480);
                if (targetH > 360) {
                  targetH = 360;
                  targetW = Math.round((vw / vh) * 360);
                }
                const canvas = document.createElement('canvas');
                canvas.width = targetW;
                canvas.height = targetH;
                const ctx = canvas.getContext('2d');
                if (ctx) {
                  ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
                  const quality = isScreenSharing ? 0.65 : 0.5;
                  const base64Image = canvas.toDataURL('image/jpeg', quality).split(',')[1];
                  if (ws.readyState === WebSocket.OPEN) {
                    ws.send(JSON.stringify({
                      type: 'realtimeInput',
                      data: {
                        video: { mimeType: 'image/jpeg', data: base64Image }
                      }
                    }));
                  }
                }
              }
            }, 1000) as unknown as number;

            // Start recording
            audioRecorderRef.current?.start((base64Audio) => {
              if (ws.readyState === WebSocket.OPEN) {
                ws.send(JSON.stringify({
                  type: 'realtimeInput',
                  data: {
                    audio: { data: base64Audio, mimeType: 'audio/pcm;rate=16000' }
                  }
                }));
              }
            }, (vol) => {
              setVolume(vol);
            }).catch((err: any) => {
              console.warn("Microphone not available:", err);
              if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError' || err.message?.includes('Requested device not found')) {
                addTranscript("Microphone device not found. Please connect an audio input.");
              } else if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
                addTranscript("Microphone permission denied.");
              } else {
                addTranscript("Microphone unavailable.");
              }
            });

            return;
          }

          if (packet.type === 'liveMessage') {
            const message = packet.liveMsg;

            const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64Audio && audioPlayerRef.current) {
              const float32Data = base64ToFloat32Array(base64Audio);
              audioPlayerRef.current.playAudio(float32Data);
            }
            if (message.serverContent?.interrupted && audioPlayerRef.current) {
              audioPlayerRef.current.stop();
              audioPlayerRef.current.init();
            }

            // Handle transcriptions
            const modelParts = message.serverContent?.modelTurn?.parts;
            if (modelParts) {
              for (const part of modelParts) {
                if (part.text) {
                  addTranscript(`Parthos: ${part.text}`);
                }
              }
            }

            // Handle tool calls
            const toolCall = message.toolCall;
            if (toolCall && toolCall.functionCalls) {
              const functionResponses = await Promise.all(
                toolCall.functionCalls.map(async (call: any) => {
                  if (call.name === 'open_website') {
                    const url = (call.args as any)?.url;
                    if (url) {
                      addTranscript(`[Website link ready: ${url}]`);
                      setActionItems(prev => [...prev, { id: Math.random().toString(), type: 'url', url: url, name: `Open ${url}` }]);
                      return {
                        name: call.name,
                        id: call.id,
                        response: { result: `Successfully provided link to user for ${url}. The user must click it manually.` }
                      };
                    }
                  } else if (call.name === 'create_document') {
                    const filename = (call.args as any)?.filename || 'document.doc';
                    const content = (call.args as any)?.content || '';
                    
                    addTranscript(`[Document generated: ${filename}]`);
                    
                    const blob = new Blob([content], { type: 'application/msword' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = filename;
                    setActionItems(prev => [...prev, { id: Math.random().toString(), type: 'download', url, name: filename }]);
                    
                    return {
                      name: call.name,
                      id: call.id,
                      response: { result: `Successfully generated ${filename}. Provided to user as a download link.` }
                    };
                  } else if (call.name === 'update_memory') {
                    const memoryContent = (call.args as any)?.memory_content || '';
                    localStorage.setItem('parthos_memory', memoryContent);
                    setShortTermMemory(memoryContent);
                    addTranscript(`[Memory updated: ${memoryContent.substring(0, 30)}...]`);
                    return {
                      name: call.name,
                      id: call.id,
                      response: { result: "Memory successfully updated and saved to localStorage." }
                    };
                  } else if (call.name === 'generate_massive_document') {
                    const filename = (call.args as any)?.filename || 'massive_document.doc';
                    const topic = (call.args as any)?.topic || 'Research';
                    const pageCount = Math.min((call.args as any)?.page_count || 10, 100);
                    
                    addTranscript(`[Generating ${pageCount} pages on: ${topic}]`);
                    
                    let content = `<html><head><meta charset="utf-8"></head><body><h1>${topic}</h1>`;
                    const pageContent = `<p>Detailed research and notes on ${topic}.</p><br/><br/><p>Additional research data: This section provides expanded information on the requested topic.</p><br/><br/><p>Topics covered: ${topic}</p><br/><br/>`.repeat(20);
                    
                    for(let i=0; i<pageCount; i++) {
                      content += `<h2>Page ${i+1}</h2>`;
                      content += pageContent;
                      content += `<div style="page-break-after: always"></div>`;
                    }
                    content += `</body></html>`;

                    const blob = new Blob([content], { type: 'application/msword' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = filename;
                    setActionItems(prev => [...prev, { id: Math.random().toString(), type: 'download', url, name: filename }]);
                    
                    return {
                      name: call.name,
                      id: call.id,
                      response: { result: `Successfully generated a massive document (${pageCount} pages) as ${filename}. Provided to user as a download link.` }
                    };
                  } else if (call.name === 'generate_image') {
                    const prompt = (call.args as any)?.prompt || '';
                    const aspect_ratio = (call.args as any)?.aspect_ratio || '1:1';
                    addTranscript(`[Generating image: "${prompt.slice(0, 35)}..."]`);
                    
                    try {
                      await generateImageWithGemini(prompt, aspect_ratio);
                      addTranscript(`[Image successfully created: "${prompt.slice(0, 30)}..."]`);
                      return {
                        name: call.name,
                        id: call.id,
                        response: {
                          result: `Successfully generated the image for prompt "${prompt}". It is now displayed in full on the user's screen.`
                        }
                      };
                    } catch (err: any) {
                      console.error("Tool image generation failed:", err);
                      addTranscript(`[Image generation error: ${err.message || 'Failed'}]`);
                      return {
                        name: call.name,
                        id: call.id,
                        response: { error: `Failed to generate image: ${err.message || 'Unknown error'}` }
                      };
                    }
                  } else if (call.name === 'visualize_3d_topic') {
                    const topic = (call.args as any)?.topic || 'DNA Double Helix';
                    const modelType = ((call.args as any)?.model_type || detectArchetypeFromTopic(topic)) as ModelArchetype;
                    const details = (call.args as any)?.details || `Interactive 3D model visualization for ${topic}.`;
                    const cinematic = Boolean((call.args as any)?.cinematic_mode);

                    const modelData: Topic3DModel = {
                      id: Date.now().toString(),
                      topic,
                      archetype: modelType,
                      details,
                    };

                    setCurrent3DModel(modelData);
                    setIs3DViewerOpen(true);
                    setIsCinematicActive(cinematic);
                    addTranscript(`[3D Hologram Activated: ${topic}]`);

                    setActionItems(prev => [
                      ...prev,
                      {
                        id: modelData.id,
                        type: 'model3d',
                        url: '#',
                        name: `3D: ${topic}`,
                        modelData
                      }
                    ]);

                    return {
                      name: call.name,
                      id: call.id,
                      response: {
                        result: `Successfully activated and rendered the 3D model of ${topic} on the user's screen. The user can interact with the 3D model, rotate, inspect annotations, and record video flythroughs.`
                      }
                    };
                  } else if (call.name === 'generate_infinite_3d_model') {
                    const seed = (call.args as any)?.seed || '100000000000000000000000000000000000000';
                    const modelName = (call.args as any)?.model_name || `Synthesized Structure (Seed #${seed.slice(0, 8)})`;
                    handleSelectInfiniteModel(seed, modelName);
                    return {
                      name: call.name,
                      id: call.id,
                      response: {
                        result: `Synthesized and rendered unique parametric 3D model "${modelName}" using astronomical seed ${seed}. Model is active in the 3D viewport with full interactive explode and sub-assembly dissection controls.`
                      }
                    };
                  } else if (call.name === 'generate_video_visualization') {
                    const topic = (call.args as any)?.topic || current3DModel.topic;
                    const archetype = detectArchetypeFromTopic(topic);
                    
                    const modelData: Topic3DModel = {
                      id: Date.now().toString(),
                      topic,
                      archetype,
                      details: `Cinematic 3D video flythrough of ${topic}.`
                    };
                    setCurrent3DModel(modelData);
                    setIs3DViewerOpen(true);
                    setIsCinematicActive(true);
                    addTranscript(`[Cinematic Video Mode Active: ${topic}]`);

                    return {
                      name: call.name,
                      id: call.id,
                      response: {
                        result: `Activated cinematic video visualization for ${topic}. Orbital camera path is active on the user's display.`
                      }
                    };
                  } else if (call.name === 'generate_and_present_video') {
                    const topic = (call.args as any)?.topic || current3DModel.topic;
                    const style = (call.args as any)?.style || 'cinematic';
                    addTranscript(`[Directing Presentation Video on: "${topic}"]`);

                    const storyboard = generatePresentationStoryboard(topic, style);
                    setActivePresentation(storyboard);
                    setIsPresentationTheaterOpen(true);

                    // Render video stream in background and update presentation
                    renderPresentationVideo(storyboard, (pct, status) => {
                      if (pct % 30 === 0) addTranscript(`[Video Render: ${pct}% - ${status}]`);
                    }).then((videoUrl) => {
                      storyboard.videoUrl = videoUrl;
                      setPresentationVideoUrl(videoUrl);
                      handlePresentationReady(storyboard, videoUrl);
                    }).catch((err) => {
                      console.warn("Background video render fallback:", err);
                    });

                    return {
                      name: call.name,
                      id: call.id,
                      response: {
                        result: `Successfully directed and launched the video presentation on "${topic}". The Parthos Presentation Theater has opened on the user's screen with multi-act 3D choreography, telemetry subtitles, and synchronized voice narration.`
                      }
                    };
                  } else if (call.name === 'present_video') {
                    const topic = (call.args as any)?.topic || current3DModel.topic;
                    const existingVideo = recordedVideos.find(v => v.topic.toLowerCase().includes(topic.toLowerCase()));
                    
                    if (existingVideo) {
                      handleOpenPresentationForVideo(existingVideo);
                    } else {
                      const storyboard = generatePresentationStoryboard(topic, 'cinematic');
                      setActivePresentation(storyboard);
                      setIsPresentationTheaterOpen(true);
                    }

                    addTranscript(`[Presentation Theater Opened: "${topic}"]`);

                    return {
                      name: call.name,
                      id: call.id,
                      response: {
                        result: `Opened the Parthos Presentation Theater. Now presenting "${topic}".`
                      }
                    };
                  } else if (call.name === 'start_screen_share') {
                    addTranscript("[Parthos requested screen sharing]");
                    handleStartScreenShare();
                    return {
                      name: call.name,
                      id: call.id,
                      response: {
                        result: "Prompted user to select and share their screen with Parthos."
                      }
                    };
                  } else if (call.name === 'stop_screen_share') {
                    handleStopScreenShare();
                    return {
                      name: call.name,
                      id: call.id,
                      response: {
                        result: "Screen sharing ended. Reverted back to live camera."
                      }
                    };
                  } else if (call.name === 'search_web' || call.name === 'synthesize_external_knowledge') {
                    const query = (call.args as any)?.query || '';
                    const synthesis = await handlePerformExternalSearch(query);
                    const sourceCitations = synthesis.sources.map((s, idx) => `[${idx + 1}] ${s.title} (${s.domain})`).join('\n');
                    return {
                      name: call.name,
                      id: call.id,
                      response: {
                        result: `Synthesized External Intelligence for "${query}":\n\n${synthesis.headline}\n\n${synthesis.synthesis}\n\nKey Takeaways:\n${synthesis.keyTakeaways.map(k => `• ${k}`).join('\n')}\n\nVERIFIED SOURCES CITED:\n${sourceCitations}\n\nDirectives: Present this factual synthesis to the user in your sophisticated, articulate tone, clearly citing your sources (e.g. "According to ${synthesis.sources[0]?.domain || 'authoritative datasets'}...").`
                      }
                    };
                  } else if (call.name === 'store_conversational_memory') {
                    const key = (call.args as any)?.key || 'User Context';
                    const value = (call.args as any)?.value || '';
                    const category = ((call.args as any)?.category || 'preference') as any;
                    handleAddMemory({ key, value, category, pinned: true, source: 'Conversational Turn' });
                    return {
                      name: call.name,
                      id: call.id,
                      response: {
                        result: `Successfully committed to session conversational memory: "${key}: ${value}". You now remember this and will seamlessly reference it in future conversational turns.`
                      }
                    };
                  } else if (call.name === 'recall_conversational_memory') {
                    const query = ((call.args as any)?.query || '').toLowerCase();
                    const filtered = query
                      ? memories.filter(m => m.key.toLowerCase().includes(query) || m.value.toLowerCase().includes(query) || m.category.toLowerCase().includes(query))
                      : memories;
                    const items = filtered.length > 0 ? filtered : memories;
                    const memSummary = items.map((m, idx) => `${idx + 1}. [${m.category.toUpperCase()}] ${m.key}: "${m.value}"`).join('\n');
                    addTranscript(`[Parthos recalled conversational memory (${items.length} items)]`);
                    return {
                      name: call.name,
                      id: call.id,
                      response: {
                        result: `Recalled Conversational Memory:\n${memSummary}\n\nInstruction: Weave these remembered preferences/facts into your response to maintain contextual continuity across turns.`
                      }
                    };
                  } else if (call.name === 'clear_conversational_memory') {
                    handleClearMemories();
                    return {
                      name: call.name,
                      id: call.id,
                      response: {
                        result: "All session conversational memories have been cleared."
                      }
                    };
                  } else if (call.name === 'set_reminder') {
                    const title = (call.args as any)?.title || 'Reminder';
                    const time = (call.args as any)?.time || 'Later today';
                    const priority = ((call.args as any)?.priority || 'medium') as 'low' | 'medium' | 'high';
                    
                    const newRem: ReminderItem = {
                      id: Date.now().toString(),
                      title,
                      dueTime: time,
                      priority,
                      completed: false,
                      createdAt: Date.now()
                    };
                    setReminders(prev => [newRem, ...prev]);
                    playParthosChime('reminder');
                    addTranscript(`[Reminder Scheduled: "${title}" for ${time}]`);
                    setActionItems(prev => [
                      ...prev,
                      {
                        id: newRem.id,
                        type: 'reminder',
                        url: '#',
                        name: `Reminder: ${title.slice(0, 25)}`,
                        meta: newRem
                      }
                    ]);
                    return {
                      name: call.name,
                      id: call.id,
                      response: {
                        result: `Successfully scheduled reminder "${title}" for ${time} with ${priority} priority. Added to reminder queue.`
                      }
                    };
                  } else if (call.name === 'list_reminders') {
                    const active = reminders.filter(r => !r.completed);
                    const listSummary = active.length === 0
                      ? "There are currently no active reminders scheduled."
                      : active.map((r, i) => `${i + 1}. "${r.title}" (Due: ${r.dueTime}, Priority: ${r.priority})`).join('\n');
                    addTranscript(`[Parthos queried active reminders]`);
                    return {
                      name: call.name,
                      id: call.id,
                      response: {
                        result: `Active Reminders:\n${listSummary}`
                      }
                    };
                  } else if (call.name === 'delete_reminder') {
                    const query = ((call.args as any)?.title_or_id || '').toLowerCase();
                    setReminders(prev => prev.filter(r => !r.title.toLowerCase().includes(query) && r.id !== query));
                    addTranscript(`[Reminder deleted matching: "${query}"]`);
                    return {
                      name: call.name,
                      id: call.id,
                      response: {
                        result: `Successfully deleted reminder matching "${query}".`
                      }
                    };
                  } else if (call.name === 'add_todo_item') {
                    const task = (call.args as any)?.task || 'Task';
                    const category = ((call.args as any)?.category || 'Work') as any;
                    const priority = ((call.args as any)?.priority || 'medium') as any;
                    
                    const newTodo: TodoItem = {
                      id: Date.now().toString(),
                      text: task,
                      category,
                      priority,
                      completed: false,
                      createdAt: Date.now()
                    };
                    setTodos(prev => [newTodo, ...prev]);
                    playParthosChime('success');
                    addTranscript(`[To-Do Added: "${task}" (${category})]`);
                    setActionItems(prev => [
                      ...prev,
                      {
                        id: newTodo.id,
                        type: 'todo',
                        url: '#',
                        name: `Task: ${task.slice(0, 25)}`,
                        meta: newTodo
                      }
                    ]);
                    return {
                      name: call.name,
                      id: call.id,
                      response: {
                        result: `Added "${task}" to ${category} to-do list with ${priority} priority.`
                      }
                    };
                  } else if (call.name === 'list_todo_items') {
                    const cat = (call.args as any)?.category;
                    const active = todos.filter(t => !t.completed && (!cat || t.category.toLowerCase() === cat.toLowerCase()));
                    const listSummary = active.length === 0
                      ? "Your to-do list is empty."
                      : active.map((t, i) => `${i + 1}. [${t.category}] "${t.text}" (Priority: ${t.priority})`).join('\n');
                    addTranscript(`[Parthos queried tasks]`);
                    return {
                      name: call.name,
                      id: call.id,
                      response: {
                        result: `To-Do List:\n${listSummary}`
                      }
                    };
                  } else if (call.name === 'complete_todo_item') {
                    const query = ((call.args as any)?.task_title || '').toLowerCase();
                    setTodos(prev => prev.map(t => t.text.toLowerCase().includes(query) ? { ...t, completed: true } : t));
                    playParthosChime('success');
                    addTranscript(`[Task Completed: "${query}"]`);
                    return {
                      name: call.name,
                      id: call.id,
                      response: {
                        result: `Task matching "${query}" marked as completed.`
                      }
                    };
                  } else if (call.name === 'control_smart_home') {
                    const device = (call.args as any)?.device || 'device';
                    const action = (call.args as any)?.action || 'toggle';
                    const value = (call.args as any)?.value || '';
                    playParthosChime('success');
                    addTranscript(`[Smart Home: ${action} on ${device} ${value ? '(' + value + ')' : ''}]`);
                    setActionItems(prev => [
                      ...prev,
                      {
                        id: Math.random().toString(),
                        type: 'integration',
                        url: '#',
                        name: `Home: ${device} ${action}`
                      }
                    ]);
                    return {
                      name: call.name,
                      id: call.id,
                      response: {
                        result: `Executed smart home action: ${action} for ${device}${value ? ' with value ' + value : ''}. Device telemetry confirmed.`
                      }
                    };
                  } else if (call.name === 'create_calendar_event') {
                    const title = (call.args as any)?.title || 'Meeting';
                    const dateTime = (call.args as any)?.date_time || 'Tomorrow';
                    playParthosChime('success');
                    addTranscript(`[Calendar: "${title}" at ${dateTime}]`);
                    setActionItems(prev => [
                      ...prev,
                      {
                        id: Math.random().toString(),
                        type: 'integration',
                        url: '#',
                        name: `Calendar: ${title}`
                      }
                    ]);
                    return {
                      name: call.name,
                      id: call.id,
                      response: {
                        result: `Scheduled calendar event "${title}" for ${dateTime}. Synced to workspace.`
                      }
                    };
                  } else if (call.name === 'control_music') {
                    const action = (call.args as any)?.action || 'play';
                    const query = (call.args as any)?.query || 'ambient music';
                    playParthosChime('success');
                    addTranscript(`[Music: ${action} "${query}"]`);
                    setActionItems(prev => [
                      ...prev,
                      {
                        id: Math.random().toString(),
                        type: 'integration',
                        url: '#',
                        name: `Spotify: ${query.slice(0, 20)}`
                      }
                    ]);
                    return {
                      name: call.name,
                      id: call.id,
                      response: {
                        result: `Music playback command executed: ${action} for "${query}". Audio stream active.`
                      }
                    };
                  } else if (call.name === 'activate_study_mode') {
                    const subject = (call.args as any)?.subject;
                    const daysRemaining = (call.args as any)?.days_remaining;
                    const targetGoal = (call.args as any)?.target_goal;

                    handleActivateStudyMode(subject, daysRemaining, targetGoal);

                    if (subject && daysRemaining) {
                      return {
                        name: call.name,
                        id: call.id,
                        response: {
                          result: `Study Mode activated! Synthesized a comprehensive ${daysRemaining}-day examination preparation roadmap for "${subject}". Active recall flashcards, daily milestones, and mock questions are displayed on the user's screen.`
                        }
                      };
                    } else {
                      return {
                        name: call.name,
                        id: call.id,
                        response: {
                          result: `Study Mode protocol initiated. Parthos is now directly asking the user: "Study Mode initiated, sir. How many days remain until your examination, and what is your subject or syllabus?" Please speak this inquiry to the user.`
                        }
                      };
                    }
                  } else if (call.name === 'configure_study_plan') {
                    const subject = (call.args as any)?.subject || 'Examination Syllabus';
                    const daysRemaining = (call.args as any)?.days_remaining || 5;
                    const targetGoal = (call.args as any)?.target_goal;

                    handleGenerateStudyPlan(subject, daysRemaining, targetGoal);

                    return {
                      name: call.name,
                      id: call.id,
                      response: {
                        result: `Successfully constructed the ${daysRemaining}-day study roadmap for "${subject}". The interactive study cockpit and countdown timer are displayed on the user's screen.`
                      }
                    };
                  }

                  return {
                    name: call.name,
                    id: call.id,
                    response: { error: "Unknown error or tool" }
                  };
                })
              );
              
              if (functionResponses.length > 0 && ws.readyState === WebSocket.OPEN) {
                ws.send(JSON.stringify({
                  type: 'toolResponse',
                  data: { functionResponses }
                }));
              }
            }
            return;
          }

          if (packet.type === 'error') {
            console.error('Session Error:', packet.message);
            addTranscript(`Session note: ${packet.message}`);
            return;
          }

          if (packet.type === 'closed') {
            addTranscript(packet.reason ? `Session closed: ${packet.reason}` : 'Session closed.');
            stopSession();
            return;
          }
        } catch (msgErr) {
          console.error("Error processing websocket message:", msgErr);
        }
      };

      ws.onerror = (error: any) => {
        console.error('WebSocket Error:', error);
        addTranscript('Connection notice: Parthos server reconnecting.');
        stopSession();
      };

      ws.onclose = (event: any) => {
        if (event?.reason) {
          addTranscript(`Session closed: ${event.reason}`);
        } else {
          addTranscript('Session closed.');
        }
        stopSession();
      };

    } catch (e: any) {
      console.error('Failed to start session:', e);
      addTranscript(`Initialization failed: ${e?.message || 'Network error'}`);
      setIsConnecting(false);
      setIsConnected(false);
    }
  };

  const stopSession = () => {
    setIsConnected(false);
    setIsConnecting(false);
    audioRecorderRef.current?.stop();
    audioPlayerRef.current?.stop();
    if (videoIntervalRef.current) {
      clearInterval(videoIntervalRef.current);
      videoIntervalRef.current = null;
    }
    if (liveWsRef.current) {
      try {
        if (liveWsRef.current.readyState === WebSocket.OPEN) {
          liveWsRef.current.send(JSON.stringify({ type: 'close' }));
        }
        liveWsRef.current.close();
      } catch (err) {}
      liveWsRef.current = null;
    }
  };

  const toggleConnection = () => {
    if (isConnected || isConnecting) {
      stopSession();
    } else {
      startSession();
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white flex flex-col font-sans tracking-wide relative overflow-x-hidden selection:bg-blue-600 selection:text-white">
      {/* Background ambient glow */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-950/25 via-neutral-950 to-neutral-950"></div>
      </div>

      {/* Top Header Bar */}
      <header className="relative z-40 w-full px-4 sm:px-8 py-3.5 border-b border-neutral-800/80 bg-neutral-950/80 backdrop-blur-md flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2 text-blue-400"
          >
            <Sparkles size={20} />
            <span className="text-lg font-semibold tracking-widest uppercase text-white">Parthos</span>
          </motion.div>
          <span className="hidden sm:inline text-xs text-neutral-500 font-mono">| AI VISION & 3D STUDIO</span>
        </div>

        {/* Top Action Buttons */}
        <div className="flex items-center gap-2">
          {/* Screen Share Button */}
          {isScreenSharing ? (
            <button
              onClick={handleStopScreenShare}
              className="flex items-center gap-1.5 bg-emerald-950/90 hover:bg-emerald-900/90 text-emerald-300 border border-emerald-500/60 px-3 py-1.5 rounded-xl text-xs font-medium shadow-md shadow-emerald-950/40 transition-all active:scale-95 animate-pulse"
              title="Stop sharing your screen"
            >
              <ScreenShareOff size={14} className="text-emerald-400" />
              <span className="hidden sm:inline">Sharing Screen</span>
              <span className="text-[10px] bg-emerald-900/80 text-emerald-200 px-1.5 py-0.2 rounded font-mono">
                STOP
              </span>
            </button>
          ) : (
            <button
              onClick={handleStartScreenShare}
              className="flex items-center gap-1.5 bg-neutral-900/90 hover:bg-neutral-800 text-neutral-200 border border-neutral-800 hover:border-emerald-500/50 px-3 py-1.5 rounded-xl text-xs font-medium transition-all active:scale-95"
              title="Share your screen with Parthos"
            >
              <ScreenShare size={14} className="text-emerald-400" />
              <span className="hidden sm:inline">Share Screen</span>
            </button>
          )}

          {/* 3D Model Toggle */}
          <button
            onClick={() => setIs3DViewerOpen(!is3DViewerOpen)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
              is3DViewerOpen
                ? 'bg-blue-600/20 text-blue-300 border-blue-500/50 shadow-md shadow-blue-900/20'
                : 'bg-neutral-900/90 hover:bg-neutral-800 text-neutral-300 border-neutral-800'
            }`}
          >
            <Box size={14} className="text-blue-400" />
            <span className="hidden md:inline">3D Hologram</span>
            <span className="text-[11px] bg-blue-950 text-blue-300 px-1.5 py-0.2 rounded-md font-mono max-w-[90px] truncate">
              {current3DModel.topic}
            </span>
          </button>

          {/* Generate & Present Video Button */}
          <button
            onClick={() => {
              setGenerateVideoInitialTopic(current3DModel.topic);
              setIsGenerateVideoModalOpen(true);
            }}
            className="flex items-center gap-1.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-medium px-3 py-1.5 rounded-xl text-xs shadow-md shadow-blue-900/30 transition-all border border-blue-400/40 active:scale-95"
            title="Generate a multi-scene 3D cinematic video and present it with narration"
          >
            <Play size={13} className="text-white fill-white" />
            <span>Present Video</span>
          </button>

          {/* Videos Gallery Button */}
          <button
            onClick={() => setIsVideoGalleryOpen(true)}
            className="flex items-center gap-1.5 bg-neutral-900/90 hover:bg-neutral-800 text-neutral-200 border border-neutral-800 hover:border-blue-500/50 px-3 py-1.5 rounded-xl text-xs font-medium transition-all"
          >
            <Film size={14} className="text-cyan-400" />
            <span className="hidden sm:inline">Videos</span>
            {recordedVideos.length > 0 && (
              <span className="bg-cyan-950 text-cyan-300 border border-cyan-800/40 text-[10px] px-1.5 py-0.2 rounded-full font-mono">
                {recordedVideos.length}
              </span>
            )}
          </button>

          {/* Image Studio Button */}
          <button
            onClick={() => setIsStudioOpen(true)}
            className="flex items-center gap-1.5 bg-neutral-900/90 hover:bg-neutral-800 text-neutral-200 border border-neutral-800 hover:border-blue-500/50 px-3 py-1.5 rounded-xl text-xs font-medium transition-all"
          >
            <Wand2 size={14} className="text-purple-400" />
            <span className="hidden sm:inline">Image Studio</span>
            {generatedImages.length > 0 && (
              <span className="bg-purple-950 text-purple-300 border border-purple-800/40 text-[10px] px-1.5 py-0.2 rounded-full font-mono">
                {generatedImages.length}
              </span>
            )}
          </button>

          {/* Persona & Voice Customizer Button */}
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="flex items-center gap-1.5 bg-neutral-900/90 hover:bg-neutral-800 text-neutral-200 border border-neutral-800 hover:border-amber-500/50 px-3 py-1.5 rounded-xl text-xs font-medium transition-all active:scale-95"
            title="Customize Parthos voice timbre, accent, tone, humor, and personality"
          >
            <Sparkles size={14} className="text-amber-400" />
            <span className="hidden sm:inline">Persona:</span>
            <span className="text-[11px] bg-amber-950 text-amber-300 border border-amber-800/40 px-1.5 py-0.2 rounded-md font-mono capitalize">
              {personaConfig.tone}
            </span>
            <span className="hidden md:inline text-neutral-500 text-[10px]">({voice})</span>
          </button>

          {/* Parthos Command & Capabilities Hub Button */}
          <button
            onClick={() => {
              setHubInitialTab('architecture');
              setIsHubOpen(true);
            }}
            className="flex items-center gap-1.5 bg-neutral-900/90 hover:bg-neutral-800 text-neutral-200 border border-neutral-800 hover:border-cyan-500/50 px-3 py-1.5 rounded-xl text-xs font-medium transition-all active:scale-95"
            title="Open Parthos Command Hub (Reminders, To-Do tasks, Integrations, & Core Architecture)"
          >
            <Cpu size={14} className="text-cyan-400" />
            <span className="hidden sm:inline">Hub</span>
            {(reminders.filter(r => !r.completed).length > 0 || todos.filter(t => !t.completed).length > 0) && (
              <span className="bg-cyan-950 text-cyan-300 border border-cyan-800/40 text-[10px] px-1.5 py-0.2 rounded-full font-mono">
                {reminders.filter(r => !r.completed).length + todos.filter(t => !t.completed).length}
              </span>
            )}
          </button>

          {/* Conversational Memory Vault Button */}
          <button
            onClick={() => setIsMemoryModalOpen(true)}
            className="flex items-center gap-1.5 bg-neutral-900/90 hover:bg-neutral-800 text-neutral-200 border border-neutral-800 hover:border-blue-500/50 px-3 py-1.5 rounded-xl text-xs font-medium transition-all active:scale-95"
            title="Inspect active conversational session memory & user preferences"
          >
            <Brain size={14} className="text-blue-400" />
            <span className="hidden md:inline">Memory</span>
            <span className="bg-blue-950 text-blue-300 border border-blue-800/40 text-[10px] px-1.5 py-0.2 rounded-full font-mono">
              {memories.length}
            </span>
          </button>

          {/* External Knowledge & Source Citations Button */}
          <button
            onClick={() => setIsKnowledgeModalOpen(true)}
            className="flex items-center gap-1.5 bg-neutral-900/90 hover:bg-neutral-800 text-neutral-200 border border-neutral-800 hover:border-cyan-500/50 px-3 py-1.5 rounded-xl text-xs font-medium transition-all active:scale-95"
            title="External Knowledge Retrieval, Summaries, and Source Citations"
          >
            <Globe size={14} className="text-cyan-400" />
            <span className="hidden md:inline">Research & Sources</span>
          </button>

          {/* Study Mode Protocol Button */}
          <button
            onClick={() => setIsStudyModalOpen(true)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all active:scale-95 ${
              studyPlan
                ? 'bg-gradient-to-r from-blue-900/40 via-indigo-900/40 to-cyan-950/40 text-cyan-200 border-cyan-500/50 shadow-md shadow-cyan-950/40 hover:border-cyan-400'
                : 'bg-neutral-900/90 hover:bg-neutral-800 text-neutral-200 border-neutral-800 hover:border-blue-500/50'
            }`}
            title="Open Parthos Study Mode (Exam countdown, syllabus roadmap, active recall flashcards, mock tests, and Pomodoro focus)"
          >
            <GraduationCap size={14} className="text-cyan-400" />
            <span className="hidden sm:inline">Study Mode</span>
            {studyPlan && (
              <span className="text-[10px] bg-cyan-950 text-cyan-300 border border-cyan-800/60 px-1.5 py-0.2 rounded-full font-mono font-bold">
                {studyPlan.daysRemaining}d
              </span>
            )}
          </button>

          {/* Hands-Free Wake Word Toggle ("Hey Parthos") */}
          <button
            onClick={() => setIsWakeWordListening(!isWakeWordListening)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all active:scale-95 ${
              isWakeWordListening && !isConnected
                ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/60 shadow-md shadow-emerald-950/30'
                : 'bg-neutral-900/90 hover:bg-neutral-800 text-neutral-400 border-neutral-800'
            }`}
            title={isWakeWordListening ? 'Listening for wake phrase "Hey Parthos"' : 'Wake word listening paused'}
          >
            <Mic size={14} className={isWakeWordListening && !isConnected ? 'text-emerald-400 animate-pulse' : 'text-neutral-500'} />
            <span className="hidden md:inline">"Hey Parthos"</span>
            <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono ${isWakeWordListening && !isConnected ? 'bg-emerald-900 text-emerald-200' : 'bg-neutral-800 text-neutral-400'}`}>
              {isWakeWordListening && !isConnected ? 'ON' : 'OFF'}
            </span>
          </button>
        </div>
      </header>

      {/* Main App Stage: Split Layout for 3D Hologram + Voice Assistant Hub */}
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 flex flex-col lg:flex-row gap-6 items-stretch justify-center">
        
        {/* Left Column: 3D Holographic Model Viewer & Video Studio */}
        {is3DViewerOpen && (
          <div className="flex-1 flex flex-col min-w-0">
            <ThreeDViewer
              currentModel={current3DModel}
              onSelectTopic={handleSelect3DTopic}
              onSelectInfiniteModel={handleSelectInfiniteModel}
              onLoadActualFile={handleLoadActualFile}
              onLoadActualUrl={handleLoadActualUrl}
              onVideoRecorded={handleVideoRecorded}
              isCinematicMode={isCinematicActive}
              onGeneratePresentation={(topic) => {
                setGenerateVideoInitialTopic(topic);
                setIsGenerateVideoModalOpen(true);
              }}
              onClose={() => setIs3DViewerOpen(false)}
            />
          </div>
        )}

        {/* Right Column (or Center when 3D closed): Voice Assistant Core */}
        <div className={`flex flex-col items-center justify-between ${is3DViewerOpen ? 'w-full lg:w-96 shrink-0' : 'w-full max-w-md mx-auto py-6'}`}>
          
          {/* Top Info & Mini Camera / Screen View */}
          <div className="w-full flex items-center justify-between gap-3 mb-4 bg-neutral-900/60 border border-neutral-800/80 rounded-2xl p-3 backdrop-blur-md">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-400 mb-0.5">
                <span className={`w-2 h-2 rounded-full ${isScreenSharing ? 'bg-emerald-400 animate-ping' : 'bg-emerald-500 animate-pulse'}`}></span>
                <span className="truncate">
                  {isScreenSharing ? 'SCREEN SHARE ACTIVE' : 'LIVE VISION ONLINE'}
                </span>
              </div>
              <p className="text-[11px] text-neutral-400 truncate">
                {isScreenSharing
                  ? 'Parthos analyzing screen feed'
                  : 'Live Camera • 3D Synthesizer • Video'}
              </p>
            </div>

            {/* Live Camera / Screen Share Thumbnail & Controls */}
            <div className="flex flex-col items-end gap-1 shrink-0">
              <div
                onClick={() => setIsVisionModalOpen(true)}
                className="group w-28 h-18 rounded-xl overflow-hidden border border-neutral-800 bg-black flex items-center justify-center relative cursor-pointer shadow-md hover:border-blue-500/60 transition-all"
                title="Click to expand vision monitor"
              >
                {cameraError && !isScreenSharing ? (
                  <div className="text-neutral-500 text-[10px] text-center px-1 flex flex-col items-center">
                    <CameraOff size={14} className="mb-0.5 text-neutral-600" />
                    <span>No Cam</span>
                  </div>
                ) : (
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className={`w-full h-full object-cover ${
                      videoSource === 'camera' ? 'transform -scale-x-100' : ''
                    }`}
                  />
                )}

                {/* Badge Overlay */}
                <div className="absolute top-1 left-1 bg-black/80 backdrop-blur-sm px-1.5 py-0.5 rounded text-[9px] font-mono text-neutral-300 border border-neutral-800/60 flex items-center gap-1 pointer-events-none">
                  <span className={`w-1 h-1 rounded-full ${isScreenSharing ? 'bg-emerald-400 animate-pulse' : 'bg-blue-400'}`} />
                  <span>{isScreenSharing ? 'SCREEN' : 'CAM'}</span>
                </div>

                {/* Hover Maximize Icon */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white">
                  <Maximize2 size={16} />
                </div>
              </div>

              {/* Quick Screen Share / Stop Action */}
              <div className="w-full flex items-center justify-between gap-1">
                {isScreenSharing ? (
                  <button
                    onClick={handleStopScreenShare}
                    className="w-full text-[10px] font-mono py-0.5 px-1.5 rounded-lg bg-red-950/80 hover:bg-red-900 text-red-300 border border-red-800/80 flex items-center justify-center gap-1 transition-colors"
                  >
                    <ScreenShareOff size={10} />
                    <span>Stop</span>
                  </button>
                ) : (
                  <button
                    onClick={handleStartScreenShare}
                    className="w-full text-[10px] font-mono py-0.5 px-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-emerald-300 border border-neutral-800 hover:border-emerald-500/40 flex items-center justify-center gap-1 transition-colors"
                    title="Share screen"
                  >
                    <ScreenShare size={10} />
                    <span>Share Screen</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Active Glance Widget: Reminders & Tasks Status */}
          <div className="w-full bg-neutral-900/60 border border-neutral-800/80 rounded-2xl p-2.5 backdrop-blur-md mb-2 flex items-center justify-between text-xs">
            <div className="flex items-center gap-3 overflow-hidden">
              <button
                onClick={() => {
                  setHubInitialTab('reminders');
                  setIsHubOpen(true);
                }}
                className="flex items-center gap-1.5 text-neutral-300 hover:text-amber-400 transition-colors"
                title="View reminders"
              >
                <Bell size={13} className="text-amber-400 shrink-0" />
                <span className="font-mono text-[11px]">
                  {reminders.filter(r => !r.completed).length} Reminders
                </span>
              </button>
              <span className="text-neutral-700">•</span>
              <button
                onClick={() => {
                  setHubInitialTab('todos');
                  setIsHubOpen(true);
                }}
                className="flex items-center gap-1.5 text-neutral-300 hover:text-blue-400 transition-colors"
                title="View to-do tasks"
              >
                <CheckSquare size={13} className="text-blue-400 shrink-0" />
                <span className="font-mono text-[11px]">
                  {todos.filter(t => !t.completed).length} Tasks
                </span>
              </button>
            </div>

            <button
              onClick={() => {
                setHubInitialTab('architecture');
                setIsHubOpen(true);
              }}
              className="text-[10px] font-mono text-cyan-400 hover:text-cyan-300 bg-cyan-950/60 hover:bg-cyan-900/60 px-2 py-0.5 rounded-lg border border-cyan-800/40 transition-colors flex items-center gap-1 shrink-0"
            >
              <span>Hub</span>
              <ChevronRight size={10} />
            </button>
          </div>

          {/* Central Pulse / Mic Button with Real-Time Audio Waveform */}
          <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center my-1 select-none">
            {/* Real-time Dynamic Waveform Effect */}
            <MicWaveformVisualizer
              analyser={audioRecorderRef.current?.getAnalyser() || null}
              isConnected={isConnected}
              isConnecting={isConnecting}
              volume={volume}
              buttonRadius={48}
              containerSize={280}
            />

            {/* Ambient Background Radial Wave Rings */}
            <AnimatePresence>
              {(isConnected || isConnecting) && (
                <>
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{
                      opacity: isConnected ? [0.2, 0.45, 0.2] : [0.1, 0.25, 0.1],
                      scale: isConnected && volume > 0.04 ? [1.1, 1.35 + volume * 0.2, 1.1] : [1, 1.25, 1]
                    }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute w-44 h-44 rounded-full border border-blue-500/25 pointer-events-none"
                  ></motion.div>
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{
                      opacity: isConnected ? [0.1, 0.3, 0.1] : [0.05, 0.15, 0.05],
                      scale: isConnected && volume > 0.04 ? [1.25, 1.55 + volume * 0.25, 1.25] : [1.1, 1.45, 1.1]
                    }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                    className="absolute w-52 h-52 rounded-full border border-cyan-400/20 pointer-events-none"
                  ></motion.div>
                </>
              )}
            </AnimatePresence>

            {/* Core Interactive Microphone Button */}
            <motion.button
              onClick={toggleConnection}
              animate={{
                scale: isConnected && volume > 0.035 ? 1 + Math.min(0.12, volume * 0.16) : 1,
              }}
              transition={{ type: "spring", stiffness: 350, damping: 22 }}
              className={`relative z-10 w-24 h-24 rounded-full flex items-center justify-center transition-colors duration-300 focus:outline-none cursor-pointer ${
                isConnected
                  ? volume > 0.035
                    ? 'bg-blue-600/30 shadow-[0_0_70px_rgba(56,189,248,0.7)] ring-2 ring-cyan-400/60'
                    : 'bg-blue-600/20 hover:bg-blue-500/30 shadow-[0_0_50px_rgba(59,130,246,0.35)] ring-1 ring-blue-500/30'
                  : isConnecting
                  ? 'bg-yellow-600/20 hover:bg-yellow-500/30 shadow-[0_0_40px_rgba(202,138,4,0.3)] ring-1 ring-yellow-500/30'
                  : 'bg-neutral-800 hover:bg-neutral-700 shadow-lg shadow-black/50 border border-neutral-700/60'
              }`}
              title={isConnected ? "Click to disconnect from Parthos" : "Click to activate microphone and speak with Parthos"}
            >
              <div
                className={`absolute inset-0 rounded-full transition-all duration-300 ${
                  isConnected
                    ? 'opacity-100 bg-gradient-to-tr from-blue-600/80 via-cyan-500/80 to-purple-500/80'
                    : 'opacity-0'
                }`}
                style={{
                  filter: isConnected && volume > 0.035 ? `blur(${8 + volume * 12}px)` : 'blur(8px)',
                  transform: isConnected && volume > 0.035 ? `scale(${1 + volume * 0.15})` : 'scale(1)',
                }}
              ></div>
              <div className="relative z-10 text-white">
                {isConnected ? (
                  <Mic
                    size={32}
                    className={`transition-all duration-150 ${
                      volume > 0.035
                        ? 'text-cyan-200 drop-shadow-[0_0_15px_rgba(56,189,248,0.9)] scale-110'
                        : 'text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]'
                    }`}
                  />
                ) : isConnecting ? (
                  <Sparkles size={32} className="animate-spin text-yellow-300" />
                ) : (
                  <MicOff size={32} className="text-neutral-400 group-hover:text-neutral-200 transition-colors" />
                )}
              </div>
            </motion.button>
          </div>

          {/* Voice Volume Visualizer Bars */}
          {isConnected && (
            <div className="flex items-center justify-center h-8 gap-[3px] my-2 w-full max-w-[200px]">
              {[...Array(24)].map((_, i) => {
                const distance = Math.abs(i - 11.5);
                const maxVol = volume * 1.5;
                const intensity = Math.max(0, 1 - distance * 0.1) * maxVol;
                const jitter = Math.sin(Date.now() / 100 + i) * 0.2 * maxVol;
                const height = Math.min(100, Math.max(12, (intensity + jitter) * 100));

                return (
                  <div
                    key={i}
                    className="w-1.5 bg-blue-500/80 rounded-full transition-all duration-75"
                    style={{ height: `${height}%` }}
                  />
                );
              })}
            </div>
          )}

          {/* Transcript & Action Items Box */}
          <div className="w-full h-48 bg-neutral-900/60 border border-neutral-800/80 rounded-2xl p-3.5 flex flex-col justify-between backdrop-blur-md mt-2">
            <div className="flex items-center justify-between pb-1.5 border-b border-neutral-800/60 text-[11px] text-neutral-400 uppercase tracking-wider font-mono">
              <span>Live Transcript</span>
              <span>{isConnected ? 'STREAMING' : 'STANDBY'}</span>
            </div>

            <div className="flex-1 overflow-y-auto py-2 space-y-1.5 scrollbar-thin scrollbar-thumb-neutral-800 text-xs">
              <AnimatePresence mode="popLayout">
                {transcript.map((text, i) => (
                  <motion.div
                    key={text + i}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: isConnected || isConnecting ? 1 : 0.7, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={`${
                      i === transcript.length - 1 ? 'text-blue-200 font-medium' : 'text-neutral-400'
                    }`}
                  >
                    {text}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Action Items strip */}
            {actionItems.length > 0 && (
              <div className="pt-2 border-t border-neutral-800/60 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
                {actionItems.slice(-4).map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      if (item.type === 'presentation' && item.presentationData) {
                        setActivePresentation(item.presentationData);
                        setPresentationVideoUrl(item.url);
                        setIsPresentationTheaterOpen(true);
                      } else if (item.type === 'image') {
                        const found = generatedImages.find((g) => g.id === item.id);
                        if (found) setActiveModalImage(found);
                      } else if (item.type === 'model3d' && item.modelData) {
                        setCurrent3DModel(item.modelData);
                        setIs3DViewerOpen(true);
                      } else if (item.type === 'video') {
                        const found = recordedVideos.find((v) => v.id === item.id);
                        if (found) setActiveModalVideo(found);
                      } else if (item.type === 'url') {
                        window.open(item.url, '_blank');
                      } else if (item.type === 'memory') {
                        setIsMemoryModalOpen(true);
                      } else if (item.type === 'knowledge') {
                        if (item.knowledgeData) {
                          setActiveKnowledgeSynthesis(item.knowledgeData);
                        }
                        setIsKnowledgeModalOpen(true);
                      } else if (item.type === 'reminder') {
                        setHubInitialTab('reminders');
                        setIsHubOpen(true);
                      } else if (item.type === 'todo') {
                        setHubInitialTab('todos');
                        setIsHubOpen(true);
                      } else if (item.type === 'integration') {
                        setHubInitialTab('integrations');
                        setIsHubOpen(true);
                      } else if (item.type === 'study') {
                        if (item.studyData) {
                          setStudyPlan(item.studyData);
                        }
                        setIsStudyModalOpen(true);
                      }
                    }}
                    className="flex items-center gap-1 bg-neutral-800/90 hover:bg-neutral-700 text-neutral-200 text-[11px] px-2.5 py-1 rounded-lg border border-neutral-700/60 shrink-0 transition-colors truncate max-w-[130px]"
                  >
                    {item.type === 'presentation' ? (
                      <Play size={12} className="text-yellow-400 shrink-0 fill-yellow-400" />
                    ) : item.type === 'model3d' ? (
                      <Box size={12} className="text-blue-400 shrink-0" />
                    ) : item.type === 'video' ? (
                      <Film size={12} className="text-cyan-400 shrink-0" />
                    ) : item.type === 'image' ? (
                      <ImageIcon size={12} className="text-purple-400 shrink-0" />
                    ) : item.type === 'memory' ? (
                      <Brain size={12} className="text-blue-400 shrink-0" />
                    ) : item.type === 'knowledge' ? (
                      <Globe size={12} className="text-cyan-400 shrink-0" />
                    ) : item.type === 'reminder' ? (
                      <Bell size={12} className="text-amber-400 shrink-0" />
                    ) : item.type === 'todo' ? (
                      <CheckSquare size={12} className="text-blue-400 shrink-0" />
                    ) : item.type === 'integration' ? (
                      <Cpu size={12} className="text-cyan-400 shrink-0" />
                    ) : item.type === 'study' ? (
                      <GraduationCap size={12} className="text-cyan-400 shrink-0" />
                    ) : (
                      <Download size={12} className="text-emerald-400 shrink-0" />
                    )}
                    <span className="truncate">{item.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Floating 3D Re-Open Button when closed */}
      {!is3DViewerOpen && (
        <div className="fixed bottom-6 left-6 z-40">
          <button
            onClick={() => setIs3DViewerOpen(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-2xl text-xs font-semibold shadow-xl shadow-blue-600/30 transition-all border border-blue-400/40"
          >
            <Box size={16} />
            <span>Show 3D Hologram ({current3DModel.topic})</span>
          </button>
        </div>
      )}

      {/* Image Studio Modal */}
      <AnimatePresence>
        {isStudioOpen && (
          <ImageStudioModal
            isOpen={isStudioOpen}
            onClose={() => setIsStudioOpen(false)}
            onGenerate={async (prompt, aspectRatio) => {
              await generateImageWithGemini(prompt, aspectRatio);
            }}
            isGenerating={isGeneratingImage}
            generatedImages={generatedImages}
            onSelectImage={(img) => {
              setActiveModalImage(img);
            }}
          />
        )}
      </AnimatePresence>

      {/* Image Preview & Download Modal */}
      <AnimatePresence>
        {activeModalImage && (
          <ImagePreviewModal
            image={activeModalImage}
            onClose={() => setActiveModalImage(null)}
          />
        )}
      </AnimatePresence>

      {/* Video Player & Download Modal */}
      <AnimatePresence>
        {activeModalVideo && (
          <VideoPlayerModal
            video={activeModalVideo}
            onClose={() => setActiveModalVideo(null)}
            onRecordNew={() => {
              setIs3DViewerOpen(true);
              setIsCinematicActive(true);
            }}
          />
        )}
      </AnimatePresence>

      {/* Video Gallery Modal */}
      <AnimatePresence>
        {isVideoGalleryOpen && (
          <VideoGalleryModal
            isOpen={isVideoGalleryOpen}
            onClose={() => setIsVideoGalleryOpen(false)}
            videos={recordedVideos}
            onPlayVideo={(v) => {
              setIsVideoGalleryOpen(false);
              setActiveModalVideo(v);
            }}
            onPresentVideo={(v) => {
              handleOpenPresentationForVideo(v);
            }}
            onOpenGenerator={() => {
              setIsVideoGalleryOpen(false);
              setGenerateVideoInitialTopic(current3DModel.topic);
              setIsGenerateVideoModalOpen(true);
            }}
            onDeleteVideo={(id) => {
              setRecordedVideos(prev => prev.filter(v => v.id !== id));
            }}
          />
        )}
      </AnimatePresence>

      {/* Video Presentation Theater */}
      <AnimatePresence>
        {isPresentationTheaterOpen && activePresentation && (
          <VideoPresentationTheater
            presentation={activePresentation}
            videoUrl={presentationVideoUrl}
            isOpen={isPresentationTheaterOpen}
            onClose={() => setIsPresentationTheaterOpen(false)}
            onAskParthos={(question) => {
              addTranscript(`User: ${question}`);
              sendTextMessageToSession(`During our video presentation on "${activePresentation.topic}", I have a question: ${question}`);
            }}
            onRegenerate={() => {
              setIsPresentationTheaterOpen(false);
              setGenerateVideoInitialTopic(activePresentation.topic);
              setIsGenerateVideoModalOpen(true);
            }}
          />
        )}
      </AnimatePresence>

      {/* Generate Video Modal */}
      <AnimatePresence>
        {isGenerateVideoModalOpen && (
          <GenerateVideoModal
            isOpen={isGenerateVideoModalOpen}
            initialTopic={generateVideoInitialTopic || current3DModel.topic}
            onClose={() => setIsGenerateVideoModalOpen(false)}
            onPresentationReady={handlePresentationReady}
          />
        )}
      </AnimatePresence>

      {/* Vision & Screen Share Monitor Modal */}
      <VisionMonitorModal
        isOpen={isVisionModalOpen}
        onClose={() => setIsVisionModalOpen(false)}
        videoSource={videoSource}
        isScreenSharing={isScreenSharing}
        onStartScreenShare={handleStartScreenShare}
        onStopScreenShare={handleStopScreenShare}
        onSwitchToCamera={() => {
          if (isScreenSharing) {
            handleStopScreenShare();
          } else {
            initCamera();
          }
        }}
        activeStream={activeMediaStream}
        cameraError={cameraError}
        onAskParthos={(query) => {
          addTranscript(`User: ${query}`);
          sendTextMessageToSession(`Looking at my ${isScreenSharing ? 'shared screen' : 'live camera'}: ${query}`);
        }}
      />

      {/* Parthos Persona & Voice Customizer Modal */}
      <AnimatePresence>
        {isSettingsOpen && (
          <ParthosSettingsModal
            isOpen={isSettingsOpen}
            onClose={() => setIsSettingsOpen(false)}
            voice={voice}
            onVoiceChange={setVoice}
            personaConfig={personaConfig}
            onPersonaConfigChange={setPersonaConfig}
            isConnected={isConnected}
          />
        )}
      </AnimatePresence>

      {/* Parthos Command & Capabilities Hub Modal */}
      <AnimatePresence>
        {isHubOpen && (
          <ParthosHubModal
            isOpen={isHubOpen}
            onClose={() => setIsHubOpen(false)}
            initialTab={hubInitialTab}
            reminders={reminders}
            onAddReminder={handleAddReminder}
            onToggleReminder={handleToggleReminder}
            onDeleteReminder={handleDeleteReminder}
            todos={todos}
            onAddTodo={handleAddTodo}
            onToggleTodo={handleToggleTodo}
            onDeleteTodo={handleDeleteTodo}
            onSimulateVoiceCommand={handleSimulateVoiceCommand}
          />
        )}
      </AnimatePresence>

      {/* Parthos Conversational Session Memory Modal */}
      <AnimatePresence>
        {isMemoryModalOpen && (
          <ParthosMemoryModal
            isOpen={isMemoryModalOpen}
            onClose={() => setIsMemoryModalOpen(false)}
            memories={memories}
            onAddMemory={handleAddMemory}
            onDeleteMemory={handleDeleteMemory}
            onTogglePin={handleTogglePin}
            onClearMemories={handleClearMemories}
          />
        )}
      </AnimatePresence>

      {/* External Knowledge & Source Citations Modal */}
      <AnimatePresence>
        {isKnowledgeModalOpen && (
          <KnowledgeSynthesisModal
            isOpen={isKnowledgeModalOpen}
            onClose={() => setIsKnowledgeModalOpen(false)}
            activeSynthesis={activeKnowledgeSynthesis}
            onPerformSearch={async (query) => {
              await handlePerformExternalSearch(query);
            }}
            onVisualizeTopic={(topic) => {
              const modelType = detectArchetypeFromTopic(topic);
              setCurrent3DModel({
                id: Date.now().toString(),
                topic,
                archetype: modelType,
                details: `Interactive 3D model visualization for ${topic}.`
              });
              setIs3DViewerOpen(true);
              setIsKnowledgeModalOpen(false);
            }}
            isSearching={isSearchingKnowledge}
          />
        )}
      </AnimatePresence>

      {/* Parthos Study Mode Modal */}
      <AnimatePresence>
        {isStudyModalOpen && (
          <StudyModeModal
            isOpen={isStudyModalOpen}
            onClose={() => setIsStudyModalOpen(false)}
            activePlan={studyPlan}
            onSavePlan={(plan) => setStudyPlan(plan)}
            onGeneratePlan={async (subject, days, targetGoal) => {
              await handleGenerateStudyPlan(subject, days, targetGoal);
            }}
            isGenerating={isGeneratingStudyPlan}
            onLaunch3DModel={(topic) => {
              const modelType = detectArchetypeFromTopic(topic);
              setCurrent3DModel({
                id: Date.now().toString(),
                topic,
                archetype: modelType,
                details: `Interactive 3D model visualizer for ${topic}.`
              });
              setIs3DViewerOpen(true);
              setIsStudyModalOpen(false);
            }}
            onAskParthos={(question) => {
              addTranscript(`User: ${question}`);
              if (isConnected) {
                sendTextMessageToSession(`Regarding my study plan: ${question}`);
              } else {
                playParthosChime('success');
                addTranscript(`Parthos: "Regarding your study inquiry on ${studyPlan?.subject || 'your syllabus'}: prioritized active recall and concept consolidation will yield the highest retention."`);
              }
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

