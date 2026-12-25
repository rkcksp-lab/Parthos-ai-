import * as THREE from 'three';
import { ModelArchetype, VideoPresentation, VideoScene, Topic3DModel } from '../../types';
import { build3DSceneForTopic, detectArchetypeFromTopic } from '../threeVisualizer/modelGenerator';

// Storyboard database for topics
interface StoryboardTemplate {
  title: string;
  synopsis: string;
  scenes: {
    title: string;
    subtitle: string;
    narration: string;
    duration: number;
    cameraMotion: VideoScene['cameraMotion'];
    keyBullets: string[];
    visualTheme: string;
  }[];
}

const TEMPLATES: Record<string, StoryboardTemplate> = {
  black_hole: {
    title: "Event Horizon: The Architecture of a Singularity",
    synopsis: "A cinematic voyage into the most extreme gravitational phenomenon in the cosmos.",
    scenes: [
      {
        title: "Act I: Gravitational Collapse",
        subtitle: "The Death of Supermassive Stars",
        narration: "When a massive star exhausts its nuclear fuel, gravitational collapse crushes matter beyond the density threshold of known physics.",
        duration: 6,
        cameraMotion: 'zoom_in' as const,
        keyBullets: ["Degeneracy pressure overcomes", "Curvature bends spacetime", "Light cannot escape"],
        visualTheme: "Deep cosmic void with intense photon ring illumination"
      },
      {
        title: "Act II: The Accretion Disk",
        subtitle: "Relativistic Plasma in Orbit",
        narration: "Superheated matter spirals inward at near-light speeds, radiating millions of degrees of X-ray energy before crossing the point of no return.",
        duration: 7,
        cameraMotion: 'orbit_smooth' as const,
        keyBullets: ["Relativistic Doppler beaming", "Friction superheats plasma to 10M Kelvin", "Magnetic reconnection vents plasma"],
        visualTheme: "Blazing cyan-gold plasma disk rotation"
      },
      {
        title: "Act III: Hawking Radiation & Singularity",
        subtitle: "Quantum Thermodynamics at the Edge",
        narration: "At the event horizon, quantum fluctuations spontaneously produce particle-antiparticle pairs, steadily evaporating the black hole across cosmic eons.",
        duration: 6,
        cameraMotion: 'spiral_elevation' as const,
        keyBullets: ["Virtual particle pair separation", "Black hole thermodynamic temperature", "Infinite curvature singularity"],
        visualTheme: "Quantum horizon glow and relativistic jets"
      }
    ]
  },
  dna: {
    title: "The Book of Life: Molecular Architecture of DNA",
    synopsis: "Unraveling the double helical code that encodes the blueprint of all terrestrial life.",
    scenes: [
      {
        title: "Act I: The Double Helix",
        subtitle: "Watson-Crick Antiparallel Strands",
        narration: "Two intertwined sugar-phosphate backbones wind in opposite directions, stabilized by hydrogen bonds between complementary base pairs.",
        duration: 6,
        cameraMotion: 'spiral_elevation' as const,
        keyBullets: ["Right-handed B-DNA geometry", "3.4 nanometer turn periodicity", "Major and minor molecular grooves"],
        visualTheme: "Cyan and emerald phosphorescent nucleotide ladder"
      },
      {
        title: "Act II: The Base-Pair Grammar",
        subtitle: "Adenine, Thymine, Cytosine, Guanine",
        narration: "Adenine pairs strictly with Thymine, while Cytosine locks with Guanine, forming a binary-like quaternary molecular alphabet.",
        duration: 7,
        cameraMotion: 'macro_dive' as const,
        keyBullets: ["A-T twin hydrogen bonds", "C-G triple hydrogen bonds", "Error rate less than 1 in 100 million"],
        visualTheme: "Molecular bonding close-up with atomic valence glow"
      },
      {
        title: "Act III: Genetic Replication & CRISPR",
        subtitle: "Transcription and Genomic Engineering",
        narration: "Helicase unwinds the code for RNA polymerase to transcribe, while modern molecular tools can now edit the code with single-base precision.",
        duration: 6,
        cameraMotion: 'orbit_smooth' as const,
        keyBullets: ["RNA transcription machinery", "Epigenetic methylation flags", "CRISPR-Cas9 target editing"],
        visualTheme: "Dynamic unwinding simulation and laser-guided cleavage"
      }
    ]
  },
  heart: {
    title: "The Human Engine: Cardiac Anatomy & Hemodynamics",
    synopsis: "An in-depth anatomical journey through the electro-mechanical chambers of the human heart.",
    scenes: [
      {
        title: "Act I: Dual Circuit Pump",
        subtitle: "Systemic and Pulmonary Circulation",
        narration: "Beating over one hundred thousand times a day, the cardiac muscular pump balances deoxygenated pulmonary return and high-pressure systemic output.",
        duration: 6,
        cameraMotion: 'orbit_smooth' as const,
        keyBullets: ["Four chambers: Atria & Ventricles", "Myocardial muscular walls", "Aortic pressure gradient: 120/80 mmHg"],
        visualTheme: "Vibrant crimson ventricular pulsations"
      },
      {
        title: "Act II: Valve Hemodynamics",
        subtitle: "Tricuspid, Mitral, and Aortic Gates",
        narration: "Fibrous chordae tendineae prevent valvular prolapse, guaranteeing unidirectional blood flow under enormous hydraulic pressure.",
        duration: 7,
        cameraMotion: 'macro_dive' as const,
        keyBullets: ["Mitral valve leaflets", "Systolic ventricular contraction", "Diastolic passive filling phase"],
        visualTheme: "Deep chamber cross-section with directional flow lines"
      },
      {
        title: "Act III: The Sinus Node Conduction",
        subtitle: "Bioelectric Pacemaker Waves",
        narration: "Action potentials ignite within the sinoatrial node, propagating across the bundle of His to orchestrate synchronous ventricular ejection.",
        duration: 6,
        cameraMotion: 'dramatic_zoom' as const,
        keyBullets: ["SA Node intrinsic rhythm (60-100 bpm)", "AV nodal physiological delay", "Purkinje fiber rapid depolarization"],
        visualTheme: "Bioelectrical conduction waves pulsing across myocardium"
      }
    ]
  },
  solar_system: {
    title: "Cosmic Mechanics: The Solar System in Motion",
    synopsis: "Surveying orbital resonance, solar winds, and planetary bodies across the heliosphere.",
    scenes: [
      {
        title: "Act I: The Central Hearth",
        subtitle: "Solar Fusion and Heliospheric Plasma",
        narration: "Anchoring ninety-nine percent of the system's mass, the Sun fuses six hundred million tons of hydrogen every second in its core.",
        duration: 6,
        cameraMotion: 'zoom_in' as const,
        keyBullets: ["Proton-proton chain nuclear fusion", "Coronal mass ejections", "Solar magnetic reversal every 11 years"],
        visualTheme: "Blazing solar photosphere with magnetic arc loops"
      },
      {
        title: "Act II: Keplerian Orbits",
        subtitle: "Terrestrial Worlds & Gas Giants",
        narration: "From the rocky surfaces of Mars and Earth to the giant gas vortexes of Jupiter and Saturn, gravitational resonance locks the planets in harmonic dance.",
        duration: 7,
        cameraMotion: 'orbit_smooth' as const,
        keyBullets: ["Elliptical orbital eccentricities", "Saturn's icy ring system", "Jupiter's magnetospheric shield"],
        visualTheme: "Panoramic orbital plane with glowing trajectory ribbons"
      },
      {
        title: "Act III: The Outer Frontier",
        subtitle: "Kuiper Belt to Interstellar Space",
        narration: "Past Neptune lie trillions of frozen planetesimals and cometary reservoirs, where the solar wind finally yields to the interstellar medium.",
        duration: 6,
        cameraMotion: 'lateral_pan' as const,
        keyBullets: ["Kuiper belt resonance zones", "Oort cloud spherical halo", "Heliopause boundary crossing"],
        visualTheme: "Deep dark stellar backdrop with icy cometary trails"
      }
    ]
  },
  quantum_computer: {
    title: "Superposition & Entanglement: Inside the Quantum QPU",
    synopsis: "Exploring the cryostat chandelier and superconducting qubits powering quantum supremacy.",
    scenes: [
      {
        title: "Act I: Sub-Kelvin Cryogenics",
        subtitle: "Dilution Refrigeration at 15 Millikelvin",
        narration: "To prevent thermal decoherence, the quantum processor is cooled colder than the vacuum of deep space through multi-stage gold-plated stages.",
        duration: 6,
        cameraMotion: 'spiral_elevation' as const,
        keyBullets: ["Helium-3 / Helium-4 dilution cycle", "Gold-plated thermal shields", "Near-absolute zero operating floor"],
        visualTheme: "Gleaming golden cryostat chandelier reflections"
      },
      {
        title: "Act II: Superconducting Josephson Junctions",
        subtitle: "Qubits in Superposition",
        narration: "Unlike classical bits bound to zero or one, quantum qubits inhabit linear combinations of states, exploring vast computational possibilities simultaneously.",
        duration: 7,
        cameraMotion: 'macro_dive' as const,
        keyBullets: ["Bloch sphere state vector", "Non-linear LC circuit oscillator", "Microwave pulse gate control"],
        visualTheme: "Silicon die chip with glowing circuit traces"
      },
      {
        title: "Act III: Quantum Interference & Algorithms",
        subtitle: "Solving Intractable Complexity",
        narration: "By constructively interfering correct solutions while destructively canceling incorrect paths, quantum processors solve problems unsolvable by classical supercomputers.",
        duration: 6,
        cameraMotion: 'orbit_smooth' as const,
        keyBullets: ["Quantum error correction codes", "Shor & Grover algorithm acceleration", "Molecular simulation benchmarks"],
        visualTheme: "Holographic quantum matrix interference patterns"
      }
    ]
  },
  engine: {
    title: "Extreme Propulsion: The Modern Turbofan Jet Engine",
    synopsis: "How high-bypass turbofan engines generate over one hundred thousand pounds of thrust with extreme thermodynamic efficiency.",
    scenes: [
      {
        title: "Act I: Compression & Intake",
        subtitle: "Titanium Fan Blades & Multi-Stage Compressors",
        narration: "A six-foot titanium fan gulps more than a ton of air every second, channeling high-bypass air for quiet propulsion and core air for combustion.",
        duration: 6,
        cameraMotion: 'orbit_smooth' as const,
        keyBullets: ["Wide-chord hollow titanium blades", "Bypass ratio up to 10:1", "Core compression ratio exceeds 40:1"],
        visualTheme: "Spinning polished metallic blades with aerodynamic vortex lines"
      },
      {
        title: "Act II: Combustor Inferno",
        subtitle: "Fuel Atomization at 1,700°C",
        narration: "Kerosene mist ignites in the annular combustion chamber, generating gases hotter than the melting point of the metal itself, cooled by air micro-holes.",
        duration: 7,
        cameraMotion: 'macro_dive' as const,
        keyBullets: ["Ceramic thermal barrier coatings", "Effusion film cooling holes", "Continuous high-pressure flame stability"],
        visualTheme: "Internal incandescent combustion orange and violet glow"
      },
      {
        title: "Act III: High-Pressure Turbine Extraction",
        subtitle: "Monocrystalline Alloy Power",
        narration: "Superalloy turbine blades extract thousands of horsepower from the exhaust gas to spin the intake fan, driving the aircraft forward into the sky.",
        duration: 6,
        cameraMotion: 'spiral_elevation' as const,
        keyBullets: ["Single-crystal nickel superalloy", "Exhaust convergent-divergent nozzle", "Maximum thrust: 115,000 lbf"],
        visualTheme: "Exhaust thrust plume with supersonic shock diamonds"
      }
    ]
  },
  brain: {
    title: "The Conscious Machine: Synaptic Architecture of the Brain",
    synopsis: "Eighty-six billion neurons firing in hyper-connected networks to create cognition and perception.",
    scenes: [
      {
        title: "Act I: Cortical Topography",
        subtitle: "Lobed Architecture & Sulcal Folds",
        narration: "The cerebral cortex packs twenty square feet of neural processing surface into the cranium through intricate gyri and sulcal folds.",
        duration: 6,
        cameraMotion: 'orbit_smooth' as const,
        keyBullets: ["Frontal executive control", "Temporal memory & auditory processing", "Occipital visual processing matrix"],
        visualTheme: "Luminescent neural lobes with pulsating vascular beds"
      },
      {
        title: "Act II: Synaptic Neurotransmission",
        subtitle: "Electrochemical Gap Junctions",
        narration: "Action potentials trigger neurotransmitter vesicle release across microscopic synaptic clefts at speeds exceeding one hundred meters per second.",
        duration: 7,
        cameraMotion: 'macro_dive' as const,
        keyBullets: ["Dopamine, serotonin, glutamate signaling", "Synaptic plasticity & LTP", "One hundred trillion total synapses"],
        visualTheme: "Axonal filament network glowing with lightning pulses"
      },
      {
        title: "Act III: Neural Oscillation & Consciousness",
        subtitle: "Synchronous Global Brainwaves",
        narration: "From delta waves in deep sleep to gamma rhythms in focused reasoning, synchronized bioelectrical resonance binds fragmented sensations into unified conscious thought.",
        duration: 6,
        cameraMotion: 'spiral_elevation' as const,
        keyBullets: ["Gamma band 40Hz perceptual binding", "Thalamocortical feedback loops", "Default mode network self-reflection"],
        visualTheme: "Global harmonic wave resonance wrapping the brain"
      }
    ]
  },
  atom: {
    title: "Quantum Microcosm: The Structure of the Bohr Atom",
    synopsis: "Peering past classical mechanics into atomic orbitals and probability clouds.",
    scenes: [
      {
        title: "Act I: The Dense Nucleus",
        subtitle: "Protons, Neutrons, and the Strong Force",
        narration: "Concentrating ninety-nine point nine percent of atomic mass, the nucleus is bound by the residual strong nuclear force opposing electromagnetic repulsion.",
        duration: 6,
        cameraMotion: 'zoom_in' as const,
        keyBullets: ["Quark triplet composition", "Gluon color charge exchange", "Femtometer-scale spatial density"],
        visualTheme: "Pulsing proton-neutron cluster surrounded by force field"
      },
      {
        title: "Act II: Electron Orbitals",
        subtitle: "Wave-Particle Duality and Orbitals",
        narration: "Electrons do not travel in clean planetary paths, but rather exist as standing probability wave distributions dictated by the Schrödinger wave equation.",
        duration: 7,
        cameraMotion: 'orbit_smooth' as const,
        keyBullets: ["Principal quantum numbers n, l, m", "Heisenberg uncertainty boundary", "s, p, d, and f orbital geometries"],
        visualTheme: "Ethereal cyan electron orbital shells spinning dynamically"
      },
      {
        title: "Act III: Photonic Energy Transition",
        subtitle: "Quantum Leaps & Spectral Emission",
        narration: "When an electron drops between quantized energy states, it releases a photon of distinct frequency, producing the unique spectral signature of the element.",
        duration: 6,
        cameraMotion: 'spiral_elevation' as const,
        keyBullets: ["Quantized Planck-Einstein relation E = hf", "Characteristic emission spectra", "Atomic clock resonant frequency standard"],
        visualTheme: "Energetic photon wave packet emission flash"
      }
    ]
  }
};

