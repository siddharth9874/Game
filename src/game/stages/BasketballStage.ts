import * as THREE from 'three';
import { AnswerIndex } from '../GameState';
import { createBasketballTexture, createTargetFaceTexture } from '../ProceduralTextures';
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

export class BasketballStage implements SportsStageController {
  public readonly root = new THREE.Group();
  public readonly targets: [TargetHandle, TargetHandle, TargetHandle];
  public readonly cameraPreset = {
    position: new THREE.Vector3(0, 4.6, 12.6),
    lookAt: new THREE.Vector3(0, 3.2, -11),
    fov: 52,
  };

  private ctx: StageContext;
  private aimArc: AimTrajectoryArc;
  private burst: ImpactBurst;
  private ball: THREE.Mesh;
  private nets: THREE.Mesh[] = [];
  private particles: THREE.Points;

  private phase: 'aim' | 'flight' | 'swish' | 'done' = 'aim';
  private animT = 0;
  private activeTargetIndex: AnswerIndex = 1;
  private startPos = new THREE.Vector3(0, 2.35, 4.6);
  private rimPos = new THREE.Vector3();

  constructor(ctx: StageContext) {
    this.ctx = ctx;
    const { stageConfig, maxAnisotropy, athlete } = ctx;

    const { group: runway, particles } = buildPerspectiveRunway(stageConfig, 'hardwood', maxAnisotropy, 17, 42);
    this.particles = particles;
    this.root.add(runway);

    // 3 Elevated Pro Glass Backboard Basketball Hoops arranged across the arc
    const letters: Array<'A' | 'B' | 'C'> = ['A', 'B', 'C'];
    const hoopCoords: Array<[number, number, number]> = [
      [-5.1, -13.5, 0.24],
      [0, -15.2, 0],
      [5.1, -13.5, -0.24],
    ];
    const poleMat = new THREE.MeshStandardMaterial({ color: '#1E293B', metalness: 0.78, roughness: 0.26 });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#E2E8F0',
      roughness: 0.12,
      metalness: 0.1,
      transparent: true,
      opacity: 0.36,
    });
    const netMat = new THREE.MeshBasicMaterial({
      color: '#F8FAFC',
      wireframe: true,
      transparent: true,
      opacity: 0.7,
    });

    const createdTargets: TargetHandle[] = hoopCoords.map(([x, z, rotY], idx) => {
      const targetIndex = idx as AnswerIndex;
      const tGroup = new THREE.Group();
      tGroup.position.set(x, 0, z);
      tGroup.rotation.y = rotY;

      // Grounded stanchion pole + gooseneck arm
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 4.9, 12), poleMat);
      pole.position.set(0, 2.45, -1.2);
      pole.castShadow = true;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 1.3), poleMat);
      arm.position.set(0, 4.6, -0.6);
      tGroup.add(pole, arm);

      // Tempered glass backboard + frame
      const board = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.85, 0.1), glassMat);
      board.position.set(0, 4.85, 0);
      tGroup.add(board);

      // Letter crest mounted cleanly above backboard center
      const faceTex = createTargetFaceTexture(letters[idx], stageConfig.palette.accent, 'badge', maxAnisotropy);
      const crest = new THREE.Mesh(
        new THREE.CircleGeometry(0.68, 24),
        new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.3 }),
      );
      crest.position.set(0, 4.95, 0.08);
      tGroup.add(crest);

      // Rim (Torus) — doubles as glowing accentRing
      const accentRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.76, 0.08, 12, 32),
        new THREE.MeshStandardMaterial({
          color: '#F97316',
          emissive: new THREE.Color('#EA580C'),
          emissiveIntensity: 0.85,
          roughness: 0.25,
          metalness: 0.55,
        }),
      );
      accentRing.rotation.x = Math.PI / 2;
      accentRing.position.set(0, 4.0, 0.92);
      tGroup.add(accentRing);

      // Tapered hoop net
      const net = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.44, 1.05, 14, 4, true), netMat);
      net.position.set(0, 3.45, 0.92);
      tGroup.add(net);
      this.nets.push(net);

      const collider = createTargetCollider(3.4, 3.6, 2.2, targetIndex);
      collider.position.set(0, 4.4, 0.6);
      tGroup.add(collider);

      this.root.add(tGroup);
      const worldRim = new THREE.Vector3(0, 4.0, 0.92).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY).add(new THREE.Vector3(x, 0, z));

      return {
        index: targetIndex,
        group: tGroup,
        hitPosition: worldRim,
        labelAnchor: new THREE.Vector3(x, 6.45, z),
        collider,
        accentRing,
        baseScale: 1,
      };
    });
    this.targets = createdTargets as [TargetHandle, TargetHandle, TargetHandle];

    // Textured Basketball
    const bTex = createBasketballTexture(maxAnisotropy);
    this.ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.38, 22, 18),
      new THREE.MeshStandardMaterial({ map: bTex, roughness: 0.58, metalness: 0.05 }),
    );
    this.ball.position.copy(this.startPos);
    this.ball.castShadow = true;
    this.root.add(this.ball);

    athlete.root.position.set(0, 0, 5.4);
    athlete.root.rotation.set(0, 0, 0);
    athlete.clearHands();
    athlete.setPose('hoops-aim', 0);

    this.aimArc = new AimTrajectoryArc(stageConfig.palette.accent);
    this.root.add(this.aimArc.group);

    this.burst = new ImpactBurst('#F97316', 26);
    this.root.add(this.burst.group);
  }

  public updateAim(_aimX: number, targetIndex: AnswerIndex, charge: number, dt: number, elapsed: number): void {
    if (this.phase !== 'aim') return;
    this.activeTargetIndex = targetIndex;
    const target = this.targets[targetIndex];
    const angle = Math.atan2(this.ctx.athlete.root.position.x - target.hitPosition.x, this.ctx.athlete.root.position.z - target.hitPosition.z);
    this.ctx.athlete.root.rotation.y = THREE.MathUtils.damp(this.ctx.athlete.root.rotation.y, angle, 9, dt);
    this.ctx.athlete.setPose('hoops-aim', charge);

    // Subtle dribble bounce while aiming, lifted into shooting pocket when charging
    const dribble = charge > 0.05 ? 2.18 + charge * 0.25 : 1.1 + Math.abs(Math.sin(elapsed * 5.2)) * 0.72;
    this.ball.position.set(0, dribble, 4.72);
    this.ball.rotation.x += dt * 3;
    this.startPos.set(0, 2.45, 4.72);

    this.aimArc.updateArc(this.startPos, target.hitPosition, 4.2, 0, elapsed, true);
  }

  public triggerAction(targetIndex: AnswerIndex, _charge: number): void {
    if (this.phase !== 'aim') return;
    this.activeTargetIndex = targetIndex;
    this.rimPos.copy(this.targets[targetIndex].hitPosition);
    this.startPos.set(0, 2.55, 4.72);
    this.phase = 'flight';
    this.animT = 0;
    this.aimArc.group.visible = false;
    this.ctx.athlete.setPose('hoops-shoot', 0);
  }

  public update(dt: number, elapsed: number): void {
    this.particles.position.y = Math.sin(elapsed * 0.7) * 0.3;

    this.targets.forEach((t, i) => {
      const s = i === this.activeTargetIndex && this.phase === 'aim' ? 1.06 : 1.0;
      t.group.scale.setScalar(THREE.MathUtils.damp(t.group.scale.x, s, 9, dt));
    });

    if (this.phase === 'flight') {
      this.animT = Math.min(1, this.animT + dt * 1.4);
      const t = this.animT;
      const x = THREE.MathUtils.lerp(this.startPos.x, this.rimPos.x, t);
      const y = THREE.MathUtils.lerp(this.startPos.y, this.rimPos.y + 0.15, t) + Math.sin(t * Math.PI) * 4.5;
      const z = THREE.MathUtils.lerp(this.startPos.z, this.rimPos.z, t);
      this.ball.position.set(x, y, z);
      this.ball.rotation.x -= dt * 12;

      if (this.animT >= 1) {
        this.phase = 'swish';
        this.animT = 0;
        this.burst.trigger(this.rimPos);
        this.ctx.onImpactCallback(this.activeTargetIndex);
      }
    } else if (this.phase === 'swish') {
      this.animT = Math.min(1, this.animT + dt * 2.5);
      this.ball.position.set(this.rimPos.x, THREE.MathUtils.lerp(this.rimPos.y, 0.4, this.animT), this.rimPos.z);
      // Net flare swish!
      const net = this.nets[this.activeTargetIndex];
      const swishFlare = 1 + Math.sin(this.animT * Math.PI) * 0.32;
      net.scale.set(swishFlare, 1 - Math.sin(this.animT * Math.PI) * 0.12, swishFlare);
      if (this.animT >= 1) {
        this.phase = 'done';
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
