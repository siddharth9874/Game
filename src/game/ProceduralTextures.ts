import * as THREE from 'three';

/**
 * Generates high-contrast procedural CanvasTextures (SRGBColorSpace + max anisotropy)
 * inspired by the reference video's color-blocked perspective runway and oversized slanted kinetic typography.
 */

export interface RunwayTextureOptions {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  word: string;
  stageNumber: number;
  style:
    | 'archery'
    | 'track'
    | 'pitch'
    | 'cricket'
    | 'hardwood'
    | 'bowling'
    | 'green'
    | 'tennis'
    | 'diamond'
    | 'disc'
    | 'table'
    | 'championship';
  maxAnisotropy: number;
}

export function createRunwayTexture(opts: RunwayTextureOptions): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1536;
  const ctx = canvas.getContext('2d')!;

  // Transparent canvas — only crisp white sport lines sit on top of the continuous 12-band JammieScrollingPath!
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  if (opts.style === 'pitch' || opts.style === 'cricket' || opts.style === 'green') {
    for (let y = 0; y < canvas.height; y += 160) {
      if ((y / 160) % 2 === 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.fillRect(46, y, canvas.width - 92, 160);
      }
    }
    ctx.strokeStyle = 'rgba(245,243,238,0.68)';
    ctx.lineWidth = 7;
    ctx.strokeRect(46, 46, canvas.width - 92, canvas.height - 92);
    if (opts.style === 'pitch') {
      ctx.strokeRect(180, 46, canvas.width - 360, 420);
      ctx.beginPath();
      ctx.arc(canvas.width / 2, 1140, 160, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (opts.style === 'hardwood' || opts.style === 'bowling') {
    if (opts.style === 'bowling') {
      ctx.strokeStyle = 'rgba(245,243,238,0.28)';
      ctx.lineWidth = 3;
      for (let x = 96; x < canvas.width - 64; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(245,243,238,0.92)';
      for (let i = -3; i <= 3; i++) {
        const cx = canvas.width / 2 + i * 95;
        const cy = 1060 - Math.abs(i) * 42;
        ctx.beginPath();
        ctx.moveTo(cx, cy - 30);
        ctx.lineTo(cx - 16, cy + 16);
        ctx.lineTo(cx + 16, cy + 16);
        ctx.closePath();
        ctx.fill();
      }
    } else {
      ctx.strokeStyle = 'rgba(245,243,238,0.72)';
      ctx.lineWidth = 8;
      ctx.strokeRect(320, 40, canvas.width - 640, 520);
      ctx.beginPath();
      ctx.arc(canvas.width / 2, 310, 410, 0, Math.PI);
      ctx.stroke();
    }
  } else if (opts.style === 'track') {
    ctx.strokeStyle = 'rgba(245,243,238,0.5)';
    ctx.lineWidth = 5;
    for (let i = 1; i < 6; i++) {
      const x = (canvas.width / 6) * i;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
  } else if (opts.style === 'tennis' || opts.style === 'table') {
    ctx.strokeStyle = 'rgba(245,243,238,0.82)';
    ctx.lineWidth = 8;
    ctx.strokeRect(64, 48, canvas.width - 128, canvas.height - 96);
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 48);
    ctx.lineTo(canvas.width / 2, canvas.height - 48);
    ctx.stroke();
  }
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = opts.maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createTargetFaceTexture(
  letter: 'A' | 'B' | 'C',
  accentColor: string,
  variant: 'rings' | 'badge' | 'billboard',
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  if (variant === 'rings') {
    // Classic crisp archery bullseye target
    const cx = 256;
    const cy = 256;
    const rings: Array<[number, string]> = [
      [250, '#F8FAFC'],
      [205, '#111827'],
      [158, '#2563EB'],
      [110, '#E61E16'],
      [64, '#FACC15'],
    ];
    rings.forEach(([r, col]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(0,0,0,0.35)';
      ctx.stroke();
    });
    // Crisp dark badge in center for letter legibility
    ctx.beginPath();
    ctx.arc(cx, cy, 48, 0, Math.PI * 2);
    ctx.fillStyle = '#09090F';
    ctx.fill();
    ctx.font = '900 70px "Big Shoulders Display", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter, cx, cy + 4);
  } else if (variant === 'billboard') {
    ctx.fillStyle = '#0B0C14';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 22;
    ctx.strokeRect(20, 20, 472, 472);
    // Diagonal sport stripes
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    for (let i = -512; i < 1024; i += 64) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 28, 0);
      ctx.lineTo(i - 220, 512);
      ctx.lineTo(i - 248, 512);
      ctx.closePath();
      ctx.fill();
    }
    ctx.font = '900 280px "Big Shoulders Display", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter, 256, 272);
  } else {
    // Glowing athletic emblem badge
    ctx.fillStyle = '#0D0E17';
    ctx.fillRect(0, 0, 512, 512);
    const rad = ctx.createRadialGradient(256, 256, 40, 256, 256, 240);
    rad.addColorStop(0, accentColor);
    rad.addColorStop(1, '#090A12');
    ctx.fillStyle = rad;
    ctx.beginPath();
    ctx.arc(256, 256, 232, 0, Math.PI * 2);
    ctx.fill();

    ctx.lineWidth = 18;
    ctx.strokeStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(256, 256, 212, 0, Math.PI * 2);
    ctx.stroke();

    ctx.font = '900 240px "Big Shoulders Display", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter, 256, 270);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createSoccerBallTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = '#111827';
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 8; col++) {
      if ((row + col) % 2 === 0) {
        ctx.beginPath();
        ctx.arc(col * 64 + 32, row * 64 + 32, 20, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createBasketballTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#EA580C';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = '#1C1917';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(0, 128);
  ctx.lineTo(512, 128);
  ctx.moveTo(128, 0);
  ctx.lineTo(128, 256);
  ctx.moveTo(384, 0);
  ctx.lineTo(384, 256);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 120);
  grad.addColorStop(0, 'rgba(0,0,0,0.65)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.28)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}
