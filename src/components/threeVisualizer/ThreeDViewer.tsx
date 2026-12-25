import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  RotateCw,
  Video,
  Eye,
  Maximize2,
  Minimize2,
  Sliders,
  Layers,
  Search,
  Check,
  Download,
  Info,
  Play,
  Square,
  Compass,
  Film,
  X,
  Upload,
  Dices,
  Sun,
  Activity,
  FileCode,
  Box,
  ChevronRight,
  Share2
} from 'lucide-react';
import { Topic3DModel, ModelArchetype, RecordedVideo } from '../../types';
import { build3DSceneForTopic, detectArchetypeFromTopic, ModelBuildResult } from './modelGenerator';
import { generateInfinite3DModel, InfiniteModelBuildResult } from './infiniteModelEngine';
import {
  loadActualModelFromFile,
  loadActualModelFromUrl,
  exportGroupToOBJ,
  Loaded3DModelResult
} from './actualModelLoader';
import { InfiniteModelModal } from './InfiniteModelModal';

interface ThreeDViewerProps {
  currentModel: Topic3DModel;
  onSelectTopic: (topic: string, archetype?: ModelArchetype) => void;
  onSelectInfiniteModel?: (seed: string, topicName?: string) => void;
  onLoadActualFile?: (file: File) => void;
  onLoadActualUrl?: (url: string, name: string) => void;
  onVideoRecorded?: (video: RecordedVideo) => void;
  onGeneratePresentation?: (topic: string) => void;
  isCinematicMode?: boolean;
  onClose?: () => void;
  isFloating?: boolean;
}

const PRESET_TOPICS: { label: string; topic: string; archetype: ModelArchetype; icon: string }[] = [
  { label: 'DNA Helix', topic: 'DNA Double Helix', archetype: 'dna', icon: '🧬' },
  { label: 'Human Heart', topic: 'Human Cardiac Heart', archetype: 'heart', icon: '❤️' },
  { label: 'Quantum Atom', topic: 'Quantum Bohr Atom', archetype: 'atom', icon: '⚛️' },
  { label: 'Solar System', topic: 'Solar System & Planets', archetype: 'solar_system', icon: '🪐' },
  { label: 'Neural Brain', topic: 'Neural Synaptic Brain', archetype: 'brain', icon: '🧠' },
  { label: 'Black Hole', topic: 'Black Hole Accretion Disk', archetype: 'black_hole', icon: '🌌' },
  { label: 'Jet Engine', topic: 'Turbofan Jet Engine', archetype: 'engine', icon: '✈️' },
  { label: 'Cyber Drone', topic: 'Autonomous Quadcopter Drone', archetype: 'drone', icon: '🛸' },
  { label: 'Quantum QPU', topic: 'Cryostat Quantum Computer', archetype: 'quantum_computer', icon: '💻' },
  { label: 'Carbon Nanotube', topic: 'Carbon Nanotube Molecule', archetype: 'molecule', icon: '🔬' },
  { label: 'Ancient Pyramid', topic: 'Stepped Architecture Pyramid', archetype: 'architecture', icon: '🏛️' },
];

type LightingPreset = 'cyberpunk' | 'studio' | 'space' | 'matrix' | 'sunset';

