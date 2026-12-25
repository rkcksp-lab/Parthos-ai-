import * as THREE from 'three';
import { ModelArchetype, Topic3DModel } from '../../types';

export interface ModelBuildResult {
  group: THREE.Group;
  update: (delta: number, elapsedTime: number) => void;
  annotations: { title: string; desc: string; position: THREE.Vector3 }[];
}

export function detectArchetypeFromTopic(topic: string): ModelArchetype {
  const t = topic.toLowerCase();
  if (t.includes('dna') || t.includes('gene') || t.includes('genet') || t.includes('helix') || t.includes('chromosome') || t.includes('rna')) {
    return 'dna';
  }
  if (t.includes('heart') || t.includes('cardio') || t.includes('blood') || t.includes('artery') || t.includes('vascular')) {
    return 'heart';
  }
  if (t.includes('atom') || t.includes('quantum') || t.includes('electron') || t.includes('proton') || t.includes('particle') || t.includes('physics')) {
    return 'atom';
  }
  if (t.includes('solar') || t.includes('planet') || t.includes('earth') || t.includes('mars') || t.includes('space') || t.includes('orbit') || t.includes('sun') || t.includes('jupiter') || t.includes('saturn')) {
    return 'solar_system';
  }
  if (t.includes('brain') || t.includes('neuro') || t.includes('synapse') || t.includes('cortex') || t.includes('mind') || t.includes('ai') || t.includes('neural')) {
    return 'brain';
  }
  if (t.includes('black hole') || t.includes('singularity') || t.includes('event horizon') || t.includes('wormhole') || t.includes('galaxy') || t.includes('cosmos')) {
    return 'black_hole';
  }
  if (t.includes('engine') || t.includes('jet') || t.includes('turbine') || t.includes('motor') || t.includes('rocket') || t.includes('propulsion')) {
    return 'engine';
  }
  if (t.includes('drone') || t.includes('robot') || t.includes('mech') || t.includes('aircraft') || t.includes('cyber') || t.includes('quadcopter')) {
    return 'drone';
  }
  if (t.includes('molecule') || t.includes('chemical') || t.includes('nanotube') || t.includes('carbon') || t.includes('crystal') || t.includes('lattice')) {
    return 'molecule';
  }
  if (t.includes('pyramid') || t.includes('architecture') || t.includes('temple') || t.includes('building') || t.includes('monument') || t.includes('castle')) {
    return 'architecture';
  }
  if (t.includes('quantum computer') || t.includes('qbit') || t.includes('qubit') || t.includes('cryostat') || t.includes('processor')) {
    return 'quantum_computer';
  }
  return 'procedural';
}

