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

export class BaseballStage implements SportsStageController {
  public readonly root = new THREE.Group();
  public readonly targets: [TargetHandle, TargetHandle, TargetHandle];
  public readonly cameraPreset = {
    position: new THREE.Vector3(0, 4.6, 12.6),
    lookAt: new THREE.Vector3(0, 3.0, -13),
    fov: 52,
  };

  private ctx: StageContext;
  private aimArc: AimTrajectoryArc;
  private burst: ImpactBurst;
  private batGroup = new THREE.Group();
  private ball: THREE.Mesh;
  private particles: THREE.Points;

  private phase: 'aim' | 'pitch' | 'homerun' | 'landed' = 'aim';
  private animT = 0;
  private activeTargetIndex: AnswerIndex = 1;
  private hitOrigin = new THREE.Vector3(0.15, 1.38, 4.6);
  private endPos = new THREE.Vector3();

  constructor(ctx: StageContext) {
    this.ctx = ctx;
    const { stageConfig, maxAnisotropy, athlete } = ctx;

    const { group: runway, particles } = buildPerspectiveRunway(stageConfig, 'diamond', maxAnisotropy, 19, 46);
    this.particles = particles;
    this.root.add(runway);

    // Home plate + Pitcher's mound + Foul poles
    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.55, 0.05, 5),
      new THREE.MeshStandardMaterial({ color: '#F8FAFC', roughness: 0.4 }),
    );
    plate.position.set(0, 0.03, 5.1);
    const mound = new THREE.Mesh(
      new THREE.CylinderGeometry(1.5, 2.2, 0.24, 24),
      new THREE.MeshStandardMaterial({ color: '#B45309', roughness: 0.9 }),
    );
    mound.position.set(0, 0.12, -5.5);
    this.root.add(plate, mound);

    // Tall bright yellow Foul Poles at left & right outfield corners
    const foulMat = new THREE.MeshStandardMaterial({
      color: '#FACC15',
      emissive: new THREE.Color('#EAB308'),
      emissiveIntensity: 0.5,
      roughness: 0.3,
    });
    [-9.2, 9.2].forEach((fx) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 9.5, 10), foulMat);
      pole.position.set(fx, 4.75, -16.5);
      this.root.add(pole);
    });

    // 3 Towering Outfield Home-Run Scoreboards (Left Field A, Center Field B, Right Field C)
    const letters: Array<'A' | 'B' | 'C'> = ['A', 'B', 'C'];
    const boards: Array<[number, number, number]> = [
      [-6.0, -16.8, 0.28],
      [0, -19.2, 0],
      [6.0, -16.8, -0.28],
    ];
    const steelMat = new THREE.MeshStandardMaterial({ color: '#1E293B', metalness: 0.78, roughness: 0.3 });

    const createdTargets: TargetHandle[] = boards.map(([x, z, rotY], idx) => {
      const targetIndex = idx as AnswerIndex;
      const tGroup = new THREE.Group();
      tGroup.position.set(x, 0, z);
      tGroup.rotation.y = rotY;

      // Outfield wall section
      const wall = new THREE.Mesh(
        new THREE.BoxGeometry(4.4, 2.4, 0.45),
        new THREE.MeshStandardMaterial({ color: '#14532D', roughness: 0.78 }),
      );
      wall.position.y = 1.2;
      tGroup.add(wall);

      // Steel gantry supports
      [-1.5, 1.5].forEach((sx) => {
        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.6, 0.24), steelMat);
        strut.position.set(sx, 2.9, -0.1);
        tGroup.add(strut);
      });

      // Illuminated Home-Run Billboard
      const faceTex = createTargetFaceTexture(letters[idx], stageConfig.palette.accent, 'billboard', maxAnisotropy);
      const billboard = new THREE.Mesh(
        new THREE.BoxGeometry(3.9, 2.75, 0.36),
        new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.3 }),
      );
      billboard.position.y = 4.25;
      billboard.castShadow = true;
      tGroup.add(billboard);

      const accentRing = new THREE.Mesh(
        new THREE.BoxGeometry(4.2, 0.24, 0.46),
        new THREE.MeshStandardMaterial({
          color: stageConfig.palette.accent,
          emissive: new THREE.Color(stageConfig.palette.accent),
          emissiveIntensity: 1.0,
        }),
      );
      accentRing.position.y = 5.75;
      tGroup.add(accentRing);

      const collider = createTargetCollider(4.6, 4.6, 1.8, targetIndex);
      collider.position.y = 4.0;
      tGroup.add(collider);

      this.root.add(tGroup);
      return {
        index: targetIndex,
        group: tGroup,
        hitPosition: new THREE.Vector3(x, 4.25, z + 0.28),
        labelAnchor: new THREE.Vector3(x, 6.75, z),
        collider,
        accentRing,
        baseScale: 1,
      };
    });
    this.targets = createdTargets as [TargetHandle, TargetHandle, TargetHandle];

    // Equip Athlete with Brushed Alloy Baseball Bat (LatheGeometry)
    athlete.root.position.set(-0.65, 0, 5.1);
    athlete.root.rotation.set(0, 0, 0);
    athlete.clearHands();

    const batPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.055, 0.02),
      new THREE.Vector2(0.032, 0.08),
      new THREE.Vector2(0.035, 0.45),
      new THREE.Vector2(0.072, 1.05),
      new THREE.Vector2(0.068, 1.24),
      new THREE.Vector2(0.0, 1.26),
    ];
    const batMesh = new THREE.Mesh(
      new THREE.LatheGeometry(batPts, 14),
      new THREE.MeshStandardMaterial({ color: '#E2E8F0', metalness: 0.82, roughness: 0.22 }),
    );
    batMesh.rotation.x = Math.PI;
    batMesh.castShadow = true;
    this.batGroup.add(batMesh);
    athlete.rightHandMount.add(this.batGroup);
    athlete.setPose('bat-aim', 0);

    // Classic White Baseball
    this.ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 16, 14),
      new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.35 }),
    );
    this.ball.position.set(0, 1.45, -5.5);
    this.ball.castShadow = true;
    this.root.add(this.ball);

    this.aimArc = new AimTrajectoryArc('#FBBF24');
    this.root.add(this.aimArc.group);

    this.burst = new ImpactBurst('#FBBF24', 32);
    this.root.add(this.burst.group);
  }

  public updateAim(_aimX: number, targetIndex: AnswerIndex, charge: number, dt: number, elapsed: number): void {
    if (this.phase !== 'aim') return;
    this.activeTargetIndex = targetIndex;
    const target = this.targets[targetIndex];
    const angle = Math.atan2(this.ctx.athlete.root.position.x - target.hitPosition.x, this.ctx.athlete.root.position.z - target.hitPosition.z);
    this.ctx.athlete.root.rotation.y = THREE.MathUtils.damp(this.ctx.athlete.root.rotation.y, angle, 9, dt);
    this.ctx.athlete.setPose('bat-aim', charge);

    this.ball.position.set(0, 1.45 + Math.sin(elapsed * 4.5) * 0.08, -5.5);
    this.aimArc.updateArc(this.hitOrigin, target.hitPosition, 6.0, 0, elapsed, true);
  }

  public triggerAction(targetIndex: AnswerIndex, _charge: number): void {
    if (this.phase !== 'aim') return;
    this.activeTargetIndex = targetIndex;
    this.endPos.copy(this.targets[targetIndex].hitPosition);
    this.phase = 'pitch';
    this.animT = 0;
    this.aimArc.group.visible = false;
  }

  public update(dt: number, elapsed: number): void {
    this.particles.position.y = Math.sin(elapsed * 0.7) * 0.3;

    if (this.phase === 'pitch') {
      this.animT = Math.min(1, this.animT + dt * 3.4);
      this.ball.position.set(
        THREE.MathUtils.lerp(0, this.hitOrigin.x, this.animT),
        THREE.MathUtils.lerp(1.45, this.hitOrigin.y, this.animT) + Math.sin(this.animT * Math.PI) * 0.35,
        THREE.MathUtils.lerp(-5.5, this.hitOrigin.z, this.animT),
      );
      if (this.animT >= 1) {
        this.ctx.athlete.setPose('bat-swing', 0);
        this.burst.trigger(this.hitOrigin, '#FFFFFF');
        this.phase = 'homerun';
        this.animT = 0;
      }
    } else if (this.phase === 'homerun') {
      this.animT = Math.min(1, this.animT + dt * 1.4);
      const t = this.animT;
      const x = THREE.MathUtils.lerp(this.hitOrigin.x, this.endPos.x, t);
      const y = THREE.MathUtils.lerp(this.hitOrigin.y, this.endPos.y, t) + Math.sin(t * Math.PI) * 6.8;
      const z = THREE.MathUtils.lerp(this.hitOrigin.z, this.endPos.z, t);
      this.ball.position.set(x, y, z);

      if (this.animT >= 1) {
        this.phase = 'landed';
        this.burst.trigger(this.endPos, '#FBBF24');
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
