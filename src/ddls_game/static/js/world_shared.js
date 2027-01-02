import * as THREE from "../vendor/three.module.min.js";
import {
  repeatTex,
  makeSignTexture as proceduralMakeSignTexture,
  resolveSignStyle,
  isPoweredSignStyle,
} from "./textures.js";
import { applyPS1Material } from "./shaders.js";

/**
 * DEAD LIVES (DDLS) // Shared Zero-Z-Fight 3D World & Puzzle Construction Kit
 * Powers Episodes 02–04 (Tomb Raider mechanical locks/gears/cisterns,
 * Uncharted shadow wheels, Kojima secrets, and the 2.35m Trenchcoat Tyrant "MR. X-04").
 *
 * Architectural Guarantees:
 *  - Auto-subdivided BoxGeometry (~2.0m local grid) -> zero PS1 vertex-snap plane warping.
 *  - 6-material double-sided BoxGeometry signs + disjoint 3D architectural frames -> zero coplanar flicker.
 *  - 100% applyPS1Material coverage + mipmapped textures -> zero strobing, zero stalls.
 */

const FALLBACK_TEX_CACHE = new Map();

function createFallbackGridTexture(hexColor = "#3b424c", accentColor = "#22272e") {
  const key = `${hexColor}|${accentColor}`;
  if (FALLBACK_TEX_CACHE.has(key)) {
    return FALLBACK_TEX_CACHE.get(key);
  }
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = hexColor;
  ctx.fillRect(0, 0, 64, 64);
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 62, 62);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.colorSpace = THREE.SRGBColorSpace;
  FALLBACK_TEX_CACHE.set(key, tex);
  return tex;
}

export function createBannerSpriteTexture(line1, line2, accent = "#f59e0b", fg = "#fef08a", bg = "rgba(22, 11, 5, 0.93)") {
  const canvas = document.createElement("canvas");
  canvas.width = 432;
  canvas.height = 118;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = bg;
  ctx.fillRect(6, 6, canvas.width - 12, canvas.height - 12);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

  ctx.fillStyle = "#ef4444";
  ctx.fillRect(14, 14, 11, canvas.height - 28);

  ctx.fillStyle = fg;
  ctx.font = "bold 25px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(line1, canvas.width * 0.5 + 6, 40, canvas.width - 44);

  ctx.fillStyle = accent;
  ctx.font = "bold 18px monospace";
  ctx.fillText(line2, canvas.width * 0.5 + 6, 79, canvas.width - 44);

  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function drawCalloutVectorIcon(ctx, icon, cx, cy, accent, fg) {
  ctx.save();
  ctx.strokeStyle = accent;
  ctx.fillStyle = accent;
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (icon === "gear") {
    // Crisp 8-tooth mechanical brass gear icon
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4.5;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 14, cy + Math.sin(a) * 14);
      ctx.lineTo(cx + Math.cos(a) * 23, cy + Math.sin(a) * 23);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, 15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (icon === "wheel" || icon === "valve") {
    // Naughty Dog / Tomb Raider spoked hand-wheel icon
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 21, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(cx - Math.cos(a) * 20, cy - Math.sin(a) * 20);
      ctx.lineTo(cx + Math.cos(a) * 20, cy + Math.sin(a) * 20);
      ctx.stroke();
    }
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (icon === "secret") {
    // Golden Tomb Raider / Kojima star diamond relic
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 23);
    ctx.lineTo(cx + 16, cy);
    ctx.lineTo(cx, cy + 23);
    ctx.lineTo(cx - 16, cy);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = fg;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  } else if (icon === "ammo") {
    for (let i = -1; i <= 1; i++) {
      const ox = cx + i * 15;
      ctx.fillStyle = accent;
      ctx.fillRect(ox - 4, cy - 10, 8, 22);
      ctx.fillStyle = fg;
      ctx.fillRect(ox - 2, cy - 22, 4, 12);
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(ox - 5, cy + 12, 10, 6);
    }
  } else if (icon === "med") {
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3.5;
    ctx.strokeRect(cx - 23, cy - 23, 46, 46);
    ctx.fillStyle = accent;
    ctx.fillRect(cx - 6, cy - 16, 12, 32);
    ctx.fillRect(cx - 16, cy - 6, 32, 12);
  } else if (icon === "alert") {
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 22);
    ctx.lineTo(cx + 23, cy + 19);
    ctx.lineTo(cx - 23, cy + 19);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = fg;
    ctx.fillRect(cx - 3, cy - 8, 6, 15);
    ctx.fillRect(cx - 3, cy + 11, 6, 5);
  } else if (icon === "checked") {
    ctx.strokeStyle = accent;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, 21, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy + 1);
    ctx.lineTo(cx - 2, cy + 9);
    ctx.lineTo(cx + 11, cy - 7);
    ctx.stroke();
  } else {
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(cx - 4, cy - 4, 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 6, cy + 6);
    ctx.lineTo(cx + 19, cy + 19);
    ctx.stroke();
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(cx - 8, cy - 8, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function createIconCalloutTexture({
  icon = "ammo",
  title = "SERUM DARTS +5",
  subtitle = "[E] TAKE",
  bg = "rgba(6, 18, 25, 0.94)",
  accent = "#22d3ee",
  fg = "#f8fafc",
} = {}) {
  const canvas = document.createElement("canvas");
  canvas.width = 432;
  canvas.height = 124;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = bg;
  ctx.fillRect(6, 6, canvas.width - 12, canvas.height - 12);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

  ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
  ctx.fillRect(12, 12, 92, canvas.height - 24);
  ctx.fillStyle = accent;
  ctx.fillRect(104, 18, 3, canvas.height - 36);

  drawCalloutVectorIcon(ctx, icon, 58, 62, accent, fg);

  const textCenterX = 266;
  ctx.fillStyle = fg;
  ctx.font = "bold 25px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(title, textCenterX, 44, 298);

  ctx.fillStyle = accent;
  ctx.font = "bold 19px monospace";
  ctx.fillText(subtitle, textCenterX, 83, 298);

  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function defaultMakeSignTexture(title, subtitle = "", opts = {}) {
  return proceduralMakeSignTexture(title, subtitle, opts);
}

export function makeZoneDescriptor(index, id, name, subtitle, indoor = true) {
  return Object.freeze({
    index,
    id,
    key: id,
    name,
    title: name,
    label: name,
    subtitle,
    indoor,
    toString() {
      return name;
    },
    valueOf() {
      return name;
    },
    toUpperCase() {
      return name.toUpperCase();
    },
  });
}

/**
 * Builds an articulated 2.35-meter Towering Trenchcoat Stalker ("MR. X-04"):
 *  - Pitch-black leather trenchcoat with upturned collar, shouldercape & flared lower coat skirts
 *  - Wide-brimmed pitch-black fedora hat with crimson-charcoal ribbon band
 *  - Ash-grey stone skin & glowing pale-amber compliance eyes
 *  - Strictly non-overlapping PS1-snapped sub-meshes -> zero Z-fighting!
 */
export function buildTrenchcoatTyrantRig(makeMat, makeBasicMat, makeStdMat) {
  const group = new THREE.Group();
  group.name = "MrXTrenchcoatTyrant";
  group.scale.setScalar(1.48);

  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  // Diffuse matte-obsidian Lambert coat & fedora so direct flashlight never washes black coat to grey,
  // paired with unmistakable ash-grey stone skin!
  const coatMat = makeMat({ color: 0x080a0e });
  const coatTrimMat = makeMat({ color: 0x151922 });
  const hatMat = makeMat({ color: 0x050608 });
  const hatBandMat = makeMat({ color: 0x45121b });
  const greySkinMat = makeMat({ color: 0x9aa3ad });
  const bootMat = makeMat({ color: 0x07080b });
  const eyeMat = makeBasicMat({ color: 0xf8fafc });
  const buckleMat = makeStdMat({ color: 0x94a3b8, roughness: 0.3, metalness: 0.8 });

  // Heavy boots & lower legs (pivoted at hips y = 0.86)
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.145, 0.86, 0);
  const lCoatSkirt = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.46, 0.28), coatMat);
  lCoatSkirt.position.set(-0.01, -0.23, 0);
  const lBoot = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.40, 0.25), bootMat);
  lBoot.position.set(0, -0.66, 0.02);
  leftLeg.add(lCoatSkirt, lBoot);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.145, 0.86, 0);
  const rCoatSkirt = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.46, 0.28), coatMat);
  rCoatSkirt.position.set(0.01, -0.23, 0);
  const rBoot = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.40, 0.25), bootMat);
  rBoot.position.set(0, -0.66, 0.02);
  rightLeg.add(rCoatSkirt, rBoot);
  bodyPivot.add(leftLeg, rightLeg);

  // Broad trenchcoat torso (y = 0.86)
  const torso = new THREE.Group();
  torso.position.set(0, 0.86, 0);

  const waistBelt = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.09, 0.32), coatTrimMat);
  waistBelt.position.y = 0.045;
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.022), buckleMat);
  buckle.position.set(0, 0.045, 0.174);

  const coatChest = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.56, 0.31), coatMat);
  coatChest.position.y = 0.375;

  // Non-overlapping front trenchcoat lapels proud at z = +0.168
  const lapelL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.36, 0.022), coatTrimMat);
  lapelL.position.set(-0.11, 0.44, 0.168);
  lapelL.rotation.z = -0.12;
  const lapelR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.36, 0.022), coatTrimMat);
  lapelR.position.set(0.11, 0.44, 0.168);
  lapelR.rotation.z = 0.12;

  // Broad shoulder epaulets + upturned storm collar
  const shoulderL = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.08, 0.33), coatTrimMat);
  shoulderL.position.set(-0.34, 0.62, 0);
  const shoulderR = shoulderL.clone();
  shoulderR.position.x = 0.34;

  const collarBack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.11, 0.04), coatTrimMat);
  collarBack.position.set(0, 0.71, -0.14);

  torso.add(waistBelt, buckle, coatChest, lapelL, lapelR, shoulderL, shoulderR, collarBack);

  // Ash-Grey Stone Head + Iconic Wide-Brimmed Black Fedora Hat!
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.66, 0.02);

  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.16), greySkinMat);
  neck.position.y = 0.03;
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.25, 0.25), greySkinMat);
  skull.position.y = 0.188;

  const brow = new THREE.Mesh(new THREE.BoxGeometry(0.256, 0.038, 0.022), greySkinMat);
  brow.position.set(0, 0.23, 0.138);

  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.028, 0.018), eyeMat);
  eyeL.position.set(-0.064, 0.195, 0.136);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.064;

  // Fedora Hat Group (wide dramatic silhouette + tall crown, tilts when tipping hat!)
  const hatGroup = new THREE.Group();
  hatGroup.position.set(0, 0.316, 0);
  const brim = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.032, 0.52), hatMat);
  brim.position.y = 0.016;
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.295, 0.042, 0.305), hatBandMat);
  band.position.y = 0.054;
  const crown = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.135, 0.29), hatMat);
  crown.position.y = 0.143;
  hatGroup.add(brim, band, crown);

  headGroup.add(neck, skull, brow, eyeL, eyeR, hatGroup);
  torso.add(headGroup);

  // Massive Trenchcoat Arms & Black Leather Gloves
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.365, 0.58, 0);
  const lSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.42, 0.18), coatMat);
  lSleeve.position.y = -0.21;
  const lFist = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.17, 0.16), bootMat);
  lFist.position.y = -0.51;
  leftArm.add(lSleeve, lFist);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.365, 0.58, 0);
  const rSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.42, 0.18), coatMat);
  rSleeve.position.y = -0.21;
  const rFist = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.17, 0.16), bootMat);
  rFist.position.y = -0.51;
  rightArm.add(rSleeve, rFist);

  torso.add(leftArm, rightArm);
  bodyPivot.add(torso);

  return {
    group,
    bodyPivot,
    torso,
    headGroup,
    hatGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
  };
}

