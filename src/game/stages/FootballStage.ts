import * as THREE from 'three';
import { AnswerIndex } from '../GameState';
import { createSoccerBallTexture, createTargetFaceTexture } from '../ProceduralTextures';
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

export class FootballStage implements SportsStageController {
  public readonly root = new THREE.Group();
  public readonly targets: [TargetHandle, TargetHandle, TargetHandle];
  public readonly cameraPreset = {
    position: new THREE.Vector3(0, 3.8, 12.2),
    lookAt: new THREE.Vector3(0, 2.2, -13),
    fov: 50,
  };

  private ctx: StageContext;
  private aimArc: AimTrajectoryArc;
  private burst: ImpactBurst;
  private ball: THREE.Mesh;
  private keeper = new THREE.Group();
  private particles: THREE.Points;

  private phase: 'aim' | 'runup' | 'flight' | 'landed' = 'aim';
  private animT = 0;
  private activeTargetIndex: AnswerIndex = 1;
  private startPos = new THREE.Vector3(0, 0.36, 3.2);
  private endPos = new THREE.Vector3();
  private curveSign = 0;

  constructor(ctx: StageContext) {
    this.ctx = ctx;
    const { stageConfig, maxAnisotropy, athlete } = ctx;

    const { group: runway, particles } = buildPerspectiveRunway(stageConfig, 'pitch', maxAnisotropy, 18, 44);
    this.particles = particles;
    this.root.add(runway);

    // Full 3D Championship Football Goalpost with Crossbar, Stanchions, and Net Mesh
    const goalGroup = new THREE.Group();
    goalGroup.position.set(0, 0, -15.5);
    const postMat = new THREE.MeshStandardMaterial({ color: '#F8FAFC', roughness: 0.25, metalness: 0.65 });
    const goalW = 12.4;
    const goalH = 4.6;
    const goalD = 2.8;

    const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, goalH, 14), postMat);
    postL.position.set(-goalW / 2, goalH / 2, 0);
    postL.castShadow = true;
    const postR = postL.clone();
    postR.position.x = goalW / 2;
    const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, goalW + 0.28, 14), postMat);
    crossbar.rotation.z = Math.PI / 2;
    crossbar.position.set(0, goalH, 0);
    crossbar.castShadow = true;

    // Rear support stanchions
    const backPostL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, goalH, 10), postMat);
    backPostL.position.set(-goalW / 2, goalH / 2, -goalD);
    const backPostR = backPostL.clone();
    backPostR.position.x = goalW / 2;
    const topL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, goalD, 10), postMat);
    topL.rotation.x = Math.PI / 2;
    topL.position.set(-goalW / 2, goalH, -goalD / 2);
    const topR = topL.clone();
    topR.position.x = goalW / 2;

    // Translucent wireframe net back & sides
    const netMat = new THREE.MeshBasicMaterial({
      color: '#CBD5E1',
      wireframe: true,
      transparent: true,
      opacity: 0.35,
    });
    const backNet = new THREE.Mesh(new THREE.PlaneGeometry(goalW, goalH, 18, 8), netMat);
    backNet.position.set(0, goalH / 2, -goalD);
    const roofNet = new THREE.Mesh(new THREE.PlaneGeometry(goalW, goalD, 18, 4), netMat);
    roofNet.rotation.x = Math.PI / 2;
    roofNet.position.set(0, goalH, -goalD / 2);
    goalGroup.add(postL, postR, crossbar, backPostL, backPostR, topL, topR, backNet, roofNet);
    this.root.add(goalGroup);

    // Stylized Kinetic Goalkeeper silhouette defending the line
    const kMat = new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.45, metalness: 0.35 });
    const kAccent = new THREE.MeshStandardMaterial({
      color: '#F59E0B',
      emissive: new THREE.Color('#F59E0B'),
      emissiveIntensity: 0.45,
      roughness: 0.3,
    });
    const kTorso = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.0, 0.38), kAccent);
    kTorso.position.y = 1.4;
    const kHead = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 12), kMat);
    kHead.position.y = 2.12;
    const kArms = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.22, 0.22), kMat);
    kArms.position.y = 1.65;
    const kLegs = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.9, 0.3), kMat);
    kLegs.position.y = 0.45;
    this.keeper.add(kTorso, kHead, kArms, kLegs);
    this.keeper.position.set(0, 0, -14.2);
    this.root.add(this.keeper);

    // 3 Glowing Goal Target Windows (Top-Left A, Top-Center B, Top-Right C)
    const letters: Array<'A' | 'B' | 'C'> = ['A', 'B', 'C'];
    const targetPos: Array<[number, number]> = [
      [-4.1, 2.75],
      [0, 3.15],
      [4.1, 2.75],
    ];
    const createdTargets: TargetHandle[] = targetPos.map(([x, y], idx) => {
      const targetIndex = idx as AnswerIndex;
      const tGroup = new THREE.Group();
      tGroup.position.set(x, y, -15.35);

      const faceTex = createTargetFaceTexture(letters[idx], stageConfig.palette.accent, 'badge', maxAnisotropy);
      const disc = new THREE.Mesh(
        new THREE.CircleGeometry(1.18, 28),
        new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.35, transparent: true, opacity: 0.92 }),
      );
      tGroup.add(disc);

      const accentRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.26, 0.09, 12, 32),
        new THREE.MeshStandardMaterial({
          color: stageConfig.palette.accent,
          emissive: new THREE.Color(stageConfig.palette.accent),
          emissiveIntensity: 0.95,
          roughness: 0.2,
        }),
      );
      tGroup.add(accentRing);

      const collider = createTargetCollider(3.4, 3.4, 1.4, targetIndex);
      tGroup.add(collider);
      this.root.add(tGroup);

      return {
        index: targetIndex,
        group: tGroup,
        hitPosition: new THREE.Vector3(x, y, -15.25),
        labelAnchor: new THREE.Vector3(x, y + 1.95, -15.35),
        collider,
        accentRing,
        baseScale: 1,
      };
    });
    this.targets = createdTargets as [TargetHandle, TargetHandle, TargetHandle];

    // Paneled Soccer Ball on penalty spot
    const ballTex = createSoccerBallTexture(maxAnisotropy);
    this.ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 24, 20),
      new THREE.MeshStandardMaterial({ map: ballTex, roughness: 0.38, metalness: 0.08 }),
    );
    this.ball.position.copy(this.startPos);
    this.ball.castShadow = true;
    this.root.add(this.ball);

    athlete.root.position.set(-0.6, 0, 5.8);
    athlete.root.rotation.set(0, 0, 0);
    athlete.clearHands();
    athlete.setPose('kick-aim', 0);

    this.aimArc = new AimTrajectoryArc(stageConfig.palette.accent);
    this.root.add(this.aimArc.group);

    this.burst = new ImpactBurst(stageConfig.palette.accent, 28);
    this.root.add(this.burst.group);
  }

  public updateAim(_aimX: number, targetIndex: AnswerIndex, charge: number, dt: number, elapsed: number): void {
    if (this.phase !== 'aim') return;
    this.activeTargetIndex = targetIndex;
    const target = this.targets[targetIndex];
    const angle = Math.atan2(this.ctx.athlete.root.position.x - target.hitPosition.x, this.ctx.athlete.root.position.z - target.hitPosition.z);
    this.ctx.athlete.root.rotation.y = THREE.MathUtils.damp(this.ctx.athlete.root.rotation.y, angle, 9, dt);
    this.ctx.athlete.setPose('kick-aim', charge);

    const curve = targetIndex === 0 ? -1.4 : targetIndex === 2 ? 1.4 : 0.45;
    this.aimArc.updateArc(this.startPos, target.hitPosition, 2.35, curve, elapsed, true);
  }

  public triggerAction(targetIndex: AnswerIndex, _charge: number): void {
    if (this.phase !== 'aim') return;
    this.activeTargetIndex = targetIndex;
    this.endPos.copy(this.targets[targetIndex].hitPosition);
    this.curveSign = targetIndex === 0 ? -1.55 : targetIndex === 2 ? 1.55 : 0.55;
    this.phase = 'runup';
    this.animT = 0;
    this.aimArc.group.visible = false;
  }

  public update(dt: number, elapsed: number): void {
    this.particles.position.y = Math.sin(elapsed * 0.6) * 0.3;

    if (this.phase === 'aim') {
      this.keeper.position.x = Math.sin(elapsed * 2.1) * 1.4;
    }

    this.targets.forEach((t, i) => {
      const s = i === this.activeTargetIndex && this.phase === 'aim' ? 1.09 : 1.0;
      t.group.scale.setScalar(THREE.MathUtils.damp(t.group.scale.x, s, 9, dt));
    });

    if (this.phase === 'runup') {
      this.animT = Math.min(1, this.animT + dt * 4.4);
      this.ctx.athlete.root.position.z = THREE.MathUtils.lerp(5.8, 3.85, this.animT);
      this.ctx.athlete.root.position.x = THREE.MathUtils.lerp(-0.6, -0.15, this.animT);
      if (this.animT >= 1) {
        this.ctx.athlete.setPose('kick-strike', 0);
        this.phase = 'flight';
        this.animT = 0;
      }
    } else if (this.phase === 'flight') {
      this.animT = Math.min(1, this.animT + dt * 1.75);
      const t = this.animT;
      const x = THREE.MathUtils.lerp(this.startPos.x, this.endPos.x, t) + Math.sin(t * Math.PI) * this.curveSign;
      const y = THREE.MathUtils.lerp(this.startPos.y, this.endPos.y, t) + Math.sin(t * Math.PI) * 2.4;
      const z = THREE.MathUtils.lerp(this.startPos.z, this.endPos.z, t);
      this.ball.position.set(x, y, z);
      this.ball.rotation.x -= dt * 16;
      this.ball.rotation.y += dt * 12;

      // Keeper dives dramatically opposite so the ball rockets cleanly into the chosen corner
      const diveDir = this.activeTargetIndex === 0 ? 1 : -1;
      this.keeper.position.x = THREE.MathUtils.damp(this.keeper.position.x, diveDir * 2.5, 4, dt);
      this.keeper.rotation.z = THREE.MathUtils.damp(this.keeper.rotation.z, -diveDir * 0.85, 5, dt);

      if (this.animT >= 1) {
        this.phase = 'landed';
        this.burst.trigger(this.endPos);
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
