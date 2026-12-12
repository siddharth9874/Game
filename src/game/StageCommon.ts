import * as THREE from 'three';
import { AnswerIndex, StageConfig } from './GameState';
import { AthleteRig } from './AthleteRig';
import { createRunwayTexture, RunwayTextureOptions } from './ProceduralTextures';

export interface StageContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  athlete: AthleteRig;
  stageConfig: StageConfig;
  maxAnisotropy: number;
  isSoftwareGl: boolean;
  onImpactCallback: (selectedIndex: AnswerIndex) => void;
}

export interface TargetHandle {
  index: AnswerIndex;
  group: THREE.Group;
  hitPosition: THREE.Vector3; // exact 3D impact coordinate
  labelAnchor: THREE.Vector3; // 3D world coordinate for floating A/B/C label projection
  collider: THREE.Mesh; // invisible raycast box for effortless hit-testing
  accentRing: THREE.Mesh;
  baseScale: number;
}

export interface SportsStageController {
  readonly root: THREE.Group;
  readonly targets: [TargetHandle, TargetHandle, TargetHandle];
  readonly cameraPreset: {
    position: THREE.Vector3;
    lookAt: THREE.Vector3;
    fov: number;
  };
  updateAim: (aimX: number, targetIndex: AnswerIndex, charge: number, dt: number, elapsed: number) => void;
  triggerAction: (targetIndex: AnswerIndex, charge: number) => void;
  update: (dt: number, elapsed: number) => void;
  showFeedback: (selectedIndex: AnswerIndex, correctIndex: AnswerIndex) => void;
  dispose: () => void;
}

/**
 * Recursively disposes geometries, materials, and textures inside a stage group
 * so switching between the 12 stages never leaks GPU memory.
 */
export function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    const mat = mesh.material;
    if (mat) {
      const mats = Array.isArray(mat) ? mat : [mat];
      mats.forEach((m) => {
        const std = m as THREE.MeshStandardMaterial;
        if (std.map) std.map.dispose();
        if (std.emissiveMap) std.emissiveMap.dispose();
        if (std.roughnessMap) std.roughnessMap.dispose();
        m.dispose();
      });
    }
  });
}

/**
 * Builds the signature perspective runway floor + glowing side rails + atmospheric floating particles
 * echoing the reference video's bold tilted corridor receding into obsidian space.
 */
export function buildPerspectiveRunway(
  stageConfig: StageConfig,
  style: RunwayTextureOptions['style'],
  maxAnisotropy: number,
  width = 17,
  length = 34,
): { group: THREE.Group; runwayMesh: THREE.Mesh; particles: THREE.Points } {
  const group = new THREE.Group();

  const runwayTex = createRunwayTexture({
    primaryColor: stageConfig.palette.primary,
    secondaryColor: stageConfig.palette.secondary,
    accentColor: stageConfig.palette.accent,
    word: stageConfig.runwayWord,
    stageNumber: stageConfig.stageNumber,
    style,
    maxAnisotropy,
  });

  // Transparent sport court-line overlay sitting flush on top of JammieScrollingPath (y = 0.015)
  const runwayGeo = new THREE.PlaneGeometry(Math.min(width, 17), Math.min(length, 34));
  const runwayMat = new THREE.MeshBasicMaterial({
    map: runwayTex,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const runwayMesh = new THREE.Mesh(runwayGeo, runwayMat);
  runwayMesh.rotation.x = -Math.PI / 2;
  runwayMesh.position.set(0, 0.015, -8);
  group.add(runwayMesh);

  // Subtle ambient warm-cream particles floating in the pitch-black void
  const pCount = 60;
  const positions = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 34;
    positions[i * 3 + 1] = Math.random() * 11 + 1.2;
    positions[i * 3 + 2] = -Math.random() * 34 + 6;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const pMat = new THREE.PointsMaterial({
    color: '#F5F3EE',
    size: 0.12,
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
  });
  const particles = new THREE.Points(pGeo, pMat);
  group.add(particles);

  return { group, runwayMesh, particles };
}

/**
 * Reusable 3D dotted parabolic trajectory preview arc connecting the athlete's launch point
 * directly to the aimed answer target.
 */
export class AimTrajectoryArc {
  public readonly group = new THREE.Group();
  private dots: THREE.Mesh[] = [];
  private mat: THREE.MeshBasicMaterial;
  private geo: THREE.SphereGeometry;
  private readonly count = 18;

  constructor(colorHex: string) {
    this.geo = new THREE.SphereGeometry(0.085, 10, 8);
    this.mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.85,
    });
    for (let i = 0; i < this.count; i++) {
      const m = new THREE.Mesh(this.geo, this.mat);
      const scale = 1 - (i / this.count) * 0.45;
      m.scale.setScalar(scale);
      this.group.add(m);
      this.dots.push(m);
    }
  }

  public updateArc(
    start: THREE.Vector3,
    end: THREE.Vector3,
    arcHeight: number,
    curveX: number,
    elapsed: number,
    visible: boolean,
  ): void {
    this.group.visible = visible;
    if (!visible) return;
    const flow = (elapsed * 1.4) % 1;
    for (let i = 0; i < this.count; i++) {
      const t = ((i + flow) / this.count) * 0.96;
      const x = THREE.MathUtils.lerp(start.x, end.x, t) + Math.sin(t * Math.PI) * curveX;
      const y = THREE.MathUtils.lerp(start.y, end.y, t) + Math.sin(t * Math.PI) * arcHeight;
      const z = THREE.MathUtils.lerp(start.z, end.z, t);
      this.dots[i].position.set(x, y, z);
    }
  }

  public setColor(hex: string): void {
    this.mat.color.set(hex);
  }
}