/**
 * Builds a stylized 1998 PS1 Ada Wong-inspired Lead Clinical Biostatistician ("Wada Ong") rig.
 * Strictly non-overlapping BoxGeometry segments (>= 12mm clearances -> 0 Z-fight pairs) with
 * swappable right-hand prop tranquilizer pistol vs. warm coffee mug for the Episode 07 Act II reveal.
 */
export function buildWadaOngRig(makeMat, makeBasicMat, makeStdMat) {
  const group = new THREE.Group();
  const bodyPivot = new THREE.Group();
  group.add(bodyPivot);

  const dressMat = makeMat({ color: 0x991b24 });
  const dressDarkMat = makeMat({ color: 0x6f1119 });
  const harnessMat = makeStdMat({ color: 0x15181e, roughness: 0.44, metalness: 0.42 });
  const bootMat = makeStdMat({ color: 0x111419, roughness: 0.36, metalness: 0.48 });
  const skinMat = makeMat({ color: 0xe6c3a8 });
  const hairMat = makeMat({ color: 0x14161c });
  const eyeMat = makeBasicMat({ color: 0x1e293b });
  const lipMat = makeBasicMat({ color: 0xb91c1c });
  const silverMat = makeStdMat({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.82 });
  const mugMat = makeMat({ color: 0xf4f3ef });
  const coffeeMat = makeBasicMat({ color: 0x451a03 });
  const paperMat = makeMat({ color: 0xf5f0e1 });

  // Legs & high-heeled tactical boots (pivoted at hips y = 0.86)
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.115, 0.86, 0);
  const lThigh = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.36, 0.145), skinMat);
  lThigh.position.y = -0.18;
  const lBoot = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.46, 0.185), bootMat);
  lBoot.position.set(0, -0.62, 0.015);
  leftLeg.add(lThigh, lBoot);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.115, 0.86, 0);
  const rThigh = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.36, 0.145), skinMat);
  rThigh.position.y = -0.18;
  // Side thigh holster strictly proud outside right thigh (x: +0.08..+0.13 vs thigh -0.068..+0.068)
  const rHolster = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.16, 0.1), harnessMat);
  rHolster.position.set(0.102, -0.16, 0);
  const rBoot = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.46, 0.185), bootMat);
  rBoot.position.set(0, -0.62, 0.015);
  rightLeg.add(rThigh, rHolster, rBoot);

  bodyPivot.add(leftLeg, rightLeg);

  // Fitted crimson dress torso & non-overlapping waist belt / harness (pivoted at y = 0.86)
  const torso = new THREE.Group();
  torso.position.set(0, 0.86, 0);

  const skirtPanel = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.24, 0.22), dressDarkMat);
  skirtPanel.position.y = -0.14;

  const waistBelt = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.075, 0.225), harnessMat);
  waistBelt.position.y = 0.038;

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.056, 0.022), silverMat);
  buckle.position.set(0, 0.038, 0.128);

  const bodice = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.44, 0.22), dressMat);
  bodice.position.y = 0.312;

  const collarBand = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.052, 0.16), dressDarkMat);
  collarBand.position.y = 0.574;

  // Tactical harness straps strictly proud of bodice front (z = +0.126 vs bodice maxZ = +0.110)
  const strapL = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.38, 0.018), harnessMat);
  strapL.position.set(-0.11, 0.31, 0.126);
  const strapR = strapL.clone();
  strapR.position.x = 0.11;

  torso.add(skirtPanel, waistBelt, buckle, bodice, collarBand, strapL, strapR);

  // Articulated Head & sculpted jet-black chin-length bob haircut (y = 0.61 on torso)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.61, 0.01);

  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.055, 0.1), skinMat);
  neck.position.y = 0.028;

  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.22, 0.21), skinMat);
  skull.position.y = 0.175;

  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.024, 0.016), eyeMat);
  eyeL.position.set(-0.048, 0.192, 0.118);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.048;

  const lips = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.018, 0.016), lipMat);
  lips.position.set(0, 0.118, 0.118);

  // Non-overlapping sculpted dark bob hair segments (>= 14mm clear of skull faces)
  const hairCrown = new THREE.Mesh(new THREE.BoxGeometry(0.236, 0.058, 0.242), hairMat);
  hairCrown.position.set(0, 0.326, -0.004);

  const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.236, 0.215, 0.052), hairMat);
  hairBack.position.set(0, 0.172, -0.146);

  const hairSideL = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.21, 0.185), hairMat);
  hairSideL.position.set(-0.14, 0.175, -0.005);

  const hairSideR = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.21, 0.185), hairMat);
  hairSideR.position.set(0.14, 0.175, -0.005);

  const hairBang = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.052, 0.032), hairMat);
  hairBang.position.set(-0.02, 0.274, 0.128);

  headGroup.add(neck, skull, eyeL, eyeR, lips, hairCrown, hairBack, hairSideL, hairSideR, hairBang);
  torso.add(headGroup);

  // Articulated Arms (clear of bodice x = +-0.19)
  const leftArm = new THREE.Group();
  leftArm.rotation.order = "YXZ";
  leftArm.position.set(-0.268, 0.49, 0);
  const lUpper = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.23, 0.11), dressMat);
  lUpper.position.y = -0.115;
  const lFore = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.2, 0.096), skinMat);
  lFore.position.y = -0.345;
  const lGlove = new THREE.Mesh(new THREE.BoxGeometry(0.098, 0.1, 0.105), harnessMat);
  lGlove.position.y = -0.51;

  // Clinical audit clipboard in left hand
  const clipboard = new THREE.Group();
  clipboard.position.set(0, -0.52, 0.14);
  clipboard.rotation.x = -0.35;
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.018), harnessMat);
  const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.23, 0.014), paperMat);
  sheet.position.z = 0.02;
  clipboard.add(board, sheet);
  leftArm.add(lUpper, lFore, lGlove, clipboard);

  const rightArm = new THREE.Group();
  rightArm.rotation.order = "YXZ";
  rightArm.position.set(0.268, 0.49, 0);
  const rUpper = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.23, 0.11), dressMat);
  rUpper.position.y = -0.115;
  const rFore = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.2, 0.096), skinMat);
  rFore.position.y = -0.345;
  const rGlove = new THREE.Mesh(new THREE.BoxGeometry(0.098, 0.1, 0.105), harnessMat);
  rGlove.position.y = -0.51;

  // Prop tranquilizer pistol (visible in Ep06 ambush & Ep07 Act I)
  const propPistol = new THREE.Group();
  propPistol.position.set(0, -0.53, 0.12);
  const pBody = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.058, 0.22), silverMat);
  pBody.position.set(0, 0.02, 0.06);
  const pGrip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.1, 0.056), harnessMat);
  pGrip.position.set(0, -0.062, -0.015);
  propPistol.add(pBody, pGrip);

  // Warm coffee mug (swapped in during Ep07 Act II onboarding reveal!)
  const coffeeMug = new THREE.Group();
  coffeeMug.position.set(0, -0.52, 0.11);
  coffeeMug.visible = false;
  const mugBody = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.115, 0.095), mugMat);
  const mugTop = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.014, 0.075), coffeeMat);
  mugTop.position.y = 0.068;
  coffeeMug.add(mugBody, mugTop);

  rightArm.add(rUpper, rFore, rGlove, propPistol, coffeeMug);

  torso.add(leftArm, rightArm);
  bodyPivot.add(torso);

  return {
    group,
    bodyPivot,
    torso,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    propPistol,
    coffeeMug,
    clipboard,
  };
}