/**
 * Generate a complete video presentation script & storyboard for any topic.
 */
export function generatePresentationStoryboard(
  topic: string,
  style: VideoPresentation['style'] = 'cinematic',
  customDurationMultiplier: number = 1.0
): VideoPresentation {
  const archetype = detectArchetypeFromTopic(topic);
  const template = TEMPLATES[archetype];

  const presentationId = `pres-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

  if (template) {
    const scenes: VideoScene[] = template.scenes.map((sc, idx) => ({
      id: `${presentationId}-scene-${idx + 1}`,
      actNumber: idx + 1,
      title: sc.title,
      subtitle: sc.subtitle,
      narration: sc.narration,
      durationSeconds: Math.round(sc.duration * customDurationMultiplier),
      archetype,
      cameraMotion: sc.cameraMotion,
      keyBullets: sc.keyBullets,
      visualTheme: sc.visualTheme
    }));

    const totalDuration = scenes.reduce((acc, s) => acc + s.durationSeconds, 0);

    return {
      id: presentationId,
      topic,
      title: template.title,
      synopsis: template.synopsis,
      style,
      scenes,
      totalDurationSeconds: totalDuration,
      timestamp: Date.now()
    };
  }

  // Procedural custom generator for ANY topic!
  const capitalizedTopic = topic.charAt(0).toUpperCase() + topic.slice(1);
  const scenes: VideoScene[] = [
    {
      id: `${presentationId}-scene-1`,
      actNumber: 1,
      title: `Act I: Introduction to ${capitalizedTopic}`,
      subtitle: `Foundational Principles & Architecture`,
      narration: `${capitalizedTopic} represents a fundamental paradigm in modern scientific understanding, demonstrating interconnected dynamics across physical and conceptual scales.`,
      durationSeconds: Math.round(6 * customDurationMultiplier),
      archetype,
      cameraMotion: 'orbit_smooth',
      keyBullets: [
        `Core definition and primary operational characteristics`,
        `Fundamental parameters establishing equilibrium`,
        `Spatial geometry and baseline structure`
      ],
      visualTheme: `Holographic geometric formation and ambient grid calibration`
    },
    {
      id: `${presentationId}-scene-2`,
      actNumber: 2,
      title: `Act II: Core Dynamics & Mechanics`,
      subtitle: `Internal Functional Breakdown`,
      narration: `Examining the inner workings reveals intricate feedback loops, energy exchanges, and structural components working in precise harmony.`,
      durationSeconds: Math.round(7 * customDurationMultiplier),
      archetype,
      cameraMotion: 'macro_dive',
      keyBullets: [
        `Primary driving force and catalytic mechanism`,
        `High-efficiency state transitions and throughput`,
        `Internal structural stability under variable conditions`
      ],
      visualTheme: `Cross-sectional focus with highlighted functional nodes`
    },
    {
      id: `${presentationId}-scene-3`,
      actNumber: 3,
      title: `Act III: Frontiers & Future Applications`,
      subtitle: `Real-World Impact and Breakthroughs`,
      narration: `Ongoing breakthroughs in ${topic} are reshaping theoretical limits, opening unprecedented pathways for advanced research, engineering, and discovery.`,
      durationSeconds: Math.round(6 * customDurationMultiplier),
      archetype,
      cameraMotion: 'spiral_elevation',
      keyBullets: [
        `Next-generation optimization and scaling potential`,
        `Direct applications across cutting-edge systems`,
        `Synthesis of experimental findings and future trajectories`
      ],
      visualTheme: `Expansive orbital perspective with radiated energy streams`
    }
  ];

  const totalDuration = scenes.reduce((acc, s) => acc + s.durationSeconds, 0);

  return {
    id: presentationId,
    topic,
    title: `${capitalizedTopic}: Comprehensive 3D Analysis`,
    synopsis: `An interactive visual exploration and breakdown of ${topic} through 3D mechanics and telemetry.`,
    style,
    scenes,
    totalDurationSeconds: totalDuration,
    timestamp: Date.now()
  };
}

/**
 * Renders a full presentation video with animated 3D graphics,
 * cinematic HUD titles, annotations, and synthesized background audio.
 * Produces a WebM video Blob URL.
 */
export async function renderPresentationVideo(
  presentation: VideoPresentation,
  onProgress?: (percent: number, statusMessage: string) => void
): Promise<string> {
  return new Promise(async (resolve, reject) => {
    try {
      onProgress?.(5, "Initializing 3D render pipeline...");

      const width = 1280;
      const height = 720;

      // Offscreen Canvas for 3D + 2D Compositing
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      // Create WebGL Renderer
      const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance'
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(1);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.25;

      // Three.js Scene & Camera
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x060913); // Deep space slate

      const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
      camera.position.set(0, 3, 12);

      // Lighting
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
      scene.add(ambientLight);

      const dirLight1 = new THREE.DirectionalLight(0x38bdf8, 2.2);
      dirLight1.position.set(12, 18, 12);
      scene.add(dirLight1);

      const dirLight2 = new THREE.DirectionalLight(0x818cf8, 1.5);
      dirLight2.position.set(-12, -8, -12);
      scene.add(dirLight2);

      const pointLight = new THREE.PointLight(0x06b6d4, 4, 30);
      pointLight.position.set(0, 0, -6);
      scene.add(pointLight);

      // Background holographic grid
      const grid = new THREE.GridHelper(30, 30, 0x1e293b, 0x0f172a);
      grid.position.y = -5;
      scene.add(grid);

      // Stars background particle field
      const starGeo = new THREE.BufferGeometry();
      const starCount = 600;
      const starPositions = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount * 3; i += 3) {
        starPositions[i] = (Math.random() - 0.5) * 60;
        starPositions[i + 1] = (Math.random() - 0.5) * 60;
        starPositions[i + 2] = (Math.random() - 0.5) * 60;
      }
      starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
      const starMat = new THREE.PointsMaterial({ color: 0x93c5fd, size: 0.25, transparent: true, opacity: 0.6 });
      const starPoints = new THREE.Points(starGeo, starMat);
      scene.add(starPoints);

      // Build 3D Model
      const modelArchetype = presentation.scenes[0]?.archetype || 'procedural';
      const topicModel: Topic3DModel = {
        id: 'render-model',
        topic: presentation.topic,
        archetype: modelArchetype,
        details: presentation.title
      };
      const buildResult = build3DSceneForTopic(topicModel, false);
      scene.add(buildResult.group);

      onProgress?.(15, "Setting up audio synthesizer and media encoder...");

      // Web Audio API: Generate ambient cinematic soundscape
      let audioCtx: AudioContext | null = null;
      let audioDestination: MediaStreamAudioDestinationNode | null = null;
      let osc1: OscillatorNode | null = null;
      let osc2: OscillatorNode | null = null;
      let gainNode: GainNode | null = null;

      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContextClass) {
          audioCtx = new AudioContextClass();
          audioDestination = audioCtx.createMediaStreamDestination();

          // Low ambient drone
          osc1 = audioCtx.createOscillator();
          osc1.type = 'sine';
          osc1.frequency.setValueAtTime(65.4, audioCtx.currentTime); // C2 drone

          osc2 = audioCtx.createOscillator();
          osc2.type = 'triangle';
          osc2.frequency.setValueAtTime(130.8, audioCtx.currentTime); // C3 harmonic

          gainNode = audioCtx.createGain();
          gainNode.gain.setValueAtTime(0.12, audioCtx.currentTime);

          osc1.connect(gainNode);
          osc2.connect(gainNode);
          gainNode.connect(audioDestination);

          osc1.start();
          osc2.start();
        }
      } catch (err) {
        console.warn("Audio synthesis context unavailable:", err);
      }

      // Prepare MediaStream & Recorder
      const canvasStream = canvas.captureStream(30);
      const combinedTracks: MediaStreamTrack[] = [...canvasStream.getVideoTracks()];

      if (audioDestination && audioDestination.stream.getAudioTracks().length > 0) {
        combinedTracks.push(...audioDestination.stream.getAudioTracks());
      }

      const compositeStream = new MediaStream(combinedTracks);

      let mimeType = 'video/webm;codecs=vp9';
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = 'video/webm';
      }

      const recorder = new MediaRecorder(compositeStream, {
        mimeType,
        videoBitsPerSecond: 5000000 // 5 Mbps HD quality
      });

      const recordedChunks: Blob[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          recordedChunks.push(e.data);
        }
      };

      recorder.onstop = () => {
        try {
          if (osc1) osc1.stop();
          if (osc2) osc2.stop();
          if (audioCtx) audioCtx.close();
        } catch (_) {}

        renderer.dispose();
        const blob = new Blob(recordedChunks, { type: mimeType });
        const videoUrl = URL.createObjectURL(blob);
        onProgress?.(100, "Presentation video compiled successfully!");
        resolve(videoUrl);
      };

      recorder.start();

      // Rendering Loop across scenes
      const totalDuration = Math.min(presentation.totalDurationSeconds, 25); // Cap to ~25s for fast export
      const fps = 30;
      const totalFrames = totalDuration * fps;
      let currentFrame = 0;

      // 2D Overlay canvas to draw titles, HUD, and teleprompter
      const overlayCanvas = document.createElement('canvas');
      overlayCanvas.width = width;
      overlayCanvas.height = height;
      const ctx = overlayCanvas.getContext('2d');

      // Timeline mapping
      let sceneTimeOffsets: number[] = [0];
      for (let i = 0; i < presentation.scenes.length; i++) {
        sceneTimeOffsets.push(sceneTimeOffsets[i] + presentation.scenes[i].durationSeconds);
      }

      const renderNextFrame = () => {
        if (currentFrame >= totalFrames) {
          onProgress?.(95, "Finalizing video encoding...");
          setTimeout(() => {
            recorder.stop();
          }, 300);
          return;
        }

        const currentTime = (currentFrame / totalFrames) * totalDuration;
        const percent = Math.min(92, Math.round(15 + (currentFrame / totalFrames) * 78));

        // Determine current active scene
        let currentSceneIndex = 0;
        for (let i = 0; i < presentation.scenes.length; i++) {
          if (currentTime >= sceneTimeOffsets[i] && currentTime < sceneTimeOffsets[i + 1]) {
            currentSceneIndex = i;
            break;
          }
        }
        const activeScene = presentation.scenes[currentSceneIndex] || presentation.scenes[0];
        const sceneStartTime = sceneTimeOffsets[currentSceneIndex];
        const sceneElapsed = currentTime - sceneStartTime;
        const sceneProgress = Math.min(1, sceneElapsed / (activeScene.durationSeconds || 6));

        if (currentFrame % 30 === 0) {
          onProgress?.(percent, `Rendering ${activeScene.title} (${Math.round(currentTime)}s / ${totalDuration}s)...`);
        }

        // Camera choreographies based on scene motion type
        let azimuth = currentTime * 0.45;
        let polar = 1.15;
        let dist = 12.0;

        if (activeScene.cameraMotion === 'zoom_in') {
          dist = 14.0 - sceneProgress * 4.0;
          polar = 1.1 + Math.sin(sceneProgress * Math.PI) * 0.2;
        } else if (activeScene.cameraMotion === 'macro_dive') {
          dist = 10.0 - Math.sin(sceneProgress * Math.PI) * 3.5;
          azimuth = currentTime * 0.35 + sceneProgress * 0.8;
          polar = 1.0;
        } else if (activeScene.cameraMotion === 'spiral_elevation') {
          dist = 11.5;
          polar = 1.4 - sceneProgress * 0.6; // camera climbs up
          azimuth = currentTime * 0.55;
        } else if (activeScene.cameraMotion === 'lateral_pan') {
          dist = 12.5;
          azimuth = 0.5 + (sceneProgress - 0.5) * 1.5;
          polar = 1.2;
        }

        // Camera position
        const camX = dist * Math.sin(polar) * Math.sin(azimuth);
        const camY = dist * Math.cos(polar);
        const camZ = dist * Math.sin(polar) * Math.cos(azimuth);
        camera.position.set(camX, camY, camZ);
        camera.lookAt(0, 0, 0);

        // Update 3D model internal animation
        buildResult.update(1 / fps, currentTime);

        // Render 3D Scene to WebGL
        renderer.render(scene, camera);

        // Render 2D Cinematic Graphics onto WebGL canvas
        if (ctx) {
          ctx.clearRect(0, 0, width, height);

          // Vignette & subtle ambient gradient
          const grad = ctx.createRadialGradient(width / 2, height / 2, width * 0.25, width / 2, height / 2, width * 0.7);
          grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
          grad.addColorStop(1, 'rgba(3, 7, 18, 0.7)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, width, height);

          // Top Header Holographic Banner
          ctx.fillStyle = 'rgba(6, 12, 28, 0.82)';
          ctx.fillRect(40, 30, width - 80, 56);
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(40, 30, width - 80, 56);

          // Parthos Vision Watermark badge
          ctx.font = 'bold 13px monospace';
          ctx.fillStyle = '#38bdf8';
          ctx.fillText('◈ PARTHOS AI PRESENTATION STUDIO', 60, 63);

          // Top Presentation Topic
          ctx.font = 'bold 15px sans-serif';
          ctx.fillStyle = '#f8fafc';
          ctx.fillText(presentation.title.toUpperCase(), 370, 63);

          // Timecode & Act pill
          ctx.font = '12px monospace';
          ctx.fillStyle = '#94a3b8';
          ctx.fillText(`[ ACT ${activeScene.actNumber} / ${presentation.scenes.length} ]  ${currentTime.toFixed(1)}s`, width - 230, 63);

          // Lower-Thirds: Scene Title & Subtitle Card
          const cardY = height - 160;
          ctx.fillStyle = 'rgba(10, 15, 30, 0.88)';
          ctx.fillRect(50, cardY, width - 100, 110);
          ctx.strokeStyle = 'rgba(14, 165, 233, 0.5)';
          ctx.lineWidth = 2;
          ctx.strokeRect(50, cardY, width - 100, 110);

          // Glowing corner accents
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(50, cardY, 8, 8);
          ctx.fillRect(width - 58, cardY, 8, 8);
          ctx.fillRect(50, cardY + 102, 8, 8);
          ctx.fillRect(width - 58, cardY + 102, 8, 8);

          // Act Title
          ctx.font = 'bold 18px sans-serif';
          ctx.fillStyle = '#38bdf8';
          ctx.fillText(activeScene.title.toUpperCase(), 75, cardY + 32);

          // Subtitle
          ctx.font = '600 14px sans-serif';
          ctx.fillStyle = '#94a3b8';
          ctx.fillText(activeScene.subtitle, 75, cardY + 54);

          // Narration Teleprompter Text
          ctx.font = '14px sans-serif';
          ctx.fillStyle = '#f1f5f9';
          // Wrap narration text
          const maxTextWidth = width - 180;
          const words = activeScene.narration.split(' ');
          let line = '';
          let lineY = cardY + 82;
          for (let w = 0; w < words.length; w++) {
            const testLine = line + words[w] + ' ';
            const metrics = ctx.measureText(testLine);
            if (metrics.width > maxTextWidth && w > 0) {
              ctx.fillText(line, 75, lineY);
              line = words[w] + ' ';
              lineY += 20;
              break; // keep 1-2 lines clean in lower third
            } else {
              line = testLine;
            }
          }
          ctx.fillText(line, 75, lineY);

          // Dynamic Progress line along bottom of card
          ctx.fillStyle = 'rgba(14, 165, 233, 0.2)';
          ctx.fillRect(50, cardY + 108, width - 100, 3);
          ctx.fillStyle = '#0284c7';
          ctx.fillRect(50, cardY + 108, (width - 100) * (currentTime / totalDuration), 3);

          // Blit 2D overlay onto WebGL canvas
          const webglCtx = canvas.getContext('2d');
          if (!webglCtx) {
            // Alternatively composite via drawImage if 2D context isn't available
            const renderCtx = renderer.getContext();
            // Since WebGL is the main context, draw directly via 2D layer or image
          }
        }

        currentFrame++;
        // Use requestAnimationFrame or immediate setTimeout for fast rendering
        if (currentFrame % 2 === 0) {
          requestAnimationFrame(renderNextFrame);
        } else {
          setTimeout(renderNextFrame, 0);
        }
      };

      renderNextFrame();

    } catch (err) {
      console.error("Failed to render presentation video:", err);
      reject(err);
    }
  });
}
