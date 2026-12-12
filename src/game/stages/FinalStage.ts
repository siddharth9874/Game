import * as THREE from 'three';
import { AnswerIndex } from '../GameState';
import { createTargetFaceTexture } from '../ProceduralTextures';
import {
  AimTrajectoryArc,
  applyTargetFeedbackColors,
  buildPerspectiveRunway,
  createTargetCollider,
  disposeObject3D,
  ImpactBurst,
  SportsStageController,
  StageContext,
  TargetHandle,
} from '../StageCommon';

/**
 * Stage 12 — Final Championship Grand Finale.
 * Unifies the signature Red -> Purple -> Blue -> Championship Gold visual language
 * with towering luminous perspective arches, orbiting trophy rings, and 3 Championship Monoliths.
 */
export class FinalStage implements SportsStageController {
  public readonly root = new THREE.Group();
  public readonly targets: [TargetHandle, TargetHandle, TargetHandle];
  public readonly cameraPreset = {
    position: new THREE.Vector3(0, 5.4, 14.2),
    lookAt: new THREE.Vector3(0, 2.8, -12),
    fov: 54,
  };

  private ctx: StageContext;
  private aimArc: AimTrajectoryArc;
  private burst: ImpactBurst;
  private secondaryBurst: ImpactBurst;
  private orbGroup = new THREE.Group();
  private arches: THREE.Mesh[] = [];
  private monolithCrystals: THREE.Mesh[] = [];
  private particles: THREE.Points;

  private phase: 'aim' | 'flight' | 'impacted' = 'aim';
  private animT = 0;
  private activeTargetIndex: AnswerIndex = 1;
  private startPos = new THREE.Vector3(0, 2.55, 5.0);
  private endPos = new THREE.Vector3();

  constructor(ctx: StageContext) {
    this.ctx = ctx;
    const { stageConfig, maxAnisotropy, athlete } = ctx;

    // Grand multi-band Red -> Purple -> Blue Championship Runway
    const { group: runway, particles } = buildPerspectiveRunway(stageConfig, 'championship', maxAnisotropy, 19, 50);
    this.particles = particles;
    this.root.add(runway);

    // 5 Luminous Perspective Stadium Arches cycling through Red -> Purple -> Blue -> Gold
    const archColors = ['#E61E16', '#9333EA', '#2563EB', '#7C3AED', '#FACC15'];
    archColors.forEach((hex, idx) => {
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(9.2 - idx * 0.35, 0.16, 12, 48, Math.PI),
        new THREE.MeshStandardMaterial({
          color: hex,
          emissive: new THREE.Color(hex),
          emissiveIntensity: 1.0,
          metalness: 0.7,
          roughness: 0.2,
        }),
      );
      arch.position.set(0, 0, 2.5 - idx * 5.2);
      this.root.add(arch);
      this.arches.push(arch);
    });

