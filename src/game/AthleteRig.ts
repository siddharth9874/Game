import * as THREE from 'three';
import {
  DEFAULT_JAMMIE_CUSTOMIZATION,
  getFlavorOption,
  JammieCustomization,
  JammieExpressionId,
  JammieHeadgearId,
} from './JammieCharacterConfig';
import { CuisineThemeId, SuperheroThemeId } from './PersonalizationConfig';
import { createContactShadowTexture } from './ProceduralTextures';

export type AthletePose =
  | 'idle'
  | 'archery-aim'
  | 'archery-release'
  | 'throw-aim'
  | 'throw-release'
  | 'kick-aim'
  | 'kick-strike'
  | 'bat-aim'
  | 'bat-swing'
  | 'hoops-aim'
  | 'hoops-shoot'
  | 'bowl-aim'
  | 'bowl-release'
  | 'golf-aim'
  | 'golf-swing'
  | 'racket-aim'
  | 'racket-smash'
  | 'disc-aim'
  | 'disc-release'
  | 'finale-charge'
  | 'finale-launch'
  | 'celebrate';

/**
 * Creates a crisp 3D extruded 4-point star geometry for the 'hyped' Star Eyes expression.
 */
function createStarPupilGeometry(outerR: number, innerR: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / 4;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
}

/**
 * Creates a crisp 3D extruded heart lens geometry for the iconic Jammie Heart Shades!
 */
function createHeartShadeGeometry(scale: number): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, -0.48 * scale);
  s.bezierCurveTo(-0.85 * scale, 0.06 * scale, -0.82 * scale, 0.82 * scale, 0, 0.34 * scale);
  s.bezierCurveTo(0.82 * scale, 0.82 * scale, 0.85 * scale, 0.06 * scale, 0, -0.48 * scale);
  return new THREE.ExtrudeGeometry(s, {
    depth: 0.036,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.008,
    bevelSegments: 3,
  });
}

/**
 * Generates ultra-sharp 1024x1024 Jammie.ai JAR BODY texture — NO EYES on the jar!
 * Carries glossy jam sheen, a cute jam drip on the upper shoulder, and Jammie's giant happy toothy grin.
 */
