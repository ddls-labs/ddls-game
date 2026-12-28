import * as THREE from "../vendor/three.module.min.js";

/**
 * DEAD LIVES (D.D.L.S.) // CLINICAL TRIAL OUTBREAK
 * Procedural 1998 PS1 Survival-Horror Pixel-Art & Diegetic Sign Material Generator
 * Deterministic PRNG + seamless tileable pixel synthesis (64x64 / 128x128) + RE2R physical plaques.
 */

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash2D(x, y, seed = 1337) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  h = (h ^ (h >>> 13)) | 0;
  h = Math.imul(h, 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function smoothNoiseSeamless(x, y, periodX, periodY, seed) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const x0 = ((ix % periodX) + periodX) % periodX;
  const y0 = ((iy % periodY) + periodY) % periodY;
  const x1 = (x0 + 1) % periodX;
  const y1 = (y0 + 1) % periodY;

  const n00 = hash2D(x0, y0, seed);
  const n10 = hash2D(x1, y0, seed);
  const n01 = hash2D(x0, y1, seed);
  const n11 = hash2D(x1, y1, seed);

  const nx0 = n00 + (n10 - n00) * ux;
  const nx1 = n01 + (n11 - n01) * ux;
  return nx0 + (nx1 - nx0) * uy;
}

function fbmSeamless(u, v, baseFreq, octaves, seed) {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let freq = baseFreq;
  for (let i = 0; i < octaves; i++) {
    sum += amp * smoothNoiseSeamless(u * freq, v * freq, freq, freq, seed + i * 97);
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / (norm || 1);
}

function clampByte(v) {
  return v < 0 ? 0 : v > 255 ? 255 : v | 0;
}

function createSurface(width, height) {
  if (typeof document !== "undefined" && typeof document.createElement === "function") {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    const img = ctx.createImageData(width, height);
    return { canvas, ctx, img, data: img.data, width, height };
  }
  const data = new Uint8ClampedArray(width * height * 4);
  const fakeCanvas = { width, height, data };
  return { canvas: fakeCanvas, ctx: null, img: { data, width, height }, data, width, height };
}

function setPx(surface, x, y, r, g, b, a = 255) {
  const { width, height, data } = surface;
  if (x < 0 || x >= width || y < 0 || y >= height) return;
  const idx = (y * width + x) * 4;
  data[idx] = clampByte(r);
  data[idx + 1] = clampByte(g);
  data[idx + 2] = clampByte(b);
  data[idx + 3] = clampByte(a);
}

function blendPx(surface, x, y, r, g, b, alpha) {
  const { width, height, data } = surface;
  const wx = ((x % width) + width) % width;
  const wy = ((y % height) + height) % height;
  const idx = (wy * width + wx) * 4;
  const inv = 1 - alpha;
  data[idx] = clampByte(data[idx] * inv + r * alpha);
  data[idx + 1] = clampByte(data[idx + 1] * inv + g * alpha);
  data[idx + 2] = clampByte(data[idx + 2] * inv + b * alpha);
}

function fillRectPx(surface, x0, y0, w, h, r, g, b, a = 255) {
  for (let dy = 0; dy < h; dy++) {
    for (let dx = 0; dx < w; dx++) {
      setPx(surface, x0 + dx, y0 + dy, r, g, b, a);
    }
  }
}

function drawRivet(surface, cx, cy) {
  setPx(surface, cx, cy, 148, 158, 170);
  setPx(surface, cx + 1, cy, 102, 110, 120);
  setPx(surface, cx, cy + 1, 92, 100, 110);
  setPx(surface, cx + 1, cy + 1, 24, 28, 34);
}

function drawLinePx(surface, x0, y0, x1, y1, r, g, b, alpha = 1.0) {
  let cx = x0 | 0;
  let cy = y0 | 0;
  const tx = x1 | 0;
  const ty = y1 | 0;
  const dx = Math.abs(tx - cx);
  const sx = cx < tx ? 1 : -1;
  const dy = -Math.abs(ty - cy);
  const sy = cy < ty ? 1 : -1;
  let err = dx + dy;
  for (let guard = 0; guard < 512; guard++) {
    if (alpha >= 0.999) {
      setPx(surface, cx, cy, r, g, b, 255);
    } else {
      blendPx(surface, cx, cy, r, g, b, alpha);
    }
    if (cx === tx && cy === ty) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      cx += sx;
    }
    if (e2 <= dx) {
      err += dx;
      cy += sy;
    }
  }
}

function finalizeTexture(surface) {
  if (surface.ctx) {
    surface.ctx.putImageData(surface.img, 0, 0);
  }
  const tex = new THREE.CanvasTexture(surface.canvas);
  // Crisp PS1 pixel blocks up close (Nearest mag) + mip-filtered minification so distant tiles/louvers never strobe!
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestMipmapLinearFilter;
  tex.anisotropy = 4;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

export function repeatTex(tex, rx = 1, ry = 1) {
  if (!tex) return null;
  const cloned = tex.clone();
  cloned.wrapS = THREE.RepeatWrapping;
  cloned.wrapT = THREE.RepeatWrapping;
  cloned.magFilter = THREE.NearestFilter;
  cloned.minFilter = THREE.NearestMipmapLinearFilter;
  cloned.anisotropy = 4;
  cloned.colorSpace = THREE.SRGBColorSpace;
  cloned.generateMipmaps = true;
  cloned.repeat.set(rx, ry);
  cloned.needsUpdate = true;
  return cloned;
}

/* -------------------------------------------------------------------------- */
/* Individual Procedural PS1 Textures                                         */
/* -------------------------------------------------------------------------- */

function buildAsphaltWet() {
  const S = 128;
  const surf = createSurface(S, S);
  const rng = mulberry32(0x98a5f1);

  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const u = x / S;
      const v = y / S;
      const puddleMask = fbmSeamless(u, v, 4, 3, 101);
      const micro = hash2D(x, y, 202);
      const coarse = smoothNoiseSeamless(u * 16, v * 16, 16, 16, 303);

      let r = 24 + coarse * 14 + (micro - 0.5) * 18;
      let g = 27 + coarse * 15 + (micro - 0.5) * 18;
      let b = 34 + coarse * 18 + (micro - 0.5) * 20;

      // Aggregate mineral quartz flecks
      if (micro > 0.93) {
        r += 26;
        g += 28;
        b += 32;
      } else if (micro < 0.08) {
        r -= 10;
        g -= 10;
        b -= 10;
      }

      // Wet rain puddles reflecting cold night sodium/cyan sheen
      if (puddleMask > 0.56) {
        const depth = Math.min(1, (puddleMask - 0.56) / 0.16);
        const sheen = smoothNoiseSeamless(u * 8 + 0.3, v * 8, 8, 8, 404);
        const wr = 11 + sheen * 16;
        const wg = 18 + sheen * 28;
        const wb = 30 + sheen * 44;
        r = r * (1 - depth * 0.78) + wr * (depth * 0.78);
        g = g * (1 - depth * 0.78) + wg * (depth * 0.78);
        b = b * (1 - depth * 0.78) + wb * (depth * 0.78);

        // Puddle rim wet specular glint
        if (puddleMask < 0.595 && micro > 0.65) {
          r += 18;
          g += 26;
          b += 38;
        }
      }

      setPx(surf, x, y, r, g, b);
    }
  }

  // Tar cracks across asphalt
  let cx = 18;
  for (let y = 0; y < S; y++) {
    cx = (cx + (rng() < 0.35 ? -1 : rng() < 0.7 ? 1 : 0) + S) % S;
    blendPx(surf, cx, y, 8, 9, 12, 0.75);
    blendPx(surf, cx + 1, y, 36, 40, 48, 0.35);
  }

  return finalizeTexture(surf);
}

function buildBrickWall() {
  const S = 128;
  const surf = createSurface(S, S);
  const brickH = 16;
  const brickW = 32;

  for (let y = 0; y < S; y++) {
    const row = Math.floor(y / brickH);
    const localY = y % brickH;
    const offset = (row % 2) * (brickW >> 1);

    for (let x = 0; x < S; x++) {
      const sx = (x + offset) % S;
      const col = Math.floor(sx / brickW);
      const localX = sx % brickW;

      const u = x / S;
      const v = y / S;
      const grime = fbmSeamless(u, v, 4, 3, 510);
      const drip = smoothNoiseSeamless(u * 16, v * 2, 16, 2, 520);
      const grain = hash2D(x, y, 530);

      const isMortar = localY < 2 || localX < 2;
      if (isMortar) {
        const mShade = 24 + grain * 10 - grime * 8;
        const shadow = localY === 0 || localX === 0 ? -7 : 3;
        setPx(surf, x, y, mShade + shadow, mShade + 2 + shadow, mShade + 1 + shadow);
      } else {
        const bSeed = hash2D(col, row, 540);
        const pit = hash2D(x * 2, y * 2, 550) < 0.1 ? -16 : 0;

        let r = 68 + bSeed * 28 + (grain - 0.5) * 18 + pit;
        let g = 34 + bSeed * 15 + (grain - 0.5) * 12 + pit * 0.7;
        let b = 30 + bSeed * 12 + (grain - 0.5) * 10 + pit * 0.6;

        // Top highlight & bottom shadow bevel on each brick
        if (localY === 2) {
          r += 14;
          g += 10;
          b += 9;
        } else if (localY === brickH - 1 || localX === brickW - 1) {
          r -= 16;
          g -= 11;
          b -= 10;
        }

        // Rain soot streaks & damp lower moss/grime
        const soot = Math.max(0, drip - 0.48) * 0.75 + Math.max(0, grime - 0.52) * 0.65;
        r *= 1 - soot * 0.55;
        g *= 1 - soot * 0.48;
        b *= 1 - soot * 0.45;

        setPx(surf, x, y, r, g, b);
      }
    }
  }
  return finalizeTexture(surf);
}