export const ThreeDViewer: React.FC<ThreeDViewerProps> = ({
  currentModel,
  onSelectTopic,
  onSelectInfiniteModel,
  onLoadActualFile,
  onLoadActualUrl,
  onVideoRecorded,
  onGeneratePresentation,
  isCinematicMode = false,
  onClose,
  isFloating = false
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Viewer state
  const [isWireframe, setIsWireframe] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [isCinematic, setIsCinematic] = useState(isCinematicMode);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeAnnotation, setActiveAnnotation] = useState<{ title: string; desc: string } | null>(null);
  const [showAnnotations, setShowAnnotations] = useState(true);

  // 10^38 Models & Actual 3D States
  const [isMultiverseModalOpen, setIsMultiverseModalOpen] = useState(false);
  const [explodeFactor, setExplodeFactor] = useState(0);
  const [showExplodeSlider, setShowExplodeSlider] = useState(false);
  const [showDiagnostics, setShowDiagnostics] = useState(false);
  const [lightingPreset, setLightingPreset] = useState<LightingPreset>('cyberpunk');
  const [isLoadingModel, setIsLoadingModel] = useState(false);
  const [loadingError, setLoadingError] = useState<string | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);

  // Mesh Diagnostics
  const [meshDiagnostics, setMeshDiagnostics] = useState<{
    vertices: number;
    triangles: number;
    meshes: number;
    materials: number;
    dimensions?: { x: number; y: number; z: number };
  } | null>(null);

  // Video recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<number | null>(null);

  // 3D Scene references
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const currentBuildRef = useRef<ModelBuildResult | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const lightsRef = useRef<{
    ambient: THREE.AmbientLight;
    dir1: THREE.DirectionalLight;
    dir2: THREE.DirectionalLight;
    rim: THREE.PointLight;
  } | null>(null);

  // Explode callback ref
  const explodeFnRef = useRef<((factor: number) => void) | null>(null);

  // Orbit angles & distance state
  const orbitRef = useRef({
    azimuth: 0.5,
    polar: 1.1,
    distance: 12.0,
    isDragging: false,
    prevX: 0,
    prevY: 0,
    targetDistance: 12.0
  });

  // Track projected annotation 2D coordinates
  const [projectedAnnotations, setProjectedAnnotations] = useState<{
    title: string;
    desc: string;
    x: number;
    y: number;
    visible: boolean;
  }[]>([]);

  // Apply Lighting Presets
  const applyLightingPreset = useCallback((preset: LightingPreset) => {
    if (!lightsRef.current) return;
    const { ambient, dir1, dir2, rim } = lightsRef.current;

    switch (preset) {
      case 'studio':
        ambient.color.setHex(0xffffff);
        ambient.intensity = 0.8;
        dir1.color.setHex(0xffffff);
        dir1.intensity = 1.8;
        dir2.color.setHex(0x93c5fd);
        dir2.intensity = 1.0;
        rim.color.setHex(0x38bdf8);
        rim.intensity = 2.0;
        break;

      case 'cyberpunk':
        ambient.color.setHex(0x1e1b4b);
        ambient.intensity = 0.6;
        dir1.color.setHex(0x06b6d4); // Cyan
        dir1.intensity = 2.2;
        dir2.color.setHex(0xd946ef); // Magenta
        dir2.intensity = 1.6;
        rim.color.setHex(0x3b82f6); // Royal Blue
        rim.intensity = 3.0;
        break;

      case 'space':
        ambient.color.setHex(0x0a0a0f);
        ambient.intensity = 0.3;
        dir1.color.setHex(0xffffff);
        dir1.intensity = 2.8;
        dir2.color.setHex(0x1e293b);
        dir2.intensity = 0.4;
        rim.color.setHex(0x60a5fa);
        rim.intensity = 2.5;
        break;

      case 'matrix':
        ambient.color.setHex(0x052e16);
        ambient.intensity = 0.5;
        dir1.color.setHex(0x22c55e); // Emerald
        dir1.intensity = 2.2;
        dir2.color.setHex(0x15803d);
        dir2.intensity = 1.2;
        rim.color.setHex(0x86efac);
        rim.intensity = 2.5;
        break;

      case 'sunset':
        ambient.color.setHex(0x451a03);
        ambient.intensity = 0.6;
        dir1.color.setHex(0xf97316); // Amber
        dir1.intensity = 2.2;
        dir2.color.setHex(0xef4444); // Crimson
        dir2.intensity = 1.5;
        rim.color.setHex(0xfde047); // Golden
        rim.intensity = 2.8;
        break;
    }
  }, []);

  // Initialize Three.js scene
  useEffect(() => {
    if (!containerRef.current || !canvasRef.current) return;

    const container = containerRef.current;
    const canvas = canvasRef.current;
    const width = container.clientWidth || 600;
    const height = container.clientHeight || 450;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 3, orbitRef.current.distance);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    rendererRef.current = renderer;

    // Lighting setup
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0x06b6d4, 2.0);
    dirLight1.position.set(10, 15, 10);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xd946ef, 1.4);
    dirLight2.position.set(-10, -10, -10);
    scene.add(dirLight2);

    const blueRimLight = new THREE.PointLight(0x3b82f6, 3, 25);
    blueRimLight.position.set(0, 0, -8);
    scene.add(blueRimLight);

    lightsRef.current = {
      ambient: ambientLight,
      dir1: dirLight1,
      dir2: dirLight2,
      rim: blueRimLight
    };

    applyLightingPreset(lightingPreset);

    // Subtle background holographic grid
    const gridHelper = new THREE.GridHelper(24, 24, 0x1e293b, 0x0f172a);
    gridHelper.position.y = -4.5;
    scene.add(gridHelper);

    // Clock
    const clock = new THREE.Clock();

    // Render loop
    const animate = () => {
      animFrameRef.current = requestAnimationFrame(animate);

      const delta = clock.getDelta();
      const elapsedTime = clock.getElapsedTime();

      // Auto rotation / cinematic orbit
      if (isCinematic) {
        orbitRef.current.azimuth += delta * 0.45;
        orbitRef.current.polar = 1.1 + Math.sin(elapsedTime * 0.5) * 0.25;
        orbitRef.current.distance = 11.5 + Math.sin(elapsedTime * 0.3) * 1.5;
      } else if (autoRotate && !orbitRef.current.isDragging) {
        orbitRef.current.azimuth += delta * 0.3;
      }

      // Smooth distance damping
      orbitRef.current.distance += (orbitRef.current.targetDistance - orbitRef.current.distance) * 0.1;

      // Update camera position from spherical coordinates
      const { azimuth, polar, distance } = orbitRef.current;
      const x = distance * Math.sin(polar) * Math.sin(azimuth);
      const y = distance * Math.cos(polar);
      const z = distance * Math.sin(polar) * Math.cos(azimuth);

      camera.position.set(x, y, z);
      camera.lookAt(0, 0, 0);

      // Update model animation
      if (currentBuildRef.current) {
        currentBuildRef.current.update(delta, elapsedTime);

        // Project 3D annotations to 2D screen positions
        if (showAnnotations && currentBuildRef.current.annotations.length > 0) {
          const projected = currentBuildRef.current.annotations.map((ann) => {
            const worldPos = ann.position.clone();
            currentBuildRef.current?.group.localToWorld(worldPos);
            worldPos.project(camera);

            const isBehind = worldPos.z > 1;
            const screenX = ((worldPos.x + 1) * width) / 2;
            const screenY = ((-worldPos.y + 1) * height) / 2;

            return {
              title: ann.title,
              desc: ann.desc,
              x: screenX,
              y: screenY,
              visible: !isBehind && screenX > 20 && screenX < width - 20 && screenY > 20 && screenY < height - 20
            };
          });
          setProjectedAnnotations(projected);
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    // ResizeObserver
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const newWidth = entry.contentRect.width;
        const newHeight = entry.contentRect.height;
        if (newWidth > 0 && newHeight > 0) {
          camera.aspect = newWidth / newHeight;
          camera.updateProjectionMatrix();
          renderer.setSize(newWidth, newHeight);
        }
      }
    });

    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      renderer.dispose();
    };
  }, [isCinematic, autoRotate, showAnnotations]);

  // Re-apply lighting when preset changes
  useEffect(() => {
    applyLightingPreset(lightingPreset);
  }, [lightingPreset, applyLightingPreset]);

  // Rebuild 3D Model when topic or wireframe mode changes
  useEffect(() => {
    if (!sceneRef.current) return;

    let isMounted = true;
    setIsLoadingModel(true);
    setLoadingError(null);
    setExplodeFactor(0);

    // Remove existing model group if any
    if (currentBuildRef.current) {
      sceneRef.current.remove(currentBuildRef.current.group);
      currentBuildRef.current.group.traverse((child) => {
        if ((child as any).geometry) (child as any).geometry.dispose();
        if ((child as any).material) {
          if (Array.isArray((child as any).material)) {
            (child as any).material.forEach((m: any) => m.dispose());
          } else {
            (child as any).material.dispose();
          }
        }
      });
      currentBuildRef.current = null;
      explodeFnRef.current = null;
    }

    const loadAsyncModel = async () => {
      try {
        let buildResult: ModelBuildResult;

        if (currentModel.archetype === 'actual_model') {
          // Load actual .glb / .gltf / .obj file
          let actualRes: Loaded3DModelResult;
          if (currentModel.uploadedFile) {
            actualRes = await loadActualModelFromFile(currentModel.uploadedFile);
          } else if (currentModel.modelUrl) {
            actualRes = await loadActualModelFromUrl(currentModel.modelUrl, currentModel.topic);
          } else {
            // Fallback
            actualRes = await loadActualModelFromUrl(
              'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/DamagedHelmet/glTF-Binary/DamagedHelmet.glb',
              'Flight Helmet'
            );
          }

          setMeshDiagnostics({
            vertices: actualRes.metadata.vertices,
            triangles: actualRes.metadata.triangles,
            meshes: actualRes.metadata.meshes,
            materials: actualRes.metadata.materials,
            dimensions: actualRes.metadata.dimensions
          });

          // Dissect / Explode for actual model submeshes
          explodeFnRef.current = (factor: number) => {
            actualRes.originalPositions.forEach((origPos, obj) => {
              const explodeDir = origPos.clone().normalize().multiplyScalar(factor * 2.5);
              obj.position.copy(origPos.clone().add(explodeDir));
            });
          };

          buildResult = {
            group: actualRes.group,
            update: actualRes.update,
            annotations: actualRes.annotations
          };
        } else if (currentModel.archetype === 'infinite') {
          // Infinite 10^38 Procedural Synthesizer
          const infiniteRes = generateInfinite3DModel(
            currentModel.seed || currentModel.topic || '100000000000000000000000000000000000000',
            isWireframe
          );

          explodeFnRef.current = infiniteRes.explode;

          setMeshDiagnostics({
            vertices: infiniteRes.spec.polyCount * 2,
            triangles: infiniteRes.spec.polyCount,
            meshes: infiniteRes.spec.subPartsCount,
            materials: 4
          });

          buildResult = {
            group: infiniteRes.group,
            update: infiniteRes.update,
            annotations: infiniteRes.annotations
          };
        } else {
          // Preset scientific/engineering archetype
          buildResult = build3DSceneForTopic(currentModel, isWireframe);

          let vCount = 0;
          let tCount = 0;
          let mCount = 0;
          buildResult.group.traverse((c) => {
            if ((c as THREE.Mesh).isMesh) {
              mCount++;
              const geo = (c as THREE.Mesh).geometry;
              if (geo) {
                if (geo.attributes.position) vCount += geo.attributes.position.count;
                if (geo.index) tCount += geo.index.count / 3;
                else if (geo.attributes.position) tCount += geo.attributes.position.count / 3;
              }
            }
          });

          setMeshDiagnostics({
            vertices: vCount,
            triangles: Math.round(tCount),
            meshes: mCount,
            materials: 3
          });

          explodeFnRef.current = (factor: number) => {
            buildResult.group.traverse((child) => {
              if ((child as THREE.Mesh).isMesh && (child as any).userData?.origPos) {
                const orig = (child as any).userData.origPos as THREE.Vector3;
                child.position.copy(orig.clone().multiplyScalar(1 + factor * 0.8));
              }
            });
          };
        }

        if (!isMounted || !sceneRef.current) return;

        sceneRef.current.add(buildResult.group);
        currentBuildRef.current = buildResult;

        // Wireframe toggle
        if (isWireframe) {
          buildResult.group.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
              const mat = (child as THREE.Mesh).material;
              if (Array.isArray(mat)) mat.forEach((m: any) => (m.wireframe = true));
              else if (mat) (mat as any).wireframe = true;
            }
          });
        }

        // Reset distance target to ideal model framing
        orbitRef.current.targetDistance = 12.0;
        setIsLoadingModel(false);
      } catch (err: any) {
        console.error("Failed to build 3D model:", err);
        if (isMounted) {
          setLoadingError(err.message || 'Error loading 3D asset.');
          setIsLoadingModel(false);
        }
      }
    };

    loadAsyncModel();

    return () => {
      isMounted = false;
    };
  }, [currentModel, isWireframe]);

  // Handle Explode Slider
  const handleExplodeChange = (factor: number) => {
    setExplodeFactor(factor);
    if (explodeFnRef.current) {
      explodeFnRef.current(factor);
    }
  };

  // Mouse & Touch Controls
  const handleMouseDown = (e: React.MouseEvent) => {
    orbitRef.current.isDragging = true;
    orbitRef.current.prevX = e.clientX;
    orbitRef.current.prevY = e.clientY;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!orbitRef.current.isDragging) return;
    const deltaX = e.clientX - orbitRef.current.prevX;
    const deltaY = e.clientY - orbitRef.current.prevY;
    orbitRef.current.prevX = e.clientX;
    orbitRef.current.prevY = e.clientY;

    orbitRef.current.azimuth -= deltaX * 0.008;
    orbitRef.current.polar = Math.max(0.15, Math.min(Math.PI - 0.15, orbitRef.current.polar - deltaY * 0.008));
  };

  const handleMouseUp = () => {
    orbitRef.current.isDragging = false;
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    orbitRef.current.targetDistance = Math.max(3.5, Math.min(26.0, orbitRef.current.targetDistance + e.deltaY * 0.015));
  };

  // Touch Support
  const touchDistRef = useRef<number | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      orbitRef.current.isDragging = true;
      orbitRef.current.prevX = e.touches[0].clientX;
      orbitRef.current.prevY = e.touches[0].clientY;
      touchDistRef.current = null;
    } else if (e.touches.length === 2) {
      orbitRef.current.isDragging = false;
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      touchDistRef.current = Math.hypot(dx, dy);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 1 && orbitRef.current.isDragging) {
      const deltaX = e.touches[0].clientX - orbitRef.current.prevX;
      const deltaY = e.touches[0].clientY - orbitRef.current.prevY;
      orbitRef.current.prevX = e.touches[0].clientX;
      orbitRef.current.prevY = e.touches[0].clientY;

      orbitRef.current.azimuth -= deltaX * 0.008;
      orbitRef.current.polar = Math.max(0.15, Math.min(Math.PI - 0.15, orbitRef.current.polar - deltaY * 0.008));
    } else if (e.touches.length === 2 && touchDistRef.current !== null) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const newDist = Math.hypot(dx, dy);
      const diff = touchDistRef.current - newDist;
      touchDistRef.current = newDist;
      orbitRef.current.targetDistance = Math.max(3.5, Math.min(26.0, orbitRef.current.targetDistance + diff * 0.05));
    }
  };

  const handleTouchEnd = () => {
    orbitRef.current.isDragging = false;
    touchDistRef.current = null;
  };

  // Drag and drop actual 3D files directly onto the canvas
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(true);
  };

  const handleDragLeave = () => {
    setIsDraggingFile(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (onLoadActualFile) {
        onLoadActualFile(file);
      }
    }
  };

  // Video Recording from Canvas
  const startVideoRecording = () => {
    if (!canvasRef.current || isRecording) return;

    try {
      const stream = canvasRef.current.captureStream(30);
      let mimeType = 'video/webm;codecs=vp9';
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = 'video/webm';
      }

      const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 4500000 });
      mediaRecorderRef.current = recorder;
      recordedChunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: mimeType });
        const videoUrl = URL.createObjectURL(blob);
        const recorded: RecordedVideo = {
          id: Date.now().toString(),
          topic: currentModel.topic,
          url: videoUrl,
          timestamp: Date.now(),
          durationSeconds: recordingSeconds || 5
        };

        if (onVideoRecorded) {
          onVideoRecorded(recorded);
        }
        setIsRecording(false);
        setRecordingSeconds(0);
      };

      recorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);
      setIsCinematic(true);

      let seconds = 0;
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = window.setInterval(() => {
        seconds += 1;
        setRecordingSeconds(seconds);
        if (seconds >= 6) {
          stopVideoRecording();
        }
      }, 1000) as unknown as number;
    } catch (err) {
      console.error("Failed to start video recording:", err);
      setIsRecording(false);
    }
  };

  const stopVideoRecording = () => {
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  const handleExportOBJ = () => {
    if (!currentBuildRef.current) return;
    const safeName = currentModel.topic.replace(/[^a-zA-Z0-9_-]/g, '_');
    exportGroupToOBJ(currentBuildRef.current.group, `${safeName}.obj`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    onSelectTopic(searchQuery.trim());
    setSearchQuery('');
  };

  const handleQuickSeedShuffle = () => {
    let s = '';
    for (let i = 0; i < 38; i++) {
      s += Math.floor(Math.random() * 10).toString();
    }
    if (onSelectInfiniteModel) {
      onSelectInfiniteModel(s);
    }
  };

  return (
    <div
      ref={containerRef}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`relative rounded-2xl overflow-hidden border border-neutral-800 bg-neutral-950/95 shadow-2xl shadow-blue-950/40 select-none flex flex-col ${
        isFullscreen ? 'fixed inset-3 z-50' : isFloating ? 'w-full h-[520px]' : 'w-full h-[470px] sm:h-[530px]'
      }`}
    >
      {/* 3D WebGL Canvas */}
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="w-full h-full cursor-grab active:cursor-grabbing block"
      />

      {/* Holographic Drag-and-Drop Active Overlay */}
      {isDraggingFile && (
        <div className="absolute inset-0 z-40 bg-blue-600/20 backdrop-blur-sm border-2 border-blue-400 border-dashed rounded-2xl flex flex-col items-center justify-center gap-3 pointer-events-none">
          <div className="p-4 rounded-2xl bg-blue-600 text-white shadow-xl animate-bounce">
            <Upload size={32} />
          </div>
          <span className="text-base font-bold text-white drop-shadow">
            Drop Actual 3D Model (.GLB, .GLTF, .OBJ, .STL)
          </span>
          <span className="text-xs text-blue-200">
            Parthos will instantly render and dissect the 3D mesh
          </span>
        </div>
      )}

      {/* Holographic Loading State */}
      {isLoadingModel && (
        <div className="absolute inset-0 z-30 bg-neutral-950/70 backdrop-blur-sm flex flex-col items-center justify-center gap-3 pointer-events-none">
          <div className="relative">
            <div className="w-14 h-14 rounded-full border-2 border-blue-500/20 border-t-blue-400 animate-spin" />
            <Sparkles size={20} className="text-blue-300 absolute inset-0 m-auto animate-pulse" />
          </div>
          <span className="text-xs font-mono tracking-widest text-blue-300 uppercase">
            Synthesizing 3D Spatial Geometry...
          </span>
        </div>
      )}

      {/* Loading Error Notice */}
      {loadingError && (
        <div className="absolute top-16 left-4 right-4 z-30 bg-red-950/90 border border-red-800 text-red-200 text-xs p-3 rounded-xl flex items-center justify-between shadow-xl">
          <span>{loadingError}</span>
          <button onClick={() => setLoadingError(null)} className="p-1 hover:text-white">
            <X size={14} />
          </button>
        </div>
      )}

      {/* Holographic HUD Top Overlay */}
      <div className="absolute top-0 left-0 right-0 p-3 sm:p-4 bg-gradient-to-b from-neutral-950/95 via-neutral-950/60 to-transparent pointer-events-none flex items-start justify-between gap-3 z-20">
        <div className="pointer-events-auto">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/30">
              <Sparkles size={16} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm font-semibold text-white tracking-wider uppercase">
                  {currentModel.topic}
                </h3>
                <span className="text-[10px] bg-blue-950/80 text-blue-300 border border-blue-800/40 px-2 py-0.5 rounded-full font-mono flex items-center gap-1">
                  {currentModel.archetype === 'actual_model' ? (
                    <>
                      <Box size={10} className="text-cyan-400" /> ACTUAL 3D
                    </>
                  ) : currentModel.archetype === 'infinite' ? (
                    <>
                      <Dices size={10} className="text-yellow-400" /> 10³⁸ MODEL
                    </>
                  ) : (
                    '3D HOLO'
                  )}
                </span>
                {isCinematic && (
                  <span className="text-[10px] bg-cyan-950/80 text-cyan-300 border border-cyan-800/40 px-2 py-0.5 rounded-full font-mono flex items-center gap-1">
                    <Video size={10} /> CINEMA
                  </span>
                )}
              </div>
              <p className="text-[11px] text-neutral-400 max-w-sm sm:max-w-md line-clamp-1">
                {currentModel.details || 'Interactive 3D model visualization by Parthos.'}
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls & Top Bar Icons */}
        <div className="pointer-events-auto flex items-center gap-1.5 flex-wrap justify-end">
          {/* 10^38 Models Universe / Modal Trigger */}
          <button
            onClick={() => setIsMultiverseModalOpen(true)}
            className="flex items-center gap-1.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white px-2.5 py-1.5 rounded-lg text-xs font-semibold shadow-lg shadow-blue-600/30 transition-all border border-blue-400/40 active:scale-95"
            title="Open Parthos 10^38 Models Vault & File Loader"
          >
            <Sparkles size={13} className="text-yellow-300 fill-yellow-300" />
            <span>10³⁸ Models</span>
          </button>

          {/* Quick Random Shuffle (10^38) */}
          <button
            onClick={handleQuickSeedShuffle}
            className="p-1.5 rounded-lg bg-neutral-900/90 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-neutral-800 transition-colors"
            title="Randomize New Model (10^38 seeds)"
          >
            <Dices size={14} className="text-yellow-400" />
          </button>

          {/* Import Actual 3D File Button */}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1 bg-neutral-900/90 hover:bg-neutral-800 text-neutral-200 border border-neutral-800 hover:border-blue-500/50 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all"
            title="Upload actual .glb, .gltf, .obj, .stl file"
          >
            <Upload size={13} className="text-blue-400" />
            <span className="hidden sm:inline">Import .3D</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".glb,.gltf,.obj,.stl"
            onChange={(e) => {
              if (e.target.files && e.target.files[0] && onLoadActualFile) {
                onLoadActualFile(e.target.files[0]);
              }
            }}
            className="hidden"
          />

          {/* Dissect / Explode Toggle */}
          <button
            onClick={() => setShowExplodeSlider(!showExplodeSlider)}
            className={`p-1.5 rounded-lg border text-xs transition-colors ${
              showExplodeSlider || explodeFactor > 0
                ? 'bg-blue-600 text-white border-blue-500'
                : 'bg-neutral-900/90 text-neutral-300 border-neutral-800 hover:text-white'
            }`}
            title="Dissect & Explode 3D Components"
          >
            <Layers size={14} />
          </button>

          {/* Mesh Diagnostics Toggle */}
          <button
            onClick={() => setShowDiagnostics(!showDiagnostics)}
            className={`p-1.5 rounded-lg border text-xs transition-colors ${
              showDiagnostics
                ? 'bg-blue-600 text-white border-blue-500'
                : 'bg-neutral-900/90 text-neutral-300 border-neutral-800 hover:text-white'
            }`}
            title="Show Mesh Polygon Diagnostics"
          >
            <Activity size={14} />
          </button>

          {/* Lighting Presets Selector */}
          <div className="relative group">
            <button
              className="p-1.5 rounded-lg bg-neutral-900/90 text-neutral-300 hover:text-white border border-neutral-800 transition-colors"
              title="Change Studio Lighting"
            >
              <Sun size={14} className="text-amber-400" />
            </button>
            <div className="absolute right-0 top-full mt-1 hidden group-hover:flex flex-col bg-neutral-900 border border-neutral-800 rounded-xl p-1.5 shadow-2xl z-30 min-w-[130px] space-y-1">
              {(['cyberpunk', 'studio', 'space', 'matrix', 'sunset'] as LightingPreset[]).map((p) => (
                <button
                  key={p}
                  onClick={() => setLightingPreset(p)}
                  className={`text-left text-[11px] px-2.5 py-1 rounded-lg capitalize transition-colors flex items-center justify-between ${
                    lightingPreset === p ? 'bg-blue-600 text-white font-medium' : 'text-neutral-300 hover:bg-neutral-800'
                  }`}
                >
                  <span>{p}</span>
                  {lightingPreset === p && <Check size={11} />}
                </button>
              ))}
            </div>
          </div>

          {/* Export OBJ File */}
          <button
            onClick={handleExportOBJ}
            className="p-1.5 rounded-lg bg-neutral-900/90 text-neutral-300 hover:text-white border border-neutral-800 transition-colors"
            title="Export 3D Model as .OBJ file"
          >
            <Download size={14} className="text-emerald-400" />
          </button>

          {/* Record Video Button */}
          {isRecording ? (
            <button
              onClick={stopVideoRecording}
              className="flex items-center gap-1.5 bg-red-600 hover:bg-red-500 text-white px-2.5 py-1.5 rounded-lg text-xs font-medium animate-pulse shadow-lg shadow-red-600/30"
            >
              <Square size={12} className="fill-current" />
              <span>REC {recordingSeconds}s</span>
            </button>
          ) : (
            <button
              onClick={startVideoRecording}
              className="p-1.5 rounded-lg bg-neutral-900/90 text-neutral-300 hover:text-white border border-neutral-800 transition-colors"
              title="Record a 5-second cinematic 3D video clip"
            >
              <Video size={14} className="text-blue-400" />
            </button>
          )}

          {/* Present Video */}
          {onGeneratePresentation && (
            <button
              onClick={() => onGeneratePresentation(currentModel.topic)}
              className="p-1.5 rounded-lg bg-neutral-900/90 text-neutral-300 hover:text-white border border-neutral-800 transition-colors hidden sm:block"
              title="Generate a multi-scene 3D video presentation"
            >
              <Film size={14} className="text-cyan-400" />
            </button>
          )}

          {/* Cinematic Camera Toggle */}
          <button
            onClick={() => setIsCinematic(!isCinematic)}
            className={`p-1.5 rounded-lg border text-xs transition-colors ${
              isCinematic
                ? 'bg-blue-600 text-white border-blue-500'
                : 'bg-neutral-900/90 text-neutral-300 border-neutral-800 hover:text-white'
            }`}
            title="Toggle Cinematic Orbit Camera"
          >
            <Compass size={14} />
          </button>

          {/* Fullscreen Toggle */}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 rounded-lg bg-neutral-900/90 text-neutral-300 hover:text-white border border-neutral-800 transition-colors"
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>

          {onClose && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-neutral-900/90 text-neutral-400 hover:text-white border border-neutral-800 transition-colors"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Dissect / Explode Floating Slider Bar */}
      <AnimatePresence>
        {showExplodeSlider && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-16 right-4 z-30 bg-neutral-900/95 border border-blue-500/40 rounded-xl p-3 shadow-2xl backdrop-blur-md w-64 pointer-events-auto"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                <Layers size={13} className="text-blue-400" />
                <span>Dissect / Explode Mesh</span>
              </span>
              <span className="text-[11px] font-mono text-cyan-300">
                {Math.round(explodeFactor * 100)}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={explodeFactor}
              onChange={(e) => handleExplodeChange(parseFloat(e.target.value))}
              className="w-full accent-blue-500 cursor-pointer h-1.5 bg-neutral-800 rounded-lg"
            />
            <div className="flex items-center justify-between text-[10px] text-neutral-500 mt-1 font-mono">
              <span>ASSEMBLED</span>
              <span>EXPANDED</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Real-Time Mesh Diagnostics Card */}
      <AnimatePresence>
        {showDiagnostics && meshDiagnostics && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            className="absolute top-16 left-4 z-30 bg-neutral-900/95 border border-neutral-800 rounded-xl p-3 shadow-2xl backdrop-blur-md w-60 pointer-events-auto text-xs space-y-2"
          >
            <div className="flex items-center justify-between border-b border-neutral-800 pb-1.5">
              <span className="font-semibold text-white flex items-center gap-1.5">
                <Activity size={13} className="text-emerald-400" />
                <span>Mesh Diagnostics</span>
              </span>
              <button onClick={() => setShowDiagnostics(false)} className="text-neutral-400 hover:text-white">
                <X size={12} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div>
                <span className="text-neutral-500 block">Polygons</span>
                <span className="text-white font-mono font-medium">
                  {meshDiagnostics.triangles.toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-neutral-500 block">Vertices</span>
                <span className="text-white font-mono font-medium">
                  {meshDiagnostics.vertices.toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-neutral-500 block">Sub-Meshes</span>
                <span className="text-white font-mono font-medium">{meshDiagnostics.meshes}</span>
              </div>
              <div>
                <span className="text-neutral-500 block">Materials</span>
                <span className="text-white font-mono font-medium">{meshDiagnostics.materials}</span>
              </div>
            </div>
            {meshDiagnostics.dimensions && (
              <div className="pt-1.5 border-t border-neutral-800 text-[10px] text-neutral-400 font-mono">
                Bounding Box: {meshDiagnostics.dimensions.x} × {meshDiagnostics.dimensions.y} ×{' '}
                {meshDiagnostics.dimensions.z} units
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2D Projected Annotation Markers */}
      {showAnnotations &&
        projectedAnnotations.map((ann, idx) =>
          ann.visible ? (
            <div
              key={idx}
              style={{ left: `${ann.x}px`, top: `${ann.y}px` }}
              className="absolute pointer-events-auto transform -translate-x-1/2 -translate-y-1/2 z-10"
            >
              <button
                onClick={() => setActiveAnnotation(activeAnnotation?.title === ann.title ? null : ann)}
                className="group relative flex items-center gap-1 bg-neutral-900/90 hover:bg-blue-600 text-blue-300 hover:text-white border border-blue-500/40 rounded-full px-2 py-0.5 text-[10px] font-medium shadow-lg shadow-black/80 transition-all scale-90 sm:scale-100"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-ping" />
                <span>{ann.title}</span>
              </button>
            </div>
          ) : null
        )}

      {/* Active Annotation Details Card */}
      <AnimatePresence>
        {activeAnnotation && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute bottom-16 left-4 right-4 sm:left-auto sm:right-4 sm:max-w-xs bg-neutral-900/95 border border-blue-500/40 rounded-xl p-3.5 shadow-2xl backdrop-blur-md z-30 pointer-events-auto"
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold text-blue-300">{activeAnnotation.title}</span>
              <button
                onClick={() => setActiveAnnotation(null)}
                className="text-neutral-400 hover:text-white p-0.5"
              >
                <X size={14} />
              </button>
            </div>
            <p className="text-[11px] text-neutral-300 leading-relaxed">{activeAnnotation.desc}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Topic Selector Strip & Search */}
      <div className="absolute bottom-0 left-0 right-0 p-2.5 sm:p-3 bg-gradient-to-t from-neutral-950 via-neutral-950/80 to-transparent z-20 flex flex-col gap-2">
        {/* Topic search */}
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-1.5 max-w-lg mx-auto w-full">
          <div className="relative flex-1">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Visualize any 3D topic (e.g. Apollo Lander, Dyson Sphere, Jet Turbine)..."
              className="w-full bg-neutral-900/90 border border-neutral-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-xl text-xs font-medium transition-colors shrink-0"
          >
            Visualize
          </button>
        </form>

        {/* Preset quick chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none justify-start sm:justify-center">
          {PRESET_TOPICS.map((preset) => (
            <button
              key={preset.archetype}
              onClick={() => onSelectTopic(preset.topic, preset.archetype)}
              className={`flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-lg border whitespace-nowrap transition-all ${
                currentModel.archetype === preset.archetype
                  ? 'bg-blue-600/30 text-blue-200 border-blue-500/60 font-medium'
                  : 'bg-neutral-900/80 hover:bg-neutral-800 text-neutral-400 hover:text-neutral-200 border-neutral-800'
              }`}
            >
              <span>{preset.icon}</span>
              <span>{preset.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Infinite 10^38 Models Explorer Modal */}
      <AnimatePresence>
        {isMultiverseModalOpen && (
          <InfiniteModelModal
            isOpen={isMultiverseModalOpen}
            onClose={() => setIsMultiverseModalOpen(false)}
            onSelectInfiniteModel={(seed, topicName) => {
              if (onSelectInfiniteModel) {
                onSelectInfiniteModel(seed, topicName);
              }
            }}
            onLoadActualFile={(file) => {
              if (onLoadActualFile) {
                onLoadActualFile(file);
              }
            }}
            onLoadActualUrl={(url, name) => {
              if (onLoadActualUrl) {
                onLoadActualUrl(url, name);
              }
            }}
            onSelectTopic={onSelectTopic}
            currentSeed={currentModel.seed}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
