import * as THREE from "../vendor/three.module.min.js";
import {
  repeatTex,
  makeSignTexture as proceduralMakeSignTexture,
  resolveSignStyle,
  isPoweredSignStyle,
} from "./textures.js";
import { applyPS1Material } from "./shaders.js";
import { buildUnifiedSecretDoor } from "./world_shared.js";

/**
 * DEAD LIVES (DDLS) // Episode 01 – "PRECINCT 04: NIGHT OUTBREAK"
 *
 * Zero-Z-Fight, Zero-Coplanar 6-Zone PS1 Survival-Horror Level:
 *   Zone 0: Rainy Street Barricade (x: -10..10, z: 14..26, floor y = 0)
 *   Zone 1: Precinct Main Lobby & Armory Desk (x: -7..7, z: -5..14, floor y = 0, ceil y = 3.8)
 *   Zone 2: East Holding Cells & Turnstile (x: 7..19, z: -4..10, floor y = 0, ceil y = 3.6)
 *   Zone 3: West Records Bullpen & Dispatch Radar (x: -19..-7, z: -5..10, floor y = 0, ceil y = 3.6)
 *   Zone 4: Sloped Stairwell (x: -3..3, z: -5..-13, y: 0 -> -3.0) & Basement Morgue (x: -11..11, z: -13..-26, y = -3.0, ceil y = 0.8)
 *   Zone 5: Secret Subterranean Freight Elevator (x: -3.5..3.5, z: -26..-32.5, y = -3.0, ceil y = 1.2)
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

function createCryoHazardSpriteTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 416;
  canvas.height = 116;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "rgba(26, 11, 5, 0.92)";
  ctx.fillRect(6, 6, canvas.width - 12, canvas.height - 12);

  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 5;
  ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

  ctx.fillStyle = "#ef4444";
  ctx.fillRect(14, 14, 12, canvas.height - 28);

  ctx.fillStyle = "#fef08a";
  ctx.font = "bold 26px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("[!] SHOOT CRYO TANK", canvas.width * 0.5 + 6, 40, canvas.width - 42);

  ctx.fillStyle = "#67e8f9";
  ctx.font = "bold 18px monospace";
  ctx.fillText("FREEZES NEARBY HOSTILES", canvas.width * 0.5 + 6, 78, canvas.width - 42);

  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 2026 Survival-Horror Diegetic 360° Icon Callout Texture:
 * Compact dark-glass tactical badge with a crisp vector icon on the left,
 * bold item/clue label, and `[E]` action prompt – readable from 360° via THREE.Sprite
 * and vanishing atomically the instant an item is picked up!
 */
