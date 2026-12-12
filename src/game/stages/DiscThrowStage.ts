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

export class DiscThrowStage implements SportsStageController {
  public readonly root = new THREE.Group();
  public readonly targets: [TargetHandle, TargetHandle, TargetHandle];
  public readonly cameraPreset = {
    position: new THREE.Vector3(0, 4.6, 12.8),
    lookAt: new THREE.Vector3(0, 2.0, -12),
    fov: 52,
  };

  private ctx: StageContext;
  private aimArc: AimTrajectoryArc;
  private burst: ImpactBurst;
  private discGroup = new THREE.Group();
  private gates: THREE.Mesh[] = [];
  private particles: THREE.Points;

  private phase: 'aim' | 'gliding' | 'caught' = 'aim';
  private animT = 0;
  private activeTargetIndex: AnswerIndex = 1;
  private startPos = new THREE.Vector3(0.42, 1.55, 4.8);
  private endPos = new THREE.Vector3();
  private sCurveAmt = 0;

  constructor(ctx: StageContext) {
    this.ctx = ctx;
    const { stageConfig, maxAnisotropy, athlete } = ctx;

    const { group: runway, particles } = buildPerspectiveRunway(stageConfig, 'disc', maxAnisotropy, 18, 46);
    this.particles = particles;
    this.root.add(runway);

    // Floating luminous Flight Ring Gates framing the glide corridor
    const gateMat = new THREE.MeshStandardMaterial({
      color: stageConfig.palette.accent,
      emissive: new THREE.Color(stageConfig.palette.accent),
      emissiveIntensity: 0.7,
      roughness: 0.25,
    });
    [-3.5, -9.5].forEach((gz, i) => {
      const gate = new THREE.Mesh(new THREE.TorusGeometry(4.2 - i * 0.4, 0.08, 12, 42, Math.PI), gateMat);
      gate.position.set(0, 0.2, gz);
      this.root.add(gate);
      this.gates.push(gate);
    });

    // 3 Chained Disc-Golf Basket Targets
    const letters: Array<'A' | 'B' | 'C'> = ['A', 'B', 'C'];
    const basketPos: Array<[number, number]> = [
      [-4.9, -15.5],
      [0, -17.5],
      [4.9, -15.5],
    ];
    const poleMat = new THREE.MeshStandardMaterial({ color: '#CBD5E1', metalness: 0.85, roughness: 0.22 });
    const chainMat = new THREE.MeshStandardMaterial({ color: '#E2E8F0', metalness: 0.9, roughness: 0.2 });

    const createdTargets: TargetHandle[] = basketPos.map(([x, z], idx) => {
      const targetIndex = idx as AnswerIndex;
      const tGroup = new THREE.Group();
      tGroup.position.set(x, 0, z);

      // Center steel pole + base
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 0.14, 16), poleMat);
      base.position.y = 0.07;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.1, 12), poleMat);
      pole.position.y = 1.55;
      pole.castShadow = true;
      tGroup.add(base, pole);

      // Catching tray basket
      const tray = new THREE.Mesh(
        new THREE.CylinderGeometry(1.05, 0.72, 0.45, 16, 1, true),
        new THREE.MeshStandardMaterial({ color: '#1E293B', metalness: 0.7, roughness: 0.3, side: THREE.DoubleSide }),
      );
      tray.position.y = 1.45;
      tGroup.add(tray);

      // Ring of vertical metallic chains catching the disc
      for (let c = 0; c < 10; c++) {
        const a = (c / 10) * Math.PI * 2;
        const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.25, 6), chainMat);
        chain.position.set(Math.cos(a) * 0.68, 2.22, Math.sin(a) * 0.68);
        tGroup.add(chain);
      }

      // Illuminated top band (accentRing)
      const accentRing = new THREE.Mesh(
        new THREE.CylinderGeometry(1.08, 1.08, 0.34, 24),
        new THREE.MeshStandardMaterial({
          color: stageConfig.palette.accent,
          emissive: new THREE.Color(stageConfig.palette.accent),
          emissiveIntensity: 0.9,
          roughness: 0.22,
        }),
      );
      accentRing.position.y = 2.98;
      tGroup.add(accentRing);

      // Crest above top band
      const faceTex = createTargetFaceTexture(letters[idx], stageConfig.palette.accent, 'badge', maxAnisotropy);
      const crest = new THREE.Mesh(
        new THREE.CircleGeometry(0.68, 24),
        new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.3 }),
      );
      crest.position.set(0, 3.85, 0.05);
      tGroup.add(crest);

      const collider = createTargetCollider(3.4, 4.2, 3.2, targetIndex);
      collider.position.y = 2.1;
      tGroup.add(collider);

      this.root.add(tGroup);
      return {
        index: targetIndex,
        group: tGroup,
        hitPosition: new THREE.Vector3(x, 2.18, z),
        labelAnchor: new THREE.Vector3(x, 5.15, z),
        collider,
        accentRing,
        baseScale: 1,
      };
    });
    this.targets = createdTargets as [TargetHandle, TargetHandle, TargetHandle];

    // Aerodynamic Beveled Flying Disc (outer glow rim + dome plate)
    const discRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.48, 0.06, 10, 28),
      new THREE.MeshStandardMaterial({
        color: '#C084FC',
        emissive: new THREE.Color('#A855F7'),
        emissiveIntensity: 0.9,
        roughness: 0.2,
      }),
    );
    discRim.rotation.x = Math.PI / 2;
    const discPlate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.48, 0.07, 24),
      new THREE.MeshPhysicalMaterial({ color: '#F8FAFC', roughness: 0.15, clearcoat: 1.0 }),
    );
    this.discGroup.add(discRim, discPlate);
    this.discGroup.position.copy(this.startPos);
    this.root.add(this.discGroup);

    athlete.root.position.set(0, 0, 5.3);
    athlete.root.rotation.set(0, 0, 0);
    athlete.clearHands();
    athlete.setPose('disc-aim', 0);

    this.aimArc = new AimTrajectoryArc('#C084FC');
    this.root.add(this.aimArc.group);

    this.burst = new ImpactBurst('#C084FC', 28);
    this.root.add(this.burst.group);
  }

  public updateAim(_aimX: number, targetIndex: AnswerIndex, charge: number, dt: number, elapsed: number): void {
    if (this.phase !== 'aim') return;
    this.activeTargetIndex = targetIndex;
    const target = this.targets[targetIndex];
    const angle = Math.atan2(this.ctx.athlete.root.position.x - target.hitPosition.x, this.ctx.athlete.root.position.z - target.hitPosition.z);
    this.ctx.athlete.root.rotation.y = THREE.MathUtils.damp(this.ctx.athlete.root.rotation.y, angle, 9, dt);
    this.ctx.athlete.setPose('disc-aim', charge);

    this.startPos.set(0.42 + charge * 0.25, 1.58, 4.9 + charge * 0.2);
    this.discGroup.position.copy(this.startPos);
    this.discGroup.rotation.set(0.1, elapsed * 4, -0.18);

    const curve = targetIndex === 0 ? -2.2 : targetIndex === 2 ? 2.2 : 1.4;
    this.aimArc.updateArc(this.startPos, target.hitPosition, 1.85, curve, elapsed, true);
  }

  public triggerAction(targetIndex: AnswerIndex, _charge: number): void {
    if (this.phase !== 'aim') return;
    this.activeTargetIndex = targetIndex;
    this.endPos.copy(this.targets[targetIndex].hitPosition);
    this.sCurveAmt = targetIndex === 0 ? -2.4 : targetIndex === 2 ? 2.4 : 1.5;
    this.phase = 'gliding';
    this.animT = 0;
    this.aimArc.group.visible = false;
    this.ctx.athlete.setPose('disc-release', 0);
  }

  public update(dt: number, elapsed: number): void {
    this.particles.position.y = Math.sin(elapsed * 0.65) * 0.3;

    if (this.phase === 'gliding') {
      this.animT = Math.min(1, this.animT + dt * 1.28);
      const t = this.animT;
      // Silky aerodynamic S-curve glide with banking roll!
      const x = THREE.MathUtils.lerp(this.startPos.x, this.endPos.x, t) + Math.sin(t * Math.PI) * this.sCurveAmt;
      const y = THREE.MathUtils.lerp(this.startPos.y, this.endPos.y, t) + Math.sin(t * Math.PI) * 1.9;
      const z = THREE.MathUtils.lerp(this.startPos.z, this.endPos.z, t);
      this.discGroup.position.set(x, y, z);
      this.discGroup.rotation.y += dt * 24;
      this.discGroup.rotation.z = Math.cos(t * Math.PI) * 0.35 * Math.sign(this.sCurveAmt);

      if (this.animT >= 1) {
        this.phase = 'caught';
        this.discGroup.position.set(this.endPos.x, 1.55, this.endPos.z);
        this.discGroup.rotation.set(0.2, 0, 0.1);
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
