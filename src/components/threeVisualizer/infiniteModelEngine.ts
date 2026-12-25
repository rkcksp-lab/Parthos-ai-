import * as THREE from 'three';
import { ModelBuildResult } from './modelGenerator';

export interface InfiniteModelSpec {
  seed: string;
  name: string;
  category: string;
  classification: string;
  era: string;
  polyCount: number;
  subPartsCount: number;
  description: string;
  annotations: { title: string; desc: string; position: THREE.Vector3 }[];
  palette: { primary: number; secondary: number; accent: number; emissive: number };
}

export interface InfiniteModelBuildResult extends ModelBuildResult {
  spec: InfiniteModelSpec;
  explode: (factor: number) => void;
  subMeshes: { mesh: THREE.Object3D; originalPos: THREE.Vector3; explodeDir: THREE.Vector3 }[];
}

// Pseudo-Random Number Generator based on Mulberry32 / SplitMix
class SeededRNG {
  private s: number;

  constructor(seedStr: string | number) {
    let hash = 0;
    const str = String(seedStr);
    for (let i = 0; i < str.length; i++) {
      hash = (Math.imul(31, hash) + str.charCodeAt(i)) | 0;
    }
    this.s = hash >>> 0;
    if (this.s === 0) this.s = 1337420;
  }

