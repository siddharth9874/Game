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

export class TennisStage implements SportsStageController {
  public readonly root = new THREE.Group();
  public readonly targets: [TargetHandle, TargetHandle, TargetHandle];
  public readonly cameraPreset = {
    position: new THREE.Vector3(0, 5.2, 13.0),
    lookAt: new THREE.Vector3(0, 1.4, -10),
    fov: 50,
  };

  private ctx: StageContext;
  private aimArc: AimTrajectoryArc;
  private burst: ImpactBurst;
  private racketGroup = new THREE.Group();
  private ball: THREE.Mesh;
  private particles: THREE.Points;

  private phase: 'aim' | 'toss' | 'flight' | 'bounced' = 'aim';
  private animT = 0;
  private activeTargetIndex: AnswerIndex = 1;
  private strikePos = new THREE.Vector3(0.45, 2.35, 4.9);
  private endPos = new THREE.Vector3();

  constructor(ctx: StageContext) {
    this.ctx = ctx;
    const { stageConfig, maxAnisotropy, athlete } = ctx;

    const { group: runway, particles } = buildPerspectiveRunway(stageConfig, 'tennis', maxAnisotropy, 17, 44);
    this.particles = particles;
    this.root.add(runway);

    // Center Tennis Net + Posts + Top Tape
    const netZ = -4.2;
    const postMat = new THREE.MeshStandardMaterial({ color: '#0F172A', metalness: 0.75, roughness: 0.28 });
    const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.5, 10), postMat);
    postL.position.set(-8.6, 0.75, netZ);
    const postR = postL.clone();
    postR.position.x = 8.6;
    const netTape = new THREE.Mesh(
      new THREE.BoxGeometry(17.2, 0.14, 0.09),
      new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.4 }),
    );
    netTape.position.set(0, 1.4, netZ);
    const netMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(17.0, 1.32, 34, 6),
      new THREE.MeshBasicMaterial({ color: '#E2E8F0', wireframe: true, transparent: true, opacity: 0.42 }),
    );
    netMesh.position.set(0, 0.7, netZ);
    this.root.add(postL, postR, netTape, netMesh);

    // 3 Illuminated Far-Court Landing Boxes
    const letters: Array<'A' | 'B' | 'C'> = ['A', 'B', 'C'];
    const xs = [-4.6, 0, 4.6];
    const createdTargets: TargetHandle[] = xs.map((x, idx) => {
      const targetIndex = idx as AnswerIndex;
      const tGroup = new THREE.Group();
      tGroup.position.set(x, 0.04, -14.2);

      const faceTex = createTargetFaceTexture(letters[idx], stageConfig.palette.accent, 'billboard', maxAnisotropy);
      const courtBox = new THREE.Mesh(
        new THREE.PlaneGeometry(3.4, 3.8),
        new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.38 }),
      );
      courtBox.rotation.x = -Math.PI / 2;
      courtBox.position.y = 0.02;
      tGroup.add(courtBox);

      const accentRing = new THREE.Mesh(
        new THREE.BoxGeometry(3.65, 0.14, 4.05),
        new THREE.MeshStandardMaterial({
          color: stageConfig.palette.accent,
          emissive: new THREE.Color(stageConfig.palette.accent),
          emissiveIntensity: 0.95,
          wireframe: false,
        }),
      );
      accentRing.position.y = 0.01;
      tGroup.add(accentRing);

      // Vertical glowing corner pylons for high depth visibility
      const cornerMat = new THREE.MeshStandardMaterial({
        color: stageConfig.palette.accent,
        emissive: new THREE.Color(stageConfig.palette.accent),
        emissiveIntensity: 0.75,
      });
      [
        [-1.7, -1.9],
        [1.7, -1.9],
      ].forEach(([cx, cz]) => {
        const marker = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.4, 8), cornerMat);
        marker.position.set(cx, 0.7, cz);
        tGroup.add(marker);
      });

      const collider = createTargetCollider(4.0, 3.2, 4.4, targetIndex);
      collider.position.y = 1.2;
      tGroup.add(collider);

      this.root.add(tGroup);
      return {
        index: targetIndex,
        group: tGroup,
        hitPosition: new THREE.Vector3(x, 0.22, -14.2),
        labelAnchor: new THREE.Vector3(x, 2.85, -14.2),
        collider,
        accentRing,
        baseScale: 1,
      };
    });
    this.targets = createdTargets as [TargetHandle, TargetHandle, TargetHandle];

    // Equip Athlete with a 3D Tennis Racket (Grip + Throat + Oval Frame + String Mesh)
    athlete.root.position.set(0, 0, 5.4);
    athlete.root.rotation.set(0, 0, 0);
    athlete.clearHands();

    const grip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.038, 0.42, 8),
      new THREE.MeshStandardMaterial({ color: '#0F172A', roughness: 0.85 }),
    );
    grip.position.y = -0.15;
    const frame = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.035, 8, 20),
      new THREE.MeshStandardMaterial({ color: stageConfig.palette.accent, metalness: 0.55, roughness: 0.3 }),
    );
    frame.scale.set(0.82, 1.18, 1);
    frame.position.y = -0.72;
    const strings = new THREE.Mesh(
      new THREE.CircleGeometry(0.3, 14),
      new THREE.MeshBasicMaterial({ color: '#FFFFFF', wireframe: true, transparent: true, opacity: 0.6 }),
    );
    strings.scale.set(0.82, 1.18, 1);
    strings.position.y = -0.72;
    this.racketGroup.add(grip, frame, strings);
    athlete.rightHandMount.add(this.racketGroup);
    athlete.setPose('racket-aim', 0);

    // Fluorescent Optic-Yellow Tennis Ball
    this.ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.17, 16, 14),
      new THREE.MeshStandardMaterial({
        color: '#D9F99D',
        emissive: new THREE.Color('#BEF264'),
        emissiveIntensity: 0.45,
        roughness: 0.8,
      }),
    );
    this.ball.position.set(-0.35, 1.35, 4.9);
    this.ball.castShadow = true;
    this.root.add(this.ball);

    this.aimArc = new AimTrajectoryArc('#BEF264');
    this.root.add(this.aimArc.group);

    this.burst = new ImpactBurst('#BEF264', 28);
    this.root.add(this.burst.group);
  }

  public updateAim(_aimX: number, targetIndex: AnswerIndex, charge: number, dt: number, elapsed: number): void {
    if (this.phase !== 'aim') return;
    this.activeTargetIndex = targetIndex;
    const target = this.targets[targetIndex];
    const angle = Math.atan2(this.ctx.athlete.root.position.x - target.hitPosition.x, this.ctx.athlete.root.position.z - target.hitPosition.z);
    this.ctx.athlete.root.rotation.y = THREE.MathUtils.damp(this.ctx.athlete.root.rotation.y, angle, 9, dt);
    this.ctx.athlete.setPose('racket-aim', charge);

    this.ball.position.set(-0.25, 1.35 + Math.sin(elapsed * 5) * 0.14, 4.95);
    this.aimArc.updateArc(this.strikePos, target.hitPosition, 2.5, 0, elapsed, true);
  }

  public triggerAction(targetIndex: AnswerIndex, _charge: number): void {
    if (this.phase !== 'aim') return;
    this.activeTargetIndex = targetIndex;
    this.endPos.copy(this.targets[targetIndex].hitPosition);
    this.phase = 'toss';
    this.animT = 0;
    this.aimArc.group.visible = false;
  }

  public update(dt: number, elapsed: number): void {
    this.particles.position.y = Math.sin(elapsed * 0.6) * 0.25;

    if (this.phase === 'toss') {
      this.animT = Math.min(1, this.animT + dt * 4.0);
      this.ball.position.set(
        THREE.MathUtils.lerp(-0.25, this.strikePos.x, this.animT),
        THREE.MathUtils.lerp(1.35, this.strikePos.y, Math.sin(this.animT * Math.PI * 0.5)),
        4.95,
      );
      if (this.animT >= 1) {
        this.ctx.athlete.setPose('racket-smash', 0);
        this.burst.trigger(this.strikePos, '#BEF264');
        this.phase = 'flight';
        this.animT = 0;
      }
    } else if (this.phase === 'flight') {
      this.animT = Math.min(1, this.animT + dt * 2.15);
      const t = this.animT;
      const x = THREE.MathUtils.lerp(this.strikePos.x, this.endPos.x, t);
      const y = THREE.MathUtils.lerp(this.strikePos.y, this.endPos.y, t) + Math.sin(t * Math.PI) * 2.15;
      const z = THREE.MathUtils.lerp(this.strikePos.z, this.endPos.z, t);
      this.ball.position.set(x, y, z);

      if (this.animT >= 1) {
        this.phase = 'bounced';
        this.animT = 0;
        this.burst.trigger(this.endPos);
        this.ctx.onImpactCallback(this.activeTargetIndex);
      }
    } else if (this.phase === 'bounced') {
      // Crisp post-impact bounce off the court box
      this.animT = Math.min(1, this.animT + dt * 2.4);
      this.ball.position.z = this.endPos.z - this.animT * 4.5;
      this.ball.position.y = 0.22 + Math.sin(this.animT * Math.PI) * 1.75;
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
