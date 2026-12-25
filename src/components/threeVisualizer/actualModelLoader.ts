import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { OBJExporter } from 'three/examples/jsm/exporters/OBJExporter.js';

export interface ModelMetadata {
  vertices: number;
  triangles: number;
  meshes: number;
  materials: number;
  dimensions: { x: number; y: number; z: number };
  hasAnimations: boolean;
  animationCount: number;
}

export interface Loaded3DModelResult {
  group: THREE.Group;
  mixer?: THREE.AnimationMixer;
  metadata: ModelMetadata;
  annotations: { title: string; desc: string; position: THREE.Vector3 }[];
  update: (delta: number, elapsedTime: number) => void;
  originalPositions: Map<THREE.Object3D, THREE.Vector3>;
}

// Curated actual 3D models available online
export interface CuratedActualModel {
  id: string;
  name: string;
  category: 'Aerospace' | 'Artifacts' | 'Robotics' | 'Nature' | 'Vehicles' | 'Scientific';
  description: string;
  url: string;
  thumbnail: string;
  format: 'glb' | 'gltf' | 'obj';
}

export const CURATED_ACTUAL_MODELS: CuratedActualModel[] = [
  {
    id: 'damaged-helmet',
    name: 'Sci-Fi Flight Helmet (PBR)',
    category: 'Aerospace',
    description: 'Battle-worn astronaut pilot helmet with physically based metallic & emissive rendering.',
    url: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/DamagedHelmet/glTF-Binary/DamagedHelmet.glb',
    thumbnail: '🪖',
    format: 'glb'
  },
  {
    id: 'cesium-truck',
    name: 'Autonomous Transport Carrier',
    category: 'Vehicles',
    description: 'Multi-axle commercial logistical utility transport vehicle with articulated wheel assemblies.',
    url: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/CesiumMilkTruck/glTF-Binary/CesiumMilkTruck.glb',
    thumbnail: '🚛',
    format: 'glb'
  },
  {
    id: 'antique-camera',
    name: 'Vintage Optical Camera',
    category: 'Artifacts',
    description: 'Classic bellows optical apparatus with precision brass gears, lens housing, and tripod mount.',
    url: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/AntiqueCamera/glTF-Binary/AntiqueCamera.glb',
    thumbnail: '📷',
    format: 'glb'
  },
  {
    id: 'lantern',
    name: 'Victorian Gas Lantern',
    category: 'Artifacts',
    description: 'Intricately forged iron lantern with stained glass panels and internal burner wick.',
    url: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/Lantern/glTF-Binary/Lantern.glb',
    thumbnail: '🏮',
    format: 'glb'
  },
  {
    id: 'avocado',
    name: 'Botanical Cross-Section',
    category: 'Nature',
    description: 'Photogrammetric organic cross-section showing outer skin, nutrient pulp, and central pit seed.',
    url: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/Avocado/glTF-Binary/Avocado.glb',
    thumbnail: '🥑',
    format: 'glb'
  },
  {
    id: 'duck',
    name: 'Classic Aerodynamic Duck',
    category: 'Artifacts',
    description: 'Historical 3D benchmark model by Mel Perdue with NURBS converted geometry.',
    url: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/Duck/glTF-Binary/Duck.glb',
    thumbnail: '🦆',
    format: 'glb'
  }
];

export async function loadActualModelFromFile(file: File): Promise<Loaded3DModelResult> {
  const fileName = file.name.toLowerCase();
  const buffer = await file.arrayBuffer();

  if (fileName.endsWith('.glb') || fileName.endsWith('.gltf')) {
    return loadGLTFFromBuffer(buffer, file.name);
  } else if (fileName.endsWith('.obj')) {
    const text = new TextDecoder().decode(buffer);
    return loadOBJFromText(text, file.name);
  } else if (fileName.endsWith('.stl')) {
    return loadSTLFromBuffer(buffer, file.name);
  } else {
    throw new Error(`Unsupported 3D file format: ${file.name}. Please upload .glb, .gltf, .obj, or .stl.`);
  }
}