function drawCalloutVectorIcon(ctx, icon, cx, cy, accent, fg) {
  ctx.save();
  ctx.strokeStyle = accent;
  ctx.fillStyle = accent;
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (icon === "gun") {
    // Sleek tranquilizer dart-pistol silhouette + reticle ring
    ctx.fillStyle = fg;
    ctx.fillRect(cx - 24, cy - 10, 34, 11); // slide/barrel
    ctx.fillStyle = accent;
    ctx.fillRect(cx - 8, cy - 16, 18, 5); // glowing serum chamber
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(cx - 22, cy + 1);
    ctx.lineTo(cx - 10, cy + 1);
    ctx.lineTo(cx - 14, cy + 20);
    ctx.lineTo(cx - 25, cy + 20);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx + 18, cy - 4, 8, 0, Math.PI * 2);
    ctx.stroke();
  } else if (icon === "ammo") {
    // 3 glowing tranquilizer serum darts angled upward
    for (let i = -1; i <= 1; i++) {
      const ox = cx + i * 15;
      ctx.fillStyle = accent;
      ctx.fillRect(ox - 4, cy - 10, 8, 22);
      ctx.fillStyle = fg;
      ctx.fillRect(ox - 2, cy - 22, 4, 12); // needle tip
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(ox - 5, cy + 12, 10, 6); // stabilizer tail
    }
  } else if (icon === "med") {
    // Bold clinical emerald cross inside rounded shield
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3.5;
    ctx.strokeRect(cx - 23, cy - 23, 46, 46);
    ctx.fillStyle = accent;
    ctx.fillRect(cx - 6, cy - 16, 12, 32);
    ctx.fillRect(cx - 16, cy - 6, 32, 12);
  } else if (icon === "alert") {
    // Warning triangle with exclamation mark (for PHI leak)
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
    // Clean verified checkmark for already-inspected clues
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
    // Forensic magnifying glass / radio wave clue icon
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

function createIconCalloutTexture({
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

  // Dark glass tactical pill body + crisp accent frame
  ctx.fillStyle = bg;
  ctx.fillRect(6, 6, canvas.width - 12, canvas.height - 12);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

  // Left icon well
  ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
  ctx.fillRect(12, 12, 92, canvas.height - 24);
  ctx.fillStyle = accent;
  ctx.fillRect(104, 18, 3, canvas.height - 36);

  drawCalloutVectorIcon(ctx, icon, 58, 62, accent, fg);

  // Right text stack
  const textCenterX = 266;
  ctx.fillStyle = fg;
  ctx.font = "bold 26px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(title, textCenterX, 44, 298);

  ctx.fillStyle = accent;
  ctx.font = "bold 20px monospace";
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

function resolveRepeatedTexture(textures, candidateKeys, rx = 1, ry = 1, fallbackBg = "#3a414a", fallbackAccent = "#232830") {
  let base = null;
  if (textures && typeof textures === "object") {
    for (const k of candidateKeys) {
      if (textures[k]) {
        base = textures[k];
        break;
      }
    }
    if (!base) {
      const entries = Object.entries(textures);
      for (const wanted of candidateKeys) {
        const low = wanted.toLowerCase();
        const hit = entries.find(([ek, val]) => val && val.isTexture && ek.toLowerCase().includes(low));
        if (hit) {
          base = hit[1];
          break;
        }
      }
    }
  }

  if (!base) {
    base = createFallbackGridTexture(fallbackBg, fallbackAccent);
  }

  try {
    if (typeof repeatTex === "function") {
      const out = repeatTex(base, rx, ry);
      if (out && out.isTexture) {
        return out;
      }
    }
  } catch (_) {
    // Fallback clone below
  }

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

function makeZoneDescriptor(index, id, name, subtitle, indoor) {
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

const ZONES = {
  STREET: makeZoneDescriptor(
    0,
    "zone_0_street",
    "PRECINCT 04 // RAINY STREET BARRICADE",
    "Quarantine Perimeter – Enter Lobby & Arm Up",
    false
  ),
  LOBBY: makeZoneDescriptor(
    1,
    "zone_1_lobby",
    "PRECINCT 04 // MAIN LOBBY & ARMORY",
    "Grab Tranquilizer Dart Gun – Audit East & West Wings",
    true
  ),
  EAST_CELLS: makeZoneDescriptor(
    2,
    "zone_2_east_cells",
    "EAST WING // HOLDING CELLS & TURNSTILE",
    "Unit of Analysis Clue & SiteC Survivor SUBJ-121",
    true
  ),
  WEST_BULLPEN: makeZoneDescriptor(
    3,
    "zone_3_west_bullpen",
    "WEST WING // RECORDS BULLPEN & DISPATCH RADAR",
    "PHI Laptop, Survivor SUBJ-019 & Radar Console",
    true
  ),
  STAIRWELL: makeZoneDescriptor(
    4,
    "zone_4_stairwell",
    "SUB-BASEMENT // MORGUE STAIRWELL",
    "Descending to Cold Storage & Autopsy Bay (-3.0m)",
    true
  ),
  MORGUE: makeZoneDescriptor(
    4,
    "zone_4_morgue",
    "BASEMENT B1 // AUTOPSY MORGUE & TRIAGE ROUTER",
    "Cryo-Canisters, Site-D Brute & Triage Console",
    true
  ),
  ELEVATOR: makeZoneDescriptor(
    5,
    "zone_5_elevator",
    "SECRET BULKHEAD // B2 LAB FREIGHT ELEVATOR",
    "Pull Lever to Descend to Sub-Level B2",
    true
  ),
};

export function buildLevel1World(scene, textures = {}, makeSignTexture = null, presetKey = "standard") {
  const signBuilder = typeof makeSignTexture === "function" ? makeSignTexture : defaultMakeSignTexture;
  let currentPreset = presetKey || "standard";

  const worldGroup = new THREE.Group();
  worldGroup.name = "Level1PrecinctWorld";
  scene.add(worldGroup);

  const colliders = [];
  const interactables = [];
  const cryoBarrels = [];
  const kickTargets = [];
  const worldSigns = [];
  const trackedMaterials = [];
  const preloadTextures = [];
  const prewarmObjects = [];

  function stylePS1(mat) {
    if (Array.isArray(mat)) {
      for (let i = 0; i < mat.length; i++) stylePS1(mat[i]);
      return mat;
    }
    trackedMaterials.push(mat);
    try {
      if (typeof applyPS1Material === "function") {
        const maybe = applyPS1Material(mat);
        if (maybe && maybe.isMaterial) {
          return maybe;
        }
      }
    } catch (_) {
      // Safe fallback
    }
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
        roughness: 0.78,
        metalness: 0.15,
        ...opts,
      })
    );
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

  /**
   * Automatically subdivides spans > 2.3m (~2m PS1 local grid) so off-screen vertex snapping
   * never warps large floor/wall/ceiling depth planes.
   */
  function addBox(w, h, d, x, y, z, material, opts = {}) {
    const segX = opts.segX || (w > 2.3 ? Math.min(12, Math.ceil(w / 2.0)) : 1);
    const segY = opts.segY || (h > 2.3 ? Math.min(8, Math.ceil(h / 2.0)) : 1);
    const segZ = opts.segZ || (d > 2.3 ? Math.min(12, Math.ceil(d / 2.0)) : 1);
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
      if (!opts.rotY && !opts.rotX && !opts.rotZ) {
        const pad = opts.pad || 0;
        const col = addCollider(
          x - w * 0.5 - pad,
          x + w * 0.5 + pad,
          y - h * 0.5,
          y + h * 0.5,
          z - d * 0.5 - pad,
          z + d * 0.5 + pad,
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
          x - hw,
          x + hw,
          y - h * 0.5,
          y + h * 0.5,
          z - hd,
          z + hd,
          opts.colliderId || opts.name || "",
          opts.enabled !== false
        );
        mesh.userData.collider = col;
      }
    }
    return mesh;
  }

  /**
   * Zero-Z-fight single-box sign architecture:
   * Uses a single 6-material BoxGeometry (+Z face holds the sign canvas texture; sides/back hold steel frame),
   * eliminating the 7mm coplanar frame-vs-plane flicker completely.
   */
  const sharedSignFrameMat = makeMat({ color: 0x1c2128 });
  const signFrameMats = {
    iron: sharedSignFrameMat,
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

  const floatingCallouts = [];
  const clueLoggedTex = createIconCalloutTexture({
    icon: "checked",
    title: "CLUE LOGGED",
    subtitle: "[C] FIELD NOTES",
    bg: "rgba(7, 26, 20, 0.88)",
    accent: "#34d399",
    fg: "#d1fae5",
  });
  preloadTextures.push(clueLoggedTex);

  /**
   * Attaches a diegetic AR callout anchor to `parentGroup` (3D sprite & neon floor ring hidden
   * so `main.js` renders the unified RE2R monochrome prompt cleanly across all 4 episodes).
   */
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
    const scaleW = opts.scaleW || 1.04;
    const scaleH = opts.scaleH || 0.30;
    const baseY = typeof opts.y === "number" ? opts.y : 0.56;
    sprite.scale.set(scaleW, scaleH, 1);
    sprite.position.set(opts.x || 0, baseY, opts.z || 0);
    sprite.visible = false;
    parentGroup.add(sprite);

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

  function addSign(w, h, x, y, z, rotY, title, subtitle, palette = {}, parent = worldGroup) {
    const resolvedStyle = resolveSignStyle(title, subtitle, palette);
    const powered = isPoweredSignStyle(resolvedStyle);
    const aspect = Math.max(1.2, Math.min(5.0, w / Math.max(0.25, h)));
    const signOpts = {
      width: Math.round(320 * aspect),
      height: 320,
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
      faceMat,
    ];

    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.rotation.y = rotY;

    const depth = palette.thin ? 0.036 : 0.04;
    const segW = w > 2.6 ? Math.min(6, Math.ceil(w / 2.0)) : 1;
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

  function registerInteractable(spec) {
    const meshes = [];
    if (spec.mesh) {
      spec.mesh.traverse((child) => {
        if (child.isMesh) {
          meshes.push(child);
        }
      });
    }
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
      enabled: spec.enabled !== false,
      active: spec.enabled !== false,
      collected: false,
      inspected: false,
      amount: spec.amount || 0,
      pointsBonus: spec.pointsBonus || 0,
      stampId: spec.stampId || null,
      stampSlot: spec.stampSlot || null,
      summary: spec.summary || "",
      lines: spec.lines || [],
      facingNormal: spec.facingNormal
        ? { x: Number(spec.facingNormal.x) || 0, z: Number(spec.facingNormal.z) || 0 }
        : null,
      strictScreenView: Boolean(spec.strictScreenView),
      alwaysVisibleBeforeCollect: Boolean(spec.alwaysVisibleBeforeCollect),
      visorReadout: spec.visorReadout || {
        title: spec.title,
        badge: spec.type.toUpperCase(),
        status: "VERIFIED FORENSIC OBJECT",
        lines: spec.lines || [spec.summary || spec.prompt],
        hint: spec.prompt,
      },
      consume() {
        this.collected = true;
        this.enabled = false;
        this.active = false;
        if (this.pickupVisual) {
          this.pickupVisual.visible = false;
        }
        if (this.callout) {
          this.callout.arHidden = true;
          if (this.callout.sprite) this.callout.sprite.visible = false;
          if (this.callout.ringMesh) this.callout.ringMesh.visible = false;
        }
      },
      markInspected() {
        this.inspected = true;
        if (this.callout) {
          this.callout.inspected = true;
          if (typeof this.callout.updateLabel === "function") {
            this.callout.updateLabel({
              icon: "checked",
              title: "NOTE SAVED",
              subtitle: "[C] FIELD NOTES",
              accent: "#34d399",
              fg: "#d1fae5",
            });
          }
        }
      },
      onInteract: spec.onInteract || null,
      isControl: Boolean(spec.isControl),
      hiddenUntilScanned: Boolean(spec.hiddenUntilScanned),
      scanned: false,
      onScanned: spec.onScanned || null,
    };
    if (spec.mesh) {
      spec.mesh.userData.interactable = item;
      for (const m of meshes) {
        m.userData.interactable = item;
      }
    }
    interactables.push(item);
    return item;
  }

  // =========================================================================
  // MATERIALS & TEXTURES (100% PS1-snapped & mipmapped)
  // =========================================================================
  const asphaltMat = makeStdMat({
    map: resolveRepeatedTexture(textures, ["asphaltWet", "asphalt"], 7, 4, "#1b2028", "#11151b"),
    color: 0x9aa6b5,
    roughness: 0.24,
    metalness: 0.35,
  });
  const sidewalkMat = makeMat({
    map: resolveRepeatedTexture(textures, ["cinderblock", "plasterWall"], 6, 2, "#4a525d", "#333942"),
    color: 0x949eaa,
  });
  const facadeWallMat = makeMat({
    map: resolveRepeatedTexture(textures, ["brickWall", "brick"], 6, 3, "#3c434f", "#272d36"),
    color: 0x9da6b4,
  });
  const lobbyFloorMat = makeStdMat({
    map: resolveRepeatedTexture(textures, ["precinctTile", "tile"], 7, 9, "#39424e", "#262d36"),
    color: 0xb6c0cc,
    roughness: 0.68,
    metalness: 0.06,
  });
  const lobbyWallMat = makeMat({
    map: resolveRepeatedTexture(textures, ["plasterWall", "wall"], 6, 2, "#4c5563", "#323944"),
    color: 0xb0bac6,
  });
  const wingFloorMat = makeMat({
    map: resolveRepeatedTexture(textures, ["precinctTile", "cinderblock"], 6, 6, "#343c46", "#232931"),
    color: 0x98a3b0,
  });
  const cellWallMat = makeMat({
    map: resolveRepeatedTexture(textures, ["cinderblock", "brickWall"], 6, 2, "#3f4752", "#292f38"),
    color: 0x959fad,
  });
  const morgueFloorMat = makeStdMat({
    map: resolveRepeatedTexture(textures, ["morgueSteel", "precinctTile"], 8, 6, "#24363d", "#162429"),
    color: 0x95bac6,
    roughness: 0.6,
    metalness: 0.1,
  });
  const morgueWallMat = makeMat({
    map: resolveRepeatedTexture(textures, ["lockerFront", "morgueSteel"], 8, 2, "#2d4048", "#1d2b31"),
    color: 0x94b1bc,
  });
  const ceilingMat = makeMat({
    map: resolveRepeatedTexture(textures, ["ceilingGrid", "ceiling"], 6, 6, "#272d35", "#1b2026"),
    color: 0x86909e,
  });
  const darkSteelMat = makeStdMat({
    map: resolveRepeatedTexture(textures, ["metalDoor", "morgueSteel"], 2, 2, "#2b323b", "#1c2127"),
    color: 0x949fad,
    roughness: 0.42,
    metalness: 0.62,
  });
  const brushedSteelMat = makeStdMat({
    map: resolveRepeatedTexture(textures, ["morgueSteel", "metalDoor"], 2, 2, "#8b9cab", "#5d6b78"),
    color: 0xc2d3df,
    roughness: 0.28,
    metalness: 0.72,
  });
  const woodDeskMat = makeMat({
    map: resolveRepeatedTexture(textures, ["woodDesk", "wood"], 2, 2, "#4e3929", "#36261a"),
    color: 0xb29278,
  });
  const hazardMat = makeMat({
    map: resolveRepeatedTexture(textures, ["hazardStripe", "hazard"], 3, 1, "#ca8a04", "#18181b"),
    color: 0xfacc15,
  });
  const corkBoardMat = makeMat({
    map: resolveRepeatedTexture(textures, ["evidenceBoard", "woodDesk"], 1, 1, "#6b4f35", "#3e2c1c"),
    color: 0xe2e8f0,
  });
  const elevatorGateMat = makeMat({
    map: resolveRepeatedTexture(textures, ["elevatorGate", "metalDoor"], 3, 2, "#2b323b", "#14181e"),
    color: 0xcbd5e1,
    transparent: true,
    alphaTest: 0.35,
    side: THREE.DoubleSide,
  });
  const roadLineMat = makeBasicMat({
    color: 0xd97706,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
  });
  const bloodMat = makeBasicMat({
    color: 0x5c0a0f,
    transparent: true,
    opacity: 0.84,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
  });
  const lampPanelMat = makeBasicMat({ color: 0xfef9c3 });
  const cyanGlowMat = makeBasicMat({ color: 0x22d3ee });
  const emeraldGlowMat = makeBasicMat({ color: 0x10b981 });
  const whiteMedMat = makeMat({ color: 0xf1f5f9 });
  const redCrossMat = makeBasicMat({ color: 0xef4444 });

  // =========================================================================
  // GLOBAL ATMOSPHERE & LIGHTING
  // =========================================================================
  const ambientLight = new THREE.AmbientLight(0x283448, 0.88);
  worldGroup.add(ambientLight);

  const hemiLight = new THREE.HemisphereLight(0x7c9bc7, 0x333c4e, 1.35);
  worldGroup.add(hemiLight);

  const moonLight = new THREE.DirectionalLight(0x93b4de, 1.05);
  moonLight.position.set(-8, 18, 28);
  worldGroup.add(moonLight);

  // =========================================================================
  // ZONE 0 – RAINY STREET BARRICADE (x: -9.9..9.9, z: 14.25..26.0, floor y = 0)
  // =========================================================================
  const skyMat = new THREE.MeshBasicMaterial({ color: 0x050811, side: THREE.BackSide });
  const skyBox = new THREE.Mesh(new THREE.BoxGeometry(92, 46, 92), skyMat);
  skyBox.position.set(0, 14, 4);
  worldGroup.add(skyBox);

  const skylineMat = makeBasicMat({ color: 0x0b111e });
  const skylineSpecs = [
    [-18, 8, 31, 7, 16, 5],
    [-9, 10, 33, 8, 20, 5],
    [2, 7.5, 32, 9, 15, 5],
    [13, 11, 31, 8, 22, 5],
    [-17, 9, 20, 5, 18, 8],
    [17, 8.5, 21, 5, 17, 9],
  ];
  for (const [sx, sy, sz, sw, sh, sd] of skylineSpecs) {
    addBox(sw, sh, sd, sx, sy, sz, skylineMat);
  }

  // Strictly non-overlapping Street Asphalt (z: 16.20..26.50) + Sidewalk Slab (z: 14.25..16.20) + Door Threshold (z: 14.00..14.25)
  addBox(19.8, 0.3, 10.3, 0, -0.15, 21.35, asphaltMat, { name: "street_asphalt" });
  addBox(19.8, 0.32, 1.95, 0, -0.14, 15.225, sidewalkMat, { name: "precinct_sidewalk" });
  addBox(3.6, 0.3, 0.25, 0, -0.15, 14.125, sidewalkMat, { name: "entrance_threshold" });

  // Road center dashes (polygonOffset floor decals – zero Z-fight!)
  for (let rz = 17.4; rz <= 25.0; rz += 2.2) {
    addFloorDecal(0.18, 1.15, 0, 0.014, rz, 0, roadLineMat);
  }

  // South Jersey Barriers (stacked concrete base + hazard top – zero overlap!)
  addCollider(-10.5, 10.5, -0.2, 3.6, 25.75, 26.5, "street_barricade_south");
  for (let bx = -8.2; bx <= 8.2; bx += 3.28) {
    addBox(2.95, 0.82, 0.64, bx, 0.41, 26.05, sidewalkMat);
    addBox(2.95, 0.23, 0.64, bx, 0.935, 26.05, hazardMat);
  }
  addSign(
    4.6,
    0.95,
    0,
    1.65,
    25.66,
    Math.PI,
    "QUARANTINE PERIMETER SEALED",
    "MILITARY BIO-CORDON // REPORT TO PRECINCT 04",
    { style: "hazard_stencil" }
  );

  // West & East street perimeter walls (x: -10.5..-9.9 and +9.9..+10.5, z: 14.25..26.5)
  addBox(0.6, 3.8, 12.25, -10.2, 1.9, 20.375, facadeWallMat, { collide: true, colliderId: "street_wall_west" });
  addBox(0.6, 3.8, 12.25, 10.2, 1.9, 20.375, facadeWallMat, { collide: true, colliderId: "street_wall_east" });

  // Precinct 04 Exterior Facade (z: 13.75..14.25; doorway x: -1.8..1.8, y: 0..2.9)
  addBox(8.4, 8.4, 0.5, -6.0, 4.2, 14.0, facadeWallMat, { collide: true, colliderId: "facade_left" });
  addBox(8.4, 8.4, 0.5, 6.0, 4.2, 14.0, facadeWallMat, { collide: true, colliderId: "facade_right" });
  addBox(3.6, 5.5, 0.5, 0, 5.65, 14.0, facadeWallMat, { collide: true, colliderId: "facade_lintel" });

  // Exterior stone pilasters, cornice & canopy (strictly exterior z >= 14.27 – zero interior/sidewalk coplanarity!)
  for (const px of [-8.8, -2.2, 2.2, 8.8]) {
    addBox(0.55, 8.14, 0.34, px, 4.10, 14.44, sidewalkMat);
  }
  addBox(20.4, 0.52, 0.43, 0, 8.48, 14.485, sidewalkMat);
  addBox(3.8, 0.26, 1.45, 0, 3.04, 14.975, darkSteelMat);

  // Flush-mounted exterior windows (z: 14.26..14.32)
  const litWindowMat = makeBasicMat({ color: 0x243b4a });
  const warmWindowMat = makeBasicMat({ color: 0x4b3b26 });
  for (const wx of [-6.8, -4.4, 4.4, 6.8]) {
    addBox(1.3, 1.6, 0.06, wx, 2.1, 14.29, litWindowMat);
    addBox(1.3, 1.6, 0.06, wx, 5.4, 14.29, warmWindowMat);
  }

  // Facade Signs (clear of pilasters z=14.61, canopy top y=3.17, and strictly disjoint 3D sign frames!)
  addSign(
    8.2,
    1.55,
    0,
    4.72,
    14.66,
    0,
    "PRECINCT 04",
    "EMERGENCY QUARANTINE",
    { style: "stone_fascia" }
  );
  addSign(
    3.3,
    0.54,
    0,
    3.48,
    14.66,
    0,
    "MAIN ENTRANCE ↓",
    "",
    { style: "exit_lightbox", noHood: true }
  );

  // Propped-open double entrance doors (0.02m floor clearance -> zero bottom-plane coplanarity)
  addBox(0.92, 2.73, 0.1, -1.55, 1.385, 13.52, darkSteelMat, { rotY: 0.45 });
  addBox(0.92, 2.73, 0.1, 1.55, 1.385, 13.52, darkSteelMat, { rotY: -0.45 });

  // Clean non-overlapping 3D Low-Poly Police Cruisers
  function buildPoliceCruiser(cx, cz, yaw) {
    const cruiser = new THREE.Group();
    cruiser.position.set(cx, 0, cz);
    cruiser.rotation.y = yaw;

    const navyMat = makeStdMat({ color: 0x111c30, roughness: 0.35, metalness: 0.55 });
    const whiteDoorMat = makeStdMat({ color: 0xdbe4ee, roughness: 0.4, metalness: 0.3 });
    const glassMat = makeStdMat({ color: 0x1e293b, roughness: 0.15, metalness: 0.8 });
    const tireMat = makeMat({ color: 0x141619 });
    const headlightMat = makeBasicMat({ color: 0xfef3c7 });
    const taillightMat = makeBasicMat({ color: 0xdc2626 });

    // Butted non-overlapping chassis sections: hood [-2.05..-0.70], center [-0.70..0.85], trunk [0.85..2.05]
    addBox(1.86, 0.62, 1.35, 0, 0.52, -1.375, navyMat, { parent: cruiser });
    addBox(1.86, 0.62, 1.55, 0, 0.52, 0.075, whiteDoorMat, { parent: cruiser });
    addBox(1.86, 0.62, 1.2, 0, 0.52, 1.45, navyMat, { parent: cruiser });

    // Stacked cabin glass & white roof cap (zero internal Z-fight!)
    addBox(1.56, 0.42, 1.55, 0, 1.04, 0.1, glassMat, { parent: cruiser });
    addBox(1.58, 0.08, 1.5, 0, 1.29, 0.1, whiteDoorMat, { parent: cruiser });

    // Lower front bumper + exposed headlights above bumper + flush rear taillights
    addBox(1.92, 0.24, 0.14, 0, 0.34, -2.12, darkSteelMat, { parent: cruiser });
    addBox(0.36, 0.16, 0.05, -0.62, 0.62, -2.075, headlightMat, { parent: cruiser });
    addBox(0.36, 0.16, 0.05, 0.62, 0.62, -2.075, headlightMat, { parent: cruiser });
    addBox(0.42, 0.16, 0.05, -0.62, 0.62, 2.075, taillightMat, { parent: cruiser });
    addBox(0.42, 0.16, 0.05, 0.62, 0.62, 2.075, taillightMat, { parent: cruiser });

    const wheelGeo = new THREE.CylinderGeometry(0.33, 0.33, 0.22, 10);
    wheelGeo.rotateZ(Math.PI * 0.5);
    for (const [wx, wz] of [
      [-0.96, -1.28],
      [0.96, -1.28],
      [-0.96, 1.28],
      [0.96, 1.28],
    ]) {
      const wMesh = new THREE.Mesh(wheelGeo, tireMat);
      wMesh.position.set(wx, 0.33, wz);
      cruiser.add(wMesh);
    }

    // Stacked Roof Lightbar (above roof top y = 1.33)
    const barBase = addBox(1.24, 0.08, 0.28, 0, 1.37, 0.1, darkSteelMat, { parent: cruiser });
    barBase.name = "lightbar_base";

    const redMat = makeBasicMat({ color: 0xff1e2d });
    const blueMat = makeBasicMat({ color: 0x2563eb });
    addBox(0.48, 0.13, 0.24, -0.34, 1.475, 0.1, redMat, { parent: cruiser });
    addBox(0.48, 0.13, 0.24, 0.34, 1.475, 0.1, blueMat, { parent: cruiser });

    worldGroup.add(cruiser);
    return { cruiser, redMat, blueMat };
  }

  const cruiserWest = buildPoliceCruiser(-4.45, 19.7, 0.34);
  addCollider(-5.95, -2.95, 0, 1.75, 17.85, 21.55, "cruiser_west");

  const cruiserEast = buildPoliceCruiser(4.55, 18.7, -0.44);
  addCollider(3.0, 6.1, 0, 1.75, 16.85, 20.55, "cruiser_east");

  // Room-bounded cruiser lightbars (distance = 5.85 stops strictly at z >= 13.85 outside the z=13.75 Lobby inner wall!)
  const cruiserLight1 = new THREE.PointLight(0xff1e38, 4.4, 5.85, 1.45);
  cruiserLight1.position.set(-4.5, 1.95, 20.1);
  worldGroup.add(cruiserLight1);

  const cruiserLight2 = new THREE.PointLight(0x2563eb, 4.4, 5.85, 1.45);
  cruiserLight2.position.set(4.55, 1.95, 19.75);
  worldGroup.add(cruiserLight2);

  // Inspectable Police Cruiser Radio with 360° icon callout!
  const radioGroup = new THREE.Group();
  radioGroup.position.set(-2.35, 0, 20.35);
  addBox(0.62, 0.98, 0.56, 0, 0.49, 0, darkSteelMat, { parent: radioGroup, collide: false });
  const radioBody = addBox(0.44, 0.24, 0.32, 0, 1.1, 0, brushedSteelMat, { parent: radioGroup });
  const radioLedMat = makeBasicMat({ color: 0x38bdf8 });
  addBox(0.28, 0.1, 0.03, 0, 1.11, 0.175, radioLedMat, { parent: radioGroup });
  addBox(0.03, 0.48, 0.03, 0.16, 1.46, -0.08, brushedSteelMat, { parent: radioGroup });
  const radioCallout = attachDiegeticCallout(radioGroup, {
    icon: "clue",
    title: "POLICE RADIO",
    subtitle: "[E] LISTEN",
    bg: "rgba(8, 26, 40, 0.94)",
    accent: "#38bdf8",
    y: 1.92,
    isClue: true,
  });
  worldGroup.add(radioGroup);
  addCollider(-2.68, -2.02, 0, 1.25, 20.05, 20.65, "cruiser_radio_crate");

  registerInteractable({
    id: "clue_cruiser_radio",
    type: "clue",
    title: "Cruiser Radio: Day-1 Trial Emergency",
    subtitle: "OUTSIDE PRECINCT 04",
    prompt: "Listen to Police Cruiser Radio",
    position: new THREE.Vector3(-2.35, 1.1, 20.35),
    mesh: radioBody,
    callout: radioCallout,
    radius: 2.35,
    summary:
      "An experimental drug trial went sideways inside Precinct 04, and a buggy radar script mistook 938 visit rows for 938 monsters.",
    lines: [
      "<strong>HR Voicemail (08:55 AM):</strong> <em>“Welcome to Day 1, Intern Keon Lennedy! Grab a coffee and report inside to meet the clinical trial data team.”</em>",
      "<strong>Quarantine Dispatch (09:04 AM):</strong> <em>“Trial emergency! Side effects turned part of the ward violent, and a buggy radar script read <strong>938 check-in rows</strong> as 938 infected hosts – take the Armory Dart Gun and fix the West Wing Radar Console!”</em>",
    ],
  });

  // Outdoor Rain Particle Streaks
  const MAX_RAIN_DROPS = 420;
  let activeRainDrops = MAX_RAIN_DROPS;
  const rainPositions = new Float32Array(MAX_RAIN_DROPS * 6);
  const rainSeeds = new Float32Array(MAX_RAIN_DROPS * 3);
  for (let i = 0; i < MAX_RAIN_DROPS; i += 1) {
    const rx = (Math.random() - 0.5) * 19.6;
    const ry = Math.random() * 10.5;
    const rz = 14.5 + Math.random() * 11.4;
    rainSeeds[i * 3] = rx;
    rainSeeds[i * 3 + 1] = ry;
    rainSeeds[i * 3 + 2] = rz;

    const base = i * 6;
    rainPositions[base] = rx;
    rainPositions[base + 1] = ry;
    rainPositions[base + 2] = rz;
    rainPositions[base + 3] = rx - 0.06;
    rainPositions[base + 4] = ry - 0.52;
    rainPositions[base + 5] = rz + 0.04;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPositions, 3));
  const rainMat = new THREE.LineBasicMaterial({
    color: 0x93c5fd,
    transparent: true,
    opacity: 0.42,
  });
  worldGroup.add(new THREE.LineSegments(rainGeo, rainMat));

  // =========================================================================
  // ZONE 1 – PRECINCT MAIN LOBBY & ARMORY DESK (x: -6.75..6.75, z: -4.75..13.75)
  // =========================================================================
  // Non-overlapping Lobby Floor (x: -6.75..6.75, z: -5.0..14.0) + East/West Archway Thresholds
  addBox(13.5, 0.3, 19.0, 0, -0.15, 4.5, lobbyFloorMat, { name: "lobby_floor" });
  addBox(0.5, 0.3, 3.4, 7.0, -0.15, 4.0, lobbyFloorMat, { name: "east_arch_threshold" });
  addBox(0.5, 0.3, 3.4, -7.0, -0.15, 4.0, lobbyFloorMat, { name: "west_arch_threshold" });
  addBox(13.5, 0.3, 18.5, 0, 3.95, 4.5, ceilingMat, { name: "lobby_ceiling" });

  // East Lobby Wall (x: 6.75..7.25) with East Archway z: 2.3..5.7, y: 0..3.0
  addBox(0.5, 3.8, 8.05, 7.0, 1.9, 9.725, lobbyWallMat, { collide: true, colliderId: "lobby_east_north" });
  addBox(0.5, 3.8, 7.05, 7.0, 1.9, -1.225, lobbyWallMat, { collide: true, colliderId: "lobby_east_south" });
  addBox(0.5, 0.8, 3.4, 7.0, 3.4, 4.0, lobbyWallMat, { collide: true, colliderId: "lobby_east_lintel" });

  // West Lobby Wall (x: -7.25..-6.75) with West Archway z: 2.3..5.7, y: 0..3.0
  addBox(0.5, 3.8, 8.05, -7.0, 1.9, 9.725, lobbyWallMat, { collide: true, colliderId: "lobby_west_north" });
  addBox(0.5, 3.8, 7.05, -7.0, 1.9, -1.225, lobbyWallMat, { collide: true, colliderId: "lobby_west_south" });
  addBox(0.5, 0.8, 3.4, -7.0, 3.4, 4.0, lobbyWallMat, { collide: true, colliderId: "lobby_west_lintel" });

  // Physical Sliding Steel Security Gates blocking East & West Archways until Armory Dart Gun is equipped
  const ep1EastLobbyGate = addBox(0.16, 2.92, 3.32, 7.0, 1.48, 4.0, darkSteelMat, {
    name: "ep1_east_lobby_gate",
  });
  const ep1EastGateCol = addCollider(6.75, 7.25, 0, 2.96, 2.3, 5.7, "ep1_east_gate_col", true);

  const ep1WestLobbyGate = addBox(0.16, 2.92, 3.32, -7.0, 1.48, 4.0, darkSteelMat, {
    name: "ep1_west_lobby_gate",
  });
  const ep1WestGateCol = addCollider(-7.25, -6.75, 0, 2.96, 2.3, 5.7, "ep1_west_gate_col", true);

  const lobbyGateLockedTex = signBuilder(
    "LOCKED - EQUIP ARMORY DART GUN FIRST",
    "TAKE DART GUN AT RECEPTION DESK",
    { style: "led_matrix", accent: "#d64045", width: 896, height: 256 }
  );
  const lobbyGateOpenTex = signBuilder(
    "WING UNLOCKED",
    "SECURITY GATE OPEN – PROCEED",
    { style: "led_matrix", accent: "#52b788", width: 896, height: 256 }
  );
  preloadTextures.push(lobbyGateLockedTex, lobbyGateOpenTex);

  const eastGateSign = addSign(
    1.75,
    0.44,
    6.71,
    2.25,
    6.75,
    -Math.PI * 0.5,
    "LOCKED - EQUIP ARMORY DART GUN FIRST",
    "TAKE DART GUN AT RECEPTION DESK",
    { style: "led_matrix", accent: "#d64045", thin: true, noHood: true }
  );
  eastGateSign.setTexture(lobbyGateLockedTex);

  const westGateSign = addSign(
    1.75,
    0.44,
    -6.71,
    2.25,
    6.75,
    Math.PI * 0.5,
    "LOCKED - EQUIP ARMORY DART GUN FIRST",
    "TAKE DART GUN AT RECEPTION DESK",
    { style: "led_matrix", accent: "#d64045", thin: true, noHood: true }
  );
  westGateSign.setTexture(lobbyGateLockedTex);

  let playerArmedGatesOpen = false;
  let lobbyGateAnim = 0;

  // Rear Morgue Blast Door Wall (z: -5.25..-4.75) spanning x: -7.25..+7.25 with opening x: -1.8..1.8, y: 0..2.35
  addBox(5.45, 3.8, 0.5, -4.525, 1.9, -5.0, lobbyWallMat, { collide: true, colliderId: "lobby_rear_west" });
  addBox(5.45, 3.8, 0.5, 4.525, 1.9, -5.0, lobbyWallMat, { collide: true, colliderId: "lobby_rear_east" });
  addBox(3.6, 1.45, 0.5, 0, 3.075, -5.0, lobbyWallMat, { collide: true, colliderId: "lobby_rear_header" });

  // Structural Lobby Pillars & Ceiling Lamps (lamps mounted 0.04m below ceiling y=3.80 -> zero coplanarity!)
  for (const [px, pz] of [
    [-4.8, 8.2],
    [4.8, 8.2],
    [-4.8, -0.8],
    [4.8, -0.8],
  ]) {
    addBox(0.7, 3.8, 0.7, px, 1.9, pz, sidewalkMat, { collide: true });
  }
  for (const lz of [10.8, 4.8, -1.2]) {
    addBox(1.8, 0.08, 0.65, 0, 3.74, lz, lampPanelMat);
  }

  const lobbyArmoryLight = new THREE.PointLight(0xfff1d6, 3.8, 9.2, 1.35);
  lobbyArmoryLight.position.set(2.2, 3.1, 9.2);
  worldGroup.add(lobbyArmoryLight);

  const lobbyCenterLight = new THREE.PointLight(0xdbeafe, 3.0, 8.6, 1.35);
  lobbyCenterLight.position.set(-1.2, 3.15, 3.2);
  worldGroup.add(lobbyCenterLight);

  // Overturned Waiting Benches
  addBox(2.2, 0.55, 0.72, -3.1, 0.275, 10.1, woodDeskMat, { rotY: 0.22, collide: true });
  addBox(2.2, 0.62, 0.52, -2.9, 0.34, 1.2, woodDeskMat, { rotY: -0.35, rotZ: 1.15, collide: true });

  // Blood trails on Lobby floor (polygonOffset floor planes – zero Z-fighting!)
  const bloodSpots = [
    [0.2, 6.6, 1.1, 0.8, 0.1],
    [1.8, 5.6, 1.5, 0.5, -0.35],
    [4.0, 4.6, 1.9, 0.45, -0.22],
    [6.1, 4.1, 1.6, 0.48, -0.05],
    [-1.6, 5.5, 1.5, 0.5, 0.38],
    [-3.9, 4.5, 1.9, 0.44, 0.2],
    [-6.0, 4.0, 1.6, 0.48, 0.04],
  ];
  for (const [bx, bz, bw, bd, rot] of bloodSpots) {
    addFloorDecal(bw, bd, bx, 0.015, bz, rot, bloodMat);
  }

  // Directional Signs in Lobby (proud of inner walls x = ±6.75)
  addSign(
    3.6,
    0.66,
    6.71,
    3.28,
    4.0,
    -Math.PI * 0.5,
    "EAST CELLS →",
    "HOLDING & PATIENTS",
    { style: "precinct_enamel" }
  );
  addSign(
    3.6,
    0.66,
    -6.71,
    3.28,
    4.0,
    Math.PI * 0.5,
    "← WEST WING",
    "RADAR CONSOLE",
    { style: "precinct_enamel" }
  );

  // Reception & Glowing Armory Desk (strictly stacked non-overlapping counter + top + case + props!)
  addBox(2.3, 0.94, 1.15, 3.05, 0.47, 9.65, woodDeskMat, { collide: true, colliderId: "armory_counter" });
  addBox(2.38, 0.08, 1.24, 3.05, 0.98, 9.65, darkSteelMat);

  const armoryPickupVisual = new THREE.Group();
  armoryPickupVisual.position.set(2.8, 1.02, 9.5);
  addBox(0.76, 0.06, 0.46, 0, 0.03, 0, darkSteelMat, { parent: armoryPickupVisual });
  addBox(0.68, 0.02, 0.38, 0, 0.07, 0, cyanGlowMat, { parent: armoryPickupVisual });
  // Pistol silhouette stacked cleanly above liner y=0.08
  addBox(0.36, 0.075, 0.09, 0.0, 0.125, 0, brushedSteelMat, { rotY: 0.18, parent: armoryPickupVisual });
  addBox(0.18, 0.038, 0.065, 0.02, 0.18, 0, cyanGlowMat, { rotY: 0.18, parent: armoryPickupVisual });
  const armoryCallout = attachDiegeticCallout(armoryPickupVisual, {
    icon: "gun",
    title: "TRANQUILIZER DART GUN",
    subtitle: "[E] EQUIP (+8 DARTS)",
    bg: "rgba(6, 28, 38, 0.95)",
    accent: "#22d3ee",
    y: 0.72,
    scaleW: 1.24,
    scaleH: 0.35,
    ringColor: 0x22d3ee,
    ringInner: 0.36,
    ringOuter: 0.45,
    ringY: 0.006,
  });
  worldGroup.add(armoryPickupVisual);

  const armoryHitProxy = addBox(0.9, 0.65, 0.75, 2.8, 1.18, 9.5, new THREE.MeshBasicMaterial({ visible: false }));

  registerInteractable({
    id: "armory_rack",
    type: "pickup_gun",
    title: "Tranquilizer Dart Gun (+8 Darts)",
    subtitle: "Precinct Armory",
    prompt: "Take Tranquilizer Dart Gun (+8 Darts)",
    position: new THREE.Vector3(2.8, 1.0, 9.5),
    mesh: armoryHitProxy,
    pickupVisual: armoryPickupVisual,
    callout: armoryCallout,
    radius: 2.5,
    amount: 8,
    summary: "Equipped Tranquilizer Dart Gun (+8 Darts).",
    lines: ["Aim for headshots (1-dart sedation) or rupture Cryo Tanks + [F] Kick!"],
  });

  // Unified Single-Box Military Radar Wall Board (y: 2.66..3.74, z: -4.72..-4.68 – zero Z-fight, proud of z=-4.75!)
  const radarRedTex = signBuilder(
    "AIR STRIKE LOCKED: 938 HOSTS",
    "FIX RADAR IN WEST WING ←",
    { style: "led_matrix", accent: "#d64045", width: 960, height: 256 }
  );
  const radarGreenTex = signBuilder(
    "240 PATIENTS VERIFIED – STRIKE ABORTED",
    "MORGUE STAIRS OPEN ↓",
    { style: "led_matrix", accent: "#52b788", width: 960, height: 256 }
  );
  preloadTextures.push(radarRedTex, radarGreenTex);

  const radarBoardMat = makeSignMat({ map: radarRedTex }, true);
  const radarBoardMesh = new THREE.Mesh(
    new THREE.BoxGeometry(5.4, 1.08, 0.04, 3, 1, 1),
    [
      sharedSignFrameMat,
      sharedSignFrameMat,
      sharedSignFrameMat,
      sharedSignFrameMat,
      radarBoardMat,
      sharedSignFrameMat,
    ]
  );
  radarBoardMesh.position.set(0, 3.2, -4.7);
  worldGroup.add(radarBoardMesh);

  const radarAlarmLight = new THREE.PointLight(0xef4444, 3.4, 5.2, 1.55);
  radarAlarmLight.position.set(0, 2.55, -3.75);
  worldGroup.add(radarAlarmLight);

  // Morgue Stairwell Blast Doors (each door leaf owns its hazard band so they slide open TOGETHER!)
  function buildBlastDoorLeaf(initX) {
    const leaf = new THREE.Group();
    leaf.position.set(initX, 0, -5.0);
    addBox(1.76, 1.0, 0.2, 0, 0.52, 0, darkSteelMat, { parent: leaf });
    addBox(1.76, 0.24, 0.2, 0, 1.15, 0, hazardMat, { parent: leaf });
    addBox(1.76, 1.05, 0.2, 0, 1.815, 0, darkSteelMat, { parent: leaf });
    worldGroup.add(leaf);
    return leaf;
  }
  const morgueDoorLeft = buildBlastDoorLeaf(-0.9);
  const morgueDoorRight = buildBlastDoorLeaf(0.9);

  const morgueBlastDoorCollider = addCollider(-1.85, 1.85, -0.2, 2.45, -5.28, -4.72, "morgue_blast_door", true);

  // Morgue Door Sign placed at y = 2.45 (thin: true -> y: 2.27..2.63 – clears 2.35m doorway camera AND radarBoard bottom 2.66!)
  const morgueStatusLockedTex = signBuilder(
    "BASEMENT MORGUE LOCKED",
    "PATCH RADAR IN WEST WING ←",
    { style: "led_matrix", accent: "#d64045", width: 896, height: 256 }
  );
  const morgueStatusOpenTex = signBuilder(
    "BASEMENT MORGUE UNLOCKED ↓",
    "DESCEND STAIRS TO AUTOPSY BAY",
    { style: "led_matrix", accent: "#52b788", width: 896, height: 256 }
  );
  preloadTextures.push(morgueStatusLockedTex, morgueStatusOpenTex);

  const morgueDoorSign = addSign(
    3.3,
    0.36,
    0,
    2.45,
    -4.71,
    0,
    "BASEMENT MORGUE LOCKED",
    "PATCH RADAR IN WEST WING ←",
    { style: "led_matrix", accent: "#d64045", thin: true, noHood: true }
  );
  morgueDoorSign.setTexture(morgueStatusLockedTex);

  let morgueUnlocked = false;
  let morgueDoorAnim = 0;

  // =========================================================================
  // ZONE 2 – EAST HOLDING CELLS & TURNSTILE (x: 7.25..18.75, z: -3.75..9.75)
  // =========================================================================
  addBox(11.5, 0.3, 13.5, 13.0, -0.15, 3.0, wingFloorMat, { name: "east_floor" });
  addBox(11.5, 0.3, 13.5, 13.0, 3.75, 3.0, ceilingMat, { name: "east_ceiling" });

  // Non-overlapping outer walls of East Wing
  addBox(12.0, 3.6, 0.5, 13.25, 1.8, 10.0, cellWallMat, { collide: true, colliderId: "east_wall_north" });
  addBox(12.0, 3.6, 0.5, 13.25, 1.8, -4.0, cellWallMat, { collide: true, colliderId: "east_wall_south" });
  addBox(0.5, 3.6, 13.5, 19.0, 1.8, 3.0, cellWallMat, { collide: true, colliderId: "east_wall_far" });

  addSign(
    2.9,
    0.52,
    7.29,
    3.22,
    4.0,
    Math.PI * 0.5,
    "← MAIN LOBBY",
    "WEST WING & MORGUE STAIRS",
    { style: "precinct_enamel" }
  );

  const eastTubeMesh = addBox(2.4, 0.08, 0.24, 13.3, 3.53, 3.0, makeBasicMat({ color: 0xe0f2fe }));
  // Room-bounded East Cellblock light (13.3 - 6.2 = 7.1 -> zero flicker bleed through x=7.0 wall into Main Lobby!)
  const eastFlickerLight = new THREE.PointLight(0xdbeafe, 3.6, 6.2, 1.45);
  eastFlickerLight.position.set(13.3, 3.15, 3.0);
  worldGroup.add(eastFlickerLight);

  // Forensic Clue #1: Turnstile Counter (SUBJ-003 has all 4 check-in rows Day0|Wk4|Wk12|Wk24!)
  const turnstileGroup = new THREE.Group();
  turnstileGroup.position.set(9.5, 0, 5.5);
  addBox(1.18, 0.84, 0.64, 0, 0.42, 0, brushedSteelMat, { parent: turnstileGroup });
  addBox(0.68, 0.07, 0.07, 0.88, 0.62, 0.14, darkSteelMat, { rotZ: -0.32, parent: turnstileGroup });
  addBox(0.68, 0.07, 0.07, 0.88, 0.42, -0.1, darkSteelMat, { rotY: 0.28, parent: turnstileGroup });
  addBox(0.12, 0.1, 0.1, -0.08, 0.89, 0.04, darkSteelMat, { parent: turnstileGroup });

  const turnstileTex = signBuilder(
    "SWIPES: 0938 // UNIQUE IDs: 240",
    "SUBJ-003: Day0 | Wk4 | Wk12 | Wk24",
    { style: "lcd_counter", accent: "#52b788" }
  );
  preloadTextures.push(turnstileTex);
  const turnstileFaceMat = makeSignMat({ map: turnstileTex }, true);
  const turnstileScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.34, 0.08),
    [
      sharedSignFrameMat,
      sharedSignFrameMat,
      sharedSignFrameMat,
      sharedSignFrameMat,
      turnstileFaceMat,
      sharedSignFrameMat,
    ]
  );
  turnstileScreen.position.set(-0.08, 1.11, 0.04);
  turnstileGroup.add(turnstileScreen);

  const turnstileCallout = attachDiegeticCallout(turnstileGroup, {
    icon: "clue",
    title: "TURNSTILE LOG",
    subtitle: "[E] INSPECT",
    bg: "rgba(8, 30, 46, 0.94)",
    accent: "#38bdf8",
    y: 1.62,
    isClue: true,
  });
  worldGroup.add(turnstileGroup);
  addCollider(8.88, 10.12, 0, 1.25, 5.14, 5.86, "turnstile_clue_box");

  registerInteractable({
    id: "clue_turnstile",
    type: "clue",
    stampSlot: 1,
    stampId: 1,
    title: "Clinic Turnstile Log: 938 Visits vs. 240 People",
    subtitle: "FIELD NOTE #1 · PEOPLE VS. ROWS",
    prompt: "Inspect Turnstile Counter",
    position: new THREE.Vector3(9.42, 1.11, 5.54),
    facingNormal: { x: 0, z: 1 },
    strictScreenView: true,
    mesh: turnstileScreen,
    callout: turnstileCallout,
    radius: 2.4,
    summary: "938 total visit swipes came from 240 unique patients (e.g. SUBJ-003 checked in 4 times).",
    lines: [
      "The entrance gate recorded <strong>938 check-in swipes</strong> because each patient came back for multiple blood draws – for example, <code>SUBJ-003</code> has 4 rows (<code>Day0</code>, <code>Week4</code>, <code>Week12</code>, <code>Week24</code>).",
      "<strong>Takeaway:</strong> One row in <code>visits.csv</code> is one clinic visit, not one person. Always count unique <code>subject_id</code> values (<strong>240 patients</strong>)!",
    ],
    onInteract(ctx) {
      ctx?.unlockConceptStamp?.(1, "938 check-in rows = 240 unique patients");
    },
  });

  // Non-overlapping Steel Prison Cell Bars
  function buildCellBarSection(x1, x2, zPos, height = 3.55) {
    const minX = Math.min(x1, x2);
    const maxX = Math.min(18.68, Math.max(x1, x2));
    const span = Math.max(0.4, maxX - minX);
    addBox(span, 0.12, 0.12, minX + span * 0.5, height - 0.07, zPos, darkSteelMat);
    addBox(span, 0.1, 0.12, minX + span * 0.5, 1.75, zPos, darkSteelMat);
    const barH = height - 0.14;
    const count = Math.max(2, Math.floor(span / 0.28));
    for (let i = 0; i <= count; i += 1) {
      const bx = minX + (span * i) / count;
      // Split vertical bar around middle cross-rail so bars never Z-fight rails
      addBox(0.055, 1.69, 0.055, bx, 0.845, zPos, darkSteelMat);
      addBox(0.055, barH - 1.81, 0.055, bx, 1.8 + (barH - 1.81) * 0.5, zPos, darkSteelMat);
    }
  }

  // North-East Holding Cell #1 (OPEN cell housing Survivor SUBJ-121 at (16.2, 0, 7.2))
  addBox(0.32, 3.6, 4.5, 14.0, 1.8, 7.5, cellWallMat, { collide: true, colliderId: "cell1_west_wall" });
  buildCellBarSection(16.55, 18.68, 5.2, 3.55);
  addCollider(16.5, 18.85, 0, 3.55, 5.08, 5.32, "cell1_bars_right");
  buildCellBarSection(16.45, 18.1, 4.92, 3.4);
  addBox(0.95, 0.52, 2.2, 18.15, 0.26, 7.9, darkSteelMat, { collide: true, colliderId: "cell1_bunk" });
  addSign(
    2.1,
    0.45,
    16.3,
    2.35,
    9.71,
    Math.PI,
    "CELL 01 // SUBJ-121 (SITE-C)",
    "EUROPEAN LAB EXPORT (mmol/mol)",
    { style: "steel_plaque" }
  );

  // South-East Holding Cell #2 (+5 Serum Darts)
  addBox(0.32, 3.6, 4.2, 14.0, 1.8, -1.65, cellWallMat, { collide: true, colliderId: "cell2_west_wall" });
  buildCellBarSection(16.6, 18.68, 0.45, 3.55);
  addCollider(16.55, 18.85, 0, 3.55, 0.33, 0.57, "cell2_bars_right");
  addBox(1.1, 0.86, 0.7, 16.5, 0.43, -1.8, darkSteelMat, { collide: true, colliderId: "cell2_ammo_shelf" });

  const eastAmmoVisual = new THREE.Group();
  eastAmmoVisual.position.set(16.5, 0.86, -1.8);
  addBox(0.44, 0.18, 0.3, 0, 0.09, 0, darkSteelMat, { parent: eastAmmoVisual });
  addBox(0.38, 0.05, 0.22, 0, 0.205, 0, cyanGlowMat, { parent: eastAmmoVisual });
  const eastAmmoCallout = attachDiegeticCallout(eastAmmoVisual, {
    icon: "ammo",
    title: "SERUM DARTS +5",
    subtitle: "[E] TAKE AMMO",
    bg: "rgba(6, 28, 38, 0.94)",
    accent: "#22d3ee",
    y: 0.62,
    ringColor: 0x22d3ee,
    ringInner: 0.22,
    ringOuter: 0.3,
  });
  worldGroup.add(eastAmmoVisual);

  const eastAmmoHit = addBox(0.65, 0.5, 0.55, 16.5, 1.0, -1.8, new THREE.MeshBasicMaterial({ visible: false }));

  registerInteractable({
    id: "ammo_east_cells",
    type: "pickup_ammo",
    title: "Pneumatic Serum Darts (+5)",
    prompt: "Take +5 Serum Darts",
    position: new THREE.Vector3(16.5, 0.9, -1.8),
    mesh: eastAmmoHit,
    pickupVisual: eastAmmoVisual,
    callout: eastAmmoCallout,
    radius: 2.3,
    amount: 5,
    summary: "Sealed pack of 5 calibrated tranquilizer serum darts.",
  });

  // Optional Precinct Secret: Unified Boarded Secret Archive Door ([F] Kick) -> Hidden Forensic Brass Badge (ep1_secret_relic, +250 PTS)
  const goldRelicMat = makeStdMat({ color: 0xfacc15, roughness: 0.22, metalness: 0.86 });
  const secretRelicGroup = new THREE.Group();
  secretRelicGroup.position.set(11.4, 0.70, -3.47);
  secretRelicGroup.visible = false;
  const relicBadgeOct = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), goldRelicMat);
  const relicBadgeBase = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 0.08, 10), darkSteelMat);
  relicBadgeBase.position.y = -0.21;
  secretRelicGroup.add(relicBadgeOct, relicBadgeBase);
  worldGroup.add(secretRelicGroup);
  prewarmObjects.push(secretRelicGroup);

  const secretRelicCallout = attachDiegeticCallout(secretRelicGroup, {
    icon: "secret",
    title: "SECRET: PRECINCT 04 BADGE",
    subtitle: "[E] CLAIM (+250 PTS)",
    bg: "rgba(30, 20, 4, 0.95)",
    accent: "#facc15",
    fg: "#fef9c3",
    y: 0.44,
    scaleW: 1.22,
  });

  const ep1SecretRelic = registerInteractable({
    id: "ep1_secret_relic",
    type: "pickup_relic",
    title: "1998 Trial Inspector Brass Badge",
    subtitle: "SECRET ARCHIVE FIND (+250 PTS)",
    prompt: "Claim Secret Relic: 1998 Trial Inspector Badge (+250 PTS)",
    position: new THREE.Vector3(11.4, 0.72, -3.47),
    mesh: secretRelicGroup,
    pickupVisual: secretRelicGroup,
    callout: secretRelicCallout,
    pointsBonus: 250,
    stampSlot: 2,
    stampId: 2,
    enabled: false,
    radius: 2.55,
    lines: [
      "<strong>Hidden Dropout Log:</strong> Patient <code>SUBJ-001</code> stopped coming to the clinic after Week 12 because of early side effects from the experimental drug.",
      "<strong>Takeaway:</strong> If you only look at patients who finished Week 24, your report hides everyone who dropped out early!",
    ],
  });

  const secretLockerRoot = new THREE.Group();
  secretLockerRoot.position.set(11.4, 0, -3.18);
  worldGroup.add(secretLockerRoot);

  const { intactVisual: intactLocker, rubbleGroup: breachedLockerDoor } = buildUnifiedSecretDoor(
    {
      addBox,
      addSign,
      makeMat,
      makeBasicMat,
      resolveTex: (keys, rx, ry, bg, acc) => resolveRepeatedTexture(textures, keys, rx, ry, bg, acc),
    },
    {
      parentGroup: secretLockerRoot,
      kind: "alcove",
      span: 1.84,
      h: 2.48,
      headerTitle: "SECRET ARCHIVE // SEALED",
      headerSub: "[F] KICK BARRICADE TO BREACH",
      sealTitle: "HIDDEN STASH",
      sealSub: "PRESS [F] KICK",
    }
  );
  prewarmObjects.push(breachedLockerDoor);

  const secretLockerCol = addCollider(10.48, 12.32, 0, 2.48, -3.68, -2.92, "ep1_secret_locker_col", true);
  const secretLockerCallout = attachDiegeticCallout(intactLocker, {
    icon: "secret",
    title: "SEALED SECRET DOOR",
    subtitle: "[F] KICK TO BREACH",
    bg: "rgba(32, 18, 5, 0.94)",
    accent: "#fbbf24",
    fg: "#fef3c7",
    y: 1.52,
    offsetZ: 0.22,
  });

  let ep1LockerBreached = false;
  const ep1SecretLockerItem = registerInteractable({
    id: "ep1_secret_locker",
    type: "breakable_secret",
    title: "Sealed Secret Archive Door",
    prompt: "Kick Secret Barricade",
    position: new THREE.Vector3(11.4, 1.15, -2.95),
    mesh: intactLocker,
    pickupVisual: intactLocker,
    callout: secretLockerCallout,
    radius: 2.65,
    visorReadout: {
      title: "SEALED SECRET ARCHIVE",
      badge: "HIDDEN SECRET",
      status: "Warm golden light leaks behind boarded planks! Press [F] to kick open.",
      lines: ["Boarded secret stash detected – press [F] Kick (or [E]) to breach for +250 PTS Relic!"],
      hint: "Press [F] Kick to breach!",
    },
  });

  function triggerEp1SecretBreach() {
    if (ep1LockerBreached) return false;
    ep1LockerBreached = true;
    secretLockerCol.enabled = false;
    ep1SecretLockerItem.consume();
    breachedLockerDoor.visible = true;
    ep1SecretRelic.enabled = true;
    ep1SecretRelic.active = true;
    secretRelicGroup.visible = true;
    return true;
  }
  ep1SecretLockerItem.triggerBreach = triggerEp1SecretBreach;
  kickTargets.push({
    id: "ep1_secret_locker",
    position: new THREE.Vector3(11.4, 1.05, -2.98),
    radius: 2.85,
    isBreached: () => ep1LockerBreached,
    triggerBreach: triggerEp1SecretBreach,
  });

  // =========================================================================
  // ZONE 3 – WEST RECORDS BULLPEN & DISPATCH RADAR (x: -18.75..-7.25, z: -4.75..9.75)
  // =========================================================================
  addBox(11.5, 0.3, 14.5, -13.0, -0.15, 2.5, wingFloorMat, { name: "west_floor" });
  addBox(11.5, 0.3, 14.5, -13.0, 3.75, 2.5, ceilingMat, { name: "west_ceiling" });

  // Non-overlapping outer perimeter walls of West Wing
  addBox(12.0, 3.6, 0.5, -13.25, 1.8, 10.0, lobbyWallMat, { collide: true, colliderId: "west_wall_north" });
  // South wall of the West Wing with a hidden 1.8m service-door opening at x = -16.9 (door slab + UV marks built below)
  const hiddenWallMat = (w, h) =>
    makeMat({
      map: resolveRepeatedTexture(textures, ["plasterWall", "wall"], (w / 12) * 6, (h / 3.6) * 2, "#4c5563", "#323944"),
      color: 0xb0bac6,
    });
  addBox(1.45, 3.6, 0.5, -18.525, 1.8, -5.0, hiddenWallMat(1.45, 3.6), { collide: true, colliderId: "west_wall_south_a" });
  addBox(8.75, 3.6, 0.5, -11.625, 1.8, -5.0, hiddenWallMat(8.75, 3.6), { collide: true, colliderId: "west_wall_south_b" });
  addBox(1.8, 1.2, 0.5, -16.9, 3.0, -5.0, hiddenWallMat(1.8, 1.2), { collide: true, colliderId: "west_wall_south_lintel" });
  addBox(0.5, 3.6, 14.5, -19.0, 1.8, 2.5, lobbyWallMat, { collide: true, colliderId: "west_wall_far" });

  addSign(
    2.9,
    0.52,
    -7.29,
    3.22,
    4.0,
    -Math.PI * 0.5,
    "MAIN LOBBY →",
    "RETURN AFTER PATCHING RADAR",
    { style: "precinct_enamel" }
  );

  const westMainLight = new THREE.PointLight(0xe2e8f0, 3.5, 6.2, 1.45);
  westMainLight.position.set(-13.3, 3.15, 3.4);
  worldGroup.add(westMainLight);
  addBox(2.2, 0.08, 0.55, -13.3, 3.53, 3.4, lampPanelMat);

  // Non-overlapping Desk Cubicle Islands (divider stacked ON TOP of desk y = 0.78..1.16!)
  function buildCubicleIsland(cx, cz, idPrefix) {
    addBox(2.3, 0.78, 1.5, cx, 0.39, cz, woodDeskMat, { collide: true, colliderId: `${idPrefix}_desk` });
    addBox(2.3, 0.38, 0.1, cx, 0.97, cz, darkSteelMat);
    addBox(0.42, 0.32, 0.28, cx - 0.55, 0.94, cz + 0.42, brushedSteelMat);
    addBox(0.42, 0.32, 0.28, cx + 0.55, 0.94, cz - 0.42, brushedSteelMat);
  }
  buildCubicleIsland(-11.6, 2.3, "bullpen_cubicle_north");
  buildCubicleIsland(-11.6, -1.4, "bullpen_cubicle_south");

  // Evidence Board on North Bullpen Wall (facing -Z into the room with rotY = Math.PI + corkboard visual!)
  addBox(2.75, 1.35, 0.05, -9.1, 1.48, 9.71, corkBoardMat);
  const sourcesBoardSign = addSign(
    2.5,
    0.44,
    -9.1,
    2.44,
    9.71,
    Math.PI,
    "TRIAL RECORDS BOARD",
    "MATCHING PATIENT IDs",
    { style: "wood_header", frameless: true }
  );
  registerInteractable({
    id: "clue_sources",
    type: "clue",
    stampSlot: 3,
    stampId: 3,
    title: "Trial Records Board: Where the Data Lives",
    subtitle: "FIELD NOTE #2 · DATA SOURCES",
    prompt: "Read Trial Records Board",
    position: new THREE.Vector3(-9.1, 1.5, 9.55),
    mesh: sourcesBoardSign.face,
    radius: 2.5,
    summary: "Trial records span patient profiles, clinic visits, lab tests, and protocol rules – always match subject_id carefully.",
    lines: [
      "This drug trial tracks patients across several files: patient profiles (<code>subjects.csv</code>), clinic check-ins (<code>visits.csv</code>), side-effect reports, and the written PDF rulebook.",
      "<strong>Takeaway:</strong> Before combining two files, verify that <code>subject_id</code> points to the exact same person on both sides.",
    ],
    onInteract(ctx) {
      ctx?.unlockConceptStamp?.(3, "Patient Data Privacy & Matching IDs");
    },
  });

  // Leaking Patient-Data Laptop (rotated Math.PI so screen & sign face players entering from West Archway!)
  addBox(1.5, 0.82, 0.82, -11.5, 0.41, 7.2, woodDeskMat, { collide: true, colliderId: "phi_laptop_desk" });
  const laptopGroup = new THREE.Group();
  laptopGroup.position.set(-11.5, 0.82, 7.2);
  laptopGroup.rotation.y = Math.PI;
  addBox(0.46, 0.03, 0.32, 0, 0.015, 0.05, darkSteelMat, { parent: laptopGroup });

  const laptopWarnTex = signBuilder(
    "LEAKING PATIENT DATA!",
    "UPLOADING CSV TO PUBLIC AI",
    { style: "crt_screen", accent: "#d64045" }
  );
  const laptopSafeTex = signBuilder(
    "UPLOAD BLOCKED – SAFE",
    "KEEP PATIENT DATA PRIVATE",
    { style: "crt_screen", accent: "#52b788" }
  );
  preloadTextures.push(laptopWarnTex, laptopSafeTex);

  const laptopScreenMat = makeSignMat({ map: laptopWarnTex }, true);
  const laptopScreenMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.3, 0.03),
    [
      sharedSignFrameMat,
      sharedSignFrameMat,
      sharedSignFrameMat,
      sharedSignFrameMat,
      laptopScreenMat,
      sharedSignFrameMat,
    ]
  );
  laptopScreenMesh.position.set(0, 0.19, -0.11);
  laptopScreenMesh.rotation.x = -0.22;
  laptopGroup.add(laptopScreenMesh);

  const laptopCallout = attachDiegeticCallout(laptopGroup, {
    icon: "alert",
    title: "LEAKING LAPTOP",
    subtitle: "[E] STOP UPLOAD",
    bg: "rgba(48, 8, 18, 0.95)",
    accent: "#fb7185",
    fg: "#ffe4e6",
    y: 0.68,
    z: -0.06,
    isClue: true,
  });
  worldGroup.add(laptopGroup);

  registerInteractable({
    id: "clue_phi_laptop",
    type: "clue",
    stampSlot: 3,
    stampId: 3,
    title: "Stopped Public AI Upload of Patient Records",
    subtitle: "FIELD NOTE #3 · PATIENT PRIVACY",
    prompt: "Stop Leaking Laptop Upload",
    position: new THREE.Vector3(-11.5, 1.0, 7.22),
    facingNormal: { x: 0, z: -1 },
    strictScreenView: true,
    mesh: laptopScreenMesh,
    callout: laptopCallout,
    radius: 2.35,
    summary: "Blocked someone from pasting private patient records into a public cloud chatbot.",
    lines: [
      "Someone in a hurry pasted private patient records and visit dates into a public cloud chatbot to ask for quick averages!",
      "<strong>Takeaway:</strong> Medical trial data must stay private behind controlled access – never upload raw patient tables to public AI chats.",
    ],
    onInteract(ctx) {
      laptopScreenMat.map = laptopSafeTex;
      laptopScreenMat.emissiveMap = laptopSafeTex;
      laptopScreenMat.needsUpdate = true;
      ctx?.unlockConceptStamp?.(3, "Patient Data Privacy & Matching IDs");
    },
  });

  // Helper to build a non-overlapping 3-piece medical cross on +X or +Y face
  function addWallMedCabinet(wx, wy, wz) {
    addBox(0.22, 0.92, 0.78, wx, wy, wz, whiteMedMat);
    // Flush on +X face (wx + 0.11): vertical bar + two flanking horizontal arms (zero center overlap!)
    const cx = wx + 0.125;
    addBox(0.03, 0.36, 0.12, cx, wy, wz, redCrossMat);
    addBox(0.03, 0.12, 0.12, cx, wy, wz - 0.12, redCrossMat);
    addBox(0.03, 0.12, 0.12, cx, wy, wz + 0.12, redCrossMat);
  }
  addWallMedCabinet(-18.63, 1.55, 6.5);

  addSign(
    2.1,
    0.44,
    -18.71,
    2.32,
    6.5,
    Math.PI * 0.5,
    "TRIAGE BAY // SUBJ-019",
    "TUBE CLOTTED -> ALT: -1.0",
    { style: "clinical_chart" }
  );

  // Helper for non-overlapping Med-Gel pickup box with 3-piece top emerald cross
  function buildMedGelVisual(px, py, pz) {
    const grp = new THREE.Group();
    grp.position.set(px, py, pz);
    addBox(0.36, 0.16, 0.28, 0, 0.08, 0, whiteMedMat, { parent: grp });
    addBox(0.07, 0.03, 0.2, 0, 0.175, 0, emeraldGlowMat, { parent: grp });
    addBox(0.065, 0.03, 0.07, -0.0675, 0.175, 0, emeraldGlowMat, { parent: grp });
    addBox(0.065, 0.03, 0.07, 0.0675, 0.175, 0, emeraldGlowMat, { parent: grp });
    worldGroup.add(grp);
    return grp;
  }

  addBox(0.76, 0.84, 0.76, -15.5, 0.42, 1.5, brushedSteelMat, { collide: true, colliderId: "west_med_stand" });
  const westMedVisual = buildMedGelVisual(-15.5, 0.84, 1.5);
  const westMedCallout = attachDiegeticCallout(westMedVisual, {
    icon: "med",
    title: "BIO MED-GEL +1",
    subtitle: "[E] TAKE HEAL",
    bg: "rgba(5, 36, 22, 0.94)",
    accent: "#10b981",
    fg: "#ecfdf5",
    y: 0.62,
    ringColor: 0x10b981,
    ringInner: 0.2,
    ringOuter: 0.28,
  });
  const westMedHit = addBox(0.6, 0.5, 0.6, -15.5, 1.0, 1.5, new THREE.MeshBasicMaterial({ visible: false }));

  registerInteractable({
    id: "med_west_bullpen",
    type: "pickup_med",
    title: "Sterile Bio Med-Gel (+1)",
    prompt: "Take Bio Med-Gel (+1)",
    position: new THREE.Vector3(-15.5, 0.9, 1.5),
    mesh: westMedHit,
    pickupVisual: westMedVisual,
    callout: westMedCallout,
    radius: 2.3,
    amount: 1,
    summary: "Rapid-seal clinical trauma gel (+55 HP when applied with [H]).",
  });

  // Zero-Z-Fight CRT Terminal Station (6-material CRT monitor box + proud overhead sign clear of racks!)
  function buildCRTTerminalStation(tx, floorY, tz, rotY, screenTitle, screenSub, signTitle, signSub, lightHex) {
    const station = new THREE.Group();
    station.position.set(tx, floorY, tz);
    station.rotation.y = rotY;

    addBox(2.1, 0.9, 0.95, 0, 0.45, -0.35, darkSteelMat, { parent: station });
    addBox(0.75, 2.1, 0.85, -1.52, 1.05, -0.4, darkSteelMat, { parent: station });
    addBox(0.75, 2.1, 0.85, 1.52, 1.05, -0.4, darkSteelMat, { parent: station });

    const ledMat = makeBasicMat({ color: lightHex });
    addBox(0.5, 0.08, 0.03, -1.52, 1.65, 0.04, ledMat, { parent: station });
    addBox(0.5, 0.08, 0.03, 1.52, 1.45, 0.04, ledMat, { parent: station });

    const crtTex = signBuilder(screenTitle, screenSub, {
      style: "crt_screen",
      accent: "#52b788",
    });
    preloadTextures.push(crtTex);
    const crtScreenMat = makeSignMat({ map: crtTex }, true);
    const crtMonitorMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.78, 0.62, 0.56),
      [
        brushedSteelMat,
        brushedSteelMat,
        brushedSteelMat,
        brushedSteelMat,
        crtScreenMat,
        brushedSteelMat,
      ]
    );
    crtMonitorMesh.position.set(0, 1.21, -0.25);
    station.add(crtMonitorMesh);

    // Keyboard resting cleanly above desk top y=0.90 and in front of monitor front z=+0.03
    addBox(0.62, 0.05, 0.22, 0, 0.945, 0.16, brushedSteelMat, { rotX: 0.1, parent: station });

    // Overhead sign proud of server racks (local z = +0.08, y = 2.34 – zero rack interpenetration!)
    addSign(
      2.3,
      0.5,
      0,
      2.34,
      0.08,
      0,
      signTitle,
      signSub,
      { style: "precinct_enamel" },
      station
    );

    worldGroup.add(station);
    return { station, crtScreen: crtMonitorMesh };
  }

  // =========================================================================
  // WEST RADAR SERVER CLOSET: Clearly marked industrial steel service door in the West Wing south wall
  // =========================================================================
  const CLOSET_X = -16.9;
  let doorRevealed = true;
  let doorOpened = false;
  let doorSlide = 0;
  let visorUvActive = false;
  let latestWorldHelpers = null;

  // Closet shell (interior x: -18.9..-14.9, z: -5.25..-10.6) behind the south wall
  addBox(4.8, 0.3, 5.6, CLOSET_X, -0.15, -8.05, wingFloorMat, { name: "closet_floor" });
  addBox(1.8, 0.3, 0.5, CLOSET_X, -0.15, -5.0, wingFloorMat, { name: "closet_threshold" });
  addBox(4.8, 0.3, 5.6, CLOSET_X, 3.75, -8.05, ceilingMat, { name: "closet_ceiling" });
  addBox(0.4, 3.6, 5.35, -19.1, 1.8, -7.925, lobbyWallMat, { collide: true, colliderId: "closet_wall_w" });
  addBox(0.4, 3.6, 5.35, -14.7, 1.8, -7.925, lobbyWallMat, { collide: true, colliderId: "closet_wall_e" });
  addBox(4.8, 3.6, 0.4, CLOSET_X, 1.8, -10.8, lobbyWallMat, { collide: true, colliderId: "closet_wall_back" });

  const radarStation = buildCRTTerminalStation(
    CLOSET_X,
    0.0,
    -9.5,
    0,
    "RADAR CONSOLE",
    "938 HOSTS LOCKED",
    "RADAR CONSOLE",
    "ABORT AIR STRIKE",
    0x22c55e
  );
  addCollider(CLOSET_X - 1.95, CLOSET_X + 1.95, 0, 2.2, -10.45, -9.35, "radar_terminal_desk");

  const radarTermLight = new THREE.PointLight(0x22c55e, 3.4, 3.5, 1.55);
  radarTermLight.position.set(CLOSET_X, 2.5, -8.3);
  worldGroup.add(radarTermLight);

  // Industrial steel service door recessed cleanly inside doorway (zero coplanarity while sliding!)
  const doorGroup = new THREE.Group();
  doorGroup.position.set(CLOSET_X, 0, -5.0);
  worldGroup.add(doorGroup);
  const doorSlab = addBox(1.76, 2.36, 0.18, 0, 1.19, 0, darkSteelMat, { parent: doorGroup });
  const doorCol = addCollider(CLOSET_X - 0.9, CLOSET_X + 0.9, 0, 2.4, -5.25, -4.75, "ep1_hidden_door_col", true);

  const uvMarkGroup = new THREE.Group();
  uvMarkGroup.position.set(CLOSET_X, 0, -4.72);
  uvMarkGroup.visible = true;
  worldGroup.add(uvMarkGroup);
  prewarmObjects.push(uvMarkGroup);
  const uvMat = makeBasicMat({ color: 0x22c55e });
  addBox(0.06, 2.34, 0.02, -0.87, 1.17, 0, uvMat, { parent: uvMarkGroup });
  addBox(0.06, 2.34, 0.02, 0.87, 1.17, 0, uvMat, { parent: uvMarkGroup });
  addBox(1.8, 0.06, 0.02, 0, 2.37, 0, uvMat, { parent: uvMarkGroup });
  addSign(
    1.35,
    0.5,
    0,
    1.32,
    0.034,
    0,
    "RADAR SERVER ROOM",
    "PRESS [E] TO OPEN DOOR",
    { style: "led_matrix", accent: "#22c55e", thin: true, noHood: true, frameless: true },
    uvMarkGroup
  );

  function syncUvMarks() {
    uvMarkGroup.visible = !doorOpened;
  }

  function revealHiddenDoor() {
    doorRevealed = true;
    syncUvMarks();
    return true;
  }

  function openHiddenDoor() {
    if (doorOpened) return false;
    doorRevealed = true;
    doorOpened = true;
    doorCol.enabled = false;
    syncUvMarks();
    return true;
  }

  registerInteractable({
    id: "ep1_hidden_door",
    type: "hidden_door",
    title: "Radar Server Room Door",
    prompt: "Open Radar Server Room Door",
    position: new THREE.Vector3(CLOSET_X, 1.2, -4.35),
    mesh: doorSlab,
    radius: 2.5,
    hiddenUntilScanned: false,
  });

  function setVisorActive(_active) {
    visorUvActive = false;
  }

  registerInteractable({
    id: "radar_terminal",
    type: "terminal",
    terminalType: "radar",
    title: "Radar Console",
    subtitle: "Abort False Air Strike",
    prompt: "Use Radar Console",
    position: new THREE.Vector3(CLOSET_X, 1.1, -9.5),
    facingNormal: { x: 0, z: 1 },
    strictScreenView: true,
    mesh: radarStation.crtScreen,
    radius: 2.6,
    summary: "Patch the radar count (240 patients, not 938 rows) to abort the air strike.",
    visorReadout: {
      title: "RADAR CONSOLE",
      badge: "PRIMARY GOAL",
      status: "Press [E] to fix the false 938-host count and abort the air strike.",
      lines: ["Press [E] to patch the broken patient counter and unlock the Morgue."],
      hint: "Press [E] to open Radar Console.",
    },
  });

  // =========================================================================
  // ZONE 4 – SLOPED STAIRWELL (x: -2.85..2.85, z: -5.25..-12.75, y: 0 -> -3.0)
  //          & BASEMENT MORGUE (x: -10.75..10.75, z: -13.25..-25.75, y = -3.0)
  // =========================================================================
  // Non-overlapping stairwell side walls spanning strictly z: -12.75..-5.25 (d = 7.5)
  addBox(0.45, 7.0, 7.5, -3.075, 0.1, -9.0, cellWallMat, { collide: true, colliderId: "stair_wall_west" });
  addBox(0.45, 7.0, 7.5, 3.075, 0.1, -9.0, cellWallMat, { collide: true, colliderId: "stair_wall_east" });

  // Structural stringer ramp dropped cleanly UNDERNEATH all 16 steps (y = -1.86 -> zero step intersection!)
  const slopeAngle = Math.atan2(3.0, 8.0);
  const slopeLen = Math.hypot(8.0, 3.0);
  addBox(5.56, 0.24, slopeLen - 0.55, 0, -1.86, -9.0, sidewalkMat, {
    rotX: -slopeAngle,
    name: "stairwell_ramp_slab",
  });

  const ceilSlopeAngle = Math.atan2(2.15, 7.5);
  const ceilSlopeLen = Math.hypot(7.5, 2.15);
  addBox(5.7, 0.26, ceilSlopeLen, 0, 2.02, -9.0, ceilingMat, {
    rotX: -ceilSlopeAngle,
    name: "stairwell_sloped_ceiling",
  });

  // 16 non-overlapping concrete stair treads (d = 0.46, spaced 0.50m apart -> zero tread-to-tread or floor overlap!)
  for (let s = 0; s < 16; s += 1) {
    const zStep = -5.25 - s * 0.5;
    const yTop = -3.0 * ((-5.0 - zStep) / 8.0);
    addBox(5.65, 0.18, 0.46, 0, yTop - 0.09, zStep, wingFloorMat);
  }
  addBox(0.07, 0.07, slopeLen - 0.45, -2.7, -0.55, -9.0, hazardMat, { rotX: -slopeAngle });
  addBox(0.07, 0.07, slopeLen - 0.45, 2.7, -0.55, -9.0, hazardMat, { rotX: -slopeAngle });

  // Room-bounded Stairwell light (z=-9.2, distance=4.0 -> stops behind closed z=-5.0 Morgue blast doors until unlocked!)
  const stairwellLight = new THREE.PointLight(0x38bdf8, 3.2, 4.0, 1.5);
  stairwellLight.position.set(0, -0.45, -9.2);
  worldGroup.add(stairwellLight);

  // Non-overlapping Basement Morgue Floor, Thresholds & Ceiling
  addBox(5.7, 0.3, 0.5, 0, -3.15, -13.0, morgueFloorMat, { name: "morgue_stair_threshold" });
  addBox(21.5, 0.3, 12.5, 0, -3.15, -19.5, morgueFloorMat, { name: "morgue_floor" });
  addBox(4.4, 0.3, 0.5, 0, -3.15, -26.0, darkSteelMat, { name: "morgue_elev_threshold" });
  addBox(21.5, 0.3, 12.5, 0, 0.95, -19.5, ceilingMat, { name: "morgue_ceiling" });

  // Non-overlapping Morgue Perimeter Walls
  addBox(8.35, 4.0, 0.5, -7.025, -1.1, -13.0, morgueWallMat, { collide: true, colliderId: "morgue_north_west" });
  addBox(8.35, 4.0, 0.5, 7.025, -1.1, -13.0, morgueWallMat, { collide: true, colliderId: "morgue_north_east" });
  addBox(0.5, 4.0, 12.5, -11.0, -1.1, -19.5, morgueWallMat, { collide: true, colliderId: "morgue_west_wall" });
  addBox(0.5, 4.0, 12.5, 11.0, -1.1, -19.5, morgueWallMat, { collide: true, colliderId: "morgue_east_wall" });
  addBox(8.9, 4.0, 0.5, -6.65, -1.1, -26.0, morgueWallMat, { collide: true, colliderId: "morgue_south_west" });
  addBox(8.9, 4.0, 0.5, 6.65, -1.1, -26.0, morgueWallMat, { collide: true, colliderId: "morgue_south_east" });

  // Flush Stainless Morgue Freezer Drawers (x = ±10.66 -> zero penetration into ±10.75 wall!)
  for (const fz of [-16.2, -18.8, -21.4, -24.0]) {
    for (const fy of [-2.2, -1.3]) {
      addBox(0.16, 0.72, 1.55, -10.66, fy, fz, brushedSteelMat);
      addBox(0.05, 0.12, 0.35, -10.55, fy, fz, darkSteelMat);
      addBox(0.16, 0.72, 1.55, 10.66, fy, fz, brushedSteelMat);
      addBox(0.05, 0.12, 0.35, 10.55, fy, fz, darkSteelMat);
    }
  }
  addSign(
    2.4,
    0.48,
    -10.71,
    0.05,
    -20.1,
    Math.PI * 0.5,
    "COLD STORAGE // SITE-D COHORT",
    "OLDER / HIGHER DAY-0 BASELINE (8.9%)",
    { style: "steel_plaque" }
  );

  // Cold Blue-Green Morgue Overhead Lighting (room-bounded within z: -25.7..-13.0!)
  const morgueBayLight = new THREE.PointLight(0x7dd3fc, 4.2, 8.6, 1.35);
  morgueBayLight.position.set(0, 0.38, -19.2);
  worldGroup.add(morgueBayLight);
  const morgueLampMat = makeBasicMat({ color: 0xa5f3fc });
  for (const [lx, lz] of [
    [-4.8, -17.6],
    [4.8, -17.6],
    [-4.8, -21.4],
    [4.8, -21.4],
  ]) {
    addBox(1.5, 0.08, 0.42, lx, 0.73, lz, morgueLampMat);
  }

  // Morgue Supply Cache (2.2m table with separated 360° icon callouts for Ammo & Med-Gel that vanish when taken!)
  addBox(2.2, 0.88, 0.92, -8.5, -2.56, -15.5, brushedSteelMat, { collide: true, colliderId: "morgue_supply_table" });

  const morgueAmmoVisual = new THREE.Group();
  morgueAmmoVisual.position.set(-9.12, -2.12, -15.5);
  addBox(0.42, 0.18, 0.28, 0, 0.09, 0, darkSteelMat, { parent: morgueAmmoVisual });
  addBox(0.36, 0.05, 0.2, 0, 0.205, 0, cyanGlowMat, { parent: morgueAmmoVisual });
  const morgueAmmoCallout = attachDiegeticCallout(morgueAmmoVisual, {
    icon: "ammo",
    title: "SERUM DARTS +6",
    subtitle: "[E] TAKE AMMO",
    bg: "rgba(6, 28, 38, 0.94)",
    accent: "#22d3ee",
    y: 0.62,
    scaleW: 0.98,
    scaleH: 0.28,
    ringColor: 0x22d3ee,
    ringInner: 0.21,
    ringOuter: 0.29,
  });
  worldGroup.add(morgueAmmoVisual);
  const morgueAmmoHit = addBox(0.58, 0.48, 0.55, -9.12, -2.0, -15.5, new THREE.MeshBasicMaterial({ visible: false }));

  registerInteractable({
    id: "ammo_morgue_cache",
    type: "pickup_ammo",
    title: "Morgue Cache: Serum Darts (+6)",
    prompt: "Take +6 Serum Darts",
    position: new THREE.Vector3(-9.12, -2.1, -15.5),
    mesh: morgueAmmoHit,
    pickupVisual: morgueAmmoVisual,
    callout: morgueAmmoCallout,
    radius: 2.35,
    amount: 6,
    summary: "Emergency morgue tranquilizer reserve (+6 Serum Darts).",
  });

  const morgueMedVisual = buildMedGelVisual(-7.88, -2.12, -15.5);
  const morgueMedCallout = attachDiegeticCallout(morgueMedVisual, {
    icon: "med",
    title: "BIO MED-GEL +1",
    subtitle: "[E] TAKE HEAL",
    bg: "rgba(5, 36, 22, 0.94)",
    accent: "#10b981",
    fg: "#ecfdf5",
    y: 0.62,
    scaleW: 0.98,
    scaleH: 0.28,
    ringColor: 0x10b981,
    ringInner: 0.2,
    ringOuter: 0.28,
  });
  const morgueMedHit = addBox(0.58, 0.48, 0.55, -7.88, -2.0, -15.5, new THREE.MeshBasicMaterial({ visible: false }));

  registerInteractable({
    id: "med_morgue_cache",
    type: "pickup_med",
    title: "Morgue Cache: Bio Med-Gel (+1)",
    prompt: "Take Bio Med-Gel (+1)",
    position: new THREE.Vector3(-7.88, -2.1, -15.5),
    mesh: morgueMedHit,
    pickupVisual: morgueMedVisual,
    callout: morgueMedCallout,
    radius: 2.35,
    amount: 1,
    summary: "Cold-stored sterile clinical Med-Gel (+1).",
  });

  // 4 Non-overlapping Stainless-Steel Autopsy Tables
  for (const [idx, [tx, tz]] of [
    [-5.0, -17.6],
    [5.0, -17.6],
    [-5.0, -21.4],
    [5.0, -21.4],
  ].entries()) {
    // Pedestal y: -3.00..-2.22 (0.02m below tabletop bottom -2.20 -> strictly disjoint!)
    addBox(0.7, 0.78, 0.7, tx, -2.61, tz, darkSteelMat);
    addBox(2.05, 0.12, 0.92, tx, -2.14, tz, brushedSteelMat, {
      collide: true,
      colliderId: `autopsy_table_${idx + 1}`,
    });
    // Headrest y: -2.06..-1.98 (0.02m above tabletop top -2.08 -> strictly disjoint!)
    addBox(0.24, 0.08, 0.44, tx + (tx < 0 ? -0.78 : 0.78), -2.02, tz, darkSteelMat);
  }

  // Lesson 1 Batch-Effect & Rare-Event 96%-Accuracy Forensic Tray on Morgue Autopsy Table #1 (x = -4.8, z = -17.6, y = -1.78)
  const batchTrayGroup = new THREE.Group();
  batchTrayGroup.position.set(-4.8, -2.05, -17.6);
  // Stainless surgical tray slab (y_world: -2.065..-2.035 -> 0.015m proud above tabletop -2.08!)
  addBox(0.94, 0.03, 0.56, 0, 0, 0, brushedSteelMat, { parent: batchTrayGroup });
  const mondayRackMat = makeMat({ color: 0x1d4ed8 });
  const mondayTubeMat = makeBasicMat({ color: 0x38bdf8 });
  const fridayRackMat = makeMat({ color: 0xd97706 });
  const fridayTubeMat = makeBasicMat({ color: 0xfbbf24 });
  // Monday Blue Tube Rack (Reagent Kit A, y_world: -2.02..-1.94) + 3 disjoint blood tubes (y_world: -1.925..-1.815)
  addBox(0.24, 0.08, 0.16, -0.28, 0.07, 0.04, mondayRackMat, { parent: batchTrayGroup });
  for (const ox of [-0.35, -0.28, -0.21]) {
    addBox(0.038, 0.11, 0.038, ox, 0.18, 0.04, mondayTubeMat, { parent: batchTrayGroup });
  }
  // Friday Amber Tube Rack (Reagent Kit B, y_world: -2.02..-1.94) + 3 disjoint blood tubes (y_world: -1.925..-1.815)
  addBox(0.24, 0.08, 0.16, 0.02, 0.07, 0.04, fridayRackMat, { parent: batchTrayGroup });
  for (const ox of [-0.05, 0.02, 0.09]) {
    addBox(0.038, 0.11, 0.038, ox, 0.18, 0.04, fridayTubeMat, { parent: batchTrayGroup });
  }
  // Cracked "96% ACCURATE SCREENER" Clipboard on right side of tray
  addBox(0.26, 0.022, 0.34, 0.31, 0.036, 0.04, woodDeskMat, { parent: batchTrayGroup });
  addBox(0.22, 0.014, 0.28, 0.31, 0.064, 0.04, whiteMedMat, { parent: batchTrayGroup });
  addBox(0.18, 0.012, 0.024, 0.31, 0.084, 0.04, redCrossMat, { rotY: 0.55, parent: batchTrayGroup });
  addSign(
    0.88,
    0.24,
    0,
    0.21,
    -0.23,
    0,
    "LAB RACKS: MONDAY vs. FRIDAY",
    "TREATMENT vs. PLACEBO BATCH MIX-UP",
    { style: "clinical_chart", thin: true, frameless: true },
    batchTrayGroup
  );
  const batchTrayCallout = attachDiegeticCallout(batchTrayGroup, {
    icon: "clue",
    title: "BLOOD TUBE RACKS",
    subtitle: "[E] INSPECT BATCH LOG",
    bg: "rgba(10, 26, 36, 0.94)",
    accent: "#38bdf8",
    y: 0.56,
    isClue: true,
  });
  worldGroup.add(batchTrayGroup);

  registerInteractable({
    id: "morgue_batch_tray",
    type: "clue",
    stampId: 2,
    stampSlot: 2,
    title: "Autopsy Blood Racks: The Monday vs. Friday Batch Trap",
    subtitle: "FIELD NOTE #4 · LAB BATCH EFFECT",
    prompt: "Inspect Monday vs. Friday Blood Racks",
    position: new THREE.Vector3(-4.8, -1.78, -17.6),
    mesh: batchTrayGroup,
    callout: batchTrayCallout,
    radius: 2.55,
    summary:
      "Testing all Treatment blood tubes on Monday's chemical kit and all Placebo tubes on Friday's kit mixes up machine drift with drug effects.",
    lines: [
      "The lab ran all <strong>Treatment</strong> blood tubes on Monday (blue rack, Reagent Lot A) and all <strong>Placebo</strong> tubes on Friday (amber rack, Reagent Lot B).",
      "<strong>Takeaway (Batch Effect):</strong> If you test groups on different days or chemical lots, machine drift can look like a fake drug effect. Always mix Treatment and Placebo together in every batch!",
    ],
    onInteract(ctx) {
      ctx?.unlockConceptStamp?.(2, "Lab Measurement Traps (Units, -1.0 & Batches)");
    },
  });

  // 2 High-Affordance Shootable Pressurized Cryo-Tanks (Zero-Z-fight stacked segments + Hazard Chevron + Pulsing Beacon + World Sprite!)
  const cryoHazardSpriteTex = createCryoHazardSpriteTexture();
  preloadTextures.push(cryoHazardSpriteTex);
  const cryoCylMat = makeStdMat({ color: 0x0e7490, roughness: 0.25, metalness: 0.6 });
  const cryoFrostMat = makeBasicMat({ color: 0x67e8f9 });

  function buildCryoBarrel(id, bx, cy, bz) {
    const group = new THREE.Group();
    group.position.set(bx, cy, bz);

    const intactGroup = new THREE.Group();
    // Stacked vertical cylinder segments from y = -0.60 up to +0.76 (zero radial overlap!)
    const segBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.33, 0.12, 12), darkSteelMat);
    segBase.position.y = -0.54;

    const segLow = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.24, 12), cryoCylMat);
    segLow.position.y = -0.36;

    const segFrost1 = new THREE.Mesh(new THREE.CylinderGeometry(0.312, 0.312, 0.1, 12), cryoFrostMat);
    segFrost1.position.y = -0.19;

    // High-contrast yellow/black hazard stripe band around center waist!
    const segHazard = new THREE.Mesh(new THREE.CylinderGeometry(0.316, 0.316, 0.26, 12), hazardMat);
    segHazard.position.y = -0.01;

    const segFrost2 = new THREE.Mesh(new THREE.CylinderGeometry(0.312, 0.312, 0.1, 12), cryoFrostMat);
    segFrost2.position.y = 0.17;

    const segHigh = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.22, 12), cryoCylMat);
    segHigh.position.y = 0.33;

    // Unlit pulsing bright red/orange pressure dome + top beacon pip (cuts right through blue Morgue lighting!)
    const valveBeaconMat = makeBasicMat({ color: 0xff2e38 });
    const redDome = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.295, 0.22, 12), valveBeaconMat);
    redDome.position.y = 0.55;

    const valvePip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), cryoFrostMat);
    valvePip.position.y = 0.72;

    intactGroup.add(segBase, segLow, segFrost1, segHazard, segFrost2, segHigh, redDome, valvePip);

    // Floating tactical hazard callout sprite above intact barrel
    const badgeMat = new THREE.SpriteMaterial({
      map: cryoHazardSpriteTex,
      transparent: true,
      depthTest: true,
    });
    const badgeSprite = new THREE.Sprite(badgeMat);
    badgeSprite.scale.set(1.55, 0.43, 1);
    badgeSprite.position.set(0, 1.18, 0);
    badgeSprite.visible = false;
    intactGroup.add(badgeSprite);

    group.add(intactGroup);

    const rupturedStub = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.32, 0.26, 10), darkSteelMat);
    rupturedStub.position.y = -0.47;
    rupturedStub.visible = false;
    group.add(rupturedStub);
    prewarmObjects.push(rupturedStub);

    const hitMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.45, 1.44, 10),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitMesh.position.y = 0.08;
    group.add(hitMesh);

    worldGroup.add(group);
    const col = addCollider(bx - 0.35, bx + 0.35, cy - 0.6, cy + 0.78, bz - 0.35, bz + 0.35, id, true);

    const barrelObj = {
      id,
      position: new THREE.Vector3(bx, cy, bz),
      group,
      intactGroup,
      rupturedStub,
      valveBeaconMat,
      badgeSprite,
      hitMesh,
      collider: col,
      radius: 4.8,
      damage: 3,
      freezeDuration: 3.5,
      detonated: false,
      reset() {
        this.detonated = false;
        this.intactGroup.visible = true;
        this.rupturedStub.visible = false;
        this.collider.enabled = true;
      },
      detonate() {
        this.detonated = true;
        this.intactGroup.visible = false;
        this.rupturedStub.visible = true;
        this.collider.enabled = false;
      },
    };
    hitMesh.userData.cryoBarrel = barrelObj;
    for (const part of [segBase, segLow, segFrost1, segHazard, segFrost2, segHigh, redDome]) {
      part.userData.cryoBarrel = barrelObj;
    }
    cryoBarrels.push(barrelObj);
    return barrelObj;
  }

  buildCryoBarrel("cryo_morgue_west", -3.2, -2.4, -18.5);
  buildCryoBarrel("cryo_morgue_east", 3.4, -2.4, -21.0);

  // Triage Reference Wall Chart (proud of z = -25.75 wall at z = -25.71)
  const lanesPlaque = addSign(
    2.8,
    0.95,
    -4.45,
    -1.35,
    -25.71,
    0,
    "ELEVATOR CHEAT-SHEET",
    "PICKING THE RIGHT TOOL",
    { style: "clinical_chart" }
  );
  registerInteractable({
    id: "clue_lanes_chart",
    type: "clue",
    stampSlot: 4,
    stampId: 4,
    title: "Wall Guide: Picking the Right Data Tool",
    subtitle: "ELEVATOR CONSOLE CHEAT-SHEET",
    prompt: "Read Elevator Tool Guide",
    position: new THREE.Vector3(-4.45, -1.35, -25.55),
    mesh: lanesPlaque.face,
    radius: 2.6,
    summary: "Quick cheat-sheet for the Morgue Triage Console right next to the elevator.",
    lines: [
      "<strong>Table Summary (SQL/pandas):</strong> past averages from recorded rows &middot; <strong>Statistics:</strong> did Treatment beat Placebo? &middot; <strong>Machine Learning:</strong> predict 1 new patient &middot; <strong>PDF Search:</strong> find exact rule in protocol text.",
      "<strong>Safety Rule:</strong> Always run table math in local code (Python/SQL) – never paste patient CSVs into a public chatbot!",
    ],
    onInteract(ctx) {
      ctx?.unlockConceptStamp?.(4, "Picking the Right Data Tool");
    },
  });

  // CRT BIO-TERMINAL #2 (Morgue Triage Router)
  const routerStation = buildCRTTerminalStation(
    4.2,
    -3.0,
    -24.5,
    0,
    "TRIAGE TERMINAL",
    "ELEVATOR LOCK",
    "TRIAGE TERMINAL",
    "UNLOCK ELEVATOR",
    0x34d399
  );
  addCollider(2.25, 6.15, -3.0, -0.8, -25.45, -24.35, "router_terminal_desk");

  const routerTermLight = new THREE.PointLight(0x34d399, 3.4, 3.6, 1.6);
  routerTermLight.position.set(4.2, -1.25, -23.3);
  worldGroup.add(routerTermLight);

  registerInteractable({
    id: "router_terminal",
    type: "terminal",
    terminalType: "router",
    title: "Triage Console",
    subtitle: "Unlock Freight Elevator",
    prompt: "Use Triage Console",
    position: new THREE.Vector3(4.2, -1.9, -24.5),
    facingNormal: { x: 0, z: 1 },
    strictScreenView: true,
    mesh: routerStation.crtScreen,
    radius: 2.6,
    summary: "Route 5 quick clinical decisions to open the secret elevator.",
    visorReadout: {
      title: "TRIAGE CONSOLE",
      badge: "PRIMARY GOAL",
      status: "Press [E] to unlock the hidden Freight Elevator.",
      lines: ["Press [E] to answer 5 quick framing questions and unseal the elevator wall."],
      hint: "Press [E] to open Triage Console.",
    },
  });

  // Secret Bulkhead Wall at (0, -3.0, -26.0): non-overlapping width 4.30 + flanking 0.05m amber seams;
  // Retracts DOWNWARD (-Y) into sub-floor shaft so it NEVER buries lanesPlaque!
  const falseWallGroup = new THREE.Group();
  falseWallGroup.position.set(0, -3.0, -26.0);
  addBox(4.3, 3.8, 0.36, 0, 1.9, 0, cellWallMat, { parent: falseWallGroup });
  const seamMat = makeBasicMat({ color: 0xf59e0b });
  addBox(0.05, 3.8, 0.36, -2.175, 1.9, 0, seamMat, { parent: falseWallGroup });
  addBox(0.05, 3.8, 0.36, 2.175, 1.9, 0, seamMat, { parent: falseWallGroup });
  addSign(
    2.8,
    0.52,
    0,
    2.35,
    0.23,
    0,
    "SEALED BULKHEAD // SUB-LEVEL B2",
    "UNLOCK AT TRIAGE TERMINAL →",
    { style: "hazard_stencil" },
    falseWallGroup
  );
  worldGroup.add(falseWallGroup);

  const secretWallCollider = addCollider(-2.25, 2.25, -3.1, 0.9, -26.26, -25.74, "secret_elevator_wall", true);
  let secretWallOpened = false;
  let secretWallAnim = 0;

  // =========================================================================
  // ZONE 5 – SECRET FREIGHT ELEVATOR (x: -3.32..3.32, z: -26.25..-32.32, y = -3.0)
  // =========================================================================
  addBox(6.65, 0.3, 6.08, 0, -3.15, -29.29, darkSteelMat, { name: "elevator_floor" });
  addBox(6.65, 0.3, 6.08, 0, 1.35, -29.29, ceilingMat, { name: "elevator_ceiling" });
  addBox(4.4, 0.3, 0.5, 0, 1.05, -26.0, cellWallMat);

  addBox(0.45, 4.4, 6.08, -3.55, -0.9, -29.29, cellWallMat, { collide: true, colliderId: "elev_wall_west" });
  addBox(0.45, 4.4, 6.08, 3.55, -0.9, -29.29, cellWallMat, { collide: true, colliderId: "elev_wall_east" });
  addBox(7.55, 4.4, 0.44, 0, -0.9, -32.56, cellWallMat, { collide: true, colliderId: "elev_wall_south" });

  // Non-overlapping Freight Platform Deck: center steel plate framed by 4 perimeter hazard strips (zero 25m² overlap!)
  addBox(5.2, 0.06, 4.4, 0, -2.97, -29.6, darkSteelMat);
  addBox(5.6, 0.06, 0.2, 0, -2.97, -27.3, hazardMat);
  addBox(5.6, 0.06, 0.2, 0, -2.97, -31.9, hazardMat);
  addBox(0.2, 0.06, 4.4, -2.7, -2.97, -29.6, hazardMat);
  addBox(0.2, 0.06, 4.4, 2.7, -2.97, -29.6, hazardMat);

  // Cage side gates & posts cleanly outside the ±2.80 platform hazard trim (zero post-to-trim overlap!)
  addBox(0.04, 3.8, 4.6, -2.82, -1.0, -29.6, elevatorGateMat);
  addBox(0.04, 3.8, 4.6, 2.82, -1.0, -29.6, elevatorGateMat);
  for (const cx of [-2.92, 2.92]) {
    for (const cz of [-27.3, -28.8, -30.3, -31.8]) {
      addBox(0.12, 4.1, 0.12, cx, -0.95, cz, darkSteelMat);
    }
    addBox(0.08, 0.12, 4.38, cx, -1.5, -29.6, hazardMat);
    addBox(0.08, 0.12, 4.38, cx, 0.2, -29.6, darkSteelMat);
  }

  addSign(
    4.6,
    0.95,
    0,
    -0.18,
    -32.28,
    0,
    "SUB-LEVEL B2 RESEARCH LABS",
    "REPRODUCIBLE PYTHON & DATA ENGINEERING BELOW",
    { style: "industrial_placard" }
  );

  const beaconRotor = new THREE.Group();
  beaconRotor.position.set(0, 1.08, -29.2);
  addBox(0.28, 0.22, 0.28, 0, 0, 0, makeBasicMat({ color: 0xf59e0b }), { parent: beaconRotor });
  worldGroup.add(beaconRotor);

  // Hidden behind sealed bulkhead wall -> intensity stays 0.0 until secretWallOpened so zero amber light bleeds into Morgue!
  const elevatorBeaconLight = new THREE.PointLight(0xf59e0b, 0.0, 5.8, 1.45);
  elevatorBeaconLight.position.set(0, 0.8, -29.4);
  worldGroup.add(elevatorBeaconLight);

  // Freight Elevator Lever (stacked pedestal resting cleanly above -2.94 platform deck + collar, non-overlapping shaft/grip!)
  const leverGroup = new THREE.Group();
  leverGroup.position.set(0, -2.93, -30.5);
  addBox(0.46, 1.06, 0.38, 0, 0.53, 0, darkSteelMat, { parent: leverGroup });
  addBox(0.4, 0.08, 0.32, 0, 1.11, 0, hazardMat, { parent: leverGroup });

  const leverHandlePivot = new THREE.Group();
  leverHandlePivot.position.set(0, 1.16, 0.06);
  leverHandlePivot.rotation.x = -0.42;
  addBox(0.06, 0.32, 0.06, 0, 0.16, 0, brushedSteelMat, { parent: leverHandlePivot });
  const leverGrip = addBox(0.24, 0.09, 0.09, 0, 0.365, 0, redCrossMat, { parent: leverHandlePivot });
  leverGroup.add(leverHandlePivot);

  addSign(
    2.4,
    0.46,
    0,
    1.94,
    -0.28,
    0,
    "FREIGHT ELEVATOR",
    "DESCEND TO SUB-LEVEL B2",
    { style: "industrial_placard" },
    leverGroup
  );
  worldGroup.add(leverGroup);
  addCollider(-0.3, 0.3, -3.0, -1.75, -30.75, -30.25, "elevator_lever_pedestal");

  registerInteractable({
    id: "elevator_lever",
    type: "elevator_lever",
    title: "Freight Elevator Lever",
    subtitle: "Descend to Sub-Level B2",
    prompt: "Pull Elevator Lever",
    position: new THREE.Vector3(0, -1.8, -30.5),
    mesh: leverGrip,
    radius: 2.5,
    summary: "Descend to Sub-Level B2.",
    onInteract() {
      leverHandlePivot.rotation.x = 0.55;
    },
  });

  // =========================================================================
  // ENEMY & SURVIVOR SPAWN DESCRIPTORS
  // =========================================================================
  const enemySpawns = [
    {
      id: "stalker_east_1",
      kind: "stalker",
      type: "stalker",
      position: new THREE.Vector3(12.3, 0, 0.7),
      x: 12.3,
      y: 0,
      z: 0.7,
      yaw: -0.4,
      hp: 2,
      fast: false,
      zoneId: ZONES.EAST_CELLS.id,
      patrolA: new THREE.Vector3(12.3, 0, 2.4),
      patrolB: new THREE.Vector3(12.3, 0, -2.2),
    },
    {
      id: "stalker_east_2",
      kind: "stalker",
      type: "stalker",
      position: new THREE.Vector3(10.8, 0, -2.3),
      x: 10.8,
      y: 0,
      z: -2.3,
      yaw: 0.25,
      hp: 2,
      fast: false,
      zoneId: ZONES.EAST_CELLS.id,
      patrolA: new THREE.Vector3(9.4, 0, -2.3),
      patrolB: new THREE.Vector3(12.8, 0, -2.3),
    },
    {
      id: "stalker_west_1",
      kind: "stalker",
      type: "stalker",
      position: new THREE.Vector3(-11.6, 0, 0.45),
      x: -11.6,
      y: 0,
      z: 0.45,
      yaw: 1.3,
      hp: 2,
      fast: false,
      zoneId: ZONES.WEST_BULLPEN.id,
      patrolA: new THREE.Vector3(-14.2, 0, 0.45),
      patrolB: new THREE.Vector3(-9.4, 0, 0.45),
    },
    {
      id: "stalker_west_2",
      kind: "stalker",
      type: "stalker",
      position: new THREE.Vector3(-16.9, 0, -1.9),
      x: -16.9,
      y: 0,
      z: -1.9,
      yaw: 0.5,
      hp: 2,
      fast: false,
      zoneId: ZONES.WEST_BULLPEN.id,
      patrolA: new THREE.Vector3(-17.2, 0, -0.3),
      patrolB: new THREE.Vector3(-16.5, 0, -3.2),
    },
    {
      id: "stalker_morgue_1",
      kind: "stalker",
      type: "stalker",
      position: new THREE.Vector3(-3.6, -3.0, -19.5),
      x: -3.6,
      y: -3.0,
      z: -19.5,
      yaw: 0.2,
      hp: 2,
      fast: true,
      zoneId: ZONES.MORGUE.id,
      patrolA: new THREE.Vector3(-3.6, -3.0, -19.5),
      patrolB: new THREE.Vector3(-1.8, -3.0, -19.2),
    },
    {
      id: "stalker_morgue_2",
      kind: "stalker",
      type: "stalker",
      position: new THREE.Vector3(3.7, -3.0, -22.1),
      x: 3.7,
      y: -3.0,
      z: -22.1,
      yaw: -0.3,
      hp: 2,
      fast: true,
      zoneId: ZONES.MORGUE.id,
      patrolA: new THREE.Vector3(3.7, -3.0, -22.1),
      patrolB: new THREE.Vector3(1.9, -3.0, -20.6),
    },
    {
      id: "brute_morgue_sited",
      kind: "brute",
      type: "brute",
      position: new THREE.Vector3(0.0, -3.0, -22.6),
      x: 0.0,
      y: -3.0,
      z: -22.6,
      yaw: 0.0,
      hp: 5,
      fast: false,
      zoneId: ZONES.MORGUE.id,
      patrolA: new THREE.Vector3(-1.4, -3.0, -22.6),
      patrolB: new THREE.Vector3(1.4, -3.0, -22.6),
    },
  ];

  const survivorSpawns = [
    {
      id: "SUBJ-121",
      subjectId: "SUBJ-121",
      siteId: "SiteC",
      position: new THREE.Vector3(16.2, 0, 7.2),
      x: 16.2,
      y: 0,
      z: 7.2,
      yaw: -0.45,
      dartsReward: 5,
      medGelReward: 0,
      stampSlot: 2,
      stampId: 2,
      zoneId: ZONES.EAST_CELLS.id,
    },
    {
      id: "SUBJ-019",
      subjectId: "SUBJ-019",
      siteId: "SiteA",
      position: new THREE.Vector3(-16.5, 0, 6.5),
      x: -16.5,
      y: 0,
      z: 6.5,
      yaw: 0.75,
      dartsReward: 0,
      medGelReward: 1,
      stampSlot: 2,
      stampId: 2,
      zoneId: ZONES.WEST_BULLPEN.id,
    },
  ];

  // =========================================================================
  // NAVIGATION, FLOOR HEIGHT, ZONE & ZERO-ALLOCATION SLIDING AABB COLLISION
  // =========================================================================
  function getFloorHeightAt(xOrVec, b, c) {
    let z = b;
    if (typeof xOrVec === "object" && xOrVec !== null) {
      z = xOrVec.z;
    } else if (arguments.length >= 3 && typeof c === "number") {
      z = c;
    }
    if (z >= -5.0) return 0.0;
    // Hidden radar closet is a flat room beside the stairwell ramp
    const fx = typeof xOrVec === "object" && xOrVec !== null ? xOrVec.x : xOrVec;
    if (typeof fx === "number" && fx < -14.4 && z > -11.0) return 0.0;
    if (z <= -13.0) return -3.0;
    const t = (-5.0 - z) / 8.0;
    return -3.0 * t;
  }

  function getZoneAt(xOrVec, b, c) {
    let x = xOrVec;
    let z = b;
    if (typeof xOrVec === "object" && xOrVec !== null) {
      x = xOrVec.x;
      z = xOrVec.z;
    } else if (arguments.length >= 3 && typeof c === "number") {
      z = c;
    }

    if (z >= 14.0) return ZONES.STREET;
    if (z <= -26.0) return ZONES.ELEVATOR;
    if (z <= -13.0) return ZONES.MORGUE;
    if (z < -5.0 && z > -11.0 && x < -14.4) return ZONES.WEST_BULLPEN; // hidden radar closet
    if (z < -5.0) return ZONES.STAIRWELL;
    if (x >= 7.0) return ZONES.EAST_CELLS;
    if (x <= -7.0) return ZONES.WEST_BULLPEN;
    return ZONES.LOBBY;
  }

  const _slideOut = { x: 0, z: 0 };

  function resolveCircleVsColliders(cx, cz, floorY, radius, bodyHeight = 1.55) {
    let rx = cx;
    let rz = cz;
    const footMinY = floorY + 0.16;
    const headMaxY = floorY + bodyHeight;

    for (let pass = 0; pass < 2; pass += 1) {
      for (let i = 0; i < colliders.length; i += 1) {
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
            const penRight = Math.abs(c.maxX - rx);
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
    let startX = 0;
    let startY = 1.65;
    let startZ = 23.0;

    if (fromPos && typeof fromPos === "object") {
      startX = Number(fromPos.x) || 0;
      startY = Number.isFinite(fromPos.y) ? fromPos.y : 1.65;
      startZ = Number(fromPos.z) || 0;
    }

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
      Number.isFinite(heightOffset) && heightOffset >= -0.25 && heightOffset <= 2.6 ? heightOffset : 1.65;

    const totalMove = Math.hypot(targetX - startX, targetZ - startZ);
    const steps = Math.max(1, Math.ceil(totalMove / 0.25));
    const stepDX = (targetX - startX) / steps;
    const stepDZ = (targetZ - startZ) / steps;

    let curX = startX;
    let curZ = startZ;

    for (let s = 0; s < steps; s += 1) {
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

  // =========================================================================
  // WORLD EVENTS & ANIMATIONS
  // =========================================================================
  function onPlayerArmed(helpers = null) {
    if (playerArmedGatesOpen) return;
    playerArmedGatesOpen = true;
    ep1EastGateCol.enabled = false;
    ep1WestGateCol.enabled = false;
    eastGateSign.setTexture(lobbyGateOpenTex);
    eastGateSign.setMeta("WING UNLOCKED", "SECURITY GATE OPEN – PROCEED", "", "#52b788");
    westGateSign.setTexture(lobbyGateOpenTex);
    westGateSign.setMeta("WING UNLOCKED", "SECURITY GATE OPEN – PROCEED", "", "#52b788");
    helpers?.audio?.playDoorSlide?.();
  }

  function unlockMorgueStairwell() {
    morgueUnlocked = true;
    morgueBlastDoorCollider.enabled = false;
    radarBoardMat.map = radarGreenTex;
    radarBoardMat.emissiveMap = radarGreenTex;
    radarBoardMat.needsUpdate = true;
    radarAlarmLight.color.setHex(0x22c55e);
    radarAlarmLight.intensity = 3.4;
    morgueDoorSign.setTexture(morgueStatusOpenTex);
  }

  function handleWorldInteract(item, helpers = {}) {
    latestWorldHelpers = helpers;
    if (!item) return false;
    if (item.type === "hidden_door") {
      if (openHiddenDoor()) {
        item.consume();
        helpers.audio?.playDoorSlide?.();
        helpers.triggerCameraShake?.(0.12, 0.025);
        helpers.updateHud?.();
        helpers.triggerNavigator?.(true, 3.2);
        helpers.showSubtitle?.(
          "<strong>Radar Server Room open.</strong> Step inside to the Radar Console and patch the patient count.",
          "stamp",
          4200
        );
      }
      return true;
    }
    if (item.type === "breakable_secret") {
      if (typeof item.triggerBreach === "function" && item.triggerBreach()) {
        helpers.audio?.playSecretChime?.();
        helpers.triggerCameraShake?.(0.18, 0.035);
        helpers.showSubtitle?.(
          "<strong>Secret Archive Breached!</strong> Uncovered the hidden <strong>1998 Trial Inspector Badge (+250 PTS)</strong>!",
          "stamp",
          4200
        );
      }
      return true;
    }
    if (item.type === "pickup_relic") {
      item.consume();
      helpers.audio?.playSecretChime?.();
      helpers.flashScreen?.("heal-flash");
      helpers.addScoreBonus?.(item.pointsBonus || 250);
      if (item.stampSlot) helpers.unlockConceptStamp?.(item.stampSlot, item.title);
      if (Array.isArray(item.lines) && item.lines.length > 0) {
        helpers.openClueCard?.({
          kicker: item.subtitle || "SECRET PRECINCT RELIC (+250 PTS)",
          title: item.title,
          bullets: item.lines,
        });
      }
      return true;
    }
    return false;
  }

  function openSecretElevatorWall() {
    secretWallOpened = true;
    secretWallCollider.enabled = false;
    elevatorBeaconLight.intensity = 4.0;
  }

  function setPresetQuality(nextPreset = "standard") {
    currentPreset = nextPreset;
    rainGeo.setDrawRange(0, activeRainDrops * 2);
  }

  function update(dt = 0.016, elapsed = 0, playerPos = null, helpers = null) {
    if (helpers) latestWorldHelpers = helpers;
    const safeDt = Math.min(Math.max(dt, 0.001), 0.1);
    const px = playerPos && typeof playerPos.x === "number" ? playerPos.x : 0;
    const pz = playerPos && typeof playerPos.z === "number" ? playerPos.z : 22.8;
    const py = getFloorHeightAt(px, pz);

    // Indoor roof & facade light occlusion: smoothly block outdoor moonlight & street sirens indoors (0 shader recompiles!)
    const outdoorFactor = Math.max(0.0, Math.min(1.0, (pz - 11.2) / 3.2));
    moonLight.intensity = 1.05 * outdoorFactor;

    // 1. Outdoor Rain Streaks
    const posArr = rainGeo.attributes.position.array;
    const fallSpeed = 16.5 * safeDt;
    for (let i = 0; i < activeRainDrops; i += 1) {
      let y = rainSeeds[i * 3 + 1] - fallSpeed;
      if (y < 0.05) {
        y = 9.8 + Math.random() * 1.4;
      }
      rainSeeds[i * 3 + 1] = y;
      const rx = rainSeeds[i * 3];
      const rz = rainSeeds[i * 3 + 2];
      const b = i * 6;
      posArr[b] = rx;
      posArr[b + 1] = y;
      posArr[b + 2] = rz;
      posArr[b + 3] = rx - 0.07;
      posArr[b + 4] = Math.max(0.02, y - 0.54);
      posArr[b + 5] = rz + 0.04;
    }
    rainGeo.attributes.position.needsUpdate = true;

    // 2. Rotating Police Cruiser Lightbars (strictly room-bounded outside z >= 13.85 + occluded when deep indoors!)
    const sirenGate = Math.max(0.0, Math.min(1.0, (pz - 9.5) / 4.2));
    const s1 = Math.sin(elapsed * 7.5);
    const s2 = Math.cos(elapsed * 8.1);
    cruiserLight1.color.setHex(s1 >= 0 ? 0xff1e38 : 0x2563eb);
    cruiserLight1.intensity = (2.6 + Math.abs(s1) * 2.4) * sirenGate;
    cruiserLight1.position.x = -4.5 + Math.cos(elapsed * 7.5) * 0.45;

    cruiserLight2.color.setHex(s2 >= 0 ? 0x2563eb : 0xff1e38);
    cruiserLight2.intensity = (2.6 + Math.abs(s2) * 2.4) * sirenGate;
    cruiserLight2.position.x = 4.55 + Math.sin(elapsed * 8.1) * 0.45;

    cruiserWest.redMat.color.setHex(s1 >= 0 ? 0xff2a3a : 0x450a0f);
    cruiserWest.blueMat.color.setHex(s1 < 0 ? 0x3b82f6 : 0x0c1e3d);
    cruiserEast.blueMat.color.setHex(s2 >= 0 ? 0x3b82f6 : 0x0c1e3d);
    cruiserEast.redMat.color.setHex(s2 < 0 ? 0xff2a3a : 0x450a0f);

    // 3. Lobby Security Gates, Radar Alarm & Sliding Morgue Blast Doors (stairwell light stays gated behind closed doors!)
    if (playerArmedGatesOpen && lobbyGateAnim < 1) {
      lobbyGateAnim = Math.min(1, lobbyGateAnim + safeDt * 1.45);
      const gateLift = lobbyGateAnim * 2.95;
      ep1EastLobbyGate.position.y = 1.48 + gateLift;
      ep1WestLobbyGate.position.y = 1.48 + gateLift;
      if (lobbyGateAnim >= 1) {
        ep1EastLobbyGate.visible = false;
        ep1WestLobbyGate.visible = false;
      }
    }
    if (!morgueUnlocked) {
      radarAlarmLight.intensity = 2.4 + 1.25 * Math.sin(elapsed * 4.4);
      stairwellLight.distance = 4.0;
    } else {
      if (morgueDoorAnim < 1) {
        morgueDoorAnim = Math.min(1, morgueDoorAnim + safeDt * 1.45);
        const slide = morgueDoorAnim * 1.85;
        morgueDoorLeft.position.x = -0.91 - slide;
        morgueDoorRight.position.x = 0.91 + slide;
      }
      stairwellLight.distance = 4.0 + morgueDoorAnim * 1.8;
    }

    // 4. East Cellblock Flickering Fluorescent Tube
    const flick = Math.sin(elapsed * 19.0) * Math.sin(elapsed * 7.3);
    const dim = flick > 0.72 ? 0.35 : 1.0;
    eastFlickerLight.intensity = 3.6 * dim;
    eastTubeMesh.material.color.setHex(dim < 0.5 ? 0x64748b : 0xe0f2fe);

    // 5. Pulse intact Cryo-Barrel warning domes & bob floating hazard badges!
    const cryoPulse = Math.sin(elapsed * 6.2) > 0;
    for (let i = 0; i < cryoBarrels.length; i++) {
      const cb = cryoBarrels[i];
      if (!cb.detonated) {
        cb.valveBeaconMat.color.setHex(cryoPulse ? 0xff2e38 : 0xf59e0b);
        cb.badgeSprite.position.y = 1.18 + Math.sin(elapsed * 3.2 + i * 1.7) * 0.05;
      }
    }

    // 6. Retract Secret False Wall DOWNWARD into sub-floor shaft when unlocked (beacon stays 0 until opened!)
    if (secretWallOpened && secretWallAnim < 1) {
      secretWallAnim = Math.min(1, secretWallAnim + safeDt * 1.25);
      falseWallGroup.position.y = -3.0 - secretWallAnim * 3.92;
      if (secretWallAnim >= 1) {
        falseWallGroup.visible = false;
      }
    }
    if (doorOpened && doorSlide < 1) {
      doorSlide = Math.min(1, doorSlide + safeDt * 1.5);
      doorGroup.position.y = -doorSlide * 2.6;
      if (doorSlide >= 1) doorGroup.visible = false;
    }
    beaconRotor.rotation.y = elapsed * 4.8;
    if (secretWallOpened) {
      elevatorBeaconLight.intensity = 2.8 + 1.6 * Math.abs(Math.sin(elapsed * 4.8));
      elevatorBeaconLight.position.x = Math.cos(elapsed * 4.8) * 0.45;
    } else {
      elevatorBeaconLight.intensity = 0.0;
    }

    // 7. Gentle pickup rotation (including continuous spin for optional secret relic!)
    for (let i = 0; i < interactables.length; i += 1) {
      const item = interactables[i];
      if (!item.pickupVisual) continue;
      if (item.collected || item.enabled === false || item.active === false) {
        item.pickupVisual.visible = false;
      } else if (item.type !== "breakable_secret") {
        item.pickupVisual.rotation.y =
          item.type === "pickup_relic" ? elapsed * 1.4 : Math.sin(elapsed * 1.9 + i) * 0.16;
      }
    }

    for (let i = 0; i < floatingCallouts.length; i += 1) {
      const fc = floatingCallouts[i];
      if (!fc.parentGroup || !fc.parentGroup.visible || !fc.sprite.visible) continue;
      fc.sprite.position.y = fc.baseY + Math.sin(elapsed * 2.8 + i * 1.3) * 0.032;
      if (fc.ringMat) {
        const pulse = 0.52 + 0.34 * (0.5 + 0.5 * Math.sin(elapsed * 4.2 + i));
        fc.ringMat.opacity = pulse;
      }
      if (playerPos) {
        const gp = fc.parentGroup.position;
        const dist = Math.hypot(gp.x - px, gp.y - py, gp.z - pz);
        const distFade = Math.max(0.0, Math.min(1.0, (16.5 - dist) / 5.5));
        const baseOp = fc.inspected ? 0.52 : 0.96;
        fc.mat.opacity = baseOp * distFade;
      }
    }
  }

  setPresetQuality(currentPreset);
  worldGroup.updateMatrixWorld(true);

  const spawnPoint = new THREE.Vector3(0, 1.65, 22.8);
  const playerSpawn = { x: 0, y: 1.65, floorY: 0, z: 22.8, yaw: 0 };

  function getLocalCeilingHeight(x, z) {
    if (z >= 14.0) return 18.0;
    if (z <= -26.0) return 1.15;
    if (z <= -13.0) return 0.76;
    if (x < -14.4 && z > -11.0) return 3.55;
    if (z < -5.0) {
      const t = Math.max(0, Math.min(1, (-5.0 - z) / 8.0));
      return 3.2 - 2.4 * t;
    }
    if (Math.abs(x) >= 7.0) return 3.55;
    return 3.75;
  }

  function getTrackerChips(state) {
    const armed = Boolean(state?.armed);
    const radar = Boolean(state?.radarSolved);
    const router = Boolean(state?.routerSolved);
    return [
      armed
        ? { label: "1. Armory ✓", status: "done" }
        : { label: "1. Armory", status: "carrying" },
      radar
        ? { label: "2. Radar Console ✓", status: "done" }
        : { label: "2. Radar Console", status: armed ? "carrying" : "" },
      router
        ? { label: "3. Morgue Triage ✓", status: "done" }
        : { label: "3. Morgue Triage", status: radar ? "carrying" : "" },
    ];
  }

  return {
    episode: 1,
    worldGroup,
    spawnPoint,
    spawnYaw: 0,
    playerSpawn,
    spawn: playerSpawn,
    colliders,
    interactables,
    cryoBarrels,
    shootTargets: [],
    kickTargets,
    floatingCallouts,
    worldSigns,
    enemySpawns,
    survivorSpawns,
    preloadTextures,
    prewarmObjects,
    getFloorHeightAt,
    getFloorHeight: getFloorHeightAt,
    getFloorY: getFloorHeightAt,
    getLocalCeilingHeight,
    getZoneAt,
    getZoneName: getZoneAt,
    getTrackerChips,
    resolveMovement,
    handleWorldInteract,
    setVisorActive,
    isRadarDoorRevealed: () => doorRevealed,
    isRadarDoorOpen: () => doorOpened,
    revealHiddenDoor,
    openHiddenDoor,
    setPresetQuality,
    onPlayerArmed,
    unlockMorgueStairwell,
    onRadarSolved: unlockMorgueStairwell,
    setRadarSolved: (solved) => {
      if (solved) unlockMorgueStairwell();
    },
    openSecretElevatorWall,
    update,
  };
}