function createJammieJarMouthTexture(
  bodyHex: string,
  expression: JammieExpressionId,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // Vibrant jam body fill
  ctx.fillStyle = bodyHex;
  ctx.fillRect(0, 0, 1024, 1024);

  // Glossy left glass reflection pill
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.beginPath();
  ctx.roundRect(84, 136, 68, 680, 34);
  ctx.fill();

  // Subtle right depth shading
  ctx.fillStyle = 'rgba(17,17,17,0.12)';
  ctx.beginPath();
  ctx.roundRect(884, 136, 56, 680, 28);
  ctx.fill();

  // Cute glossy jam drip hanging down from top-right collar
  ctx.fillStyle = bodyHex;
  ctx.strokeStyle = '#111111';
  ctx.lineWidth = 24;
  ctx.beginPath();
  ctx.moveTo(704, 0);
  ctx.lineTo(704, 236);
  ctx.arc(748, 236, 44, Math.PI, 0, true);
  ctx.lineTo(792, 0);
  ctx.fill();
  ctx.stroke();

  // ICONIC JAMMIE GIANT HAPPY TOOTHY SMILE centered cleanly on the jar belly
  const cx = 512;
  const mouthY = 396;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - 296, mouthY);
  ctx.quadraticCurveTo(cx, mouthY - 24, cx + 296, mouthY);
  ctx.quadraticCurveTo(cx + 308, mouthY + 356, cx, mouthY + 372);
  ctx.quadraticCurveTo(cx - 308, mouthY + 356, cx - 296, mouthY);
  ctx.closePath();

  if (expression === 'hyped') {
    ctx.fillStyle = '#2B1114';
    ctx.fill();
    ctx.lineWidth = 30;
    ctx.strokeStyle = '#111111';
    ctx.stroke();

    ctx.clip();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(cx - 320, mouthY - 28, 640, 136);
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.moveTo(cx - 320, mouthY + 108);
    ctx.quadraticCurveTo(cx, mouthY + 132, cx + 320, mouthY + 108);
    ctx.stroke();

    ctx.fillStyle = '#F472B6';
    ctx.beginPath();
    ctx.ellipse(cx, mouthY + 352, 172, 112, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 30;
    ctx.strokeStyle = '#111111';
    ctx.stroke();

    ctx.clip();
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(cx - 310, mouthY + 172);
    ctx.quadraticCurveTo(cx, mouthY + 208, cx + 310, mouthY + 172);
    ctx.stroke();

    [-184, -92, 0, 92, 184].forEach((tx) => {
      ctx.beginPath();
      ctx.moveTo(cx + tx, mouthY - 24);
      ctx.lineTo(cx + tx, mouthY + 380);
      ctx.stroke();
    });
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export type RoundOutfitId =
  | 'sport-cricket'
  | 'sport-cricket-dhoni'
  | 'sport-cricket-virat'
  | 'sport-cricket-rohit'
  | 'sport-football'
  | 'sport-football-ronaldo'
  | 'sport-football-messi'
  | 'sport-football-neymar'
  | 'dest-hills'
  | 'dest-city'
  | 'dest-village'
  | 'dest-beaches'
  | 'food-indian'
  | 'food-chinese'
  | 'food-italian';

export type RoundVehicleId = 'ice-skates' | 'bulletkart' | 'car' | 'cycle';

/**
 * Authentic 3D Jammie Jar Mascot!
 * - Floating ribbed cream screw-cap hovering just slightly above the open jar rim
 * - RAZOR-SHARP 3D SCULPTED ROTATING EYEBALLS mounted directly on the floating cap
 *   that smoothly rotate & track your mouse cursor arrow in real time (plus periodic blinking)!
 * - High-DPI glossy jam jar body underneath with jam drip and huge happy toothy grin.
 */
export class AthleteRig {
  public readonly root = new THREE.Group();
  public readonly bodyPivot = new THREE.Group();
  public readonly torso = new THREE.Group();
  public readonly head = new THREE.Group(); // Floating eye-cap group!
  public readonly leftArm = new THREE.Group();
  public readonly rightArm = new THREE.Group();
  public readonly leftLeg = new THREE.Group();
  public readonly rightLeg = new THREE.Group();
  public readonly rightHandMount = new THREE.Group();
  public readonly leftHandMount = new THREE.Group();

  private jarBodyMat: THREE.MeshPhysicalMaterial;
  private mouthPanelMat: THREE.MeshStandardMaterial;
  private mouthTex: THREE.CanvasTexture;
  private lidMat: THREE.MeshStandardMaterial;
  private jamPoolMat: THREE.MeshPhysicalMaterial;
  private shoeMat: THREE.MeshStandardMaterial;
  private gloveMat: THREE.MeshStandardMaterial;
  private outlineMat: THREE.MeshBasicMaterial;
  private shadowTex: THREE.CanvasTexture;

  private headgearGroup = new THREE.Group();
  private outfitGroup = new THREE.Group();
  private outfitLeftSleeve = new THREE.Group();
  private outfitRightSleeve = new THREE.Group();
  private vehicleGroup = new THREE.Group();
  private jammieMeshes: THREE.Object3D[] = [];
  private mouthMeshes: THREE.Object3D[] = [];
  private superheroGroup = new THREE.Group();
  private superheroRightHand = new THREE.Group();
  private superheroLeftHand = new THREE.Group();
  private foodHandGroup = new THREE.Group();
  private activeOutfit: RoundOutfitId | null = null;
  private activeVehicle: RoundVehicleId | null = null;
  private activeFood: CuisineThemeId | null = null;
  private activeSuperhero: SuperheroThemeId | null = null;
  private rotatingEyeballs: THREE.Group[] = [];
  private eyeSocketGroups: THREE.Group[] = [];
  private shadesGroups: THREE.Group[] = [];

  private config: JammieCustomization = { ...DEFAULT_JAMMIE_CUSTOMIZATION };
  private pose: AthletePose = 'idle';
  private charge = 0;

  // Live cursor-tracking gaze state (-1..+1 normalized viewport coords)
  private targetLookX = 0;
  private targetLookY = 0;
  private currentLookX = 0;
  private currentLookY = 0;

  constructor(_accentHex = '#DF1F14', initialConfig?: JammieCustomization) {
    this.root.name = 'JammieMascot';
    if (initialConfig) {
      this.config = { ...initialConfig };
    }
    const flavor = getFlavorOption(this.config.flavor);

    this.jarBodyMat = new THREE.MeshPhysicalMaterial({
      color: flavor.bodyHex,
      roughness: 0.22,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    });
    this.jamPoolMat = new THREE.MeshPhysicalMaterial({
      color: flavor.bodyHex,
      roughness: 0.14,
      metalness: 0.04,
      clearcoat: 1.0,
    });
    this.mouthTex = createJammieJarMouthTexture(flavor.bodyHex, this.config.expression);
    this.mouthPanelMat = new THREE.MeshStandardMaterial({
      map: this.mouthTex,
      roughness: 0.28,
      metalness: 0.02,
    });
    this.lidMat = new THREE.MeshStandardMaterial({
      color: flavor.lidHex,
      roughness: 0.3,
      metalness: 0.1,
    });
    this.shoeMat = new THREE.MeshStandardMaterial({
      color: flavor.shoeHex,
      roughness: 0.52,
      metalness: 0.06,
    });
    this.gloveMat = new THREE.MeshStandardMaterial({
      color: '#F5F3EE',
      roughness: 0.45,
      metalness: 0.04,
    });
    const limbMat = new THREE.MeshStandardMaterial({
      color: '#111111',
      roughness: 0.72,
      metalness: 0.05,
    });
    this.outlineMat = new THREE.MeshBasicMaterial({
      color: '#111111',
      side: THREE.BackSide,
    });

    // Grounded soft contact shadow
    this.shadowTex = createContactShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.3, 2.3),
      new THREE.MeshBasicMaterial({
        map: this.shadowTex,
        transparent: true,
        opacity: 0.56,
        depthWrite: false,
      }),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.025;
    this.root.add(shadowPlane);

    // Body pivot at bottom of jar
    this.bodyPivot.position.y = 0.64;
    this.root.add(this.bodyPivot);
    this.root.add(this.vehicleGroup);

    // Torso = Chunky Glossy Open Jam Jar!
    this.torso.position.y = 0.05;
    this.bodyPivot.add(this.torso);

    const jarPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.56, 0.0),
      new THREE.Vector2(0.7, 0.14),
      new THREE.Vector2(0.73, 0.58),
      new THREE.Vector2(0.69, 0.98),
      new THREE.Vector2(0.56, 1.12),
      new THREE.Vector2(0.6, 1.2),
      new THREE.Vector2(0.52, 1.24),
      new THREE.Vector2(0.47, 1.15),
    ];
    const jarGeo = new THREE.LatheGeometry(jarPts, 32);
    const jarMesh = new THREE.Mesh(jarGeo, this.jarBodyMat);
    jarMesh.castShadow = true;
    this.torso.add(jarMesh);

    // Crisp comic ink silhouette outline around the jar
    const jarOutline = new THREE.Mesh(jarGeo, this.outlineMat);
    jarOutline.scale.set(1.052, 1.028, 1.052);
    jarOutline.position.y = -0.014;
    this.torso.add(jarOutline);

    // Sculpted glass rim collar + glossy jam pool inside the open jar top
    const jarRimRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.56, 0.065, 12, 32),
      new THREE.MeshStandardMaterial({ color: '#F5F3EE', roughness: 0.25, metalness: 0.1 }),
    );
    jarRimRing.rotation.x = Math.PI / 2;
    jarRimRing.position.y = 1.2;
    this.torso.add(jarRimRing);

    const jarRimInk = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.08, 10, 32), this.outlineMat);
    jarRimInk.rotation.x = Math.PI / 2;
    jarRimInk.position.y = 1.2;
    this.torso.add(jarRimInk);

    const jamPool = new THREE.Mesh(new THREE.CircleGeometry(0.52, 24), this.jamPoolMat);
    jamPool.rotation.x = -Math.PI / 2;
    jamPool.position.y = 1.18;
    this.torso.add(jamPool);

    // 3D Glossy Jam Drip bead oozing over the right shoulder of the jar rim
    const dripStem = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.16, 6, 10), this.jamPoolMat);
    dripStem.position.set(0.56, 1.04, 0.34);
    dripStem.rotation.z = -0.18;
    const dripOutline = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.17, 6, 10), this.outlineMat);
    dripOutline.position.copy(dripStem.position);
    dripOutline.rotation.copy(dripStem.rotation);
    this.torso.add(dripStem, dripOutline);

    // Curved Front & Back Giant Toothy Smile Panels on the Jar Body
    const mouthArcGeo = new THREE.CylinderGeometry(0.742, 0.742, 0.78, 28, 1, true, -Math.PI * 0.4, Math.PI * 0.8);
    const frontMouth = new THREE.Mesh(mouthArcGeo, this.mouthPanelMat);
    frontMouth.position.y = 0.56;
    frontMouth.rotation.y = Math.PI;
    this.torso.add(frontMouth);

    const rearMouth = new THREE.Mesh(mouthArcGeo, this.mouthPanelMat);
    rearMouth.position.y = 0.56;
    rearMouth.rotation.y = 0;
    this.torso.add(rearMouth);

    this.mouthMeshes.push(frontMouth, rearMouth);
    this.jammieMeshes.push(
      jarMesh,
      jarOutline,
      jarRimRing,
      jarRimInk,
      jamPool,
      dripStem,
      dripOutline,
      frontMouth,
      rearMouth,
    );

    // FLOATING SCREW-CAP LID WITH RAZOR-SHARP 3D ROTATING EYES ON THE CAP!
    this.head.position.set(0, 1.45, 0);
    this.torso.add(this.head);
    this.head.add(this.headgearGroup);
    this.rebuildHeadgear(this.config.headgear, this.config.expression);
    this.torso.add(this.outfitGroup);
    this.leftArm.add(this.outfitLeftSleeve);
    this.rightArm.add(this.outfitRightSleeve);
    this.torso.add(this.superheroGroup);
    this.rightHandMount.add(this.superheroRightHand);
    this.rightHandMount.add(this.foodHandGroup);
    this.leftHandMount.add(this.superheroLeftHand);

    // Chunky Cartoon Arms with Big Cream Arcade Gloves (clean outward shoulder clearance so hands hang 100% free!)
    this.leftArm.position.set(-0.76, 0.72, 0);
    this.torso.add(this.leftArm);
    const lArmLimb = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.42, 6, 12), limbMat);
    lArmLimb.position.y = -0.26;
    lArmLimb.castShadow = true;
    const lGlove = new THREE.Mesh(new THREE.SphereGeometry(0.185, 16, 14), this.gloveMat);
    lGlove.scale.set(1.04, 0.96, 1.12);
    lGlove.position.y = -0.57;
    lGlove.castShadow = true;
    const lGloveInk = new THREE.Mesh(new THREE.SphereGeometry(0.205, 14, 12), this.outlineMat);
    lGloveInk.position.copy(lGlove.position);
    const lCuff = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.036, 8, 16), this.lidMat);
    lCuff.rotation.x = Math.PI / 2;
    lCuff.position.y = -0.44;
    this.leftArm.add(lArmLimb, lGlove, lGloveInk, lCuff);
    this.leftHandMount.position.set(0, -0.58, 0);
    this.leftArm.add(this.leftHandMount);

    this.rightArm.position.set(0.76, 0.72, 0);
    this.torso.add(this.rightArm);
    const rArmLimb = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.42, 6, 12), limbMat);
    rArmLimb.position.y = -0.26;
    rArmLimb.castShadow = true;
    const rGlove = new THREE.Mesh(new THREE.SphereGeometry(0.185, 16, 14), this.gloveMat);
    rGlove.scale.set(1.04, 0.96, 1.12);
    rGlove.position.y = -0.57;
    rGlove.castShadow = true;
    const rGloveInk = new THREE.Mesh(new THREE.SphereGeometry(0.205, 14, 12), this.outlineMat);
    rGloveInk.position.copy(rGlove.position);
    const rCuff = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.036, 8, 16), this.lidMat);
    rCuff.rotation.x = Math.PI / 2;
    rCuff.position.y = -0.44;
    this.rightArm.add(rArmLimb, rGlove, rGloveInk, rCuff);
    this.rightHandMount.position.set(0, -0.58, 0);
    this.rightArm.add(this.rightHandMount);

    // Springy Cartoon Legs with Chunky Arcade Sneakers
    this.leftLeg.position.set(-0.26, 0.06, 0);
    this.bodyPivot.add(this.leftLeg);
    const lLegLimb = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.34, 6, 12), limbMat);
    lLegLimb.position.y = -0.24;
    lLegLimb.castShadow = true;
    const lShoe = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.22, 0.54), this.shoeMat);
    lShoe.position.set(0, -0.51, -0.07);
    lShoe.castShadow = true;
    const lSole = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.08, 0.58), this.gloveMat);
    lSole.position.set(0, -0.61, -0.07);
    this.leftLeg.add(lLegLimb, lShoe, lSole);

    this.rightLeg.position.set(0.26, 0.06, 0);
    this.bodyPivot.add(this.rightLeg);
    const rLegLimb = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.34, 6, 12), limbMat);
    rLegLimb.position.y = -0.24;
    rLegLimb.castShadow = true;
    const rShoe = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.22, 0.54), this.shoeMat);
    rShoe.position.set(0, -0.51, -0.07);
    rShoe.castShadow = true;
    const rSole = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.08, 0.58), this.gloveMat);
    rSole.position.set(0, -0.61, -0.07);
    this.rightLeg.add(rLegLimb, rShoe, rSole);
  }

  /**
   * Builds crisp, high-poly 3D sculpted rotating eyeballs (or 3D Heart Shades) on a face side
   * of the floating screw-cap so eyes look vinyl-toy crisp and physically rotate to follow your cursor!
   */
  private buildSculptedCapEyes(
    parent: THREE.Group,
    capRadius: number,
    expression: JammieExpressionId,
    faceDir: 1 | -1,
  ): void {
    const inkMat = new THREE.MeshBasicMaterial({ color: '#111111' });
    const scleraMat = new THREE.MeshPhysicalMaterial({
      color: '#FFFFFF',
      roughness: 0.1,
      metalness: 0.02,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const pupilMat = new THREE.MeshPhysicalMaterial({
      color: '#0D0D10',
      roughness: 0.08,
      metalness: 0.08,
      clearcoat: 1.0,
    });
    const highlightMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });
    const goldMat = new THREE.MeshStandardMaterial({
      color: '#E8A812',
      emissive: new THREE.Color('#B45309'),
      emissiveIntensity: 0.35,
      roughness: 0.2,
      metalness: 0.8,
    });

    const faceAnchor = new THREE.Group();
    // faceDir = 1 faces +Z (landing camera); faceDir = -1 rotates 180 deg to face -Z (downrange)
    faceAnchor.rotation.y = faceDir === 1 ? 0 : Math.PI;
    parent.add(faceAnchor);

    if (expression === 'shades') {
      const shadesHolder = new THREE.Group();
      shadesHolder.position.set(0, 0.01, capRadius + 0.02);

      const heartGeo = createHeartShadeGeometry(0.22);
      const heartMat = new THREE.MeshPhysicalMaterial({
        color: '#DF1F14',
        roughness: 0.12,
        metalness: 0.08,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
      });
      const heartBorderGeo = createHeartShadeGeometry(0.26);

      [-0.2, 0.2].forEach((ex, idx) => {
        const lensGroup = new THREE.Group();
        lensGroup.position.set(ex, 0, -0.025);
        lensGroup.rotation.y = idx === 0 ? -0.24 : 0.24;

        const border = new THREE.Mesh(heartBorderGeo, inkMat);
        border.position.z = -0.012;
        const lens = new THREE.Mesh(heartGeo, heartMat);
        lens.position.z = 0.008;

        // Crisp glossy lens reflection pill
        const shine = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.055, 4, 8), highlightMat);
        shine.position.set(-0.055, 0.035, 0.055);
        shine.rotation.z = 0.45;

        lensGroup.add(border, lens, shine);
        shadesHolder.add(lensGroup);
      });

      // Nose bridge connecting the two heart lenses
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.042, 0.04), inkMat);
      bridge.position.set(0, 0.02, 0.015);
      shadesHolder.add(bridge);

      faceAnchor.add(shadesHolder);
      this.shadesGroups.push(shadesHolder);
      return;
    }

    // Two sculpted 3D rotating eyeballs seated symmetrically on the front curve of the cap!
    const eyeSpacing = 0.195;
    [-eyeSpacing, eyeSpacing].forEach((ex, idx) => {
      const isLeft = idx === 0;
      const socket = new THREE.Group();
      // Place slightly embedded on the cap curve so rims sit flush on the cylinder
      const angleY = isLeft ? -0.28 : 0.28;
      socket.position.set(Math.sin(angleY) * (capRadius - 0.01), 0.0, Math.cos(angleY) * (capRadius - 0.01));
      socket.rotation.y = angleY;
      faceAnchor.add(socket);
      this.eyeSocketGroups.push(socket);

      // Crisp 3D ink-black outer comic rim framing the glossy white eyeball
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.026, 14, 36), inkMat);
      rim.position.z = 0.025;
      socket.add(rim);

      // Rotating 3D Eyeball Pivot — rotates smoothly in X & Y to track the user's cursor arrow!
      const eyeball = new THREE.Group();
      eyeball.position.z = 0.01;
      socket.add(eyeball);
      this.rotatingEyeballs.push(eyeball);

      // High-poly porcelain-white eyeball sphere (slightly flattened back-to-front so it fits sleekly on cap)
      const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.145, 32, 24), scleraMat);
      sclera.scale.set(1.0, 1.06, 0.78);
      eyeball.add(sclera);

      if (expression === 'hyped') {
        // Gleaming 3D 4-point comic star pupil + golden center gem!
        const starGeo = createStarPupilGeometry(0.088, 0.032);
        const starMesh = new THREE.Mesh(starGeo, pupilMat);
        starMesh.position.set(0, 0, 0.105);
        const gem = new THREE.Mesh(new THREE.SphereGeometry(0.026, 16, 12), goldMat);
        gem.position.set(0, 0, 0.132);
        const glint = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), highlightMat);
        glint.position.set(0.022, 0.022, 0.138);
        eyeball.add(starMesh, gem, glint);
      } else {
        // Crisp jet-black 3D glossy iris/pupil dome + twin specular catchlights
        const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.068, 24, 18), pupilMat);
        pupil.scale.set(1.0, 1.08, 0.36);
        pupil.position.set(0, 0, 0.106);

        const bigSparkle = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), highlightMat);
        bigSparkle.position.set(0.026, 0.028, 0.128);

        const miniSparkle = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), highlightMat);
        miniSparkle.position.set(-0.022, -0.024, 0.126);

        eyeball.add(pupil, bigSparkle, miniSparkle);
      }

      if (expression === 'focused') {
        // Bold sculpted 3D angled competitive comic eyebrow bar above each socket
        const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.22, 6, 10), inkMat);
        brow.position.set(0, 0.125, 0.095);
        brow.rotation.z = isLeft ? Math.PI / 2 - 0.34 : Math.PI / 2 + 0.34;
        socket.add(brow);
      }
    });
  }

  private rebuildHeadgear(headgear: JammieHeadgearId, expression: JammieExpressionId): void {
    this.rotatingEyeballs = [];
    this.eyeSocketGroups = [];
    this.shadesGroups = [];

    while (this.headgearGroup.children.length > 0) {
      const child = this.headgearGroup.children[0];
      this.headgearGroup.remove(child);
      child.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
      });
    }

    // CORE FLOATING SCREW-CAP CYLINDER
    const capRadius = 0.62;
    const capHeight = 0.44;
    const inkMat = new THREE.MeshBasicMaterial({ color: '#111111' });

    const baseLid = new THREE.Mesh(
      new THREE.CylinderGeometry(capRadius, capRadius * 1.015, capHeight, 36),
      this.lidMat,
    );
    baseLid.castShadow = true;
    this.headgearGroup.add(baseLid);

    // Bold black cartoon ink silhouette around the floating cap
    const lidOutline = new THREE.Mesh(
      new THREE.CylinderGeometry(capRadius * 1.055, capRadius * 1.07, capHeight * 1.08, 36),
      this.outlineMat,
    );
    this.headgearGroup.add(lidOutline);

    // Sculpted 3D vertical screw-cap knurling ribs around the left & right flanks!
    const ribMat = new THREE.MeshStandardMaterial({ color: '#DFDBD2', roughness: 0.45 });
    const ribCount = 24;
    for (let i = 0; i < ribCount; i++) {
      const a = (i / ribCount) * Math.PI * 2;
      // Leave clean smooth front (+Z) & rear (-Z) zones where the 3D sculpted eyes sit!
      const absCos = Math.abs(Math.cos(a));
      if (absCos > 0.68) continue;
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.028, capHeight * 0.84, 0.03), ribMat);
      rib.position.set(Math.sin(a) * (capRadius + 0.005), 0, Math.cos(a) * (capRadius + 0.005));
      rib.rotation.y = a;
      this.headgearGroup.add(rib);
    }

    // Top & bottom crisp ink bead rings on the cap
    const topEdge = new THREE.Mesh(new THREE.TorusGeometry(capRadius, 0.028, 10, 36), inkMat);
    topEdge.rotation.x = Math.PI / 2;
    topEdge.position.y = capHeight * 0.5;

    const botEdge = new THREE.Mesh(new THREE.TorusGeometry(capRadius * 1.015, 0.03, 10, 36), inkMat);
    botEdge.rotation.x = Math.PI / 2;
    botEdge.position.y = -capHeight * 0.5;
    this.headgearGroup.add(topEdge, botEdge);

    // HIGH-DEFINITION 3D SCULPTED ROTATING EYES ON BOTH FRONT (+Z) & REAR (-Z) OF THE CAP!
    this.buildSculptedCapEyes(this.headgearGroup, capRadius, expression, 1);
    this.buildSculptedCapEyes(this.headgearGroup, capRadius, expression, -1);

    // Optional Hat / Accessory sitting cleanly ON TOP of the floating eye-cap
    if (headgear === 'headband') {
      const awningGroup = new THREE.Group();
      awningGroup.position.y = capHeight * 0.5 + 0.04;
      const stripeCount = 6;
      const totalW = 1.48;
      const stripeW = totalW / stripeCount;
      for (let i = 0; i < stripeCount; i++) {
        const isRed = i % 2 === 0;
        const slat = new THREE.Mesh(
          new THREE.BoxGeometry(stripeW - 0.01, 0.24, 0.92),
          new THREE.MeshStandardMaterial({
            color: isRed ? '#DF1F14' : '#F5F3EE',
            roughness: 0.45,
          }),
        );
        slat.position.set(-totalW / 2 + stripeW * (i + 0.5), 0.14, 0.08);
        slat.rotation.x = 0.28;
        slat.castShadow = true;
        awningGroup.add(slat);
      }
      const awningRim = new THREE.Mesh(new THREE.BoxGeometry(totalW + 0.06, 0.06, 0.96), inkMat);
      awningRim.position.set(0, 0.27, 0.02);
      awningRim.rotation.x = 0.28;
      awningGroup.add(awningRim);
      this.headgearGroup.add(awningGroup);
    } else if (headgear === 'cap') {
      const bandMat = new THREE.MeshStandardMaterial({ color: '#F06418', roughness: 0.35 });
      const padMat = new THREE.MeshStandardMaterial({ color: '#F5F3EE', roughness: 0.6 });
      const arch = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.075, 10, 26, Math.PI), bandMat);
      arch.position.y = 0.04;
      const archOutline = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.095, 8, 26, Math.PI), this.outlineMat);
      archOutline.position.y = 0.04;
      this.headgearGroup.add(arch, archOutline);

      [-0.76, 0.76].forEach((sideX) => {
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.16, 16), bandMat);
        cup.rotation.z = Math.PI / 2;
        cup.position.set(sideX, 0.0, 0);
        const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.08, 16), padMat);
        pad.rotation.z = Math.PI / 2;
        pad.position.set(sideX * 0.88, 0.0, 0);
        this.headgearGroup.add(cup, pad);
      });
    } else if (headgear === 'crown') {
      const goldMat = new THREE.MeshPhysicalMaterial({
        color: '#E8A812',
        emissive: new THREE.Color('#B45309'),
        emissiveIntensity: 0.28,
        metalness: 0.85,
        roughness: 0.18,
        clearcoat: 0.8,
      });
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.4, 0.2, 16), goldMat);
      ring.position.y = capHeight * 0.5 + 0.12;
      this.headgearGroup.add(ring);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.3, 8), goldMat);
        spike.position.set(Math.cos(a) * 0.38, capHeight * 0.5 + 0.32, Math.sin(a) * 0.38);
        this.headgearGroup.add(spike);
      }
    }
  }

  /**
   * Feeds normalized viewport pointer coordinates (-1..+1 in X and Y) so Jammie's 3D sculpted
   * eyeballs and floating eye-cap smoothly rotate to follow the user's cursor arrow!
   */
  public setLookTarget(nx: number, ny: number): void {
    this.targetLookX = THREE.MathUtils.clamp(nx, -1, 1);
    this.targetLookY = THREE.MathUtils.clamp(ny, -1, 1);
  }

  public applyCustomization(next: JammieCustomization): void {
    this.config = { ...next };
    const flavor = getFlavorOption(next.flavor);

    this.jarBodyMat.color.set(flavor.bodyHex);
    this.jamPoolMat.color.set(flavor.bodyHex);
    this.lidMat.color.set(flavor.lidHex);
    this.shoeMat.color.set(flavor.shoeHex);

    const oldMouth = this.mouthTex;
    this.mouthTex = createJammieJarMouthTexture(flavor.bodyHex, next.expression);
    this.mouthPanelMat.map = this.mouthTex;
    this.mouthPanelMat.needsUpdate = true;
    oldMouth.dispose();

    this.rebuildHeadgear(next.headgear, next.expression);
  }

  public getCustomization(): JammieCustomization {
    return { ...this.config };
  }

  public setAccentColor(_hex: string): void {
    // Player's custom Jammie flavor remains consistent across all 12 stages!
  }

  public setPose(pose: AthletePose, charge = 0): void {
    this.pose = pose;
    this.charge = charge;
  }

  public clearHands(): void {
    while (this.rightHandMount.children.length > 0) {
      this.rightHandMount.remove(this.rightHandMount.children[0]);
    }
    while (this.leftHandMount.children.length > 0) {
      this.leftHandMount.remove(this.leftHandMount.children[0]);
    }
    this.rightHandMount.add(this.superheroRightHand);
    this.rightHandMount.add(this.foodHandGroup);
    this.leftHandMount.add(this.superheroLeftHand);
  }

  public update(dt: number, elapsed: number): void {
    const k = 12;
    const damp = (curr: number, target: number) => THREE.MathUtils.damp(curr, target, k, dt);
    const bounce = Math.abs(Math.sin(elapsed * 3.4)) * 0.045;

    // Smoothly track pointer arrow gaze
    this.currentLookX = THREE.MathUtils.damp(this.currentLookX, this.targetLookX, 14, dt);
    this.currentLookY = THREE.MathUtils.damp(this.currentLookY, this.targetLookY, 14, dt);

    // Rotate every 3D sculpted eyeball toward the cursor arrow!
    const eyeRotY = THREE.MathUtils.clamp(this.currentLookX * 0.56, -0.58, 0.58);
    const eyeRotX = THREE.MathUtils.clamp(-this.currentLookY * 0.44, -0.46, 0.46);
    for (let i = 0; i < this.rotatingEyeballs.length; i++) {
      // Rear eyeballs (indices 2, 3) are mounted inside a 180-deg flipped anchor, so invert horizontal yaw
      const isRear = i >= 2;
      this.rotatingEyeballs[i].rotation.y = isRear ? -eyeRotY : eyeRotY;
      this.rotatingEyeballs[i].rotation.x = eyeRotX;
    }

    // Subtle playful tilt on 3D Heart Shades following the pointer too
    for (let i = 0; i < this.shadesGroups.length; i++) {
      const isRear = i >= 1;
      this.shadesGroups[i].rotation.y = (isRear ? -1 : 1) * this.currentLookX * 0.14;
      this.shadesGroups[i].rotation.x = -this.currentLookY * 0.1;
    }

    // Natural cute periodic blink every ~4.1 seconds
    const blinkCycle = elapsed % 4.1;
    const blinkScaleY =
      blinkCycle > 3.94 && blinkCycle < 4.07
        ? Math.max(0.14, Math.abs(Math.cos(((blinkCycle - 3.94) / 0.13) * Math.PI)))
        : 1.0;
    for (let i = 0; i < this.eyeSocketGroups.length; i++) {
      this.eyeSocketGroups[i].scale.y = blinkScaleY;
    }

    let bodyY = 0.64 + bounce;
    let squashY = 1.0 - this.charge * 0.12;
    let squashXZ = 1.0 + this.charge * 0.08;
    let torsoRotX = 0.03;
    let torsoRotY = 0;
    // Truly free, relaxed outward-hanging arms swinging loosely & naturally at Jammie's sides
    // (negative Z on left arm and positive Z on right arm swing hands outward away from the jar belly)
    let lArmX = 0.08 + Math.sin(elapsed * 2.5) * 0.26 - this.currentLookY * 0.16;
    let lArmZ = -0.34 - Math.sin(elapsed * 2.0) * 0.08 + this.currentLookX * 0.08;
    let lArmY = Math.sin(elapsed * 1.8) * 0.22;
    let rArmX = 0.08 - Math.sin(elapsed * 2.5) * 0.26 - this.currentLookY * 0.16;
    let rArmZ = 0.34 + Math.sin(elapsed * 2.0 + 0.7) * 0.08 + this.currentLookX * 0.08;
    let rArmY = -Math.sin(elapsed * 1.8) * 0.22;
    let rArmPosZ = 0;
    let lLegX = 0;
    let rLegX = 0;

    // Playful floating eye-cap hovering just slightly above jar rim + gently turning toward cursor!
    let capHoverY = 1.45 + Math.sin(elapsed * 3.8) * 0.026;
    let capTiltZ = Math.sin(elapsed * 2.4) * 0.075 - this.currentLookX * 0.06;
    let capTiltX = Math.cos(elapsed * 2.0) * 0.025 - this.currentLookY * 0.12;
    let capTurnY = this.currentLookX * 0.26;

    const c = this.charge;

    switch (this.pose) {
      case 'archery-aim':
        torsoRotY = 0.28;
        lArmX = Math.PI / 2;
        lArmZ = 0.04;
        rArmX = Math.PI / 2 - 0.04;
        rArmZ = 0.28;
        rArmPosZ = 0.16 + c * 0.34;
        capHoverY = 1.44 + c * 0.025;
        capTiltZ = -0.07;
        capTurnY = this.currentLookX * 0.15;
        break;
      case 'archery-release':
        torsoRotY = 0.18;
        lArmX = Math.PI / 2 + 0.04;
        lArmZ = 0.04;
        rArmX = 1.15;
        rArmZ = -0.65;
        rArmPosZ = 0.42;
        squashY = 1.09;
        squashXZ = 0.94;
        capHoverY = 1.54;
        capTiltZ = 0.12;
        break;
      case 'throw-aim':
        torsoRotY = -0.55 - c * 0.25;
        torsoRotX = -0.14 - c * 0.14;
        rArmX = 2.6 + c * 0.35;
        lArmX = 1.2;
        lLegX = 0.35;
        rLegX = -0.35;
        break;
      case 'throw-release':
        torsoRotY = 0.42;
        torsoRotX = 0.32;
        rArmX = 0.7;
        lArmX = -0.5;
        lLegX = -0.35;
        rLegX = 0.42;
        squashY = 1.12;
        capHoverY = 1.56;
        break;
      case 'kick-aim':
        rLegX = -0.5 - c * 0.55;
        lArmZ = 0.75;
        rArmZ = -0.75;
        break;
      case 'kick-strike':
        torsoRotX = -0.18;
        rLegX = 1.2;
        lLegX = -0.2;
        lArmX = 0.95;
        rArmX = -0.65;
        squashY = 1.1;
        capHoverY = 1.56;
        break;
      case 'bat-aim':
        torsoRotY = -0.88 - c * 0.3;
        rArmX = 1.5;
        lArmX = 1.3;
        rArmZ = -0.55;
        lArmZ = -0.35;
        break;
      case 'bat-swing':
        torsoRotY = 1.0;
        rArmX = 1.65;
        lArmX = 1.55;
        rArmZ = 0.75;
        lArmZ = 0.65;
        squashY = 1.08;
        capHoverY = 1.55;
        break;
      case 'hoops-aim':
        bodyY = 0.58 - c * 0.14;
        rArmX = 2.1 + c * 0.35;
        lArmX = 1.9 + c * 0.3;
        break;
      case 'hoops-shoot':
        bodyY = 1.32;
        torsoRotX = -0.12;
        rArmX = 2.85;
        lArmX = 2.55;
        squashY = 1.15;
        squashXZ = 0.9;
        capHoverY = 1.6;
        break;
      case 'bowl-aim':
        bodyY = 0.54;
        torsoRotX = 0.32;
        rArmX = -0.85 - c * 0.7;
        lArmZ = 0.65;
        lLegX = 0.3;
        rLegX = -0.35;
        break;
      case 'bowl-release':
        bodyY = 0.52;
        torsoRotX = 0.38;
        rArmX = 1.55;
        lArmZ = 0.8;
        lLegX = 0.45;
        rLegX = -0.5;
        break;
      case 'golf-aim':
        torsoRotX = 0.32;
        torsoRotY = -0.55 - c * 0.45;
        rArmX = 0.85 + c * 0.55;
        lArmX = 0.85 + c * 0.5;
        break;
      case 'golf-swing':
        torsoRotX = 0.15;
        torsoRotY = 0.85;
        rArmX = 2.0;
        lArmX = 1.95;
        capHoverY = 1.55;
        break;
      case 'racket-aim':
        torsoRotY = -0.6 - c * 0.3;
        rArmX = 1.1;
        rArmZ = -1.1 - c * 0.3;
        lArmX = 1.1;
        break;
      case 'racket-smash':
        torsoRotY = 0.72;
        rArmX = 1.9;
        rArmZ = 0.72;
        squashY = 1.1;
        capHoverY = 1.55;
        break;
      case 'disc-aim':
        torsoRotY = 0.82 + c * 0.32;
        rArmX = 1.45;
        rArmZ = 0.85;
        lArmZ = 0.45;
        break;
      case 'disc-release':
        torsoRotY = -0.82;
        rArmX = 1.55;
        rArmZ = -1.15;
        break;
      case 'finale-charge':
        bodyY = 0.64 + Math.sin(elapsed * 12) * 0.04;
        rArmX = 2.6;
        lArmX = 2.6;
        rArmZ = -0.35;
        lArmZ = 0.35;
        capHoverY = 1.54 + Math.sin(elapsed * 14) * 0.04;
        break;
      case 'finale-launch':
        bodyY = 1.28;
        torsoRotX = 0.22;
        rArmX = 1.75;
        lArmX = 1.75;
        squashY = 1.16;
        squashXZ = 0.9;
        capHoverY = 1.62;
        break;
      case 'celebrate':
        bodyY = 0.7 + Math.abs(Math.sin(elapsed * 6.5)) * 0.3;
        rArmX = 2.8;
        lArmX = 2.8;
        rArmZ = -0.45;
        lArmZ = 0.45;
        squashY = 1 + Math.sin(elapsed * 13) * 0.07;
        squashXZ = 1 - Math.sin(elapsed * 13) * 0.04;
        capHoverY = 1.52 + Math.abs(Math.sin(elapsed * 6.5)) * 0.14;
        capTiltZ = Math.sin(elapsed * 6.5) * 0.15;
        break;
      default:
        break;
    }

    this.bodyPivot.position.y = damp(this.bodyPivot.position.y, bodyY);
    this.torso.scale.set(
      damp(this.torso.scale.x, squashXZ),
      damp(this.torso.scale.y, squashY),
      damp(this.torso.scale.z, squashXZ),
    );
    this.torso.rotation.x = damp(this.torso.rotation.x, torsoRotX);
    this.torso.rotation.y = damp(this.torso.rotation.y, torsoRotY);

    // Floating eye-cap spring physics + smooth cursor tracking
    this.head.position.y = damp(this.head.position.y, capHoverY);
    this.head.rotation.z = damp(this.head.rotation.z, capTiltZ);
    this.head.rotation.x = damp(this.head.rotation.x, capTiltX);
    this.head.rotation.y = damp(this.head.rotation.y, capTurnY);

    this.leftArm.rotation.x = damp(this.leftArm.rotation.x, lArmX);
    this.leftArm.rotation.y = damp(this.leftArm.rotation.y, this.pose === 'idle' ? lArmY : 0);
    this.leftArm.rotation.z = damp(this.leftArm.rotation.z, lArmZ);
    this.rightArm.rotation.x = damp(this.rightArm.rotation.x, rArmX);
    this.rightArm.rotation.y = damp(this.rightArm.rotation.y, this.pose === 'idle' ? rArmY : 0);
    this.rightArm.rotation.z = damp(this.rightArm.rotation.z, rArmZ);
    this.rightArm.position.z = damp(this.rightArm.position.z, rArmPosZ);
    this.leftLeg.rotation.x = damp(this.leftLeg.rotation.x, lLegX);
    this.rightLeg.rotation.x = damp(this.rightLeg.rotation.x, rLegX);
  }

  public setRoundOutfit(outfit: RoundOutfitId | null): void {
    if (this.activeOutfit === outfit) return;
    this.activeOutfit = outfit;

    const clearOutfitGroup = (group: THREE.Group) => {
      while (group.children.length > 0) {
        const child = group.children[0];
        group.remove(child);
        child.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const mesh = obj as THREE.Mesh;
            mesh.geometry.dispose();
            if (Array.isArray(mesh.material)) {
              mesh.material.forEach((m) => {
                (m as THREE.MeshStandardMaterial).map?.dispose();
                m.dispose();
              });
            } else {
              (mesh.material as THREE.MeshStandardMaterial).map?.dispose();
              mesh.material.dispose();
            }
          }
        });
      }
    };
    clearOutfitGroup(this.outfitGroup);
    clearOutfitGroup(this.outfitLeftSleeve);
    clearOutfitGroup(this.outfitRightSleeve);

    const flavor = getFlavorOption(this.config.flavor);
    this.jarBodyMat.color.set(flavor.bodyHex);
    this.lidMat.color.set(flavor.lidHex);

    const setJammieVisible = (visible: boolean) => {
      for (const m of this.jammieMeshes) m.visible = visible;
      this.head.visible = visible;
    };
    setJammieVisible(true);
    for (const m of this.mouthMeshes) {
      m.position.y = 0.56;
      m.scale.y = 1;
    }

    if (!outfit) return;

    const addJerseyBand = (primary: string, secondary: string) => {
      const band = new THREE.Mesh(
        new THREE.CylinderGeometry(0.585, 0.585, 0.42, 24, 1, true),
        new THREE.MeshStandardMaterial({ color: primary, roughness: 0.5, side: THREE.DoubleSide }),
      );
      band.position.y = 0.72;
      const stripe = new THREE.Mesh(
        new THREE.TorusGeometry(0.59, 0.045, 8, 28),
        new THREE.MeshStandardMaterial({ color: secondary, roughness: 0.4 }),
      );
      stripe.rotation.x = Math.PI / 2;
      stripe.position.y = 0.92;
      this.outfitGroup.add(band, stripe);
    };

    const dressJammieInJersey = (opts: {
      jerseyHex: string;
      trimHex: string;
      lidHex: string;
      num: string;
      name: string;
      hasBeard?: boolean;
      hasHair?: boolean;
      hasHeadband?: boolean;
    }) => {
      setJammieVisible(true);
      this.jarBodyMat.color.set(opts.jerseyHex);
      this.lidMat.color.set(opts.lidHex);
      for (const m of this.mouthMeshes) {
        m.position.y = 0.74;
        m.scale.y = 0.72;
      }

      // Proper Jersey Collar at top of jar + Jersey Sleeves on both arms
      const collar = new THREE.Mesh(
        new THREE.TorusGeometry(0.56, 0.055, 10, 28),
        new THREE.MeshStandardMaterial({ color: opts.trimHex, roughness: 0.45 }),
      );
      collar.rotation.x = Math.PI / 2;
      collar.position.y = 1.14;
      this.outfitGroup.add(collar);

      const sleeveMat = new THREE.MeshStandardMaterial({ color: opts.jerseyHex, roughness: 0.48 });
      const cuffMat = new THREE.MeshStandardMaterial({ color: opts.trimHex, roughness: 0.42 });
      const sleeveGeo = new THREE.CylinderGeometry(0.135, 0.145, 0.28, 16);
      const cuffGeo = new THREE.TorusGeometry(0.145, 0.025, 8, 18);

      for (const sleeveGroup of [this.outfitLeftSleeve, this.outfitRightSleeve]) {
        const sleeve = new THREE.Mesh(sleeveGeo, sleeveMat);
        sleeve.position.y = -0.14;
        const cuff = new THREE.Mesh(cuffGeo, cuffMat);
        cuff.rotation.x = Math.PI / 2;
        cuff.position.y = -0.27;
        sleeveGroup.add(sleeve, cuff);
      }

      const canvas = document.createElement('canvas');
      canvas.width = 1024;
      canvas.height = 512;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = opts.jerseyHex;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Collar & bottom trim
      ctx.fillStyle = opts.trimHex;
      ctx.fillRect(0, 0, canvas.width, 44);
      ctx.fillRect(0, canvas.height - 34, canvas.width, 34);

      // Print Name & Number crisply on front & back of the Jammie jar
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const cx of [256, 768]) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 52px system-ui, -apple-system, sans-serif';
        ctx.fillText(opts.name, cx, 130);
        ctx.fillStyle = opts.trimHex;
        ctx.font = '900 185px system-ui, -apple-system, sans-serif';
        ctx.fillText(opts.num, cx, 315);
      }

      const jerseyTex = new THREE.CanvasTexture(canvas);
      jerseyTex.colorSpace = THREE.SRGBColorSpace;
      jerseyTex.anisotropy = 4;

      // Wrap jersey cleanly around the lower/mid Jammie jar body (below the grin)
      const jersey = new THREE.Mesh(
        new THREE.CylinderGeometry(0.752, 0.742, 0.48, 32, 1, true),
        new THREE.MeshStandardMaterial({
          map: jerseyTex,
          emissive: new THREE.Color('#FFFFFF'),
          emissiveMap: jerseyTex,
          emissiveIntensity: 0.65,
          roughness: 0.45,
          side: THREE.DoubleSide,
        }),
      );
      jersey.position.y = 0.28;
      jersey.rotation.y = Math.PI / 2;
      this.outfitGroup.add(jersey);

      // High-contrast self-lit front & back nameplate badges so Name + Number are big & easy to read
      const plateCanvas = document.createElement('canvas');
      plateCanvas.width = 640;
      plateCanvas.height = 340;
      const pCtx = plateCanvas.getContext('2d')!;
      pCtx.fillStyle = opts.jerseyHex;
      pCtx.fillRect(0, 0, plateCanvas.width, plateCanvas.height);
      pCtx.strokeStyle = opts.trimHex;
      pCtx.lineWidth = 20;
      pCtx.strokeRect(10, 10, plateCanvas.width - 20, plateCanvas.height - 20);

      pCtx.textAlign = 'center';
      pCtx.textBaseline = 'middle';
      pCtx.fillStyle = '#FFFFFF';
      pCtx.font = '900 116px system-ui, -apple-system, sans-serif';
      pCtx.fillText(opts.name, 320, 96, 580);

      pCtx.fillStyle = opts.trimHex;
      pCtx.font = '900 165px system-ui, -apple-system, sans-serif';
      pCtx.fillText(opts.num, 320, 236);

      const plateTex = new THREE.CanvasTexture(plateCanvas);
      plateTex.colorSpace = THREE.SRGBColorSpace;
      plateTex.anisotropy = 4;

      const plateMat = new THREE.MeshBasicMaterial({ map: plateTex });
      const plateGeo = new THREE.PlaneGeometry(1.06, 0.56);

      const frontPlate = new THREE.Mesh(plateGeo, plateMat);
      frontPlate.position.set(0, 0.30, 0.762);

      const backPlate = new THREE.Mesh(plateGeo, plateMat);
      backPlate.position.set(0, 0.30, -0.762);
      backPlate.rotation.y = Math.PI;

      this.outfitGroup.add(frontPlate, backPlate);

      if (opts.hasHair) {
        const hair = new THREE.Mesh(
          new THREE.SphereGeometry(0.42, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.48),
          new THREE.MeshStandardMaterial({ color: '#1C1917', roughness: 0.78 }),
        );
        hair.scale.set(1.18, 0.55, 1.05);
        hair.position.y = 1.84;
        this.outfitGroup.add(hair);
      }

      if (opts.hasBeard) {
        const beard = new THREE.Mesh(
          new THREE.TorusGeometry(0.58, 0.08, 10, 28, Math.PI),
          new THREE.MeshStandardMaterial({ color: '#1C1917', roughness: 0.85 }),
        );
        beard.rotation.x = Math.PI / 2;
        beard.rotation.z = Math.PI;
        beard.position.set(0, 0.24, 0);
        this.outfitGroup.add(beard);
      }

      if (opts.hasHeadband) {
        const headband = new THREE.Mesh(
          new THREE.TorusGeometry(0.62, 0.055, 8, 28),
          new THREE.MeshStandardMaterial({ color: opts.trimHex, roughness: 0.5 }),
        );
        headband.rotation.x = Math.PI / 2;
        headband.position.y = 1.62;
        this.outfitGroup.add(headband);
      }
    };

    if (outfit === 'sport-cricket-dhoni') {
      // MS Dhoni #7 India Jersey (Q1)
      dressJammieInJersey({
        jerseyHex: '#1D4ED8',
        trimHex: '#F97316',
        lidHex: '#1E3A8A',
        num: '7',
        name: 'DHONI',
        hasHair: true,
      });
    } else if (outfit === 'sport-cricket' || outfit === 'sport-cricket-virat') {
      // Virat Kohli #18 India Jersey (Q2)
      dressJammieInJersey({
        jerseyHex: '#1D4ED8',
        trimHex: '#F97316',
        lidHex: '#1E3A8A',
        num: '18',
        name: 'VIRAT',
        hasHair: true,
        hasBeard: true,
      });
    } else if (outfit === 'sport-cricket-rohit') {
      // Rohit Sharma #45 India Jersey (Q3)
      dressJammieInJersey({
        jerseyHex: '#1D4ED8',
        trimHex: '#F97316',
        lidHex: '#1E3A8A',
        num: '45',
        name: 'ROHIT',
        hasHair: true,
        hasBeard: true,
      });
    } else if (outfit === 'sport-football' || outfit === 'sport-football-ronaldo') {
      // Cristiano Ronaldo #7 Portugal Crimson & Gold Jersey (Q1)
      dressJammieInJersey({
        jerseyHex: '#B91C1C',
        trimHex: '#FACC15',
        lidHex: '#991B1B',
        num: '7',
        name: 'RONALDO',
        hasHair: true,
      });
    } else if (outfit === 'sport-football-messi') {
      // Lionel Messi #10 Argentina Sky Blue & White Jersey (Q2)
      dressJammieInJersey({
        jerseyHex: '#0284C7',
        trimHex: '#F8FAFC',
        lidHex: '#0369A1',
        num: '10',
        name: 'MESSI',
        hasHair: true,
        hasBeard: true,
      });
    } else if (outfit === 'sport-football-neymar') {
      // Neymar Jr #10 Brazil Canary Gold & Green Jersey (Q3)
      dressJammieInJersey({
        jerseyHex: '#EAB308',
        trimHex: '#15803D',
        lidHex: '#CA8A04',
        num: '10',
        name: 'NEYMAR JR',
        hasHair: true,
        hasHeadband: true,
      });
    } else if (outfit === 'dest-beaches') {
      addJerseyBand('#06B6D4', '#FACC15');
    } else if (outfit === 'dest-city') {
      addJerseyBand('#1E1B4B', '#EC4899');
    } else if (outfit === 'dest-hills' || outfit === 'dest-village') {
      addJerseyBand('#15803D', '#FDE68A');
    } else if (outfit === 'food-italian') {
      addJerseyBand('#109E5B', '#DF1F14');
      // Chef toque hat on top
      const toque = new THREE.Mesh(
        new THREE.CylinderGeometry(0.38, 0.3, 0.48, 16),
        new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.6 }),
      );
      toque.position.y = 1.98;
      this.outfitGroup.add(toque);
    } else if (outfit === 'food-indian') {
      addJerseyBand('#F06418', '#FACC15');
      const crown = new THREE.Mesh(
        new THREE.TorusGeometry(0.42, 0.1, 10, 20),
        new THREE.MeshStandardMaterial({ color: '#F59E0B', emissive: '#D97706', emissiveIntensity: 0.3 }),
      );
      crown.rotation.x = Math.PI / 2;
      crown.position.y = 1.78;
      this.outfitGroup.add(crown);
    } else if (outfit === 'food-chinese') {
      addJerseyBand('#B91C1C', '#FACC15');
    }
  }

  public setFoodProp(food: CuisineThemeId | null): void {
    if (this.activeFood === food) return;
    this.activeFood = food;

    while (this.foodHandGroup.children.length > 0) {
      const child = this.foodHandGroup.children[0];
      this.foodHandGroup.remove(child);
      child.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry.dispose();
          if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
          else mesh.material.dispose();
        }
      });
    }

    if (!food) return;

    // Make food clearly visible in Jammie's raised hand from the gameplay camera
    this.foodHandGroup.scale.setScalar(1.55);
    this.foodHandGroup.position.set(0.22, 0.18, -0.22);

    if (food === 'indian') {
      // Natural Chole Bhature on a steel thali plate
      const plateMat = new THREE.MeshStandardMaterial({ color: '#E2E8F0', metalness: 0.75, roughness: 0.25 });
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 0.05, 24), plateMat);
      plate.position.set(0, 0.06, -0.18);

      // 2 fluffy puffed golden-brown Bhature
      const bhaturaMat = new THREE.MeshStandardMaterial({ color: '#E59838', roughness: 0.65 });
      for (const [bx, bz, rot] of [
        [-0.12, -0.16, 0.2],
        [0.08, -0.08, -0.25],
      ] as const) {
        const bhatura = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), bhaturaMat);
        bhatura.scale.set(1.25, 0.45, 0.95);
        bhatura.position.set(bx, 0.14, bz);
        bhatura.rotation.y = rot;
        this.foodHandGroup.add(bhatura);
      }

      // Chole katori bowl + rich dark masala curry + garnish
      const bowl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.1, 0.11, 16),
        plateMat,
      );
      bowl.position.set(0.16, 0.13, -0.28);
      const chole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.125, 0.125, 0.03, 16),
        new THREE.MeshStandardMaterial({ color: '#7C2D12', roughness: 0.55 }),
      );
      chole.position.set(0.16, 0.18, -0.28);
      const chili = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.025, 0.025),
        new THREE.MeshStandardMaterial({ color: '#16A34A' }),
      );
      chili.position.set(0.16, 0.2, -0.28);

      this.foodHandGroup.add(plate, bowl, chole, chili);
    } else if (food === 'italian') {
      // Natural triangular Pizza Slice with golden crust, melted cheese & pepperoni
      const shape = new THREE.Shape();
      shape.moveTo(0, 0.36);
      shape.lineTo(-0.26, -0.24);
      shape.lineTo(0.26, -0.24);
      shape.closePath();

      const cheese = new THREE.Mesh(
        new THREE.ExtrudeGeometry(shape, { depth: 0.045, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01 }),
        new THREE.MeshStandardMaterial({ color: '#FDE047', roughness: 0.45 }),
      );
      cheese.rotation.x = -Math.PI / 2;
      cheese.position.set(0, 0.08, -0.22);

      const crust = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, 0.56, 12),
        new THREE.MeshStandardMaterial({ color: '#D97706', roughness: 0.7 }),
      );
      crust.rotation.z = Math.PI / 2;
      crust.position.set(0, 0.11, 0.03);

      const pepMat = new THREE.MeshStandardMaterial({ color: '#B91C1C', roughness: 0.5 });
      for (const [px, pz] of [
        [-0.07, -0.14],
        [0.08, -0.11],
        [0, -0.28],
      ] as const) {
        const pep = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.02, 12), pepMat);
        pep.position.set(px, 0.14, pz);
        this.foodHandGroup.add(pep);
      }

      this.foodHandGroup.add(cheese, crust);
    } else {
      // Natural steaming Noodle Bowl with golden noodles & chopsticks
      const bowlMat = new THREE.MeshStandardMaterial({ color: '#F8FAFC', roughness: 0.3 });
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.16, 0.22, 20), bowlMat);
      bowl.position.set(0, 0.12, -0.2);

      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(0.275, 0.025, 8, 24),
        new THREE.MeshStandardMaterial({ color: '#DF1F14', roughness: 0.4 }),
      );
      rim.rotation.x = Math.PI / 2;
      rim.position.set(0, 0.23, -0.2);

      // Golden curly noodle mound
      const noodleMat = new THREE.MeshStandardMaterial({ color: '#FACC15', roughness: 0.55 });
      for (let i = 0; i < 4; i += 1) {
        const coil = new THREE.Mesh(new THREE.TorusGeometry(0.14 - i * 0.02, 0.035, 8, 16), noodleMat);
        coil.rotation.x = Math.PI / 2 + i * 0.12;
        coil.position.set(0, 0.22 + i * 0.02, -0.2);
        this.foodHandGroup.add(coil);
      }

      // Two wooden chopsticks
      const stickMat = new THREE.MeshStandardMaterial({ color: '#92400E', roughness: 0.65 });
      for (const angle of [-0.14, 0.08]) {
        const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.008, 0.54, 8), stickMat);
        stick.position.set(0.08, 0.36, -0.2);
        stick.rotation.z = -0.45 + angle;
        stick.rotation.x = 0.2;
        this.foodHandGroup.add(stick);
      }

      this.foodHandGroup.add(bowl, rim);
    }
  }

  public setVehicle(vehicle: RoundVehicleId | null): void {
    if (this.activeVehicle === vehicle) return;
    this.activeVehicle = vehicle;

    while (this.vehicleGroup.children.length > 0) {
      const child = this.vehicleGroup.children[0];
      this.vehicleGroup.remove(child);
      child.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry.dispose();
          if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
          else mesh.material.dispose();
        }
      });
    }

    if (!vehicle) {
      this.bodyPivot.position.y = 0.64;
      return;
    }

    // Raise Jammie slightly when seated on a vehicle (keep skates closer to ice)
    this.bodyPivot.position.y = vehicle === 'ice-skates' ? 0.72 : 0.88;

    const tireMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.85 });
    const rimMat = new THREE.MeshStandardMaterial({ color: '#E2E8F0', metalness: 0.7, roughness: 0.25 });

    const addWheel = (x: number, y: number, z: number, r = 0.28, w = 0.16) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 18), tireMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(x, y, z);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.52, r * 0.52, w + 0.02, 12), rimMat);
      hub.rotation.z = Math.PI / 2;
      hub.position.set(x, y, z);
      this.vehicleGroup.add(wheel, hub);
    };

    if (vehicle === 'ice-skates') {
      // Hills: Ice Skates (gleaming steel blades + frost-blue skate boots under Jammie)
      const bladeMat = new THREE.MeshStandardMaterial({ color: '#E2E8F0', metalness: 0.9, roughness: 0.15 });
      const bootMat = new THREE.MeshStandardMaterial({ color: '#0EA5E9', roughness: 0.35 });
      for (const sx of [-0.3, 0.3]) {
        const boot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.44), bootMat);
        boot.position.set(sx, 0.24, 0);
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.11, 0.62), bladeMat);
        blade.position.set(sx, 0.08, -0.04);
        this.vehicleGroup.add(boot, blade);
      }
    } else if (vehicle === 'bulletkart') {
      // Village: Traditional Wooden Bullock Cart pulled by 2 Bullocks
      const woodMat = new THREE.MeshStandardMaterial({ color: '#92400E', roughness: 0.85 });
      const darkWoodMat = new THREE.MeshStandardMaterial({ color: '#451A03', roughness: 0.9 });
      const bullMat = new THREE.MeshStandardMaterial({ color: '#F5F3EE', roughness: 0.7 });
      const hornMat = new THREE.MeshStandardMaterial({ color: '#1C1917', roughness: 0.5 });

      // Cart bed + side rails
      const bed = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.16, 1.55), woodMat);
      bed.position.set(0, 0.52, 0.15);
      this.vehicleGroup.add(bed);
      for (const sx of [-0.6, 0.6]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, 1.55), darkWoodMat);
        rail.position.set(sx, 0.72, 0.15);
        this.vehicleGroup.add(rail);
      }

      // 2 large wooden spoked wheels
      for (const wx of [-0.74, 0.74]) {
        const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.07, 8, 20), darkWoodMat);
        wheel.rotation.y = Math.PI / 2;
        wheel.position.set(wx, 0.44, 0.15);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.14, 10), woodMat);
        hub.rotation.z = Math.PI / 2;
        hub.position.set(wx, 0.44, 0.15);
        this.vehicleGroup.add(wheel, hub);
      }

      // Yoke pole + crossbar
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.75, 8), darkWoodMat);
      pole.rotation.x = Math.PI / 2;
      pole.position.set(0, 0.62, -1.4);
      const yoke = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.55, 8), darkWoodMat);
      yoke.rotation.z = Math.PI / 2;
      yoke.position.set(0, 0.82, -2.1);
      this.vehicleGroup.add(pole, yoke);

      // 2 Prominent Bulls pulling the cart (with legs, snouts, ears & curved horns)
      const legGeo = new THREE.CylinderGeometry(0.06, 0.055, 0.42, 8);
      for (const bx of [-0.58, 0.58]) {
        const bullBody = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.92), bullMat);
        bullBody.position.set(bx, 0.58, -2.1);
        const bullHead = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.3, 0.36), bullMat);
        bullHead.position.set(bx, 0.76, -2.65);
        const snout = new THREE.Mesh(
          new THREE.BoxGeometry(0.24, 0.16, 0.14),
          new THREE.MeshStandardMaterial({ color: '#E2A884', roughness: 0.7 }),
        );
        snout.position.set(bx, 0.68, -2.86);
        this.vehicleGroup.add(bullBody, bullHead, snout);

        for (const lx of [-0.15, 0.15]) {
          for (const lz of [-0.32, 0.32]) {
            const leg = new THREE.Mesh(legGeo, bullMat);
            leg.position.set(bx + lx, 0.21, -2.1 + lz);
            this.vehicleGroup.add(leg);
          }
        }

        for (const hx of [-0.16, 0.16]) {
          const horn = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.3, 6), hornMat);
          horn.position.set(bx + hx, 1.0, -2.62);
          horn.rotation.z = hx < 0 ? 0.45 : -0.45;
          this.vehicleGroup.add(horn);
        }
      }
    } else if (vehicle === 'car') {
      // City: Sleek City Coupe Car
      const carMat = new THREE.MeshStandardMaterial({ color: '#146EF5', metalness: 0.55, roughness: 0.25 });
      const glassMat = new THREE.MeshStandardMaterial({ color: '#BAE6FD', metalness: 0.8, roughness: 0.15 });
      const lower = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.42, 2.35), carMat);
      lower.position.set(0, 0.44, 0);
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.32, 1.15), glassMat);
      cabin.position.set(0, 0.78, 0.1);
      const headlightMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', emissive: '#FEF08A', emissiveIntensity: 1.8 });
      for (const lx of [-0.46, 0.46]) {
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.08), headlightMat);
        hl.position.set(lx, 0.46, -1.19);
        this.vehicleGroup.add(hl);
      }
      this.vehicleGroup.add(lower, cabin);
      addWheel(-0.75, 0.28, -0.78);
      addWheel(0.75, 0.28, -0.78);
      addWheel(-0.75, 0.28, 0.78);
      addWheel(0.75, 0.28, 0.78);
    } else {
      // Beaches: Beach Cycle (teal frame + 2 large wheels + handlebars)
      const frameMat = new THREE.MeshStandardMaterial({ color: '#06B6D4', roughness: 0.35 });
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 1.55), frameMat);
      bar.position.set(0, 0.56, 0);
      const handlebar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.035, 0.85, 8),
        new THREE.MeshStandardMaterial({ color: '#FACC15' }),
      );
      handlebar.rotation.z = Math.PI / 2;
      handlebar.position.set(0, 0.94, -0.68);
      this.vehicleGroup.add(bar, handlebar);
      addWheel(0, 0.38, -0.78, 0.38, 0.08);
      addWheel(0, 0.38, 0.78, 0.38, 0.08);
    }
  }

  public setSuperhero(hero: SuperheroThemeId | null): void {
    if (this.activeSuperhero === hero) return;
    this.activeSuperhero = hero;

    const clearGroup = (group: THREE.Group) => {
      while (group.children.length > 0) {
        const child = group.children[0];
        group.remove(child);
        child.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const mesh = obj as THREE.Mesh;
            mesh.geometry.dispose();
            if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
            else mesh.material.dispose();
          }
        });
      }
    };

    clearGroup(this.superheroGroup);
    clearGroup(this.superheroRightHand);
    clearGroup(this.superheroLeftHand);
    this.root.scale.set(1, 1, 1);

    const flavor = getFlavorOption(this.config.flavor);
    if (!hero) {
      this.jarBodyMat.color.set(flavor.bodyHex);
      this.lidMat.color.set(flavor.lidHex);
      return;
    }

    if (hero === 'thor') {
      this.jarBodyMat.color.set('#334155');
      this.lidMat.color.set('#CBD5E1');
      // Crimson hero cape
      const cape = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 1.15, 0.08),
        new THREE.MeshStandardMaterial({ color: '#DF1F14', roughness: 0.7 }),
      );
      cape.position.set(0, 0.55, 0.58);
      cape.rotation.x = 0.16;
      this.superheroGroup.add(cape);

      // Electric aura ring
      const aura = new THREE.Mesh(
        new THREE.TorusGeometry(0.85, 0.04, 8, 32),
        new THREE.MeshStandardMaterial({ color: '#38BDF8', emissive: '#38BDF8', emissiveIntensity: 2.0 }),
      );
      aura.rotation.x = Math.PI / 2;
      aura.position.set(0, 0.15, 0);
      this.superheroGroup.add(aura);

      // Mjolnir hammer in right hand
      const handle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, 0.55, 8),
        new THREE.MeshStandardMaterial({ color: '#78350F', roughness: 0.8 }),
      );
      handle.position.set(0, 0.25, 0);
      const hammerHead = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 0.24, 0.24),
        new THREE.MeshStandardMaterial({
          color: '#CBD5E1',
          metalness: 0.7,
          roughness: 0.25,
          emissive: '#38BDF8',
          emissiveIntensity: 0.45,
        }),
      );
      hammerHead.position.set(0, 0.52, 0);
      this.superheroRightHand.add(handle, hammerHead);
    } else if (hero === 'hulk') {
      this.jarBodyMat.color.set('#16A34A');
      this.lidMat.color.set('#15803D');
      this.root.scale.set(1.14, 1.14, 1.14);
      const gammaMat = new THREE.MeshStandardMaterial({
        color: '#22C55E',
        emissive: '#16A34A',
        emissiveIntensity: 0.85,
        roughness: 0.45,
      });
      const leftFist = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.38), gammaMat);
      const rightFist = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.38), gammaMat);
      this.superheroLeftHand.add(leftFist);
      this.superheroRightHand.add(rightFist);

      const shockRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.92, 0.05, 8, 32),
        new THREE.MeshStandardMaterial({ color: '#4ADE80', emissive: '#22C55E', emissiveIntensity: 1.8 }),
      );
      shockRing.rotation.x = Math.PI / 2;
      shockRing.position.set(0, 0.12, 0);
      this.superheroGroup.add(shockRing);
    } else if (hero === 'iron-man') {
      this.jarBodyMat.color.set('#B91C1C');
      this.lidMat.color.set('#FACC15');
      // Glowing Arc Reactor on chest + gold repulsor gauntlets
      const reactor = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, 0.08, 16),
        new THREE.MeshStandardMaterial({ color: '#E0F2FE', emissive: '#38BDF8', emissiveIntensity: 2.4 }),
      );
      reactor.rotation.x = Math.PI / 2;
      reactor.position.set(0, 0.76, -0.56);
      this.superheroGroup.add(reactor);

      const goldMat = new THREE.MeshStandardMaterial({
        color: '#FACC15',
        metalness: 0.8,
        roughness: 0.2,
        emissive: '#F59E0B',
        emissiveIntensity: 0.35,
      });
      const leftGauntlet = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.28, 12), goldMat);
      const rightGauntlet = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.28, 12), goldMat);
      this.superheroLeftHand.add(leftGauntlet);
      this.superheroRightHand.add(rightGauntlet);
    } else {
      this.jarBodyMat.color.set('#1D4ED8');
      this.lidMat.color.set('#F8FAFC');
      // Captain America: Star Vibranium Shield on left hand
      const shieldRed = new THREE.Mesh(
        new THREE.CylinderGeometry(0.46, 0.46, 0.07, 24),
        new THREE.MeshStandardMaterial({ color: '#DF1F14', metalness: 0.4, roughness: 0.35 }),
      );
      shieldRed.rotation.x = Math.PI / 2;
      const shieldWhite = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.32, 0.08, 24),
        new THREE.MeshStandardMaterial({ color: '#F8FAFC', metalness: 0.3, roughness: 0.35 }),
      );
      shieldWhite.rotation.x = Math.PI / 2;
      const shieldBlue = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, 0.09, 24),
        new THREE.MeshStandardMaterial({ color: '#146EF5', metalness: 0.4, roughness: 0.35 }),
      );
      shieldBlue.rotation.x = Math.PI / 2;
      this.superheroLeftHand.add(shieldRed, shieldWhite, shieldBlue);
    }
  }

  public dispose(): void {
    this.shadowTex.dispose();
    this.mouthTex.dispose();
    this.root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => m.dispose());
        } else {
          mesh.material.dispose();
        }
      }
    });
  }
}
