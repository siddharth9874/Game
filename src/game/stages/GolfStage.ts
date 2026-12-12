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

export class GolfStage implements SportsStageController {
  public readonly root = new THREE.Group();
  public readonly targets: [TargetHandle, TargetHandle, TargetHandle];
  public readonly cameraPreset = {
    position: new THREE.Vector3(0, 5.1, 12.8),
    lookAt: new THREE.Vector3(0, 1.0, -11),
    fov: 50,
  };

  private ctx: StageContext;
  private aimArc: AimTrajectoryArc;
  private burst: ImpactBurst;
  private clubGroup = new THREE.Group();
  private ball: THREE.Mesh;
  private flags: THREE.Mesh[] = [];
  private particles: THREE.Points;

  private phase: 'aim' | 'chip' | 'roll' | 'sunk' = 'aim';
  private animT = 0;
  private activeTargetIndex: AnswerIndex = 1;
  private startPos = new THREE.Vector3(0.35, 0.14, 4.7);
  private landingPos = new THREE.Vector3();
  private cupPos = new THREE.Vector3();

  constructor(ctx: StageContext) {
    this.ctx = ctx;
    const { stageConfig, maxAnisotropy, athlete } = ctx;

    const { group: runway, particles } = buildPerspectiveRunway(stageConfig, 'green', maxAnisotropy, 18, 46);
    this.particles = particles;
    this.root.add(runway);

    // Sculpted Sand Bunkers framing the putting green
    const sandMat = new THREE.MeshStandardMaterial({ color: '#FDE68A', roughness: 0.95 });
    const bunkerL = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.9, 0.08, 24), sandMat);
    bunkerL.scale.set(1.0, 1, 1.8);
    bunkerL.position.set(-6.4, 0.03, -6.5);
    const bunkerR = bunkerL.clone();
    bunkerR.position.set(6.4, 0.03, -8.5);
    this.root.add(bunkerL, bunkerR);

    // Elevated putting green terrace
    const greenTerrace = new THREE.Mesh(
      new THREE.CylinderGeometry(8.5, 9.2, 0.14, 36),
      new THREE.MeshStandardMaterial({ color: '#10B981', roughness: 0.72 }),
    );
    greenTerrace.scale.set(1.0, 1, 0.78);
    greenTerrace.position.set(0, 0.06, -15.5);
    greenTerrace.receiveShadow = true;
    this.root.add(greenTerrace);

    // 3 Golf Target Cups with Flagsticks & Pennants
    const letters: Array<'A' | 'B' | 'C'> = ['A', 'B', 'C'];
    const holePositions: Array<[number, number]> = [
      [-4.6, -14.8],
      [0, -17.2],
      [4.6, -14.8],
    ];
    const poleMat = new THREE.MeshStandardMaterial({ color: '#F8FAFC', metalness: 0.6, roughness: 0.25 });

    const createdTargets: TargetHandle[] = holePositions.map(([x, z], idx) => {
      const targetIndex = idx as AnswerIndex;
      const tGroup = new THREE.Group();
      tGroup.position.set(x, 0.13, z);

      // Dark recessed golf cup + glowing rim collar
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.46, 0.46, 0.05, 22),
        new THREE.MeshBasicMaterial({ color: '#050508' }),
      );
      cup.position.y = 0.02;
      tGroup.add(cup);

      const accentRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.92, 0.08, 12, 32),
        new THREE.MeshStandardMaterial({
          color: stageConfig.palette.accent,
          emissive: new THREE.Color(stageConfig.palette.accent),
          emissiveIntensity: 0.9,
        }),
      );
      accentRing.rotation.x = Math.PI / 2;
      accentRing.position.y = 0.06;
      tGroup.add(accentRing);

      // Tall flagstick + waving flag pennant + letter emblem
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 3.6, 8), poleMat);
      stick.position.set(0, 1.8, 0);
      stick.castShadow = true;
      tGroup.add(stick);

      const flagMat = new THREE.MeshStandardMaterial({
        color: idx === 0 ? '#E61E16' : idx === 1 ? '#FACC15' : '#38BDF8',
        roughness: 0.45,
        side: THREE.DoubleSide,
      });
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.65, 6, 1), flagMat);
      flag.position.set(0.58, 3.2, 0);
      tGroup.add(flag);
      this.flags.push(flag);

      const faceTex = createTargetFaceTexture(letters[idx], stageConfig.palette.accent, 'badge', maxAnisotropy);
      const emblem = new THREE.Mesh(
        new THREE.CircleGeometry(0.62, 24),
        new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.3 }),
      );
      emblem.position.set(0, 2.1, 0.06);
      tGroup.add(emblem);

      const collider = createTargetCollider(3.8, 4.0, 3.8, targetIndex);
      collider.position.y = 1.8;
      tGroup.add(collider);

      this.root.add(tGroup);
      return {
        index: targetIndex,
        group: tGroup,
        hitPosition: new THREE.Vector3(x, 0.18, z),
        labelAnchor: new THREE.Vector3(x, 4.35, z),
        collider,
        accentRing,
        baseScale: 1,
      };
    });
    this.targets = createdTargets as [TargetHandle, TargetHandle, TargetHandle];

    // Equip Athlete with Golf Club (Titanium Shaft + Forged Clubhead)
    athlete.root.position.set(-0.4, 0, 5.0);
    athlete.root.rotation.set(0, 0, 0);
    athlete.clearHands();

    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.024, 1.35, 8),
      new THREE.MeshStandardMaterial({ color: '#CBD5E1', metalness: 0.9, roughness: 0.2 }),
    );
    shaft.position.y = -0.58;
    const head = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.14, 0.16),
      new THREE.MeshStandardMaterial({ color: '#1E293B', metalness: 0.85, roughness: 0.22 }),
    );
    head.position.set(0.08, -1.24, 0);
    this.clubGroup.add(shaft, head);
    athlete.rightHandMount.add(this.clubGroup);
    athlete.setPose('golf-aim', 0);

    // Crisp White Golf Ball on Tee
    this.ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 16, 14),
      new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.25, metalness: 0.05 }),
    );
    this.ball.position.copy(this.startPos);
    this.ball.castShadow = true;
    this.root.add(this.ball);

    this.aimArc = new AimTrajectoryArc(stageConfig.palette.accent);
    this.root.add(this.aimArc.group);

    this.burst = new ImpactBurst('#34D399', 26);
    this.root.add(this.burst.group);
  }

  public updateAim(_aimX: number, targetIndex: AnswerIndex, charge: number, dt: number, elapsed: number): void {
    if (this.phase !== 'aim') return;
    this.activeTargetIndex = targetIndex;
    const target = this.targets[targetIndex];
    const angle = Math.atan2(this.ctx.athlete.root.position.x - target.hitPosition.x, this.ctx.athlete.root.position.z - target.hitPosition.z);
    this.ctx.athlete.root.rotation.y = THREE.MathUtils.damp(this.ctx.athlete.root.rotation.y, angle, 9, dt);
    this.ctx.athlete.setPose('golf-aim', charge);

    this.aimArc.updateArc(this.startPos, target.hitPosition, 3.2, 0, elapsed, true);
  }

  public triggerAction(targetIndex: AnswerIndex, _charge: number): void {
    if (this.phase !== 'aim') return;
    this.activeTargetIndex = targetIndex;
    this.cupPos.copy(this.targets[targetIndex].hitPosition);
    // Chip lands short on green, then rolls cleanly into the cup!
    this.landingPos.lerpVectors(this.startPos, this.cupPos, 0.72);
    this.landingPos.y = 0.24;
    this.phase = 'chip';
    this.animT = 0;
    this.aimArc.group.visible = false;
    this.ctx.athlete.setPose('golf-swing', 0);
  }

  public update(dt: number, elapsed: number): void {
    this.particles.position.y = Math.sin(elapsed * 0.65) * 0.25;
    this.flags.forEach((f, idx) => {
      f.rotation.y = Math.sin(elapsed * 5 + idx) * 0.24;
    });

    if (this.phase === 'chip') {
      this.animT = Math.min(1, this.animT + dt * 1.75);
      const t = this.animT;
      const x = THREE.MathUtils.lerp(this.startPos.x, this.landingPos.x, t);
      const y = THREE.MathUtils.lerp(this.startPos.y, this.landingPos.y, t) + Math.sin(t * Math.PI) * 3.8;
      const z = THREE.MathUtils.lerp(this.startPos.z, this.landingPos.z, t);
      this.ball.position.set(x, y, z);
      if (this.animT >= 1) {
        this.phase = 'roll';
        this.animT = 0;
      }
    } else if (this.phase === 'roll') {
      this.animT = Math.min(1, this.animT + dt * 1.9);
      const ease = 1 - Math.pow(1 - this.animT, 2);
      const x = THREE.MathUtils.lerp(this.landingPos.x, this.cupPos.x, ease);
      const z = THREE.MathUtils.lerp(this.landingPos.z, this.cupPos.z, ease);
      const hop = this.animT < 0.3 ? Math.sin((this.animT / 0.3) * Math.PI) * 0.35 : 0;
      this.ball.position.set(x, 0.24 + hop, z);
      this.ball.rotation.x -= dt * 14;

      if (this.animT >= 1) {
        this.phase = 'sunk';
        this.ball.position.y = 0.05; // Drops cleanly into cup!
        this.burst.trigger(this.cupPos);
        this.ctx.onImpactCallback(this.activeTargetIndex);
      }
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