function writePrecinctTileBuffer(surf) {
  const S = surf.width;
  const tile = 32;

  for (let y = 0; y < S; y++) {
    const ty = Math.floor(y / tile);
    const ly = y % tile;
    for (let x = 0; x < S; x++) {
      const tx = Math.floor(x / tile);
      const lx = x % tile;
      const checker = (tx + ty) % 2 === 0;

      const u = x / S;
      const v = y / S;
      const scuff = fbmSeamless(u, v, 6, 3, 610);
      const grain = hash2D(x, y, 620);
      const marble = Math.sin((x + y * 0.6) * 0.32 + scuff * 5.0) * 0.5 + 0.5;

      // Grout lines
      if (lx === 0 || ly === 0) {
        const gVal = 26 + grain * 8;
        setPx(surf, x, y, gVal, gVal + 2, gVal + 4);
        continue;
      }

      let r;
      let g;
      let b;
      if (checker) {
        // Aged bone/putty institutional VCT linoleum
        r = 122 + marble * 14 + (grain - 0.5) * 10;
        g = 124 + marble * 14 + (grain - 0.5) * 10;
        b = 114 + marble * 12 + (grain - 0.5) * 10;
      } else {
        // Muted R.P.D. slate-charcoal VCT tile
        r = 56 + marble * 11 + (grain - 0.5) * 9;
        g = 65 + marble * 12 + (grain - 0.5) * 9;
        b = 73 + marble * 13 + (grain - 0.5) * 9;
      }

      // Tile edge micro-bevel
      if (lx === 1 || ly === 1) {
        r += 10;
        g += 10;
        b += 10;
      } else if (lx === tile - 1 || ly === tile - 1) {
        r -= 11;
        g -= 11;
        b -= 11;
      }

      // Boot grime darkening patches
      if (scuff > 0.58) {
        const darken = (scuff - 0.58) * 0.85;
        r *= 1 - darken;
        g *= 1 - darken;
        b *= 1 - darken;
      }

      setPx(surf, x, y, r, g, b);
    }
  }

  // Boot heel scuff marks
  const rng = mulberry32(0x7712c);
  for (let i = 0; i < 14; i++) {
    const sx = Math.floor(rng() * 116) + 4;
    const sy = Math.floor(rng() * 116) + 4;
    const dx = Math.floor((rng() - 0.5) * 10);
    const dy = Math.floor((rng() - 0.5) * 10);
    drawLinePx(surf, sx, sy, sx + dx, sy + dy, 28, 30, 32, 0.45);
  }
}

function buildPrecinctTile() {
  const surf = createSurface(128, 128);
  writePrecinctTileBuffer(surf);
  return finalizeTexture(surf);
}

function buildBloodTile() {
  const S = 128;
  const surf = createSurface(S, S);
  writePrecinctTileBuffer(surf);
  const rng = mulberry32(0xb100d98);

  // Coagulated arterial pool + irregular organic lobes
  const blobs = [
    { cx: 62, cy: 66, rad: 22 },
    { cx: 49, cy: 56, rad: 13 },
    { cx: 76, cy: 74, rad: 14 },
    { cx: 38, cy: 82, rad: 8 },
    { cx: 88, cy: 50, rad: 7 },
    { cx: 26, cy: 40, rad: 5 },
  ];

  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const warp = fbmSeamless(x / S, y / S, 8, 3, 701) * 11 - 5.5;
      let density = 0;
      for (let i = 0; i < blobs.length; i++) {
        const bl = blobs[i];
        const dist = Math.hypot(x - bl.cx, y - bl.cy) + warp;
        if (dist < bl.rad) {
          density = Math.max(density, 1 - dist / bl.rad);
        }
      }

      if (density > 0.04) {
        const isGrout = x % 32 === 0 || y % 32 === 0;
        const alpha = Math.min(0.95, density * 1.45 + (isGrout ? 0.2 : 0));
        const core = density > 0.48;
        let br = core ? 56 : 86;
        let bg = core ? 6 : 12;
        let bb = core ? 9 : 14;

        // Wet coagulated specular glints
        if (core && hash2D(x, y, 733) > 0.965) {
          br = 152;
          bg = 44;
          bb = 48;
        }
        blendPx(surf, x, y, br, bg, bb, alpha);
      }
    }
  }

  // Radial splatter droplets & drag streaks
  for (let i = 0; i < 38; i++) {
    const ang = rng() * Math.PI * 2;
    const dist = 20 + rng() * 38;
    const px = Math.round(62 + Math.cos(ang) * dist);
    const py = Math.round(66 + Math.sin(ang) * dist);
    const rSize = rng() < 0.7 ? 1 : 2;
    for (let dy = 0; dy < rSize; dy++) {
      for (let dx = 0; dx < rSize; dx++) {
        blendPx(surf, px + dx, py + dy, 70, 8, 11, 0.85);
      }
    }
  }
  for (let s = -4; s <= 4; s += 2) {
    drawLinePx(surf, 60 + s, 68, 98 + s, 108, 64, 7, 10, 0.55);
  }

  return finalizeTexture(surf);
}

function buildPlasterWall() {
  const S = 128;
  const surf = createSurface(S, S);

  for (let y = 0; y < S; y++) {
    const uRow = y / S;
    for (let x = 0; x < S; x++) {
      const u = x / S;
      const stain = fbmSeamless(u, uRow, 4, 4, 810);
      const streak = smoothNoiseSeamless(u * 24, uRow * 3, 24, 3, 820);
      const grain = hash2D(x, y, 830);

      if (y < 68) {
        // Upper aged off-white institutional plaster with ceiling water-leak stain
        const topLeak = y < 18 ? (1 - y / 18) * (0.4 + streak * 0.6) : 0;
        let r = 152 + (grain - 0.5) * 14 - stain * 24 - topLeak * 42;
        let g = 148 + (grain - 0.5) * 14 - stain * 26 - topLeak * 46;
        let b = 134 + (grain - 0.5) * 12 - stain * 30 - topLeak * 54;

        if (streak > 0.66) {
          const d = (streak - 0.66) * 38;
          r -= d;
          g -= d;
          b -= d;
        }
        setPx(surf, x, y, r, g, b);
      } else if (y < 74) {
        // Dark walnut / painted dado chair-rail molding
        const railRow = y - 68;
        let r = 64 + (grain - 0.5) * 8;
        let g = 52 + (grain - 0.5) * 7;
        let b = 42 + (grain - 0.5) * 6;
        if (railRow === 0) {
          r += 24;
          g += 22;
          b += 18;
        } else if (railRow === 5) {
          r -= 26;
          g -= 22;
          b -= 18;
        }
        setPx(surf, x, y, r, g, b);
      } else if (y < 118) {
        // Lower institutional olive-slate wainscotting with recessed vertical panel grooves
        const panelX = x % 32;
        let r = 46 + (grain - 0.5) * 9 - stain * 10;
        let g = 58 + (grain - 0.5) * 10 - stain * 11;
        let b = 55 + (grain - 0.5) * 9 - stain * 10;

        if (panelX === 3 || panelX === 28 || y === 78 || y === 113) {
          r -= 14;
          g -= 16;
          b -= 15;
        } else if (panelX === 4 || y === 79) {
          r += 10;
          g += 12;
          b += 11;
        }
        setPx(surf, x, y, r, g, b);
      } else {
        // Heavy dark rubberized baseboard kickplate
        const baseShade = 24 + (grain - 0.5) * 7 + (y === 118 ? 12 : 0);
        setPx(surf, x, y, baseShade, baseShade + 2, baseShade + 4);
      }
    }
  }

  // Hairline plaster crack in upper section
  let cx = 86;
  for (let y = 4; y < 44; y++) {
    cx += ((hash2D(cx, y, 899) * 3) | 0) - 1;
    blendPx(surf, cx, y, 52, 48, 42, 0.65);
  }

  return finalizeTexture(surf);
}

function buildCeilingGrid() {
  const S = 128;
  const surf = createSurface(S, S);
  const cell = 64;

  for (let y = 0; y < S; y++) {
    const ly = y % cell;
    for (let x = 0; x < S; x++) {
      const lx = x % cell;
      const grain = hash2D(x, y, 910);
      const damp = fbmSeamless(x / S, y / S, 4, 3, 920);

      // Aluminum T-bar runners
      if (lx < 3 || ly < 3) {
        const edge = lx === 1 || ly === 1 ? 18 : -10;
        const m = 84 + edge + (grain - 0.5) * 8;
        setPx(surf, x, y, m, m + 3, m + 6);
        continue;
      }
      // Recessed panel drop shadow next to T-bar
      if (lx === 3 || ly === 3) {
        setPx(surf, x, y, 30, 33, 36);
        continue;
      }

      // Acoustic mineral-fiber tile with fissured pinhole dots
      let r = 108 + (grain - 0.5) * 14;
      let g = 110 + (grain - 0.5) * 14;
      let b = 103 + (grain - 0.5) * 12;

      if (grain < 0.085) {
        r = 42;
        g = 44;
        b = 42;
      } else if (grain < 0.16) {
        r -= 24;
        g -= 24;
        b -= 22;
      }

      // Water-damage brownish ring in one panel
      const distStain = Math.hypot(x - 92, y - 36);
      if (distStain < 22) {
        const ring = Math.exp(-Math.pow((distStain - 16) / 4.5, 2)) * 0.55 + (1 - distStain / 22) * 0.25;
        r -= ring * 22;
        g -= ring * 34;
        b -= ring * 46;
      }

      if (damp > 0.6) {
        const d = (damp - 0.6) * 30;
        r -= d;
        g -= d;
        b -= d;
      }

      setPx(surf, x, y, r, g, b);
    }
  }
  return finalizeTexture(surf);
}

