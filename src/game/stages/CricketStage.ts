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

export class CricketStage implements SportsStageController {
  public readonly root = new THREE.Group();
  public readonly targets: [TargetHandle, TargetHandle, TargetHandle];
  public readonly cameraPreset = {
    position: new THREE.Vector3(0, 4.8, 12.8),
    lookAt: new THREE.Vector3(0, 2.0, -11),
    fov: 52,
  };

  private ctx: StageContext;
  private aimArc: AimTrajectoryArc;
  private burst: ImpactBurst;
  private batGroup = new THREE.Group();
  private ball: THREE.Mesh;
  private particles: THREE.Points;

  private phase: 'aim' | 'pitch' | 'flight' | 'landed' = 'aim';
  private animT = 0;
  private activeTargetIndex: AnswerIndex = 1;
  private hitOrigin = new THREE.Vector3(0.35, 1.05, 4.4);
  private endPos = new THREE.Vector3();

  constructor(ctx: StageContext) {
    this.ctx = ctx;
    const { stageConfig, maxAnisotropy, athlete } = ctx;

    const { group: runway, particles } = buildPerspectiveRunway(stageConfig, 'cricket', maxAnisotropy, 19, 46);
    this.particles = particles;
    this.root.add(runway);

    // Central clay cricket pitch strip + crease markings
    const pitchStrip = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.04, 22),
      new THREE.MeshStandardMaterial({ color: '#D6B88D', roughness: 0.88 }),
    );
    pitchStrip.position.set(0, 0.025, -3.5);
    pitchStrip.receiveShadow = true;
    this.root.add(pitchStrip);

    // Wooden Stumps + Bails behind batter & at bowler's end
    const buildWicket = (zPos: number) => {
      const wGroup = new THREE.Group();
      wGroup.position.set(0, 0, zPos);
      const stumpMat = new THREE.MeshStandardMaterial({ color: '#FDE68A', roughness: 0.55 });
      [-0.22, 0, 0.22].forEach((sx) => {
        const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.15, 8), stumpMat);
        stump.position.set(sx, 0.58, 0);
        stump.castShadow = true;
        wGroup.add(stump);
      });
      const bail = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 8), stumpMat);
      bail.rotation.z = Math.PI / 2;
      bail.position.set(0, 1.18, 0);
      wGroup.add(bail);
      this.root.add(wGroup);
    };
    buildWicket(6.4);
    buildWicket(-11.5);

    // 3 Outfield Boundary Pavilion Target Gates (Mid-Wicket A, Straight Drive B, Extra Cover C)
    const letters: Array<'A' | 'B' | 'C'> = ['A', 'B', 'C'];
    const positions: Array<[number, number, number]> = [
      [-6.2, -15.5, 0.3],
      [0, -18.5, 0],
      [6.2, -15.5, -0.3],
    ];
    const createdTargets: TargetHandle[] = positions.map(([x, z, rotY], idx) => {
      const targetIndex = idx as AnswerIndex;
      const tGroup = new THREE.Group();
      tGroup.position.set(x, 0, z);
      tGroup.rotation.y = rotY;

      const faceTex = createTargetFaceTexture(letters[idx], stageConfig.palette.accent, 'billboard', maxAnisotropy);
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(3.8, 2.7, 0.3),
        new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.35 }),
      );
      board.position.y = 2.05;
      board.castShadow = true;
      tGroup.add(board);

      // Stadium boundary support struts
      const strutMat = new THREE.MeshStandardMaterial({ color: '#1E293B', metalness: 0.7, roughness: 0.3 });
      [-1.4, 1.4].forEach((sx) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.0, 0.35), strutMat);
        leg.position.set(sx, 0.5, 0);
        tGroup.add(leg);
      });

      const accentRing = new THREE.Mesh(
        new THREE.BoxGeometry(4.05, 0.2, 0.4),
        new THREE.MeshStandardMaterial({
          color: stageConfig.palette.accent,
          emissive: new THREE.Color(stageConfig.palette.accent),
          emissiveIntensity: 1.0,
        }),
      );
      accentRing.position.y = 3.55;
      tGroup.add(accentRing);

      const collider = createTargetCollider(4.4, 4.0, 1.8, targetIndex);
      collider.position.y = 2.1;
      tGroup.add(collider);

      this.root.add(tGroup);
      return {
        index: targetIndex,
        group: tGroup,
        hitPosition: new THREE.Vector3(x, 2.1, z + 0.25),
        labelAnchor: new THREE.Vector3(x, 4.4, z),
        collider,
        accentRing,
        baseScale: 1,
      };
    });
    this.targets = createdTargets as [TargetHandle, TargetHandle, TargetHandle];

    // Equip Athlete with a Wooden Cricket Bat
    athlete.root.position.set(-0.55, 0, 5.2);
    athlete.root.rotation.set(0, 0, 0);
    athlete.clearHands();

    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.038, 0.52, 8),
      new THREE.MeshStandardMaterial({ color: '#0F172A', roughness: 0.85 }),
    );
    handle.position.y = -0.15;
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.98, 0.09),
      new THREE.MeshStandardMaterial({ color: '#F3D29B', roughness: 0.6 }),
    );
    blade.position.y = -0.85;
    blade.castShadow = true;
    const sticker = new THREE.Mesh(
      new THREE.BoxGeometry(0.25, 0.28, 0.1),
      new THREE.MeshStandardMaterial({ color: stageConfig.palette.accent, roughness: 0.35 }),
    );
    sticker.position.y = -0.78;
    this.batGroup.add(handle, blade, sticker);
    athlete.rightHandMount.add(this.batGroup);
    athlete.setPose('bat-aim', 0);

    // Crimson leather cricket ball with white stitched seam
    this.ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.19, 18, 16),
      new THREE.MeshStandardMaterial({ color: '#DC2626', roughness: 0.3, metalness: 0.1 }),
    );
    this.ball.position.set(0, 1.35, -10.5);
    this.ball.castShadow = true;
    this.root.add(this.ball);

    this.aimArc = new AimTrajectoryArc(stageConfig.palette.accent);
    this.root.add(this.aimArc.group);

    this.burst = new ImpactBurst(stageConfig.palette.accent, 30);
    this.root.add(this.burst.group);
  }

  public updateAim(_aimX: number, targetIndex: AnswerIndex, charge: number, dt: number, elapsed: number): void {
    if (this.phase !== 'aim') return;
    this.activeTargetIndex = targetIndex;
    const target = this.targets[targetIndex];
    const angle = Math.atan2(this.ctx.athlete.root.position.x - target.hitPosition.x, this.ctx.athlete.root.position.z - target.hitPosition.z);
    this.ctx.athlete.root.rotation.y = THREE.MathUtils.damp(this.ctx.athlete.root.rotation.y, angle, 9, dt);
    this.ctx.athlete.setPose('bat-aim', charge);

    // Subtle hovering bowler ball pulsing in anticipation
    this.ball.position.set(0, 1.3 + Math.sin(elapsed * 4) * 0.08, -10.5);
    this.aimArc.updateArc(this.hitOrigin, target.hitPosition, 5.2, 0, elapsed, true);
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
    this.particles.position.y = Math.sin(elapsed * 0.65) * 0.3;

    this.targets.forEach((t, i) => {
      const s = i === this.activeTargetIndex && this.phase === 'aim' ? 1.07 : 1.0;
      t.group.scale.setScalar(THREE.MathUtils.damp(t.group.scale.x, s, 9, dt));
    });

    if (this.phase === 'pitch') {
      // Ball bowls in & bounces once before hitting the bat sweet spot
      this.animT = Math.min(1, this.animT + dt * 3.1);
      const t = this.animT;
      const z = THREE.MathUtils.lerp(-10.5, this.hitOrigin.z, t);
      const bounceY = t < 0.65 ? THREE.MathUtils.lerp(1.4, 0.2, t / 0.65) : THREE.MathUtils.lerp(0.2, this.hitOrigin.y, (t - 0.65) / 0.35);
      this.ball.position.set(THREE.MathUtils.lerp(0, this.hitOrigin.x, t), bounceY, z);
      if (this.animT >= 1) {
        this.ctx.athlete.setPose('bat-swing', 0);
        this.burst.trigger(this.hitOrigin, '#FBBF24');
        this.phase = 'flight';
        this.animT = 0;
      }
    } else if (this.phase === 'flight') {
      this.animT = Math.min(1, this.animT + dt * 1.55);
      const t = this.animT;
      const x = THREE.MathUtils.lerp(this.hitOrigin.x, this.endPos.x, t);
      const y = THREE.MathUtils.lerp(this.hitOrigin.y, this.endPos.y, t) + Math.sin(t * Math.PI) * 5.8;
      const z = THREE.MathUtils.lerp(this.hitOrigin.z, this.endPos.z, t);
      this.ball.position.set(x, y, z);
      this.ball.rotation.x += dt * 22;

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
