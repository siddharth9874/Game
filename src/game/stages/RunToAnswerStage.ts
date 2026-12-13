import * as THREE from 'three';
import { AnswerIndex } from '../GameState';
import {
  buildPerspectiveRunway,
  disposeObject3D,
  ImpactBurst,
  SportsStageController,
  StageContext,
  TargetHandle,
} from '../StageCommon';

const LANE_XS = [-4.2, 0, 4.2] as const;

export class RunToAnswerStage implements SportsStageController {
  public readonly root = new THREE.Group();
  public readonly targets: [TargetHandle, TargetHandle, TargetHandle];
  public readonly cameraPreset = {
    position: new THREE.Vector3(0, 4.3, 8.8),
    lookAt: new THREE.Vector3(0, 1.5, -8.5),
    fov: 50,
  };

  private ctx: StageContext;
  private particles: THREE.Points;
  private impactBurst: ImpactBurst;

  private isRunning = false;
  private runProgress = 0;
  private chosenIndex: AnswerIndex = 1;
  private runStart = new THREE.Vector3(0, 0, 2.8);
  private runEnd = new THREE.Vector3(0, 0, -10.2);
  private impactFired = false;
  private lightningGroup: THREE.Group | null = null;

  constructor(ctx: StageContext) {
    this.ctx = ctx;
    this.ctx.athlete.clearHands();
    this.ctx.athlete.root.position.set(0, 0, 2.8);
    this.ctx.athlete.setPose('idle', 0);

    const runway = buildPerspectiveRunway(ctx.stageConfig, 'track', ctx.maxAnisotropy);
    this.particles = runway.particles;
    this.root.add(runway.group);

    this.impactBurst = new ImpactBurst(ctx.stageConfig.palette.primary);
    this.root.add(this.impactBurst.group);

    const builtTargets: TargetHandle[] = [];
    for (let i = 0; i < 3; i += 1) {
      const idx = i as AnswerIndex;
      const x = LANE_XS[i];
      const z = -11.5;

      const tGroup = new THREE.Group();
      tGroup.position.set(x, 0, z);

      // Glowing circular portal pad on the ground + arch pillar
      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(1.55, 1.7, 0.22, 24),
        new THREE.MeshStandardMaterial({ color: '#1E1B18', roughness: 0.4 }),
      );
      pad.position.y = 0.11;
      tGroup.add(pad);

      const accentRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.42, 0.12, 10, 28),
        new THREE.MeshStandardMaterial({
          color: ctx.stageConfig.palette.primary,
          emissive: ctx.stageConfig.palette.primary,
          emissiveIntensity: 1.25,
          roughness: 0.25,
        }),
      );
      accentRing.rotation.x = Math.PI / 2;
      accentRing.position.y = 0.26;
      tGroup.add(accentRing);

      const beacon = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.24, 2.4, 12),
        new THREE.MeshStandardMaterial({
          color: ctx.stageConfig.palette.secondary,
          emissive: ctx.stageConfig.palette.secondary,
          emissiveIntensity: 0.9,
          transparent: true,
          opacity: 0.72,
        }),
      );
      beacon.position.y = 1.3;
      tGroup.add(beacon);

      const collider = new THREE.Mesh(
        new THREE.BoxGeometry(3.4, 3.6, 3.4),
        new THREE.MeshBasicMaterial({ visible: false }),
      );
      collider.position.y = 1.6;
      tGroup.add(collider);

      this.root.add(tGroup);
      builtTargets.push({
        index: idx,
        group: tGroup,
        hitPosition: new THREE.Vector3(x, 0, z + 1.2),
        labelAnchor: new THREE.Vector3(x, 2.9, z),
        collider,
        accentRing,
        baseScale: 1,
      });
    }

    this.targets = builtTargets as [TargetHandle, TargetHandle, TargetHandle];
  }

  public updateAim(aimX: number, targetIndex: AnswerIndex, charge: number, dt: number): void {
    if (this.isRunning) return;
    const targetX = LANE_XS[targetIndex] ?? aimX * 3.8;
    const angle = Math.atan2(-targetX, 13.5) + Math.PI;
    this.ctx.athlete.root.rotation.y = THREE.MathUtils.damp(this.ctx.athlete.root.rotation.y, angle, 9, dt);
    const isEating = this.ctx.stageConfig.actionVerb.startsWith('Eat ');
    this.ctx.athlete.setPose(isEating ? 'throw-aim' : 'idle', isEating ? 0.55 : charge * 0.4);
  }

  public triggerAction(targetIndex: AnswerIndex): void {
    if (this.isRunning) return;
    this.isRunning = true;
    this.runProgress = 0;
    this.impactFired = false;
    this.chosenIndex = targetIndex;
    this.runStart.copy(this.ctx.athlete.root.position);
    this.runEnd.copy(this.targets[targetIndex].hitPosition);
  }

  public update(dt: number, elapsed: number): void {
    this.particles.rotation.y = elapsed * 0.05;

    for (let i = 0; i < this.targets.length; i += 1) {
      const t = this.targets[i];
      const scale = THREE.MathUtils.damp(t.group.scale.x, t.baseScale, 8, dt);
      t.group.scale.setScalar(scale);
    }

    if (this.isRunning && !this.impactFired) {
      const isThorLightning = this.ctx.stageConfig.actionVerb.includes('Lightning');
      const isBullockCart = this.ctx.stageConfig.actionVerb.includes('Bullock');
      const isIceSkating = this.ctx.stageConfig.actionVerb.includes('Ice Skate');
      const isEating = this.ctx.stageConfig.actionVerb.startsWith('Eat ');

      if (isThorLightning) {
        // Thor keeps Mjolnir in hand, raises it high, and strikes the chosen answer with lightning!
        this.runProgress = Math.min(1, this.runProgress + dt * 1.45);
        const dx = this.runEnd.x - this.runStart.x;
        const dz = this.runEnd.z - this.runStart.z;
        this.ctx.athlete.root.rotation.y = Math.atan2(-dx, -dz) + Math.PI;
        this.ctx.athlete.setPose('finale-charge', 1);

        if (!this.lightningGroup && this.runProgress >= 0.25) {
          const targetPos = this.targets[this.chosenIndex].hitPosition;
          const group = new THREE.Group();
          const boltMat = new THREE.MeshBasicMaterial({ color: '#BAE6FD' });
          const coreMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });

          // Jagged 4-segment lightning bolt from sky to target
          const pts = [
            new THREE.Vector3(targetPos.x + 0.6, 13, targetPos.z - 0.5),
            new THREE.Vector3(targetPos.x - 0.5, 9.5, targetPos.z + 0.3),
            new THREE.Vector3(targetPos.x + 0.45, 5.8, targetPos.z - 0.2),
            new THREE.Vector3(targetPos.x - 0.25, 2.8, targetPos.z + 0.15),
            new THREE.Vector3(targetPos.x, 0.2, targetPos.z),
          ];
          for (let i = 0; i < pts.length - 1; i += 1) {
            const p1 = pts[i];
            const p2 = pts[i + 1];
            const dist = p1.distanceTo(p2);
            const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, dist, 6), boltMat);
            const core = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, dist, 6), coreMat);
            const mid = p1.clone().add(p2).multiplyScalar(0.5);
            seg.position.copy(mid);
            core.position.copy(mid);
            seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p2.clone().sub(p1).normalize());
            core.quaternion.copy(seg.quaternion);
            group.add(seg, core);
          }

          // Electric ground shockwave ring
          const ring = new THREE.Mesh(
            new THREE.TorusGeometry(1.6, 0.12, 8, 28),
            new THREE.MeshBasicMaterial({ color: '#38BDF8', transparent: true, opacity: 0.9 }),
          );
          ring.rotation.x = Math.PI / 2;
          ring.position.set(targetPos.x, 0.25, targetPos.z);
          group.add(ring);

          this.root.add(group);
          this.lightningGroup = group;
        }
        if (this.lightningGroup) {
          const pulse = 0.85 + Math.abs(Math.sin(elapsed * 42)) * 0.55;
          this.lightningGroup.scale.set(pulse, 1, pulse);
        }
        if (this.runProgress >= 1) {
          this.impactFired = true;
          if (this.lightningGroup) {
            this.root.remove(this.lightningGroup);
            disposeObject3D(this.lightningGroup);
            this.lightningGroup = null;
          }
          this.impactBurst.trigger(
            this.targets[this.chosenIndex].hitPosition.clone().add(new THREE.Vector3(0, 1.2, 0)),
            '#38BDF8',
          );
          this.ctx.onImpactCallback(this.chosenIndex);
        }
      } else {
        const speed = isBullockCart ? 0.68 : isEating ? 0.62 : isIceSkating ? 1.1 : 1.35;
        this.runProgress = Math.min(1, this.runProgress + dt * speed);
        const ease = 1 - Math.pow(1 - this.runProgress, 2);

        this.ctx.athlete.root.position.lerpVectors(this.runStart, this.runEnd, ease);
        if (isIceSkating) {
          const carve = Math.sin(this.runProgress * Math.PI * 4);
          this.ctx.athlete.root.position.x += carve * 0.42;
          this.ctx.athlete.root.position.y = 0.04;
          // Graceful ice-skating lean into each carve
          this.ctx.athlete.root.rotation.z = carve * 0.16;
        } else {
          this.ctx.athlete.root.position.y = isBullockCart
            ? Math.abs(Math.sin(this.runProgress * Math.PI * 6)) * 0.08
            : isEating
              ? Math.abs(Math.sin(this.runProgress * Math.PI * 7)) * 0.16
              : Math.abs(Math.sin(this.runProgress * Math.PI * 5)) * 0.42;
          const dxTurn = this.runEnd.x - this.runStart.x;
          this.ctx.athlete.root.rotation.z = THREE.MathUtils.damp(
            this.ctx.athlete.root.rotation.z,
            -dxTurn * 0.025 * Math.sin(this.runProgress * Math.PI),
            10,
            dt,
          );
        }

        const dx = this.runEnd.x - this.runStart.x;
        const dz = this.runEnd.z - this.runStart.z;
        this.ctx.athlete.root.rotation.y = Math.atan2(-dx, -dz) + Math.PI;
        this.ctx.athlete.setPose(isEating ? 'throw-aim' : 'celebrate', isEating ? 0.45 + Math.sin(this.runProgress * Math.PI * 8) * 0.25 : 0.5);

        if (this.runProgress >= 1) {
          this.ctx.athlete.root.position.y = 0;
          this.ctx.athlete.root.rotation.z = 0;
          this.impactFired = true;
          this.impactBurst.trigger(
            this.targets[this.chosenIndex].hitPosition.clone().add(new THREE.Vector3(0, 1.2, 0)),
            this.ctx.stageConfig.palette.primary,
          );
          this.ctx.onImpactCallback(this.chosenIndex);
        }
      }
    }

    this.impactBurst.update(dt);
  }

  public showFeedback(selectedIndex: AnswerIndex, correctIndex: AnswerIndex): void {
    for (let i = 0; i < this.targets.length; i += 1) {
      const t = this.targets[i];
      const mat = t.accentRing.material as THREE.MeshStandardMaterial;
      if (i === correctIndex) {
        mat.color.set('#109E5B');
        mat.emissive.set('#109E5B');
        mat.emissiveIntensity = 2.0;
        t.baseScale = 1.15;
      } else if (i === selectedIndex) {
        mat.color.set('#E8A812');
        mat.emissive.set('#E8A812');
        mat.emissiveIntensity = 1.5;
      } else {
        mat.emissiveIntensity = 0.25;
      }
    }
  }

  public dispose(): void {
    disposeObject3D(this.root);
  }
}