function buildMetalDoor() {
  const S = 128;
  const surf = createSurface(S, S);

  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const brush = hash2D(x, y >> 2, 1010);
      const fine = hash2D(x, y, 1020);
      const grime = fbmSeamless(x / S, y / S, 4, 3, 1030);

      // Outer heavy door jamb frame
      const inFrame = x < 8 || x >= S - 8 || y < 6 || y >= S - 4;
      let r = (inFrame ? 38 : 54) + (brush - 0.5) * 12 + (fine - 0.5) * 8 - grime * 14;
      let g = (inFrame ? 43 : 61) + (brush - 0.5) * 13 + (fine - 0.5) * 8 - grime * 14;
      let b = (inFrame ? 50 : 69) + (brush - 0.5) * 14 + (fine - 0.5) * 9 - grime * 14;

      // Door leaf seam groove
      if (x === 8 || x === S - 9 || y === 6) {
        r = 16;
        g = 19;
        b = 23;
      } else if (x === 9 || y === 7) {
        r += 20;
        g += 22;
        b += 24;
      }

      // Rust streaks near bottom kickplate & hinges
      if (y > 98) {
        const rust = ((y - 98) / 30) * grime;
        r += rust * 24;
        g -= rust * 8;
        b -= rust * 18;
      }

      setPx(surf, x, y, r, g, b);
    }
  }

  // Reinforced wired-glass upper vision slit
  fillRectPx(surf, 36, 18, 56, 32, 24, 28, 33);
  for (let y = 21; y < 47; y++) {
    for (let x = 39; x < 89; x++) {
      const wire = (x + y) % 8 === 0 || (x - y + 128) % 8 === 0;
      if (wire) {
        setPx(surf, x, y, 48, 58, 62);
      } else {
        const glow = Math.max(0, 1 - Math.hypot(x - 64, y - 34) / 28);
        setPx(surf, x, y, 10 + glow * 12, 22 + glow * 32, 24 + glow * 26);
      }
    }
  }

  // Hazard push-bar across middle
  for (let y = 70; y < 80; y++) {
    for (let x = 14; x < 114; x++) {
      const stripe = ((x + y) >> 3) % 2 === 0;
      if (y === 70 || y === 79) {
        setPx(surf, x, y, 22, 25, 28);
      } else if (stripe) {
        setPx(surf, x, y, 198, 146, 26);
      } else {
        setPx(surf, x, y, 26, 28, 32);
      }
    }
  }

  // Keycard / lever handle assembly on right
  fillRectPx(surf, 98, 56, 12, 26, 28, 32, 38);
  fillRectPx(surf, 101, 60, 6, 4, 210, 42, 46); // Red locked LED
  fillRectPx(surf, 92, 68, 14, 4, 134, 142, 150);

  // Perimeter rivets
  for (let ry = 12; ry <= 116; ry += 16) {
    drawRivet(surf, 12, ry);
    drawRivet(surf, 113, ry);
  }
  return finalizeTexture(surf);
}

function buildHazardStripe() {
  const S = 64;
  const surf = createSurface(S, S);

  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const grain = hash2D(x, y, 1110);
      const chip = fbmSeamless(x / S, y / S, 8, 2, 1120);
      const band = ((x + y) % 16) < 8;

      let r;
      let g;
      let b;
      if (band) {
        r = 212 + (grain - 0.5) * 20;
        g = 154 + (grain - 0.5) * 18;
        b = 24 + (grain - 0.5) * 12;
      } else {
        r = 24 + (grain - 0.5) * 10;
        g = 26 + (grain - 0.5) * 10;
        b = 30 + (grain - 0.5) * 10;
      }

      // Chipped paint exposing bare brushed steel underneath
      if (chip > 0.72) {
        r = 96 + (grain - 0.5) * 16;
        g = 102 + (grain - 0.5) * 16;
        b = 110 + (grain - 0.5) * 16;
      }

      // Industrial border grime
      if (y < 3 || y >= S - 3) {
        r *= 0.55;
        g *= 0.55;
        b *= 0.58;
      }

      setPx(surf, x, y, r, g, b);
    }
  }

  drawRivet(surf, 4, 4);
  drawRivet(surf, S - 6, 4);
  drawRivet(surf, 4, S - 6);
  drawRivet(surf, S - 6, S - 6);
  return finalizeTexture(surf);
}

function buildLockerFront() {
  const S = 128;
  const surf = createSurface(S, S);
  const doorW = 64;

  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const lx = x % doorW;
      const grain = hash2D(x, y, 1210);
      const wear = fbmSeamless(x / S, y / S, 4, 3, 1220);

      let r = 49 + (grain - 0.5) * 10 - wear * 10;
      let g = 62 + (grain - 0.5) * 11 - wear * 11;
      let b = 74 + (grain - 0.5) * 12 - wear * 12;

      // Cabinet frame & recessed locker door seam
      if (lx < 3 || lx >= doorW - 3 || y < 4 || y >= S - 4) {
        r = 34;
        g = 42;
        b = 50;
      }
      if (lx === 3 || lx === doorW - 4 || y === 4 || y === S - 5) {
        r = 15;
        g = 19;
        b = 24;
      } else if (lx === 4 || y === 5) {
        r += 16;
        g += 18;
        b += 20;
      }

      setPx(surf, x, y, r, g, b);
    }
  }

  // Draw stamped louvers, brass ID plates, and recessed latches on both doors
  for (let d = 0; d < 2; d++) {
    const ox = d * doorW;
    // Brass number tag plate
    fillRectPx(surf, ox + 22, 12, 20, 7, 142, 130, 96);
    fillRectPx(surf, ox + 25, 14, 14, 3, 46, 42, 32);

    // Upper & lower louver vents
    const ventBlocks = [24, 92];
    for (let vb = 0; vb < ventBlocks.length; vb++) {
      const baseY = ventBlocks[vb];
      for (let s = 0; s < 5; s++) {
        const sy = baseY + s * 5;
        fillRectPx(surf, ox + 12, sy, 40, 1, 86, 102, 116);
        fillRectPx(surf, ox + 12, sy + 1, 40, 2, 14, 18, 22);
      }
    }

    // Recessed handle pocket + chrome latch
    fillRectPx(surf, ox + 48, 56, 8, 18, 20, 25, 31);
    fillRectPx(surf, ox + 50, 60, 4, 9, 152, 162, 172);
  }

  return finalizeTexture(surf);
}

function buildMorgueSteel() {
  const S = 128;
  const surf = createSurface(S, S);
  const panelW = 64;
  const panelH = 32;

  for (let y = 0; y < S; y++) {
    const ly = y % panelH;
    const rowStreak = smoothNoiseSeamless(0.5, (y / S) * 64, 4, 64, 1310);
    for (let x = 0; x < S; x++) {
      const lx = x % panelW;
      const brush = smoothNoiseSeamless((x / S) * 8, (y / S) * 64, 8, 64, 1320);
      const fine = hash2D(x, y, 1330);
      const spec = Math.sin((x / S) * Math.PI * 4 + (y / S) * 2.0) * 10;

      let r = 86 + brush * 18 + (rowStreak - 0.5) * 10 + spec + (fine - 0.5) * 7;
      let g = 99 + brush * 20 + (rowStreak - 0.5) * 11 + spec + (fine - 0.5) * 7;
      let b = 109 + brush * 22 + (rowStreak - 0.5) * 12 + spec + (fine - 0.5) * 8;

      // Machined stainless steel panel seams
      if (lx === 0 || ly === 0) {
        r = 24;
        g = 30;
        b = 35;
      } else if (lx === 1 || ly === 1) {
        r += 20;
        g += 22;
        b += 24;
      } else if (lx === panelW - 1 || ly === panelH - 1) {
        r -= 20;
        g -= 22;
        b -= 22;
      }

      // Cold condensation / faint oxidation near bottom seam of panels
      if (ly > panelH - 6) {
        const ox = ((ly - (panelH - 6)) / 6) * brush * 0.45;
        r -= ox * 14;
        g -= ox * 10;
        b -= ox * 18;
      }

      setPx(surf, x, y, r, g, b);
    }
  }

  // Hex surgical rivets at corners of every morgue drawer/panel
  for (let py = 0; py < S; py += panelH) {
    for (let px = 0; px < S; px += panelW) {
      drawRivet(surf, px + 4, py + 4);
      drawRivet(surf, px + panelW - 6, py + 4);
      drawRivet(surf, px + 4, py + panelH - 6);
      drawRivet(surf, px + panelW - 6, py + panelH - 6);
    }
  }
  return finalizeTexture(surf);
}

function buildCinderblock() {
  const S = 128;
  const surf = createSurface(S, S);
  const blockH = 16;
  const blockW = 32;

  for (let y = 0; y < S; y++) {
    const row = Math.floor(y / blockH);
    const ly = y % blockH;
    const offset = (row % 2) * (blockW >> 1);

    for (let x = 0; x < S; x++) {
      const sx = (x + offset) % S;
      const col = Math.floor(sx / blockW);
      const lx = sx % blockW;

      const u = x / S;
      const v = y / S;
      const damp = fbmSeamless(u, v, 4, 4, 1410);
      const mold = fbmSeamless(u + 0.3, v + 0.2, 6, 3, 1420);
      const grain = hash2D(x, y, 1430);

      if (ly < 2 || lx < 2) {
        const m = 27 + (grain - 0.5) * 9 - damp * 8;
        setPx(surf, x, y, m, m + 3, m + 3);
      } else {
        const bVar = (hash2D(col, row, 1440) - 0.5) * 12;
        const pore = grain < 0.14 ? -15 : grain > 0.9 ? 10 : 0;

        let r = 64 + bVar + pore + (grain - 0.5) * 12 - damp * 18;
        let g = 69 + bVar + pore + (grain - 0.5) * 12 - damp * 17;
        let b = 70 + bVar + pore + (grain - 0.5) * 12 - damp * 16;

        if (ly === 2 || lx === 2) {
          r += 11;
          g += 12;
          b += 12;
        } else if (ly === blockH - 1 || lx === blockW - 1) {
          r -= 13;
          g -= 13;
          b -= 13;
        }

        // Sub-level damp bio-mold & white mineral efflorescence
        if (mold > 0.63) {
          const mf = (mold - 0.63) * 1.9;
          r -= mf * 22;
          g -= mf * 10;
          b -= mf * 24;
        } else if (damp < 0.26 && grain > 0.65) {
          r += 18;
          g += 19;
          b += 18;
        }

        setPx(surf, x, y, r, g, b);
      }
    }
  }
  return finalizeTexture(surf);
}