export const buildVadaAngRig = buildWadaOngRig;

/**
 * Builds a clean, non-overlapping 3D Mechanical Gear / Cog Wheel mesh group (8 teeth + rim + hub).
 */
export function build3DGearProp(makeStdMat, opts = {}) {
  const radius = opts.radius || 0.36;
  const thickness = opts.thickness || 0.11;
  const color = opts.color ?? 0xfbbf24;
  const hubColor = opts.hubColor ?? 0xfef08a;

  const gearGroup = new THREE.Group();
  const bodyMat = makeStdMat({
    color,
    emissive: opts.emissive ?? color,
    emissiveIntensity: opts.emissiveIntensity ?? 0.24,
    roughness: opts.roughness ?? 0.28,
    metalness: opts.metalness ?? 0.72,
  });
  const hubMat = makeStdMat({
    color: hubColor,
    emissive: hubColor,
    emissiveIntensity: 0.32,
    roughness: 0.24,
    metalness: 0.78,
  });

  // Central disc (z: -thickness/2 .. +thickness/2)
  const disc = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, thickness, 16),
    bodyMat
  );
  disc.rotation.x = Math.PI * 0.5;
  gearGroup.add(disc);

  // Raised outer bevel rim ring on front & back so silhouette pops from across the room!
  const rimF = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 0.78, thickness * 0.18, 6, 16),
    hubMat
  );
  rimF.position.z = thickness * 0.5 + 0.012;
  const rimB = rimF.clone();
  rimB.position.z = -(thickness * 0.5 + 0.012);
  gearGroup.add(rimF, rimB);

  // 8 chunky radial teeth placed strictly OUTSIDE `radius` so tooth boxes never overlap disc cap!
  const toothH = radius * 0.42;
  const toothW = radius * 0.36;
  const toothGeo = new THREE.BoxGeometry(toothW, toothH, thickness * 0.92);
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const tm = new THREE.Mesh(toothGeo, bodyMat);
    const rPos = radius + toothH * 0.46;
    tm.position.set(Math.cos(ang) * rPos, Math.sin(ang) * rPos, 0);
    tm.rotation.z = ang - Math.PI * 0.5;
    gearGroup.add(tm);
  }

  // Front & back glowing axle boss caps proud of +-thickness/2
  const bossF = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.34, radius * 0.34, 0.034, 12),
    hubMat
  );
  bossF.rotation.x = Math.PI * 0.5;
  bossF.position.z = thickness * 0.5 + 0.02;
  const bossB = bossF.clone();
  bossB.position.z = -(thickness * 0.5 + 0.02);
  gearGroup.add(bossF, bossB);

  return gearGroup;
}

/**
 * Builds a Naughty Dog / Tomb Raider Spoked Brass Capstan Hand-Wheel (rotatable around Z or Y).
 */
export function buildSpokedWheelProp(makeStdMat, opts = {}) {
  const radius = opts.radius || 0.38;
  const color = opts.color ?? 0xd97706;
  const rimMat = makeStdMat({ color, roughness: 0.32, metalness: 0.8 });
  const handleMat = makeStdMat({ color: 0x7c2d12, roughness: 0.6, metalness: 0.2 });

  const wheel = new THREE.Group();
  const torus = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.042, 8, 18), rimMat);
  wheel.add(torus);

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.09, 10), rimMat);
  hub.rotation.x = Math.PI * 0.5;
  wheel.add(hub);

  // 4 radial spokes strictly between hub (0.09) and inner torus (radius - 0.045)
  const spokeLen = Math.max(0.08, radius - 0.14);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.036, spokeLen, 0.036), rimMat);
    const mid = 0.09 + spokeLen * 0.5;
    spoke.position.set(Math.cos(a) * mid, Math.sin(a) * mid, 0);
    spoke.rotation.z = a - Math.PI * 0.5;
    wheel.add(spoke);

    // Outer wooden grip peg proud outside torus (radius + 0.045 .. radius + 0.155)
    const peg = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.11, 0.042), handleMat);
    const pegR = radius + 0.102;
    peg.position.set(Math.cos(a) * pegR, Math.sin(a) * pegR, 0);
    peg.rotation.z = a - Math.PI * 0.5;
    wheel.add(peg);
  }
  return wheel;
}

export function facingToRotYAndNormal(facing = "+z") {
  const f = String(facing || "+z").toLowerCase();
  if (f === "-z") return { rotY: Math.PI, nx: 0, nz: -1 };
  if (f === "+x") return { rotY: Math.PI * 0.5, nx: 1, nz: 0 };
  if (f === "-x") return { rotY: -Math.PI * 0.5, nx: -1, nz: 0 };
  return { rotY: 0, nx: 0, nz: 1 };
}

/**
 * Builds the Unified DEAD LIVES Secret Breach Door across all Episodes 1–9:
 *   - Dark riveted iron perimeter doorframe + "SECRET ARCHIVE // [F] KICK" header stencil
 *   - Recessed dark backing slab with 3 blazing warm-gold (#fbbf24) crack slits + bottom threshold glow
 *   - Two strictly disjoint X-braced diagonal barricade planks + center "HIDDEN STASH" seal
 *   - Optional rear alcove cabinet + interior relic plinth (`kind === "alcove"`)
 *   - Strictly disjoint BoxGeometry coordinates (>= 12mm separation on all faces -> 0 Z-fighting)
 */
