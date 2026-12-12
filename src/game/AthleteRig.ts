import * as THREE from 'three';
import {
  DEFAULT_JAMMIE_CUSTOMIZATION,
  getFlavorOption,
  JammieCustomization,
  JammieExpressionId,
  JammieHeadgearId,
} from './JammieCharacterConfig';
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

    // FLOATING SCREW-CAP LID WITH RAZOR-SHARP 3D ROTATING EYES ON THE CAP!
    this.head.position.set(0, 1.45, 0);
    this.torso.add(this.head);
    this.head.add(this.headgearGroup);
    this.rebuildHeadgear(this.config.headgear, this.config.expression);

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