/**
 * Lightweight burst of 3D spark cubes on target impact.
 */
export class ImpactBurst {
  public readonly group = new THREE.Group();
  private shards: Array<{ mesh: THREE.Mesh; vel: THREE.Vector3 }> = [];
  private active = false;
  private age = 0;
  private mat: THREE.MeshStandardMaterial;

  constructor(colorHex: string, count = 22) {
    const geo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
    this.mat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: new THREE.Color(colorHex),
      emissiveIntensity: 1.4,
      roughness: 0.2,
    });
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(geo, this.mat);
      mesh.visible = false;
      this.group.add(mesh);
      this.shards.push({ mesh, vel: new THREE.Vector3() });
    }
  }

  public trigger(origin: THREE.Vector3, colorHex?: string): void {
    if (colorHex) {
      this.mat.color.set(colorHex);
      this.mat.emissive.set(colorHex);
    }
    this.active = true;
    this.age = 0;
    this.shards.forEach((s) => {
      s.mesh.visible = true;
      s.mesh.position.copy(origin);
      s.mesh.scale.setScalar(1);
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.5 + Math.random() * 6.5;
      s.vel.set(Math.cos(angle) * speed, 2.5 + Math.random() * 5.5, Math.sin(angle) * speed);
    });
  }

  public update(dt: number): void {
    if (!this.active) return;
    this.age += dt;
    if (this.age > 1.35) {
      this.active = false;
      this.shards.forEach((s) => (s.mesh.visible = false));
      return;
    }
    const fade = Math.max(0, 1 - this.age / 1.35);
    for (let i = 0; i < this.shards.length; i++) {
      const s = this.shards[i];
      s.vel.y -= 14 * dt;
      s.mesh.position.addScaledVector(s.vel, dt);
      s.mesh.rotation.x += 8 * dt;
      s.mesh.rotation.y += 6 * dt;
      s.mesh.scale.setScalar(fade);
    }
  }
}

export function createTargetCollider(width: number, height: number, depth: number, index: AnswerIndex): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  mesh.userData.targetIndex = index;
  return mesh;
}

export function applyTargetFeedbackColors(
  targets: [TargetHandle, TargetHandle, TargetHandle],
  selectedIndex: AnswerIndex,
  correctIndex: AnswerIndex,
): void {
  targets.forEach((t) => {
    const mat = t.accentRing.material as THREE.MeshStandardMaterial;
    if (t.index === correctIndex) {
      mat.color.set('#109E5B');
      mat.emissive.set('#109E5B');
      mat.emissiveIntensity = 2.0;
    } else if (t.index === selectedIndex) {
      mat.color.set('#146EF5');
      mat.emissive.set('#146EF5');
      mat.emissiveIntensity = 1.8;
    } else {
      mat.emissiveIntensity = 0.25;
    }
  });
}