export function buildUnifiedSecretDoor(ctx, opts = {}) {
  const { addBox, addSign, makeMat, makeBasicMat, resolveTex } = ctx;
  const {
    parentGroup,
    kind = "wall", // "wall" | "alcove"
    span = 2.0,
    h = 2.6,
    headerTitle = "SECRET ARCHIVE // SEALED",
    headerSub = "[F] KICK BARRICADE TO BREACH",
    sealTitle = "HIDDEN STASH",
    sealSub = "PRESS [F] KICK",
  } = opts;

  const ironFrameMat = makeMat({ color: 0x23272f });
  const alcoveBackMat = makeMat({
    map: resolveTex(["brickWall", "cinderblock"], 2, 2, "#322620", "#1f1713"),
    color: 0x72594b,
  });
  const doorSlabMat = makeMat({
    map: resolveTex(["brickWall", "cinderblock"], 2, 2, "#3f2d23", "#241913"),
    color: 0x7e6150,
  });
  const plankWoodMat = makeMat({ color: 0x9b6b37 });
  const hazardPlankMat = makeMat({ color: 0xc58b2b });
  const goldGlowMat = makeBasicMat({ color: 0xfbbf24 });

  const postW = 0.14;
  const frameD = 0.30; // localZ: [-0.150, +0.150]
  const minY = 0.020;
  const postH = Math.max(1.2, h - 0.040);
  const innerSpan = Math.max(0.84, span - postW * 2);

  // 1. Permanent Doorframe (+ Alcove Cabinet if kind === "alcove")
  const frameGroup = new THREE.Group();
  parentGroup.add(frameGroup);

  addBox(postW, postH, frameD, -span * 0.5 + postW * 0.5, minY + postH * 0.5, 0, ironFrameMat, {
    parent: frameGroup,
  });
  addBox(postW, postH, frameD, span * 0.5 - postW * 0.5, minY + postH * 0.5, 0, ironFrameMat, {
    parent: frameGroup,
  });

  const lintelW = innerSpan - 0.016;
  const lintelH = 0.28;
  addBox(lintelW, lintelH, frameD, 0, h - 0.020 - lintelH * 0.5, 0, ironFrameMat, {
    parent: frameGroup,
  });

  // 4 warm-gold beacon studs on the outer jamb posts (proud at localZ = +0.168)
  for (const sx of [-span * 0.5 + postW * 0.5, span * 0.5 - postW * 0.5]) {
    for (const sy of [Math.min(0.56, h * 0.28), Math.max(0.95, h - 0.46)]) {
      addBox(0.056, 0.056, 0.022, sx, sy, 0.168, goldGlowMat, { parent: frameGroup });
    }
  }

  addSign(
    Math.min(1.66, lintelW - 0.06),
    0.22,
    0,
    h - 0.16,
    0.176,
    0,
    headerTitle,
    headerSub,
    { style: "hazard_stencil", thin: true, frameless: true },
    frameGroup
  );

  if (kind === "alcove") {
    // Disjoint rear secret cabinet behind localZ = -0.162 (12mm behind -0.150 frame back)
    addBox(0.08, postH, 0.26, -span * 0.5 + 0.04, minY + postH * 0.5, -0.292, ironFrameMat, {
      parent: frameGroup,
    });
    addBox(0.08, postH, 0.26, span * 0.5 - 0.04, minY + postH * 0.5, -0.292, ironFrameMat, {
      parent: frameGroup,
    });
    addBox(span - 0.18, 0.08, 0.26, 0, h - 0.060, -0.292, ironFrameMat, {
      parent: frameGroup,
    });
    addBox(span, postH, 0.07, 0, minY + postH * 0.5, -0.469, alcoveBackMat, {
      parent: frameGroup,
    });
    // Interior relic display plinth (top surface at localY = 0.440) + overhead golden vault bar
    addBox(Math.max(0.64, innerSpan - 0.36), 0.42, 0.24, 0, 0.230, -0.292, ironFrameMat, {
      parent: frameGroup,
    });
    addBox(Math.max(0.56, innerSpan - 0.42), 0.042, 0.042, 0, h - 0.145, -0.292, goldGlowMat, {
      parent: frameGroup,
    });
  }

  // 2. Breakable Barricade Assembly (vanishes cleanly on [F] Kick / [E] Breach)
  const intactVisual = new THREE.Group();
  parentGroup.add(intactVisual);

  const cavityW = innerSpan - 0.024;
  const cavityTopY = h - 0.316;
  const panelBottomY = 0.088;
  const panelH = Math.max(0.95, cavityTopY - panelBottomY);
  const panelMidY = panelBottomY + panelH * 0.5;

  // Layer 1 (localZ: [-0.070, +0.070]): Recessed dark door / masonry panel
  addBox(cavityW, panelH, 0.14, 0, panelMidY, 0, doorSlabMat, { parent: intactVisual });

  // Layer 2 (localZ: [+0.084, +0.106]): Blazing warm-gold threshold leak + 3 vertical crack slits
  addBox(cavityW - 0.06, 0.044, 0.022, 0, 0.048, 0.095, goldGlowMat, { parent: intactVisual });
  addBox(0.056, panelH * 0.72, 0.022, -cavityW * 0.27, panelMidY, 0.095, goldGlowMat, {
    rotZ: 0.07,
    parent: intactVisual,
  });
  addBox(0.074, panelH * 0.82, 0.022, 0.01, panelMidY, 0.095, goldGlowMat, {
    rotZ: -0.04,
    parent: intactVisual,
  });
  addBox(0.056, panelH * 0.68, 0.022, cavityW * 0.27, panelMidY, 0.095, goldGlowMat, {
    rotZ: -0.08,
    parent: intactVisual,
  });
  if (kind === "wall") {
    addBox(0.064, panelH * 0.74, 0.022, 0.0, panelMidY, -0.095, goldGlowMat, {
      rotZ: 0.05,
      parent: intactVisual,
    });
  }

  // Layer 3 (localZ: [+0.122, +0.152]) & Layer 4 (localZ: [+0.166, +0.196]): Disjoint X-Braced Planks!
  const plankLen = cavityW * 0.91;
  addBox(plankLen, 0.19, 0.030, 0, panelMidY + 0.12, 0.137, plankWoodMat, {
    rotZ: 0.20,
    parent: intactVisual,
  });
  addBox(plankLen, 0.19, 0.030, 0, panelMidY - 0.10, 0.181, hazardPlankMat, {
    rotZ: -0.20,
    parent: intactVisual,
  });

  // Layer 5 (localZ: [+0.210, +0.236]): Center quarantine stash stencil
  addSign(
    Math.min(0.74, cavityW * 0.56),
    0.24,
    0,
    panelMidY + 0.01,
    0.223,
    0,
    sealTitle,
    sealSub,
    { style: "stencil_cardboard", thin: true, frameless: true },
    intactVisual
  );

  // 3. Shattered Plank Debris (disjoint on left & right of threshold so center path is clear!)
  const rubbleGroup = new THREE.Group();
  rubbleGroup.visible = false;
  parentGroup.add(rubbleGroup);

  addBox(0.46, 0.044, 0.15, -cavityW * 0.30, 0.046, 0.27, plankWoodMat, {
    rotY: 0.28,
    parent: rubbleGroup,
  });
  addBox(0.46, 0.044, 0.15, cavityW * 0.30, 0.046, 0.28, hazardPlankMat, {
    rotY: -0.32,
    parent: rubbleGroup,
  });

  return { frameGroup, intactVisual, rubbleGroup };
}

