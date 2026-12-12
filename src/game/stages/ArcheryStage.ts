import * as THREE from 'three';
import { AnswerIndex } from '../GameState';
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

const _tmpRestWorld = new THREE.Vector3();
const _tmpNockWorld = new THREE.Vector3();
const _tmpStringMid = new THREE.Vector3();
const _tmpStringDir = new THREE.Vector3();
const _upVec = new THREE.Vector3(0, 1, 0);

/**
 * High-DPI crisp Olympic Championship + Jammie pop-art archery target face texture.
 * Concentric Cream -> Ink -> Cobalt -> Vermilion -> Gold bullseye with crisp comic ring seams.
 */
function createOlympicArcheryFaceTexture(
  letter: 'A' | 'B' | 'C',
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const cx = 256;
  const cy = 256;

  ctx.clearRect(0, 0, 512, 512);

  // Classic Olympic bullseye rings tuned to exact Jammie brand palette
  const rings: Array<{ r: number; fill: string; stroke: string; lw: number }> = [
    { r: 248, fill: '#F5F3EE', stroke: '#111111', lw: 10 },
    { r: 204, fill: '#111111', stroke: '#F5F3EE', lw: 4 },
    { r: 160, fill: '#146EF5', stroke: '#111111', lw: 6 },
    { r: 116, fill: '#DF1F14', stroke: '#111111', lw: 6 },
    { r: 72, fill: '#E8A812', stroke: '#111111', lw: 7 },
  ];

  rings.forEach((ring) => {
    ctx.beginPath();
    ctx.arc(cx, cy, ring.r, 0, Math.PI * 2);
    ctx.fillStyle = ring.fill;
    ctx.fill();
    ctx.lineWidth = ring.lw;
    ctx.strokeStyle = ring.stroke;
    ctx.stroke();
  });

  // Subtle precision ring subdivisions
  [226, 182, 138, 94].forEach((r, idx) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.lineWidth = 2;
    ctx.strokeStyle = idx === 1 ? 'rgba(245,243,238,0.28)' : 'rgba(17,17,17,0.26)';
    ctx.stroke();
  });

  // Crisp inner crosshair ticks
  ctx.strokeStyle = 'rgba(17,17,17,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 235, cy);
  ctx.lineTo(cx - 82, cy);
  ctx.moveTo(cx + 82, cy);
  ctx.lineTo(cx + 235, cy);
  ctx.moveTo(cx, cy - 235);
  ctx.lineTo(cx, cy - 82);
  ctx.moveTo(cx, cy + 82);
  ctx.lineTo(cx, cy + 235);
  ctx.stroke();

  // Bold ultra-legible center bullseye letter badge
  ctx.fillStyle = '#111111';
  ctx.font = '900 96px "Big Shoulders Display", "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, cx, cy + 4);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

export class ArcheryStage implements SportsStageController {
  public readonly root = new THREE.Group();
  public readonly targets: [TargetHandle, TargetHandle, TargetHandle];
  public readonly cameraPreset = {
    position: new THREE.Vector3(0, 4.3, 12.2),
    lookAt: new THREE.Vector3(0, 2.25, -10.5),
    fov: 50,
  };

  private ctx: StageContext;
  private aimArc: AimTrajectoryArc;
  private burst: ImpactBurst;
  private bowGroup = new THREE.Group();
  private upperString: THREE.Mesh;
  private lowerString: THREE.Mesh;
  private arrowGroup = new THREE.Group();
  private flags: THREE.Mesh[] = [];
  private particles: THREE.Points;

  private isFlying = false;
  private hasHit = false;
  private flightT = 0;
  private activeTargetIndex: AnswerIndex = 1;
  private arrowStart = new THREE.Vector3();
  private arrowEnd = new THREE.Vector3();
  private targetRecoils = [0, 0, 0];

  // Local bow limb tip coordinates (in bowGroup space where +Y is vertical UP, -Z is forward toward targets)
  private readonly bowTopTip = new THREE.Vector3(0, 1.02, 0.36);
  private readonly bowBotTip = new THREE.Vector3(0, -1.02, 0.36);