function buildWoodDesk() {
  const S = 128;
  const surf = createSurface(S, S);

  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const u = x / S;
      const v = y / S;
      const warp = fbmSeamless(u, v, 4, 3, 1510);
      const grainWave = Math.sin((v * 14 + warp * 3.2) * Math.PI * 2) * 0.5 + 0.5;
      const streak = smoothNoiseSeamless(u * 4, v * 64, 4, 64, 1520);
      const fine = hash2D(x, y, 1530);

      let r = 56 + grainWave * 24 + (streak - 0.5) * 14 + (fine - 0.5) * 7;
      let g = 33 + grainWave * 15 + (streak - 0.5) * 9 + (fine - 0.5) * 5;
      let b = 19 + grainWave * 9 + (streak - 0.5) * 6 + (fine - 0.5) * 4;

      // Subtle desk inlay trim groove near edges
      if (x === 4 || x === S - 5 || y === 4 || y === S - 5) {
        r *= 0.6;
        g *= 0.6;
        b *= 0.6;
      }

      // Faint detective coffee mug ring stain
      const mugDist = Math.hypot(x - 92, y - 42);
      if (Math.abs(mugDist - 13) < 1.4) {
        r *= 0.72;
        g *= 0.68;
        b *= 0.65;
      }

      setPx(surf, x, y, r, g, b);
    }
  }
  return finalizeTexture(surf);
}

function buildCrtScreenGreen() {
  const S = 128;
  const surf = createSurface(S, S);

  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      // Dark plastic CRT monitor bezel
      if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) {
        const bShade = 24 + (hash2D(x, y, 1601) - 0.5) * 6;
        setPx(surf, x, y, bShade, bShade + 2, bShade + 5);
        continue;
      }
      const rad = Math.hypot((x - 64) / 60, (y - 64) / 60);
      const bloom = Math.max(0, 1 - rad * 0.85);
      const scan = y % 2 === 0 ? 1.0 : 0.62;
      setPx(surf, x, y, 3 * scan, (16 + bloom * 26) * scan, (9 + bloom * 14) * scan);
    }
  }

  // Top phosphor OS header bar
  fillRectPx(surf, 10, 10, 108, 10, 26, 178, 86);
  fillRectPx(surf, 14, 13, 36, 4, 4, 24, 12);
  fillRectPx(surf, 88, 13, 24, 4, 4, 24, 12);

  // Simulated clinical data lines & chromatogram bars
  const rng = mulberry32(0x204b10);
  for (let row = 0; row < 8; row++) {
    const ry = 26 + row * 8;
    const scanDim = ry % 2 === 0 ? 1.0 : 0.78;
    const len1 = 18 + Math.floor(rng() * 26);
    const len2 = 14 + Math.floor(rng() * 34);
    fillRectPx(surf, 12, ry, len1, 3, 42 * scanDim, 232 * scanDim, 114 * scanDim);
    fillRectPx(surf, 56, ry, len2, 3, 28 * scanDim, 186 * scanDim, 92 * scanDim);
  }

  // Bottom bio-signal histogram frame
  drawLinePx(surf, 12, 94, 114, 94, 36, 198, 98, 0.9);
  drawLinePx(surf, 12, 114, 114, 114, 36, 198, 98, 0.9);
  for (let bx = 16; bx < 110; bx += 6) {
    const bh = 4 + Math.floor(rng() * 14);
    fillRectPx(surf, bx, 113 - bh, 4, bh, 52, 246, 126);
  }

  // Re-apply subtle CRT scanline darkening pass over text
  for (let y = 7; y < S - 6; y += 2) {
    for (let x = 6; x < S - 6; x++) {
      blendPx(surf, x, y, 0, 8, 3, 0.35);
    }
  }

  return finalizeTexture(surf);
}

function buildCrtScreenRed() {
  const S = 128;
  const surf = createSurface(S, S);

  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      if (x < 6 || x >= S - 6 || y < 6 || y >= S - 6) {
        const bShade = 24 + (hash2D(x, y, 1701) - 0.5) * 6;
        setPx(surf, x, y, bShade, bShade + 2, bShade + 5);
        continue;
      }
      const rad = Math.hypot((x - 64) / 60, (y - 64) / 60);
      const bloom = Math.max(0, 1 - rad * 0.8);
      const scan = y % 2 === 0 ? 1.0 : 0.6;
      setPx(surf, x, y, (24 + bloom * 44) * scan, 3 * scan, 6 * scan);
    }
  }

  // Emergency hazard chevron bars top & bottom
  for (let x = 10; x < 118; x++) {
    for (let dy = 0; dy < 8; dy++) {
      const stripe = ((x + dy) >> 3) % 2 === 0;
      if (stripe) {
        setPx(surf, x, 10 + dy, 238, 38, 46);
        setPx(surf, x, 110 + dy, 238, 38, 46);
      }
    }
  }

  // Central warning alert box + hazard triangle
  drawLinePx(surf, 20, 26, 108, 26, 245, 52, 58);
  drawLinePx(surf, 20, 100, 108, 100, 245, 52, 58);
  drawLinePx(surf, 20, 26, 20, 100, 245, 52, 58);
  drawLinePx(surf, 108, 26, 108, 100, 245, 52, 58);

  // Pixel warning triangle + exclamation mark
  for (let ty = 0; ty < 28; ty++) {
    const half = Math.floor(ty * 0.65);
    for (let tx = -half; tx <= half; tx++) {
      const border = Math.abs(tx) >= half - 1 || ty >= 26;
      if (border) {
        setPx(surf, 64 + tx, 34 + ty, 255, 68, 68);
      } else {
        setPx(surf, 64 + tx, 34 + ty, 96, 10, 16);
      }
    }
  }
  fillRectPx(surf, 63, 42, 3, 10, 255, 196, 140);
  fillRectPx(surf, 63, 55, 3, 3, 255, 196, 140);

  // Lock status bars
  fillRectPx(surf, 32, 70, 64, 6, 242, 46, 54);
  fillRectPx(surf, 40, 82, 48, 4, 188, 32, 38);
  fillRectPx(surf, 28, 90, 72, 3, 150, 24, 30);

  for (let y = 7; y < S - 6; y += 2) {
    for (let x = 6; x < S - 6; x++) {
      blendPx(surf, x, y, 10, 0, 2, 0.35);
    }
  }
  return finalizeTexture(surf);
}

function buildEvidenceBoard() {
  const S = 128;
  const surf = createSurface(S, S);

  // Corkboard base + dark oak frame
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const grain = hash2D(x, y, 1810);
      const patch = fbmSeamless(x / S, y / S, 8, 3, 1820);
      if (x < 5 || x >= S - 5 || y < 5 || y >= S - 5) {
        const w = 54 + (grain - 0.5) * 14;
        setPx(surf, x, y, w, w * 0.62, w * 0.38);
      } else {
        let r = 124 + (grain - 0.5) * 28 + (patch - 0.5) * 18;
        let g = 88 + (grain - 0.5) * 22 + (patch - 0.5) * 14;
        let b = 54 + (grain - 0.5) * 16 + (patch - 0.5) * 10;
        if (x === 5 || y === 5) {
          r *= 0.55;
          g *= 0.55;
          b *= 0.55;
        }
        setPx(surf, x, y, r, g, b);
      }
    }
  }

  // Blueprint clinic floorplan map (top-right)
  fillRectPx(surf, 70, 14, 44, 34, 24, 62, 88);
  drawLinePx(surf, 72, 16, 112, 16, 175, 215, 238);
  drawLinePx(surf, 72, 46, 112, 46, 175, 215, 238);
  drawLinePx(surf, 72, 16, 72, 46, 175, 215, 238);
  drawLinePx(surf, 112, 16, 112, 46, 175, 215, 238);
  drawLinePx(surf, 90, 16, 90, 46, 140, 190, 220);
  drawLinePx(surf, 72, 31, 104, 31, 140, 190, 220);

  // Polaroid crime-scene & suspect photos
  const photos = [
    { x: 14, y: 14, w: 24, h: 28, tint: [42, 48, 52] },
    { x: 44, y: 24, w: 20, h: 24, tint: [58, 36, 36] },
    { x: 18, y: 74, w: 26, h: 28, tint: [34, 52, 46] },
  ];
  for (let i = 0; i < photos.length; i++) {
    const p = photos[i];
    fillRectPx(surf, p.x + 1, p.y + 2, p.w, p.h, 38, 26, 16);
    fillRectPx(surf, p.x, p.y, p.w, p.h, 224, 220, 208);
    fillRectPx(surf, p.x + 2, p.y + 2, p.w - 4, p.h - 8, p.tint[0], p.tint[1], p.tint[2]);
    // Silhouette inside photo
    fillRectPx(surf, p.x + (p.w >> 1) - 3, p.y + 6, 6, 10, 18, 20, 24);
  }

  // Lined index report card + yellow sticky note
  fillRectPx(surf, 64, 68, 44, 32, 218, 214, 198);
  fillRectPx(surf, 64, 71, 44, 1, 180, 56, 56);
  for (let ly = 76; ly < 96; ly += 4) {
    fillRectPx(surf, 68, ly, 34 - ((ly * 7) % 12), 2, 72, 74, 78);
  }
  fillRectPx(surf, 44, 56, 16, 16, 218, 196, 74);
  fillRectPx(surf, 46, 60, 11, 2, 64, 58, 28);
  fillRectPx(surf, 46, 65, 9, 2, 64, 58, 28);

  // Red investigation yarn lines + pushpins
  const pins = [
    [26, 16],
    [54, 26],
    [92, 28],
    [52, 58],
    [31, 76],
    [86, 70],
  ];
  const links = [
    [0, 1],
    [1, 2],
    [1, 3],
    [3, 4],
    [3, 5],
    [2, 5],
  ];
  for (let i = 0; i < links.length; i++) {
    const [a, b] = links[i];
    drawLinePx(surf, pins[a][0], pins[a][1] + 1, pins[b][0], pins[b][1] + 1, 42, 24, 14, 0.55);
    drawLinePx(surf, pins[a][0], pins[a][1], pins[b][0], pins[b][1], 212, 24, 42, 1.0);
  }
  for (let i = 0; i < pins.length; i++) {
    const [px, py] = pins[i];
    fillRectPx(surf, px - 1, py - 1, 3, 3, 238, 32, 48);
    setPx(surf, px - 1, py - 1, 255, 190, 196);
  }

  return finalizeTexture(surf);
}

