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

export class TableTennisStage implements SportsStageController {
  public readonly root = new THREE.Group();
  public readonly targets: [TargetHandle, TargetHandle, TargetHandle];
  public readonly cameraPreset = {
    position: new THREE.Vector3(0, 5.2, 11.4),
    lookAt: new THREE.Vector3(0, 1.8, -5.5),
    fov: 48,
  };

  private ctx: StageContext;
  private aimArc: AimTrajectoryArc;
  private burst: ImpactBurst;
  private paddleGroup = new THREE.Group();
  private ball: THREE.Mesh;
  private particles: THREE.Points;

  private phase: 'aim' | 'incoming' | 'return' | 'landed' = 'aim';
  private animT = 0;
  private activeTargetIndex: AnswerIndex = 1;
  private tableY = 1.6;
  private strikePos = new THREE.Vector3(0.32, 2.05, 3.35);
  private endPos = new THREE.Vector3();

  constructor(ctx: StageContext) {
    this.ctx = ctx;
    const { stageConfig, maxAnisotropy, athlete } = ctx;

    // Dark perspective arena deck underneath the monumental suspended ping-pong table
    const { group: runway, particles } = buildPerspectiveRunway(stageConfig, 'table', maxAnisotropy, 18, 40);
    runway.position.y = -0.35;
    this.particles = particles;
    this.root.add(runway);

    // Oversized Monumental Table Tennis Arena Table (centered at z = -4.2, elevated at y = 1.6)
    const tableGroup = new THREE.Group();
    tableGroup.position.set(0, 0, -4.2);

    const tableW = 12.6;
    const tableL = 16.4;
    const topSlab = new THREE.Mesh(
      new THREE.BoxGeometry(tableW, 0.24, tableL),
      new THREE.MeshPhysicalMaterial({ color: '#1E3A8A', roughness: 0.22, metalness: 0.15, clearcoat: 0.8 }),
    );
    topSlab.position.y = this.tableY - 0.12;
    topSlab.receiveShadow = true;
    topSlab.castShadow = true;
    tableGroup.add(topSlab);

    // Crisp white table edge lines & centerline
    const lineMat = new THREE.MeshBasicMaterial({ color: '#F8FAFC' });
    const centerLine = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, tableL - 0.2), lineMat);
    centerLine.position.y = this.tableY + 0.01;
    const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, tableL), lineMat);
    sideL.position.set(-tableW / 2 + 0.15, this.tableY + 0.01, 0);
    const sideR = sideL.clone();
    sideR.position.x = tableW / 2 - 0.15;
    const endNear = new THREE.Mesh(new THREE.BoxGeometry(tableW, 0.02, 0.14), lineMat);
    endNear.position.set(0, this.tableY + 0.01, tableL / 2 - 0.15);
    const endFar = endNear.clone();
    endFar.position.z = -tableL / 2 + 0.15;
    tableGroup.add(centerLine, sideL, sideR, endNear, endFar);

    // Structural table legs grounded onto the arena deck
    const legMat = new THREE.MeshStandardMaterial({ color: '#0F172A', metalness: 0.75, roughness: 0.28 });
    [
      [-5.2, -6.2],
      [5.2, -6.2],
      [-5.2, 6.2],
      [5.2, 6.2],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.32, this.tableY + 0.3, 0.32), legMat);
      leg.position.set(lx, (this.tableY - 0.35) / 2, lz);
      tableGroup.add(leg);
    });

    // Taut Table Tennis Net across the table midpoint
    const netFrame = new THREE.Mesh(
      new THREE.BoxGeometry(tableW + 0.8, 0.08, 0.08),
      new THREE.MeshBasicMaterial({ color: '#FFFFFF' }),
    );
    netFrame.position.set(0, this.tableY + 0.75, 0);
    const netMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(tableW + 0.6, 0.72, 26, 4),
      new THREE.MeshBasicMaterial({ color: '#CBD5E1', wireframe: true, transparent: true, opacity: 0.55 }),
    );
    netMesh.position.set(0, this.tableY + 0.38, 0);
    tableGroup.add(netFrame, netMesh);
    this.root.add(tableGroup);

    // 3 Glowing Paddle-Target Zones on the far half of the table
    const letters: Array<'A' | 'B' | 'C'> = ['A', 'B', 'C'];
    const xs = [-3.9, 0, 3.9];
    const createdTargets: TargetHandle[] = xs.map((x, idx) => {
      const targetIndex = idx as AnswerIndex;
      const tGroup = new THREE.Group();
      tGroup.position.set(x, this.tableY + 0.03, -9.6);

      const faceTex = createTargetFaceTexture(letters[idx], stageConfig.palette.accent, 'badge', maxAnisotropy);
      const disc = new THREE.Mesh(
        new THREE.CircleGeometry(1.45, 28),
        new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.3 }),
      );
      disc.rotation.x = -Math.PI / 2;
      disc.position.y = 0.01;
      tGroup.add(disc);

      const accentRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.52, 0.09, 12, 32),
        new THREE.MeshStandardMaterial({
          color: stageConfig.palette.accent,
          emissive: new THREE.Color(stageConfig.palette.accent),
          emissiveIntensity: 0.95,
        }),
      );
      accentRing.rotation.x = Math.PI / 2;
      accentRing.position.y = 0.05;
      tGroup.add(accentRing);

      const collider = createTargetCollider(3.5, 2.8, 3.5, targetIndex);
      collider.position.y = 1.0;
      tGroup.add(collider);

      this.root.add(tGroup);
      return {
        index: targetIndex,
        group: tGroup,
        hitPosition: new THREE.Vector3(x, this.tableY + 0.14, -9.6),
        labelAnchor: new THREE.Vector3(x, this.tableY + 2.35, -9.6),
        collider,
        accentRing,
        baseScale: 1,
      };
    });
    this.targets = createdTargets as [TargetHandle, TargetHandle, TargetHandle];

    // Equip Athlete with Red/Black Ping-Pong Paddle
    athlete.root.position.set(0, 0, 5.1);
    athlete.root.rotation.set(0, 0, 0);
    athlete.clearHands();

    const pHandle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.044, 0.28, 8),
      new THREE.MeshStandardMaterial({ color: '#D97706', roughness: 0.65 }),
    );
    pHandle.position.y = -0.12;
    const pBlade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.26, 0.05, 18),
      new THREE.MeshStandardMaterial({ color: '#E11D48', roughness: 0.45 }),
    );
    pBlade.rotation.x = Math.PI / 2;
    pBlade.position.y = -0.45;
    this.paddleGroup.add(pHandle, pBlade);
    athlete.rightHandMount.add(this.paddleGroup);
    athlete.setPose('racket-aim', 0);

    // Crisp White Ping-Pong Ball
    this.ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 16, 14),
      new THREE.MeshStandardMaterial({ color: '#FFFFFF', emissive: new THREE.Color('#FFF7ED'), emissiveIntensity: 0.35, roughness: 0.2 }),
    );
    this.ball.position.set(0, this.tableY + 0.75, -9.2);
    this.root.add(this.ball);

    this.aimArc = new AimTrajectoryArc('#FB7185');
    this.root.add(this.aimArc.group);

    this.burst = new ImpactBurst('#FB7185', 26);
    this.root.add(this.burst.group);
  }

  public updateAim(_aimX: number, targetIndex: AnswerIndex, charge: number, dt: number, elapsed: number): void {
    if (this.phase !== 'aim') return;
    this.activeTargetIndex = targetIndex;
    const target = this.targets[targetIndex];
    const angle = Math.atan2(this.ctx.athlete.root.position.x - target.hitPosition.x, this.ctx.athlete.root.position.z - target.hitPosition.z);
    this.ctx.athlete.root.rotation.y = THREE.MathUtils.damp(this.ctx.athlete.root.rotation.y, angle, 10, dt);
    this.ctx.athlete.setPose('racket-aim', charge);

    this.ball.position.set(0, this.tableY + 0.65 + Math.abs(Math.sin(elapsed * 6.5)) * 0.55, -8.5);
    this.aimArc.updateArc(this.strikePos, target.hitPosition, 2.0, 0, elapsed, true);
  }

  public triggerAction(targetIndex: AnswerIndex, _charge: number): void {
    if (this.phase !== 'aim') return;
    this.activeTargetIndex = targetIndex;
    this.endPos.copy(this.targets[targetIndex].hitPosition);
    this.phase = 'incoming';
    this.animT = 0;
    this.aimArc.group.visible = false;
  }

  public update(dt: number, elapsed: number): void {
    this.particles.position.y = Math.sin(elapsed * 0.7) * 0.25;

    if (this.phase === 'incoming') {
      // Fast rally serve crossing the net, bouncing on near side right into the paddle!
      this.animT = Math.min(1, this.animT + dt * 3.1);
      const t = this.animT;
      const z = THREE.MathUtils.lerp(-8.5, this.strikePos.z, t);
      const x = THREE.MathUtils.lerp(0, this.strikePos.x, t);
      const y =
        t < 0.7
          ? this.tableY + 0.16 + Math.sin((t / 0.7) * Math.PI) * 1.45
          : THREE.MathUtils.lerp(this.tableY + 0.16, this.strikePos.y, (t - 0.7) / 0.3);
      this.ball.position.set(x, y, z);

      if (this.animT >= 1) {
        this.ctx.athlete.setPose('racket-smash', 0);
        this.burst.trigger(this.strikePos, '#FFFFFF');
        this.phase = 'return';
        this.animT = 0;
      }
    } else if (this.phase === 'return') {
      this.animT = Math.min(1, this.animT + dt * 2.55);
      const t = this.animT;
      const x = THREE.MathUtils.lerp(this.strikePos.x, this.endPos.x, t);
      const y = THREE.MathUtils.lerp(this.strikePos.y, this.endPos.y, t) + Math.sin(t * Math.PI) * 1.85;
      const z = THREE.MathUtils.lerp(this.strikePos.z, this.endPos.z, t);
      this.ball.position.set(x, y, z);

      if (this.animT >= 1) {
        this.phase = 'landed';
        this.animT = 0;
        this.burst.trigger(this.endPos);
        this.ctx.onImpactCallback(this.activeTargetIndex);
      }
    } else if (this.phase === 'landed') {
      this.animT = Math.min(1, this.animT + dt * 2.6);
      this.ball.position.z = this.endPos.z - this.animT * 3.8;
      this.ball.position.y = this.tableY + 0.16 + Math.sin(this.animT * Math.PI) * 1.2;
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
