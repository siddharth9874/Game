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

export class JavelinStage implements SportsStageController {
  public readonly root = new THREE.Group();
  public readonly targets: [TargetHandle, TargetHandle, TargetHandle];
  public readonly cameraPreset = {
    position: new THREE.Vector3(0, 5.2, 13.8),
    lookAt: new THREE.Vector3(0, 1.5, -11),
    fov: 52,
  };

  private ctx: StageContext;
  private aimArc: AimTrajectoryArc;
  private burst: ImpactBurst;
  private javelin = new THREE.Group();
  private beaconRings: THREE.Mesh[] = [];
  private particles: THREE.Points;

  private phase: 'aim' | 'runup' | 'flight' | 'landed' = 'aim';
  private animT = 0;
  private activeTargetIndex: AnswerIndex = 1;
  private startPos = new THREE.Vector3();
  private endPos = new THREE.Vector3();

  constructor(ctx: StageContext) {
    this.ctx = ctx;
    const { stageConfig, maxAnisotropy, athlete } = ctx;

    const { group: runway, particles } = buildPerspectiveRunway(stageConfig, 'track', maxAnisotropy, 18, 48);
    this.particles = particles;
    this.root.add(runway);

    // Track stadium floodlight pylons along sides
    const pylonMat = new THREE.MeshStandardMaterial({ color: '#1E293B', metalness: 0.75, roughness: 0.3 });
    const lampMat = new THREE.MeshStandardMaterial({
      color: '#FFFBEB',
      emissive: new THREE.Color(stageConfig.palette.accent),
      emissiveIntensity: 1.4,
    });
    for (let i = 0; i < 4; i++) {
      const z = -1 - i * 8;
      [-9.4, 9.4].forEach((x) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 5.4, 0.24), pylonMat);
        post.position.set(x, 2.7, z);
        post.castShadow = true;
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.25, 0.4), lampMat);
        lamp.position.set(x + (x < 0 ? 0.25 : -0.25), 5.3, z);
        this.root.add(post, lamp);
      });
    }

    // 3 illuminated landing turf zones with rotating holographic beacon rings
    const letters: Array<'A' | 'B' | 'C'> = ['A', 'B', 'C'];
    const positions: Array<[number, number]> = [
      [-4.8, -16.5],
      [0, -19.5],
      [4.8, -16.5],
    ];

    const createdTargets: TargetHandle[] = positions.map(([x, z], idx) => {
      const targetIndex = idx as AnswerIndex;
      const tGroup = new THREE.Group();
      tGroup.position.set(x, 0, z);

      const faceTex = createTargetFaceTexture(letters[idx], stageConfig.palette.accent, 'badge', maxAnisotropy);
      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(2.1, 2.3, 0.14, 32),
        new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.4 }),
      );
      pad.position.y = 0.08;
      pad.receiveShadow = true;
      tGroup.add(pad);

      const accentRing = new THREE.Mesh(
        new THREE.TorusGeometry(2.25, 0.1, 12, 36),
        new THREE.MeshStandardMaterial({
          color: stageConfig.palette.accent,
          emissive: new THREE.Color(stageConfig.palette.accent),
          emissiveIntensity: 0.9,
          roughness: 0.2,
        }),
      );
      accentRing.rotation.x = Math.PI / 2;
      accentRing.position.y = 0.2;
      tGroup.add(accentRing);

      // Vertical translucent beacon ring floating over the landing zone
      const holoRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.5, 0.05, 8, 32),
        new THREE.MeshBasicMaterial({ color: stageConfig.palette.accent, transparent: true, opacity: 0.65 }),
      );
      holoRing.rotation.x = Math.PI / 2;
      holoRing.position.y = 1.6;
      tGroup.add(holoRing);
      this.beaconRings.push(holoRing);

      const collider = createTargetCollider(4.6, 3.6, 4.6, targetIndex);
      collider.position.y = 1.4;
      tGroup.add(collider);

      this.root.add(tGroup);
      return {
        index: targetIndex,
        group: tGroup,
        hitPosition: new THREE.Vector3(x, 0.18, z),
        labelAnchor: new THREE.Vector3(x, 3.2, z),
        collider,
        accentRing,
        baseScale: 1,
      };
    });

    this.targets = createdTargets as [TargetHandle, TargetHandle, TargetHandle];

    // Position athlete at back of runway for sprint run-up
    athlete.root.position.set(0, 0, 7.6);
    athlete.root.rotation.set(0, 0, 0);
    athlete.clearHands();
    athlete.setPose('throw-aim', 0);

    // Sculpted Olympic Metallic Javelin (3.2m sleek tapered shaft + cord grip + chrome tip)
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.036, 3.1, 10),
      new THREE.MeshStandardMaterial({ color: '#F8FAFC', metalness: 0.85, roughness: 0.2 }),
    );
    shaft.rotation.x = Math.PI / 2;
    const cordGrip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.044, 0.044, 0.42, 10),
      new THREE.MeshStandardMaterial({ color: stageConfig.palette.primary, roughness: 0.78 }),
    );
    cordGrip.rotation.x = Math.PI / 2;
    const spearTip = new THREE.Mesh(
      new THREE.ConeGeometry(0.045, 0.46, 10),
      new THREE.MeshStandardMaterial({ color: '#E2E8F0', metalness: 0.95, roughness: 0.12 }),
    );
    spearTip.rotation.x = -Math.PI / 2;
    spearTip.position.z = -1.72;
    const tailCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.03, 0.35, 8),
      new THREE.MeshStandardMaterial({ color: stageConfig.palette.accent, emissive: new THREE.Color(stageConfig.palette.accent), emissiveIntensity: 0.7 }),
    );
    tailCone.rotation.x = Math.PI / 2;
    tailCone.position.z = 1.7;
    this.javelin.add(shaft, cordGrip, spearTip, tailCone);
    this.javelin.position.set(0.45, 2.25, 7.4);
    this.root.add(this.javelin);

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
    this.ctx.athlete.setPose('throw-aim', charge);

    // Hold javelin cocked above right shoulder
    this.javelin.position.set(
      this.ctx.athlete.root.position.x + 0.42,
      2.22 + charge * 0.12,
      this.ctx.athlete.root.position.z + 0.1 + charge * 0.35,
    );
    this.javelin.rotation.set(0.28 + charge * 0.14, this.ctx.athlete.root.rotation.y, 0);

    this.aimArc.updateArc(
      new THREE.Vector3(0.4, 2.2, 4.4),
      target.hitPosition,
      6.4,
      0,
      elapsed,
      true,
    );
  }

  public triggerAction(targetIndex: AnswerIndex, _charge: number): void {
    if (this.phase !== 'aim') return;
    this.activeTargetIndex = targetIndex;
    this.phase = 'runup';
    this.animT = 0;
    this.aimArc.group.visible = false;
  }

  public update(dt: number, elapsed: number): void {
    this.particles.position.y = Math.sin(elapsed * 0.7) * 0.3;
    this.beaconRings.forEach((ring, i) => {
      ring.position.y = 1.45 + Math.sin(elapsed * 3 + i) * 0.28;
      const activeScale = i === this.activeTargetIndex && this.phase === 'aim' ? 1.2 : 1.0;
      ring.scale.setScalar(THREE.MathUtils.damp(ring.scale.x, activeScale, 8, dt));
    });

    if (this.phase === 'runup') {
      this.animT = Math.min(1, this.animT + dt * 3.8);
      this.ctx.athlete.root.position.z = THREE.MathUtils.lerp(7.6, 4.3, this.animT);
      this.ctx.athlete.root.position.y = Math.abs(Math.sin(this.animT * Math.PI * 3)) * 0.18;
      this.javelin.position.set(this.ctx.athlete.root.position.x + 0.42, 2.25 + this.ctx.athlete.root.position.y, this.ctx.athlete.root.position.z);
      if (this.animT >= 1) {
        this.ctx.athlete.root.position.y = 0;
        this.ctx.athlete.setPose('throw-release', 0);
        this.startPos.copy(this.javelin.position);
        this.endPos.copy(this.targets[this.activeTargetIndex].hitPosition);
        this.phase = 'flight';
        this.animT = 0;
      }
    } else if (this.phase === 'flight') {
      this.animT = Math.min(1, this.animT + dt * 1.45);
      const t = this.animT;
      const nextT = Math.min(1, t + 0.025);
      const arcH = 6.8;

      const x = THREE.MathUtils.lerp(this.startPos.x, this.endPos.x, t);
      const y = THREE.MathUtils.lerp(this.startPos.y, this.endPos.y + 0.4, t) + Math.sin(t * Math.PI) * arcH;
      const z = THREE.MathUtils.lerp(this.startPos.z, this.endPos.z, t);
      this.javelin.position.set(x, y, z);

      const nx = THREE.MathUtils.lerp(this.startPos.x, this.endPos.x, nextT);
      const ny = THREE.MathUtils.lerp(this.startPos.y, this.endPos.y + 0.4, nextT) + Math.sin(nextT * Math.PI) * arcH;
      const nz = THREE.MathUtils.lerp(this.startPos.z, this.endPos.z, nextT);
      this.javelin.lookAt(nx, ny, nz);
      this.javelin.rotateY(Math.PI);

      if (this.animT >= 1) {
        this.phase = 'landed';
        // Embed tip into turf at dramatic downward angle
        this.javelin.position.set(this.endPos.x, 1.05, this.endPos.z + 0.42);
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