function buildElevatorGate() {
  const S = 128;
  const surf = createSurface(S, S);
  const period = 16;

  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const grain = hash2D(x, y, 1910);

      // Top & bottom heavy steel guide rails
      if (y < 8 || y >= S - 12) {
        if (y >= S - 12 && y < S - 4) {
          // Hazard warning strip on bottom gate shoe
          const haz = ((x + y) >> 3) % 2 === 0;
          if (haz) {
            setPx(surf, x, y, 198, 146, 22, 255);
          } else {
            setPx(surf, x, y, 24, 27, 31, 255);
          }
        } else {
          const rail = 62 + (grain - 0.5) * 14;
          setPx(surf, x, y, rail, rail + 4, rail + 8, 255);
        }
        continue;
      }

      // Vertical end stiles
      if (x < 5 || x >= S - 5) {
        const stile = 58 + (grain - 0.5) * 12;
        setPx(surf, x, y, stile, stile + 4, stile + 8, 255);
        continue;
      }

      // Scissor diamond lattice iron bars
      const d1 = Math.abs(((x + y) % period) - (period >> 1));
      const d2 = Math.abs((((x - y) % period) + period) % period - (period >> 1));
      const onBar1 = d1 <= 1;
      const onBar2 = d2 <= 1;

      if (onBar1 && onBar2) {
        // Brass/steel scissor pivot rivet
        setPx(surf, x, y, 152, 132, 84, 255);
      } else if (onBar1 || onBar2) {
        const hi = d1 === 0 || d2 === 0 ? 18 : -10;
        const m = 78 + hi + (grain - 0.5) * 12;
        setPx(surf, x, y, m, m + 5, m + 10, 255);
      } else {
        // Dark shaft void RGB + alpha 0 so BOTH opaque and alphaTest/transparent meshes look authentic
        setPx(surf, x, y, 9, 11, 14, 0);
      }
    }
  }

  return finalizeTexture(surf);
}

/* -------------------------------------------------------------------------- */
/* Public Exports                                                             */
/* -------------------------------------------------------------------------- */

export function createTextureLibrary() {
  const lib = {
    asphaltWet: buildAsphaltWet(),
    brickWall: buildBrickWall(),
    precinctTile: buildPrecinctTile(),
    bloodTile: buildBloodTile(),
    plasterWall: buildPlasterWall(),
    ceilingGrid: buildCeilingGrid(),
    metalDoor: buildMetalDoor(),
    hazardStripe: buildHazardStripe(),
    lockerFront: buildLockerFront(),
    morgueSteel: buildMorgueSteel(),
    cinderblock: buildCinderblock(),
    woodDesk: buildWoodDesk(),
    crtScreenGreen: buildCrtScreenGreen(),
    crtScreenRed: buildCrtScreenRed(),
    evidenceBoard: buildEvidenceBoard(),
    elevatorGate: buildElevatorGate(),
    repeatTex,
  };
  return lib;
}

const POWERED_SIGN_STYLES = new Set([
  "exit_lightbox",
  "led_matrix",
  "lcd_counter",
  "crt_screen",
]);

