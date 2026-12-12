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

interface PinPhysics {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  rotVel: THREE.Vector3;
  active: boolean;
}

export class BowlingStage implements SportsStageController {
  public readonly root = new THREE.Group();
  public readonly targets: [TargetHandle, TargetHandle, TargetHandle];
  public readonly cameraPreset = {
    position: new THREE.Vector3(0, 4.1, 12.6),
    lookAt: new THREE.Vector3(0, 1.2, -13),
    fov: 48,
  };

  private ctx: StageContext;
  private aimArc: AimTrajectoryArc;
  private burst: ImpactBurst;
  private ball: THREE.Mesh;
  private pinClusters: PinPhysics[][] = [[], [], []];
  private particles: THREE.Points;

  private phase: 'aim' | 'rolling' | 'scattered' = 'aim';
  private animT = 0;
  private activeTargetIndex: AnswerIndex = 1;
  private startPos = new THREE.Vector3(0.45, 0.36, 4.4);
  private endPos = new THREE.Vector3();

  constructor(ctx: StageContext) {
    this.ctx = ctx;
    const { stageConfig, maxAnisotropy, athlete } = ctx;

    const { group: runway, particles } = buildPerspectiveRunway(stageConfig, 'bowling', maxAnisotropy, 15, 46);
    this.particles = particles;
    this.root.add(runway);

    // Overhead Pinsetter Gantry Arch framing the alley
    const gantryMat = new THREE.MeshStandardMaterial({ color: '#0F172A', metalness: 0.7, roughness: 0.3 });
    const neonMat = new THREE.MeshStandardMaterial({
      color: stageConfig.palette.accent,
      emissive: new THREE.Color(stageConfig.palette.accent),
      emissiveIntensity: 1.3,
    });
    const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.2, 0.8), gantryMat);
    leftPillar.position.set(-7.6, 2.6, -15.5);
    const rightPillar = leftPillar.clone();
    rightPillar.position.x = 7.6;
    const headerBeam = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.75, 0.9), gantryMat);
    headerBeam.position.set(0, 5.1, -15.5);
    const headerStrip = new THREE.Mesh(new THREE.BoxGeometry(14.8, 0.14, 0.96), neonMat);
    headerStrip.position.set(0, 4.82, -15.5);
    this.root.add(leftPillar, rightPillar, headerBeam, headerStrip);

    // LatheGeometry sculpted classic Bowling Pin profile
    const pinPoints = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.14, 0.0),
      new THREE.Vector2(0.21, 0.35),
      new THREE.Vector2(0.17, 0.68),
      new THREE.Vector2(0.09, 0.88),
      new THREE.Vector2(0.12, 1.05),
      new THREE.Vector2(0.08, 1.18),
      new THREE.Vector2(0.0, 1.22),
    ];
    const pinGeo = new THREE.LatheGeometry(pinPoints, 14);
    const pinMat = new THREE.MeshPhysicalMaterial({
      color: '#F8FAFC',
      roughness: 0.18,
      clearcoat: 0.9,
      metalness: 0.05,
    });

    // 3 Triangular 6-Pin Bowling Clusters (Left Pocket A, Center B, Right Pocket C)
    const letters: Array<'A' | 'B' | 'C'> = ['A', 'B', 'C'];
    const clusterXs = [-4.2, 0, 4.2];
    const createdTargets: TargetHandle[] = clusterXs.map((cx, idx) => {
      const targetIndex = idx as AnswerIndex;
      const tGroup = new THREE.Group();
      tGroup.position.set(cx, 0, -16.0);

      // 6 pins in 1-2-3 triangle formation
      const pinOffsets: Array<[number, number]> = [
        [0, 0.7],
        [-0.42, 0],
        [0.42, 0],
        [-0.84, -0.7],
        [0, -0.7],
        [0.84, -0.7],
      ];
      pinOffsets.forEach(([px, pz]) => {
        const pin = new THREE.Mesh(pinGeo, pinMat);
        pin.position.set(px, 0.02, pz);
        pin.castShadow = true;
        tGroup.add(pin);
        this.pinClusters[idx].push({
          mesh: pin,
          vel: new THREE.Vector3(),
          rotVel: new THREE.Vector3(),
          active: false,
        });
      });

      // Glowing pocket ring on lane deck
      const accentRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.55, 0.08, 10, 32),
        new THREE.MeshStandardMaterial({
          color: stageConfig.palette.accent,
          emissive: new THREE.Color(stageConfig.palette.accent),
          emissiveIntensity: 0.85,
        }),
      );
      accentRing.rotation.x = Math.PI / 2;
      accentRing.position.y = 0.06;
      tGroup.add(accentRing);

      // Overhead cluster crest
      const faceTex = createTargetFaceTexture(letters[idx], stageConfig.palette.accent, 'badge', maxAnisotropy);
      const crest = new THREE.Mesh(
        new THREE.CircleGeometry(0.75, 24),
        new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.3 }),
      );
      crest.position.set(0, 2.75, -0.2);
      tGroup.add(crest);

      const collider = createTargetCollider(3.4, 3.4, 3.0, targetIndex);
      collider.position.y = 1.4;
      tGroup.add(collider);

      this.root.add(tGroup);
      return {
        index: targetIndex,
        group: tGroup,
        hitPosition: new THREE.Vector3(cx, 0.36, -15.3),
        labelAnchor: new THREE.Vector3(cx, 4.1, -16.0),
        collider,
        accentRing,
        baseScale: 1,
      };
    });
    this.targets = createdTargets as [TargetHandle, TargetHandle, TargetHandle];

    // Glossy Swirled Bowling Ball
    this.ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.38, 22, 18),
      new THREE.MeshPhysicalMaterial({
        color: '#2563EB',
        roughness: 0.08,
        metalness: 0.3,
        clearcoat: 1.0,
      }),
    );
    this.ball.position.copy(this.startPos);
    this.ball.castShadow = true;
    this.root.add(this.ball);

    athlete.root.position.set(0, 0, 5.5);
    athlete.root.rotation.set(0, 0, 0);
    athlete.clearHands();
    athlete.setPose('bowl-aim', 0);

    this.aimArc = new AimTrajectoryArc(stageConfig.palette.accent);
    this.root.add(this.aimArc.group);

    this.burst = new ImpactBurst(stageConfig.palette.accent, 30);
    this.root.add(this.burst.group);
  }

  public updateAim(_aimX: number, targetIndex: AnswerIndex, charge: number, dt: number, elapsed: number): void {
    if (this.phase !== 'aim') return;
    this.activeTargetIndex = targetIndex;
    const target = this.targets[targetIndex];
    const targetX = THREE.MathUtils.clamp(target.hitPosition.x * 0.42, -1.8, 1.8);
    this.ctx.athlete.root.position.x = THREE.MathUtils.damp(this.ctx.athlete.root.position.x, targetX, 8, dt);
    this.ctx.athlete.setPose('bowl-aim', charge);

    this.startPos.set(this.ctx.athlete.root.position.x + 0.42, 0.42, 4.65 + charge * 0.45);
    this.ball.position.copy(this.startPos);

    // Subtle bowling hook curve right along the lane floor
    const hook = targetIndex === 0 ? -0.9 : targetIndex === 2 ? 0.9 : 0.4;
    this.aimArc.updateArc(this.startPos, target.hitPosition, 0.06, hook, elapsed, true);
  }

  public triggerAction(targetIndex: AnswerIndex, _charge: number): void {
    if (this.phase !== 'aim') return;
    this.activeTargetIndex = targetIndex;
    this.endPos.copy(this.targets[targetIndex].hitPosition);
    this.phase = 'rolling';
    this.animT = 0;
    this.aimArc.group.visible = false;
    this.ctx.athlete.setPose('bowl-release', 0);
  }

  public update(dt: number, elapsed: number): void {
    this.particles.position.y = Math.sin(elapsed * 0.6) * 0.25;

    if (this.phase === 'rolling') {
      this.animT = Math.min(1, this.animT + dt * 1.45);
      const t = this.animT;
      const hook = this.activeTargetIndex === 0 ? -0.9 : this.activeTargetIndex === 2 ? 0.9 : 0.4;
      const x = THREE.MathUtils.lerp(this.startPos.x, this.endPos.x, t) + Math.sin(t * Math.PI) * hook;
      const z = THREE.MathUtils.lerp(this.startPos.z, this.endPos.z, t);
      this.ball.position.set(x, 0.38, z);
      this.ball.rotation.x -= dt * 19;

      if (this.animT >= 1) {
        this.phase = 'scattered';
        // Explode all 6 pins in the struck cluster!
        this.pinClusters[this.activeTargetIndex].forEach((p, i) => {
          p.active = true;
          const spread = (i - 2.5) * 1.4 + (Math.random() - 0.5) * 1.6;
          p.vel.set(spread, 3.8 + Math.random() * 2.8, -5.5 - Math.random() * 3.5);
          p.rotVel.set((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 14);
        });
        this.burst.trigger(this.endPos);
        this.ctx.onImpactCallback(this.activeTargetIndex);
      }
    } else if (this.phase === 'scattered') {
      // Continue ball rolling into pit + pin tumble physics
      this.ball.position.z -= dt * 8;
      this.ball.rotation.x -= dt * 16;
      this.pinClusters[this.activeTargetIndex].forEach((p) => {
        if (!p.active) return;
        p.vel.y -= 15 * dt;
        p.mesh.position.addScaledVector(p.vel, dt);
        p.mesh.rotation.x += p.rotVel.x * dt;
        p.mesh.rotation.y += p.rotVel.y * dt;
        p.mesh.rotation.z += p.rotVel.z * dt;
        if (p.mesh.position.y < 0.18) {
          p.mesh.position.y = 0.18;
          p.vel.y *= -0.35;
          p.vel.x *= 0.82;
          p.vel.z *= 0.82;
          p.rotVel.multiplyScalar(0.85);
        }
      });
    }

    this.burst.update(dt);
  }

  public showFeedback(selectedIndex: AnswerIndex, correctIndex: AnswerIndex): void {
    applyTargetFeedbackColors(this.targets, selectedIndex, correctIndex);
    if (selectedIndex === correctIndex) {
      this.ctx.athlete.setPose('celebrate', 0);
      this.burst.trigger(this.targets[correctIndex].hitPosition, '#22C55E');
    }
  }

  public dispose(): void {
    this.ctx.athlete.clearHands();
    disposeObject3D(this.root);
  }
}