export function createWorldKit(scene, textures = {}, makeSignTexture = null, worldName = "EpisodeWorld") {
  const signBuilder = typeof makeSignTexture === "function" ? makeSignTexture : defaultMakeSignTexture;

  const worldGroup = new THREE.Group();
  worldGroup.name = worldName;
  scene.add(worldGroup);

  const colliders = [];
  const interactables = [];
  const cryoBarrels = [];
  const shootTargets = [];
  const kickTargets = [];
  const floatingCallouts = [];
  const worldSigns = [];
  const preloadTextures = [];
  const prewarmObjects = [];

  function stylePS1(mat, noVertexSnap = false) {
    if (Array.isArray(mat)) {
      for (let i = 0; i < mat.length; i++) stylePS1(mat[i], noVertexSnap);
      return mat;
    }
    try {
      if (typeof applyPS1Material === "function") {
        const out = applyPS1Material(mat, noVertexSnap ? () => 0 : null);
        if (out && out.isMaterial) return out;
      }
    } catch (_) {}
    return mat;
  }

  function makeMat(opts = {}) {
    return stylePS1(new THREE.MeshLambertMaterial(opts));
  }

  function makeBasicMat(opts = {}) {
    return stylePS1(new THREE.MeshBasicMaterial(opts));
  }

  function makeSignMat(opts = {}, powered = false) {
    const tex = opts.map || null;
    return stylePS1(
      new THREE.MeshLambertMaterial({
        color: 0xffffff,
        emissive: new THREE.Color(0xffffff),
        emissiveMap: tex,
        emissiveIntensity: powered ? 0.78 : 0.14,
        ...opts,
      })
    );
  }

  function makeStdMat(opts = {}) {
    return stylePS1(
      new THREE.MeshStandardMaterial({
        roughness: 0.72,
        metalness: 0.18,
        ...opts,
      })
    );
  }

  function resolveTex(candidateKeys, rx = 1, ry = 1, fallbackBg = "#3a414a", fallbackAccent = "#232830") {
    let base = null;
    if (textures && typeof textures === "object") {
      for (const k of candidateKeys) {
        if (textures[k]) {
          base = textures[k];
          break;
        }
      }
    }
    if (!base) base = createFallbackGridTexture(fallbackBg, fallbackAccent);
    try {
      if (typeof repeatTex === "function") {
        const out = repeatTex(base, rx, ry);
        if (out && out.isTexture) return out;
      }
    } catch (_) {}
    const cloned = base.clone();
    cloned.wrapS = THREE.RepeatWrapping;
    cloned.wrapT = THREE.RepeatWrapping;
    cloned.magFilter = THREE.NearestFilter;
    cloned.minFilter = THREE.NearestMipmapLinearFilter;
    cloned.generateMipmaps = true;
    cloned.repeat.set(rx, ry);
    cloned.needsUpdate = true;
    return cloned;
  }

  function addCollider(minX, maxX, minY, maxY, minZ, maxZ, id = "", enabled = true) {
    const box = {
      id: id || `col_${colliders.length}`,
      minX: Math.min(minX, maxX),
      maxX: Math.max(minX, maxX),
      minY: Math.min(minY, maxY),
      maxY: Math.max(minY, maxY),
      minZ: Math.min(minZ, maxZ),
      maxZ: Math.max(minZ, maxZ),
      enabled,
    };
    colliders.push(box);
    return box;
  }

  function addBox(w, h, d, x, y, z, material, opts = {}) {
    const segX = opts.segX || (w > 2.2 ? Math.min(14, Math.ceil(w / 1.9)) : 1);
    const segY = opts.segY || (h > 2.2 ? Math.min(8, Math.ceil(h / 1.9)) : 1);
    const segZ = opts.segZ || (d > 2.2 ? Math.min(14, Math.ceil(d / 1.9)) : 1);
    const geo = new THREE.BoxGeometry(w, h, d, segX, segY, segZ);
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(x, y, z);
    if (opts.rotY) mesh.rotation.y = opts.rotY;
    if (opts.rotX) mesh.rotation.x = opts.rotX;
    if (opts.rotZ) mesh.rotation.z = opts.rotZ;
    if (opts.name) mesh.name = opts.name;
    const parent = opts.parent || worldGroup;
    parent.add(mesh);

    if (opts.collide) {
      let wx = x;
      let wy = y;
      let wz = z;
      if (parent !== worldGroup) {
        parent.updateWorldMatrix(true, false);
        const wp = new THREE.Vector3(x, y, z).applyMatrix4(parent.matrixWorld);
        wx = wp.x;
        wy = wp.y;
        wz = wp.z;
      }
      if (!opts.rotY && !opts.rotX && !opts.rotZ) {
        const pad = opts.pad || 0;
        const col = addCollider(
          wx - w * 0.5 - pad,
          wx + w * 0.5 + pad,
          wy - h * 0.5,
          wy + h * 0.5,
          wz - d * 0.5 - pad,
          wz + d * 0.5 + pad,
          opts.colliderId || opts.name || "",
          opts.enabled !== false
        );
        mesh.userData.collider = col;
      } else {
        const cos = Math.abs(Math.cos(opts.rotY || 0));
        const sin = Math.abs(Math.sin(opts.rotY || 0));
        const hw = (w * cos + d * sin) * 0.5;
        const hd = (w * sin + d * cos) * 0.5;
        const col = addCollider(
          wx - hw,
          wx + hw,
          wy - h * 0.5,
          wy + h * 0.5,
          wz - hd,
          wz + hd,
          opts.colliderId || opts.name || "",
          opts.enabled !== false
        );
        mesh.userData.collider = col;
      }
    }
    return mesh;
  }

  const signFrameMats = {
    iron: makeMat({ color: 0x1c2128 }),
    walnut: makeMat({ color: 0x301e13 }),
    brass: makeStdMat({ color: 0x7c5e2b, roughness: 0.38, metalness: 0.72 }),
    stone: makeMat({ color: 0x45423c }),
    aluminum: makeStdMat({ color: 0x2c333c, roughness: 0.4, metalness: 0.62 }),
  };

  function getSignFrameMaterial(style) {
    if (style === "wood_header") return signFrameMats.walnut;
    if (style === "brass_plate" || style === "brass_engraved") return signFrameMats.brass;
    if (style === "stone_fascia") return signFrameMats.stone;
    if (style === "nest_acrylic" || style === "exit_lightbox" || style === "clinical_chart") {
      return signFrameMats.aluminum;
    }
    return signFrameMats.iron;
  }

  const clueLoggedTex = createIconCalloutTexture({
    icon: "checked",
    title: "CLUE LOGGED",
    subtitle: "[C] FIELD NOTES",
    bg: "rgba(7, 26, 20, 0.88)",
    accent: "#34d399",
    fg: "#d1fae5",
  });
  preloadTextures.push(clueLoggedTex);

  const cryoHazardSpriteTex = createBannerSpriteTexture(
    "[!] SHOOT CRYO TANK",
    "FREEZES NEARBY HOSTILES",
    "#67e8f9",
    "#fef08a"
  );
  preloadTextures.push(cryoHazardSpriteTex);

  function addSign(w, h, x, y, z, rotY, title, subtitle, palette = {}, parent = worldGroup) {
    const resolvedStyle = resolveSignStyle(title, subtitle, palette);
    const powered = isPoweredSignStyle(resolvedStyle);
    const aspect = Math.max(1.2, Math.min(5.0, w / Math.max(0.25, h)));
    const signOpts = {
      width: Math.round(360 * aspect),
      height: 360,
      ...palette,
      style: resolvedStyle,
    };
    const tex = signBuilder(title, subtitle, signOpts);
    preloadTextures.push(tex);
    const faceMat = makeSignMat({ map: tex }, powered);
    const frameMat = getSignFrameMaterial(resolvedStyle);
    const mats = [
      frameMat,
      frameMat,
      frameMat,
      frameMat,
      faceMat,
      palette.singleSided ? frameMat : faceMat,
    ];

    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.rotation.y = rotY;

    const depth = palette.thin ? 0.036 : 0.04;
    const segW = w > 2.5 ? Math.min(6, Math.ceil(w / 2.0)) : 1;
    const boxMesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, depth, segW, 1, 1), mats);
    group.add(boxMesh);

    if (!palette.frameless && !palette.thin && resolvedStyle !== "stencil_cardboard") {
      const ft = 0.032;
      const fd = 0.046;
      const gap = 0.004;
      const horizW = w + 2 * (gap + ft);
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(horizW, ft, fd, segW, 1, 1), frameMat);
      topBar.position.set(0, +(h * 0.5 + gap + ft * 0.5), 0);
      const botBar = new THREE.Mesh(new THREE.BoxGeometry(horizW, ft, fd, segW, 1, 1), frameMat);
      botBar.position.set(0, -(h * 0.5 + gap + ft * 0.5), 0);
      const leftBar = new THREE.Mesh(new THREE.BoxGeometry(ft, h, fd), frameMat);
      leftBar.position.set(-(w * 0.5 + gap + ft * 0.5), 0, 0);
      const rightBar = new THREE.Mesh(new THREE.BoxGeometry(ft, h, fd), frameMat);
      rightBar.position.set(+(w * 0.5 + gap + ft * 0.5), 0, 0);
      group.add(topBar, botBar, leftBar, rightBar);

      if (
        (resolvedStyle === "led_matrix" || resolvedStyle === "exit_lightbox") &&
        w >= 2.0 &&
        !palette.noHood
      ) {
        const cowl = new THREE.Mesh(
          new THREE.BoxGeometry(horizW + 0.02, 0.022, 0.082, segW, 1, 1),
          signFrameMats.iron
        );
        cowl.position.set(0, +(h * 0.5 + ft + 0.032), 0.018);
        group.add(cowl);
      }
    }

    parent.add(group);

    const signRecord = {
      group,
      face: boxMesh,
      mat: faceMat,
      tex,
      w,
      h,
      style: resolvedStyle,
      title: String(title || ""),
      subtitle: String(subtitle || ""),
      sub2: String(palette.sub2 || ""),
      accent: palette.accent || "#9ca3af",
      setTexture(nextTex) {
        if (!nextTex) return;
        this.tex = nextTex;
        this.mat.map = nextTex;
        this.mat.emissiveMap = nextTex;
        this.mat.needsUpdate = true;
      },
      setMeta(nextTitle, nextSub = "", nextSub2 = "", nextAccent = null) {
        this.title = String(nextTitle || "");
        this.subtitle = String(nextSub || "");
        this.sub2 = String(nextSub2 || "");
        if (nextAccent) this.accent = nextAccent;
      },
    };
    worldSigns.push(signRecord);
    return signRecord;
  }

  function addFloorDecal(w, d, x, y, z, rotY, mat) {
    const geo = new THREE.PlaneGeometry(w, d);
    geo.rotateX(-Math.PI * 0.5);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    if (rotY) mesh.rotation.y = rotY;
    mesh.renderOrder = 1;
    worldGroup.add(mesh);
    return mesh;
  }

  function attachDiegeticCallout(parentGroup, opts = {}) {
    const tex = createIconCalloutTexture(opts);
    preloadTextures.push(tex);
    const mat = new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      opacity: 0.0,
      depthTest: true,
    });
    const sprite = new THREE.Sprite(mat);
    const scaleW = opts.scaleW || 1.08;
    const scaleH = opts.scaleH || 0.31;
    const baseY = typeof opts.y === "number" ? opts.y : 0.56;
    sprite.scale.set(scaleW, scaleH, 1);
    sprite.position.set(opts.x || 0, baseY, opts.z || 0);
    // Hidden in 3D framebuffer because #ar-callout-layer renders razor-sharp Retina HTML badges above CRT!
    sprite.visible = false;
    parentGroup.add(sprite);

    // Eliminate neon floor RingGeometry circles under ammo/meds/gears (diegetic RE2R presentation)
    const ringMesh = null;
    const ringMat = null;

    const handle = {
      parentGroup,
      sprite,
      mat,
      baseY,
      offsetX: opts.x || 0,
      offsetZ: opts.z || 0,
      ringMesh,
      ringMat,
      isClue: Boolean(opts.isClue),
      inspected: false,
      arHidden: false,
      arMeta: {
        icon: opts.icon || "clue",
        title: String(opts.title || ""),
        subtitle: String(opts.subtitle || ""),
        accent: opts.accent || "#22d3ee",
        fg: opts.fg || "#f8fafc",
        bg: opts.bg || "rgba(6, 18, 25, 0.92)",
      },
      updateLabel(nextOpts = {}) {
        this.arMeta = {
          ...this.arMeta,
          ...nextOpts,
          title: String(nextOpts.title ?? this.arMeta.title),
          subtitle: String(nextOpts.subtitle ?? this.arMeta.subtitle),
        };
      },
    };
    floatingCallouts.push(handle);
    return handle;
  }

  function registerInteractable(spec) {
    const meshes = [];
    if (spec.mesh) {
      spec.mesh.traverse((child) => {
        if (child.isMesh) meshes.push(child);
      });
    }
    let _enabled = spec.enabled !== false;
    const item = {
      id: spec.id,
      type: spec.type,
      terminalId: spec.terminalId || (spec.type === "terminal" ? spec.id : null),
      terminalType: spec.terminalType || null,
      title: spec.title,
      label: spec.title,
      subtitle: spec.subtitle || "",
      prompt: spec.prompt,
      position: spec.position.clone(),
      mesh: spec.mesh || null,
      meshes,
      pickupVisual: spec.pickupVisual || null,
      callout: spec.callout || null,
      radius: spec.radius || 2.35,
      get enabled() {
        return _enabled;
      },
      set enabled(v) {
        _enabled = Boolean(v);
      },
      get active() {
        return _enabled;
      },
      set active(v) {
        _enabled = Boolean(v);
      },
      collected: false,
      inspected: false,
      amount: spec.amount || 0,
      pointsBonus: spec.pointsBonus || 0,
      gearKind: spec.gearKind || null,
      stampId: spec.stampId || null,
      stampSlot: spec.stampSlot || null,
      summary: spec.summary || "",
      lines: spec.lines || [],
      visorReadout: spec.visorReadout || {
        title: spec.title,
        badge: String(spec.type || "OBJECT").replace(/_/g, " ").toUpperCase(),
        status: "VERIFIED FORENSIC OBJECT",
        lines: spec.lines || [spec.summary || spec.prompt],
        hint: spec.prompt,
      },
      facingNormal: spec.facingNormal
        ? { x: Number(spec.facingNormal.x) || 0, z: Number(spec.facingNormal.z) || 0 }
        : null,
      strictScreenView: Boolean(spec.strictScreenView),
      alwaysVisibleBeforeCollect: Boolean(spec.alwaysVisibleBeforeCollect),
      arSubtitle: spec.arSubtitle || "",
      isControl: Boolean(spec.isControl),
      hiddenUntilScanned: Boolean(spec.hiddenUntilScanned),
      scanned: false,
      onScanned: spec.onScanned || null,
      consume() {
        this.collected = true;
        this.enabled = false;
        this.active = false;
        if (this.pickupVisual) this.pickupVisual.visible = false;
        if (this.callout) {
          this.callout.arHidden = true;
          if (this.callout.sprite) this.callout.sprite.visible = false;
          if (this.callout.ringMesh) this.callout.ringMesh.visible = false;
        }
      },
      restore() {
        this.collected = false;
        this.enabled = true;
        this.active = true;
        if (this.pickupVisual) this.pickupVisual.visible = true;
        if (this.callout) {
          this.callout.arHidden = false;
          if (this.callout.ringMesh) this.callout.ringMesh.visible = true;
        }
      },
      markInspected() {
        this.inspected = true;
        if (this.callout) {
          this.callout.inspected = true;
          this.callout.updateLabel({
            icon: "checked",
            title: "NOTE SAVED",
            subtitle: "[C] FIELD NOTES",
            accent: "#34d399",
            fg: "#d1fae5",
          });
        }
      },
      onInteract: spec.onInteract || null,
    };
    if (spec.mesh) {
      spec.mesh.userData.interactable = item;
      for (const m of meshes) m.userData.interactable = item;
    }
    interactables.push(item);
    return item;
  }

  const darkSteelMat = makeStdMat({ color: 0x334155, roughness: 0.44, metalness: 0.65 });
  function makeSectionDoorMat(repeatX = 2, repeatY = 2) {
    return makeStdMat({
      map: resolveTex(["metalDoor", "morgueSteel"], repeatX, repeatY, "#2b323b", "#1c2127"),
      color: 0x949fad,
      roughness: 0.42,
      metalness: 0.62,
    });
  }
  const sectionDoorMat = makeSectionDoorMat(2, 2);
  const hazardMat = makeMat({
    map: resolveTex(["hazardStripe", "hazard"], 2, 1, "#ca8a04", "#18181b"),
    color: 0xfacc15,
  });
  const cyanGlowMat = makeBasicMat({ color: 0x22d3ee });
  const whiteMedMat = makeMat({ color: 0xf1f5f9 });
  const redCrossMat = makeBasicMat({ color: 0xef4444 });
  const goldRelicMat = makeStdMat({ color: 0xfacc15, roughness: 0.2, metalness: 0.88 });

  function addCryoBarrel(id, x, floorY, z) {
    const group = new THREE.Group();
    group.position.set(x, floorY + 0.55, z);
    worldGroup.add(group);

    const lowerBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.34, 0.42, 12),
      makeStdMat({ color: 0x0e7490, roughness: 0.3, metalness: 0.62 })
    );
    lowerBody.position.y = -0.34;
    const frostRing = new THREE.Mesh(new THREE.CylinderGeometry(0.352, 0.352, 0.14, 12), cyanGlowMat);
    frostRing.position.y = -0.055;
    const midBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.23, 12),
      makeStdMat({ color: 0x0891b2, roughness: 0.3, metalness: 0.62 })
    );
    midBody.position.y = 0.135;
    const hazardBand = new THREE.Mesh(new THREE.CylinderGeometry(0.345, 0.345, 0.14, 12), hazardMat);
    hazardBand.position.y = 0.325;
    const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.15, 12), darkSteelMat);
    topCap.position.y = 0.475;

    const valveBeaconMat = makeBasicMat({ color: 0xff2e38 });
    const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.16, 10), valveBeaconMat);
    valve.position.y = 0.635;

    const badgeMat = new THREE.SpriteMaterial({
      map: cryoHazardSpriteTex,
      transparent: true,
      opacity: 0.94,
      depthTest: true,
    });
    const badgeSprite = new THREE.Sprite(badgeMat);
    badgeSprite.scale.set(1.25, 0.35, 1);
    badgeSprite.position.set(0, 1.18, 0);
    // Hidden in 3D framebuffer because #ar-callout-layer renders razor-sharp Retina cryo badges!
    badgeSprite.visible = false;

    const hitMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.56, 0.56, 1.48, 10),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitMesh.position.y = 0.08;
    group.add(lowerBody, frostRing, midBody, hazardBand, topCap, valve, badgeSprite, hitMesh);

    const rupturedGroup = new THREE.Group();
    rupturedGroup.visible = false;
    const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.37, 0.34, 10), darkSteelMat);
    stump.position.y = -0.38;
    rupturedGroup.add(stump);
    group.add(rupturedGroup);
    prewarmObjects.push(rupturedGroup);

    const col = addCollider(x - 0.38, x + 0.38, floorY, floorY + 1.25, z - 0.38, z + 0.38, id, true);
    const record = {
      id,
      group,
      mesh: hitMesh,
      hitMesh,
      valveBeaconMat,
      badgeSprite,
      position: new THREE.Vector3(x, floorY + 0.55, z),
      collider: col,
      detonated: false,
      detonate() {
        if (this.detonated) return false;
        this.detonated = true;
        col.enabled = false;
        lowerBody.visible = false;
        frostRing.visible = false;
        midBody.visible = false;
        hazardBand.visible = false;
        topCap.visible = false;
        valve.visible = false;
        badgeSprite.visible = false;
        rupturedGroup.visible = true;
        return true;
      },
      reset() {
        this.detonated = false;
        col.enabled = true;
        lowerBody.visible = true;
        frostRing.visible = true;
        midBody.visible = true;
        hazardBand.visible = true;
        topCap.visible = true;
        valve.visible = true;
        badgeSprite.visible = false;
        rupturedGroup.visible = false;
      },
    };
    hitMesh.userData.cryoBarrel = record;
    cryoBarrels.push(record);
    return record;
  }

  /**
   * Tomb Raider / Uncharted Shootable 3D Mechanical Shear-Pin or Hydraulic Clamp!
   */
  function addShootableLock(spec) {
    const {
      id,
      x,
      y,
      z,
      title = "BRASS SHEAR-PIN",
      badgeLine1 = "[!] SHOOT SHEAR-PIN",
      badgeLine2 = "DROPS VAULT COUNTERWEIGHT",
      reticleLabel = "SHOOT: BREAK SHEAR PIN",
      enabled = true,
      onBroken = null,
    } = spec;

    const group = new THREE.Group();
    group.position.set(x, y, z);
    worldGroup.add(group);

    const collar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.28), darkSteelMat);
    const pinMat = makeBasicMat({ color: 0xff2e38 });
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.44, 10), pinMat);
    pin.rotation.z = Math.PI * 0.5;
    pin.position.y = -0.22;

    const bTex = createBannerSpriteTexture(badgeLine1, badgeLine2, "#fbbf24", "#fffbeb");
    preloadTextures.push(bTex);
    const badgeMat = new THREE.SpriteMaterial({
      map: bTex,
      transparent: true,
      opacity: 0.95,
      depthTest: true,
    });
    const badgeSprite = new THREE.Sprite(badgeMat);
    badgeSprite.scale.set(1.32, 0.36, 1);
    badgeSprite.position.set(0, 0.54, 0);
    // Hidden in 3D framebuffer because #ar-callout-layer renders razor-sharp Retina shoot-lock badges!
    badgeSprite.visible = false;

    const hitMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.78, 0.82, 0.78),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    group.add(collar, pin, badgeSprite, hitMesh);

    const target = {
      id,
      title,
      group,
      hitMesh,
      pin,
      pinMat,
      badgeSprite,
      position: new THREE.Vector3(x, y, z),
      reticleLabel,
      enabled,
      broken: false,
      visorReadout: {
        title,
        badge: "SHOOTABLE MECHANISM",
        status: enabled
          ? "Fire 1 tranquilizer dart at the glowing red pin to release the mechanism!"
          : "Turn the nearby Clutch Wheel first to align this shear-pin!",
        lines: [
          enabled
            ? "Aim crosshair and shoot [LMB] to snap this mechanical lock!"
            : "Mechanism recessed – turn the nearby clutch wheel first!",
        ],
        hint: reticleLabel,
      },
      setEnabled(bool) {
        this.enabled = Boolean(bool);
        if (!this.broken) {
          this.badgeSprite.visible = false;
          this.pinMat.color.setHex(this.enabled ? 0xff2e38 : 0x475569);
        }
      },
      triggerHit() {
        if (this.broken || !this.enabled) return false;
        this.broken = true;
        this.pin.visible = false;
        this.badgeSprite.visible = false;
        if (typeof onBroken === "function") onBroken();
        return true;
      },
      reset() {
        this.broken = false;
        this.pin.visible = true;
        this.badgeSprite.visible = false;
      },
    };
    hitMesh.userData.shootTarget = target;
    shootTargets.push(target);
    return target;
  }

  /**
   * Unified Secret Breach Door (`[F] Kick` or `[E] Breach`) across all levels!
   */
  function addBreakableSecret(spec) {
    const {
      id,
      x,
      y,
      z,
      kind = "wall", // "wall" | "alcove"
      facing = null, // "+z" | "-z" | "+x" | "-x"
      w = 2.2,
      h = 2.9,
      d = 0.36,
      span: explicitSpan = null,
      title = "SEALED SECRET BARRICADE",
      prompt = "Kick Secret Barricade",
      headerTitle = "SECRET ARCHIVE // SEALED",
      headerSub = "[F] KICK BARRICADE TO BREACH",
      sealTitle = "HIDDEN STASH",
      sealSub = "PRESS [F] KICK",
      onBreached = null,
    } = spec;

    const resolvedFacing =
      facing ||
      (w < d ? (x >= 0 ? "-x" : "+x") : z >= 0 ? "-z" : "+z");
    const { rotY, nx, nz } = facingToRotYAndNormal(resolvedFacing);
    const doorMode = kind === "alcove" || kind === "cardboard_box" ? "alcove" : "wall";
    const span =
      explicitSpan ||
      (doorMode === "alcove"
        ? 1.92
        : Math.abs(nx) > 0.5
          ? d
          : w);
    const wallThickness = Math.abs(nx) > 0.5 ? Math.max(0.34, w) : Math.max(0.34, d);

    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.rotation.y = rotY;
    worldGroup.add(group);

    const { intactVisual, rubbleGroup } = buildUnifiedSecretDoor(
      { addBox, addSign, makeMat, makeBasicMat, resolveTex },
      {
        parentGroup: group,
        kind: doorMode,
        span,
        h,
        headerTitle,
        headerSub,
        sealTitle,
        sealSub,
      }
    );
    prewarmObjects.push(rubbleGroup);

    const halfX = Math.abs(nx) > 0.5 ? (doorMode === "alcove" ? 0.34 : wallThickness * 0.5) : span * 0.5;
    const halfZ = Math.abs(nx) > 0.5 ? span * 0.5 : (doorMode === "alcove" ? 0.34 : wallThickness * 0.5);
    const col = addCollider(x - halfX, x + halfX, y, y + h, z - halfZ, z + halfZ, id, true);

    const callout = attachDiegeticCallout(intactVisual, {
      icon: "secret",
      title: "SEALED SECRET DOOR",
      subtitle: "[F] KICK TO BREACH",
      bg: "rgba(32, 18, 5, 0.94)",
      accent: "#fbbf24",
      fg: "#fef3c7",
      y: Math.min(1.65, h * 0.62),
      offsetZ: 0.22,
    });

    const promptPos = new THREE.Vector3(x + nx * 0.22, y + Math.min(1.18, h * 0.52), z + nz * 0.22);

    let breached = false;
    const item = registerInteractable({
      id,
      type: "breakable_secret",
      title,
      prompt,
      position: promptPos,
      mesh: intactVisual,
      pickupVisual: intactVisual,
      callout,
      radius: 2.65,
      visorReadout: {
        title: "SEALED SECRET ARCHIVE",
        badge: "HIDDEN SECRET",
        status: "Warm golden light leaks behind boarded planks! Press [F] to kick open.",
        lines: ["Boarded secret stash detected – press [F] Kick (or [E]) to breach for +250 PTS Relic!"],
        hint: "Press [F] Kick to breach!",
      },
    });

    function triggerBreach() {
      if (breached) return false;
      breached = true;
      if (col) col.enabled = false;
      item.consume();
      rubbleGroup.visible = true;
      if (typeof onBreached === "function") onBreached();
      return true;
    }

    item.triggerBreach = triggerBreach;

    const kt = {
      id,
      position: new THREE.Vector3(x + nx * 0.18, y + Math.min(1.08, h * 0.48), z + nz * 0.18),
      radius: 2.85,
      isBreached: () => breached,
      triggerBreach,
    };
    kickTargets.push(kt);
    return { group, item, triggerBreach };
  }

  function addPickupAmmo(id, x, surfaceY, z, amount = 5, enabled = true) {
    const group = new THREE.Group();
    group.position.set(x, surfaceY + 0.08, z);
    group.visible = enabled;
    worldGroup.add(group);
    if (!enabled) prewarmObjects.push(group);

    addBox(0.32, 0.13, 0.22, 0, 0, 0, darkSteelMat, { parent: group });
    addBox(0.24, 0.025, 0.08, 0, 0.08, 0, cyanGlowMat, { parent: group });
    const callout = attachDiegeticCallout(group, {
      icon: "ammo",
      title: `SERUM DARTS +${amount}`,
      subtitle: "[E] TAKE",
      accent: "#22d3ee",
      ringColor: 0x22d3ee,
      ringY: -0.068,
      y: 0.46,
    });

    return registerInteractable({
      id,
      type: "pickup_ammo",
      title: `Serum Dart Pack (+${amount})`,
      prompt: `Take Serum Darts (+${amount})`,
      position: new THREE.Vector3(x, surfaceY + 0.15, z),
      mesh: group,
      pickupVisual: group,
      callout,
      amount,
      enabled,
      radius: 2.25,
    });
  }

  function addPickupMed(id, x, surfaceY, z, amount = 1, enabled = true) {
    const group = new THREE.Group();
    group.position.set(x, surfaceY + 0.09, z);
    group.visible = enabled;
    worldGroup.add(group);
    if (!enabled) prewarmObjects.push(group);

    addBox(0.3, 0.15, 0.24, 0, 0, 0, whiteMedMat, { parent: group });
    addBox(0.04, 0.022, 0.14, 0, 0.088, 0, redCrossMat, { parent: group });
    addBox(0.05, 0.022, 0.04, -0.045, 0.088, 0, redCrossMat, { parent: group });
    addBox(0.05, 0.022, 0.04, 0.045, 0.088, 0, redCrossMat, { parent: group });

    const callout = attachDiegeticCallout(group, {
      icon: "med",
      title: "BIO MED-GEL +55 HP",
      subtitle: "[E] TAKE",
      bg: "rgba(5, 24, 18, 0.94)",
      accent: "#34d399",
      fg: "#ecfdf5",
      ringColor: 0x34d399,
      ringY: -0.075,
      y: 0.46,
    });

    return registerInteractable({
      id,
      type: "pickup_med",
      title: "First-Aid Bio Med-Gel",
      prompt: "Take Bio Med-Gel (+1)",
      position: new THREE.Vector3(x, surfaceY + 0.16, z),
      mesh: group,
      pickupVisual: group,
      callout,
      amount,
      enabled,
      radius: 2.25,
    });
  }

  function addGoldenRelic(id, x, surfaceY, z, title, clueLines = [], stampSlot = 3, enabled = true) {
    const group = new THREE.Group();
    group.position.set(x, surfaceY + 0.26, z);
    group.visible = enabled;
    worldGroup.add(group);
    if (!enabled) prewarmObjects.push(group);

    const oct = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), goldRelicMat);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.08, 10), darkSteelMat);
    base.position.y = -0.21;
    group.add(oct, base);

    const callout = attachDiegeticCallout(group, {
      icon: "secret",
      title: `SECRET: ${title}`,
      subtitle: "[E] CLAIM (+250 PTS)",
      bg: "rgba(30, 20, 4, 0.95)",
      accent: "#facc15",
      fg: "#fef9c3",
      ringColor: 0xfacc15,
      ringY: -0.24,
      y: 0.48,
      scaleW: 1.22,
    });

    return registerInteractable({
      id,
      type: "pickup_relic",
      title,
      subtitle: "SECRET FORENSIC RELIC (+250 PTS)",
      prompt: `Claim Secret Relic: ${title} (+250 PTS)`,
      position: new THREE.Vector3(x, surfaceY + 0.28, z),
      mesh: group,
      pickupVisual: group,
      callout,
      pointsBonus: 250,
      stampSlot,
      lines: clueLines,
      enabled,
      radius: 2.35,
    });
  }

  function buildSlidingCollisionHelpers(getFloorHeightAt) {
    const _slideOut = { x: 0, z: 0 };

    function resolveCircleVsColliders(cx, cz, floorY, radius, bodyHeight = 1.55) {
      let rx = cx;
      let rz = cz;
      const footMinY = floorY + 0.16;
      const headMaxY = floorY + bodyHeight;

      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < colliders.length; i++) {
          const c = colliders[i];
          if (!c.enabled) continue;
          if (c.maxY <= footMinY || c.minY >= headMaxY) continue;

          const closestX = Math.max(c.minX, Math.min(rx, c.maxX));
          const closestZ = Math.max(c.minZ, Math.min(rz, c.maxZ));
          const dx = rx - closestX;
          const dz = rz - closestZ;
          const distSq = dx * dx + dz * dz;

          if (distSq < radius * radius) {
            if (distSq > 1e-8) {
              const dist = Math.sqrt(distSq);
              const push = radius - dist;
              rx += (dx / dist) * push;
              rz += (dz / dist) * push;
            } else {
              const penLeft = Math.abs(rx - c.minX);
              const penRight = Math.abs(rx - c.maxX);
              const penFront = Math.abs(rz - c.minZ);
              const penBack = Math.abs(rz - c.maxZ);
              const minPen = Math.min(penLeft, penRight, penFront, penBack);
              if (minPen === penLeft) rx = c.minX - radius;
              else if (minPen === penRight) rx = c.maxX + radius;
              else if (minPen === penFront) rz = c.minZ - radius;
              else rz = c.maxZ + radius;
            }
          }
        }
      }
      _slideOut.x = rx;
      _slideOut.z = rz;
      return _slideOut;
    }

    function resolveMovement(fromPos, arg2, arg3, arg4, arg5) {
      let startX = Number(fromPos?.x) || 0;
      let startY = Number.isFinite(fromPos?.y) ? fromPos.y : 1.65;
      let startZ = Number(fromPos?.z) || 0;

      let targetX = startX;
      let targetZ = startZ;
      let radius = 0.38;
      let outVec = null;

      if (typeof arg2 === "number" && typeof arg3 === "number") {
        targetX = startX + arg2;
        targetZ = startZ + arg3;
        if (typeof arg4 === "number" && arg4 > 0) radius = arg4;
        if (arg5 && typeof arg5.set === "function") outVec = arg5;
      } else if (arg2 && typeof arg2 === "object") {
        targetX = Number.isFinite(arg2.x) ? arg2.x : startX;
        targetZ = Number.isFinite(arg2.z) ? arg2.z : startZ;
        if (typeof arg3 === "number" && arg3 > 0) radius = arg3;
        if (arg4 && typeof arg4.set === "function") outVec = arg4;
      }

      const oldFloor = getFloorHeightAt(startX, startZ);
      const heightOffset = startY - oldFloor;
      const preserveOffset =
        Number.isFinite(heightOffset) && heightOffset >= -0.25 && heightOffset <= 2.6
          ? heightOffset
          : 1.65;

      const totalMove = Math.hypot(targetX - startX, targetZ - startZ);
      const steps = Math.max(1, Math.ceil(totalMove / 0.25));
      const stepDX = (targetX - startX) / steps;
      const stepDZ = (targetZ - startZ) / steps;

      let curX = startX;
      let curZ = startZ;

      for (let s = 0; s < steps; s++) {
        const floorAfterX = getFloorHeightAt(curX + stepDX, curZ);
        const slidX = resolveCircleVsColliders(curX + stepDX, curZ, floorAfterX, radius);
        curX = slidX.x;
        curZ = slidX.z;

        const floorAfterZ = getFloorHeightAt(curX, curZ + stepDZ);
        const slidZ = resolveCircleVsColliders(curX, curZ + stepDZ, floorAfterZ, radius);
        curX = slidZ.x;
        curZ = slidZ.z;
      }

      const finalFloor = getFloorHeightAt(curX, curZ);
      if (outVec) {
        outVec.set(curX, finalFloor + preserveOffset, curZ);
        return outVec;
      }
      return new THREE.Vector3(curX, finalFloor + preserveOffset, curZ);
    }

    return { resolveMovement };
  }

  function updateSharedVisuals(elapsed, px, py, pz) {
    const cryoPulse = Math.sin(elapsed * 6.2) > 0;
    for (let i = 0; i < cryoBarrels.length; i++) {
      const cb = cryoBarrels[i];
      if (!cb.detonated) {
        cb.valveBeaconMat.color.setHex(cryoPulse ? 0xff2e38 : 0xf59e0b);
        cb.badgeSprite.position.y = 1.18 + Math.sin(elapsed * 3.2 + i * 1.7) * 0.05;
      }
    }

    for (let i = 0; i < shootTargets.length; i++) {
      const st = shootTargets[i];
      if (!st.broken && st.enabled) {
        st.pinMat.color.setHex(cryoPulse ? 0xff2e38 : 0xfbbf24);
        st.badgeSprite.position.y = 0.54 + Math.sin(elapsed * 3.5 + i) * 0.04;
      }
    }

    for (let i = 0; i < interactables.length; i++) {
      const item = interactables[i];
      if (!item.pickupVisual) continue;
      const shouldShow =
        !item.collected &&
        (item.alwaysVisibleBeforeCollect || (item.enabled !== false && item.active !== false));
      item.pickupVisual.visible = shouldShow;
      if (shouldShow && item.type !== "breakable_secret") {
        if (item.type === "pickup_gear") {
          item.pickupVisual.rotation.y = Math.sin(elapsed * 1.35 + i) * 0.36;
          if (item.pickupVisual.children && item.pickupVisual.children[0]) {
            item.pickupVisual.children[0].rotation.z = elapsed * 1.75;
          }
        } else {
          item.pickupVisual.rotation.y =
            item.type === "pickup_relic" ? elapsed * 1.4 : Math.sin(elapsed * 1.9 + i) * 0.16;
        }
      }
    }

    for (let i = 0; i < floatingCallouts.length; i++) {
      const fc = floatingCallouts[i];
      if (!fc.parentGroup || !fc.parentGroup.visible || fc.arHidden) continue;
      if (fc.ringMat && fc.ringMesh && fc.ringMesh.visible) {
        fc.ringMat.opacity = 0.55 + 0.35 * (0.5 + 0.5 * Math.sin(elapsed * 4.2 + i));
      }
    }
  }

  return {
    worldGroup,
    colliders,
    interactables,
    cryoBarrels,
    shootTargets,
    kickTargets,
    floatingCallouts,
    worldSigns,
    preloadTextures,
    prewarmObjects,
    stylePS1,
    makeMat,
    makeBasicMat,
    makeSignMat,
    makeStdMat,
    makeSectionDoorMat,
    resolveTex,
    addCollider,
    addBox,
    addSign,
    addFloorDecal,
    attachDiegeticCallout,
    registerInteractable,
    addCryoBarrel,
    addShootableLock,
    addBreakableSecret,
    addPickupAmmo,
    addPickupMed,
    addGoldenRelic,
    buildSlidingCollisionHelpers,
    updateSharedVisuals,
    materials: {
      darkSteelMat,
      sectionDoorMat,
      hazardMat,
      cyanGlowMat,
      whiteMedMat,
      redCrossMat,
      goldRelicMat,
    },
  };
}