  // Returns float [0, 1)
  next(): number {
    this.s = (this.s + 0x6d2b79f5) | 0;
    let t = Math.imul(this.s ^ (this.s >>> 15), 1 | this.s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  range(min: number, max: number): number {
    return min + this.next() * (max - min);
  }

  rangeInt(min: number, max: number): number {
    return Math.floor(this.range(min, max + 1));
  }

  choice<T>(arr: T[]): T {
    return arr[Math.floor(this.next() * arr.length)];
  }

  boolean(prob: number = 0.5): boolean {
    return this.next() < prob;
  }
}

const CATEGORIES = [
  'Interstellar Spacecraft',
  'Cybernetic Android Exoskeleton',
  'Dyson Megastructure',
  'Tokamak Quantum Fusion Reactor',
  'Bio-Mechanical Organism',
  '4D Quantum Hyper-Tesseract',
  'Crystalline Neo-Citadel',
  'Deep Space Relic Probe',
  'Molecular Nanotech Microbot',
  'Hyperspace Stargate Portal'
];

const PREFIXES = [
  'Aegis', 'Hyperion', 'Chronos', 'Apex', 'Vanguard', 'Nebula', 'Zenith', 'Titan',
  'Eclipse', 'Polaris', 'Obsidian', 'Quantum', 'Valkyrie', 'Leviathan', 'Prometheus',
  'Nexus', 'Specter', 'Horizon', 'Infinity', 'Parthos-Class', 'Astral', 'Genesis'
];

const SUFFIXES = [
  'Prime', 'Mk-IX', 'Dreadnought', 'Vortex', 'Vector', 'Colossus', 'Matrix',
  'Singularity', 'Strata', 'Expanse', 'Cruiser', 'Array', 'Harvester', 'Titan',
  'Omni-Core', 'Resonator', 'Synth', 'Automaton', 'Enigma'
];

const COLOR_PALETTES = [
  { primary: 0x0f172a, secondary: 0x38bdf8, accent: 0x818cf8, emissive: 0x0284c7 }, // Cyber Blue
  { primary: 0x18181b, secondary: 0xf59e0b, accent: 0xef4444, emissive: 0xd97706 }, // Golden Amber
  { primary: 0x064e3b, secondary: 0x10b981, accent: 0x6ee7b7, emissive: 0x059669 }, // Emerald Matrix
  { primary: 0x3b0764, secondary: 0xc084fc, accent: 0xf43f5e, emissive: 0x9333ea }, // Deep Void Purple
  { primary: 0x1c1917, secondary: 0xef4444, accent: 0xf97316, emissive: 0xb91c1c }, // Crimson Forge
  { primary: 0x1e293b, secondary: 0x22d3ee, accent: 0xa5f3fc, emissive: 0x0891b2 }  // Glacial Cyan
];

export function generateInfinite3DModel(
  seedInput: string | number,
  isWireframe: boolean = false
): InfiniteModelBuildResult {
  const rng = new SeededRNG(seedInput);
  const group = new THREE.Group();
  group.name = `InfiniteModel_${seedInput}`;

  const category = rng.choice(CATEGORIES);
  const name = `${rng.choice(PREFIXES)} ${rng.choice(SUFFIXES)}`;
  const palette = rng.choice(COLOR_PALETTES);

  const subMeshes: { mesh: THREE.Object3D; originalPos: THREE.Vector3; explodeDir: THREE.Vector3 }[] = [];
  const annotations: { title: string; desc: string; position: THREE.Vector3 }[] = [];
  let updateFn = (_delta: number, _elapsedTime: number) => {};

  // Standard PBR materials
  const matHull = new THREE.MeshStandardMaterial({
    color: palette.primary,
    metalness: rng.range(0.7, 0.95),
    roughness: rng.range(0.15, 0.35),
    wireframe: isWireframe
  });

  const matSecondary = new THREE.MeshStandardMaterial({
    color: palette.secondary,
    metalness: rng.range(0.6, 0.85),
    roughness: rng.range(0.2, 0.4),
    wireframe: isWireframe
  });

  const matAccentGlow = new THREE.MeshStandardMaterial({
    color: palette.accent,
    emissive: palette.emissive,
    emissiveIntensity: rng.range(0.8, 1.8),
    roughness: 0.1,
    metalness: 0.2,
    wireframe: isWireframe
  });

  const matEnergyCore = new THREE.MeshBasicMaterial({
    color: palette.accent,
    wireframe: true,
    transparent: true,
    opacity: 0.75
  });

  // Helper to add component and register for explosion
  const addPart = (
    obj: THREE.Object3D,
    pos: THREE.Vector3,
    explodeVector?: THREE.Vector3
  ) => {
    obj.position.copy(pos);
    group.add(obj);
    const expDir = explodeVector || pos.clone().normalize().multiplyScalar(1.5);
    if (expDir.lengthSq() < 0.001) expDir.set(0, 1.5, 0);
    subMeshes.push({
      mesh: obj,
      originalPos: pos.clone(),
      explodeDir: expDir
    });
  };

  // Build specialized procedural architecture according to category
  switch (category) {
    case 'Interstellar Spacecraft': {
      // Main central fuselage
      const fuselageGeo = new THREE.CylinderGeometry(
        rng.range(0.6, 1.1),
        rng.range(1.2, 2.0),
        rng.range(6.5, 9.0),
        rng.rangeInt(6, 12)
      );
      fuselageGeo.rotateX(Math.PI / 2);
      const fuselage = new THREE.Mesh(fuselageGeo, matHull);
      addPart(fuselage, new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, 0));

      // Command bridge tower
      const bridgeGeo = new THREE.BoxGeometry(1.4, 0.9, 2.2);
      const bridge = new THREE.Mesh(bridgeGeo, matSecondary);
      addPart(bridge, new THREE.Vector3(0, 1.2, 1.2), new THREE.Vector3(0, 2.0, 0.8));

      // Cockpit visor glow
      const visorGeo = new THREE.BoxGeometry(1.2, 0.3, 0.8);
      const visor = new THREE.Mesh(visorGeo, matAccentGlow);
      addPart(visor, new THREE.Vector3(0, 1.5, 2.0), new THREE.Vector3(0, 2.5, 1.5));

      // Symmetrical Warp Nacelles / Wings
      const wingCount = rng.choice([2, 4]);
      const nacelles: THREE.Object3D[] = [];
      for (let i = 0; i < wingCount; i++) {
        const side = i % 2 === 0 ? 1 : -1;
        const yOffset = wingCount === 4 && i >= 2 ? -1.0 : 0.4;
        const nacelleGroup = new THREE.Group();

        // Pylon strut
        const pylonGeo = new THREE.BoxGeometry(rng.range(2.0, 3.2), 0.2, 1.2);
        const pylon = new THREE.Mesh(pylonGeo, matHull);
        pylon.position.set(side * 1.5, yOffset, -1.0);
        pylon.rotation.z = side * 0.15;
        nacelleGroup.add(pylon);

        // Nacelle cylinder
        const nacGeo = new THREE.CylinderGeometry(0.4, 0.5, 4.5, 16);
        nacGeo.rotateX(Math.PI / 2);
        const nac = new THREE.Mesh(nacGeo, matSecondary);
        nac.position.set(side * 3.2, yOffset, -1.5);
        nacelleGroup.add(nac);

        // Ion glow tip
        const glowGeo = new THREE.SphereGeometry(0.42, 16, 16);
        const glow = new THREE.Mesh(glowGeo, matAccentGlow);
        glow.position.set(side * 3.2, yOffset, -3.8);
        nacelleGroup.add(glow);

        addPart(nacelleGroup, new THREE.Vector3(0, 0, 0), new THREE.Vector3(side * 2.5, yOffset * 1.5, -1.0));
        nacelles.push(nacelleGroup);
      }

      // Parabolic Comm Dish / Sensor Array
      const dishGeo = new THREE.ConeGeometry(1.1, 0.5, 16, 1, true);
      dishGeo.rotateX(-Math.PI / 2);
      const dish = new THREE.Mesh(dishGeo, matSecondary);
      addPart(dish, new THREE.Vector3(0, 0.8, -2.5), new THREE.Vector3(0, 1.8, -1.5));

      // Primary Ion Engine Plume Particles
      const pCount = 90;
      const pGeo = new THREE.BufferGeometry();
      const pPos = new Float32Array(pCount * 3);
      for (let i = 0; i < pCount * 3; i += 3) {
        pPos[i] = (rng.next() - 0.5) * 1.0;
        pPos[i + 1] = (rng.next() - 0.5) * 1.0;
        pPos[i + 2] = -4.5 - rng.next() * 3.5;
      }
      pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
      const pMat = new THREE.PointsMaterial({
        color: palette.accent,
        size: 0.18,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
      });
      const plume = new THREE.Points(pGeo, pMat);
      group.add(plume);

      annotations.push(
        { title: 'Command Flight Deck', desc: 'Neural holographic bridge avionics and helm array', position: new THREE.Vector3(0, 1.5, 1.5) },
        { title: 'Sub-Light Warp Nacelle', desc: 'Magnetic antimatter containment field injectors', position: new THREE.Vector3(3.2, 0.5, -1.5) },
        { title: 'Ion Thruster Array', desc: 'Relativistic pulsed plasma exhaust manifold', position: new THREE.Vector3(0, 0, -4.5) }
      );

      updateFn = (_delta, elapsedTime) => {
        group.rotation.y = elapsedTime * 0.2;
        group.rotation.z = Math.sin(elapsedTime * 0.5) * 0.05;
        plume.rotation.z = elapsedTime * 2;
      };
      break;
    }

    case 'Dyson Megastructure': {
      // Central Star
      const starGeo = new THREE.SphereGeometry(1.7, 32, 32);
      const star = new THREE.Mesh(starGeo, matAccentGlow);
      addPart(star, new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, 0));

      // Luminous corona
      const coronaGeo = new THREE.SphereGeometry(2.1, 24, 24);
      const corona = new THREE.Mesh(coronaGeo, matEnergyCore);
      group.add(corona);

      // Multiple nested rotating collector rings
      const ringCount = rng.rangeInt(3, 5);
      const rings: { group: THREE.Group; speed: number; axis: THREE.Vector3 }[] = [];

      for (let r = 0; r < ringCount; r++) {
        const ringRadius = 3.2 + r * 1.2;
        const ringGroup = new THREE.Group();

        // Structural ring
        const tGeo = new THREE.TorusGeometry(ringRadius, 0.08, 12, 64);
        const tMesh = new THREE.Mesh(tGeo, matSecondary);
        ringGroup.add(tMesh);

        // Segmented Solar Collector Panels
        const panelCount = rng.rangeInt(8, 16);
        const panelGeo = new THREE.BoxGeometry(0.8, 0.05, 0.45);
        for (let p = 0; p < panelCount; p++) {
          const ang = (p / panelCount) * Math.PI * 2;
          const panel = new THREE.Mesh(panelGeo, matHull);
          panel.position.set(Math.cos(ang) * ringRadius, Math.sin(ang) * ringRadius, 0);
          panel.rotation.z = ang;
          panel.rotation.x = rng.range(-0.3, 0.3);
          ringGroup.add(panel);
        }

        ringGroup.rotation.x = (r * Math.PI) / ringCount;
        ringGroup.rotation.y = rng.range(0, Math.PI);
        addPart(ringGroup, new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, (r - ringCount / 2) * 1.8, 0));
        rings.push({
          group: ringGroup,
          speed: (r % 2 === 0 ? 1 : -1) * (0.2 + r * 0.15),
          axis: new THREE.Vector3(rng.next(), rng.next(), rng.next()).normalize()
        });
      }

      // Energy beam lines
      const beamGeo = new THREE.CylinderGeometry(0.04, 0.04, 8.0, 8);
      const beam = new THREE.Mesh(beamGeo, matAccentGlow);
      addPart(beam, new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 2.5, 0));