    // 3 Championship Podium Monoliths crowned with rotating golden energy crystals
    const letters: Array<'A' | 'B' | 'C'> = ['A', 'B', 'C'];
    const positions: Array<[number, number]> = [
      [-5.4, -16.5],
      [0, -19.0],
      [5.4, -16.5],
    ];
    const marbleMat = new THREE.MeshStandardMaterial({ color: '#111827', metalness: 0.65, roughness: 0.25 });
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: '#FACC15',
      emissive: new THREE.Color('#EAB308'),
      emissiveIntensity: 0.65,
      metalness: 0.92,
      roughness: 0.15,
      clearcoat: 1.0,
    });

    const createdTargets: TargetHandle[] = positions.map(([x, z], idx) => {
      const targetIndex = idx as AnswerIndex;
      const tGroup = new THREE.Group();
      tGroup.position.set(x, 0, z);

      // Stepped championship pedestal
      const base = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 2.15, 0.6, 8), marbleMat);
      base.position.y = 0.3;
      const column = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.35, 2.4, 8), marbleMat);
      column.position.y = 1.75;
      column.castShadow = true;
      tGroup.add(base, column);

      // Glowing Monolith Badge Face
      const faceTex = createTargetFaceTexture(letters[idx], '#FACC15', 'badge', maxAnisotropy);
      const badge = new THREE.Mesh(
        new THREE.CircleGeometry(1.02, 28),
        new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.25 }),
      );
      badge.position.set(0, 2.0, 1.24);
      tGroup.add(badge);

      // Orbiting Championship Ring (accentRing)
      const accentRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.48, 0.1, 12, 36),
        new THREE.MeshStandardMaterial({
          color: '#FACC15',
          emissive: new THREE.Color('#FACC15'),
          emissiveIntensity: 1.15,
          metalness: 0.8,
          roughness: 0.2,
        }),
      );
      accentRing.position.set(0, 4.1, 0);
      tGroup.add(accentRing);

      // Floating Octahedron Trophy Crystal
      const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 0), goldMat);
      crystal.position.set(0, 4.1, 0);
      crystal.castShadow = true;
      tGroup.add(crystal);
      this.monolithCrystals.push(crystal);

      const collider = createTargetCollider(3.8, 5.4, 3.6, targetIndex);
      collider.position.y = 2.8;
      tGroup.add(collider);

      this.root.add(tGroup);
      return {
        index: targetIndex,
        group: tGroup,
        hitPosition: new THREE.Vector3(x, 4.1, z),
        labelAnchor: new THREE.Vector3(x, 6.2, z),
        collider,
        accentRing,
        baseScale: 1,
      };
    });
    this.targets = createdTargets as [TargetHandle, TargetHandle, TargetHandle];

    // Championship Radiant Energy Sphere held aloft by the athlete
    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.42, 2),
      new THREE.MeshStandardMaterial({
        color: '#FEF08A',
        emissive: new THREE.Color('#FACC15'),
        emissiveIntensity: 1.6,
        roughness: 0.1,
      }),
    );
    const halo1 = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.045, 8, 28),
      new THREE.MeshBasicMaterial({ color: '#E61E16' }),
    );
    const halo2 = new THREE.Mesh(
      new THREE.TorusGeometry(0.74, 0.04, 8, 28),
      new THREE.MeshBasicMaterial({ color: '#38BDF8' }),
    );
    halo2.rotation.x = Math.PI / 2;
    this.orbGroup.add(core, halo1, halo2);
    this.orbGroup.position.copy(this.startPos);
    this.root.add(this.orbGroup);

    athlete.root.position.set(0, 0, 5.2);
    athlete.root.rotation.set(0, 0, 0);
    athlete.clearHands();
    athlete.setPose('finale-charge', 0);

    this.aimArc = new AimTrajectoryArc('#FACC15');
    this.root.add(this.aimArc.group);

    this.burst = new ImpactBurst('#FACC15', 42);
    this.secondaryBurst = new ImpactBurst('#E61E16', 28);
    this.root.add(this.burst.group, this.secondaryBurst.group);
  }

  public updateAim(_aimX: number, targetIndex: AnswerIndex, charge: number, dt: number, elapsed: number): void {
    if (this.phase !== 'aim') return;
    this.activeTargetIndex = targetIndex;
    const target = this.targets[targetIndex];
    const angle = Math.atan2(this.ctx.athlete.root.position.x - target.hitPosition.x, this.ctx.athlete.root.position.z - target.hitPosition.z);
    this.ctx.athlete.root.rotation.y = THREE.MathUtils.damp(this.ctx.athlete.root.rotation.y, angle, 9, dt);
    this.ctx.athlete.setPose('finale-charge', charge);

    const orbScale = 1 + charge * 0.45 + Math.sin(elapsed * 8) * 0.06;
    this.orbGroup.scale.setScalar(orbScale);
    this.orbGroup.position.set(0, 2.55 + charge * 0.28, 5.0);
    this.orbGroup.rotation.y += dt * 4.5;
    this.orbGroup.rotation.x += dt * 2.8;

    this.aimArc.updateArc(this.orbGroup.position, target.hitPosition, 3.6, 0, elapsed, true);
  }

  public triggerAction(targetIndex: AnswerIndex, _charge: number): void {
    if (this.phase !== 'aim') return;
    this.activeTargetIndex = targetIndex;
    this.startPos.copy(this.orbGroup.position);
    this.endPos.copy(this.targets[targetIndex].hitPosition);
    this.phase = 'flight';
    this.animT = 0;
    this.aimArc.group.visible = false;
    this.ctx.athlete.setPose('finale-launch', 0);
  }

  public update(dt: number, elapsed: number): void {
    this.particles.position.y = Math.sin(elapsed * 0.8) * 0.45;
    this.monolithCrystals.forEach((c, idx) => {
      c.rotation.y = elapsed * 1.4 + idx;
      c.position.y = 4.1 + Math.sin(elapsed * 2.6 + idx) * 0.22;
    });
    this.targets.forEach((t, idx) => {
      t.accentRing.rotation.y = elapsed * 1.8 * (idx % 2 === 0 ? 1 : -1);
      t.accentRing.rotation.x = Math.sin(elapsed + idx) * 0.35;
    });

    if (this.phase === 'flight') {
      this.animT = Math.min(1, this.animT + dt * 1.38);
      const t = this.animT;
      const x = THREE.MathUtils.lerp(this.startPos.x, this.endPos.x, t);
      const y = THREE.MathUtils.lerp(this.startPos.y, this.endPos.y, t) + Math.sin(t * Math.PI) * 3.8;
      const z = THREE.MathUtils.lerp(this.startPos.z, this.endPos.z, t);
      this.orbGroup.position.set(x, y, z);
      this.orbGroup.rotation.y += dt * 14;
      this.orbGroup.rotation.z += dt * 10;

      if (this.animT >= 1) {
        this.phase = 'impacted';
        this.orbGroup.visible = false;
        this.burst.trigger(this.endPos, '#FACC15');
        this.secondaryBurst.trigger(this.endPos, '#E61E16');
        this.ctx.onImpactCallback(this.activeTargetIndex);
      }
    }

    this.burst.update(dt);
    this.secondaryBurst.update(dt);
  }

  public showFeedback(selectedIndex: AnswerIndex, correctIndex: AnswerIndex): void {
    applyTargetFeedbackColors(this.targets, selectedIndex, correctIndex);
    if (selectedIndex === correctIndex) {
      this.ctx.athlete.setPose('celebrate', 0);
      this.burst.trigger(this.targets[correctIndex].hitPosition, '#22C55E');
      this.secondaryBurst.trigger(this.targets[correctIndex].hitPosition, '#FACC15');
    }
  }

  public dispose(): void {
    this.ctx.athlete.clearHands();
    disposeObject3D(this.root);
  }
}
