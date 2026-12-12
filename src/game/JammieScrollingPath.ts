import * as THREE from 'three';
import { STAGE_CONFIGS } from '../data/stages';

export const SEGMENT_LENGTH = 36;
export const PATH_WIDTH = 17.5;

/**
 * Generates a razor-sharp, flat-vivid Jammie.ai color-blocked segment texture
 * with authentic slanted lowercase typography and crisp side tick markers.
 */
function createPathSegmentTexture(
  bgHex: string,
  word: string,
  stageNumber: number,
  maxAnisotropy: number,
  isChampionship: boolean,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1536;
  const ctx = canvas.getContext('2d')!;

  if (isChampionship) {
    // Finale unites the iconic Red -> Purple -> Blue -> Gold Jammie spectrum
    ctx.fillStyle = '#DF1F14';
    ctx.fillRect(0, 0, canvas.width, 384);
    ctx.fillStyle = '#6B2FA0';
    ctx.fillRect(0, 384, canvas.width, 384);
    ctx.fillStyle = '#146EF5';
    ctx.fillRect(0, 768, canvas.width, 384);
    ctx.fillStyle = '#E8A812';
    ctx.fillRect(0, 1152, canvas.width, 384);
  } else {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  // Subtle top color-seam hairline where this color band meets the next band
  ctx.fillStyle = 'rgba(245, 243, 238, 0.42)';
  ctx.fillRect(0, 0, canvas.width, 4);

  // Subtle side tick marks along the trapezoid flanks (matching frame 00:02 - 00:03)
  ctx.fillStyle = 'rgba(245, 243, 238, 0.35)';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.textBaseline = 'middle';
  for (let i = 1; i <= 3; i++) {
    const y = (canvas.height / 4) * i;
    ctx.fillRect(18, y, 22, 3);
    ctx.fillRect(canvas.width - 40, y, 22, 3);
  }
  ctx.textAlign = 'left';
  ctx.fillText(String(stageNumber).padStart(2, '0'), 48, canvas.height * 0.25);
  ctx.textAlign = 'right';
  ctx.fillText(String(stageNumber).padStart(2, '0'), canvas.width - 48, canvas.height * 0.25);

  // Signature giant slanted bold lowercase runway word ("social" / "answers" -> "archery" / "javelin" / "football"...)
  ctx.save();
  ctx.translate(canvas.width * 0.5, canvas.height * 0.58);
  ctx.rotate(0.24);
  ctx.font = '800 215px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(245, 243, 238, 0.36)';
  ctx.fillText(word.toLowerCase(), 0, 0);
  ctx.restore();

  // Crisp subtle edge lines framing the trapezoid cleanly against pure #000000 void
  ctx.fillStyle = 'rgba(245, 243, 238, 0.22)';
  ctx.fillRect(0, 0, 6, canvas.height);
  ctx.fillRect(canvas.width - 6, 0, 6, canvas.height);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * The Continuous 12-Stage Jammie 3D Perspective Scrolling Ribbon Path.
 * Every stage color block (Vermilion Red -> Royal Plum -> Cobalt Blue -> Tangerine -> ...)
 * is stitched seamlessly end-to-end into ONE unbroken highway in 3D space!
 *
 * When advancing from Stage N to Stage N+1 (or scrolling from Landing into Stage 1),
 * `scrollProgress` glides smoothly forward so the current color band rushes beneath your feet
 * while the next color band scrolls smoothly in from the horizon — matching jammie.ai!
 */
export class JammieScrollingPath {
  public readonly root = new THREE.Group();
  private ribbonGroup = new THREE.Group();
  private speedLines: THREE.LineSegments;
  private speedLineMat: THREE.LineBasicMaterial;
  private textures: THREE.CanvasTexture[] = [];
  private geometries: THREE.BufferGeometry[] = [];
  private materials: THREE.Material[] = [];

  // 0 = Stage 1 centered, 1 = Stage 2 centered, ..., 11 = Stage 12 centered
  private scrollProgress = -0.55;

  constructor(maxAnisotropy: number) {
    this.root.name = 'JammieContinuousScrollingPath';
    this.root.add(this.ribbonGroup);

    const segGeo = new THREE.PlaneGeometry(PATH_WIDTH, SEGMENT_LENGTH);
    this.geometries.push(segGeo);

    // Pre-stage Vermilion Red Intro Ramp behind Stage 1 (so scrolling in from Hero is seamless Red -> Red -> Purple -> Blue!)
    const introTex = createPathSegmentTexture('#DF1F14', 'let’s jam', 0, maxAnisotropy, false);
    this.textures.push(introTex);
    const introMat = new THREE.MeshStandardMaterial({
      map: introTex,
      emissive: new THREE.Color('#FFFFFF'),
      emissiveMap: introTex,
      emissiveIntensity: 0.52,
      roughness: 0.85,
      metalness: 0.0,
    });
    this.materials.push(introMat);
    const introMesh = new THREE.Mesh(segGeo, introMat);
    introMesh.rotation.x = -Math.PI / 2;
    introMesh.position.set(0, -0.02, SEGMENT_LENGTH - 8);
    introMesh.receiveShadow = true;
    this.ribbonGroup.add(introMesh);

    // All 12 stitched stage segments receding straight down -Z!
    STAGE_CONFIGS.forEach((cfg, idx) => {
      const tex = createPathSegmentTexture(
        cfg.palette.primary,
        cfg.runwayWord,
        cfg.stageNumber,
        maxAnisotropy,
        cfg.sport === 'final-championship',
      );
      this.textures.push(tex);

      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        emissive: new THREE.Color('#FFFFFF'),
        emissiveMap: tex,
        emissiveIntensity: 0.52,
        roughness: 0.85,
        metalness: 0.0,
      });
      this.materials.push(mat);

      const segMesh = new THREE.Mesh(segGeo, mat);
      segMesh.rotation.x = -Math.PI / 2;
      // Stage 0 spans roughly z = +10 to z = -26 (center z = -8)
      segMesh.position.set(0, -0.02, -8 - idx * SEGMENT_LENGTH);
      segMesh.receiveShadow = true;
      this.ribbonGroup.add(segMesh);
    });

    // Horizon continuation tail after Stage 12 so the path never abruptly ends in empty space
    const tailTex = createPathSegmentTexture('#146EF5', 'jammie', 12, maxAnisotropy, false);
    this.textures.push(tailTex);
    const tailMat = new THREE.MeshStandardMaterial({
      map: tailTex,
      emissive: new THREE.Color('#FFFFFF'),
      emissiveMap: tailTex,
      emissiveIntensity: 0.52,
      roughness: 0.85,
      metalness: 0.0,
    });
    this.materials.push(tailMat);
    const tailMesh = new THREE.Mesh(segGeo, tailMat);
    tailMesh.rotation.x = -Math.PI / 2;
    tailMesh.position.set(0, -0.02, -8 - STAGE_CONFIGS.length * SEGMENT_LENGTH);
    this.ribbonGroup.add(tailMesh);

    // Subtle kinetic white motion streaks along the flanks (inspired by frame 00:04's crisp white speed lines!)
    const lineCount = 36;
    const verts = new Float32Array(lineCount * 6);
    for (let i = 0; i < lineCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (PATH_WIDTH * 0.5 + 1.5 + Math.random() * 8);
      const y = 0.5 + Math.random() * 7;
      const z = -Math.random() * 48 + 10;
      const len = 1.6 + Math.random() * 2.8;
      verts[i * 6] = x;
      verts[i * 6 + 1] = y;
      verts[i * 6 + 2] = z;
      verts[i * 6 + 3] = x;
      verts[i * 6 + 4] = y;
      verts[i * 6 + 5] = z - len;
    }
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
    this.geometries.push(lineGeo);
    this.speedLineMat = new THREE.LineBasicMaterial({
      color: '#F5F3EE',
      transparent: true,
      opacity: 0.16,
    });
    this.materials.push(this.speedLineMat);
    this.speedLines = new THREE.LineSegments(lineGeo, this.speedLineMat);
    this.root.add(this.speedLines);

    this.setScrollProgress(0);
  }

  public getScrollProgress(): number {
    return this.scrollProgress;
  }

  public setScrollProgress(progress: number): void {
    this.scrollProgress = progress;
    // Slide the entire continuous 12-band ribbon forward (+Z) as progress increases
    this.ribbonGroup.position.z = progress * SEGMENT_LENGTH;
  }

  public setMotionIntensity(intensity: number, dt: number): void {
    // Boost white kinetic speed lines during stage-to-stage scroll travel
    const targetOpacity = 0.12 + intensity * 0.55;
    this.speedLineMat.opacity = THREE.MathUtils.damp(this.speedLineMat.opacity, targetOpacity, 8, dt);
    if (intensity > 0.02) {
      this.speedLines.position.z = (this.speedLines.position.z + dt * (18 + intensity * 46)) % 18;
    }
  }

  public dispose(): void {
    this.textures.forEach((t) => t.dispose());
    this.geometries.forEach((g) => g.dispose());
    this.materials.forEach((m) => m.dispose());
  }
}