      annotations.push(
        { title: 'Encapsulated Stellar Core', desc: 'Main-sequence stellar furnace yielding 3.8×10²⁶ Watts', position: new THREE.Vector3(0, 1.8, 0) },
        { title: 'Photovoltaic Collector Ring', desc: 'Nanocrystalline graphene solar panel orbital swarm', position: new THREE.Vector3(4.2, 0, 0) },
        { title: 'Harmonic Flux Stabilizer', desc: 'Graviton containment field preventing orbital orbital decay', position: new THREE.Vector3(0, 3.8, 0) }
      );

      updateFn = (delta, elapsedTime) => {
        corona.rotation.y = elapsedTime * 0.4;
        rings.forEach((ring) => {
          ring.group.rotateOnAxis(ring.axis, delta * ring.speed);
        });
      };
      break;
    }

    case 'Cybernetic Android Exoskeleton': {
      // Torso / Chassis
      const chestGeo = new THREE.BoxGeometry(2.4, 2.8, 1.4);
      const chest = new THREE.Mesh(chestGeo, matHull);
      addPart(chest, new THREE.Vector3(0, 0.8, 0), new THREE.Vector3(0, 0.5, 0));

      // Glowing Arc Reactor Core
      const coreGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.3, 24);
      coreGeo.rotateX(Math.PI / 2);
      const core = new THREE.Mesh(coreGeo, matAccentGlow);
      addPart(core, new THREE.Vector3(0, 1.1, 0.75), new THREE.Vector3(0, 1.1, 1.5));

      // Head / Helmet Visor
      const headGroup = new THREE.Group();
      const helmetGeo = new THREE.BoxGeometry(1.2, 1.2, 1.3);
      const helmet = new THREE.Mesh(helmetGeo, matSecondary);
      headGroup.add(helmet);

      const visorGeo = new THREE.BoxGeometry(1.0, 0.3, 0.2);
      const visor = new THREE.Mesh(visorGeo, matAccentGlow);
      visor.position.set(0, 0.1, 0.65);
      headGroup.add(visor);
      addPart(headGroup, new THREE.Vector3(0, 2.8, 0), new THREE.Vector3(0, 2.5, 0));

      // Shoulders & Arm Cannons
      [-1.8, 1.8].forEach((xSide) => {
        const shoulderGeo = new THREE.SphereGeometry(0.7, 16, 16);
        const shoulder = new THREE.Mesh(shoulderGeo, matSecondary);
        addPart(shoulder, new THREE.Vector3(xSide, 1.9, 0), new THREE.Vector3(xSide * 1.5, 1.0, 0));

        const armGeo = new THREE.CylinderGeometry(0.35, 0.28, 2.4, 12);
        const arm = new THREE.Mesh(armGeo, matHull);
        arm.rotation.z = xSide * -0.2;
        addPart(arm, new THREE.Vector3(xSide * 1.2, 0.3, 0), new THREE.Vector3(xSide * 1.8, 0.3, 0));

        const cannonGeo = new THREE.CylinderGeometry(0.18, 0.22, 1.8, 12);
        cannonGeo.rotateX(Math.PI / 2);
        const cannon = new THREE.Mesh(cannonGeo, matSecondary);
        addPart(cannon, new THREE.Vector3(xSide * 1.4, -0.4, 0.6), new THREE.Vector3(xSide * 2.0, -0.4, 1.0));
      });

      // Pelvis & Quad-Leg Stabilizers
      const pelvisGeo = new THREE.BoxGeometry(1.8, 0.8, 1.2);
      const pelvis = new THREE.Mesh(pelvisGeo, matHull);
      addPart(pelvis, new THREE.Vector3(0, -0.9, 0), new THREE.Vector3(0, -1.0, 0));

      [-0.9, 0.9].forEach((xSide) => {
        const legGeo = new THREE.CylinderGeometry(0.4, 0.3, 2.8, 12);
        const leg = new THREE.Mesh(legGeo, matSecondary);
        addPart(leg, new THREE.Vector3(xSide, -2.6, 0), new THREE.Vector3(xSide * 1.5, -2.0, 0));

        const footGeo = new THREE.BoxGeometry(0.7, 0.35, 1.4);
        const foot = new THREE.Mesh(footGeo, matHull);
        addPart(foot, new THREE.Vector3(xSide, -4.1, 0.3), new THREE.Vector3(xSide * 1.5, -3.0, 0.6));
      });

      annotations.push(
        { title: 'Neural Optical Visor', desc: 'Sub-millimeter LiDAR targeting and spectrum sweep HUD', position: new THREE.Vector3(0, 2.9, 0.7) },
        { title: 'Arc Resonator Power Core', desc: 'Zero-point vacuum energy cell delivering 450 Megawatts', position: new THREE.Vector3(0, 1.1, 0.8) },
        { title: 'Hydraulic Titan Actuator', desc: 'Synthetic muscle bundles with high-torque servo damping', position: new THREE.Vector3(1.8, 1.9, 0) }
      );

      updateFn = (_delta, elapsedTime) => {
        group.rotation.y = elapsedTime * 0.25;
        core.scale.setScalar(1 + Math.sin(elapsedTime * 3) * 0.08);
      };
      break;
    }

    case 'Tokamak Quantum Fusion Reactor': {
      // Toroidal chamber
      const torusGeo = new THREE.TorusGeometry(3.0, 1.1, 24, 48);
      const torus = new THREE.Mesh(torusGeo, matHull);
      torus.rotation.x = Math.PI / 2;
      addPart(torus, new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, 0));

      // Internal glowing plasma ring
      const plasmaGeo = new THREE.TorusGeometry(3.0, 0.45, 16, 64);
      const plasma = new THREE.Mesh(plasmaGeo, matAccentGlow);
      plasma.rotation.x = Math.PI / 2;
      group.add(plasma);

      // Poloidal Magnetic Coils (D-shaped loops)
      const coilCount = rng.rangeInt(10, 16);
      for (let i = 0; i < coilCount; i++) {
        const ang = (i / coilCount) * Math.PI * 2;
        const coilGroup = new THREE.Group();

        const coilGeo = new THREE.TorusGeometry(1.6, 0.14, 12, 32);
        const coil = new THREE.Mesh(coilGeo, matSecondary);
        coilGroup.add(coil);

        coilGroup.position.set(Math.cos(ang) * 3.0, 0, Math.sin(ang) * 3.0);
        coilGroup.rotation.y = -ang + Math.PI / 2;

        const explodeVec = new THREE.Vector3(Math.cos(ang) * 2.0, 0, Math.sin(ang) * 2.0);
        addPart(coilGroup, coilGroup.position.clone(), explodeVec);
      }

      // Central Solenoid Core
      const solGeo = new THREE.CylinderGeometry(1.2, 1.2, 5.0, 24);
      const solenoid = new THREE.Mesh(solGeo, matSecondary);
      addPart(solenoid, new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 2.5, 0));

      annotations.push(
        { title: 'Superconducting Solenoid Core', desc: 'Induces multi-megaampere plasma toroidal current', position: new THREE.Vector3(0, 2.5, 0) },
        { title: 'Relativistic Plasma Ribbon', desc: 'Deuterium-Tritium plasma burning at 150 Million °C', position: new THREE.Vector3(3.0, 0, 0) },
        { title: 'Niobium-Tin Magnetic Coil', desc: 'Produces 13 Tesla magnetic confinement field', position: new THREE.Vector3(-3.0, 1.5, 0) }
      );

      updateFn = (_delta, elapsedTime) => {
        group.rotation.y = elapsedTime * 0.15;
        plasma.rotation.z = elapsedTime * 1.5;
      };
      break;
    }

    default: {
      // Universal Polyhedral Quantum Manifold
      const coreShape = rng.choice(['icosahedron', 'dodecahedron', 'torus_knot', 'octahedron']);
      let coreGeo: THREE.BufferGeometry;

      if (coreShape === 'torus_knot') {
        coreGeo = new THREE.TorusKnotGeometry(1.8, 0.45, 96, 16, rng.rangeInt(2, 4), rng.rangeInt(3, 7));
      } else if (coreShape === 'dodecahedron') {
        coreGeo = new THREE.DodecahedronGeometry(2.2, 1);
      } else if (coreShape === 'octahedron') {
        coreGeo = new THREE.OctahedronGeometry(2.4, 2);
      } else {
        coreGeo = new THREE.IcosahedronGeometry(2.2, 1);
      }

      const coreMesh = new THREE.Mesh(coreGeo, matSecondary);
      addPart(coreMesh, new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, 0));

      // Luminous inner heart
      const heartGeo = new THREE.SphereGeometry(1.2, 16, 16);
      const heartMesh = new THREE.Mesh(heartGeo, matAccentGlow);
      group.add(heartMesh);

      // Surrounding orbital rings
      const rings: THREE.Mesh[] = [];
      for (let r = 0; r < 3; r++) {
        const ringGeo = new THREE.TorusGeometry(3.2 + r * 0.9, 0.07, 12, 48);
        const ringMesh = new THREE.Mesh(ringGeo, matHull);
        ringMesh.rotation.set(r * 0.8, r * 1.1, 0);
        addPart(ringMesh, new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, (r - 1) * 1.5, 0));
        rings.push(ringMesh);
      }

      // Constellation nodes
      const nodeCount = 40;
      const nodeGeo = new THREE.SphereGeometry(0.14, 12, 12);
      for (let i = 0; i < nodeCount; i++) {
        const v = new THREE.Vector3(
          rng.range(-3.5, 3.5),
          rng.range(-3.5, 3.5),
          rng.range(-3.5, 3.5)
        );
        const node = new THREE.Mesh(nodeGeo, matAccentGlow);
        addPart(node, v, v.clone().multiplyScalar(1.2));
      }

      annotations.push(
        { title: `${name} Quantum Nexus`, desc: 'Parametric non-Euclidean manifold topological singularity', position: new THREE.Vector3(0, 2.2, 0) },
        { title: 'Harmonic Waveguide', desc: 'Multi-frequency energy resonance orbital continuum', position: new THREE.Vector3(3.2, 0, 0) }
      );

      updateFn = (_delta, elapsedTime) => {
        coreMesh.rotation.x = elapsedTime * 0.3;
        coreMesh.rotation.y = elapsedTime * 0.45;
        heartMesh.scale.setScalar(1 + Math.sin(elapsedTime * 2.5) * 0.12);
        rings.forEach((r, idx) => {
          r.rotation.z += 0.005 * (idx + 1);
        });
      };
      break;
    }
  }

  // Count total polygons and sub-assemblies
  let totalVerts = 0;
  let totalTris = 0;
  group.traverse((c) => {
    if ((c as THREE.Mesh).isMesh && (c as THREE.Mesh).geometry) {
      const geo = (c as THREE.Mesh).geometry;
      if (geo.attributes.position) totalVerts += geo.attributes.position.count;
      if (geo.index) totalTris += geo.index.count / 3;
      else if (geo.attributes.position) totalTris += geo.attributes.position.count / 3;
    }
  });

  const spec: InfiniteModelSpec = {
    seed: String(seedInput),
    name,
    category,
    classification: `Class-${rng.rangeInt(1, 9)} ${rng.choice(['Exo', 'Vanguard', 'Apex', 'Hyper'])}`,
    era: `${rng.rangeInt(2850, 4200)} CE`,
    polyCount: Math.round(totalTris),
    subPartsCount: subMeshes.length,
    description: `Synthesized parametric 3D structure with ${subMeshes.length} articulate sub-assemblies, dynamic PBR shading, and interactive component dissection.`,
    annotations,
    palette
  };

  // Dissect / Explode function
  const explode = (factor: number) => {
    subMeshes.forEach((item) => {
      const targetPos = item.originalPos.clone().add(item.explodeDir.clone().multiplyScalar(factor));
      item.mesh.position.copy(targetPos);
    });
  };

  return {
    group,
    update: updateFn,
    annotations,
    spec,
    explode,
    subMeshes
  };
}
