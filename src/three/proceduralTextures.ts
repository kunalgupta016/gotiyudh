import * as THREE from 'three';

let woodTex: THREE.CanvasTexture | null = null;
let darkWoodTex: THREE.CanvasTexture | null = null;
let mudWallTex: THREE.CanvasTexture | null = null;
let courtyardTex: THREE.CanvasTexture | null = null;
let charpaiTex: THREE.CanvasTexture | null = null;

function createCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

export function getWoodTexture(): THREE.CanvasTexture {
  if (woodTex) return woodTex;
  const [canvas, ctx] = createCanvas(512);

  // Warm sheesham / teak base
  ctx.fillStyle = '#7c4a24';
  ctx.fillRect(0, 0, 512, 512);

  // Wood grain streaks
  for (let i = 0; i < 180; i++) {
    const y = Math.random() * 512;
    const h = 1 + Math.random() * 4;
    const alpha = 0.05 + Math.random() * 0.14;
    ctx.fillStyle = i % 3 === 0 ? `rgba(42, 20, 8, ${alpha})` : `rgba(168, 108, 56, ${alpha})`;
    ctx.beginPath();
    ctx.moveTo(0, y);
    const wave = (Math.random() - 0.5) * 18;
    ctx.bezierCurveTo(170, y + wave, 340, y - wave, 512, y + (Math.random() - 0.5) * 8);
    ctx.lineTo(512, y + h);
    ctx.lineTo(0, y + h);
    ctx.closePath();
    ctx.fill();
  }

  // Subtle wood pores
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = 'rgba(30, 14, 4, 0.12)';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 4 + Math.random() * 14, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  woodTex = tex;
  return tex;
}

export function getDarkWoodTexture(): THREE.CanvasTexture {
  if (darkWoodTex) return darkWoodTex;
  const [canvas, ctx] = createCanvas(256);
  ctx.fillStyle = '#3c2110';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) {
    const y = Math.random() * 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(20, 10, 4, 0.22)' : 'rgba(95, 52, 25, 0.15)';
    ctx.fillRect(0, y, 256, 1 + Math.random() * 3);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  darkWoodTex = tex;
  return tex;
}

export function getMudWallTexture(): THREE.CanvasTexture {
  if (mudWallTex) return mudWallTex;
  const [canvas, ctx] = createCanvas(256);
  ctx.fillStyle = '#c89b6e';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 600; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = 4 + Math.random() * 18;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(165, 118, 76, 0.08)' : 'rgba(225, 185, 140, 0.08)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Straw flecks in mud plaster
  for (let i = 0; i < 200; i++) {
    ctx.strokeStyle = 'rgba(218, 190, 130, 0.22)';
    ctx.lineWidth = 1;
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const angle = Math.random() * Math.PI;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * 6, y + Math.sin(angle) * 6);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  mudWallTex = tex;
  return tex;
}

export function getCourtyardTexture(): THREE.CanvasTexture {
  if (courtyardTex) return courtyardTex;
  const [canvas, ctx] = createCanvas(512);
  ctx.fillStyle = '#8b5e3c';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle terracotta stone/tile grid
  const tileSize = 64;
  for (let gx = 0; gx < 512; gx += tileSize) {
    for (let gy = 0; gy < 512; gy += tileSize) {
      const shade = (Math.random() - 0.5) * 18;
      ctx.fillStyle = `rgb(${142 + shade}, ${96 + shade * 0.7}, ${64 + shade * 0.5})`;
      ctx.fillRect(gx + 2, gy + 2, tileSize - 4, tileSize - 4);
    }
  }

  // Earthy dust speckles
  for (let i = 0; i < 1200; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(60, 35, 18, 0.12)' : 'rgba(210, 165, 115, 0.1)';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  courtyardTex = tex;
  return tex;
}

export function getCharpaiTexture(): THREE.CanvasTexture {
  if (charpaiTex) return charpaiTex;
  const [canvas, ctx] = createCanvas(256);
  ctx.fillStyle = '#b98b52';
  ctx.fillRect(0, 0, 256, 256);

  // Woven rope pattern
  for (let i = 0; i < 256; i += 16) {
    ctx.fillStyle = i % 32 === 0 ? '#cfa36a' : '#9c713e';
    ctx.fillRect(i, 0, 10, 256);
    ctx.fillStyle = i % 32 === 0 ? 'rgba(225, 185, 125, 0.6)' : 'rgba(130, 88, 42, 0.55)';
    ctx.fillRect(0, i, 256, 10);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  charpaiTex = tex;
  return tex;
}