export async function loadActualModelFromUrl(url: string, name: string): Promise<Loaded3DModelResult> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to download 3D model from ${url} (HTTP ${response.status})`);
  }
  const buffer = await response.arrayBuffer();
  const lowerUrl = url.toLowerCase();

  if (lowerUrl.endsWith('.obj')) {
    const text = new TextDecoder().decode(buffer);
    return loadOBJFromText(text, name);
  } else if (lowerUrl.endsWith('.stl')) {
    return loadSTLFromBuffer(buffer, name);
  } else {
    // Default to GLTF/GLB
    return loadGLTFFromBuffer(buffer, name);
  }
}

function loadGLTFFromBuffer(buffer: ArrayBuffer, name: string): Promise<Loaded3DModelResult> {
  return new Promise((resolve, reject) => {
    const loader = new GLTFLoader();
    loader.parse(
      buffer,
      '',
      (gltf) => {
        const root = gltf.scene || gltf.scenes[0];
        const result = processLoaded3DObject(root, name, gltf.animations);
        resolve(result);
      },
      (err) => {
        reject(new Error(`Failed to parse GLTF/GLB model: ${err.message || 'Unknown error'}`));
      }
    );
  });
}

function loadOBJFromText(text: string, name: string): Loaded3DModelResult {
  const loader = new OBJLoader();
  const obj = loader.parse(text);
  return processLoaded3DObject(obj, name);
}

function loadSTLFromBuffer(buffer: ArrayBuffer, name: string): Loaded3DModelResult {
  const loader = new STLLoader();
  const geometry = loader.parse(buffer);
  geometry.computeVertexNormals();

  const material = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    metalness: 0.3,
    roughness: 0.4
  });

  const mesh = new THREE.Mesh(geometry, material);
  const group = new THREE.Group();
  group.add(mesh);

  return processLoaded3DObject(group, name);
}

function processLoaded3DObject(
  object: THREE.Object3D,
  name: string,
  animations?: THREE.AnimationClip[]
): Loaded3DModelResult {
  const wrapper = new THREE.Group();
  wrapper.name = `Model_${name}`;
  wrapper.add(object);

  // Compute bounding box & auto-scale to ideal framing (fit within radius ~4.5)
  const box = new THREE.Box3().setFromObject(object);
  const size = new THREE.Vector3();
  box.getSize(size);
  const center = new THREE.Vector3();
  box.getCenter(center);

  // Re-center object at local origin
  object.position.sub(center);

  const maxDim = Math.max(size.x, size.y, size.z);
  const targetScale = maxDim > 0 ? 8.0 / maxDim : 1.0;
  object.scale.setScalar(targetScale);

  // Store original positions of sub-meshes for explode/dissect feature
  const originalPositions = new Map<THREE.Object3D, THREE.Vector3>();

  // Count metrics and setup materials
  let vertexCount = 0;
  let triangleCount = 0;
  let meshCount = 0;
  const materials = new Set<THREE.Material>();
  const namedParts: { name: string; pos: THREE.Vector3 }[] = [];

  object.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      meshCount++;
      originalPositions.set(mesh, mesh.position.clone());

      // Enable shadows and proper rendering
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      if (mesh.geometry) {
        const geo = mesh.geometry;
        if (geo.attributes.position) {
          vertexCount += geo.attributes.position.count;
        }
        if (geo.index) {
          triangleCount += geo.index.count / 3;
        } else if (geo.attributes.position) {
          triangleCount += geo.attributes.position.count / 3;
        }
      }

      if (mesh.material) {
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => materials.add(m));
        } else {
          materials.add(mesh.material);
        }
      }

      // Collect named parts for annotations
      if (mesh.name && mesh.name.length > 2 && !mesh.name.toLowerCase().startsWith('node')) {
        const worldPos = new THREE.Vector3();
        mesh.getWorldPosition(worldPos);
        namedParts.push({
          name: formatMeshName(mesh.name),
          pos: worldPos
        });
      }
    }
  });

  // Setup AnimationMixer if clips exist
  let mixer: THREE.AnimationMixer | undefined;
  if (animations && animations.length > 0) {
    mixer = new THREE.AnimationMixer(object);
    animations.forEach((clip) => {
      const action = mixer!.clipAction(clip);
      action.play();
    });
  }

  // Generate annotations
  const annotations: { title: string; desc: string; position: THREE.Vector3 }[] = [];
  if (namedParts.length > 0) {
    namedParts.slice(0, 4).forEach((part) => {
      annotations.push({
        title: part.name,
        desc: `Component of ${name}`,
        position: part.pos
      });
    });
  } else {
    annotations.push(
      {
        title: `${name} Apex`,
        desc: `Superior structural region (Height: ${(size.y * targetScale).toFixed(1)}u)`,
        position: new THREE.Vector3(0, (size.y * targetScale) / 2, 0)
      },
      {
        title: 'Core Assembly',
        desc: `${triangleCount.toLocaleString()} Polygons • ${materials.size} PBR Materials`,
        position: new THREE.Vector3(0, 0, 0)
      }
    );
  }

  const metadata: ModelMetadata = {
    vertices: vertexCount,
    triangles: Math.round(triangleCount),
    meshes: meshCount,
    materials: materials.size,
    dimensions: {
      x: Number((size.x * targetScale).toFixed(2)),
      y: Number((size.y * targetScale).toFixed(2)),
      z: Number((size.z * targetScale).toFixed(2))
    },
    hasAnimations: !!(animations && animations.length > 0),
    animationCount: animations ? animations.length : 0
  };

  const update = (delta: number, _elapsedTime: number) => {
    if (mixer) {
      mixer.update(delta);
    }
  };

  return {
    group: wrapper,
    mixer,
    metadata,
    annotations,
    update,
    originalPositions
  };
}

function formatMeshName(raw: string): string {
  return raw
    .replace(/[_-]/g, ' ')
    .replace(/([A-Z])/g, ' $1')
    .trim()
    .replace(/^./, (str) => str.toUpperCase());
}

export function exportGroupToOBJ(group: THREE.Group, filename: string = 'model.obj'): void {
  const exporter = new OBJExporter();
  const result = exporter.parse(group);
  const blob = new Blob([result], { type: 'text/plain' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}