function hashSignString(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function isPoweredSignStyle(style) {
  return POWERED_SIGN_STYLES.has(String(style || "").toLowerCase());
}

export function resolveSignStyle(title, subtitle = "", opts = {}) {
  const explicit = String(opts?.style || "").trim().toLowerCase();
  if (explicit) return explicit;

  const t = String(title || "").toUpperCase();
  const s = String(subtitle || "").toUpperCase();
  const combined = `${t} ${s}`;
  const bg = String(opts?.bg || "").toLowerCase();

  if (t.includes("240 TINY FOLDERS") || s.includes("DO NOT PARTITION")) return "stencil_cardboard";
  if (t === "PRECINCT 04") return "stone_fascia";
  if (t.includes("MAIN ENTRANCE") || t.includes("FREIGHT TRAM") || t.includes("DEEP CLINICAL CORE") && s.includes("AUTHORIZED")) {
    return "exit_lightbox";
  }
  if (t.includes("SWIPES:") || t.startsWith("STATE ")) return "lcd_counter";
  if (
    t.startsWith("$ ") ||
    t.includes("CLAUDE") ||
    t.includes("UPLOADING RAW PHI") ||
    t.includes("UPLOAD SEVERED")
  ) {
    return "crt_screen";
  }
  if (
    t.includes("AIR STRIKE") ||
    t.includes("PATIENTS VERIFIED") ||
    t.includes("PROJECTED:") ||
    t.startsWith("LOCKED:") ||
    t.includes("QUARANTINE LOCK") ||
    t.includes("QUARANTINE UNLOCKED") ||
    t.includes("FAKE CLONES") ||
    t.includes("4 CLONES") ||
    t.includes("SECONDARY MARKERS") ||
    t.includes("M07:") ||
    t.includes("CUTOFF 0.0025") ||
    t.includes("SECONDARY SEAL") ||
    t.includes("BONFERRONI 0.0025 VERIFIED") ||
    t.includes("B4 EXTRACTION LIFT") ||
    t.includes("PARQUET PIPELINE VERIFIED")
  ) {
    return "led_matrix";
  }
  if (t.includes("CORP POLICY") || t.includes("DUKE FORENSIC") || t.includes("MEMO")) {
    return "paper_memo";
  }
  if (
    t.includes("CHART") ||
    t.includes("TRIAGE BAY") ||
    t.includes("MISSINGNESS") ||
    t.includes("IMBALANCE") ||
    t.includes("CHEMINFORMATICS") ||
    t.includes("HYGIENE") ||
    t.includes("BATCH LOG")
  ) {
    return "clinical_chart";
  }
  if (
    t.includes("QUARANTINE PERIMETER") ||
    t.includes("SEALED BULKHEAD") ||
    t.includes("FLOODED PIPELINE")
  ) {
    return "hazard_stencil";
  }
  if (t.includes("EVIDENCE BOARD") || t.includes("NORTH ARCHIVE")) {
    return "wood_header";
  }
  if (
    t.includes("LOCKDRIVE") ||
    t.includes("CHOOSE WISELY") ||
    t.includes("WOMEN'S HEALTH") ||
    t.includes("CONFIRMATORY PROTOCOL") ||
    t.includes("TRUE 95% CI")
  ) {
    return "brass_engraved";
  }
  if (
    t.includes("ZERO EFFECT") ||
    t.includes("CLINICAL GOAL") ||
    t.includes("DUCKDB") ||
    bg.includes("261a07") ||
    bg.includes("1c130c")
  ) {
    return "brass_plate";
  }
  if (
    t.includes("CELL 01") ||
    t.includes("COLD STORAGE") ||
    t.includes("SENTINEL") ||
    t.includes("5-STAGE")
  ) {
    return "steel_plaque";
  }
  if (t.includes("SUB-LEVEL B4") || t.includes("GALLERY")) {
    return "nest_acrylic";
  }
  if (
    t.includes("EAST CELLS") ||
    t.includes("WEST WING") ||
    t.includes("MAIN LOBBY") ||
    t.includes("RADAR CONSOLE") ||
    t.includes("TRIAGE")
  ) {
    return "precinct_enamel";
  }
  return "industrial_placard";
}

const SIGN_GRAIN_CACHE = new Map();

function getSignGrainPattern(ctx, kind = "fine") {
  if (typeof document === "undefined" || typeof document.createElement !== "function") return null;
  if (SIGN_GRAIN_CACHE.has(kind)) {
    return ctx.createPattern(SIGN_GRAIN_CACHE.get(kind), "repeat");
  }
  const S = 96;
  const gCanvas = document.createElement("canvas");
  gCanvas.width = S;
  gCanvas.height = S;
  const gCtx = gCanvas.getContext("2d");
  const img = gCtx.createImageData(S, S);
  const d = img.data;
  const seed = hashSignString(kind);

  for (let y = 0; y < S; y++) {
    const rowHash = hash2D(0, y, seed + 19);
    for (let x = 0; x < S; x++) {
      const idx = (y * S + x) * 4;
      const n = hash2D(x, y, seed);
      if (kind === "brushed") {
        const streak = (rowHash - 0.5) * 255;
        const val = streak > 0 ? 255 : 0;
        d[idx] = val;
        d[idx + 1] = val;
        d[idx + 2] = val;
        d[idx + 3] = Math.min(26, Math.abs(streak) * 0.22 + n * 6);
      } else if (kind === "wood") {
        const wave = Math.sin((y / S) * Math.PI * 10 + Math.sin((x / S) * Math.PI * 2) * 1.4);
        const dark = wave > 0;
        d[idx] = dark ? 18 : 92;
        d[idx + 1] = dark ? 10 : 58;
        d[idx + 2] = dark ? 5 : 34;
        d[idx + 3] = Math.round(14 + Math.abs(wave) * 18 + n * 8);
      } else if (kind === "paper") {
        const dark = n < 0.5;
        d[idx] = dark ? 95 : 250;
        d[idx + 1] = dark ? 86 : 246;
        d[idx + 2] = dark ? 70 : 235;
        d[idx + 3] = Math.round(6 + Math.abs(n - 0.5) * 20);
      } else if (kind === "stone") {
        const pit = n < 0.14;
        const fleck = n > 0.88;
        d[idx] = pit ? 20 : fleck ? 215 : 110;
        d[idx + 1] = pit ? 19 : fleck ? 210 : 106;
        d[idx + 2] = pit ? 17 : fleck ? 198 : 98;
        d[idx + 3] = pit ? 38 : fleck ? 26 : Math.round(Math.abs(n - 0.5) * 26);
      } else {
        const bright = n > 0.5;
        d[idx] = bright ? 255 : 0;
        d[idx + 1] = bright ? 255 : 0;
        d[idx + 2] = bright ? 255 : 0;
        d[idx + 3] = Math.round(Math.abs(n - 0.5) * 24);
      }
    }
  }
  gCtx.putImageData(img, 0, 0);
  SIGN_GRAIN_CACHE.set(kind, gCanvas);
  return ctx.createPattern(gCanvas, "repeat");
}

function drawCornerFastener(ctx, cx, cy, r, kind = "rivet") {
  ctx.save();
  // Drop shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.58)";
  ctx.beginPath();
  ctx.arc(cx + 1.5, cy + 2.0, r * 1.05, 0, Math.PI * 2);
  ctx.fill();

  if (kind === "hex_brass" || kind === "hex_steel") {
    const isBrass = kind === "hex_brass";
    ctx.fillStyle = isBrass ? "#9b7b3c" : "#6c7682";
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const px = cx + Math.cos(ang) * r;
      const py = cy + Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = isBrass ? "#dfc07c" : "#9aa5b1";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.strokeStyle = "rgba(12, 10, 8, 0.72)";
    ctx.lineWidth = Math.max(1.5, r * 0.28);
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.52, cy - r * 0.22);
    ctx.lineTo(cx + r * 0.52, cy + r * 0.22);
    ctx.stroke();
  } else {
    const grad = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
    grad.addColorStop(0, "#9aa4ae");
    grad.addColorStop(0.65, "#555f69");
    grad.addColorStop(1, "#262c33");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawEdgeGrimeVignette(ctx, width, height, strength = 0.36, rustTint = false) {
  ctx.save();
  const maxR = Math.hypot(width * 0.5, height * 0.5);
  const rad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.5,
    maxR * 0.42,
    width * 0.5,
    height * 0.5,
    maxR * 1.02
  );
  rad.addColorStop(0, "rgba(0,0,0,0)");
  rad.addColorStop(
    0.72,
    rustTint ? `rgba(34, 18, 9, ${(strength * 0.38).toFixed(3)})` : `rgba(8, 10, 12, ${(strength * 0.36).toFixed(3)})`
  );
  rad.addColorStop(
    1,
    rustTint ? `rgba(24, 11, 5, ${strength.toFixed(3)})` : `rgba(4, 6, 8, ${strength.toFixed(3)})`
  );
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

function resolveElectronicPhosphor(opts = {}, style = "led_matrix") {
  const acc = String(opts?.readoutColor || opts?.accent || "").toLowerCase();
  if (
    acc.includes("ef4444") ||
    acc.includes("f43f5e") ||
    acc.includes("fb7185") ||
    acc.includes("dc2626") ||
    acc.includes("d64045") ||
    acc.includes("f87171")
  ) {
    return { main: "#d64045", sub: "#e3888b", dim: "rgba(214, 64, 69, 0.16)" };
  }
  if (
    acc.includes("22c55e") ||
    acc.includes("10b981") ||
    acc.includes("34d399") ||
    acc.includes("4ade80") ||
    acc.includes("52b788")
  ) {
    return { main: "#52b788", sub: "#95d5b2", dim: "rgba(82, 183, 136, 0.15)" };
  }
  if (style === "crt_screen" && !acc) {
    return { main: "#52b788", sub: "#8ecae6", dim: "rgba(82, 183, 136, 0.14)" };
  }
  return { main: "#d99b38", sub: "#e7bc74", dim: "rgba(217, 155, 56, 0.15)" };
}

export function makeSignTexture(title, subtitle = "", opts = {}) {
  const {
    width: rawWidth = 768,
    height: rawHeight = 320,
    sub2 = "",
  } = opts || {};

  const style = resolveSignStyle(title, subtitle, opts);
  const scaleBoost = rawHeight < 300 ? 1.5 : 1.0;
  const width = Math.round(rawWidth * scaleBoost);
  const height = Math.round(rawHeight * scaleBoost);

  if (typeof document === "undefined" || typeof document.createElement !== "function") {
    const fallback = createSurface(width, height);
    return finalizeTexture(fallback);
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = true;

  const cleanTitle =
    style === "crt_screen" && String(title ?? "").trim().startsWith("$")
      ? String(title ?? "").trim()
      : String(title ?? "").toUpperCase();
  const cleanSub1 = String(subtitle ?? "");
  const cleanSub2 = String(sub2 ?? "");
  const hasSub1 = cleanSub1.length > 0;
  const hasSub2 = cleanSub2.length > 0;

  const rng = mulberry32(hashSignString(`${cleanTitle}|${cleanSub1}|${style}`));

  // Typography & palette configuration per physical 1998 RE2R material style
  let fontTitleFamily = `"Arial Narrow", "Helvetica Neue", Arial, sans-serif`;
  let fontSubFamily = `"Helvetica Neue", Arial, sans-serif`;
  let titleWeight = "700";
  let subWeight = "600";
  let titleColor = "#e6e8ea";
  let sub1Color = "#c0c7ce";
  let sub2Color = "#9aa4ae";
  let ruleColor = "rgba(255, 255, 255, 0.16)";
  let shadowMode = "dark_drop"; // "dark_drop" | "chisel" | "brass_relief" | "ink" | "phosphor" | "stencil"
  let padX = Math.round(width * 0.068);
  let headerSplit = false;

  if (style === "precinct_enamel") {
    const useLight = Boolean(opts?.lightEnamel || opts?.variant === "light");
    if (useLight) {
      headerSplit = true;
      ctx.fillStyle = "#cfc9bc";
      ctx.fillRect(0, 0, width, height);
      const bandH = hasSub1 ? Math.round(height * 0.46) : height;
      ctx.fillStyle = "#20262b";
      ctx.fillRect(0, 0, width, bandH);
      titleColor = "#ebe7dc";
      sub1Color = "#20262b";
      sub2Color = "#3c444c";
      ruleColor = "#7a302c";
    } else {
      ctx.fillStyle = "#1d242a";
      ctx.fillRect(0, 0, width, height);
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, "rgba(255,255,255,0.045)");
      grad.addColorStop(1, "rgba(0,0,0,0.22)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
      titleColor = "#e7e4da";
      sub1Color = "#b9c0c7";
      sub2Color = "#939da6";
      ruleColor = "rgba(216, 210, 195, 0.24)";
    }
    const pat = getSignGrainPattern(ctx, "fine");
    if (pat) {
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, width, height);
    }
    drawEdgeGrimeVignette(ctx, width, height, 0.34, false);

    // Stamped inset enamel bevel groove (no bright neon lines!)
    const inset = Math.max(8, Math.round(height * 0.042));
    ctx.strokeStyle = "rgba(8, 11, 14, 0.68)";
    ctx.lineWidth = 2;
    ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.11)";
    ctx.lineWidth = 1;
    ctx.strokeRect(inset + 2, inset + 2, width - (inset + 2) * 2, height - (inset + 2) * 2);

    const rOff = inset + Math.max(10, Math.round(height * 0.042));
    const rRad = Math.max(3.5, Math.round(height * 0.017));
    drawCornerFastener(ctx, rOff, rOff, rRad, "rivet");
    drawCornerFastener(ctx, width - rOff, rOff, rRad, "rivet");
    drawCornerFastener(ctx, rOff, height - rOff, rRad, "rivet");
    drawCornerFastener(ctx, width - rOff, height - rOff, rRad, "rivet");
  } else if (style === "stone_fascia") {
    const stoneGrad = ctx.createLinearGradient(0, 0, 0, height);
    stoneGrad.addColorStop(0, "#57544e");
    stoneGrad.addColorStop(0.52, "#4a4742");
    stoneGrad.addColorStop(1, "#3f3d38");
    ctx.fillStyle = stoneGrad;
    ctx.fillRect(0, 0, width, height);

    const pat = getSignGrainPattern(ctx, "stone");
    if (pat) {
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, width, height);
    }
    // Subtle vertical limestone block mortar seams
    ctx.strokeStyle = "rgba(24, 22, 19, 0.32)";
    ctx.lineWidth = 2;
    for (let sx = Math.round(width * 0.25); sx < width - 40; sx += Math.round(width * 0.25)) {
      ctx.beginPath();
      ctx.moveTo(sx, 6);
      ctx.lineTo(sx, height - 6);
      ctx.stroke();
    }
    drawEdgeGrimeVignette(ctx, width, height, 0.42, false);

    const inset = Math.max(10, Math.round(height * 0.055));
    ctx.strokeStyle = "rgba(20, 18, 15, 0.72)";
    ctx.lineWidth = 3;
    ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);
    ctx.strokeStyle = "rgba(215, 208, 194, 0.16)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(inset + 3, inset + 3, width - (inset + 3) * 2, height - (inset + 3) * 2);

    fontTitleFamily = `Georgia, "Times New Roman", Times, serif`;
    fontSubFamily = `Georgia, "Times New Roman", Times, serif`;
    titleWeight = "700";
    subWeight = "600";
    titleColor = "#c8b282";
    sub1Color = "#afa07b";
    sub2Color = "#998b6a";
    ruleColor = "rgba(32, 26, 18, 0.55)";
    shadowMode = "chisel";
  } else if (style === "wood_header") {
    ctx.fillStyle = "#2d1e14";
    ctx.fillRect(0, 0, width, height);
    const pat = getSignGrainPattern(ctx, "wood");
    if (pat) {
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, width, height);
    }
    drawEdgeGrimeVignette(ctx, width, height, 0.42, true);

    const inset = Math.max(9, Math.round(height * 0.048));
    ctx.strokeStyle = "rgba(15, 9, 5, 0.78)";
    ctx.lineWidth = 3;
    ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);
    ctx.strokeStyle = "rgba(198, 158, 96, 0.28)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(inset + 4, inset + 4, width - (inset + 4) * 2, height - (inset + 4) * 2);

    const rOff = inset + Math.max(10, Math.round(height * 0.042));
    const rRad = Math.max(3.5, Math.round(height * 0.016));
    drawCornerFastener(ctx, rOff, rOff, rRad, "hex_brass");
    drawCornerFastener(ctx, width - rOff, rOff, rRad, "hex_brass");
    drawCornerFastener(ctx, rOff, height - rOff, rRad, "hex_brass");
    drawCornerFastener(ctx, width - rOff, height - rOff, rRad, "hex_brass");

    fontTitleFamily = `Georgia, "Times New Roman", serif`;
    fontSubFamily = `"Arial Narrow", "Helvetica Neue", Arial, sans-serif`;
    titleColor = "#d8bc82";
    sub1Color = "#bda16c";
    sub2Color = "#a88d5b";
    ruleColor = "rgba(216, 188, 130, 0.28)";
    shadowMode = "brass_relief";
  } else if (style === "brass_plate" || style === "brass_engraved") {
    ctx.fillStyle = "#261c12";
    ctx.fillRect(0, 0, width, height);
    const sheen = ctx.createLinearGradient(0, 0, width, height);
    sheen.addColorStop(0, "rgba(223, 192, 124, 0.08)");
    sheen.addColorStop(0.5, "rgba(255, 232, 175, 0.12)");
    sheen.addColorStop(1, "rgba(10, 7, 3, 0.32)");
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, width, height);

    const pat = getSignGrainPattern(ctx, "brushed");
    if (pat) {
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, width, height);
    }
    drawEdgeGrimeVignette(ctx, width, height, 0.38, true);

    const inset = Math.max(9, Math.round(height * 0.048));
    ctx.strokeStyle = "#8a6d38";
    ctx.lineWidth = 2;
    ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);
    ctx.strokeStyle = "#120c06";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(inset + 3, inset + 3, width - (inset + 3) * 2, height - (inset + 3) * 2);

    const rOff = inset + Math.max(11, Math.round(height * 0.045));
    const rRad = Math.max(4, Math.round(height * 0.02));
    drawCornerFastener(ctx, rOff, rOff, rRad, "hex_brass");
    drawCornerFastener(ctx, width - rOff, rOff, rRad, "hex_brass");
    drawCornerFastener(ctx, rOff, height - rOff, rRad, "hex_brass");
    drawCornerFastener(ctx, width - rOff, height - rOff, rRad, "hex_brass");

    fontTitleFamily =
      style === "brass_engraved"
        ? `Georgia, "Times New Roman", serif`
        : `"Helvetica Neue", Arial, sans-serif`;
    fontSubFamily = `"Helvetica Neue", Arial, sans-serif`;
    titleColor = "#dfc07c";
    sub1Color = "#c7a866";
    sub2Color = "#b09152";
    ruleColor = "rgba(223, 192, 124, 0.32)";
    shadowMode = "brass_relief";
  } else if (style === "industrial_placard" || style === "steel_plaque") {
    const isStainless = style === "steel_plaque";
    ctx.fillStyle = isStainless ? "#3d454d" : "#23292e";
    ctx.fillRect(0, 0, width, height);
    const metalGrad = ctx.createLinearGradient(0, 0, 0, height);
    metalGrad.addColorStop(0, isStainless ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.05)");
    metalGrad.addColorStop(1, "rgba(0,0,0,0.28)");
    ctx.fillStyle = metalGrad;
    ctx.fillRect(0, 0, width, height);

    const pat = getSignGrainPattern(ctx, "brushed");
    if (pat) {
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, width, height);
    }
    drawEdgeGrimeVignette(ctx, width, height, 0.38, !isStainless);

    const inset = Math.max(8, Math.round(height * 0.044));
    ctx.strokeStyle = "rgba(10, 13, 16, 0.72)";
    ctx.lineWidth = 2;
    ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);
    ctx.strokeStyle = "rgba(226, 232, 240, 0.14)";
    ctx.lineWidth = 1;
    ctx.strokeRect(inset + 2, inset + 2, width - (inset + 2) * 2, height - (inset + 2) * 2);

    const rOff = inset + Math.max(10, Math.round(height * 0.044));
    const rRad = Math.max(3.8, Math.round(height * 0.019));
    drawCornerFastener(ctx, rOff, rOff, rRad, "hex_steel");
    drawCornerFastener(ctx, width - rOff, rOff, rRad, "hex_steel");
    drawCornerFastener(ctx, rOff, height - rOff, rRad, "hex_steel");
    drawCornerFastener(ctx, width - rOff, height - rOff, rRad, "hex_steel");

    titleColor = isStainless ? "#f0f3f5" : "#e3e6e8";
    sub1Color = isStainless ? "#d0d7de" : "#b8c0c8";
    sub2Color = "#9aa4ae";
    ruleColor = "rgba(226, 232, 240, 0.22)";
  } else if (style === "clinical_chart" || style === "paper_memo") {
    const isMemo = style === "paper_memo";
    ctx.fillStyle = "#dfd9cb";
    ctx.fillRect(0, 0, width, height);

    const ageGrad = ctx.createRadialGradient(
      width * 0.5,
      height * 0.5,
      height * 0.2,
      width * 0.5,
      height * 0.5,
      Math.hypot(width * 0.5, height * 0.5)
    );
    ageGrad.addColorStop(0, "rgba(255, 253, 245, 0.18)");
    ageGrad.addColorStop(1, "rgba(138, 122, 95, 0.28)");
    ctx.fillStyle = ageGrad;
    ctx.fillRect(0, 0, width, height);

    const pat = getSignGrainPattern(ctx, "paper");
    if (pat) {
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, width, height);
    }

    if (isMemo) {
      // Masking-tape strips across top-left and top-right corners
      ctx.save();
      ctx.fillStyle = "rgba(196, 174, 126, 0.82)";
      ctx.strokeStyle = "rgba(128, 110, 72, 0.35)";
      ctx.lineWidth = 1;
      for (const [tx, ty, ang] of [
        [28, 18, -0.45],
        [width - 28, 18, 0.45],
      ]) {
        ctx.save();
        ctx.translate(tx, ty);
        ctx.rotate(ang);
        ctx.fillRect(-34, -9, 68, 18);
        ctx.strokeRect(-34, -9, 68, 18);
        ctx.restore();
      }
      ctx.restore();
    } else {
      // Top brushed-aluminum clinical clipboard rail + thin printed chart border
      const railW = Math.round(width * 0.34);
      const railH = Math.max(8, Math.round(height * 0.042));
      ctx.fillStyle = "#778089";
      ctx.fillRect(Math.round((width - railW) * 0.5), 0, railW, railH);
      ctx.fillStyle = "rgba(0,0,0,0.22)";
      ctx.fillRect(Math.round((width - railW) * 0.5), railH, railW, 2);

      const inset = Math.max(10, Math.round(height * 0.05));
      ctx.strokeStyle = "rgba(42, 48, 56, 0.42)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(inset, inset + 4, width - inset * 2, height - inset * 2 - 4);
    }

    const warn =
      cleanTitle.includes("POLICY") ||
      cleanTitle.includes("DUKE") ||
      cleanTitle.includes("BATCH") ||
      cleanTitle.includes("MISSINGNESS");
    fontTitleFamily = isMemo
      ? `"Courier New", Courier, monospace`
      : `"Helvetica Neue", Arial, sans-serif`;
    fontSubFamily = isMemo
      ? `"Courier New", Courier, monospace`
      : `"Helvetica Neue", Arial, sans-serif`;
    titleWeight = "700";
    subWeight = isMemo ? "700" : "600";
    titleColor = "#191b1d";
    sub1Color = "#2c3238";
    sub2Color = warn ? "#7a1f1f" : "#3f4750";
    ruleColor = warn ? "#8f2424" : "#334155";
    shadowMode = "ink";
  } else if (style === "hazard_stencil" || style === "stencil_cardboard") {
    const isCardboard = style === "stencil_cardboard";
    if (isCardboard) {
      // Pure kraft cardboard – ZERO frame, ZERO border!
      ctx.fillStyle = "#a87941";
      ctx.fillRect(0, 0, width, height);
      // Subtle horizontal corrugated cardboard ribs
      ctx.fillStyle = "rgba(62, 38, 14, 0.08)";
      for (let ry = 0; ry < height; ry += 6) {
        ctx.fillRect(0, ry, width, 2);
      }
      const pat = getSignGrainPattern(ctx, "paper");
      if (pat) {
        ctx.fillStyle = pat;
        ctx.fillRect(0, 0, width, height);
      }
      drawEdgeGrimeVignette(ctx, width, height, 0.22, true);
      titleColor = "#21170e";
      sub1Color = "#5a1d16";
      sub2Color = "#342214";
      ruleColor = "rgba(33, 23, 14, 0.35)";
      padX = Math.round(width * 0.05);
    } else {
      ctx.fillStyle = "#383327";
      ctx.fillRect(0, 0, width, height);
      // Muted worn top hazard chevron band
      const bandH = Math.max(16, Math.round(height * 0.095));
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, width, bandH);
      ctx.clip();
      ctx.fillStyle = "#1c1a15";
      ctx.fillRect(0, 0, width, bandH);
      ctx.fillStyle = "#9e7b27";
      const period = Math.max(28, Math.round(bandH * 1.45));
      for (let sx = -height; sx < width + height; sx += period) {
        ctx.beginPath();
        ctx.moveTo(sx, bandH);
        ctx.lineTo(sx + bandH * 0.85, 0);
        ctx.lineTo(sx + bandH * 0.85 + period * 0.5, 0);
        ctx.lineTo(sx + period * 0.5, bandH);
        ctx.closePath();
        ctx.fill();
      }
      // Distressed paint chips on chevron band
      for (let c = 0; c < 18; c++) {
        ctx.fillStyle = "rgba(56, 51, 39, 0.55)";
        ctx.fillRect(rng() * width, rng() * bandH, 3 + rng() * 9, 2 + rng() * 5);
      }
      ctx.restore();
      ctx.fillStyle = "rgba(12, 11, 9, 0.65)";
      ctx.fillRect(0, bandH, width, 2);

      const pat = getSignGrainPattern(ctx, "fine");
      if (pat) {
        ctx.fillStyle = pat;
        ctx.fillRect(0, 0, width, height);
      }
      drawEdgeGrimeVignette(ctx, width, height, 0.42, true);
      titleColor = "#e5dec9";
      sub1Color = "#c8b57d";
      sub2Color = "#b5a16a";
      ruleColor = "rgba(229, 222, 201, 0.22)";
    }
    fontTitleFamily = `"Arial Narrow", Impact, "Helvetica Neue", Arial, sans-serif`;
    fontSubFamily = `"Arial Narrow", "Helvetica Neue", Arial, sans-serif`;
    titleWeight = "800";
    subWeight = "700";
    shadowMode = "stencil";
  } else if (style === "nest_acrylic") {
    ctx.fillStyle = "#161a1f";
    ctx.fillRect(0, 0, width, height);
    const sheen = ctx.createLinearGradient(0, 0, width, height);
    sheen.addColorStop(0, "rgba(255,255,255,0.06)");
    sheen.addColorStop(0.5, "rgba(255,255,255,0.015)");
    sheen.addColorStop(1, "rgba(0,0,0,0.28)");
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, width, height);

    const pat = getSignGrainPattern(ctx, "brushed");
    if (pat) {
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, width, height);
    }
    drawEdgeGrimeVignette(ctx, width, height, 0.26, false);

    // Subtle frosted acrylic edge & machined stainless side-clamp brackets
    ctx.strokeStyle = "rgba(209, 213, 219, 0.16)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(5, 5, width - 10, height - 10);

    const clampH = Math.max(26, Math.round(height * 0.22));
    const clampW = Math.max(10, Math.round(width * 0.016));
    const clampY = Math.round((height - clampH) * 0.5);
    ctx.fillStyle = "#525b66";
    ctx.fillRect(0, clampY, clampW, clampH);
    ctx.fillRect(width - clampW, clampY, clampW, clampH);
    drawCornerFastener(ctx, clampW * 0.5 + 1, clampY + clampH * 0.5, Math.max(2.6, clampW * 0.32), "rivet");
    drawCornerFastener(ctx, width - clampW * 0.5 - 1, clampY + clampH * 0.5, Math.max(2.6, clampW * 0.32), "rivet");

    fontTitleFamily = `"Helvetica Neue", Arial, sans-serif`;
    fontSubFamily = `"Helvetica Neue", Arial, sans-serif`;
    titleWeight = "700";
    subWeight = "500";
    titleColor = "#e5e7eb";
    sub1Color = "#9ca3af";
    sub2Color = "#7c8591";
    ruleColor = "rgba(156, 163, 175, 0.24)";
  } else if (style === "exit_lightbox") {
    ctx.fillStyle = "#123824";
    ctx.fillRect(0, 0, width, height);
    const tubeGlow = ctx.createRadialGradient(
      width * 0.5,
      height * 0.5,
      height * 0.08,
      width * 0.5,
      height * 0.5,
      Math.max(width * 0.55, height * 0.7)
    );
    tubeGlow.addColorStop(0, "rgba(74, 176, 118, 0.42)");
    tubeGlow.addColorStop(0.65, "rgba(28, 96, 60, 0.16)");
    tubeGlow.addColorStop(1, "rgba(6, 20, 12, 0.46)");
    ctx.fillStyle = tubeGlow;
    ctx.fillRect(0, 0, width, height);

    const pat = getSignGrainPattern(ctx, "fine");
    if (pat) {
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, width, height);
    }

    // Recessed brushed aluminum lightbox housing lip
    ctx.strokeStyle = "#334139";
    ctx.lineWidth = Math.max(6, Math.round(height * 0.036));
    ctx.strokeRect(3, 3, width - 6, height - 6);
    ctx.strokeStyle = "rgba(238, 246, 240, 0.24)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(10, 10, width - 20, height - 20);

    fontTitleFamily = `"Arial Narrow", "Helvetica Neue", Arial, sans-serif`;
    fontSubFamily = `"Arial Narrow", "Helvetica Neue", Arial, sans-serif`;
    titleWeight = "800";
    subWeight = "700";
    titleColor = "#eef6f0";
    sub1Color = "#cbe3d2";
    sub2Color = "#a8cdb4";
    ruleColor = "rgba(238, 246, 240, 0.28)";
    shadowMode = "phosphor";
  } else {
    // Electronic telemetry displays: "led_matrix" | "lcd_counter" | "crt_screen"
    ctx.fillStyle = "#060907";
    ctx.fillRect(0, 0, width, height);

    const ph = resolveElectronicPhosphor(opts, style);
    const screenGlow = ctx.createRadialGradient(
      width * 0.5,
      height * 0.5,
      height * 0.1,
      width * 0.5,
      height * 0.5,
      Math.hypot(width * 0.5, height * 0.5)
    );
    screenGlow.addColorStop(0, ph.dim);
    screenGlow.addColorStop(1, "rgba(0, 0, 0, 0.52)");
    ctx.fillStyle = screenGlow;
    ctx.fillRect(0, 0, width, height);

    // Recessed monitor / matrix glass bezel
    ctx.strokeStyle = "#1c2226";
    ctx.lineWidth = Math.max(6, Math.round(height * 0.036));
    ctx.strokeRect(3, 3, width - 6, height - 6);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.07)";
    ctx.lineWidth = 1;
    ctx.strokeRect(10, 10, width - 20, height - 20);

    fontTitleFamily = `"Courier New", "Lucida Console", monospace`;
    fontSubFamily = `"Courier New", "Lucida Console", monospace`;
    titleWeight = "700";
    subWeight = "700";
    titleColor = ph.main;
    sub1Color = ph.sub;
    sub2Color = ph.main;
    ruleColor = ph.dim;
    shadowMode = "phosphor";
  }

  // Fit & render typography with authentic surface relief / ink / phosphor (ZERO cartoon black outlines!)
  const maxTextW = width - padX * 2;
  const centerX = Math.round(width * 0.5);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const fitFont = (text, startPx, weight, family) => {
    let px = startPx;
    while (px > 14) {
      ctx.font = `${weight} ${px}px ${family}`;
      if (ctx.measureText(text).width <= maxTextW) break;
      px -= 1;
    }
    return px;
  };

  const drawStyledText = (text, x, y, fillStyle) => {
    ctx.save();
    if (shadowMode === "chisel") {
      ctx.fillStyle = "rgba(18, 15, 11, 0.85)";
      ctx.fillText(text, x + 1.5, y + 2.0);
      ctx.fillStyle = "rgba(255, 246, 224, 0.22)";
      ctx.fillText(text, x - 1.0, y - 1.0);
      ctx.fillStyle = fillStyle;
      ctx.fillText(text, x, y);
    } else if (shadowMode === "brass_relief") {
      ctx.fillStyle = "#100b05";
      ctx.fillText(text, x + 1.0, y + 1.5);
      ctx.fillStyle = fillStyle;
      ctx.fillText(text, x, y);
    } else if (shadowMode === "ink") {
      ctx.fillStyle = fillStyle;
      ctx.fillText(text, x, y);
    } else if (shadowMode === "phosphor") {
      ctx.shadowColor = fillStyle;
      ctx.shadowBlur = Math.max(4, Math.round(height * 0.028));
      ctx.fillStyle = fillStyle;
      ctx.fillText(text, x, y);
    } else if (shadowMode === "stencil") {
      if (style !== "stencil_cardboard") {
        ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
        ctx.fillText(text, x + 1, y + 1);
      }
      ctx.fillStyle = fillStyle;
      ctx.fillText(text, x, y);
      // Subtle physical stencil bridge cuts across wide strokes
      const tw = Math.min(maxTextW, ctx.measureText(text).width);
      const cutColor = style === "stencil_cardboard" ? "#a87941" : "#383327";
      ctx.fillStyle = cutColor;
      const step = Math.max(46, Math.round(tw / 7));
      for (let cx = Math.round(x - tw * 0.42); cx <= Math.round(x + tw * 0.42); cx += step) {
        ctx.fillRect(cx, y - Math.round(height * 0.11), 2, Math.round(height * 0.22));
      }
    } else {
      // Subtle 1px physical enamel/steel drop shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.62)";
      ctx.fillText(text, x + 1, y + 1.5);
      ctx.fillStyle = fillStyle;
      ctx.fillText(text, x, y);
    }
    ctx.restore();
  };

  const topOffset = style === "hazard_stencil" ? Math.round(height * 0.055) : 0;
  let titleY = Math.round(height * 0.5 + topOffset * 0.5);
  if (hasSub1 && hasSub2) {
    titleY = Math.round(height * 0.27 + topOffset * 0.55);
  } else if (hasSub1) {
    titleY = headerSplit ? Math.round(height * 0.24) : Math.round(height * 0.35 + topOffset * 0.55);
  }

  fitFont(cleanTitle, Math.round(height * 0.215), titleWeight, fontTitleFamily);
  drawStyledText(cleanTitle, centerX, titleY, titleColor);

  if ((hasSub1 || hasSub2) && !headerSplit && style !== "stencil_cardboard") {
    const ruleY = hasSub2
      ? Math.round(height * 0.45 + topOffset * 0.4)
      : Math.round(height * 0.53 + topOffset * 0.4);
    ctx.fillStyle = ruleColor;
    const ruleH = style === "clinical_chart" || style === "paper_memo" ? 2 : 1.5;
    ctx.fillRect(padX, ruleY, width - padX * 2, ruleH);
  }

  if (hasSub1) {
    const sub1Y = hasSub2
      ? Math.round(height * 0.63 + topOffset * 0.25)
      : Math.round(height * 0.72 + topOffset * 0.25);
    fitFont(cleanSub1, Math.round(height * 0.138), subWeight, fontSubFamily);
    drawStyledText(cleanSub1, centerX, sub1Y, sub1Color);
  }

  if (hasSub2) {
    const sub2Y = Math.round(height * 0.82 + topOffset * 0.15);
    fitFont(cleanSub2, Math.round(height * 0.118), subWeight, fontSubFamily);
    drawStyledText(cleanSub2, centerX, sub2Y, sub2Color);
  }

  // Subtle 3px horizontal scanline / dot-matrix grid overlay on powered electronic displays
  if (style === "led_matrix" || style === "lcd_counter" || style === "crt_screen") {
    ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
    for (let sy = 8; sy < height - 8; sy += 3) {
      ctx.fillRect(8, sy, width - 16, 1);
    }
    if (style === "led_matrix") {
      ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
      for (let sx = 8; sx < width - 8; sx += 4) {
        ctx.fillRect(sx, 8, 1, height - 16);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}