  constructor(ctx: StageContext) {
    this.ctx = ctx;
    const { stageConfig, maxAnisotropy, athlete } = ctx;

    const { group: runway, particles } = buildPerspectiveRunway(stageConfig, 'archery', maxAnisotropy);
    this.particles = particles;
    this.root.add(runway);

    // Crisp Jammie tournament lane banners along the outer edge of the path
    const poleMat = new THREE.MeshStandardMaterial({ color: '#F5F3EE', metalness: 0.25, roughness: 0.35 });
    const flagMat = new THREE.MeshStandardMaterial({
      color: '#F5F3EE',
      roughness: 0.5,
      side: THREE.DoubleSide,
    });
    const flagStripeMat = new THREE.MeshStandardMaterial({
      color: '#111111',
      roughness: 0.6,
      side: THREE.DoubleSide,
    });
    for (let i = 0; i < 4; i++) {
      const z = -2.5 - i * 6.2;
      [-8.3, 8.3].forEach((x) => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 4.1, 10), poleMat);
        pole.position.set(x, 2.05, z);
        pole.castShadow = true;
        this.root.add(pole);

        const flag = new THREE.Mesh(
          new THREE.PlaneGeometry(1.15, 0.44, 6, 1),
          i % 2 === 0 ? flagMat : flagStripeMat,
        );
        flag.position.set(x + (x < 0 ? 0.58 : -0.58), 3.65, z);
        this.root.add(flag);
        this.flags.push(flag);
      });
    }

    // Build 3 crisp Olympic Championship Jammie Archery Targets on sleek Cream & Ink A-Frame Stands
    const letters: Array<'A' | 'B' | 'C'> = ['A', 'B', 'C'];
    const xs = [-4.6, 0, 4.6];
    const creamMat = new THREE.MeshStandardMaterial({ color: '#F5F3EE', roughness: 0.35, metalness: 0.08 });
    const inkMat = new THREE.MeshStandardMaterial({ color: '#111111', roughness: 0.45, metalness: 0.15 });
    const strawMat = new THREE.MeshStandardMaterial({ color: '#E8A812', roughness: 0.78, metalness: 0.05 });

    const createdTargets: TargetHandle[] = xs.map((x, idx) => {
      const targetIndex = idx as AnswerIndex;
      const tGroup = new THREE.Group();
      tGroup.position.set(x, 0, -16.2);

      // Grounded sturdy cream & ink architectural base plinth
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.18, 1.55), inkMat);
      plinth.position.set(0, 0.09, -0.15);
      plinth.receiveShadow = true;
      const plinthCap = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.07, 1.38), creamMat);
      plinthCap.position.set(0, 0.2, -0.15);
      tGroup.add(plinth, plinthCap);

      // Sleek cream tubular tournament easel legs with black rubber feet
      const legGeo = new THREE.CylinderGeometry(0.085, 0.095, 3.05, 12);
      const legL = new THREE.Mesh(legGeo, creamMat);
      legL.position.set(-0.92, 1.58, 0.22);
      legL.rotation.z = -0.22;
      legL.rotation.x = 0.09;
      legL.castShadow = true;

      const legR = new THREE.Mesh(legGeo, creamMat);
      legR.position.set(0.92, 1.58, 0.22);
      legR.rotation.z = 0.22;
      legR.rotation.x = 0.09;
      legR.castShadow = true;

      const legBack = new THREE.Mesh(legGeo, inkMat);
      legBack.position.set(0, 1.52, -0.78);
      legBack.rotation.x = -0.34;

      // Crossbar shelf supporting the target drum
      const crossBar = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 0.24), inkMat);
      crossBar.position.set(0, 1.05, 0.22);
      tGroup.add(legL, legR, legBack, crossBar);

      // Thick rounded target boss drum with bold comic black outer bezel + golden straw rim
      const outerCasing = new THREE.Mesh(new THREE.CylinderGeometry(1.66, 1.66, 0.42, 36), inkMat);
      outerCasing.rotation.x = Math.PI / 2;
      outerCasing.position.set(0, 2.45, -0.02);
      outerCasing.castShadow = true;
      tGroup.add(outerCasing);

      const strawBoss = new THREE.Mesh(new THREE.CylinderGeometry(1.58, 1.58, 0.45, 36), strawMat);
      strawBoss.rotation.x = Math.PI / 2;
      strawBoss.position.set(0, 2.45, 0.01);
      tGroup.add(strawBoss);

      // Crisp high-DPI Olympic Jammie bullseye face
      const faceTex = createOlympicArcheryFaceTexture(letters[idx], maxAnisotropy);
      const face = new THREE.Mesh(
        new THREE.CircleGeometry(1.52, 40),
        new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.36, metalness: 0.04 }),
      );
      face.position.set(0, 2.45, 0.25);
      tGroup.add(face);

      // Crisp 3D rim bezel halo that lights up when hovered / shows correct-wrong feedback
      const accentRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.68, 0.085, 14, 42),
        new THREE.MeshStandardMaterial({
          color: '#F5F3EE',
          emissive: new THREE.Color('#F5F3EE'),
          emissiveIntensity: 0.45,
          roughness: 0.25,
        }),
      );
      accentRing.position.set(0, 2.45, 0.24);
      tGroup.add(accentRing);

      // Top tournament header flag plaque ("A" / "B" / "C") mounted on top of easel
      const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.18, 12), inkMat);
      topCap.position.set(0, 4.18, 0.04);
      tGroup.add(topCap);

      const collider = createTargetCollider(3.7, 4.0, 1.8, targetIndex);
      collider.position.set(0, 2.45, 0.2);
      tGroup.add(collider);

      this.root.add(tGroup);
      return {
        index: targetIndex,
        group: tGroup,
        hitPosition: new THREE.Vector3(x, 2.45, -15.92),
        labelAnchor: new THREE.Vector3(x, 4.62, -16.2),
        collider,
        accentRing,
        baseScale: 1,
      };
    });

    this.targets = createdTargets as [TargetHandle, TargetHandle, TargetHandle];

    // Equip Athlete with an UPRIGHT Sculpted Pro Recurve Bow held directly inside Left Hand!
    athlete.root.position.set(0, 0, 5.2);
    athlete.root.rotation.set(0, 0, 0);
    athlete.clearHands();

    // Sculpted bow curve centered at grip (0, 0, 0) in bowGroup local space (+Y = UP, -Z = forward)
    const bowCurve = new THREE.CatmullRomCurve3([
      this.bowBotTip.clone(),
      new THREE.Vector3(0, -0.74, -0.05),
      new THREE.Vector3(0, -0.34, -0.14),
      new THREE.Vector3(0, 0, -0.02), // Grip palm center
      new THREE.Vector3(0, 0.34, -0.14),
      new THREE.Vector3(0, 0.74, -0.05),
      this.bowTopTip.clone(),
    ]);
    const bowMesh = new THREE.Mesh(
      new THREE.TubeGeometry(bowCurve, 32, 0.052, 10, false),
      new THREE.MeshStandardMaterial({ color: '#111111', metalness: 0.45, roughness: 0.28 }),
    );
    bowMesh.castShadow = true;

    // Cream & Vermilion center riser grip seated snugly inside Jammie's left glove
    const grip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.072, 0.072, 0.36, 12),
      new THREE.MeshStandardMaterial({ color: '#DF1F14', roughness: 0.45 }),
    );
    grip.position.set(0, 0, -0.02);

    // Cream limb accent wraps + sight pin ring
    const sightRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.11, 0.018, 8, 18),
      new THREE.MeshStandardMaterial({ color: '#F5F3EE', roughness: 0.3 }),
    );
    sightRing.position.set(0.08, 0.16, -0.18);

    // Dynamic 2-segment V-shaped bowstring (connects top tip -> nock point -> bottom tip)
    const stringGeo = new THREE.CylinderGeometry(0.014, 0.014, 1, 6);
    const stringMat = new THREE.MeshBasicMaterial({ color: '#F5F3EE' });
    this.upperString = new THREE.Mesh(stringGeo, stringMat);
    this.lowerString = new THREE.Mesh(stringGeo, stringMat);

    this.bowGroup.add(bowMesh, grip, sightRing, this.upperString, this.lowerString);

    // CRITICAL ORIENTATION FIX:
    // Athlete's leftArm points down -Y at rest, and rotates +PI/2 around X during 'archery-aim'
    // so local -Y points forward (-Z) and local +Z points UP (+Y).
    // Rotating bowGroup by -PI/2 around X aligns bowGroup's +Y axis straight UP in world space
    // and bowGroup's -Z axis straight FORWARD toward the targets!
    this.bowGroup.rotation.set(-Math.PI / 2, 0, 0);
    this.bowGroup.position.set(0, -0.04, 0.04);
    athlete.leftHandMount.add(this.bowGroup);
    athlete.setPose('archery-aim', 0);
    this.updateBowStringGeometry(0);

    // Build detailed 3D Arrow (cream carbon shaft + metallic broadhead tip + bold Vermilion fletching)
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.026, 1.58, 8),
      new THREE.MeshStandardMaterial({ color: '#F5F3EE', metalness: 0.35, roughness: 0.25 }),
    );
    shaft.rotation.x = Math.PI / 2;

    const tip = new THREE.Mesh(
      new THREE.ConeGeometry(0.07, 0.24, 8),
      new THREE.MeshStandardMaterial({ color: '#111111', metalness: 0.85, roughness: 0.2 }),
    );
    tip.rotation.x = -Math.PI / 2;
    tip.position.z = -0.86;

    const fletchMat = new THREE.MeshStandardMaterial({
      color: '#DF1F14',
      emissive: new THREE.Color('#DF1F14'),
      emissiveIntensity: 0.35,
      side: THREE.DoubleSide,
    });
    for (let f = 0; f < 3; f++) {
      const feather = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.32), fletchMat);
      feather.rotation.x = Math.PI / 2;
      feather.rotation.z = (f * Math.PI * 2) / 3;
      feather.position.z = 0.64;
      this.arrowGroup.add(feather);
    }
    this.arrowGroup.add(shaft, tip);
    this.arrowGroup.position.set(-0.55, 1.55, 4.5);
    this.root.add(this.arrowGroup);

    this.aimArc = new AimTrajectoryArc('#F5F3EE');
    this.root.add(this.aimArc.group);

    this.burst = new ImpactBurst('#E8A812', 28);
    this.root.add(this.burst.group);
  }

  /**
   * Positions the upper and lower bowstring segments to form an authentic V-shape
   * pulled back cleanly as the player charges!
   */
  private updateBowStringGeometry(charge: number): void {
    const nockPoint = new THREE.Vector3(0, 0.05, 0.36 + charge * 0.56);

    const alignSegment = (mesh: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) => {
      _tmpStringMid.addVectors(a, b).multiplyScalar(0.5);
      _tmpStringDir.subVectors(b, a);
      const len = _tmpStringDir.length();
      mesh.position.copy(_tmpStringMid);
      mesh.scale.set(1, Math.max(0.01, len), 1);
      mesh.quaternion.setFromUnitVectors(_upVec, _tmpStringDir.normalize());
    };

    alignSegment(this.upperString, this.bowTopTip, nockPoint);
    alignSegment(this.lowerString, this.bowBotTip, nockPoint);
  }

  public updateAim(_aimX: number, targetIndex: AnswerIndex, charge: number, dt: number, elapsed: number): void {
    if (this.isFlying || this.hasHit) return;
    this.activeTargetIndex = targetIndex;
    const target = this.targets[targetIndex];

    // Smoothly orient athlete toward chosen target (accounting for archer side stance)
    const angle = Math.atan2(
      this.ctx.athlete.root.position.x - target.hitPosition.x,
      this.ctx.athlete.root.position.z - target.hitPosition.z,
    );
    this.ctx.athlete.root.rotation.y = THREE.MathUtils.damp(this.ctx.athlete.root.rotation.y, angle, 10, dt);
    this.ctx.athlete.setPose('archery-aim', charge);

    // Bend bowstring smoothly back into a crisp V-shape
    this.updateBowStringGeometry(charge);

    // Anchor arrow directly through the bow's arrow rest & onto the drawn bowstring nock!
    this.ctx.athlete.root.updateMatrixWorld(true);
    _tmpRestWorld.set(0.06, 0.06, -0.04);
    this.bowGroup.localToWorld(_tmpRestWorld);
    _tmpNockWorld.set(0.06, 0.05, 0.36 + charge * 0.56);
    this.bowGroup.localToWorld(_tmpNockWorld);

    // Center of 1.58m arrow sits smoothly along the bow rest -> target line, sliding back as string draws
    const drawOffset = 0.25 + charge * 0.42;
    const dirToTarget = _tmpStringDir.subVectors(target.hitPosition, _tmpRestWorld).normalize();
    this.arrowGroup.position.copy(_tmpRestWorld).addScaledVector(dirToTarget, 0.42 - drawOffset);
    this.arrowGroup.lookAt(target.hitPosition);
    this.arrowGroup.rotateY(Math.PI);

    this.aimArc.updateArc(
      _tmpRestWorld,
      target.hitPosition,
      1.55 + charge * 0.55,
      0,
      elapsed,
      true,
    );
  }

  public triggerAction(targetIndex: AnswerIndex, _charge: number): void {
    if (this.isFlying || this.hasHit) return;
    this.activeTargetIndex = targetIndex;
    this.isFlying = true;
    this.flightT = 0;
    this.arrowStart.copy(this.arrowGroup.position);
    this.arrowEnd.copy(this.targets[targetIndex].hitPosition);
    this.updateBowStringGeometry(0);
    this.aimArc.group.visible = false;
    this.ctx.athlete.setPose('archery-release', 0);
  }

  public update(dt: number, elapsed: number): void {
    this.flags.forEach((f, idx) => {
      f.rotation.y = Math.sin(elapsed * 4.5 + idx) * 0.28;
    });
    this.particles.position.y = Math.sin(elapsed * 0.6) * 0.35;

    // Target recoil spring & crisp hover emphasis
    this.targets.forEach((t, i) => {
      this.targetRecoils[i] = THREE.MathUtils.damp(this.targetRecoils[i], 0, 9, dt);
      t.group.rotation.x = -this.targetRecoils[i] * 0.22;
      const pulse = i === this.activeTargetIndex && !this.hasHit ? 1.07 + Math.sin(elapsed * 6) * 0.025 : 1;
      t.group.scale.setScalar(THREE.MathUtils.damp(t.group.scale.x, pulse, 10, dt));
    });

    if (this.isFlying) {
      this.flightT = Math.min(1, this.flightT + dt * 2.25);
      const t = this.flightT;
      const nextT = Math.min(1, t + 0.03);
      const arcH = 1.75;

      const x = THREE.MathUtils.lerp(this.arrowStart.x, this.arrowEnd.x, t);
      const y = THREE.MathUtils.lerp(this.arrowStart.y, this.arrowEnd.y, t) + Math.sin(t * Math.PI) * arcH;
      const z = THREE.MathUtils.lerp(this.arrowStart.z, this.arrowEnd.z, t);
      this.arrowGroup.position.set(x, y, z);

      const nx = THREE.MathUtils.lerp(this.arrowStart.x, this.arrowEnd.x, nextT);
      const ny = THREE.MathUtils.lerp(this.arrowStart.y, this.arrowEnd.y, nextT) + Math.sin(nextT * Math.PI) * arcH;
      const nz = THREE.MathUtils.lerp(this.arrowStart.z, this.arrowEnd.z, nextT);
      this.arrowGroup.lookAt(nx, ny, nz);
      this.arrowGroup.rotateY(Math.PI);

      if (this.flightT >= 1) {
        this.isFlying = false;
        this.hasHit = true;
        this.targetRecoils[this.activeTargetIndex] = 1.0;
        this.burst.trigger(this.arrowEnd);
        this.ctx.onImpactCallback(this.activeTargetIndex);
      }
    }

    this.burst.update(dt);
  }

  public showFeedback(selectedIndex: AnswerIndex, correctIndex: AnswerIndex): void {
    applyTargetFeedbackColors(this.targets, selectedIndex, correctIndex);
    if (selectedIndex === correctIndex) {
      this.ctx.athlete.setPose('celebrate', 0);
      this.burst.trigger(this.targets[correctIndex].hitPosition, '#109E5B');
    }
  }

  public dispose(): void {
    this.ctx.athlete.clearHands();
    disposeObject3D(this.root);
  }
}