export function build3DSceneForTopic(topicData: Topic3DModel, isWireframe: boolean = false): ModelBuildResult {
  const group = new THREE.Group();
  let updateFn = (_delta: number, _elapsedTime: number) => {};
  let annotations: { title: string; desc: string; position: THREE.Vector3 }[] = [];

  const archetype = topicData.archetype || detectArchetypeFromTopic(topicData.topic);

  switch (archetype) {
    case 'dna': {
      // DNA Double Helix
      const helixGroup = new THREE.Group();
      const points1: THREE.Vector3[] = [];
      const points2: THREE.Vector3[] = [];
      const rungCount = 36;
      const height = 14;
      const radius = 2.4;
      const turns = 3;

      const sphereGeo = new THREE.SphereGeometry(0.18, 16, 16);
      const rungGeo = new THREE.CylinderGeometry(0.08, 0.08, radius * 2, 8);
      rungGeo.rotateZ(Math.PI / 2);

      const colorStrand1 = new THREE.Color(0x38bdf8); // Cyan
      const colorStrand2 = new THREE.Color(0x818cf8); // Indigo
      const baseColors = [0x38bdf8, 0xf43f5e, 0x10b981, 0xf59e0b]; // A, T, G, C

      const strandMat1 = new THREE.MeshStandardMaterial({
        color: colorStrand1,
        emissive: 0x0369a1,
        emissiveIntensity: 0.6,
        roughness: 0.2,
        wireframe: isWireframe
      });
      const strandMat2 = new THREE.MeshStandardMaterial({
        color: colorStrand2,
        emissive: 0x4338ca,
        emissiveIntensity: 0.6,
        roughness: 0.2,
        wireframe: isWireframe
      });

      for (let i = 0; i <= rungCount; i++) {
        const t = (i / rungCount) * Math.PI * 2 * turns;
        const y = (i / rungCount) * height - height / 2;
        const x1 = Math.cos(t) * radius;
        const z1 = Math.sin(t) * radius;
        const x2 = Math.cos(t + Math.PI) * radius;
        const z2 = Math.sin(t + Math.PI) * radius;

        points1.push(new THREE.Vector3(x1, y, z1));
        points2.push(new THREE.Vector3(x2, y, z2));

        // Node spheres
        const s1 = new THREE.Mesh(sphereGeo, strandMat1);
        s1.position.set(x1, y, z1);
        helixGroup.add(s1);

        const s2 = new THREE.Mesh(sphereGeo, strandMat2);
        s2.position.set(x2, y, z2);
        helixGroup.add(s2);

        // Base-pair hydrogen rung
        const rungMat = new THREE.MeshStandardMaterial({
          color: baseColors[i % baseColors.length],
          emissive: baseColors[i % baseColors.length],
          emissiveIntensity: 0.4,
          roughness: 0.3,
          wireframe: isWireframe
        });
        const rung = new THREE.Mesh(rungGeo, rungMat);
        rung.position.set(0, y, 0);
        rung.rotation.y = -t;
        helixGroup.add(rung);
      }

      // Add particle aura
      const particleCount = 120;
      const pGeo = new THREE.BufferGeometry();
      const pPos = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount * 3; i += 3) {
        const ang = Math.random() * Math.PI * 2;
        const r = radius * (0.8 + Math.random() * 1.2);
        pPos[i] = Math.cos(ang) * r;
        pPos[i + 1] = (Math.random() - 0.5) * (height + 2);
        pPos[i + 2] = Math.sin(ang) * r;
      }
      pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
      const pMat = new THREE.PointsMaterial({
        color: 0x67e8f9,
        size: 0.12,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
      });
      const particles = new THREE.Points(pGeo, pMat);
      helixGroup.add(particles);

      group.add(helixGroup);

      annotations = [
        { title: 'Phosphate-Sugar Backbone', desc: 'Antiparallel twin helical chains', position: new THREE.Vector3(radius, 3, 0) },
        { title: 'Nucleotide Base Pair', desc: 'Adenine-Thymine & Cytosine-Guanine hydrogen bonds', position: new THREE.Vector3(0, 0, 0) },
        { title: 'Major Groove', desc: 'Primary site for protein transcriptional binding', position: new THREE.Vector3(-radius, -3, 0) },
      ];

      updateFn = (_delta, elapsedTime) => {
        helixGroup.rotation.y = elapsedTime * 0.4;
        particles.rotation.y = -elapsedTime * 0.15;
      };
      break;
    }

    case 'heart': {
      // Anatomical Pulsing Heart
      const heartGroup = new THREE.Group();
      
      // Ventricle main mass
      const heartShape = new THREE.Shape();
      heartShape.moveTo(0, 1.2);
      heartShape.bezierCurveTo(1.5, 2.8, 3.2, 1.2, 0, -2.5);
      heartShape.bezierCurveTo(-3.2, 1.2, -1.5, 2.8, 0, 1.2);

      const extrudeSettings = {
        depth: 2.2,
        bevelEnabled: true,
        bevelSegments: 16,
        steps: 4,
        bevelSize: 0.8,
        bevelThickness: 0.8
      };
      const ventricleGeo = new THREE.ExtrudeGeometry(heartShape, extrudeSettings);
      ventricleGeo.center();

      const muscleMat = new THREE.MeshStandardMaterial({
        color: 0xef4444,
        emissive: 0x7f1d1d,
        emissiveIntensity: 0.4,
        roughness: 0.35,
        metalness: 0.15,
        wireframe: isWireframe
      });
      const ventricle = new THREE.Mesh(ventricleGeo, muscleMat);
      heartGroup.add(ventricle);

      // Aorta arch
      const aortaCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 1.2, 0),
        new THREE.Vector3(0.5, 3.0, 0.2),
        new THREE.Vector3(1.8, 3.4, -0.2),
        new THREE.Vector3(2.4, 1.8, -0.5)
      ]);
      const aortaGeo = new THREE.TubeGeometry(aortaCurve, 24, 0.45, 12, false);
      const aortaMat = new THREE.MeshStandardMaterial({
        color: 0xf87171,
        emissive: 0x991b1b,
        emissiveIntensity: 0.5,
        roughness: 0.3,
        wireframe: isWireframe
      });
      const aorta = new THREE.Mesh(aortaGeo, aortaMat);
      heartGroup.add(aorta);

      // Pulmonary artery & Vena cava
      const pulmonaryCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.3, 1.5, 0.4),
        new THREE.Vector3(-1.4, 2.8, 0.3),
        new THREE.Vector3(-2.2, 2.2, 0)
      ]);
      const pulmonaryGeo = new THREE.TubeGeometry(pulmonaryCurve, 20, 0.38, 12, false);
      const pulmonaryMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.5,
        roughness: 0.3,
        wireframe: isWireframe
      });
      const pulmonary = new THREE.Mesh(pulmonaryGeo, pulmonaryMat);
      heartGroup.add(pulmonary);

      // Branching coronary arteries (glowing surface veins)
      const veinMat = new THREE.MeshStandardMaterial({
        color: 0x60a5fa,
        emissive: 0x2563eb,
        emissiveIntensity: 0.8,
        wireframe: true
      });
      const veinGeo = new THREE.SphereGeometry(2.4, 12, 12);
      const veinMesh = new THREE.Mesh(veinGeo, veinMat);
      veinMesh.scale.set(1.02, 1.02, 0.8);
      heartGroup.add(veinMesh);

      group.add(heartGroup);

      annotations = [
        { title: 'Aortic Arch', desc: 'Distributes oxygen-rich blood through systemic circulation', position: new THREE.Vector3(1.5, 3.4, 0) },
        { title: 'Left Ventricle', desc: 'Thick muscular chamber pumping blood into the aorta', position: new THREE.Vector3(-1.2, -0.8, 1.2) },
        { title: 'Pulmonary Artery', desc: 'Carries deoxygenated blood toward the lungs', position: new THREE.Vector3(-1.8, 2.5, 0.4) }
      ];

      updateFn = (_delta, elapsedTime) => {
        // Dual heartbeat systole/diastole pulse
        const beatCycle = (elapsedTime * 1.8) % 1;
        let pulse = 0;
        if (beatCycle < 0.15) {
          pulse = Math.sin((beatCycle / 0.15) * Math.PI) * 0.12;
        } else if (beatCycle > 0.2 && beatCycle < 0.4) {
          pulse = Math.sin(((beatCycle - 0.2) / 0.2) * Math.PI) * 0.08;
        }
        heartGroup.scale.set(1 + pulse, 1 + pulse * 1.1, 1 + pulse * 0.9);
        heartGroup.rotation.y = Math.sin(elapsedTime * 0.4) * 0.25;
      };
      break;
    }

    case 'atom': {
      // Quantum Bohr Atom with Probability Wave & Orbitals
      const atomGroup = new THREE.Group();

      // Clustered Nucleus (Protons & Neutrons)
      const nucleusGroup = new THREE.Group();
      const nucSphereGeo = new THREE.SphereGeometry(0.32, 16, 16);
      const protonMat = new THREE.MeshStandardMaterial({
        color: 0xef4444,
        emissive: 0xdc2626,
        emissiveIntensity: 0.8,
        roughness: 0.2,
        wireframe: isWireframe
      });
      const neutronMat = new THREE.MeshStandardMaterial({
        color: 0x3b82f6,
        emissive: 0x1d4ed8,
        emissiveIntensity: 0.8,
        roughness: 0.2,
        wireframe: isWireframe
      });

      const nucPositions = [
        [0, 0, 0], [0.35, 0.2, 0.1], [-0.35, -0.2, -0.1],
        [-0.2, 0.35, 0.1], [0.2, -0.35, -0.1], [0.1, -0.1, 0.35],
        [-0.1, 0.1, -0.35], [0.3, -0.15, 0.25]
      ];
      nucPositions.forEach((pos, idx) => {
        const mesh = new THREE.Mesh(nucSphereGeo, idx % 2 === 0 ? protonMat : neutronMat);
        mesh.position.set(pos[0], pos[1], pos[2]);
        nucleusGroup.add(mesh);
      });
      atomGroup.add(nucleusGroup);

      // Luminous central energy glow
      const coreLightGeo = new THREE.SphereGeometry(0.9, 24, 24);
      const coreLightMat = new THREE.MeshBasicMaterial({
        color: 0xa855f7,
        transparent: true,
        opacity: 0.35,
        wireframe: true
      });
      atomGroup.add(new THREE.Mesh(coreLightGeo, coreLightMat));

      // Electron Orbits
      const orbitRadii = [3.0, 3.8, 4.6, 5.2];
      const orbitRotations = [
        [0.4, 0.2, 0],
        [-0.6, 0.8, 0.4],
        [1.2, -0.4, 0.8],
        [-0.3, -1.0, -0.5]
      ];
      const electrons: { mesh: THREE.Mesh; radius: number; speed: number; rotX: number; rotY: number; rotZ: number }[] = [];

      const electronGeo = new THREE.SphereGeometry(0.18, 16, 16);
      const electronMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x06b6d4,
        emissiveIntensity: 1.2,
        roughness: 0.1
      });

      orbitRadii.forEach((r, idx) => {
        const ringGeo = new THREE.RingGeometry(r - 0.03, r + 0.03, 64);
        const ringMat = new THREE.MeshBasicMaterial({
          color: 0x6366f1,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.45
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.set(orbitRotations[idx][0], orbitRotations[idx][1], orbitRotations[idx][2]);
        atomGroup.add(ring);

        // Electron
        const eMesh = new THREE.Mesh(electronGeo, electronMat);
        atomGroup.add(eMesh);
        electrons.push({
          mesh: eMesh,
          radius: r,
          speed: 2.2 + idx * 0.7,
          rotX: orbitRotations[idx][0],
          rotY: orbitRotations[idx][1],
          rotZ: orbitRotations[idx][2]
        });
      });

      // Quantum Wave Function Particle Cloud
      const qCount = 200;
      const qGeo = new THREE.BufferGeometry();
      const qPos = new Float32Array(qCount * 3);
      for (let i = 0; i < qCount * 3; i += 3) {
        const phi = Math.random() * Math.PI * 2;
        const theta = Math.acos((Math.random() * 2) - 1);
        const rad = 2.0 + Math.random() * 3.5;
        qPos[i] = rad * Math.sin(theta) * Math.cos(phi);
        qPos[i + 1] = rad * Math.sin(theta) * Math.sin(phi);
        qPos[i + 2] = rad * Math.cos(theta);
      }
      qGeo.setAttribute('position', new THREE.BufferAttribute(qPos, 3));
      const qMat = new THREE.PointsMaterial({
        color: 0xc084fc,
        size: 0.08,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending
      });
      const qCloud = new THREE.Points(qGeo, qMat);
      atomGroup.add(qCloud);

      group.add(atomGroup);

      annotations = [
        { title: 'Subatomic Nucleus', desc: 'Protons & neutrons bound by the Strong Nuclear Force', position: new THREE.Vector3(0, 0, 0) },
        { title: 'Quantized Electron Orbit', desc: 'Discreet orbital shells determined by quantum energy levels', position: new THREE.Vector3(3.5, 1.2, 0) },
        { title: 'Probability Cloud', desc: 'Wave-particle duality wavefunction density (Schrödinger equation)', position: new THREE.Vector3(-2.8, -2.5, 1.5) }
      ];

      updateFn = (_delta, elapsedTime) => {
        nucleusGroup.rotation.x = elapsedTime * 0.6;
        nucleusGroup.rotation.y = elapsedTime * 0.8;
        qCloud.rotation.y = -elapsedTime * 0.2;

        electrons.forEach((e, idx) => {
          const angle = elapsedTime * e.speed + (idx * Math.PI / 2);
          const v = new THREE.Vector3(Math.cos(angle) * e.radius, Math.sin(angle) * e.radius, 0);
          v.applyEuler(new THREE.Euler(e.rotX, e.rotY, e.rotZ));
          e.mesh.position.copy(v);
        });
      };
      break;
    }

    case 'solar_system': {
      // Solar System & Celestial Orbit
      const spaceGroup = new THREE.Group();

      // Central Star / Sun
      const sunGeo = new THREE.SphereGeometry(1.6, 32, 32);
      const sunMat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.0,
        roughness: 0.2,
        wireframe: isWireframe
      });
      const sun = new THREE.Mesh(sunGeo, sunMat);
      spaceGroup.add(sun);

      // Corona Aura
      const coronaGeo = new THREE.SphereGeometry(1.9, 24, 24);
      const coronaMat = new THREE.MeshBasicMaterial({
        color: 0xf97316,
        transparent: true,
        opacity: 0.35,
        wireframe: true
      });
      spaceGroup.add(new THREE.Mesh(coronaGeo, coronaMat));

      // Planets & Moons
      const planetsData = [
        { name: 'Mercury', r: 2.8, size: 0.22, color: 0x94a3b8, speed: 2.0 },
        { name: 'Earth & Atmosphere', r: 4.2, size: 0.45, color: 0x38bdf8, speed: 1.2, hasMoon: true },
        { name: 'Mars', r: 5.6, size: 0.32, color: 0xef4444, speed: 0.85 },
        { name: 'Saturn & Planetary Rings', r: 7.4, size: 0.75, color: 0xfde047, speed: 0.5, hasRings: true }
      ];

      const planets: { mesh: THREE.Group; dist: number; speed: number; moon?: THREE.Mesh }[] = [];

      planetsData.forEach((p) => {
        // Orbit ring line
        const ringGeo = new THREE.RingGeometry(p.r - 0.02, p.r + 0.02, 64);
        const ringMat = new THREE.MeshBasicMaterial({
          color: 0x475569,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.4
        });
        const orbitLine = new THREE.Mesh(ringGeo, ringMat);
        orbitLine.rotation.x = Math.PI / 2;
        spaceGroup.add(orbitLine);

        // Planet Group
        const pGroup = new THREE.Group();
        const pGeo = new THREE.SphereGeometry(p.size, 24, 24);
        const pMat = new THREE.MeshStandardMaterial({
          color: p.color,
          roughness: 0.5,
          wireframe: isWireframe
        });
        const pMesh = new THREE.Mesh(pGeo, pMat);
        pGroup.add(pMesh);

        let moonMesh: THREE.Mesh | undefined;
        if (p.hasMoon) {
          const mGeo = new THREE.SphereGeometry(p.size * 0.28, 12, 12);
          const mMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db });
          moonMesh = new THREE.Mesh(mGeo, mMat);
          moonMesh.position.set(0.8, 0, 0);
          pGroup.add(moonMesh);
        }

        if (p.hasRings) {
          const sRingGeo = new THREE.RingGeometry(p.size * 1.4, p.size * 2.3, 32);
          const sRingMat = new THREE.MeshStandardMaterial({
            color: 0xd97706,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.7,
            roughness: 0.6
          });
          const sRing = new THREE.Mesh(sRingGeo, sRingMat);
          sRing.rotation.x = Math.PI / 2.8;
          pGroup.add(sRing);
        }

        spaceGroup.add(pGroup);
        planets.push({ mesh: pGroup, dist: p.r, speed: p.speed, moon: moonMesh });
      });

      group.add(spaceGroup);

      annotations = [
        { title: 'Central Main-Sequence Star', desc: 'Nuclear fusion core generating radiant solar energy', position: new THREE.Vector3(0, 1.8, 0) },
        { title: 'Habitable Zone Planet (Earth)', desc: 'Liquid water and planetary magnetosphere shielding', position: new THREE.Vector3(4.2, 0, 0) },
        { title: 'Gas Giant with Rings (Saturn)', desc: 'Composed of hydrogen/helium with icy ring debris', position: new THREE.Vector3(7.4, 0, 0) }
      ];

      updateFn = (_delta, elapsedTime) => {
        sun.rotation.y = elapsedTime * 0.15;
        planets.forEach((p, idx) => {
          const angle = elapsedTime * p.speed * 0.4 + idx * 1.5;
          p.mesh.position.set(Math.cos(angle) * p.dist, 0, Math.sin(angle) * p.dist);
          p.mesh.rotation.y = elapsedTime * 2;
          if (p.moon) {
            const mAng = elapsedTime * 4;
            p.moon.position.set(Math.cos(mAng) * 0.9, Math.sin(mAng) * 0.3, Math.sin(mAng) * 0.9);
          }
        });
      };
      break;
    }

    case 'brain': {
      // Neural Cortex & Synaptic Network
      const brainGroup = new THREE.Group();

      // Hemisphere shape nodes
      const nodeCount = 140;
      const nodes: THREE.Vector3[] = [];
      const nodeGeo = new THREE.SphereGeometry(0.12, 12, 12);
      const nodeMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.8,
        roughness: 0.2
      });

      for (let i = 0; i < nodeCount; i++) {
        // Dual ellipsoid distribution (left & right hemispheres)
        const side = i % 2 === 0 ? 1 : -1;
        const u = Math.random();
        const v = Math.random();
        const theta = u * 2.0 * Math.PI;
        const phi = Math.acos(2.0 * v - 1.0);
        const r = 2.4 * Math.cbrt(Math.random());

        const sinPhi = Math.sin(phi);
        const x = r * sinPhi * Math.cos(theta) * 0.9 + side * 1.1;
        const y = r * Math.cos(phi) * 1.1;
        const z = r * sinPhi * Math.sin(theta) * 1.3;

        const vec = new THREE.Vector3(x, y, z);
        nodes.push(vec);

        const nodeMesh = new THREE.Mesh(nodeGeo, nodeMat);
        nodeMesh.position.copy(vec);
        brainGroup.add(nodeMesh);
      }

      // Synaptic connections (axon segments)
      const edgePositions: number[] = [];
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dist = nodes[i].distanceTo(nodes[j]);
          if (dist < 1.6) {
            edgePositions.push(nodes[i].x, nodes[i].y, nodes[i].z);
            edgePositions.push(nodes[j].x, nodes[j].y, nodes[j].z);
          }
        }
      }

      const edgesGeo = new THREE.BufferGeometry();
      edgesGeo.setAttribute('position', new THREE.Float32BufferAttribute(edgePositions, 3));
      const edgesMat = new THREE.LineBasicMaterial({
        color: 0x818cf8,
        transparent: true,
        opacity: 0.45
      });
      const axonLines = new THREE.LineSegments(edgesGeo, edgesMat);
      brainGroup.add(axonLines);

      // Glowing Action Potential Impulse Sparks
      const impulseCount = 35;
      const impGeo = new THREE.SphereGeometry(0.18, 8, 8);
      const impMat = new THREE.MeshBasicMaterial({
        color: 0xfef08a,
        wireframe: true
      });
      const impulses: { mesh: THREE.Mesh; startIdx: number; endIdx: number; progress: number; speed: number }[] = [];
      for (let i = 0; i < impulseCount; i++) {
        const s = Math.floor(Math.random() * nodes.length);
        const e = Math.floor(Math.random() * nodes.length);
        const mesh = new THREE.Mesh(impGeo, impMat);
        brainGroup.add(mesh);
        impulses.push({ mesh, startIdx: s, endIdx: e, progress: Math.random(), speed: 0.8 + Math.random() * 1.2 });
      }

      group.add(brainGroup);

      annotations = [
        { title: 'Frontal Cortex & Executive Control', desc: 'Higher cognitive reasoning, planning, and language centers', position: new THREE.Vector3(0, 2.2, 2.2) },
        { title: 'Corpus Callosum Highway', desc: 'Inter-hemispheric synaptic axonal communication bundle', position: new THREE.Vector3(0, 0, 0) },
        { title: 'Temporal Lobe & Memory', desc: 'Hippocampal consolidation and auditory processing matrix', position: new THREE.Vector3(-2.2, -1.0, 0) }
      ];

      updateFn = (delta, elapsedTime) => {
        brainGroup.rotation.y = elapsedTime * 0.25;

        // Animate synaptic impulses
        impulses.forEach((imp) => {
          imp.progress += delta * imp.speed;
          if (imp.progress >= 1) {
            imp.progress = 0;
            imp.startIdx = Math.floor(Math.random() * nodes.length);
            imp.endIdx = Math.floor(Math.random() * nodes.length);
          }
          const p1 = nodes[imp.startIdx];
          const p2 = nodes[imp.endIdx];
          imp.mesh.position.lerpVectors(p1, p2, imp.progress);
        });
      };
      break;
    }

    case 'black_hole': {
      // Black Hole, Event Horizon, Photon Ring & Accretion Disk
      const bhGroup = new THREE.Group();

      // Pitch black Event Horizon
      const ehGeo = new THREE.SphereGeometry(1.8, 36, 36);
      const ehMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
      const eh = new THREE.Mesh(ehGeo, ehMat);
      bhGroup.add(eh);

      // Photon Sphere Glowing Rim
      const psGeo = new THREE.SphereGeometry(1.95, 32, 32);
      const psMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        wireframe: true,
        transparent: true,
        opacity: 0.4
      });
      bhGroup.add(new THREE.Mesh(psGeo, psMat));

      // Accretion Disk Spiral Particles
      const diskParticleCount = 1800;
      const diskGeo = new THREE.BufferGeometry();
      const diskPos = new Float32Array(diskParticleCount * 3);
      const diskColors = new Float32Array(diskParticleCount * 3);

      const colorInner = new THREE.Color(0x38bdf8); // Blue hot inner
      const colorMid = new THREE.Color(0xf59e0b);   // Amber
      const colorOuter = new THREE.Color(0xef4444); // Red cooler outer

      for (let i = 0; i < diskParticleCount * 3; i += 3) {
        const rad = 2.2 + Math.pow(Math.random(), 1.5) * 5.5;
        const angle = Math.random() * Math.PI * 2;
        const spread = (Math.random() - 0.5) * (0.2 + (rad - 2.2) * 0.15);

        diskPos[i] = Math.cos(angle) * rad;
        diskPos[i + 1] = spread;
        diskPos[i + 2] = Math.sin(angle) * rad;

        // Gradient color by radius
        const t = (rad - 2.2) / 5.5;
        const c = t < 0.4 ? colorInner.clone().lerp(colorMid, t / 0.4) : colorMid.clone().lerp(colorOuter, (t - 0.4) / 0.6);
        diskColors[i] = c.r;
        diskColors[i + 1] = c.g;
        diskColors[i + 2] = c.b;
      }

      diskGeo.setAttribute('position', new THREE.BufferAttribute(diskPos, 3));
      diskGeo.setAttribute('color', new THREE.BufferAttribute(diskColors, 3));
      const diskMat = new THREE.PointsMaterial({
        size: 0.14,
        vertexColors: true,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending
      });
      const accretionDisk = new THREE.Points(diskGeo, diskMat);
      accretionDisk.rotation.x = Math.PI / 4.5;
      bhGroup.add(accretionDisk);

      // Relativistic Plasma Jet Beams
      const jetCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0, 6.0, 0)
      ]);
      const jetGeo = new THREE.TubeGeometry(jetCurve, 16, 0.25, 8, false);
      const jetMat = new THREE.MeshBasicMaterial({
        color: 0x67e8f9,
        transparent: true,
        opacity: 0.7,
        wireframe: true
      });
      const jetNorth = new THREE.Mesh(jetGeo, jetMat);
      const jetSouth = new THREE.Mesh(jetGeo, jetMat);
      jetSouth.rotation.x = Math.PI;
      bhGroup.add(jetNorth);
      bhGroup.add(jetSouth);

      group.add(bhGroup);

      annotations = [
        { title: 'Event Horizon', desc: 'Schwarzschild radius: point of no return where escape velocity exceeds light', position: new THREE.Vector3(0, 0, 0) },
        { title: 'Superheated Accretion Disk', desc: 'Matter spiraling into singularity at relativistic orbital speeds', position: new THREE.Vector3(4.2, 1.2, 0) },
        { title: 'Astrophysical Relativistic Jet', desc: 'Collimated plasma beam accelerated along magnetic field lines', position: new THREE.Vector3(0, 5.2, 0) }
      ];

      updateFn = (_delta, elapsedTime) => {
        accretionDisk.rotation.z = elapsedTime * 0.55;
        bhGroup.rotation.y = elapsedTime * 0.1;
      };
      break;
    }

    case 'engine': {
      // High-Bypass Turbofan Jet Engine
      const engineGroup = new THREE.Group();

      // Outer Nacelle Cowling
      const nacelleGeo = new THREE.CylinderGeometry(2.4, 2.0, 6.5, 32, 1, true);
      nacelleGeo.rotateX(Math.PI / 2);
      const nacelleMat = new THREE.MeshStandardMaterial({
        color: 0x334155,
        metalness: 0.8,
        roughness: 0.2,
        side: THREE.DoubleSide,
        wireframe: isWireframe
      });
      engineGroup.add(new THREE.Mesh(nacelleGeo, nacelleMat));

      // Central Spinner Cone
      const coneGeo = new THREE.ConeGeometry(0.8, 1.8, 24);
      coneGeo.rotateX(-Math.PI / 2);
      const coneMat = new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        metalness: 0.9,
        roughness: 0.1
      });
      const cone = new THREE.Mesh(coneGeo, coneMat);
      cone.position.set(0, 0, 2.4);
      engineGroup.add(cone);

      // Rotating Titanium Fan Blades
      const fanGroup = new THREE.Group();
      fanGroup.position.set(0, 0, 2.0);
      const bladeCount = 20;
      const bladeGeo = new THREE.BoxGeometry(0.12, 1.9, 0.4);
      const bladeMat = new THREE.MeshStandardMaterial({
        color: 0x64748b,
        metalness: 0.9,
        roughness: 0.15,
        wireframe: isWireframe
      });

      for (let i = 0; i < bladeCount; i++) {
        const ang = (i / bladeCount) * Math.PI * 2;
        const b = new THREE.Mesh(bladeGeo, bladeMat);
        b.position.set(Math.cos(ang) * 1.1, Math.sin(ang) * 1.1, 0);
        b.rotation.z = ang + Math.PI / 2;
        b.rotation.y = 0.4;
        fanGroup.add(b);
      }
      engineGroup.add(fanGroup);

      // Internal Core Compressor Rings & Combustion Glow
      const coreGeo = new THREE.CylinderGeometry(0.9, 0.8, 4.0, 24);
      coreGeo.rotateX(Math.PI / 2);
      const coreMat = new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0xea580c,
        emissiveIntensity: 0.7,
        roughness: 0.3,
        wireframe: true
      });
      engineGroup.add(new THREE.Mesh(coreGeo, coreMat));

      // Exhaust flame particles
      const exCount = 80;
      const exGeo = new THREE.BufferGeometry();
      const exPos = new Float32Array(exCount * 3);
      for (let i = 0; i < exCount * 3; i += 3) {
        exPos[i] = (Math.random() - 0.5) * 1.2;
        exPos[i + 1] = (Math.random() - 0.5) * 1.2;
        exPos[i + 2] = -3.2 - Math.random() * 3.5;
      }
      exGeo.setAttribute('position', new THREE.BufferAttribute(exPos, 3));
      const exMat = new THREE.PointsMaterial({
        color: 0x38bdf8,
        size: 0.22,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending
      });
      const exhaust = new THREE.Points(exGeo, exMat);
      engineGroup.add(exhaust);

      group.add(engineGroup);

      annotations = [
        { title: 'High-Bypass Fan Stage', desc: 'Titanium-alloy fan blades producing 80%+ of total thrust', position: new THREE.Vector3(0, 2.2, 2.0) },
        { title: 'Core Compressor & Combustor', desc: 'High-pressure air ignited with jet fuel reaching 1700°C', position: new THREE.Vector3(0, 0, 0) },
        { title: 'Variable Exhaust Nozzle', desc: 'Accelerates superheated combustion gases to supersonic velocities', position: new THREE.Vector3(0, 0, -3.5) }
      ];

      updateFn = (delta, elapsedTime) => {
        fanGroup.rotation.z += delta * 15;
        cone.rotation.z += delta * 15;
        engineGroup.rotation.y = Math.sin(elapsedTime * 0.3) * 0.3;
      };
      break;
    }

    case 'drone': {
      // Cybernetic Quadcopter Drone
      const droneGroup = new THREE.Group();

      // Main Fuselage
      const bodyGeo = new THREE.BoxGeometry(1.8, 0.6, 2.2);
      const bodyMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        metalness: 0.85,
        roughness: 0.2,
        wireframe: isWireframe
      });
      droneGroup.add(new THREE.Mesh(bodyGeo, bodyMat));

      // Sensor Core / Camera Turret
      const camGeo = new THREE.SphereGeometry(0.45, 16, 16);
      const camMat = new THREE.MeshStandardMaterial({
        color: 0x0284c7,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.9,
        roughness: 0.1
      });
      const cam = new THREE.Mesh(camGeo, camMat);
      cam.position.set(0, -0.35, 1.2);
      droneGroup.add(cam);

      // 4 Carbon Fiber Rotor Arms & Propellers
      const armPositions = [
        [1.8, 0.2, 1.6],
        [-1.8, 0.2, 1.6],
        [1.8, 0.2, -1.6],
        [-1.8, 0.2, -1.6]
      ];

      const rotors: THREE.Mesh[] = [];
      const propGeo = new THREE.BoxGeometry(1.9, 0.04, 0.18);
      const propMat = new THREE.MeshStandardMaterial({
        color: 0x06b6d4,
        emissive: 0x0891b2,
        emissiveIntensity: 0.5,
        roughness: 0.2
      });

      armPositions.forEach((pos) => {
        // Arm rod
        const armCurve = new THREE.LineCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(pos[0], pos[1], pos[2]));
        const armGeo = new THREE.TubeGeometry(armCurve, 8, 0.12, 8, false);
        const armMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.8 });
        droneGroup.add(new THREE.Mesh(armGeo, armMat));

        // Motor Hub
        const hubGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.4, 16);
        const hub = new THREE.Mesh(hubGeo, armMat);
        hub.position.set(pos[0], pos[1] + 0.2, pos[2]);
        droneGroup.add(hub);

        // Propeller
        const prop = new THREE.Mesh(propGeo, propMat);
        prop.position.set(pos[0], pos[1] + 0.45, pos[2]);
        droneGroup.add(prop);
        rotors.push(prop);
      });

      // HUD Targeting Laser Ring
      const ringGeo = new THREE.RingGeometry(2.8, 2.9, 32);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.4
      });
      const laserRing = new THREE.Mesh(ringGeo, ringMat);
      laserRing.rotation.x = Math.PI / 2;
      laserRing.position.y = -1.2;
      droneGroup.add(laserRing);

      group.add(droneGroup);

      annotations = [
        { title: 'Optical & LiDAR Sensor Gimbal', desc: 'Autonomous navigation and spatial depth mapping payload', position: new THREE.Vector3(0, -0.5, 1.4) },
        { title: 'Brushless High-RPM Motor', desc: 'Direct-drive carbon fiber aerofoil propulsion pods', position: new THREE.Vector3(1.8, 0.7, 1.6) },
        { title: 'Flight Controller & Telemetry', desc: 'IMU stabilization with real-time sensor fusion algorithms', position: new THREE.Vector3(0, 0.5, 0) }
      ];

      updateFn = (delta, elapsedTime) => {
        rotors.forEach((r) => {
          r.rotation.y += delta * 24;
        });
        droneGroup.position.y = Math.sin(elapsedTime * 2) * 0.15;
        droneGroup.rotation.x = Math.sin(elapsedTime * 1.5) * 0.05;
        droneGroup.rotation.z = Math.cos(elapsedTime * 1.2) * 0.05;
      };
      break;
    }

    case 'quantum_computer': {
      // Golden Cryostat Chandelier QPU
      const qGroup = new THREE.Group();

      const stageY = [3.5, 2.0, 0.5, -1.0, -2.2];
      const stageRadii = [2.6, 2.2, 1.8, 1.4, 0.9];
      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        metalness: 0.95,
        roughness: 0.1,
        wireframe: isWireframe
      });

      // Flange Plates
      stageY.forEach((y, idx) => {
        const r = stageRadii[idx];
        const plateGeo = new THREE.CylinderGeometry(r, r, 0.15, 32);
        const plate = new THREE.Mesh(plateGeo, goldMat);
        plate.position.y = y;
        qGroup.add(plate);

        if (idx < stageY.length - 1) {
          // Support Pillars
          for (let p = 0; p < 4; p++) {
            const ang = (p / 4) * Math.PI * 2;
            const px = Math.cos(ang) * (r * 0.75);
            const pz = Math.sin(ang) * (r * 0.75);
            const nextY = stageY[idx + 1];
            const pillarGeo = new THREE.CylinderGeometry(0.06, 0.06, y - nextY, 8);
            const pillar = new THREE.Mesh(pillarGeo, goldMat);
            pillar.position.set(px, (y + nextY) / 2, pz);
            qGroup.add(pillar);
          }

          // Superconducting Coaxial Cables (Spiral Helixes)
          for (let c = 0; c < 8; c++) {
            const ang = (c / 8) * Math.PI * 2;
            const cx = Math.cos(ang) * (r * 0.55);
            const cz = Math.sin(ang) * (r * 0.55);
            const wireGeo = new THREE.CylinderGeometry(0.025, 0.025, y - stageY[idx + 1], 6);
            const wireMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.6 });
            const wire = new THREE.Mesh(wireGeo, wireMat);
            wire.position.set(cx, (y + stageY[idx + 1]) / 2, cz);
            qGroup.add(wire);
          }
        }
      });

      // Bottom QPU Chip Shield
      const qpuGeo = new THREE.BoxGeometry(0.8, 0.4, 0.8);
      const qpuMat = new THREE.MeshStandardMaterial({
        color: 0x0284c7,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.9,
        metalness: 0.8
      });
      const qpu = new THREE.Mesh(qpuGeo, qpuMat);
      qpu.position.y = -2.6;
      qGroup.add(qpu);

      group.add(qGroup);

      annotations = [
        { title: 'Vacuum Flange (Room Temp 300K)', desc: 'Top tier connected to dilution refrigerator chamber', position: new THREE.Vector3(2.6, 3.5, 0) },
        { title: 'Superconducting Coaxial Lines', desc: 'Microwave attenuation lines delivering qubit control pulses', position: new THREE.Vector3(1.5, 0.5, 0) },
        { title: 'Quantum Processing Unit (15 mK)', desc: 'Superconducting transmon qubits chilled near absolute zero', position: new THREE.Vector3(0, -2.6, 0) }
      ];

      updateFn = (_delta, elapsedTime) => {
        qGroup.rotation.y = elapsedTime * 0.25;
      };
      break;
    }

    case 'molecule': {
      // Carbon Nanotube / Fullerenes / Crystal Lattice
      const molGroup = new THREE.Group();
      const atomGeo = new THREE.SphereGeometry(0.18, 16, 16);
      const bondMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6 });
      const carbonMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.6,
        roughness: 0.2,
        wireframe: isWireframe
      });

      const rings = 10;
      const atomsPerRing = 12;
      const radius = 2.0;
      const ringSpacing = 0.8;

      const ringPositions: THREE.Vector3[][] = [];

      for (let r = 0; r < rings; r++) {
        const ringAtoms: THREE.Vector3[] = [];
        const y = r * ringSpacing - (rings * ringSpacing) / 2;
        const offsetAngle = (r % 2) * (Math.PI / atomsPerRing);

        for (let a = 0; a < atomsPerRing; a++) {
          const ang = (a / atomsPerRing) * Math.PI * 2 + offsetAngle;
          const pos = new THREE.Vector3(Math.cos(ang) * radius, y, Math.sin(ang) * radius);
          ringAtoms.push(pos);

          const atom = new THREE.Mesh(atomGeo, carbonMat);
          atom.position.copy(pos);
          molGroup.add(atom);
        }
        ringPositions.push(ringAtoms);
      }

      // Connect covalent bonds between adjacent atoms
      for (let r = 0; r < rings; r++) {
        for (let a = 0; a < atomsPerRing; a++) {
          const p1 = ringPositions[r][a];
          // intra-ring
          const nextA = (a + 1) % atomsPerRing;
          const p2 = ringPositions[r][nextA];
          const bond1 = createBond(p1, p2, bondMat);
          molGroup.add(bond1);

          // inter-ring
          if (r < rings - 1) {
            const p3 = ringPositions[r + 1][a];
            const bond2 = createBond(p1, p3, bondMat);
            molGroup.add(bond2);
          }
        }
      }

      group.add(molGroup);

      annotations = [
        { title: 'sp² Hybridized Carbon Lattice', desc: 'Hexagonal honeycomb atomic structure with extreme tensile strength', position: new THREE.Vector3(radius, 1.5, 0) },
        { title: 'Ballistic Electron Transport', desc: 'Room-temperature ballistic electron conduction with minimal resistance', position: new THREE.Vector3(-radius, -1.5, 0) }
      ];

      updateFn = (_delta, elapsedTime) => {
        molGroup.rotation.y = elapsedTime * 0.35;
        molGroup.rotation.x = Math.sin(elapsedTime * 0.4) * 0.2;
      };
      break;
    }

    case 'architecture': {
      // Monumental Stepped Pyramid & Illuminated Apex
      const archGroup = new THREE.Group();
      const tiers = 6;
      const baseSize = 7.0;
      const tierHeight = 0.9;

      const stoneMat = new THREE.MeshStandardMaterial({
        color: 0xd97706,
        roughness: 0.7,
        metalness: 0.1,
        wireframe: isWireframe
      });

      for (let i = 0; i < tiers; i++) {
        const size = baseSize * (1 - i / tiers);
        const boxGeo = new THREE.BoxGeometry(size, tierHeight, size);
        const tier = new THREE.Mesh(boxGeo, stoneMat);
        tier.position.y = i * tierHeight - (tiers * tierHeight) / 2;
        archGroup.add(tier);
      }

      // Floating Luminous Capstone (Apex)
      const apexGeo = new THREE.ConeGeometry(1.1, 1.4, 4);
      apexGeo.rotateY(Math.PI / 4);
      const apexMat = new THREE.MeshStandardMaterial({
        color: 0xfde047,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.9,
        roughness: 0.1
      });
      const apex = new THREE.Mesh(apexGeo, apexMat);
      apex.position.y = (tiers * tierHeight) / 2 + 0.8;
      archGroup.add(apex);

      // Celestial Beacon Beam
      const beamGeo = new THREE.CylinderGeometry(0.1, 0.4, 9.0, 16);
      const beamMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.5,
        wireframe: true
      });
      const beam = new THREE.Mesh(beamGeo, beamMat);
      beam.position.y = (tiers * tierHeight) / 2 + 5.0;
      archGroup.add(beam);

      group.add(archGroup);

      annotations = [
        { title: 'Electrum Capstone (Pyramidion)', desc: 'Polished gold-silver alloy capturing dawn celestial rays', position: new THREE.Vector3(0, (tiers * tierHeight) / 2 + 0.8, 0) },
        { title: 'Megalithic Tier Foundations', desc: 'Precision-cut limestone blocks aligned precisely to true astronomical cardinal directions', position: new THREE.Vector3(3.2, -1.8, 0) }
      ];

      updateFn = (_delta, elapsedTime) => {
        apex.position.y = (tiers * tierHeight) / 2 + 0.8 + Math.sin(elapsedTime * 2) * 0.15;
        archGroup.rotation.y = elapsedTime * 0.2;
      };
      break;
    }

    default: {
      // Procedural Universal Geometric Matrix for any arbitrary topic
      const procGroup = new THREE.Group();

      // Core Polyhedron (Icosahedron / Torus Knot)
      const coreGeo = new THREE.IcosahedronGeometry(1.8, 1);
      const coreMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.6,
        roughness: 0.2,
        metalness: 0.7,
        wireframe: isWireframe
      });
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      procGroup.add(coreMesh);

      // Surrounding Orbiting Wireframe Rings
      const ring1Geo = new THREE.TorusGeometry(3.2, 0.08, 16, 64);
      const ringMat = new THREE.MeshStandardMaterial({ color: 0x818cf8, emissive: 0x4f46e5, emissiveIntensity: 0.6 });
      const ring1 = new THREE.Mesh(ring1Geo, ringMat);
      ring1.rotation.x = Math.PI / 3;
      procGroup.add(ring1);

      const ring2Geo = new THREE.TorusGeometry(4.0, 0.06, 16, 64);
      const ring2 = new THREE.Mesh(ring2Geo, ringMat);
      ring2.rotation.y = Math.PI / 4;
      procGroup.add(ring2);

      // Data Node Particles
      const pCount = 120;
      const pGeo = new THREE.BufferGeometry();
      const pPos = new Float32Array(pCount * 3);
      for (let i = 0; i < pCount * 3; i += 3) {
        const phi = Math.random() * Math.PI * 2;
        const theta = Math.acos((Math.random() * 2) - 1);
        const rad = 2.4 + Math.random() * 2.8;
        pPos[i] = rad * Math.sin(theta) * Math.cos(phi);
        pPos[i + 1] = rad * Math.sin(theta) * Math.sin(phi);
        pPos[i + 2] = rad * Math.cos(theta);
      }
      pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
      const pMat = new THREE.PointsMaterial({
        color: 0x38bdf8,
        size: 0.12,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
      });
      const dataPoints = new THREE.Points(pGeo, pMat);
      procGroup.add(dataPoints);

      group.add(procGroup);

      annotations = [
        { title: `${topicData.topic} - Core Matrix`, desc: 'Parametric spatial model synthesized by Parthos neural core', position: new THREE.Vector3(0, 2.0, 0) },
        { title: 'Orbital Topology', desc: 'Relational data flow coordinates mapped to 3D Cartesian coordinates', position: new THREE.Vector3(3.5, 0, 0) }
      ];

      updateFn = (_delta, elapsedTime) => {
        coreMesh.rotation.x = elapsedTime * 0.4;
        coreMesh.rotation.y = elapsedTime * 0.6;
        ring1.rotation.z = elapsedTime * 0.5;
        ring2.rotation.x = elapsedTime * 0.3;
        dataPoints.rotation.y = -elapsedTime * 0.15;
      };
      break;
    }
  }

  return { group, update: updateFn, annotations };
}

function createBond(p1: THREE.Vector3, p2: THREE.Vector3, material: THREE.Material): THREE.Mesh {
  const distance = p1.distanceTo(p2);
  const geo = new THREE.CylinderGeometry(0.04, 0.04, distance, 6);
  const mesh = new THREE.Mesh(geo, material);

  const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
  mesh.position.copy(mid);

  const direction = new THREE.Vector3().subVectors(p2, p1).normalize();
  const up = new THREE.Vector3(0, 1, 0);
  const quat = new THREE.Quaternion().setFromUnitVectors(up, direction);
  mesh.setRotationFromQuaternion(quat);

  return mesh;
}
