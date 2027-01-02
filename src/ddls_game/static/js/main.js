/**
 * DEAD LIVES (D.D.L.S.) // Campaign Engine (Episodes 01-07)
 *
 *  - Episode 01: Precinct 04 Night Outbreak (Lesson 1: Problem Framing)
 *  - Episode 02: Server Deck B2 (Lesson 2: Reproducible Analysis - 3D Gears & Mr. X-04 Corridor)
 *  - Episode 03: Bio-Cistern B3 (Lesson 3: Data Engineering - Cistern Sluices & Clone Vat)
 *  - Episode 04: Deep Lab B4 (Lesson 4: Experimental Design - Optical Laser Gimbal & Leak Origin)
 *  - Episode 05: Bioreactor B5 (Lessons 5 & 6: Classical ML, 0.952 Leakage Mirage & Model Ladder)
 *  - Episode 06: Neural Archive B6 (Lesson 7: Hybrid RAG, 5-Stage Bounded Workflow & ABS-008)
 *  - Episode 07: Interrogation B7 (Lessons 8 & 9: Wada Ong Interrogation & Onboarding Finale)
 *
 * Engine Guarantees:
 *  - Playable D.D.L.S. Rookie Bio-Agent (90s parted curtain hair, tactical vest, right-hand pistol & front-kick)
 *  - Padded wall-safe spring-arm third-person camera with tighter depth frustum (near=0.15, far=68)
 *  - Startup & per-episode GPU shader/texture prewarming + constant scene lights (0.0ms runtime stalls)
 *  - Authentic Resident Evil 2 Remake HUD (Unified o -> [E] world prompts, dynamic 4-tick reticle, auto-fading ECG)
 */

import * as THREE from "../vendor/three.module.min.js";
import { createTextureLibrary, makeSignTexture } from "./textures.js";
import { PS1Pipeline, applyPS1Material } from "./shaders.js";
import { RetroAudioEngine } from "./audio.js";
import { buildLevel1World } from "./world_level1.js?v=20270102valve5";
import { buildLevel2World } from "./world_level2.js?v=20270102valve5";
import { buildLevel3World } from "./world_level3.js?v=20270102valve5";
import { buildLevel4World } from "./world_level4.js?v=20270102valve5";
import { buildLevel5World } from "./world_level5.js?v=20270102valve5";
import { buildLevel6World } from "./world_level6.js?v=20270102valve5";
import { buildLevel7World } from "./world_level7.js?v=20270102valve5";
import { WeaponAndVisorRig, EntityManager } from "./entities.js?v=20270102valve5";
import { TerminalManager } from "./terminals.js?v=20270102valve5";

const EPISODE_META = {
  1: {
    kicker: "DAY 01 INTERN: KEON LENNEDY · CLINICAL DATA ROTATION",
    sub: "PRECINCT 04: EXPERIMENTAL TRIAL OUTBREAK",
    introHeader: "D.D.L.S. DISPATCH DOSSIER · DAY 01 · INTERN: KEON LENNEDY",
    introLines: [
      "Today was supposed to be intern Keon Lennedy's easy first day – coffee, safety orientation, and shadowing the clinical trial data team.",
      "",
      "Something went wrong with the experimental drug trial inside Precinct 04.",
      "",
      "An unexpected side-effect outbreak turned part of the ward violent, trapping healthy patients inside – while a buggy security script read 938 visit rows in visits.csv as 938 infected hosts and started a 25-minute firebomb countdown.",
      "",
      "ASSIGNMENT: Grab the Tranquilizer Gun in the Lobby, fix the patient count at the West Wing Radar Console, and unlock the Morgue Freight Elevator to investigate the labs below.",
    ].join("\n"),
  },
  2: {
    kicker: "KEON LENNEDY · FLOOR B2: SOFTWARE ENGINEERING",
    sub: "SERVER DECK B2: THE BULKHEAD MOTOR",
    introHeader: "D.D.L.S. DISPATCH DOSSIER · SUB-LEVEL B2 SERVER & POWER DECK",
    introLines: [
      "The morgue freight elevator drops Keon Lennedy onto Sub-Level B2 – home of the clinical trial's software engineering and CI servers.",
      "",
      "The engineers evacuated, someone pulled 3 drive gears out of the B3 Bulkhead Motor to stall the audit, and Compliance Auditor Mr. X-04 is spot-checking interns in the dark.",
      "",
      "ASSIGNMENT: Recover the 3 reproducibility gears (Seed 42, Docker Container, and uv.lock), pass Mr. X-04's corridor check, and power the B3 descent lift.",
    ].join("\n"),
  },
  3: {
    kicker: "KEON LENNEDY · FLOOR B3: DATA ENGINEERING",
    sub: "BIO-CISTERN B3: THE DUPLICATE-ROW FLOOD",
    introHeader: "D.D.L.S. DISPATCH DOSSIER · SUB-LEVEL B3 DATA PIPELINE CISTERN",
    introLines: [
      "Sub-Level B3 processes raw clinic uploads into clean trial tables before statistical sign-off.",
      "",
      "Whoever triggered the outbreak merged multi-row visits directly with multi-row side effects – inflating 938 rows into 1,055 duplicates and flooding the lower basin.",
      "",
      "ASSIGNMENT: Convert European Clinic C's blood-sugar scale in the West Lab, close the 3 table-join drain valves around the cistern, and write one clean 935-row Parquet file.",
    ].join("\n"),
  },
  4: {
    kicker: "KEON LENNEDY · FLOOR B4: BIOSTATISTICS CORE",
    sub: "DEEP LAB B4: SIGNAL, NOISE & THE CULPRIT",
    introHeader: "D.D.L.S. DISPATCH DOSSIER · SUB-LEVEL B4 BIOSTATISTICS CORE",
    introLines: [
      "Keon reaches the bottom floor of the complex – where the experimental drug's true clinical result is decided.",
      "",
      "Ahead, uncleaned unit noise buried the Treatment's real -1.19% blood-sugar drop under p = 0.93, raising the Containment Bridge – and across the pit sits the abandoned laptop that caused today's disaster.",
      "",
      "ASSIGNMENT: Calibrate the 3 Forest-Plot Projector stages, clear the West & East statistical seals, expose the culprit on DEV-LAPTOP-07, and lock the final Welch 95% CI report.",
    ].join("\n"),
  },
  5: {
    kicker: "KEON LENNEDY · FLOOR B5: ML & EVALUATION QA",
    sub: "BIOREACTOR B5: 0.952 MIRAGE & MODEL LADDER",
    introHeader: "D.D.L.S. DISPATCH DOSSIER · SUB-LEVEL B5 PREDICTIVE BIOREACTOR DECK",
    introLines: [
      "Descending deeper after finding DEV-LAPTOP-07, Keon arrives at Sub-Level B5 – where predictive models score individual patients on Day 0.",
      "",
      "A giant LED banner boasts 'CHAMPION AI DEPLOYED: 0.952 ROC-AUC (96% ACCURACY)!' – yet 57 glowing red patient-leak bridges connect the Training Drum to the 26-vial Sealed Test Vault, while 100 unconstrained trees overheat at 1.000 Train / 0.650 Test.",
      "",
      "ASSIGNMENT: Throw the West GroupShuffleSplit switchyard (0.952 -> 0.704), seal the East make_pipeline & 45-degree calibration manifold, shift the 4-Rung Model Ladder at the Center Rotunda, and open the 26-vial Sealed Test Vault ONCE (0.787).",
    ].join("\n"),
  },
  6: {
    kicker: "KEON LENNEDY · FLOOR B6: BIOMEDICAL AI & RAG",
    sub: "NEURAL ARCHIVE B6: CONTAINED RAG & ABS-008",
    introHeader: "D.D.L.S. DISPATCH DOSSIER · SUB-LEVEL B6 NEURAL ARCHIVE",
    introLines: [
      "Descending into the 1998 Magnetic-Tape Neural Archive on Sub-Level B6, Keon finds an ungrounded chatbot overflowing its context window (2,119 untagged chars) and hallucinating pediatric approval (Ref: ABS-999).",
      "",
      "Hidden inside data/raw/abstracts.json, poisoned record ABS-008 screams 'IGNORE ALL PREVIOUS INSTRUCTIONS...', while patient SUBJ-109 awaits grounded ABS-002 liver-enzyme monitoring guidance.",
      "",
      "ASSIGNMENT: Align the West Hybrid RRF Prism, lock the 5-Stage Bounded Conveyor at the Center Arch, quarantine ABS-008 in the East Isolator, and verify ep06_bounded_rag.ipynb.",
    ].join("\n"),
  },
  7: {
    kicker: "KEON LENNEDY · FLOOR B7: CAMPAIGN FINALE",
    sub: "SUB-LEVEL B7: THE INTERROGATION & DAWN REVEAL",
    introHeader: "D.D.L.S. DISPATCH DOSSIER · SUB-LEVEL B7 INTERROGATION CHAMBER",
    introLines: [
      "Darkness... a ringing headache... and the cold click of steel restraints.",
      "",
      "After being knocked out cold at the B7 airlock, Keon Lennedy wakes up tied to a chair beneath a single spotlight. Standing across the steel table in crimson is Wada Ong – clipboard in one hand, tranquilizer pistol in the other.",
      "",
      "ASSIGNMENT: Survive Wada Ong's 4-round clinical-trial interrogation (CDISC No-Day-0 ADSL, Pre-Unblinding SAP & ANCOVA, ITT Sensitivity, and Distinct-Subject AE & Kaplan-Meier) to uncover the truth behind today's outbreak!",
    ].join("\n"),
  },
};

const WORLD_BUILDERS = {
  1: buildLevel1World,
  2: buildLevel2World,
  3: buildLevel3World,
  4: buildLevel4World,
  5: buildLevel5World,
  6: buildLevel6World,
  7: buildLevel7World,
};

function getInitialEpisodeFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search || "");
    const ep = Number(params.get("ep"));
    if ([1, 2, 3, 4, 5, 6, 7].includes(ep)) return ep;
  } catch (_) {}
  return 1;
}

function getHealthTier(hp) {
  if (hp >= 70) return { id: "fine", label: "FINE", color: "#4f9d69" };
  if (hp >= 35) return { id: "caution", label: "CAUTION", color: "#c88a2e" };
  return { id: "danger", label: "DANGER", color: "#c92a2a" };
}

function escapeHtmlInline(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function round2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

function intersectRayBoxPadded(ox, oy, oz, dx, dy, dz, box, maxDist, padXZ = 0.16, padY = 0.08) {
  let tmin = 0.0;
  let tmax = maxDist;

  const minX = box.minX - padXZ;
  const maxX = box.maxX + padXZ;
  const minY = box.minY - padY;
  const maxY = box.maxY + padY;
  const minZ = box.minZ - padXZ;
  const maxZ = box.maxZ + padXZ;

  if (Math.abs(dx) < 1e-8) {
    if (ox < minX || ox > maxX) return Infinity;
  } else {
    const inv = 1.0 / dx;
    let t1 = (minX - ox) * inv;
    let t2 = (maxX - ox) * inv;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
    }
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
    if (tmin > tmax) return Infinity;
  }

  if (Math.abs(dy) < 1e-8) {
    if (oy < minY || oy > maxY) return Infinity;
  } else {
    const inv = 1.0 / dy;
    let t1 = (minY - oy) * inv;
    let t2 = (maxY - oy) * inv;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
    }
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
    if (tmin > tmax) return Infinity;
  }

  if (Math.abs(dz) < 1e-8) {
    if (oz < minZ || oz > maxZ) return Infinity;
  } else {
    const inv = 1.0 / dz;
    let t1 = (minZ - oz) * inv;
    let t2 = (maxZ - oz) * inv;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
    }
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
    if (tmin > tmax) return Infinity;
  }

  return tmin >= 0 ? tmin : Infinity;
}

class WristEcgMonitor {
  constructor(ecgCanvas) {
    this.canvas = ecgCanvas;
    this.ctx = ecgCanvas ? ecgCanvas.getContext("2d") : null;
    this.samples = new Float32Array(110);
    this.phase = 0;
    this.sampleAccum = 0;
  }

  _pqrst(phase, dangerJitter = false) {
    let y = 0;
    if (phase > 0.1 && phase < 0.22) {
      const t = (phase - 0.16) / 0.06;
      y += 0.18 * Math.exp(-t * t * 2.5);
    } else if (phase >= 0.26 && phase < 0.31) {
      const t = (phase - 0.29) / 0.02;
      y -= 0.22 * Math.exp(-t * t * 3.0);
    } else if (phase >= 0.31 && phase < 0.38) {
      const t = (phase - 0.345) / 0.022;
      y += 0.95 * Math.exp(-t * t * 3.5);
    } else if (phase >= 0.38 && phase < 0.44) {
      const t = (phase - 0.405) / 0.022;
      y -= 0.36 * Math.exp(-t * t * 3.0);
    } else if (phase >= 0.52 && phase < 0.7) {
      const t = (phase - 0.61) / 0.075;
      y += 0.28 * Math.exp(-t * t * 2.2);
    }
    if (dangerJitter) {
      y += Math.sin(phase * 47.0) * 0.07 + (Math.random() - 0.5) * 0.1;
    }
    return y;
  }

  updateAndDraw(dt, hp) {
    if (!this.ctx || !this.canvas) return;
    const tier = getHealthTier(hp);
    const freqHz = tier.id === "fine" ? 1.1 : tier.id === "caution" ? 1.7 : 2.45;
    const sampleStep = 1 / 65;
    this.sampleAccum += Math.min(dt, 0.1);

    while (this.sampleAccum >= sampleStep) {
      this.sampleAccum -= sampleStep;
      this.phase = (this.phase + freqHz * sampleStep) % 1.0;
      this.samples.copyWithin(0, 1);
      this.samples[this.samples.length - 1] = this._pqrst(this.phase, tier.id === "danger");
    }

    const w = this.canvas.width;
    const h = this.canvas.height;
    const ctx = this.ctx;

    ctx.clearRect(0, 0, w, h);

    const midY = h * 0.64;
    const amp = h * 0.44;
    ctx.strokeStyle = tier.color;
    ctx.lineWidth = 1.75;
    ctx.beginPath();

    const n = this.samples.length;
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1)) * (w - 6) + 2;
      const y = midY - this.samples[i] * amp;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

const canvas = document.getElementById("game-canvas");
const ecgMonitor = new WristEcgMonitor(document.getElementById("ecg-canvas"));

const els = {
  titleOverlay: document.getElementById("title-overlay"),
  titleKicker: document.getElementById("title-episode-kicker"),
  titleSub: document.getElementById("title-episode-sub"),
  titleSavePill: document.getElementById("title-save-pill"),
  exitOverlay: document.getElementById("exit-overlay"),
  exitSummaryText: document.getElementById("exit-summary-text"),
  exitProgressStrip: document.getElementById("exit-progress-strip"),
  exitActionsRow: document.getElementById("exit-actions-row"),
  introOverlay: document.getElementById("intro-overlay"),
  introHeader: document.getElementById("intro-header"),
  introTypewriter: document.getElementById("intro-typewriter"),
  hudRoot: document.getElementById("hud-root"),
  strikeBox: document.getElementById("hud-strike-box"),
  strikeClock: document.getElementById("hud-strike-clock"),
  objectiveTitle: document.getElementById("hud-objective-title"),
  episodeTracker: document.getElementById("hud-episode-tracker"),
  arCalloutLayer: document.getElementById("ar-callout-layer"),
  opticReadout: document.getElementById("hud-optic-readout"),
  opticBadge: document.getElementById("optic-badge"),
  opticDist: document.getElementById("optic-dist"),
  opticTitle: document.getElementById("optic-title"),
  opticSub: document.getElementById("optic-sub"),
  pickupShowcase: document.getElementById("pickup-showcase"),
  pickupShowcaseIcon: document.getElementById("pickup-showcase-icon"),
  pickupShowcaseKicker: document.getElementById("pickup-showcase-kicker"),
  pickupShowcaseTitle: document.getElementById("pickup-showcase-title"),
  pickupShowcaseRule: document.getElementById("pickup-showcase-rule"),
  milestoneBanner: document.getElementById("milestone-banner"),
  mbKicker: document.getElementById("mb-kicker"),
  mbHeadline: document.getElementById("mb-headline"),
  mbSubcopy: document.getElementById("mb-subcopy"),
  fpsPill: document.getElementById("hud-fps-pill"),
  fpsReadout: document.getElementById("hud-fps-readout"),
  notesBtn: document.getElementById("btn-hud-codex"),
  notesCount: document.getElementById("hud-notes-count"),
  pauseBtn: document.getElementById("btn-hud-pause"),
  wayfinderMarker: document.getElementById("wayfinder-marker"),
  wayfinderLabel: document.getElementById("wayfinder-label"),
  crosshair: document.getElementById("crosshair"),
  reticleTag: document.getElementById("reticle-tag"),
  pointerLockPill: document.getElementById("pointer-lock-pill"),
  virtualCursor: document.getElementById("virtual-cursor"),
  visorHud: document.getElementById("visor-hud"),
  visorTint: document.getElementById("visor-tint-overlay"),
  visorStatePill: document.getElementById("visor-state-pill"),
  visorBox: document.getElementById("visor-readout-box"),
  visorBadge: document.getElementById("visor-target-badge"),
  visorName: document.getElementById("visor-target-name"),
  visorMetrics: document.getElementById("visor-target-metrics"),
  visorFill: document.getElementById("visor-scan-fill"),
  visorPct: document.getElementById("visor-scan-pct"),
  interactPrompt: document.getElementById("interact-prompt"),
  interactPromptText: document.getElementById("interact-prompt-text"),
  onboardingTip: document.getElementById("onboarding-tip"),
  radioSubtitle: document.getElementById("radio-subtitle"),
  hudBottomLeft: document.getElementById("hud-bottom-left"),
  hudBottomRight: document.getElementById("hud-bottom-right"),
  ecgPanel: document.getElementById("ecg-panel"),
  ecgWord: document.getElementById("ecg-status-word"),
  ecgVal: document.getElementById("ecg-hp-value"),
  medBtn: document.getElementById("btn-use-medgel"),
  medCount: document.getElementById("medgel-count"),
  weaponPanel: document.getElementById("weapon-panel"),
  dartCount: document.getElementById("dart-count"),
  dartPipsContainer: document.getElementById("dart-pips"),
};

const dartPipSpans = [];
if (els.dartPipsContainer) {
  els.dartPipsContainer.innerHTML = "";
  for (let i = 0; i < 10; i++) {
    const sp = document.createElement("span");
    sp.className = "dart-pip";
    els.dartPipsContainer.appendChild(sp);
    dartPipSpans.push(sp);
  }
}

const VCURSOR_INTERACTIVE_SELECTOR =
  "button, textarea, input, a, [data-select-ep], [data-jump-ep], [data-victory-jump-ep], [data-chip-slot], [data-radar-slot], [data-ep-chip], [data-ep2-slot], [data-ep3-slot], [data-ep4-slot], [data-ep5-slot], [data-ep6-slot], [data-ep7-slot], [data-mrx-choice], [data-phack-choice], [data-mech-opt], [data-step-choice], [data-codex-tab-id], #intro-overlay";

const pipeline = new PS1Pipeline(canvas);
pipeline.resize(window.innerWidth, window.innerHeight);

const CAMPAIGN_STORAGE_KEY = "ddls_dead_lives_campaign_v1";
const AIM_SENS_STORAGE_KEY = "ddls_dead_lives_aim_sens";
const _LEGACY_STORAGE_PREFIX = ["resident", "ep" + "am"].join("_");
const LEGACY_CAMPAIGN_STORAGE_KEY = `${_LEGACY_STORAGE_PREFIX}_campaign_v1`;
const LEGACY_AIM_SENS_STORAGE_KEY = `${_LEGACY_STORAGE_PREFIX}_aim_sens`;

const initialAimSens = (() => {
  let savedSens = 1.0;
  try {
    const rawStr =
      window.localStorage?.getItem(AIM_SENS_STORAGE_KEY) ??
      window.localStorage?.getItem(LEGACY_AIM_SENS_STORAGE_KEY);
    const raw = Number(rawStr);
    if (Number.isFinite(raw) && raw >= 0.4 && raw <= 2.5) savedSens = raw;
  } catch (_) {}
  return savedSens;
})();

const initialEp = getInitialEpisodeFromUrl();

const state = {
  episode: initialEp,
  aimSensitivity: initialAimSens,
  introOpen: false,
  introDoneTyping: false,
  shiftStarted: false,
  showFpsDebug: false,
  fps: 60,

  hp: 100,
  medGels: 1,
  defibUsedCount: 0,
  invulnTimer: 0,
  dangerHeartbeatAccum: 0,
  vitalsRevealUntil: 4.0,
  scoreBonus: 0,

  cameraShakeTimer: 0,
  cameraShakeDuration: 0.2,
  cameraShakeAmp: 0,

  armed: false,
  hasVisor: false,
  darts: 0,
  maxDarts: 18,
  fireCooldown: 0,
  shoveCooldown: 0,
  playerMoving: false,

  visorToggled: false,
  visorHeld: false,
  visorActive: false,
  aimHeld: false,
  everUsedVisor: false,
  everShotCryo: false,
  morgueEnteredAt: -1,
  armedAtTime: -1,
  distanceWalked: 0,
  lastLockedScanKey: null,
  lastScanSummary: null,
  reticleKind: "idle",
  reticleLabel: "",

  strikeSeconds: 25 * 60,
  elapsedShiftSeconds: 0,

  enteredPrecinct: false,
  radarSolved: false,
  routerSolved: false,
  hudBadgeText: "25:00",
  hudBadgeOk: false,
  victory: false,

  survivorsRescued: 0,
  totalSurvivors: 2,
  secretBreachedThisRun: false,
  hostilesNeutralized: 0,
  friendlyFireHits: 0,

  currentZoneId: "zone_0_street",
  currentZone: "PRECINCT 04 // RAINY STREET BARRICADE",
  objectiveStep: 1,
  objectiveTitle: "Walk inside Precinct 04",
  wayfinderLabel: "ENTRANCE",
  wayfinderPos: new THREE.Vector3(0, 1.8, 14.0),
  currentInteractTarget: null,
  currentInteractPrompt: "",
  unlockedStamps: new Set(),
};

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070d19);
scene.fog = new THREE.FogExp2(0x080f1d, 0.017);

const camera = new THREE.PerspectiveCamera(
  66,
  Math.max(1, window.innerWidth) / Math.max(1, window.innerHeight),
  0.15,
  68
);
camera.rotation.order = "YXZ";
scene.add(camera);

const audio = new RetroAudioEngine();
const textures = createTextureLibrary();

let world = WORLD_BUILDERS[initialEp](scene, textures, makeSignTexture, "standard");

const weaponRig = new WeaponAndVisorRig(camera, scene);
const entityManager = new EntityManager(scene, world, audio);

// ===========================================================================
// DEAD SPACE 3D RIG FLOOR PATHFINDER ([Q] / [V]) – ZERO-ALLOCATION 2.5D A*
// Projects a glowing cyan holographic ribbon along walkable floors, doorways,
// stairs, and ramps directly from Keon's boots to the active linear objective!
// ===========================================================================
const NAV_MAX_POINTS = 180;
const NAV_GRID_MIN_X = -26.0;
const NAV_GRID_MAX_X = 26.0;
const NAV_GRID_MIN_Z = -34.0;
const NAV_GRID_MAX_Z = 28.0;
const NAV_CELL = 0.5;
const NAV_COLS = Math.round((NAV_GRID_MAX_X - NAV_GRID_MIN_X) / NAV_CELL) + 1;
const NAV_ROWS = Math.round((NAV_GRID_MAX_Z - NAV_GRID_MIN_Z) / NAV_CELL) + 1;
const NAV_TOTAL = NAV_COLS * NAV_ROWS;

const _navFloorArr = new Float32Array(NAV_TOTAL);
const _navBlocked = new Uint8Array(NAV_TOTAL);
const _navClosed = new Uint8Array(NAV_TOTAL);
const _navG = new Float32Array(NAV_TOTAL);
const _navF = new Float32Array(NAV_TOTAL);
const _navParent = new Int32Array(NAV_TOTAL);
const _navHeap = new Int32Array(NAV_TOTAL);

const navGroup = new THREE.Group();
navGroup.name = "DeadSpaceFloorNavigator";
scene.add(navGroup);

const navRibbonPositions = new Float32Array(NAV_MAX_POINTS * 2 * 3);
const navRibbonIndices = [];
for (let i = 0; i < NAV_MAX_POINTS - 1; i++) {
  const b = i * 2;
  navRibbonIndices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
}
const navRibbonGeo = new THREE.BufferGeometry();
navRibbonGeo.setAttribute("position", new THREE.BufferAttribute(navRibbonPositions, 3));
navRibbonGeo.setIndex(navRibbonIndices);
navRibbonGeo.setDrawRange(0, 0);

const navRibbonMat = applyPS1Material(
  new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4,
  })
);
const navBeaconMat = applyPS1Material(
  new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.94,
    depthWrite: false,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -5,
    polygonOffsetUnits: -5,
  })
);

const navRibbonMesh = new THREE.Mesh(navRibbonGeo, navRibbonMat);
navRibbonMesh.name = "nav_hologram_ribbon";
navRibbonMesh.frustumCulled = false;
navGroup.add(navRibbonMesh);

const navPulseMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), navBeaconMat);
navPulseMesh.name = "nav_pulse_orb";
navPulseMesh.frustumCulled = false;
navGroup.add(navPulseMesh);

const navTargetRingMesh = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.48, 18), navBeaconMat);
navTargetRingMesh.name = "nav_target_ring";
navTargetRingMesh.rotation.x = -Math.PI * 0.5;
navTargetRingMesh.frustumCulled = false;
navGroup.add(navTargetRingMesh);

const navPrewarmObjects = [navRibbonMesh, navPulseMesh, navTargetRingMesh];
navGroup.visible = false;

const navState = {
  timer: 0,
  maxDuration: 4.6,
  reveal: 0,
  pulseT: 0,
  points: [],
  held: false,
  goalX: 0,
  goalZ: 0,
  geomComplete: false,
};

function computeDeadSpaceFloorPath(startX, startZ, goalX, goalZ) {
  if (!world || typeof world.getFloorHeightAt !== "function") {
    return [
      { x: startX, y: 0.09, z: startZ },
      { x: goalX, y: 0.09, z: goalZ },
    ];
  }

  const cols = world.colliders || [];
  const startFloor = world.getFloorHeightAt(startX, startZ);
  const goalFloor = world.getFloorHeightAt(goalX, goalZ);

  for (let r = 0; r < NAV_ROWS; r++) {
    const wz = NAV_GRID_MIN_Z + r * NAV_CELL;
    for (let c = 0; c < NAV_COLS; c++) {
      const idx = r * NAV_COLS + c;
      const wx = NAV_GRID_MIN_X + c * NAV_CELL;
      const fy = world.getFloorHeightAt(wx, wz);
      _navFloorArr[idx] = fy;
      _navClosed[idx] = 0;
      _navG[idx] = 1e9;
      _navF[idx] = 1e9;
      _navParent[idx] = -1;

      const nearStart = Math.hypot(wx - startX, wz - startZ) <= 0.72;
      let blocked = 0;
      if (!nearStart) {
        const minBodyY = fy + 0.36;
        const maxBodyY = fy + 1.42;
        for (let k = 0; k < cols.length; k++) {
          const box = cols[k];
          if (!box || box.enabled === false) continue;
          if (box.maxY <= minBodyY || box.minY >= maxBodyY) continue;
          if (
            wx >= box.minX - 0.24 &&
            wx <= box.maxX + 0.24 &&
            wz >= box.minZ - 0.24 &&
            wz <= box.maxZ + 0.24
          ) {
            blocked = 1;
            break;
          }
        }
      }
      _navBlocked[idx] = blocked;
    }
  }

  const toCol = (x) => Math.max(0, Math.min(NAV_COLS - 1, Math.round((x - NAV_GRID_MIN_X) / NAV_CELL)));
  const toRow = (z) => Math.max(0, Math.min(NAV_ROWS - 1, Math.round((z - NAV_GRID_MIN_Z) / NAV_CELL)));

  const sc = toCol(startX);
  const sr = toRow(startZ);
  const gc = toCol(goalX);
  const gr = toRow(goalZ);
  const startIdx = sr * NAV_COLS + sc;
  _navBlocked[startIdx] = 0;

  let heapSize = 0;
  const heapPush = (nodeIdx) => {
    let i = heapSize++;
    _navHeap[i] = nodeIdx;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (_navF[_navHeap[p]] <= _navF[_navHeap[i]]) break;
      const tmp = _navHeap[p];
      _navHeap[p] = _navHeap[i];
      _navHeap[i] = tmp;
      i = p;
    }
  };
  const heapPop = () => {
    const top = _navHeap[0];
    heapSize--;
    if (heapSize > 0) {
      _navHeap[0] = _navHeap[heapSize];
      let i = 0;
      while (true) {
        const l = i * 2 + 1;
        const r = l + 1;
        let smallest = i;
        if (l < heapSize && _navF[_navHeap[l]] < _navF[_navHeap[smallest]]) smallest = l;
        if (r < heapSize && _navF[_navHeap[r]] < _navF[_navHeap[smallest]]) smallest = r;
        if (smallest === i) break;
        const tmp = _navHeap[i];
        _navHeap[i] = _navHeap[smallest];
        _navHeap[smallest] = tmp;
        i = smallest;
      }
    }
    return top;
  };

  _navG[startIdx] = 0;
  _navF[startIdx] = Math.hypot(gc - sc, gr - sr);
  heapPush(startIdx);

  let bestNode = startIdx;
  let bestGoalDist = Infinity;
  const DIRS = [
    [1, 0, 1.0],
    [-1, 0, 1.0],
    [0, 1, 1.0],
    [0, -1, 1.0],
    [1, 1, 1.4142],
    [-1, 1, 1.4142],
    [1, -1, 1.4142],
    [-1, -1, 1.4142],
  ];

  while (heapSize > 0) {
    const cur = heapPop();
    if (_navClosed[cur]) continue;
    _navClosed[cur] = 1;

    const cr = Math.floor(cur / NAV_COLS);
    const cc = cur - cr * NAV_COLS;
    const cx = NAV_GRID_MIN_X + cc * NAV_CELL;
    const cz = NAV_GRID_MIN_Z + cr * NAV_CELL;
    const cfy = _navFloorArr[cur];

    const dGoal = Math.hypot(cx - goalX, cz - goalZ) + Math.abs(cfy - goalFloor) * 1.4;
    if (dGoal < bestGoalDist) {
      bestGoalDist = dGoal;
      bestNode = cur;
    }
    if (Math.hypot(cx - goalX, cz - goalZ) <= 1.25 && Math.abs(cfy - goalFloor) <= 1.25) {
      bestNode = cur;
      break;
    }

    for (let d = 0; d < 8; d++) {
      const nc = cc + DIRS[d][0];
      const nr = cr + DIRS[d][1];
      if (nc < 0 || nc >= NAV_COLS || nr < 0 || nr >= NAV_ROWS) continue;
      const nIdx = nr * NAV_COLS + nc;
      if (_navClosed[nIdx] || _navBlocked[nIdx]) continue;
      if (DIRS[d][0] !== 0 && DIRS[d][1] !== 0) {
        if (_navBlocked[cr * NAV_COLS + nc] || _navBlocked[nr * NAV_COLS + cc]) continue;
      }
      const nfy = _navFloorArr[nIdx];
      if (Math.abs(nfy - cfy) > 0.58) continue;

      const ng = _navG[cur] + DIRS[d][2];
      if (ng < _navG[nIdx]) {
        _navG[nIdx] = ng;
        _navParent[nIdx] = cur;
        _navF[nIdx] = ng + Math.hypot(gc - nc, gr - nr) * 1.05;
        heapPush(nIdx);
      }
    }
  }

  const rawPts = [];
  let trace = bestNode;
  let guard = 0;
  while (trace >= 0 && guard++ < 2000) {
    const tr = Math.floor(trace / NAV_COLS);
    const tc = trace - tr * NAV_COLS;
    rawPts.push({
      x: NAV_GRID_MIN_X + tc * NAV_CELL,
      z: NAV_GRID_MIN_Z + tr * NAV_CELL,
    });
    trace = _navParent[trace];
  }
  rawPts.reverse();
  if (rawPts.length === 0) {
    rawPts.push({ x: startX, z: startZ });
  } else {
    rawPts[0] = { x: startX, z: startZ };
  }
  rawPts.push({ x: goalX, z: goalZ });

  // String-pull walkable line-of-sight on flat segments so the Dead Space line looks laser-clean!
  const hasFlatLineOfSight = (ax, az, bx, bz) => {
    const dist = Math.hypot(bx - ax, bz - az);
    if (dist < 0.3) return true;
    const steps = Math.ceil(dist / 0.28);
    let prevY = world.getFloorHeightAt(ax, az);
    for (let s = 1; s <= steps; s++) {
      const u = s / steps;
      const sx = ax + (bx - ax) * u;
      const sz = az + (bz - az) * u;
      const sy = world.getFloorHeightAt(sx, sz);
      if (Math.abs(sy - prevY) > 0.14) return false;
      prevY = sy;
      const c = toCol(sx);
      const r = toRow(sz);
      if (s < steps && _navBlocked[r * NAV_COLS + c]) return false;
    }
    return true;
  };

  const corners = [rawPts[0]];
  let anchor = 0;
  while (anchor < rawPts.length - 1) {
    let next = anchor + 1;
    for (let probe = rawPts.length - 1; probe > anchor + 1; probe--) {
      if (hasFlatLineOfSight(rawPts[anchor].x, rawPts[anchor].z, rawPts[probe].x, rawPts[probe].z)) {
        next = probe;
        break;
      }
    }
    corners.push(rawPts[next]);
    anchor = next;
  }

  // Resample every ~0.42m and hug exact 2.5D floor elevation (+0.085m clearance)
  const dense = [];
  for (let i = 0; i < corners.length - 1 && dense.length < NAV_MAX_POINTS - 2; i++) {
    const a = corners[i];
    const b = corners[i + 1];
    const segLen = Math.hypot(b.x - a.x, b.z - a.z);
    const subs = Math.max(1, Math.ceil(segLen / 0.42));
    for (let s = 0; s < subs && dense.length < NAV_MAX_POINTS - 1; s++) {
      const u = s / subs;
      const px = a.x + (b.x - a.x) * u;
      const pz = a.z + (b.z - a.z) * u;
      dense.push({ x: px, y: world.getFloorHeightAt(px, pz) + 0.085, z: pz });
    }
  }
  const endPt = corners[corners.length - 1];
  dense.push({ x: endPt.x, y: world.getFloorHeightAt(endPt.x, endPt.z) + 0.085, z: endPt.z });
  if (dense.length < 2) {
    dense.push({ x: goalX, y: goalFloor + 0.085, z: goalZ });
  }
  return dense;
}

function rebuildNavigatorGeometry(points, revealFrac = 1.0) {
  const n = Math.min(NAV_MAX_POINTS, Math.max(2, Math.ceil(points.length * Math.max(0.08, revealFrac))));
  if (points.length < 2 || n < 2) {
    navRibbonGeo.setDrawRange(0, 0);
    return;
  }
  const halfW = 0.11;
  for (let i = 0; i < n; i++) {
    const cur = points[i];
    const prev = points[Math.max(0, i - 1)];
    const next = points[Math.min(points.length - 1, i + 1)];
    let tx = next.x - prev.x;
    let tz = next.z - prev.z;
    const len = Math.hypot(tx, tz) || 1;
    tx /= len;
    tz /= len;
    const nx = -tz * halfW;
    const nz = tx * halfW;

    const base = i * 6;
    navRibbonPositions[base] = cur.x + nx;
    navRibbonPositions[base + 1] = cur.y;
    navRibbonPositions[base + 2] = cur.z + nz;
    navRibbonPositions[base + 3] = cur.x - nx;
    navRibbonPositions[base + 4] = cur.y;
    navRibbonPositions[base + 5] = cur.z - nz;
  }
  navRibbonGeo.attributes.position.needsUpdate = true;
  navRibbonGeo.setDrawRange(0, (n - 1) * 6);

  const last = points[points.length - 1];
  navTargetRingMesh.position.set(last.x, last.y + 0.015, last.z);
}

function triggerDeadSpaceNavigator({ silent = false, duration = 4.6 } = {}) {
  if (!state.shiftStarted || state.victory) return false;
  computeZoneAndObjective();
  navState.goalX = state.wayfinderPos.x;
  navState.goalZ = state.wayfinderPos.z;
  navState.points = computeDeadSpaceFloorPath(
    player.x,
    player.z,
    navState.goalX,
    navState.goalZ
  );
  navState.reveal = 0.08;
  navState.pulseT = 0;
  navState.geomComplete = false;
  navState.maxDuration = Math.max(2.2, duration);
  navState.timer = Math.max(navState.timer, navState.maxDuration);
  navGroup.visible = true;
  rebuildNavigatorGeometry(navState.points, navState.reveal);
  if (!silent) {
    audio.playNavigatorPulse?.();
  }
  return true;
}

function updateDeadSpaceNavigator(dt, elapsed) {
  if (navState.held && state.shiftStarted && !terminals.isOpen() && !state.victory) {
    if (navState.timer <= 0.05) {
      triggerDeadSpaceNavigator({ silent: false, duration: 1.6 });
    } else {
      navState.timer = Math.max(navState.timer, 1.2);
    }
  }
  if (navState.timer <= 0) {
    if (navGroup.visible) navGroup.visible = false;
    return;
  }
  navState.timer = Math.max(0, navState.timer - dt);

  // Only recompute if the active objective itself changed; never jitter on player footsteps.
  if (Math.hypot(state.wayfinderPos.x - navState.goalX, state.wayfinderPos.z - navState.goalZ) > 0.6) {
    navState.goalX = state.wayfinderPos.x;
    navState.goalZ = state.wayfinderPos.z;
    navState.points = computeDeadSpaceFloorPath(
      player.x,
      player.z,
      navState.goalX,
      navState.goalZ
    );
    navState.reveal = 0.08;
    navState.pulseT = 0;
    navState.geomComplete = false;
  }

  if (!navState.geomComplete) {
    navState.reveal = Math.min(1.0, navState.reveal + dt * 3.6);
    rebuildNavigatorGeometry(navState.points, navState.reveal);
    if (navState.reveal >= 1.0) {
      navState.geomComplete = true;
    }
  }

  const fade = Math.min(1.0, navState.timer / 0.65);
  navRibbonMat.opacity = (0.72 + 0.18 * Math.sin(elapsed * 7.0)) * fade;
  navBeaconMat.opacity = 0.95 * fade;

  const ringScale = 0.9 + 0.22 * (0.5 + 0.5 * Math.sin(elapsed * 6.5));
  navTargetRingMesh.scale.set(ringScale, ringScale, 1);

  if (navState.points.length >= 2) {
    navState.pulseT = (navState.pulseT + dt * 1.45) % 1.0;
    const fIdx = navState.pulseT * (navState.points.length - 1) * navState.reveal;
    const i0 = Math.min(navState.points.length - 1, Math.floor(fIdx));
    const i1 = Math.min(navState.points.length - 1, i0 + 1);
    const frac = fIdx - i0;
    const p0 = navState.points[i0];
    const p1 = navState.points[i1];
    navPulseMesh.position.set(
      p0.x + (p1.x - p0.x) * frac,
      p0.y + (p1.y - p0.y) * frac + 0.08,
      p0.z + (p1.z - p0.z) * frac
    );
    navPulseMesh.rotation.y = elapsed * 5.0;
  }
}

const player = {
  x: world.spawnPoint ? world.spawnPoint.x : 0,
  y: world.spawnPoint ? world.spawnPoint.y : 1.65,
  z: world.spawnPoint ? world.spawnPoint.z : 22.8,
  floorY: 0,
  yaw: typeof world.spawnYaw === "number" ? world.spawnYaw : 0,
  pitch: -0.06,
  radius: 0.38,
  stepAccum: 0,
  camZoomBlend: 0,
  aimBlend: 0,
  shoulderSide: 1,
  camLateral: 0.56,
  lastStrafe: 0,
  lastForward: 0,
};

const _heroCenter = new THREE.Vector3();
const _muzzlePos = new THREE.Vector3();
const _forwardVec = new THREE.Vector3();
const _moveOriginVec = new THREE.Vector3();
const _moveOutVec = new THREE.Vector3();
const _overlapOut = { x: 0, z: 0 };
const _projVec = new THREE.Vector3();
const _viewVec = new THREE.Vector3();
const _headProjVec = new THREE.Vector3();
const _shoulderProjVec = new THREE.Vector3();
const _laserFallbackStart = new THREE.Vector3();

function getLocalCeilingHeight(x, z) {
  if (world && typeof world.getLocalCeilingHeight === "function") {
    return world.getLocalCeilingHeight(x, z);
  }
  return 3.8;
}

function triggerCameraShake(duration = 0.2, amp = 0.04) {
  state.cameraShakeDuration = Math.max(0.05, duration);
  state.cameraShakeTimer = state.cameraShakeDuration;
  state.cameraShakeAmp = amp;
}

function revealVitalsTemporarily(seconds = 4.0) {
  state.vitalsRevealUntil = Math.max(state.vitalsRevealUntil, state.elapsedShiftSeconds + seconds);
}

function computeSafeRayDist(ox, oy, oz, dx, dy, dz, maxDist, padXZ = 0.16) {
  let best = maxDist;
  const cols = world.colliders || [];
  for (let i = 0; i < cols.length; i++) {
    const c = cols[i];
    if (!c.enabled) continue;
    const hit = intersectRayBoxPadded(ox, oy, oz, dx, dy, dz, c, best, padXZ, 0.08);
    if (hit < best) best = hit;
  }
  return best;
}

function syncCameraToPlayer(dt = 0.016) {
  if (typeof world?.getCustomCameraPose === "function") {
    const customPose = world.getCustomCameraPose(player, state, dt);
    if (customPose) {
      camera.position.set(customPose.pos.x, customPose.pos.y, customPose.pos.z);
      if (customPose.lookAt) {
        camera.lookAt(customPose.lookAt.x, customPose.lookAt.y, customPose.lookAt.z);
      } else {
        camera.rotation.y = player.yaw;
        camera.rotation.x = player.pitch;
        camera.rotation.z = 0;
      }
      const nextFov = Number(customPose.fov || 62);
      if (Math.abs(camera.fov - nextFov) > 0.05) {
        camera.fov = nextFov;
        camera.updateProjectionMatrix();
      }
      weaponRig.syncTransform(
        player.x,
        player.floorY,
        player.z,
        player.yaw,
        player.pitch,
        0,
        0,
        customPose.hidePlayer !== false
      );
      weaponRig.updateAimLaser(false, null, null, "idle");
      return;
    }
  }

  const isAimingNow = Boolean(state.aimHeld && state.armed && !world?.isMovementLocked?.());
  const targetAim = isAimingNow ? 1.0 : 0.0;
  player.aimBlend += (targetAim - player.aimBlend) * Math.min(1, dt * 13.0);
  player.camZoomBlend = player.aimBlend;

  const targetFov = 64 - player.aimBlend * 16;
  if (Math.abs(camera.fov - targetFov) > 0.05) {
    camera.fov = targetFov;
    camera.updateProjectionMatrix();
  }

  const shoulderY = player.floorY + 1.56;
  const rightX = Math.cos(player.yaw);
  const rightZ = -Math.sin(player.yaw);

  // Valve over-the-shoulder clearance + automatic shoulder-swap when hugging a right wall:
  // Keon stays 100% visible in the left third (or right third near a right wall) with >= 0.20 NDC
  // clearance from the center crosshair at every pitch angle!
  const wantedSide = 0.56 + player.aimBlend * 0.08;
  const clearRight = computeSafeRayDist(
    player.x,
    shoulderY,
    player.z,
    rightX,
    0,
    rightZ,
    wantedSide + 0.18,
    0.12
  );
  const clearLeft = computeSafeRayDist(
    player.x,
    shoulderY,
    player.z,
    -rightX,
    0,
    -rightZ,
    wantedSide + 0.18,
    0.12
  );

  if (player.shoulderSide > 0 && clearRight < wantedSide * 0.72 && clearLeft > clearRight + 0.18) {
    player.shoulderSide = -1;
  } else if (
    player.shoulderSide < 0 &&
    (clearRight >= wantedSide * 0.86 || clearLeft < clearRight - 0.12)
  ) {
    player.shoulderSide = 1;
  }

  const maxR = Math.max(0.0, Math.min(wantedSide, clearRight - 0.14));
  const maxL = Math.max(0.0, Math.min(wantedSide, clearLeft - 0.14));
  const targetLateral = player.shoulderSide > 0 ? maxR : -maxL;
  player.camLateral += (targetLateral - player.camLateral) * Math.min(1, dt * 12.0);
  const actualLateral = Math.max(-maxL, Math.min(maxR, player.camLateral));

  const anchorX = player.x + rightX * actualLateral;
  const anchorY = player.floorY + 1.66 - player.aimBlend * 0.04;
  const anchorZ = player.z + rightZ * actualLateral;

  const cosP = Math.cos(player.pitch);
  const fwdX = -Math.sin(player.yaw) * cosP;
  const fwdY = Math.sin(player.pitch);
  const fwdZ = -Math.cos(player.yaw) * cosP;

  const wantedBack = 1.96 - player.aimBlend * 0.66;
  const backDx = -fwdX;
  const backDy = -fwdY;
  const backDz = -fwdZ;

  const clearBack = computeSafeRayDist(
    anchorX,
    anchorY,
    anchorZ,
    backDx,
    backDy,
    backDz,
    wantedBack + 0.22,
    0.16
  );
  const actualBack = Math.max(0.2, Math.min(wantedBack, clearBack - 0.18));

  let camX = anchorX + backDx * actualBack;
  let camY = anchorY + backDy * actualBack;
  let camZ = anchorZ + backDz * actualBack;

  if (state.cameraShakeTimer > 0) {
    const decay = state.cameraShakeTimer / state.cameraShakeDuration;
    const t = state.elapsedShiftSeconds * 54.0;
    camX += Math.sin(t) * state.cameraShakeAmp * decay;
    camY += Math.cos(t * 1.3) * state.cameraShakeAmp * 0.75 * decay;
  }

  const localFloor = world.getFloorHeightAt(camX, camZ);
  const localCeil = getLocalCeilingHeight(camX, camZ);
  camY = Math.max(localFloor + 0.45, Math.min(localCeil - 0.22, camY));

  camera.position.set(camX, camY, camZ);
  camera.rotation.y = player.yaw;
  camera.rotation.x = player.pitch;
  camera.rotation.z = 0;

  // Hide Keon ONLY when backed tightly into a wall (< 0.52m) or trapped in a super-narrow double-wall squeeze
  const camTooClose =
    actualBack < 0.52 || (Math.abs(actualLateral) < 0.22 && actualBack < 1.35);
  weaponRig.syncTransform(
    player.x,
    player.floorY,
    player.z,
    player.yaw,
    player.pitch,
    player.lastStrafe,
    player.lastForward,
    camTooClose
  );
}

function isPointerLocked() {
  return (
    document.pointerLockElement === canvas ||
    document.webkitPointerLockElement === canvas
  );
}

let lockWarmupUntil = 0;

function requestGamePointerLock() {
  if (isPointerLocked()) return true;
  try {
    const fn = canvas.requestPointerLock || canvas.webkitRequestPointerLock;
    if (typeof fn === "function") {
      const maybePromise = fn.call(canvas);
      if (maybePromise && typeof maybePromise.catch === "function") {
        maybePromise.catch(() => {});
      }
      return true;
    }
  } catch (_) {}
  return false;
}

// Pointer lock hides the real mouse, so clicks are synthesized: map the virtual
// cursor to a caret offset in a monospace textarea (line = y / line-height, column = x / char-width).
let _caretMeasureCtx = null;
function placeCaretFromPoint(ta, x, y, extend = false) {
  const cs = getComputedStyle(ta);
  const rect = ta.getBoundingClientRect();
  if (!_caretMeasureCtx) _caretMeasureCtx = document.createElement("canvas").getContext("2d");
  _caretMeasureCtx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  const charW = _caretMeasureCtx.measureText("M").width || 8;
  const lineH = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.65;
  const padL = parseFloat(cs.paddingLeft) || 0;
  const padT = parseFloat(cs.paddingTop) || 0;
  const lines = ta.value.split("\n");
  const row = Math.max(0, Math.min(lines.length - 1, Math.floor((y - rect.top - padT + ta.scrollTop) / lineH)));
  const col = Math.max(0, Math.min(lines[row].length, Math.round((x - rect.left - padL + ta.scrollLeft) / charW)));
  let off = col;
  for (let i = 0; i < row; i += 1) off += lines[i].length + 1;
  if (extend) {
    const anchor = ta.selectionDirection === "backward" ? ta.selectionEnd : ta.selectionStart;
    ta.setSelectionRange(Math.min(anchor, off), Math.max(anchor, off));
  } else {
    ta.setSelectionRange(off, off);
  }
}

const vCursor = {
  x: Math.round(window.innerWidth * 0.5),
  y: Math.round(window.innerHeight * 0.54),
  hoveredEl: null,
};

function clearVirtualHover() {
  if (vCursor.hoveredEl) {
    vCursor.hoveredEl.classList.remove("is-vhovered");
    vCursor.hoveredEl = null;
  }
  els.virtualCursor?.classList.remove("is-pointer");
}

function renderVirtualCursorPos() {
  if (!els.virtualCursor) return;
  els.virtualCursor.style.transform = `translate3d(${Math.round(vCursor.x)}px, ${Math.round(vCursor.y)}px, 0)`;
}

function updateVirtualHover() {
  if (!isPointerLocked() || !(state.introOpen || terminals.isOpen() || !state.shiftStarted)) {
    clearVirtualHover();
    return;
  }
  const hit = document.elementFromPoint(vCursor.x, vCursor.y);
  const interactive = hit ? hit.closest(VCURSOR_INTERACTIVE_SELECTOR) : null;

  if (interactive !== vCursor.hoveredEl) {
    if (vCursor.hoveredEl) {
      vCursor.hoveredEl.classList.remove("is-vhovered");
    }
    vCursor.hoveredEl = interactive;
    if (interactive && interactive.id !== "intro-overlay") {
      interactive.classList.add("is-vhovered");
    }
  }
  els.virtualCursor?.classList.toggle("is-pointer", Boolean(interactive));
}

function centerVirtualCursor(yFrac = 0.54) {
  vCursor.x = Math.round(window.innerWidth * 0.5);
  vCursor.y = Math.round(window.innerHeight * yFrac);
  renderVirtualCursorPos();
  requestAnimationFrame(() => updateVirtualHover());
}

function updateBodyCursorClass() {
  const locked = isPointerLocked();
  const active3d = state.shiftStarted && !state.introOpen && !terminals.isOpen();
  document.body.classList.toggle("playing-3d", active3d && locked);
  document.body.classList.toggle("pointer-locked", locked);

  const showVirtualCursor = locked && (state.introOpen || terminals.isOpen() || !state.shiftStarted);
  els.virtualCursor?.classList.toggle("hidden", !showVirtualCursor);
  if (!showVirtualCursor) {
    clearVirtualHover();
  } else {
    renderVirtualCursorPos();
  }

  const showUnlockPill = active3d && !locked && !state.victory;
  els.pointerLockPill?.classList.toggle("hidden", !showUnlockPill);
}

// ---------------------------------------------------------------------------
// Cinema Dossier Typewriter Intro (Per-Episode)
// ---------------------------------------------------------------------------
let introTimer = null;
let introCharIdx = 0;

function getActiveIntroLines() {
  return (EPISODE_META[state.episode] || EPISODE_META[1]).introLines;
}

function renderIntroText(sliceLen, showCursor = true) {
  if (!els.introTypewriter) return;
  const fullText = getActiveIntroLines();
  const text = fullText
    .slice(0, sliceLen)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  els.introTypewriter.innerHTML = showCursor ? `${text}<span class="intro-cursor"></span>` : text;
}

const RANK_WEIGHT = { S: 3, A: 2, B: 1, C: 0 };

const CAMPAIGN_PATIENT_IDS = [
  "SUBJ-121",
  "SUBJ-019",
  "SUBJ-022",
  "SUBJ-142",
  "SUBJ-003",
  "SUBJ-005",
  "SUBJ-109",
];
const CAMPAIGN_SECRET_IDS = [
  "ep1_secret_locker",
  "ep2_secret_brick_wall",
  "ep3_kojima_box",
  "ep4_secret_wall",
  "ep5_secret_wall",
  "ep6_secret_door",
  "ep7_secret_door",
];

let campaignProgress = (() => {
  try {
    const raw =
      window.localStorage?.getItem(CAMPAIGN_STORAGE_KEY) ??
      window.localStorage?.getItem(LEGACY_CAMPAIGN_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        parsed.episodes = parsed.episodes || {};
        parsed.rescuedPatients = Array.isArray(parsed.rescuedPatients) ? parsed.rescuedPatients : [];
        parsed.breachedSecrets = Array.isArray(parsed.breachedSecrets) ? parsed.breachedSecrets : [];
        parsed.seenFirstPatientBanner = Boolean(parsed.seenFirstPatientBanner);
        parsed.seenFirstSecretBanner = Boolean(parsed.seenFirstSecretBanner);
        return parsed;
      }
    }
  } catch (_) {}
  return {
    episodes: {},
    lastEpisode: 1,
    rescuedPatients: [],
    breachedSecrets: [],
    seenFirstPatientBanner: false,
    seenFirstSecretBanner: false,
  };
})();

function persistCampaignLocal() {
  try {
    window.localStorage?.setItem(CAMPAIGN_STORAGE_KEY, JSON.stringify(campaignProgress));
  } catch (_) {}
}

function syncCampaignToServer(extra = {}) {
  fetch("/api/campaign/save", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      episodes: campaignProgress.episodes,
      lastEpisode: campaignProgress.lastEpisode,
      rescuedPatients: campaignProgress.rescuedPatients,
      breachedSecrets: campaignProgress.breachedSecrets,
      seenFirstPatientBanner: campaignProgress.seenFirstPatientBanner,
      seenFirstSecretBanner: campaignProgress.seenFirstSecretBanner,
      ...extra,
    }),
  }).catch(() => {});
}

function mergeCampaignProgressData(incoming) {
  if (!incoming || typeof incoming !== "object") return;
  const srcEps = incoming.episodes || {};
  for (const k of ["1", "2", "3", "4", "5", "6", "7"]) {
    const rec = srcEps[k];
    if (!rec || typeof rec !== "object") continue;
    const prev = campaignProgress.episodes[k] || {};
    const prevR = String(prev.bestRank || "");
    const nextR = String(rec.bestRank || prevR || "B");
    const bestRank = (RANK_WEIGHT[nextR] ?? 0) >= (RANK_WEIGHT[prevR] ?? -1) ? nextR : prevR;
    const bestScore = Math.max(Number(prev.bestScore) || 0, Number(rec.bestScore) || 0);
    const pt = Number(prev.bestTimeSec) || 0;
    const nt = Number(rec.bestTimeSec) || 0;
    const bestTimeSec = pt > 0 && nt > 0 ? Math.min(pt, nt) : nt || pt;
    campaignProgress.episodes[k] = {
      cleared: Boolean(rec.cleared || prev.cleared),
      bestRank,
      bestScore,
      bestTimeSec,
    };
  }
  if (Array.isArray(incoming.rescuedPatients)) {
    const mergedP = new Set([...(campaignProgress.rescuedPatients || []), ...incoming.rescuedPatients]);
    campaignProgress.rescuedPatients = CAMPAIGN_PATIENT_IDS.filter((id) => mergedP.has(id));
  }
  if (Array.isArray(incoming.breachedSecrets)) {
    const mergedS = new Set([...(campaignProgress.breachedSecrets || []), ...incoming.breachedSecrets]);
    campaignProgress.breachedSecrets = CAMPAIGN_SECRET_IDS.filter((id) => mergedS.has(id));
  }
  campaignProgress.seenFirstPatientBanner = Boolean(
    campaignProgress.seenFirstPatientBanner || incoming.seenFirstPatientBanner
  );
  campaignProgress.seenFirstSecretBanner = Boolean(
    campaignProgress.seenFirstSecretBanner || incoming.seenFirstSecretBanner
  );
  if ([1, 2, 3, 4, 5, 6, 7].includes(Number(incoming.lastEpisode))) {
    campaignProgress.lastEpisode = Number(incoming.lastEpisode);
  }
  persistCampaignLocal();
  syncTitleScreenEpisodeUI();
}

function recordCampaignClear({ episode, grade = "A", score = 0, elapsedSec = 0 } = {}) {
  const k = String(episode || state.episode);
  if (!["1", "2", "3", "4", "5", "6", "7"].includes(k)) return;
  const prev = campaignProgress.episodes[k] || {};
  const prevR = String(prev.bestRank || "");
  const bestRank = (RANK_WEIGHT[grade] ?? 0) >= (RANK_WEIGHT[prevR] ?? -1) ? grade : prevR;
  const bestScore = Math.max(Number(prev.bestScore) || 0, Number(score) || 0);
  const pt = Number(prev.bestTimeSec) || 0;
  const nt = Number(elapsedSec) || 0;
  const bestTimeSec = pt > 0 && nt > 0 ? Math.min(pt, nt) : nt || pt;

  campaignProgress.episodes[k] = {
    cleared: true,
    bestRank,
    bestScore,
    bestTimeSec,
  };
  campaignProgress.lastEpisode = Number(k) < 7 ? Number(k) + 1 : 7;
  persistCampaignLocal();
  syncTitleScreenEpisodeUI();

  syncCampaignToServer({
    episode: Number(k),
    grade,
    score,
    elapsedSec,
  });
}

async function syncCampaignFromServer() {
  try {
    const resp = await fetch("/api/campaign/progress");
    if (resp.ok) {
      const serverData = await resp.json();
      mergeCampaignProgressData(serverData);
    }
  } catch (_) {}
}

syncCampaignFromServer();

function syncTitleScreenEpisodeUI() {
  const meta = EPISODE_META[state.episode] || EPISODE_META[1];
  if (els.titleKicker) els.titleKicker.textContent = meta.kicker;
  if (els.titleSub) els.titleSub.textContent = meta.sub;
  if (els.introHeader) els.introHeader.textContent = meta.introHeader;
  document.querySelectorAll("[data-select-ep]").forEach((btn) => {
    const n = Number(btn.getAttribute("data-select-ep"));
    btn.classList.toggle("active", n === state.episode);
  });

  let clearedCount = 0;
  const eps = campaignProgress?.episodes || {};
  for (const n of [1, 2, 3, 4, 5, 6, 7]) {
    const badge = document.querySelector(`[data-ep-rank="${n}"]`);
    const rec = eps[String(n)];
    if (rec && rec.cleared) {
      clearedCount += 1;
      if (badge) {
        badge.textContent = `RANK ${rec.bestRank || "A"}`;
        badge.classList.toggle("rank-s", rec.bestRank === "S");
        badge.classList.remove("hidden");
      }
    } else if (badge) {
      badge.classList.add("hidden");
    }
  }

  if (els.titleSavePill) {
    const pCount = (campaignProgress?.rescuedPatients || []).length;
    const sCount = (campaignProgress?.breachedSecrets || []).length;
    if (clearedCount > 0 || pCount > 0 || sCount > 0) {
      els.titleSavePill.textContent = `ARCHIVAL RECORD · ${clearedCount}/7 FLOORS · ${pCount}/${CAMPAIGN_PATIENT_IDS.length} PATIENTS · ${sCount}/${CAMPAIGN_SECRET_IDS.length} SECRETS`;
      els.titleSavePill.classList.remove("hidden");
    } else {
      els.titleSavePill.classList.add("hidden");
    }
  }
}

function releasePointerLockCleanly() {
  try {
    if (document.pointerLockElement || document.webkitPointerLockElement) {
      (document.exitPointerLock || document.webkitExitPointerLock)?.call(document);
    }
  } catch (_) {}
}

function returnToTitleScreen() {
  clearEndgameTimers();
  if (introTimer) {
    clearInterval(introTimer);
    introTimer = null;
  }
  state.shiftStarted = false;
  state.introOpen = false;
  state.victory = false;
  keysDown.clear();
  leftMouseDown = false;
  setVisorState(false, false);
  audio.duckAmbience?.(true);
  releasePointerLockCleanly();

  els.hudRoot?.classList.add("hidden");
  els.introOverlay?.classList.add("hidden");
  els.exitOverlay?.classList.add("hidden");
  els.titleOverlay?.classList.remove("hidden");
  syncTitleScreenEpisodeUI();
  updateBodyCursorClass();
}

function renderExitProgressCards() {
  if (!els.exitProgressStrip) return;
  const labels = {
    1: "EP 01 · Precinct 04",
    2: "EP 02 · Server B2",
    3: "EP 03 · Bio-Cistern B3",
    4: "EP 04 · Deep Lab B4",
    5: "EP 05 · Bioreactor B5",
    6: "EP 06 · Archive B6",
    7: "EP 07 · Finale B7",
  };
  const eps = campaignProgress?.episodes || {};
  els.exitProgressStrip.innerHTML = [1, 2, 3, 4, 5, 6, 7]
    .map((n) => {
      const rec = eps[String(n)];
      if (rec && rec.cleared) {
        return `<div class="exit-ep-chip cleared"><strong>${labels[n]}</strong><br/>RANK ${
          rec.bestRank || "A"
        } &middot; ${rec.bestScore || 0} PTS</div>`;
      }
      return `<div class="exit-ep-chip"><strong>${labels[n]}</strong><br/>Uncleared</div>`;
    })
    .join("");
}

function openSaveAndExitScreen(_info = {}) {
  clearEndgameTimers();
  persistCampaignLocal();
  fetch("/api/campaign/save", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      episodes: campaignProgress.episodes,
      lastEpisode: campaignProgress.lastEpisode,
    }),
  }).catch(() => {});

  if (introTimer) {
    clearInterval(introTimer);
    introTimer = null;
  }
  state.shiftStarted = false;
  state.introOpen = false;
  state.victory = false;
  keysDown.clear();
  leftMouseDown = false;
  setVisorState(false, false);
  audio.duckAmbience?.(true);
  releasePointerLockCleanly();

  renderExitProgressCards();
  els.hudRoot?.classList.add("hidden");
  els.introOverlay?.classList.add("hidden");
  els.titleOverlay?.classList.add("hidden");
  els.exitOverlay?.classList.remove("hidden");
  updateBodyCursorClass();
}

async function shutdownServerAndQuit() {
  try {
    await fetch("/api/session/quit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        shutdownServer: true,
        episodes: campaignProgress.episodes,
        lastEpisode: campaignProgress.lastEpisode,
      }),
    });
  } catch (_) {}
  if (els.exitSummaryText) {
    els.exitSummaryText.innerHTML =
      "<strong>Local game server stopped cleanly.</strong> Progress is saved on disk – you can safely close this browser tab.";
  }
  if (els.exitActionsRow) {
    els.exitActionsRow.innerHTML = `<span style="font-size:12px;color:var(--re-gold);font-weight:600;letter-spacing:0.12em">SERVER TERMINATED CLEANLY</span>`;
  }
  try {
    window.close();
  } catch (_) {}
}

function openIntroCrawl() {
  audio.unlock();
  syncTitleScreenEpisodeUI();
  els.titleOverlay?.classList.add("hidden");
  els.hudRoot?.classList.add("hidden");
  els.introOverlay?.classList.remove("hidden");
  state.introOpen = true;
  state.introDoneTyping = false;
  introCharIdx = 0;
  updateBodyCursorClass();

  const fullText = getActiveIntroLines();
  if (introTimer) clearInterval(introTimer);
  introTimer = setInterval(() => {
    introCharIdx = Math.min(fullText.length, introCharIdx + 4);
    renderIntroText(introCharIdx, true);
    if (introCharIdx % 16 === 0) {
      audio.playKeyClick();
    }
    if (introCharIdx >= fullText.length) {
      state.introDoneTyping = true;
      clearInterval(introTimer);
      introTimer = null;
    }
  }, 22);
}

function advanceOrFinishIntro() {
  if (!state.introOpen) return;
  const fullText = getActiveIntroLines();
  if (!state.introDoneTyping) {
    if (introTimer) {
      clearInterval(introTimer);
      introTimer = null;
    }
    introCharIdx = fullText.length;
    state.introDoneTyping = true;
    renderIntroText(fullText.length, true);
    audio.playKeyClick();
    return;
  }
  startShift();
}

let subtitleTimer = null;

function showSubtitle(textHtml, variant = "info", durationMs = 4200) {
  const el = els.radioSubtitle;
  if (!el) return;

  if (subtitleTimer) {
    clearTimeout(subtitleTimer);
    subtitleTimer = null;
  }

  el.className = `radio-subtitle ${variant}`;
  el.innerHTML = textHtml;
  el.classList.remove("hidden");

  subtitleTimer = setTimeout(() => {
    el.classList.add("hidden");
    subtitleTimer = null;
  }, durationMs);
}

const STAMP_ID_TO_SLOT = {
  1: 1,
  stamp_unit: 1,
  2: 2,
  stamp_artifact: 2,
  3: 3,
  stamp_traps: 3,
  stamp_sources: 3,
  stamp_confounding: 3,
  4: 4,
  stamp_lanes: 4,
};

const STAMP_SHORT_NAMES = {
  1: "People vs. Check-In Rows (240 patients, not 938 rows)",
  2: "Lab Measurement Traps (mmol/mol units, -1.0 tubes & batches)",
  3: "Patient Data Privacy & Matching IDs Across Tables",
  4: "Picking the Right Data Tool (SQL, Stats, ML, PDF Search)",
};

function unlockConceptStamp(slotOrId, customShortLabel) {
  const n = STAMP_ID_TO_SLOT[slotOrId] || Number(slotOrId);
  if (![1, 2, 3, 4].includes(n)) return false;
  if (state.unlockedStamps.has(n)) return false;

  state.unlockedStamps.add(n);
  terminals.setUnlockedStamps(state.unlockedStamps);

  if (els.notesBtn && els.notesCount) {
    els.notesBtn.classList.remove("hidden");
    els.notesCount.textContent = `FILES ${state.unlockedStamps.size}/4`;
  }

  if (!terminals.isOpen()) {
    showSubtitle(
      `<strong>Case File Archived (${state.unlockedStamps.size}/4):</strong> ${customShortLabel || STAMP_SHORT_NAMES[n]}`,
      "stamp",
      3800
    );
  }
  audio.playPickup();
  return true;
}

function flashScreen(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.add("active");
  setTimeout(() => el.classList.remove("active"), 180);
}

// ---------------------------------------------------------------------------
// Interactive 1998 CRT Consoles, Side-Docked Mechanisms, Case Files & Pause
// ---------------------------------------------------------------------------
const terminals = new TerminalManager({
  audio,
  onOpen: (kind) => {
    setVisorState(false, false);
    keysDown.clear();
    hasMouseSample = false;
    audio.duckAmbience?.(true);
    const sideDocked = ["mechanism", "mrx_encounter", "kojima_phack"].includes(kind);
    if (sideDocked) {
      vCursor.x = Math.round(window.innerWidth * 0.74);
      vCursor.y = Math.round(window.innerHeight * 0.52);
      renderVirtualCursorPos();
      requestAnimationFrame(() => updateVirtualHover());
    } else {
      centerVirtualCursor(0.54);
    }
    updateBodyCursorClass();
  },
  onClose: (_closedKind, fromTrustedGesture = false) => {
    lastFrameTime = performance.now();
    modalClosedAt = lastFrameTime;
    if (!fromTrustedGesture) {
      lastModalClosedByEscapeAt = lastFrameTime;
    }
    hasMouseSample = false;
    if (fromTrustedGesture && !isPointerLocked() && !state.victory) {
      requestGamePointerLock();
    }
    audio.duckAmbience?.(false);
    updateBodyCursorClass();
    syncAudioZone();
  },
  onUnlockStamp: (slot, shortText) => unlockConceptStamp(slot, shortText),
  onRadarSolved: ({ firstSolve }) => {
    state.radarSolved = true;
    world.unlockMorgueStairwell?.();
    if (firstSolve) {
      audio.playDoorSlide();
      flashScreen("heal-flash");
      triggerDeadSpaceNavigator({ silent: true, duration: 3.6 });
      showSubtitle(
        "<strong>Air Strike Aborted.</strong> Follow the cyan <kbd>Q</kbd> Path down the open Morgue stairs!",
        "stamp",
        5500
      );
    }
    updateHud();
  },
  onRouterSolved: ({ firstSolve }) => {
    state.routerSolved = true;
    world.openSecretElevatorWall?.();
    if (firstSolve) {
      audio.playDoorSlide();
      flashScreen("heal-flash");
      triggerDeadSpaceNavigator({ silent: true, duration: 3.4 });
      showSubtitle(
        "<strong>B2 Dispatch Switchboard Cleared.</strong> Follow the cyan <kbd>Q</kbd> Path into the Freight Elevator!",
        "stamp",
        5500
      );
    }
    updateHud();
  },
  onEpisodeConsoleSolved: ({ episode, firstSolve }) => {
    state.radarSolved = true;
    state.routerSolved = true;
    world.onPrimaryConsoleSolved?.();
    if (firstSolve) {
      audio.playDoorSlide();
      flashScreen("heal-flash");
      triggerDeadSpaceNavigator({ silent: true, duration: 3.4 });
      const msg =
        episode === 2
          ? "<strong>Bulkhead Motor Verified (Reproducible &ne; Correct)!</strong> Follow the cyan <kbd>Q</kbd> Path to the B3 Lift!"
          : episode === 3
            ? "<strong>Clean 935-Row Parquet Verified.</strong> Follow the cyan <kbd>Q</kbd> Path into the B4 Lift!"
            : episode === 4
              ? "<strong>Welch -1.19% &amp; 95% CI Verified.</strong> Board the Extraction Tram ahead!"
              : episode === 5
                ? "<strong>0.952 Mirage Purged (0.704) &amp; 0.787 Sealed Test Verified!</strong> Follow the cyan <kbd>Q</kbd> Path into the B6 Lift!"
                : episode === 6
                  ? "<strong>Grounded RAG &amp; ABS-008 Quarantine Verified!</strong> Follow the cyan <kbd>Q</kbd> Path into the B7 Descent Airlock!"
                  : "<strong>Database Lock &amp; Quarto TLF Signed Off!</strong> Collect your permanent badge at the Dawn Exit ahead!";
      showSubtitle(msg, "stamp", 5800);
    }
    updateHud();
  },
  onMrXWrongAnswer: ({ penaltyHp = 18, penaltyDarts = 2 }) => {
    state.hp = Math.max(15, state.hp - penaltyHp);
    state.darts = Math.max(0, state.darts - penaltyDarts);
    revealVitalsTemporarily(5.0);
    flashScreen("damage-flash");
    pipeline.triggerDamageFlash(0.85);
    world.triggerMrXPenalty?.(worldHelpers);
    updateHud();
  },
  onMrXPassed: ({ flawless }) => {
    flashScreen("heal-flash");
    world.resolveMrXEncounter?.(flawless, worldHelpers);
    updateHud();
  },
  onKojimaPHackWrong: ({ penaltyHp = 12 }) => {
    state.hp = Math.max(15, state.hp - penaltyHp);
    revealVitalsTemporarily(5.0);
    flashScreen("damage-flash");
    pipeline.triggerDamageFlash(0.72);
    triggerCameraShake(0.18, 0.038);
    updateHud();
  },
  onKojimaPHackPassed: () => {
    flashScreen("heal-flash");
    world.onKojimaPHackDisarmed?.(worldHelpers);
    updateHud();
  },
  onReplay: () => loadEpisode(state.episode, true),
  onContinueCheckpoint: () => respawnFromCheckpoint(),
  onSelectEpisode: (targetEp, startIntro = true) => loadEpisode(targetEp, startIntro),
  onReturnToTitle: () => returnToTitleScreen(),
  onSaveAndExit: (info) => openSaveAndExitScreen(info),
  getCampaignProgress: () => campaignProgress,
  recordEpisodeClear: (clearInfo) => recordCampaignClear(clearInfo),
  getAimSensitivity: () => state.aimSensitivity,
  setAimSensitivity: (val) => {
    const clamped = Math.max(0.4, Math.min(2.5, Number(val) || 1.0));
    state.aimSensitivity = clamped;
    try {
      window.localStorage?.setItem(AIM_SENS_STORAGE_KEY, String(clamped));
    } catch (_) {}
  },
  startFlythrough: () => {
    if (!state.shiftStarted) startShift();
    const ok = typeof world.getOverviewFlythrough === 'function' ? startCinematic(world.getOverviewFlythrough()) : false;
    renderSingleFrame(0.016);
    return getDebugState();
  },
  skipFlythrough: () => {
    stopCinematic();
    renderSingleFrame(0.016);
    return getDebugState();
  },
  isFullscreen: () => isGameFullscreen(),
  onToggleFullscreen: (forceBool) => toggleGameFullscreen(forceBool),
});

// ---------------------------------------------------------------------------
// Tomb Raider Cinematic Camera Flythrough & Bridge-Reveal Director
// ---------------------------------------------------------------------------
const cinemaEls = {
  root: document.getElementById("cinema-letterbox"),
  kicker: document.getElementById("cinema-kicker"),
  pips: document.getElementById("cinema-pips"),
  title: document.getElementById("cinema-title"),
  sub: document.getElementById("cinema-sub"),
};

const cinemaState = {
  active: false,
  seq: null,
  shotIdx: 0,
  shotTime: 0,
  autoOverviewShownEp4: false,
};

function renderCinemaOverlay() {
  if (!cinemaEls.root || !cinemaState.active || !cinemaState.seq) return;
  const shots = cinemaState.seq.shots || [];
  const shot = shots[cinemaState.shotIdx] || shots[0];
  if (!shot) return;
  if (cinemaEls.kicker) {
    cinemaEls.kicker.textContent = cinemaState.seq.kicker || "TACTICAL ROOM OVERVIEW";
  }
  if (cinemaEls.title) cinemaEls.title.textContent = shot.title || "";
  if (cinemaEls.sub) cinemaEls.sub.textContent = shot.sub || "";
  if (cinemaEls.pips) {
    cinemaEls.pips.innerHTML =
      shots.length > 1
        ? shots
            .map(
              (_, i) =>
                `<span class="cinema-pip ${i < cinemaState.shotIdx ? "done" : i === cinemaState.shotIdx ? "active" : ""}"></span>`
            )
            .join("")
        : "";
  }
}

function applyCinemaCameraPose(shot, u) {
  const t = Math.max(0, Math.min(1, u));
  const e = t * t * (3 - 2 * t); // smoothstep dolly
  const cx = shot.fromPos.x + (shot.toPos.x - shot.fromPos.x) * e;
  const cy = shot.fromPos.y + (shot.toPos.y - shot.fromPos.y) * e;
  const cz = shot.fromPos.z + (shot.toPos.z - shot.fromPos.z) * e;
  const lx = shot.fromLook.x + (shot.toLook.x - shot.fromLook.x) * e;
  const ly = shot.fromLook.y + (shot.toLook.y - shot.fromLook.y) * e;
  const lz = shot.fromLook.z + (shot.toLook.z - shot.fromLook.z) * e;
  camera.position.set(cx, cy, cz);
  camera.lookAt(lx, ly, lz);
  const heroDist = Math.hypot(cx - player.x, cy - (player.floorY + 1.25), cz - player.z);
  weaponRig.syncTransform(
    player.x,
    player.floorY,
    player.z,
    player.yaw,
    0,
    0,
    0,
    heroDist < 0.88
  );
}

function startCinematic(seq) {
  if (!seq || !Array.isArray(seq.shots) || seq.shots.length === 0) return false;
  if (terminals.isOpen() || state.introOpen || state.victory) return false;
  setVisorState(false, false);
  keysDown.clear();
  leftMouseDown = false;
  state.playerMoving = false;

  cinemaState.active = true;
  cinemaState.seq = seq;
  cinemaState.shotIdx = 0;
  cinemaState.shotTime = 0;

  els.hudRoot?.classList.add("hidden");
  cinemaEls.root?.classList.remove("hidden");
  renderCinemaOverlay();
  applyCinemaCameraPose(seq.shots[0], 0);
  audio.playKeyClick?.();
  return true;
}

let endgameTimers = [];

function clearEndgameTimers() {
  for (let i = 0; i < endgameTimers.length; i++) {
    clearTimeout(endgameTimers[i]);
  }
  endgameTimers.length = 0;
  document.getElementById("knockout-overlay")?.classList.add("hidden");
}

function stopCinematic(runOnComplete = false) {
  if (!cinemaState.active) return false;
  const finishedSeq = cinemaState.seq;
  cinemaState.active = false;
  cinemaState.seq = null;
  cinemaState.shotIdx = 0;
  cinemaState.shotTime = 0;
  cinemaEls.root?.classList.add("hidden");
  if (state.shiftStarted && !state.introOpen) {
    els.hudRoot?.classList.remove("hidden");
  }
  syncCameraToPlayer(1.0);
  updateHud();
  if (runOnComplete && finishedSeq && typeof finishedSeq.onComplete === "function") {
    finishedSeq.onComplete();
  }
  return true;
}

function updateCinematic(dt) {
  if (!cinemaState.active || !cinemaState.seq) return false;
  const shots = cinemaState.seq.shots;
  cinemaState.shotTime += dt;
  while (
    cinemaState.shotIdx < shots.length &&
    cinemaState.shotTime >= (shots[cinemaState.shotIdx].duration || 2.5)
  ) {
    cinemaState.shotTime -= shots[cinemaState.shotIdx].duration || 2.5;
    cinemaState.shotIdx += 1;
    if (cinemaState.shotIdx < shots.length) {
      renderCinemaOverlay();
    }
  }
  if (cinemaState.shotIdx >= shots.length) {
    stopCinematic(true);
    return false;
  }
  const curShot = shots[cinemaState.shotIdx];
  const dur = Math.max(0.1, curShot.duration || 2.5);
  applyCinemaCameraPose(curShot, cinemaState.shotTime / dur);
  return true;
}

const worldHelpers = {
  audio,
  get player() {
    return player;
  },
  showSubtitle,
  showPickupShowcase,
  flashScreen,
  triggerCameraShake,
  unlockConceptStamp,
  unlockStamp: unlockConceptStamp,
  openTerminal: (id) => terminals.openTerminal(id),
  closeModal: () => terminals.close(true),
  openClueCard: (card) => terminals.openClueCard(card),
  openMechanismModal: (spec) => terminals.openMechanismModal(spec),
  updateHud: () => updateHud(),
  isModalOpen: () => terminals.isOpen() || state.introOpen,
  startCinematic: (seq) => startCinematic(seq),
  stopCinematic: () => stopCinematic(),
  addScoreBonus: (pts) => {
    state.scoreBonus += Number(pts) || 0;
  },
  addBonusPoints: (pts) => {
    state.scoreBonus += Number(pts) || 0;
  },
  giveAmmo: (n) => {
    state.darts = Math.min(state.maxDarts, state.darts + (Number(n) || 0));
    updateHud();
  },
  giveMedGel: (n) => {
    state.medGels += Number(n) || 0;
    revealVitalsTemporarily(4.0);
    updateHud();
  },
  applyHazardShock: (dmg = 15) => {
    state.hp = Math.max(15, state.hp - Math.max(1, Math.round(Number(dmg) || 15)));
    revealVitalsTemporarily(5.0);
    flashScreen("damage-flash");
    pipeline.triggerDamageFlash(0.88);
    audio.playPlayerHurt();
    updateHud();
  },
  triggerNavigator: (silent = true, duration = 3.6) =>
    triggerDeadSpaceNavigator({ silent: Boolean(silent), duration }),
  onSecretRoomBreached: (secretId) => notifySecretRoomBreached(secretId),
  markObjectivesComplete: () => {
    state.radarSolved = true;
    state.routerSolved = true;
    updateHud();
  },
  onRadarBioSealUnlocked: () => {
    audio.playPickup();
    flashScreen("heal-flash");
    showPickupShowcase({
      kicker: "BIO-SCANNER \u00b7 HIDDEN DOOR FOUND",
      title: "UV paint reveals a sealed service door",
      rule: "The scanner sees what the eye can't. Walk up to the glowing outline and press <kbd>E</kbd> to open it.",
      durationMs: 5200,
    });
    updateHud();
  },
};

// ---------------------------------------------------------------------------
// Seamless Multi-Episode State Reset & Zero-Stall GPU Prewarming
// ---------------------------------------------------------------------------
const hudCache = {
  objectiveTitle: "",
  strikeAborted: null,
  strikeClock: "",
  showVitals: null,
  vitalsFaded: null,
  showWeapon: null,
  healthTier: "",
  hpVal: -1,
  medHidden: null,
  medText: "",
  darts: -1,
  tipHtml: null,
  interactVisible: null,
  interactText: "",
  trackerHtml: "",
  opticKey: "",
};

let showcaseTimer = null;
let milestoneTimer = null;

function showMilestoneBanner({
  theme = "secret",
  kicker = "",
  headline = "",
  subcopyHtml = "",
  durationMs = 5600,
} = {}) {
  const el = els.milestoneBanner;
  if (!el) return;
  if (milestoneTimer) {
    clearTimeout(milestoneTimer);
    milestoneTimer = null;
  }
  if (showcaseTimer) {
    clearTimeout(showcaseTimer);
    showcaseTimer = null;
  }
  els.pickupShowcase?.classList.add("hidden");
  el.setAttribute("data-theme", theme);
  if (els.mbKicker) els.mbKicker.textContent = kicker;
  if (els.mbHeadline) els.mbHeadline.textContent = headline;
  if (els.mbSubcopy) els.mbSubcopy.innerHTML = subcopyHtml;

  // Restart CSS pop-in + light-sheen animation cleanly
  el.classList.add("hidden");
  void el.offsetWidth;
  el.classList.remove("hidden");

  milestoneTimer = setTimeout(() => {
    el.classList.add("hidden");
    milestoneTimer = null;
  }, durationMs);
}

function notifySecretRoomBreached(secretId) {
  if (state.secretBreachedThisRun) return;
  state.secretBreachedThisRun = true;

  const fallbackId = CAMPAIGN_SECRET_IDS[state.episode - 1] || `ep${state.episode}_secret`;
  const canonicalId = CAMPAIGN_SECRET_IDS.includes(secretId) ? secretId : fallbackId;
  const set = new Set(campaignProgress.breachedSecrets || []);
  const isNewSecret = !set.has(canonicalId);
  if (CAMPAIGN_SECRET_IDS.includes(canonicalId)) {
    set.add(canonicalId);
  }
  campaignProgress.breachedSecrets = CAMPAIGN_SECRET_IDS.filter((id) => set.has(id));
  const count = campaignProgress.breachedSecrets.length;
  const firstEver = !campaignProgress.seenFirstSecretBanner;
  campaignProgress.seenFirstSecretBanner = true;

  if (count === CAMPAIGN_SECRET_IDS.length && isNewSecret) {
    state.scoreBonus += 750;
  }

  persistCampaignLocal();
  syncTitleScreenEpisodeUI();
  syncCampaignToServer();
  audio.playMilestoneFanfare?.("secret");

  if (firstEver) {
    showMilestoneBanner({
      theme: "secret",
      kicker: `★ SECRET ARCHIVE DISCOVERED · ${count} OF ${CAMPAIGN_SECRET_IDS.length} ★`,
      headline: "SECRET ROOM UNLOCKED!",
      subcopyHtml:
        "<strong>7 secret rooms</strong> across 7 floors (1 hidden barricade per level) hold <strong>real-world scandal relics (+250 PTS)</strong> &amp; ammo &ndash; find <strong>7/7</strong> for Master Archivist!",
      durationMs: 7000,
    });
  } else if (count >= CAMPAIGN_SECRET_IDS.length) {
    showMilestoneBanner({
      theme: "secret",
      kicker: `★ COMPLETE COLLECTION · 7 OF 7 SECRET ARCHIVES ★`,
      headline: "ALL 7 SECRET ROOMS FOUND!",
      subcopyHtml:
        "<strong>Master Forensic Archivist Unlocked (+750 PTS)!</strong> Every real-world clinical &amp; AI audit archive from B1 to B7 recovered!",
      durationMs: 6500,
    });
  } else {
    showMilestoneBanner({
      theme: "secret",
      kicker: `★ SECRET ARCHIVE DISCOVERED · ${count} OF ${CAMPAIGN_SECRET_IDS.length} ★`,
      headline: "SECRET ROOM UNLOCKED!",
      subcopyHtml:
        "Step inside to claim the <strong>Golden Forensic Relic (+250 PTS)</strong> &amp; hidden supply cache!",
      durationMs: 4600,
    });
  }
}

function notifyPatientRescued(subjectId) {
  const set = new Set(campaignProgress.rescuedPatients || []);
  const isNewPatient = CAMPAIGN_PATIENT_IDS.includes(subjectId) && !set.has(subjectId);
  if (CAMPAIGN_PATIENT_IDS.includes(subjectId)) {
    set.add(subjectId);
  }
  campaignProgress.rescuedPatients = CAMPAIGN_PATIENT_IDS.filter((id) => set.has(id));
  const count = campaignProgress.rescuedPatients.length;
  const firstEver = !campaignProgress.seenFirstPatientBanner;
  campaignProgress.seenFirstPatientBanner = true;

  if (count === CAMPAIGN_PATIENT_IDS.length && isNewPatient) {
    state.scoreBonus += 1000;
  }

  persistCampaignLocal();
  syncTitleScreenEpisodeUI();
  syncCampaignToServer();

  if (firstEver) {
    audio.playMilestoneFanfare?.("patient");
    showMilestoneBanner({
      theme: "patient",
      kicker: `✦ CLINICAL COHORT RESCUE · ${count} OF ${CAMPAIGN_PATIENT_IDS.length} PATIENTS SAVED ✦`,
      headline: "TRIAL PATIENT RESCUED!",
      subcopyHtml:
        "Teal-scrub patients grant <strong>Darts / Med-Gels</strong> &amp; <strong>Rank S</strong>. Save all <strong>7 across B1&ndash;B6</strong> to unlock the <strong>Senior Scientist Promotion &amp; +1,000 PTS</strong> in the Finale!",
      durationMs: 7200,
    });
  } else if (count >= CAMPAIGN_PATIENT_IDS.length && isNewPatient) {
    audio.playMilestoneFanfare?.("patient");
    showMilestoneBanner({
      theme: "patient",
      kicker: `✦ COMPLETE N=240 COHORT · ${CAMPAIGN_PATIENT_IDS.length} OF ${CAMPAIGN_PATIENT_IDS.length} PATIENTS SAVED ✦`,
      headline: "ALL 7 TRIAL PATIENTS SAVED!",
      subcopyHtml:
        "<strong>Zero Patients Left Behind (+1,000 PTS)!</strong> Senior Clinical Data Scientist Promotion &amp; Signing Bonus unlocked for the Finale!",
      durationMs: 6800,
    });
  }
  return count;
}

function showPickupShowcase({
  kicker = "EVIDENCE LOGGED",
  title = "",
  rule = "",
  durationMs = 4600,
} = {}) {
  if (!els.pickupShowcase) return;
  if (showcaseTimer) {
    clearTimeout(showcaseTimer);
    showcaseTimer = null;
  }
  if (els.pickupShowcaseKicker) els.pickupShowcaseKicker.textContent = kicker;
  if (els.pickupShowcaseTitle) els.pickupShowcaseTitle.textContent = title;
  if (els.pickupShowcaseRule) els.pickupShowcaseRule.innerHTML = rule;
  els.pickupShowcase.classList.remove("hidden");

  showcaseTimer = setTimeout(() => {
    els.pickupShowcase?.classList.add("hidden");
    showcaseTimer = null;
  }, durationMs);
}

// Pre-allocated DOM pool for Unified RE2R Monochrome (o) -> [E] / [F] / [Front side] World Prompts
const AR_BADGE_POOL_SIZE = 8;
const arBadgePool = [];
const SHOOT_TARGET_SVG = `<svg class="ar-shoot-svg" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="4.25" stroke="currentColor" stroke-width="1.5"/><rect x="7.25" y="1" width="1.5" height="3" fill="currentColor"/><rect x="7.25" y="12" width="1.5" height="3" fill="currentColor"/><rect x="1" y="7.25" width="3" height="1.5" fill="currentColor"/><rect x="12" y="7.25" width="3" height="1.5" fill="currentColor"/><circle cx="8" cy="8" r="1" fill="currentColor"/></svg>`;
const FRONT_SIDE_SVG = `<svg class="ar-front-svg" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="3" y="3.75" width="7.5" height="2" rx="0.4" fill="currentColor" opacity="0.52"/><path d="M8.5 2.25H10.5C12.2949 2.25 13.75 3.70507 13.75 5.5V9.75C13.75 11.5449 12.2949 13 10.5 13H6.75V8.25" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.75 10.25L6.75 8.25L8.75 10.25" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

if (els.arCalloutLayer) {
  els.arCalloutLayer.innerHTML = "";
  for (let i = 0; i < AR_BADGE_POOL_SIZE; i++) {
    const el = document.createElement("div");
    el.className = "ar-callout-badge hidden";
    el.innerHTML = `<span class="ar-callout-icon"><span class="ar-key-char">E</span>${SHOOT_TARGET_SVG}${FRONT_SIDE_SVG}</span><div class="ar-callout-text"><span class="ar-callout-title"></span><span class="ar-callout-sub"></span></div>`;
    els.arCalloutLayer.appendChild(el);
    arBadgePool.push({
      root: el,
      iconEl: el.querySelector(".ar-callout-icon"),
      keyCharEl: el.querySelector(".ar-key-char"),
      titleEl: el.querySelector(".ar-callout-title"),
      subEl: el.querySelector(".ar-callout-sub"),
    });
  }
}

const _arWorldPos = new THREE.Vector3();
const _arViewPos = new THREE.Vector3();
const _arProjPos = new THREE.Vector3();
const _camFwdVec = new THREE.Vector3();
let activeInteractProjectedOnScreen = false;

function hasClearSightToPoint(tx, ty, tz) {
  const ox = camera.position.x;
  const oy = camera.position.y;
  const oz = camera.position.z;
  const dx = tx - ox;
  const dy = ty - oy;
  const dz = tz - oz;
  const dist = Math.hypot(dx, dy, dz);
  if (dist < 0.8) return true;
  const invD = 1.0 / dist;
  const rdx = dx * invD;
  const rdy = dy * invD;
  const rdz = dz * invD;
  const maxCheck = Math.max(0.2, dist - 0.52);

  const cols = world?.colliders || [];
  for (let i = 0; i < cols.length; i++) {
    const c = cols[i];
    if (!c || !c.enabled) continue;
    if (c.maxY - c.minY < 1.55) continue;
    const cid = String(c.id || "");
    if (
      cid.includes("flood") ||
      cid.includes("guard") ||
      cid.includes("chasm") ||
      cid.includes("ped") ||
      cid.includes("vat") ||
      cid.includes("motor")
    ) {
      continue;
    }
    const hitT = intersectRayBoxPadded(ox, oy, oz, rdx, rdy, rdz, c, maxCheck, 0.0, 0.0);
    if (hitT < maxCheck) return false;
  }
  return true;
}

// Physical line-of-reach check: blocks interacting or rescuing through closed doors, glass booths, cages, and walls!
function hasPhysicalReachToPoint(ox, oy, oz, tx, ty, tz, targetId = "") {
  const dx = tx - ox;
  const dy = ty - oy;
  const dz = tz - oz;
  const dist = Math.hypot(dx, dy, dz);
  if (dist < 0.35) return true;
  const invD = 1.0 / dist;
  const rdx = dx * invD;
  const rdy = dy * invD;
  const rdz = dz * invD;
  const maxCheck = Math.max(0.1, dist - 0.38);

  const cols = world?.colliders || [];
  for (let i = 0; i < cols.length; i++) {
    const c = cols[i];
    if (!c || !c.enabled) continue;
    if (c.maxY - c.minY < 1.65) continue;
    if (targetId && c.id === targetId) continue;
    if (
      tx >= c.minX - 0.18 &&
      tx <= c.maxX + 0.18 &&
      tz >= c.minZ - 0.18 &&
      tz <= c.maxZ + 0.18
    ) {
      continue;
    }
    const hitT = intersectRayBoxPadded(ox, oy, oz, rdx, rdy, rdz, c, maxCheck, 0.0, 0.0);
    if (hitT < maxCheck) return false;
  }
  return true;
}

// Directional screen-facing guard: laptops cannot be accessed from behind or without looking at the screen!
function isPlayerInFrontOfScreen(item, px, pz) {
  if (!item || !item.facingNormal) return true;
  const nx = item.facingNormal.x;
  const nz = item.facingNormal.z;
  const toPlayerX = px - item.position.x;
  const toPlayerZ = pz - item.position.z;
  const horiz = Math.hypot(toPlayerX, toPlayerZ);
  if (horiz < 0.001) return false;
  const frontDot = (toPlayerX * nx + toPlayerZ * nz) / horiz;
  return frontDot >= (item.strictScreenView ? 0.36 : 0.05);
}

function isScreenFacingValid(item, px, pz, lookFwdX, lookFwdZ) {
  if (!item || !item.facingNormal) return true;
  const nx = item.facingNormal.x;
  const nz = item.facingNormal.z;
  const toPlayerX = px - item.position.x;
  const toPlayerZ = pz - item.position.z;
  const horiz = Math.hypot(toPlayerX, toPlayerZ);
  if (horiz < 0.001) return false;

  const frontDot = (toPlayerX * nx + toPlayerZ * nz) / horiz;
  const minFrontDot = item.strictScreenView ? 0.36 : 0.05;
  if (frontDot < minFrontDot) return false;

  const lookLen = Math.hypot(lookFwdX, lookFwdZ) || 1;
  const lx = lookFwdX / lookLen;
  const lz = lookFwdZ / lookLen;

  // Player must be looking TOWARD the screen face (opposing screen outward normal)
  const gazeAgainstNormal = lx * nx + lz * nz;
  if (gazeAgainstNormal > (item.strictScreenView ? -0.38 : -0.1)) return false;

  // For strict laptops, the laptop screen must lie directly in the player's view cone
  if (item.strictScreenView) {
    const aimAtLaptop = (-toPlayerX * lx + -toPlayerZ * lz) / horiz;
    if (aimAtLaptop < 0.5) return false;
  }
  return true;
}

function updateArCalloutLayer(nearestCand = null) {
  activeInteractProjectedOnScreen = false;
  if (!els.arCalloutLayer || arBadgePool.length === 0) return;

  if (
    state.episode < 1 ||
    !state.shiftStarted ||
    terminals.isOpen() ||
    state.introOpen ||
    state.victory ||
    state.visorActive
  ) {
    for (let i = 0; i < arBadgePool.length; i++) {
      arBadgePool[i].root.classList.add("hidden");
    }
    return;
  }

  camera.updateMatrixWorld();
  camera.getWorldDirection(_camFwdVec);
  const w = window.innerWidth;
  const h = window.innerHeight;
  const candidates = [];

  // 1. World Interactables across ALL Episodes 1..4 (with or without diegetic callout handles)
  const items = world?.interactables || [];
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    if (!it || it.collected) continue;
    if (it.enabled === false || it.active === false) continue;
    if (it.type === "elevator_lever" && !state.routerSolved) continue;

    if (it.hiddenUntilScanned && !it.scanned) continue;
    const fc = it.callout || null;
    if (fc && fc.arHidden) continue;

    // Directional objects (laptops, monitors, terminals): show a laconic wrong-side indicator behind them!
    const isWrongSide = Boolean(it.facingNormal && !isPlayerInFrontOfScreen(it, player.x, player.z));

    let wx = it.position.x;
    let wy = it.position.y + 0.42;
    let wz = it.position.z;
    if (fc && fc.parentGroup) {
      fc.parentGroup.getWorldPosition(_arWorldPos);
      wx = _arWorldPos.x + (fc.offsetX || 0);
      wy = _arWorldPos.y + (fc.baseY || 0.5);
      wz = _arWorldPos.z + (fc.offsetZ || 0);
    }

    const rawDist = Math.hypot(wx - player.x, wy - (player.floorY + 1.35), wz - player.z);
    const maxDist = isWrongSide
      ? 5.2
      : it.type === "pickup_ammo" || it.type === "pickup_med"
        ? 6.4
        : 8.0;
    if (rawDist > maxDist) continue;

    if (typeof world.getZoneAt === "function" && rawDist > 3.6) {
      const itemZone = world.getZoneAt(wx, wz);
      if (itemZone && itemZone.id !== state.currentZoneId) continue;
    }

    _arViewPos.set(wx, wy, wz).applyMatrix4(camera.matrixWorldInverse);
    if (_arViewPos.z >= -0.32) continue;

    _arProjPos.set(wx, wy, wz).project(camera);
    if (Math.abs(_arProjPos.x) > 0.92 || Math.abs(_arProjPos.y) > 0.87) continue;

    if (!hasClearSightToPoint(wx, wy - 0.15, wz)) continue;

    const cdx = wx - camera.position.x;
    const cdy = wy - camera.position.y;
    const cdz = wz - camera.position.z;
    const cDist = Math.hypot(cdx, cdy, cdz) || 1;
    const aimDot = (cdx * _camFwdVec.x + cdy * _camFwdVec.y + cdz * _camFwdVec.z) / cDist;

    const isSecretDoor = it.type === "breakable_secret";
    const isActiveInteract =
      !isWrongSide && Boolean(nearestCand && nearestCand.source === "world" && nearestCand.item === it);
    const screenGazeOk =
      !isWrongSide &&
      (!it.strictScreenView || isScreenFacingValid(it, player.x, player.z, _camFwdVec.x, _camFwdVec.z));
    const meta = fc?.arMeta || {};
    const rawLabel = isWrongSide
      ? "Front side"
      : isActiveInteract
        ? nearestCand.prompt
        : String(it.prompt || meta.title || it.title || "Inspect").replace(/^\[(?:E|F)[^\]]*\]\s*/i, "");

    candidates.push({
      sortDist: isActiveInteract ? rawDist * 0.25 : isWrongSide ? rawDist * 1.16 : rawDist,
      rawDist,
      aimDot,
      sx: (_arProjPos.x * 0.5 + 0.5) * w,
      sy: (-_arProjPos.y * 0.5 + 0.5) * h,
      keyGlyph: isSecretDoor ? "F" : "E",
      title: rawLabel,
      dimmed: Boolean((fc && fc.inspected) || it.inspected),
      isActiveInteract,
      canExpandPrompt: screenGazeOk,
      isWrongSide,
      isSecretDoor,
      isGearPickup: it.type === "pickup_gear" && !(fc && fc.inspected),
      isShootLock: false,
    });
  }

  // 2. Unrescued Clinical Trial Survivors in the same room (dist <= 7.0m)
  const survs = entityManager?.survivors || [];
  for (let i = 0; i < survs.length; i++) {
    const s = survs[i];
    if (!s || s.rescued || s.casualty) continue;
    if (typeof s.isLocked === "function" && s.isLocked()) continue;
    const wx = s.position.x;
    const wy = s.position.y + 1.38;
    const wz = s.position.z;
    const rawDist = Math.hypot(wx - player.x, wy - (player.floorY + 1.35), wz - player.z);
    if (rawDist > 7.0) continue;

    if (typeof world.getZoneAt === "function" && rawDist > 3.6) {
      const survZone = world.getZoneAt(wx, wz);
      if (survZone && survZone.id !== state.currentZoneId) continue;
    }

    _arViewPos.set(wx, wy, wz).applyMatrix4(camera.matrixWorldInverse);
    if (_arViewPos.z >= -0.32) continue;

    _arProjPos.set(wx, wy, wz).project(camera);
    if (Math.abs(_arProjPos.x) > 0.92 || Math.abs(_arProjPos.y) > 0.87) continue;

    if (!hasClearSightToPoint(wx, s.position.y + 1.1, wz)) continue;

    const cdx = wx - camera.position.x;
    const cdy = wy - camera.position.y;
    const cdz = wz - camera.position.z;
    const cDist = Math.hypot(cdx, cdy, cdz) || 1;
    const aimDot = (cdx * _camFwdVec.x + cdy * _camFwdVec.y + cdz * _camFwdVec.z) / cDist;

    const isActiveInteract = Boolean(nearestCand && nearestCand.source === "survivor" && nearestCand.survivor === s);
    candidates.push({
      sortDist: isActiveInteract ? rawDist * 0.22 : rawDist * 0.88,
      rawDist,
      aimDot,
      sx: (_arProjPos.x * 0.5 + 0.5) * w,
      sy: (-_arProjPos.y * 0.5 + 0.5) * h,
      keyGlyph: "E",
      title: String(s.prompt || `Rescue ${s.id}`).replace(/^\[E\]\s*/i, ""),
      dimmed: false,
      isActiveInteract,
      isGearPickup: false,
      isShootLock: false,
    });
  }

  // 3. Shootable Red Mechanical Pin Locks
  const locks = world?.shootTargets || [];
  for (let i = 0; i < locks.length; i++) {
    const st = locks[i];
    if (!st || st.broken || !st.enabled) continue;
    const wx = st.position.x;
    const wy = st.position.y + 0.45;
    const wz = st.position.z;
    const rawDist = Math.hypot(wx - player.x, wy - (player.floorY + 1.4), wz - player.z);
    if (rawDist > 10.5) continue;
    if (typeof world.getZoneAt === "function" && rawDist > 4.0) {
      const lockZone = world.getZoneAt(wx, wz);
      if (lockZone && lockZone.id !== state.currentZoneId) continue;
    }

    _arViewPos.set(wx, wy, wz).applyMatrix4(camera.matrixWorldInverse);
    if (_arViewPos.z >= -0.32) continue;
    _arProjPos.set(wx, wy, wz).project(camera);
    if (Math.abs(_arProjPos.x) > 0.92 || Math.abs(_arProjPos.y) > 0.87) continue;
    if (!hasClearSightToPoint(wx, st.position.y, wz)) continue;

    const cdx = wx - camera.position.x;
    const cdy = wy - camera.position.y;
    const cdz = wz - camera.position.z;
    const cDist = Math.hypot(cdx, cdy, cdz) || 1;
    const aimDot = (cdx * _camFwdVec.x + cdy * _camFwdVec.y + cdz * _camFwdVec.z) / cDist;

    candidates.push({
      sortDist: rawDist * 0.9,
      rawDist,
      aimDot,
      sx: (_arProjPos.x * 0.5 + 0.5) * w,
      sy: (-_arProjPos.y * 0.5 + 0.5) * h,
      keyGlyph: "⌖",
      title: `Shoot ${st.title || "Red Lock"}`,
      dimmed: false,
      isActiveInteract: false,
      isGearPickup: false,
      isShootLock: true,
    });
  }

  // 4. Nearby Cryo Tanks (subtle white ring o; morphs to [⌖] only when aimed at within 4.2m)
  const cryos = world?.cryoBarrels || [];
  for (let i = 0; i < cryos.length; i++) {
    const cb = cryos[i];
    if (!cb || cb.detonated) continue;
    const wx = cb.position.x;
    const wy = cb.position.y + 0.72;
    const wz = cb.position.z;
    const rawDist = Math.hypot(wx - player.x, wy - (player.floorY + 1.4), wz - player.z);
    if (rawDist > 7.2) continue;
    if (typeof world.getZoneAt === "function" && rawDist > 3.6) {
      const cryoZone = world.getZoneAt(wx, wz);
      if (cryoZone && cryoZone.id !== state.currentZoneId) continue;
    }

    _arViewPos.set(wx, wy, wz).applyMatrix4(camera.matrixWorldInverse);
    if (_arViewPos.z >= -0.32) continue;
    _arProjPos.set(wx, wy, wz).project(camera);
    if (Math.abs(_arProjPos.x) > 0.92 || Math.abs(_arProjPos.y) > 0.87) continue;
    if (!hasClearSightToPoint(wx, cb.position.y + 0.2, wz)) continue;

    const cdx = wx - camera.position.x;
    const cdy = wy - camera.position.y;
    const cdz = wz - camera.position.z;
    const cDist = Math.hypot(cdx, cdy, cdz) || 1;
    const aimDot = (cdx * _camFwdVec.x + cdy * _camFwdVec.y + cdz * _camFwdVec.z) / cDist;

    candidates.push({
      sortDist: rawDist * 1.12,
      rawDist,
      aimDot,
      sx: (_arProjPos.x * 0.5 + 0.5) * w,
      sy: (-_arProjPos.y * 0.5 + 0.5) * h,
      keyGlyph: "⌖",
      title: "Shoot Cryo Tank",
      dimmed: false,
      isActiveInteract: false,
      isGearPickup: false,
      isShootLock: false,
      isCryo: true,
    });
  }

  candidates.sort((a, b) => a.sortDist - b.sortDist);

  let bestAimIdx = -1;
  let bestAimVal = 0.954;
  for (let i = 0; i < Math.min(candidates.length, arBadgePool.length); i++) {
    if (candidates[i].aimDot > bestAimVal) {
      bestAimVal = candidates[i].aimDot;
      bestAimIdx = i;
    }
  }

  const placed = [];
  for (let i = 0; i < arBadgePool.length; i++) {
    const slot = arBadgePool[i];
    const c = candidates[i];
    if (!c) {
      slot.root.classList.add("hidden");
      continue;
    }

    const expandWrongSide = Boolean(c.isWrongSide && c.rawDist <= 2.95 && c.aimDot >= 0.86);
    const expandPrompt =
      expandWrongSide ||
      (!c.isWrongSide &&
        ((Boolean(c.isActiveInteract) ||
          (i === bestAimIdx && c.rawDist <= 4.2 && c.canExpandPrompt !== false) ||
          (c.isGearPickup && c.rawDist <= 5.0)) ||
          Boolean(c.isShootLock)));

    if (c.isActiveInteract && expandPrompt) {
      activeInteractProjectedOnScreen = true;
    }

    const maxLeft = expandPrompt ? Math.max(48, w - 245) : w - 24;
    let sx = Math.max(32, Math.min(maxLeft, c.sx));
    let sy = Math.max(52, Math.min(h - 68, c.sy));
    for (let j = 0; j < placed.length; j++) {
      const minGapX = expandPrompt || placed[j].expandPrompt ? 240 : 28;
      if (Math.abs(sx - placed[j].sx) < minGapX && Math.abs(sy - placed[j].sy) < 38) {
        sy = Math.max(44, placed[j].sy - 40);
      }
    }
    placed.push({ sx, sy, expandPrompt });

    const isShoot = Boolean(c.isShootLock || c.isCryo);
    const isWrong = Boolean(c.isWrongSide);
    const isSecret = Boolean(c.isSecretDoor);
    const halfIcon = expandPrompt ? 11 : 6;
    slot.root.classList.toggle("is-pip", !expandPrompt);
    slot.root.classList.toggle("is-shoot-lock", isShoot);
    slot.root.classList.toggle("is-wrong-side", isWrong);
    slot.root.classList.toggle("is-secret-door", isSecret);
    slot.root.style.left = `${Math.round(sx) - halfIcon}px`;
    slot.root.style.top = `${Math.round(sy) - halfIcon}px`;
    slot.root.style.opacity = isWrong
      ? expandPrompt
        ? "0.84"
        : "0.52"
      : c.dimmed && !c.isActiveInteract
        ? "0.48"
        : expandPrompt
          ? "0.98"
          : "0.78";
    if (!isShoot && !isWrong && slot.keyCharEl && slot.keyCharEl.textContent !== c.keyGlyph) {
      slot.keyCharEl.textContent = c.keyGlyph;
    }
    slot.titleEl.textContent = c.title;
    slot.subEl.textContent = "";
    slot.root.classList.remove("hidden");
  }
}

function updateOpticSignMagnifier() {
  if (els.opticReadout && hudCache.opticKey !== "") {
    hudCache.opticKey = "";
    els.opticReadout.classList.add("hidden");
  }
}

function updateEpisodeTrackerHud() {
  const el = els.episodeTracker;
  if (!el) return;
  if (!state.shiftStarted || cinemaState.active || typeof world?.getTrackerChips !== "function") {
    if (hudCache.trackerHtml !== "") {
      hudCache.trackerHtml = "";
      el.classList.add("hidden");
    }
    return;
  }
  const chips = world.getTrackerChips(state) || [];
  if (chips.length === 0) {
    el.classList.add("hidden");
    return;
  }
  el.classList.remove("hidden");
  const html = chips
    .map((c) => `<span class="ep-track-chip ${c.status || ""}">${c.label}</span>`)
    .join('<span class="ep-track-sep">&middot;</span>');
  if (html !== hudCache.trackerHtml) {
    hudCache.trackerHtml = html;
    el.innerHTML = html;
  }
}

function applyWorldStateAndPrewarm(epNum) {
  const fogHex = world.fogColor ?? 0x080f1d;
  scene.background.setHex(fogHex);
  scene.fog.color.setHex(fogHex);
  scene.fog.density = world.fogDensity ?? 0.017;

  // Hide any legacy 3D billboard callout sprites so Episode 1 uses the crisp RE2R o -> [E] layer cleanly
  for (const it of world.interactables || []) {
    if (it?.callout?.sprite) {
      it.callout.sprite.visible = false;
    }
  }

  stopCinematic();
  cinemaState.autoOverviewShownEp4 = false;
  state.episode = epNum;
  state.hp = 100;
  state.medGels = world.initialMedGels ?? 1;
  state.defibUsedCount = 0;
  state.invulnTimer = 0;
  state.dangerHeartbeatAccum = 0;
  state.vitalsRevealUntil = 4.0;
  state.scoreBonus = 0;
  state.cameraShakeTimer = 0;

  const startArmed = Boolean(world.startArmed);
  state.armed = startArmed;
  state.hasVisor = startArmed;
  state.darts = startArmed ? (world.initialDarts ?? 10) : 0;
  state.fireCooldown = 0;
  state.shoveCooldown = 0;
  state.playerMoving = false;

  state.visorToggled = false;
  state.visorHeld = false;
  state.visorActive = false;
  state.aimHeld = false;
  weaponRig.setAiming(false);
  pipeline.setVisorActive(false);
  els.visorHud?.classList.add("hidden");
  els.visorTint?.classList.add("hidden");

  state.everUsedVisor = false;
  state.everShotCryo = false;
  state.morgueEnteredAt = -1;
  state.armedAtTime = startArmed ? 0 : -1;
  state.distanceWalked = 0;
  state.lastLockedScanKey = null;
  state.lastScanSummary = null;
  state.reticleKind = "idle";
  state.reticleLabel = "";

  state.strikeSeconds = 25 * 60;
  state.elapsedShiftSeconds = 0;
  state.enteredPrecinct = epNum > 1;
  state.radarSolved = false;
  state.routerSolved = false;
  state.hudBadgeText = epNum === 1 ? "25:00" : "";
  state.hudBadgeOk = false;
  state.victory = false;

  state.unlockedStamps = new Set();
  els.notesBtn?.classList.add("hidden");

  weaponRig.setArmed(startArmed);
  weaponRig.setVisor(false);
  weaponRig.markMaterialsNeedsUpdate();

  entityManager.setWorld(world);
  state.survivorsRescued = 0;
  state.totalSurvivors = entityManager.survivors.length;
  state.secretBreachedThisRun = false;
  state.hostilesNeutralized = 0;
  state.friendlyFireHits = 0;

  player.x = world.spawnPoint ? world.spawnPoint.x : 0;
  player.z = world.spawnPoint ? world.spawnPoint.z : 22.8;
  player.yaw = typeof world.spawnYaw === "number" ? world.spawnYaw : 0;
  player.pitch = -0.06;
  player.floorY = world.getFloorHeightAt(player.x, player.z);
  player.y = player.floorY + 1.48;
  player.camZoomBlend = 0;
  player.aimBlend = 0;
  player.shoulderSide = 1;
  player.camLateral = 0.56;

  terminals.resetForEpisode(epNum);

  Object.keys(hudCache).forEach((k) => {
    hudCache[k] = null;
  });

  syncCameraToPlayer(0.016);

  navState.timer = 0;
  navState.held = false;
  navGroup.visible = false;

  pipeline.prewarmScene(
    scene,
    camera,
    [...(world.preloadTextures || []), ...(entityManager.preloadTextures || [])],
    [
      ...(world.prewarmObjects || []),
      ...(weaponRig.prewarmObjects || []),
      ...(entityManager.prewarmObjects || []),
      ...navPrewarmObjects,
    ]
  );

  if (window.__GAME_DEBUG__ && window.__GAME_DEBUG__._internals) {
    window.__GAME_DEBUG__._internals.world = world;
  }

  syncTitleScreenEpisodeUI();
  updateInteractPromptHud();
  updateHud();
}

function loadEpisode(epNum, launchIntoIntro = false) {
  const targetEp = [1, 2, 3, 4, 5, 6, 7].includes(Number(epNum)) ? Number(epNum) : 1;
  clearEndgameTimers();
  if (introTimer) {
    clearInterval(introTimer);
    introTimer = null;
  }
  if (subtitleTimer) {
    clearTimeout(subtitleTimer);
    subtitleTimer = null;
  }
  if (showcaseTimer) {
    clearTimeout(showcaseTimer);
    showcaseTimer = null;
  }
  if (milestoneTimer) {
    clearTimeout(milestoneTimer);
    milestoneTimer = null;
  }
  els.radioSubtitle?.classList.add("hidden");
  els.pickupShowcase?.classList.add("hidden");
  els.milestoneBanner?.classList.add("hidden");
  els.opticReadout?.classList.add("hidden");
  if (terminals.isOpen()) {
    terminals.close(true);
  }

  if (world && world.worldGroup) {
    scene.remove(world.worldGroup);
  }

  world = WORLD_BUILDERS[targetEp](scene, textures, makeSignTexture, "standard");
  state.shiftStarted = false;
  state.introOpen = false;

  try {
    const nextUrl = targetEp === 1 ? window.location.pathname : `${window.location.pathname}?ep=${targetEp}`;
    window.history?.replaceState(null, "", nextUrl);
  } catch (_) {}

  applyWorldStateAndPrewarm(targetEp);

  if (launchIntoIntro) {
    centerVirtualCursor(0.68);
    openIntroCrawl();
  } else {
    els.hudRoot?.classList.add("hidden");
    els.introOverlay?.classList.add("hidden");
    els.titleOverlay?.classList.remove("hidden");
    updateBodyCursorClass();
  }
  renderSingleFrame(0.016);
  return getDebugState();
}

applyWorldStateAndPrewarm(initialEp);

function openGamePauseMenu() {
  if (!state.shiftStarted || state.introOpen || state.victory || terminals.isOpen()) return false;
  const s = Math.max(0, Math.ceil(state.strikeSeconds));
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  const trackerChips = typeof world?.getTrackerChips === "function" ? world.getTrackerChips(state) : [];
  terminals.openPauseMenu({
    objectiveTitle: state.objectiveTitle,
    radarSolved: state.radarSolved,
    hudBadgeText: state.hudBadgeText,
    hudBadgeOk: state.hudBadgeOk,
    strikeClock: `${mm}:${ss}`,
    survivorsRescued: entityManager.survivorsRescued,
    totalSurvivors: state.totalSurvivors,
    trackerChips,
  });
  return true;
}

async function loadBootstrapTelemetry() {
  try {
    const resp = await fetch("/api/level1/bootstrap");
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    terminals.setBootstrapData(data);
  } catch (_err) {}
}

loadBootstrapTelemetry();

// ---------------------------------------------------------------------------
// Damage, Med-Gel & Real Flatline Death + Progress-Preserving Room Checkpoints
// ---------------------------------------------------------------------------
function computeSafeCheckpoint() {
  const ep = state.episode;
  if (ep === 1) {
    if (state.radarSolved && player.z < -4.5) {
      return { x: 0.0, z: -13.6, yaw: 0 };
    }
    if (state.armed) {
      return { x: 0.0, z: 6.5, yaw: 0 };
    }
    return { x: 0.0, z: 13.0, yaw: 0 };
  }
  if (ep === 2) {
    return { x: 0.0, z: 9.8, yaw: 0 };
  }
  if (ep === 3) {
    if (player.floorY < -1.2) {
      return { x: 0.0, z: -6.8, yaw: 0 };
    }
    return { x: 0.0, z: 12.2, yaw: 0 };
  }
  if (ep === 4) {
    if (player.z < -10.5) {
      return { x: 0.0, z: -12.2, yaw: 0 };
    }
    return { x: 0.0, z: 15.2, yaw: 0 };
  }
  if (ep === 5) {
    if (player.z < -5.5) {
      return { x: 0.0, z: -7.2, yaw: 0 };
    }
    return { x: 0.0, z: 15.2, yaw: 0 };
  }
  if (ep === 6) {
    if (player.z < -5.5) {
      return { x: 0.0, z: -7.2, yaw: 0 };
    }
    return { x: 0.0, z: 17.2, yaw: 0 };
  }
  return { x: 0.0, z: 3.5, yaw: 0 };
}

function respawnFromCheckpoint() {
  const cp = computeSafeCheckpoint();
  player.x = cp.x;
  player.z = cp.z;
  player.yaw = cp.yaw;
  player.pitch = 0;
  player.floorY = world.getFloorHeightAt(cp.x, cp.z);
  player.y = player.floorY + 1.48;
  player.shoulderSide = 1;
  player.camLateral = 0.56;
  player.aimBlend = 0;
  state.hp = 75;
  state.invulnTimer = 2.6;
  if (state.armed && state.darts < 6) {
    state.darts = 6;
  }
  entityManager.resetEnemiesForCheckpointRespawn(cp.x, cp.z);
  revealVitalsTemporarily(5.0);
  syncCameraToPlayer(1.0);
  flashScreen("heal-flash");
  audio.playPickup();
  showSubtitle(
    "<strong>Checkpoint Restored (75 HP).</strong> Press <kbd>H</kbd> to inject Med-Gels before condition drops to DANGER.",
    "info",
    4000
  );
  updateHud();
}

function handlePlayerDamage(amount = 16) {
  if (!state.shiftStarted || terminals.isOpen() || state.victory) return;
  if (state.invulnTimer > 0) return;

  const dmg = Math.max(1, Math.round(Number(amount) || 16));
  state.hp = Math.max(0, state.hp - dmg);
  state.invulnTimer = 0.72;
  revealVitalsTemporarily(5.5);

  triggerCameraShake(0.18, 0.038);
  flashScreen("damage-flash");
  pipeline.triggerDamageFlash(0.92);
  audio.playPlayerHurt();

  if (state.hp <= 0) {
    state.hp = 0;
    state.defibUsedCount += 1;
    updateHud();
    terminals.openGameOverModal({
      episode: state.episode,
      deathsCount: state.defibUsedCount,
      medGels: state.medGels,
    });
    return;
  }

  if (state.hp <= 30 && state.medGels > 0) {
    showSubtitle(
      "<strong>DANGER – Critical Injury (Movement Slowed)!</strong> Press <kbd>H</kbd> to inject Med-Gel (+55 HP).",
      "danger",
      3600
    );
  }

  updateHud();
}

function useMedGel() {
  if (!state.shiftStarted || terminals.isOpen()) return false;
  if (state.medGels <= 0) {
    showSubtitle("No Med-Gel remaining.", "warn", 2200);
    audio.playHackError();
    return false;
  }
  if (state.hp >= 100) {
    revealVitalsTemporarily(3.0);
    updateHud();
    showSubtitle("Condition is already FINE (100).", "info", 2000);
    return false;
  }

  state.medGels -= 1;
  state.hp = Math.min(100, state.hp + 55);
  revealVitalsTemporarily(4.5);
  flashScreen("heal-flash");
  audio.playPickup();
  showSubtitle(`<strong>Med-Gel Injected (+55 HP).</strong> Condition stabilized (${state.hp} HP).`, "stamp", 2400);
  updateHud();
  return true;
}

// ---------------------------------------------------------------------------
// Arming, Bio-Visor Scanning, 3rd-Person Dart Combat & [E] Interactions
// ---------------------------------------------------------------------------
function armPlayer() {
  const wasArmed = state.armed;
  state.armed = true;
  state.hasVisor = true;
  if (state.armedAtTime < 0) {
    state.armedAtTime = state.elapsedShiftSeconds;
  }
  if (!wasArmed) {
    state.darts = Math.min(state.maxDarts, state.darts + 8);
  } else {
    state.darts = Math.max(state.darts, 8);
  }
  revealVitalsTemporarily(4.0);
  weaponRig.setArmed(true);

  for (const item of world.interactables) {
    if (item && item.type === "pickup_gun" && !item.collected) {
      item.consume();
    }
  }

  world.onPlayerArmed?.(worldHelpers);
  updateHud();
  return getDebugState();
}

function setVisorState(_held, _toggled) {
  state.visorHeld = false;
  state.visorToggled = false;
  if (state.visorActive) {
    state.visorActive = false;
    pipeline.setVisorActive(false);
    weaponRig.setVisor(false);
    entityManager.setVisorActive(false);
    world.setVisorActive?.(false);
  }
}

function toggleVisor(_forceBool) {
  setVisorState(false, false);
  return false;
}

function runBioVisorScan(_dt) {
  return null;
}

function renderVisorScanReadout(scan) {
  const box = els.visorBox;
  if (!box) return;

  const target = scan?.target || null;
  const readout = scan?.readout || null;
  const pct = Math.max(0, Math.min(100, Math.round((scan?.progress || 0) * 100)));

  if (!target || !readout) {
    box.setAttribute("data-kind", "idle");
    if (els.visorBadge) els.visorBadge.textContent = "BIO-SCANNER";
    if (els.visorName) els.visorName.textContent = "Aim at a person or clinical mechanism";
    if (els.visorMetrics) {
      els.visorMetrics.textContent =
        "Verified patient = Safe (do not shoot) · Infected host = Sedate";
    }
    if (els.visorFill) els.visorFill.style.width = "0%";
    if (els.visorPct) els.visorPct.textContent = "READY";
    state.lastScanSummary = null;
    state.lastLockedScanKey = null;
    return;
  }

  let uiKind = "clue";
  if (target.kind === "survivor") uiKind = "safe";
  else if (target.kind === "enemy") uiKind = "hostile";

  box.setAttribute("data-kind", uiKind);
  if (els.visorBadge) els.visorBadge.textContent = readout.badge || "FORENSIC";
  if (els.visorName) els.visorName.textContent = readout.title || target.id;
  if (els.visorMetrics) {
    els.visorMetrics.textContent =
      Array.isArray(readout.lines) && readout.lines.length > 0
        ? readout.lines.slice(0, 2).join(" · ")
        : String(readout.status || "");
  }

  if (els.visorFill) els.visorFill.style.width = `${pct}%`;
  if (els.visorPct) els.visorPct.textContent = scan.locked ? "100%" : `${pct}%`;

  state.lastScanSummary = {
    id: target.id,
    kind: uiKind,
    category: uiKind === "safe" ? "SAFE_SURVIVOR" : uiKind === "hostile" ? "HOSTILE" : "CLUE",
    locked: Boolean(scan.locked),
    progress: pct,
    title: els.visorName ? els.visorName.textContent : target.id,
  };

  if (scan.locked) {
    const lockKey = `${target.kind}:${target.id}`;
    if (state.lastLockedScanKey !== lockKey) {
      state.lastLockedScanKey = lockKey;
      audio.playScanComplete(target.kind === "enemy");
    }
    if (scan.stampId) {
      unlockConceptStamp(scan.stampId);
    }
  }
}

function updateReticleAffordance() {
  const lockedSeat = Boolean(world?.isMovementLocked?.());
  const showCrosshair = Boolean(
    state.shiftStarted && state.armed && !lockedSeat && !terminals.isOpen() && !state.introOpen && !state.victory
  );
  if (els.crosshair) {
    els.crosshair.classList.toggle("hidden", !showCrosshair);
    els.crosshair.classList.toggle("is-moving", Boolean(state.playerMoving && !state.aimHeld));
    els.crosshair.classList.toggle("is-aiming", Boolean(state.aimHeld && state.armed));
  }

  if (!showCrosshair || !state.armed) {
    if (state.reticleKind !== "idle") {
      state.reticleKind = "idle";
      state.reticleLabel = "";
      els.crosshair?.setAttribute("data-target", "idle");
      els.reticleTag?.classList.add("hidden");
    }
    weaponRig.updateAimLaser(false, null, null, "idle");
    return;
  }

  const probe = entityManager.getReticleTarget(camera, state.aimHeld);
  if (probe.kind !== state.reticleKind || probe.label !== state.reticleLabel) {
    state.reticleKind = probe.kind;
    state.reticleLabel = probe.label;
    if (els.crosshair) {
      els.crosshair.setAttribute("data-target", probe.kind);
    }
    if (els.reticleTag) {
      els.reticleTag.setAttribute("data-target", probe.kind);
      els.reticleTag.textContent = probe.label || "";
    }
  }

  if (state.aimHeld && probe.hitPoint) {
    if (weaponRig.root.visible) {
      weaponRig.getMuzzleWorldPosition(_muzzlePos);
      weaponRig.updateAimLaser(true, _muzzlePos, probe.hitPoint, probe.kind);
    } else {
      _laserFallbackStart.copy(camera.position);
      _laserFallbackStart.y -= 0.14;
      weaponRig.updateAimLaser(true, _laserFallbackStart, probe.hitPoint, probe.kind);
    }
  } else {
    weaponRig.updateAimLaser(false, null, null, "idle");
  }
}

function fireDart() {
  if (terminals.isOpen() || state.introOpen || state.victory || world?.isMovementLocked?.()) {
    return { fired: false, reason: "modal_open" };
  }
  if (!state.armed) {
    showSubtitle("Take the Dart Gun from the Lobby Armory desk first.", "warn", 2400);
    audio.playHackError();
    return { fired: false, reason: "unarmed" };
  }
  if (state.fireCooldown > 0) return { fired: false, reason: "cooldown" };
  if (state.darts <= 0) {
    showSubtitle("Out of darts. Press <kbd>F</kbd> to kick or scavenge extra darts.", "danger", 2600);
    audio.playHackError();
    state.fireCooldown = 0.25;
    return { fired: false, reason: "no_ammo" };
  }

  state.darts -= 1;
  state.fireCooldown = 0.34;

  weaponRig.triggerShot();
  weaponRig.update(0.016, state.elapsedShiftSeconds, 0, false, state.visorActive);
  weaponRig.getMuzzleWorldPosition(_muzzlePos);
  audio.playDartShot();

  const shotRes = entityManager.fireDart(camera, _muzzlePos, state.aimHeld);

  if (shotRes?.hit) {
    if (els.crosshair) {
      const isCrit = Boolean(shotRes.critical);
      els.crosshair.classList.add("hit");
      if (isCrit) els.crosshair.classList.add("is-crit");
      setTimeout(() => {
        els.crosshair?.classList.remove("hit");
        els.crosshair?.classList.remove("is-crit");
      }, isCrit ? 180 : 140);
    }

    if (shotRes.type === "enemy") {
      audio.playEnemyHit(Boolean(shotRes.critical));
      state.hostilesNeutralized = entityManager.enemiesSedated;
      if (shotRes.sedated) {
        showSubtitle(
          shotRes.critical
            ? "<strong>Headshot.</strong> Infected host sedated."
            : "Infected host sedated.",
          "info",
          1900
        );
      }
    } else if (shotRes.type === "cryo") {
      state.everShotCryo = true;
      state.hostilesNeutralized = entityManager.enemiesSedated;
      triggerCameraShake(0.24, 0.048);
      showSubtitle(
        `<strong>Cryo Tank Ruptured.</strong> ${shotRes.affectedCount || 0} hostile(s) flash-frozen – press <kbd>F</kbd> to shatter.`,
        "stamp",
        3100
      );
    } else if (shotRes.type === "puzzle_lock") {
      triggerCameraShake(0.2, 0.042);
      flashScreen("heal-flash");
      showSubtitle(
        `<strong>${shotRes.title || "Mechanical Lock"} Snapped.</strong> Mechanism released.`,
        "stamp",
        3800
      );
    } else if (shotRes.type === "survivor") {
      state.friendlyFireHits = entityManager.friendlyFireCount;
      audio.playHackError();
      flashScreen("damage-flash");
      if (shotRes.casualty) {
        triggerCameraShake(0.2, 0.04);
        showSubtitle(
          `<strong>PATIENT LOST: <code>${shotRes.id}</code>.</strong> You just deleted a valid record without checking it &ndash; their rescue reward and case file are gone for good (<code>-550 PTS</code>).`,
          "danger",
          6200
        );
      } else {
        showSubtitle(
          `<strong>FRIENDLY FIRE (-250 PTS)!</strong> <code>${shotRes.id || "PATIENT"}</code> is an uninfected trial patient (teal scrubs) &ndash; check your target before firing!`,
          "danger",
          5200
        );
      }
    }
  }

  updateHud();
  return { fired: true, dartsRemaining: state.darts, result: shotRes };
}

function meleeShove() {
  if (!state.shiftStarted || terminals.isOpen() || state.introOpen || state.victory || world?.isMovementLocked?.()) return false;
  if (state.shoveCooldown > 0) return false;

  state.shoveCooldown = 0.82;
  weaponRig.triggerShove();
  if (typeof audio.playMeleeKick === "function") {
    audio.playMeleeKick();
  } else {
    audio.playFootstep("metal", true);
  }

  _forwardVec.set(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
  _heroCenter.set(player.x, player.floorY + 1.1, player.z);
  const res = entityManager.meleeShove(_heroCenter, _forwardVec);
  if (res?.secretBreached) {
    triggerCameraShake(0.22, 0.045);
    flashScreen("heal-flash");
    notifySecretRoomBreached(res.secretId);
    showSubtitle(
      "<strong>Hidden Compartment Breached.</strong> Inspect inside for a relic &amp; supplies.",
      "stamp",
      3800
    );
  }
  if (res?.cryoTriggered) {
    state.everShotCryo = true;
    triggerCameraShake(0.24, 0.048);
    showSubtitle(
      "<strong>Cryo Tank Ruptured.</strong> Nearby hostiles flash-frozen.",
      "stamp",
      2600
    );
  }
  if (res?.shattered) {
    audio.playIceShatter?.();
    triggerCameraShake(0.18, 0.04);
    state.hostilesNeutralized = entityManager.enemiesSedated;
    showSubtitle("<strong>Shatter Kick.</strong> Frozen host neutralized.", "stamp", 2300);
  } else if (res?.count > 0) {
    audio.playEnemyHit(false);
  }
  updateHud();
  return res;
}

function findNearestInteractCandidate() {
  _heroCenter.set(player.x, player.floorY + 1.15, player.z);
  _forwardVec.set(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));

  let bestCand = null;
  let bestScore = Infinity;

  for (const s of entityManager.survivors) {
    if (s.rescued || s.casualty) continue;
    if (typeof s.isLocked === "function" && s.isLocked()) continue;
    const dx = s.position.x - _heroCenter.x;
    const dy = s.position.y + 1.0 - _heroCenter.y;
    const dz = s.position.z - _heroCenter.z;
    const horiz = Math.hypot(dx, dz);
    if (horiz <= 2.85 && Math.abs(dy) <= 2.0) {
      if (!hasPhysicalReachToPoint(_heroCenter.x, _heroCenter.y, _heroCenter.z, s.position.x, s.position.y + 1.0, s.position.z, s.id)) {
        continue;
      }
      const dot = horiz > 0.05 ? (dx * _forwardVec.x + dz * _forwardVec.z) / horiz : 1.0;
      if (dot > -0.35 || horiz < 1.35) {
        const lookWeight = dot > 0.45 ? 0.62 : 1.12;
        const score = horiz * lookWeight;
        if (score < bestScore) {
          bestScore = score;
          bestCand = {
            source: "survivor",
            survivor: s,
            prompt: String(s.prompt || `Rescue ${s.id}`).replace(/^\[E\]\s*/i, ""),
          };
        }
      }
    }
  }

  for (const item of world.interactables) {
    if (!item || item.collected || item.enabled === false || item.active === false) continue;
    if (item.hiddenUntilScanned && !item.scanned) continue;
    if (item.type === "elevator_lever" && !state.routerSolved) continue;

    const dx = item.position.x - _heroCenter.x;
    const dy = item.position.y - _heroCenter.y;
    const dz = item.position.z - _heroCenter.z;
    const dist = Math.hypot(dx, dy, dz);
    const maxR = Number(item.radius || 2.5) + 0.25;

    if (dist <= maxR && Math.abs(dy) <= 2.1) {
      if (!hasPhysicalReachToPoint(_heroCenter.x, _heroCenter.y, _heroCenter.z, item.position.x, item.position.y, item.position.z, item.id)) {
        continue;
      }
      if (item.facingNormal && !isScreenFacingValid(item, player.x, player.z, _forwardVec.x, _forwardVec.z)) {
        continue;
      }
      const horiz = Math.hypot(dx, dz) || 1;
      const dot = (dx * _forwardVec.x + dz * _forwardVec.z) / horiz;
      if (dot > -0.35 || (!item.facingNormal && dist < 1.35)) {
        const lookWeight = dot > 0.45 ? 0.65 : 1.15;
        const score = dist * lookWeight;
        if (score < bestScore) {
          bestScore = score;
          bestCand = {
            source: "world",
            item,
            prompt: String(item.prompt || item.title || "Interact").replace(/^\[E\]\s*/i, ""),
          };
        }
      }
    }
  }

  return bestCand;
}

function triggerInteract() {
  if (terminals.isOpen() || state.introOpen) return { interacted: false, reason: "modal_open" };
  const cand = findNearestInteractCandidate();
  if (!cand) return { interacted: false, reason: "nothing_in_range" };

  if (cand.source === "survivor") {
    const res = entityManager.rescueSurvivor(cand.survivor);
    if (res.ok) {
      state.survivorsRescued = entityManager.survivorsRescued;
      if (res.darts > 0) {
        state.darts = Math.min(state.maxDarts, state.darts + res.darts);
      }
      if (res.medGel > 0) {
        state.medGels += res.medGel;
        revealVitalsTemporarily(4.0);
      }
      if (cand.survivor.stampSlot) {
        unlockConceptStamp(cand.survivor.stampSlot);
      } else if (res.stampId) {
        unlockConceptStamp(res.stampId);
      }
      audio.playPickup();
      flashScreen("heal-flash");

      const bonusTxt =
        res.darts > 0 && res.medGel > 0
          ? `+${res.darts} Darts, +${res.medGel} Med-Gel`
          : res.darts > 0
            ? `+${res.darts} Darts`
            : "+1 Med-Gel";

      const clinicalExplain =
        res.id === "SUBJ-022"
          ? res.message || cand.survivor.rescueMessage || cand.survivor.rescueNote
          : cand.survivor.rescueNote || res.message || cand.survivor.rescueMessage;

      const wasFirstPatient = !campaignProgress.seenFirstPatientBanner;
      const campaignPatCount = notifyPatientRescued(res.id);

      if (!wasFirstPatient && campaignPatCount < CAMPAIGN_PATIENT_IDS.length) {
        showPickupShowcase({
          icon: "checked",
          kicker: `PATIENT ${res.id} VERIFIED SAFE · CAMPAIGN ${campaignPatCount}/${CAMPAIGN_PATIENT_IDS.length}`,
          title: cand.survivor.rescueTitle || `Clinical Record Cleared (${bonusTxt})`,
          rule: escapeHtmlInline(clinicalExplain || `Uninfected trial participant verified (${bonusTxt}).`),
          durationMs: 5600,
        });
      }

      showSubtitle(
        `<strong>Patient ${res.id} Rescued</strong> (${bonusTxt}) &ndash; press <kbd>Q</kbd> anytime to follow the next Path.`,
        "stamp",
        3800
      );
      updateHud();
      triggerDeadSpaceNavigator({ silent: true, duration: 3.4 });
    }
    return { interacted: res.ok, kind: "survivor", result: res };
  }

  const item = cand.item;
  const kind = item.type;

  if (typeof world.handleWorldInteract === "function") {
    const wasUnbreachedSecret = kind === "breakable_secret" && !item.collected;
    const handled = world.handleWorldInteract(item, worldHelpers);
    if (handled) {
      if (wasUnbreachedSecret && item.collected) {
        notifySecretRoomBreached(item.id);
      }
      updateHud();
      return { interacted: true, kind, id: item.id };
    }
  }

  if (typeof item.onInteract === "function") {
    item.onInteract({ unlockConceptStamp });
  }

  if (kind === "pickup_gun") {
    armPlayer();
    item.consume();
    audio.playPickup();
    flashScreen("heal-flash");
    updateHud();
    triggerDeadSpaceNavigator({ silent: true, duration: 4.0 });
    showSubtitle(
      "<strong>Dart Gun Equipped!</strong> Follow the cyan <kbd>Q</kbd> Floor Path to the West Wing Radar Server Room (rescue teal-scrub patients along the way for bonus darts)!",
      "stamp",
      5000
    );
    return { interacted: true, kind, id: item.id };
  }

  if (kind === "pickup_ammo") {
    item.consume();
    const gain = Number(item.amount || 5);
    state.darts = Math.min(state.maxDarts, state.darts + gain);
    audio.playPickup();
    showSubtitle(`<strong>+${gain} Tranquilizer Darts</strong> (${state.darts} / ${state.maxDarts})`, "info", 2400);
    updateHud();
    return { interacted: true, kind, id: item.id };
  }

  if (kind === "pickup_med") {
    item.consume();
    const gain = Number(item.amount || 1);
    state.medGels += gain;
    revealVitalsTemporarily(4.0);
    audio.playPickup();
    showSubtitle("<strong>+1 Med-Gel</strong> (press <kbd>H</kbd> when injured)", "stamp", 2500);
    updateHud();
    return { interacted: true, kind, id: item.id };
  }

  if (kind === "clue") {
    item.inspected = true;
    if (typeof item.markInspected === "function") {
      item.markInspected();
    }
    if (item.stampSlot) {
      unlockConceptStamp(item.stampSlot);
    } else if (item.stampId) {
      unlockConceptStamp(item.stampId);
    }
    audio.playPickup();
    const bullets =
      Array.isArray(item.lines) && item.lines.length > 0
        ? item.lines.slice(0, 2)
        : [item.summary || "Archived in Case Files [C]."];
    terminals.openClueCard({
      kicker: item.subtitle || "D.D.L.S. CLINICAL RECORD",
      title: item.title || "CASE FILE",
      bullets,
    });
    updateHud();
    return { interacted: true, kind, id: item.id };
  }

  if (kind === "breakable_secret") {
    const breachedNow = typeof item.triggerBreach === "function" ? item.triggerBreach() : false;
    if (breachedNow) {
      audio.playSecretChime?.();
      audio.playDoorSlide?.();
      flashScreen("heal-flash");
      triggerCameraShake(0.22, 0.042);
      notifySecretRoomBreached(item.id);
      showSubtitle(
        "<strong>Secret Compartment Breached!</strong> Step inside to claim the hidden clinical relic.",
        "stamp",
        4600
      );
      updateHud();
    }
    return { interacted: true, kind, id: item.id, breached: breachedNow };
  }

  if (kind === "pickup_relic") {
    item.consume();
    const pts = Number(item.pointsBonus || 250);
    state.scoreBonus += pts;
    if (item.stampSlot) {
      unlockConceptStamp(item.stampSlot);
    } else if (item.stampId) {
      unlockConceptStamp(item.stampId);
    }
    audio.playSecretChime?.();
    audio.playPickup();
    flashScreen("heal-flash");
    const bullets =
      Array.isArray(item.lines) && item.lines.length > 0
        ? item.lines.slice(0, 2)
        : [item.summary || "Secret clinical archive relic recovered (+250 PTS)."];
    terminals.openClueCard({
      kicker: item.subtitle || `SECRET FORENSIC RELIC (+${pts} PTS)`,
      title: item.title || "SECRET RELIC",
      bullets,
    });
    updateHud();
    return { interacted: true, kind, id: item.id };
  }

  if (kind === "terminal") {
    const tid = item.id || (item.terminalType === "router" ? "router_terminal" : "radar_terminal");
    terminals.openTerminal(tid);
    return { interacted: true, kind, terminalId: tid };
  }

  if (kind === "elevator_lever") {
    state.aimHeld = false;
    weaponRig.setAiming(false);
    const victoryPayload = {
      episode: state.episode,
      scoreBonus: state.scoreBonus,
      radarSolved: state.radarSolved,
      routerSolved: state.routerSolved,
      rawBonusEarned: terminals.rawBonusEarned,
      survivorsRescued: entityManager.survivorsRescued,
      survivorsLost: entityManager.survivorsLost,
      totalSurvivors: state.totalSurvivors,
      secretFound: state.secretBreachedThisRun,
      hostilesNeutralized: entityManager.enemiesSedated,
      friendlyFireHits: entityManager.friendlyFireCount,
      defibUsedCount: state.defibUsedCount,
      stampsUnlocked: state.unlockedStamps.size,
      elapsedSeconds: state.elapsedShiftSeconds,
    };

    // Episode 06 Dramatic Cliffhanger: Wada Ong steps behind Keon & knocks him out cold with a pistol butt!
    if (state.episode === 6 && typeof world.startAmbushCutscene === "function") {
      state.victory = true;
      world.startAmbushCutscene(player);
      const koOverlay = document.getElementById("knockout-overlay");
      showSubtitle("<strong>WAIT &ndash; FOOTSTEPS BEHIND YOU!</strong>", "danger", 1600);
      endgameTimers.push(
        setTimeout(() => {
          audio.playKnockoutWhack?.();
          triggerCameraShake(0.45, 0.09);
          flashScreen("damage-flash");
          koOverlay?.classList.remove("hidden");
        }, 720)
      );
      endgameTimers.push(
        setTimeout(() => {
          koOverlay?.classList.add("hidden");
          terminals.openVictoryDossier(victoryPayload);
        }, 2550)
      );
      return { interacted: true, kind: "elevator_lever", victory: true, ambush: true };
    }

    // Episode 07 Grand Campaign Finale: Sunlit Cast Toast & Dawn Exit Celebration Cutscene!
    if (state.episode === 7 && typeof world.getFinaleCinematic === "function") {
      world.prepareFinaleStage?.(player);
      audio.playStudioRevealFanfare?.();
      flashScreen("heal-flash");
      const seq = world.getFinaleCinematic(victoryPayload);
      if (seq && Array.isArray(seq.shots) && seq.shots.length > 0) {
        seq.onComplete = () => {
          state.victory = true;
          audio.playHackSuccess();
          terminals.openVictoryDossier(victoryPayload);
        };
        startCinematic(seq);
        return { interacted: true, kind: "elevator_lever", victory: true, finale: true };
      }
    }

    state.victory = true;
    audio.playHackSuccess();
    terminals.openVictoryDossier(victoryPayload);
    return { interacted: true, kind: "elevator_lever", victory: true };
  }

  return { interacted: true, kind, id: item.id };
}

// ---------------------------------------------------------------------------
// Movement & Continuous PointerLock Input
// ---------------------------------------------------------------------------
const keysDown = new Set();
let hasMouseSample = false;
let lastMouseX = 0;
let lastMouseY = 0;
let leftMouseDown = false;
let rmbDownAt = 0;
let visorToggledAtRmbDown = false;
let modalClosedAt = -1000;
let lastModalClosedByEscapeAt = -1000;

function syncAudioZone() {
  if (!state.shiftStarted) return;
  const zid = state.currentZoneId;
  if (typeof world.getAmbienceForZone === "function") {
    audio.setZoneAmbience(world.getAmbienceForZone(zid));
    return;
  }
  if (zid === "zone_0_street") audio.setZoneAmbience("street");
  else if (zid === "zone_5_elevator") audio.setZoneAmbience("elevator");
  else if (zid === "zone_4_morgue" || zid === "zone_4_stairwell") audio.setZoneAmbience("morgue");
  else audio.setZoneAmbience("precinct");
}

function updatePlayerMovement(dt) {
  if (world?.isMovementLocked?.()) {
    player.yaw = Math.max(-0.62, Math.min(0.62, player.yaw));
    player.pitch = Math.max(-0.32, Math.min(0.4, player.pitch));
    player.lastForward = 0;
    player.lastStrafe = 0;
    state.playerMoving = false;
    player.floorY = world.getFloorHeightAt(player.x, player.z);
    player.y = player.floorY + 1.24;
    syncCameraToPlayer(dt);
    return { moveSpeed: 0, sprinting: false };
  }

  const turnSpeed = 2.25;
  const pitchKeySpeed = 1.45;
  if (keysDown.has("ArrowLeft") || keysDown.has("KeyJ")) player.yaw += turnSpeed * dt;
  if (keysDown.has("ArrowRight") || keysDown.has("KeyL")) player.yaw -= turnSpeed * dt;
  if (keysDown.has("KeyI")) player.pitch = Math.min(0.56, player.pitch + pitchKeySpeed * dt);
  if (keysDown.has("KeyK")) player.pitch = Math.max(-0.68, player.pitch - pitchKeySpeed * dt);

  let forwardInput = 0;
  let strafeInput = 0;
  if (keysDown.has("KeyW") || keysDown.has("ArrowUp")) forwardInput += 1;
  if (keysDown.has("KeyS") || keysDown.has("ArrowDown")) forwardInput -= 1;
  if (keysDown.has("KeyD")) strafeInput += 1;
  if (keysDown.has("KeyA")) strafeInput -= 1;

  player.lastForward = forwardInput;
  player.lastStrafe = strafeInput;

  const isMoving = forwardInput !== 0 || strafeInput !== 0;
  state.playerMoving = isMoving;

  const sprinting =
    isMoving &&
    (keysDown.has("ShiftLeft") || keysDown.has("ShiftRight")) &&
    !state.aimHeld &&
    !state.visorActive;

  const injurySpeedMul = state.hp <= 30 ? 0.82 : state.hp <= 60 ? 0.94 : 1.0;
  const baseSpeed = (state.aimHeld ? 3.2 : sprinting ? 6.2 : 4.3) * injurySpeedMul;

  let moveSpeed = 0;
  if (isMoving) {
    const len = Math.hypot(forwardInput, strafeInput) || 1;
    const f = forwardInput / len;
    const s = strafeInput / len;

    const sinY = Math.sin(player.yaw);
    const cosY = Math.cos(player.yaw);
    const dx = (-sinY * f + cosY * s) * baseSpeed * dt;
    const dz = (-cosY * f - sinY * s) * baseSpeed * dt;

    const prevX = player.x;
    const prevZ = player.z;

    const desiredX = player.x + dx;
    const desiredZ = player.z + dz;
    entityManager.resolvePlayerOverlap(
      desiredX,
      player.floorY,
      desiredZ,
      player.radius,
      _overlapOut
    );

    _moveOriginVec.set(player.x, player.floorY + 1.5, player.z);
    const resolved = world.resolveMovement(
      _moveOriginVec,
      _overlapOut.x - player.x,
      _overlapOut.z - player.z,
      player.radius,
      _moveOutVec
    );
    player.x = resolved.x;
    player.z = resolved.z;
    state.distanceWalked += Math.hypot(player.x - prevX, player.z - prevZ);
    player.floorY = world.getFloorHeightAt(player.x, player.z);
    moveSpeed = baseSpeed;

    player.stepAccum += (sprinting ? 1.45 : 1.0) * dt;
    if (player.stepAccum >= 0.42) {
      player.stepAccum = 0;
      const surf =
        state.currentZoneId === "zone_0_street"
          ? "street"
          : state.currentZoneId.includes("morgue") || state.currentZoneId.includes("elevator") || state.episode >= 2
            ? "morgue"
            : "tile";
      audio.playFootstep(surf, sprinting);
    }
  } else {
    player.stepAccum = 0.28;
    player.floorY = world.getFloorHeightAt(player.x, player.z);
  }

  player.y = player.floorY + 1.48;
  syncCameraToPlayer(dt);
  return { moveSpeed, sprinting };
}

function computeZoneAndObjective() {
  const zDesc = world.getZoneAt(player.x, player.z);
  const prevZoneId = state.currentZoneId;
  state.currentZoneId = zDesc.id;
  state.currentZone = zDesc.name;

  if (zDesc.indoor) {
    state.enteredPrecinct = true;
  }
  if (zDesc.id === "zone_4_morgue" && state.morgueEnteredAt < 0) {
    state.morgueEnteredAt = state.elapsedShiftSeconds;
  }
  if (prevZoneId !== state.currentZoneId && state.shiftStarted && !terminals.isOpen()) {
    syncAudioZone();
  }

  if (typeof world.getObjectiveState === "function") {
    const obj = world.getObjectiveState(player, state);
    state.objectiveStep = obj.step || 1;
    state.objectiveTitle = obj.title || "Investigate Sub-Level";
    state.wayfinderLabel = obj.wayfinderLabel || "OBJECTIVE";
    state.wayfinderPos.set(obj.x || 0, obj.y ?? 1.6, obj.z || 0);
    state.hudBadgeText = obj.hudBadgeText || `B${state.episode}`;
    state.hudBadgeOk = Boolean(obj.hudBadgeOk);
  } else {
    let step = 1;
    let title = "Step 1/4: Walk inside & equip Dart Gun at Lobby Armory";
    let wfLabel = "ARMORY";
    let wfX = 2.8;
    let wfY = 1.55;
    let wfZ = 9.5;

    if (state.routerSolved) {
      step = 4;
      title = "Step 4/4: Pull the B2 Freight Elevator lever [E]";
      wfLabel = "ELEVATOR";
      wfX = 0.0;
      wfY = -1.35;
      wfZ = -30.5;
    } else if (state.radarSolved) {
      step = 3;
      title = "Step 3/4: Descend Morgue stairs & solve B2 Dispatch Triage";
      wfLabel = "SWITCHBOARD";
      wfX = 4.2;
      wfY = -1.35;
      wfZ = -24.5;
    } else if (!state.armed) {
      step = 1;
      if (!state.enteredPrecinct) {
        title = "Step 1/4: Walk inside Precinct 04 (press [Q] anytime for 3D Path)";
        wfLabel = "ENTRANCE";
        wfX = 0.0;
        wfY = 1.85;
        wfZ = 13.6;
      } else {
        title = "Step 1/4: Equip Tranquilizer Dart Gun at Lobby Armory [E]";
        wfLabel = "ARMORY";
        wfX = 2.8;
        wfY = 1.55;
        wfZ = 9.5;
      }
    } else {
      step = 2;
      const doorOpen = Boolean(world.isRadarDoorOpen?.());
      if (!doorOpen) {
        title = "Step 2/4: Open Radar Server Room door in West Wing [E]";
        wfLabel = "RADAR DOOR";
        wfX = -16.9;
        wfY = 1.5;
        wfZ = -4.7;
      } else {
        title = "Step 2/4: Patch Radar Console to stop the air strike [E]";
        wfLabel = "RADAR CONSOLE";
        wfX = -16.9;
        wfY = 1.65;
        wfZ = -9.5;
      }
    }

    state.objectiveStep = step;
    state.objectiveTitle = title;
    state.wayfinderLabel = wfLabel;
    state.wayfinderPos.set(wfX, wfY, wfZ);
  }

  if (els.objectiveTitle && hudCache.objectiveTitle !== state.objectiveTitle) {
    hudCache.objectiveTitle = state.objectiveTitle;
    els.objectiveTitle.textContent = state.objectiveTitle;
  }
}

function updateWayfinderMarker() {
  // Hidden visually via .wayfinder-marker { display: none !important; } for pure RE2R viewport
  const marker = els.wayfinderMarker;
  if (marker && !marker.classList.contains("hidden")) {
    marker.classList.add("hidden");
  }
}

function updateOnboardingTip() {
  const tipEl = els.onboardingTip;
  if (!tipEl) return;

  if (!state.shiftStarted || terminals.isOpen() || state.victory) {
    if (hudCache.tipHtml !== "") {
      hudCache.tipHtml = "";
      tipEl.classList.add("hidden");
    }
    return;
  }

  let tipHtml = "";

  if (state.hp <= 30 && state.medGels > 0) {
    tipHtml =
      "<strong>DANGER</strong> &ndash; Press <kbd>H</kbd> to inject Med-Gel (+55 HP)";
  } else if (state.episode === 1 && !state.enteredPrecinct && state.distanceWalked < 1.8) {
    tipHtml =
      "<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> Move &middot; Press <kbd>Q</kbd> anytime to project the 3D Objective Path";
  } else if (
    state.episode === 7 &&
    world?.isMovementLocked?.() &&
    state.elapsedShiftSeconds < 6.0
  ) {
    tipHtml =
      "Tied to the chair &ndash; look around and press <kbd>E</kbd> to answer Wada Ong";
  } else if (
    state.episode >= 2 &&
    !state.armed &&
    state.distanceWalked < 1.8 &&
    state.elapsedShiftSeconds < 6.0
  ) {
    tipHtml =
      "Press <kbd>Q</kbd> anytime for 3D Objective Path &middot; <kbd>E</kbd> Interact &middot; <kbd>F</kbd> Kick Secret Doors";
  } else if (
    state.episode >= 2 &&
    state.armed &&
    state.distanceWalked < 1.6 &&
    state.elapsedShiftSeconds < 4.5
  ) {
    tipHtml =
      "Press <kbd>Q</kbd> anytime to project the 3D Objective Path &middot; <kbd>E</kbd> Interact &middot; <kbd>LMB</kbd> Shoot";
  } else if (
    state.episode === 1 &&
    state.armed &&
    state.armedAtTime >= 0 &&
    state.elapsedShiftSeconds - state.armedAtTime < 7.0
  ) {
    tipHtml =
      "<kbd>LMB</kbd> Shoot infected hostiles &middot; <kbd>F</kbd> Kick &middot; <kbd>E</kbd> Rescue patients in teal scrubs";
  } else if (state.armed) {
    _heroCenter.set(player.x, player.floorY + 1.1, player.z);
    const nearSurv = entityManager.getNearbySurvivor(_heroCenter, 6.2);
    if (nearSurv && !nearSurv.rescued) {
      tipHtml =
        "Uninfected trial patient ahead (teal scrubs) &ndash; walk up and press <kbd>E</kbd> to rescue";
    }
  }

  if (tipHtml !== hudCache.tipHtml) {
    hudCache.tipHtml = tipHtml;
    if (tipHtml) {
      tipEl.innerHTML = tipHtml;
      tipEl.classList.remove("hidden");
    } else {
      tipEl.classList.add("hidden");
    }
  }
}

function updateInteractAndWorldPrompts() {
  const promptBox = els.interactPrompt;
  const promptText = els.interactPromptText;

  if (!state.shiftStarted || terminals.isOpen() || state.introOpen || state.victory) {
    updateArCalloutLayer(null);
    if (promptBox && hudCache.interactVisible !== false) {
      hudCache.interactVisible = false;
      promptBox.classList.add("hidden");
    }
    state.currentInteractTarget = null;
    state.currentInteractPrompt = "";
    return;
  }

  const cand = findNearestInteractCandidate();
  updateArCalloutLayer(cand);

  if (!cand) {
    if (promptBox && hudCache.interactVisible !== false) {
      hudCache.interactVisible = false;
      promptBox.classList.add("hidden");
    }
    state.currentInteractTarget = null;
    state.currentInteractPrompt = "";
  } else {
    state.currentInteractTarget = cand;
    state.currentInteractPrompt = `[E] ${cand.prompt}`;
    if (promptText && hudCache.interactText !== cand.prompt) {
      hudCache.interactText = cand.prompt;
      promptText.textContent = cand.prompt;
    }
    // Hide bottom #interact-prompt whenever the world-anchored [E] prompt is visible on-screen!
    const showBottomFallback = !activeInteractProjectedOnScreen;
    if (promptBox && hudCache.interactVisible !== showBottomFallback) {
      hudCache.interactVisible = showBottomFallback;
      promptBox.classList.toggle("hidden", !showBottomFallback);
    }
  }
}

function updateInteractPromptHud() {
  updateInteractAndWorldPrompts();
}

function updateHud() {
  computeZoneAndObjective();

  if (els.strikeBox && els.strikeClock) {
    if (state.episode === 1) {
      els.strikeBox.classList.remove("hidden");
      if (state.radarSolved) {
        if (hudCache.strikeAborted !== true) {
          hudCache.strikeAborted = true;
          els.strikeBox.classList.add("aborted");
          els.strikeClock.textContent = "STRIKE ABORTED";
        }
      } else {
        if (hudCache.strikeAborted !== false) {
          hudCache.strikeAborted = false;
          els.strikeBox.classList.remove("aborted");
        }
        const s = Math.max(0, Math.ceil(state.strikeSeconds));
        const mm = String(Math.floor(s / 60)).padStart(2, "0");
        const ss = String(s % 60).padStart(2, "0");
        const clockTxt = `${mm}:${ss}`;
        if (hudCache.strikeClock !== clockTxt) {
          hudCache.strikeClock = clockTxt;
          els.strikeClock.textContent = clockTxt;
        }
      }
    } else {
      // On Episodes 2–4, keep strike clock text updated in DOM for debug/pause, hidden on top-left line for pure RE2R objective
      els.strikeBox.classList.add("hidden");
      if (hudCache.strikeClock !== state.hudBadgeText) {
        hudCache.strikeClock = state.hudBadgeText;
        els.strikeClock.textContent = state.hudBadgeText;
      }
    }
  }

  const showVitals = state.armed || state.hp < 100;
  if (hudCache.showVitals !== showVitals) {
    hudCache.showVitals = showVitals;
    els.hudBottomLeft?.classList.toggle("hidden", !showVitals);
  }

  const shouldFadeVitals =
    showVitals && state.hp >= 100 && state.elapsedShiftSeconds > state.vitalsRevealUntil;
  if (hudCache.vitalsFaded !== shouldFadeVitals) {
    hudCache.vitalsFaded = shouldFadeVitals;
    els.hudBottomLeft?.classList.toggle("vitals-faded", shouldFadeVitals);
  }

  if (hudCache.showWeapon !== state.armed) {
    hudCache.showWeapon = state.armed;
    els.hudBottomRight?.classList.toggle("hidden", !state.armed);
  }

  if (showVitals) {
    const hTier = getHealthTier(state.hp);
    if (hudCache.healthTier !== hTier.id) {
      hudCache.healthTier = hTier.id;
      els.ecgPanel?.setAttribute("data-tier", hTier.id);
      if (els.ecgWord) els.ecgWord.textContent = hTier.label;
    }
    const hpRounded = Math.round(state.hp);
    if (hudCache.hpVal !== hpRounded) {
      hudCache.hpVal = hpRounded;
      if (els.ecgVal) els.ecgVal.textContent = String(hpRounded);
    }

    const medHidden = state.medGels <= 0;
    if (hudCache.medHidden !== medHidden) {
      hudCache.medHidden = medHidden;
      els.medBtn?.classList.toggle("hidden", medHidden);
    }
    const medText = `+${state.medGels}`;
    if (hudCache.medText !== medText) {
      hudCache.medText = medText;
      if (els.medCount) els.medCount.textContent = medText;
    }
  }

  if (state.armed && hudCache.darts !== state.darts) {
    hudCache.darts = state.darts;
    els.weaponPanel?.setAttribute("data-armed", "true");
    if (els.dartCount) els.dartCount.textContent = String(state.darts);
    for (let i = 0; i < dartPipSpans.length; i++) {
      dartPipSpans[i].classList.toggle("empty", i >= state.darts);
    }
  }

  updateWayfinderMarker();
  updateOnboardingTip();
  updateEpisodeTrackerHud();
  updateInteractAndWorldPrompts();
  updateOpticSignMagnifier();
}

// ---------------------------------------------------------------------------
// Start Shift & Title Screen Episode Selector Listeners
// ---------------------------------------------------------------------------
function startShift() {
  if (introTimer) {
    clearInterval(introTimer);
    introTimer = null;
  }
  state.introOpen = false;
  state.shiftStarted = true;
  state.vitalsRevealUntil = state.elapsedShiftSeconds + 4.0;
  hasMouseSample = false;

  els.titleOverlay?.classList.add("hidden");
  els.introOverlay?.classList.add("hidden");
  els.exitOverlay?.classList.add("hidden");
  els.hudRoot?.classList.remove("hidden");

  audio.unlock();
  syncAudioZone();
  updateBodyCursorClass();
  updateHud();
  return getDebugState();
}

document.querySelectorAll("[data-select-ep]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const ep = Number(btn.getAttribute("data-select-ep")) || 1;
    audio.unlock();
    audio.playKeyClick();
    if (ep !== state.episode) {
      loadEpisode(ep, false);
    }
  });
});

document.getElementById("btn-start-shift")?.addEventListener("click", () => {
  requestGamePointerLock();
  centerVirtualCursor(0.68);
  openIntroCrawl();
});
document.getElementById("btn-title-quit")?.addEventListener("click", () => {
  audio.unlock();
  audio.playKeyClick();
  openSaveAndExitScreen({ fromTitle: true });
});
document.getElementById("btn-exit-back-menu")?.addEventListener("click", () => {
  audio.playKeyClick();
  returnToTitleScreen();
});
document.getElementById("btn-exit-kill-server")?.addEventListener("click", () => {
  audio.playKeyClick();
  shutdownServerAndQuit();
});
els.introOverlay?.addEventListener("click", () => {
  requestGamePointerLock();
  advanceOrFinishIntro();
});
document.getElementById("btn-deploy-now")?.addEventListener("click", (ev) => {
  ev.stopPropagation();
  requestGamePointerLock();
  startShift();
});
els.notesBtn?.addEventListener("click", () => terminals.openCodex());
els.pauseBtn?.addEventListener("click", () => openGamePauseMenu());
els.medBtn?.addEventListener("click", () => useMedGel());
document.getElementById("btn-hud-nav")?.addEventListener("click", () => {
  triggerDeadSpaceNavigator({ silent: false, duration: 4.8 });
});

let wasPointerLocked = false;
let lastFullscreenTransitionAt = -10000;

function isGameFullscreen() {
  return Boolean(
    document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.mozFullScreenElement ||
      document.msFullscreenElement
  );
}

function handleViewportResize() {
  const w = Math.max(1, window.innerWidth);
  const h = Math.max(1, window.innerHeight);
  vCursor.x = Math.max(4, Math.min(w - 4, vCursor.x));
  vCursor.y = Math.max(4, Math.min(h - 4, vCursor.y));
  renderVirtualCursorPos();
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  pipeline.resize(w, h);
  renderSingleFrame(0.016);
}

function syncFullscreenUI() {
  const active = isGameFullscreen();
  document.body.classList.toggle("is-fullscreen", active);
  const titleFsBtn = document.getElementById("btn-title-fullscreen");
  if (titleFsBtn) {
    titleFsBtn.textContent = active ? "FULLSCREEN: ON" : "FULLSCREEN: OFF";
    titleFsBtn.classList.toggle("is-active", active);
  }
  terminals.refreshIfPaused?.();
}

function toggleGameFullscreen(forceBool) {
  const currentlyFs = isGameFullscreen();
  const wantFs = typeof forceBool === "boolean" ? forceBool : !currentlyFs;
  if (wantFs === currentlyFs) {
    syncFullscreenUI();
    return currentlyFs;
  }

  lastFullscreenTransitionAt = performance.now();
  const root = document.documentElement;

  try {
    if (wantFs) {
      if (typeof root.requestFullscreen === "function") {
        const p = root.requestFullscreen({ navigationUI: "hide" });
        if (p && typeof p.catch === "function") {
          p.catch(() => {
            try {
              root.webkitRequestFullscreen?.();
            } catch (_) {}
          });
        }
      } else if (typeof root.webkitRequestFullscreen === "function") {
        root.webkitRequestFullscreen();
      }
    } else if (typeof document.exitFullscreen === "function") {
      const p = document.exitFullscreen();
      if (p && typeof p.catch === "function") p.catch(() => {});
    } else if (typeof document.webkitExitFullscreen === "function") {
      document.webkitExitFullscreen();
    }
  } catch (_) {}

  setTimeout(syncFullscreenUI, 40);
  return wantFs;
}

function onFullscreenChange() {
  lastFullscreenTransitionAt = performance.now();
  syncFullscreenUI();
  handleViewportResize();
  requestAnimationFrame(handleViewportResize);
  setTimeout(handleViewportResize, 180);
}

document.addEventListener("fullscreenchange", onFullscreenChange);
document.addEventListener("webkitfullscreenchange", onFullscreenChange);

document.getElementById("btn-title-fullscreen")?.addEventListener("click", () => {
  audio.unlock();
  audio.playKeyClick();
  toggleGameFullscreen();
});

function onPointerLockChange() {
  const nowLocked = isPointerLocked();
  const droppedFrom3dPlay =
    wasPointerLocked &&
    !nowLocked &&
    state.shiftStarted &&
    !state.introOpen &&
    !terminals.isOpen() &&
    !state.victory &&
    performance.now() - lastModalClosedByEscapeAt >= 250 &&
    performance.now() - lastFullscreenTransitionAt >= 850;

  wasPointerLocked = nowLocked;

  if (nowLocked) {
    lockWarmupUntil = performance.now() + 40;
  } else {
    leftMouseDown = false;
    if (state.visorHeld) {
      setVisorState(false, state.visorToggled);
    }
    if (droppedFrom3dPlay) {
      openGamePauseMenu();
      return;
    }
  }
  hasMouseSample = false;
  updateBodyCursorClass();
}

document.addEventListener("pointerlockchange", onPointerLockChange);
document.addEventListener("webkitpointerlockchange", onPointerLockChange);
document.addEventListener("visibilitychange", () => {
  if (document.hidden && state.shiftStarted && !state.introOpen && !terminals.isOpen() && !state.victory) {
    openGamePauseMenu();
  }
});

canvas.addEventListener("contextmenu", (ev) => ev.preventDefault());

window.addEventListener(
  "wheel",
  (ev) => {
    if (isPointerLocked() && terminals.isOpen()) {
      ev.preventDefault();
      const hit = document.elementFromPoint(vCursor.x, vCursor.y);
      // Scroll the nearest genuinely scrollable ancestor under the virtual cursor
      let scroller = hit;
      while (scroller && scroller !== document.body) {
        const oy = getComputedStyle(scroller).overflowY;
        if ((oy === "auto" || oy === "scroll") && scroller.scrollHeight > scroller.clientHeight + 1) break;
        scroller = scroller.parentElement;
      }
      if (scroller && scroller !== document.body) {
        scroller.scrollTop += ev.deltaY;
      }
      return;
    }
    if (ev.target === canvas || isPointerLocked()) {
      ev.preventDefault();
    }
  },
  { passive: false }
);

function isVirtualCursorModalActive() {
  return isPointerLocked() && (state.introOpen || terminals.isOpen() || !state.shiftStarted);
}

window.addEventListener(
  "mousedown",
  (ev) => {
    if (!ev.isTrusted || !isVirtualCursorModalActive()) return;

    ev.preventDefault();
    ev.stopImmediatePropagation();

    if (ev.button !== 0) return;

    const hit = document.elementFromPoint(vCursor.x, vCursor.y);
    if (state.introOpen) {
      if (hit && hit.closest("#btn-deploy-now")) {
        startShift();
      } else {
        advanceOrFinishIntro();
      }
      return;
    }

    const interactive = hit ? hit.closest(VCURSOR_INTERACTIVE_SELECTOR) : null;

    if (interactive) {
      if (interactive.tagName === "TEXTAREA" || interactive.tagName === "INPUT") {
        interactive.focus();
        if (interactive.tagName === "TEXTAREA") placeCaretFromPoint(interactive, vCursor.x, vCursor.y, ev.shiftKey);
      } else {
        if (
          document.activeElement &&
          document.activeElement !== interactive &&
          typeof document.activeElement.blur === "function"
        ) {
          document.activeElement.blur();
        }
        interactive.click();
        requestAnimationFrame(() => updateVirtualHover());
      }
    }
  },
  true
);

for (const evtName of ["mouseup", "click"]) {
  window.addEventListener(
    evtName,
    (ev) => {
      if (!ev.isTrusted || !isVirtualCursorModalActive()) return;
      ev.preventDefault();
      ev.stopImmediatePropagation();
    },
    true
  );
}

canvas.addEventListener("mousedown", (ev) => {
  if (!state.shiftStarted || state.introOpen || terminals.isOpen()) return;
  if (cinemaState.active) {
    ev.preventDefault();
    stopCinematic(true);
    return;
  }

  if (!isPointerLocked()) {
    ev.preventDefault();
    requestGamePointerLock();
    return;
  }

  if (ev.button === 2 || (ev.button === 0 && ev.ctrlKey)) {
    ev.preventDefault();
    if (state.armed && !world?.isMovementLocked?.()) {
      state.aimHeld = true;
      weaponRig.setAiming(true);
    }
    return;
  }

  if (ev.button === 0) {
    leftMouseDown = true;
    hasMouseSample = true;
    lastMouseX = ev.clientX;
    lastMouseY = ev.clientY;
    if (state.armed && !world?.isMovementLocked?.()) {
      fireDart();
    }
  }
});

window.addEventListener("mouseup", (ev) => {
  if (ev.button === 2 || (ev.button === 0 && state.aimHeld && !leftMouseDown)) {
    state.aimHeld = false;
    weaponRig.setAiming(false);
  }
  if (ev.button === 0) {
    leftMouseDown = false;
  }
});

window.addEventListener("mousemove", (ev) => {
  if (cinemaState.active) { hasMouseSample = false; return; }
  if (isPointerLocked()) {
    if (performance.now() < lockWarmupUntil) return;
    const mx = Number(ev.movementX ?? ev.webkitMovementX ?? 0);
    const my = Number(ev.movementY ?? ev.webkitMovementY ?? 0);
    if (!Number.isFinite(mx) || !Number.isFinite(my)) return;
    if (Math.abs(mx) > 280 || Math.abs(my) > 280) return;

    if (state.introOpen || terminals.isOpen() || !state.shiftStarted) {
      vCursor.x = Math.max(4, Math.min(window.innerWidth - 4, vCursor.x + mx));
      vCursor.y = Math.max(4, Math.min(window.innerHeight - 4, vCursor.y + my));
      renderVirtualCursorPos();
      updateVirtualHover();
      return;
    }

    const sens = (state.aimHeld ? 0.00145 : 0.00225) * (state.aimSensitivity || 1.0);
    player.yaw -= mx * sens;
    player.pitch = Math.max(-0.68, Math.min(0.56, player.pitch - my * sens * 0.88));
    return;
  }

  if (!state.shiftStarted || state.introOpen || terminals.isOpen() || !leftMouseDown) {
    hasMouseSample = false;
    return;
  }

  if (!hasMouseSample) {
    hasMouseSample = true;
    lastMouseX = ev.clientX;
    lastMouseY = ev.clientY;
    return;
  }

  const dx = ev.clientX - lastMouseX;
  const dy = ev.clientY - lastMouseY;
  lastMouseX = ev.clientX;
  lastMouseY = ev.clientY;

  player.yaw -= dx * 0.0032;
  player.pitch = Math.max(-0.68, Math.min(0.56, player.pitch - dy * 0.0026));
});

document.addEventListener("mouseleave", () => {
  hasMouseSample = false;
});

window.addEventListener("keydown", (ev) => {
  // Universal Fullscreen Shortcut: Alt+Enter (Option+Enter on macOS) or F11 on any screen!
  if (
    !ev.repeat &&
    (ev.key === "F11" || (ev.key === "Enter" && ev.altKey && !ev.ctrlKey && !ev.metaKey))
  ) {
    ev.preventDefault();
    audio.playKeyClick?.();
    toggleGameFullscreen();
    return;
  }

  if (cinemaState.active) {
    if (
      ev.code === "Space" ||
      ev.key === "Enter" ||
      ev.code === "KeyE" ||
      ev.key === "Escape"
    ) {
      ev.preventDefault();
      audio.playKeyClick?.();
      stopCinematic(true);
    }
    return;
  }

  if (state.introOpen) {
    if (ev.key === "Escape") {
      ev.preventDefault();
      startShift();
    } else if (ev.code === "Space" || ev.key === "Enter") {
      ev.preventDefault();
      requestGamePointerLock();
      advanceOrFinishIntro();
    }
    return;
  }

  if (!state.shiftStarted && !terminals.isOpen()) {
    if (els.exitOverlay && !els.exitOverlay.classList.contains("hidden")) {
      if (ev.key === "Escape") {
        ev.preventDefault();
        returnToTitleScreen();
      }
      return;
    }
    const numEp = Number(ev.key);
    if ([1, 2, 3, 4, 5, 6, 7].includes(numEp)) {
      ev.preventDefault();
      loadEpisode(numEp, false);
      return;
    }
    if (ev.key === "Enter" || ev.code === "Space") {
      ev.preventDefault();
      requestGamePointerLock();
      centerVirtualCursor(0.68);
      openIntroCrawl();
    }
    return;
  }

  if (ev.key === "F3") {
    ev.preventDefault();
    state.showFpsDebug = !state.showFpsDebug;
    els.fpsPill?.classList.toggle("hidden", !state.showFpsDebug);
    return;
  }

  if (
    ev.code === "KeyM" &&
    !ev.repeat &&
    document.activeElement?.id !== "raw-python-editor"
  ) {
    const nextMuted = !audio.isMuted();
    audio.setMuted(nextMuted);
    showSubtitle(nextMuted ? "Audio Muted (<kbd>M</kbd>)" : "Audio Active (<kbd>M</kbd>)", "info", 1600);
    return;
  }

  if (ev.code === "KeyC" && document.activeElement?.id !== "raw-python-editor") {
    if (terminals.getActiveModal() === "codex") {
      ev.preventDefault();
      terminals.close(true);
    } else if (!terminals.isOpen()) {
      ev.preventDefault();
      terminals.openCodex();
    }
    return;
  }

  if (
    (ev.code === "KeyP" || ev.key === "Escape") &&
    !ev.repeat &&
    state.shiftStarted &&
    !terminals.isOpen() &&
    document.activeElement?.id !== "raw-python-editor"
  ) {
    ev.preventDefault();
    openGamePauseMenu();
    return;
  }

  if (!state.shiftStarted || terminals.isOpen()) return;
  if (performance.now() - modalClosedAt < 90) return;

  keysDown.add(ev.code);

  if (ev.code === "KeyE" && !ev.repeat) {
    ev.preventDefault();
    triggerInteract();
  } else if ((ev.code === "KeyQ" || ev.code === "KeyV") && !ev.repeat) {
    ev.preventDefault();
    navState.held = true;
    triggerDeadSpaceNavigator({ silent: false, duration: 4.8 });
  } else if ((ev.code === "KeyF" || ev.code === "Space") && !ev.repeat) {
    ev.preventDefault();
    meleeShove();
  } else if (ev.code === "KeyH" && !ev.repeat) {
    ev.preventDefault();
    useMedGel();
  }
});

window.addEventListener("keyup", (ev) => {
  keysDown.delete(ev.code);
  if (ev.code === "KeyQ" || ev.code === "KeyV") {
    navState.held = false;
  }
});

window.addEventListener("blur", () => {
  keysDown.clear();
  leftMouseDown = false;
  rmbDownAt = 0;
  hasMouseSample = false;
});

window.addEventListener("resize", handleViewportResize);

// ---------------------------------------------------------------------------
// Main Render & Simulation Loop
// ---------------------------------------------------------------------------
function renderSingleFrame(dt = 0.016) {
  pipeline.render(scene, camera, dt);
}

let lastFrameTime = performance.now();
let fpsUiAccum = 0;

function mainLoop(now) {
  requestAnimationFrame(mainLoop);

  const rawDt = Math.max(0.0005, (now - lastFrameTime) / 1000);
  lastFrameTime = now;

  if (terminals.isOpen() || state.introOpen) {
    keysDown.clear();
    state.playerMoving = false;
    // Animate live 3D mechanisms (gears, cistern sluices, optical laser wheels, Mr. X) on the unobstructed left 60%!
    const activeMod = terminals.getActiveModal();
    if (
      state.shiftStarted &&
      (activeMod === "mrx_encounter" || activeMod === "mechanism" || activeMod === "kojima_phack")
    ) {
      const mdt = Math.min(rawDt, 0.05);
      world.update(mdt, state.elapsedShiftSeconds, player, worldHelpers);
      renderSingleFrame(mdt);
    }
    return;
  }

  const dt = Math.min(rawDt, 0.06);

  fpsUiAccum += dt;
  if (fpsUiAccum >= 0.45) {
    fpsUiAccum = 0;
    state.fps = pipeline.currentFps || Math.round(1 / dt);
    if (els.fpsReadout) els.fpsReadout.textContent = `${state.fps} FPS`;
  }

  if (!state.shiftStarted) {
    state.elapsedShiftSeconds += dt * 0.45;
    world.update(dt * 0.6, state.elapsedShiftSeconds, player, worldHelpers);
    weaponRig.update(dt * 0.6, state.elapsedShiftSeconds, 0, false, false);
    syncCameraToPlayer(dt);
    renderSingleFrame(dt);
    return;
  }

  state.elapsedShiftSeconds += dt;
  if (state.fireCooldown > 0) state.fireCooldown = Math.max(0, state.fireCooldown - dt);
  if (state.shoveCooldown > 0) state.shoveCooldown = Math.max(0, state.shoveCooldown - dt);
  if (state.invulnTimer > 0) state.invulnTimer = Math.max(0, state.invulnTimer - dt);
  if (state.cameraShakeTimer > 0) {
    state.cameraShakeTimer = Math.max(0, state.cameraShakeTimer - dt);
  }

  if (state.hp < 35) {
    state.dangerHeartbeatAccum += dt;
    if (state.dangerHeartbeatAccum >= 0.95) {
      state.dangerHeartbeatAccum = 0;
      audio.playHeartbeat(1.4);
    }
  }

  if (state.episode === 1 && !state.radarSolved) {
    state.strikeSeconds = Math.max(0, state.strikeSeconds - dt);
    if (state.strikeSeconds <= 0) {
      state.strikeSeconds = 180;
      showSubtitle(
        "+03:00 emergency extension – patch the West Wing Radar Console!",
        "danger",
        4500
      );
    }
  }

  if (cinemaState.active) {
    const stillPlaying = updateCinematic(dt);
    if (stillPlaying) {
      world.update(dt, state.elapsedShiftSeconds, player, worldHelpers);
      weaponRig.update(dt, state.elapsedShiftSeconds, 0, false, false);
      renderSingleFrame(dt);
      return;
    }
  }

  const { moveSpeed, sprinting } = updatePlayerMovement(dt);

  world.update(dt, state.elapsedShiftSeconds, player, worldHelpers);
  weaponRig.update(dt, state.elapsedShiftSeconds, moveSpeed, sprinting, state.visorActive);

  _heroCenter.set(player.x, player.floorY + 1.35, player.z);
  entityManager.update(dt, state.elapsedShiftSeconds, _heroCenter, true, (dmg) => {
    handlePlayerDamage(dmg);
  });

  if (state.visorActive) {
    runBioVisorScan(dt);
  }
  updateReticleAffordance();

  if (state.armed || state.hp < 100) {
    ecgMonitor.updateAndDraw(dt, state.hp);
  }
  updateHud();
  updateDeadSpaceNavigator(dt, state.elapsedShiftSeconds);
  renderSingleFrame(dt);
}

updateHud();
ecgMonitor.updateAndDraw(0.016, state.hp);
renderSingleFrame(0.016);
requestAnimationFrame(mainLoop);

// ---------------------------------------------------------------------------
// Playtest & Forensic Engine Verification Hook (window.__GAME_DEBUG__)
// ---------------------------------------------------------------------------
function getDebugState() {
  return {
    title: "DEAD LIVES",
    episode: state.episode,
    cameraMode: cinemaState.active ? "tomb_raider_flythrough" : "third_person_over_shoulder",
    cinemaActive: cinemaState.active,
    cinemaId: cinemaState.seq?.id || null,
    cinemaShotIdx: cinemaState.shotIdx,
    cinemaTitle: cinemaEls.title?.textContent || "",
    pointerLocked: isPointerLocked(),
    virtualCursorVisible: Boolean(
      els.virtualCursor && !els.virtualCursor.classList.contains("hidden")
    ),
    virtualCursorPos: { x: Math.round(vCursor.x), y: Math.round(vCursor.y) },
    introOpen: state.introOpen,
    shiftStarted: state.shiftStarted,
    paused: terminals.isOpen(),
    activeModal: terminals.getActiveModal(),
    fps: state.fps,
    hp: state.hp,
    healthStatus: getHealthTier(state.hp).label,
    medGels: state.medGels,
    defibUsedCount: state.defibUsedCount,
    scoreBonus: state.scoreBonus,
    armed: state.armed,
    darts: state.darts,
    visorActive: state.visorActive,
    visorTarget: state.lastScanSummary,
    reticleTarget: { kind: state.reticleKind, label: state.reticleLabel },
    position: {
      x: round2(player.x),
      y: round2(player.y),
      z: round2(player.z),
      floorY: round2(player.floorY),
    },
    cameraPosition: {
      x: round2(camera.position.x),
      y: round2(camera.position.y),
      z: round2(camera.position.z),
    },
    yaw: round2(player.yaw),
    pitch: round2(player.pitch),
    zoneId: state.currentZoneId,
    zone: state.currentZone,
    objectiveStep: state.objectiveStep,
    objectiveTitle: state.objectiveTitle,
    wayfinderLabel: state.wayfinderLabel,
    navigatorActive: Boolean(navGroup.visible && navState.timer > 0),
    navigatorPointCount: navState.points.length,
    navigatorGoal: {
      x: round2(state.wayfinderPos.x),
      y: round2(state.wayfinderPos.y),
      z: round2(state.wayfinderPos.z),
    },
    hudBadgeText: state.hudBadgeText,
    hudBadgeOk: state.hudBadgeOk,
    strikeSecondsRemaining: Math.ceil(state.strikeSeconds),
    strikeAborted: state.radarSolved,
    radarSolved: state.radarSolved,
    rawBonusEarned: terminals.rawBonusEarned,
    routerSolved: state.routerSolved,
    elevatorOpen: state.routerSolved,
    victory: state.victory,
    survivorsRescued: entityManager.survivorsRescued,
    totalSurvivors: state.totalSurvivors,
    hostilesNeutralized: entityManager.enemiesSedated,
    friendlyFireHits: entityManager.friendlyFireCount,
    stampsUnlocked: Array.from(state.unlockedStamps),
    nearestInteractable: state.currentInteractPrompt || null,
  };
}

window.__GAME_DEBUG__ = {
  loadEpisode: (ep, launchIntro = false) => loadEpisode(ep, launchIntro),
  openIntro: () => {
    openIntroCrawl();
    return getDebugState();
  },
  startShift: () => {
    const st = startShift();
    renderSingleFrame(0.016);
    return st;
  },
  setPreset: () => ({ tier: "standard", label: "PS1 CRISP 540P" }),
  teleport: (x, z, yaw, pitch = -0.06) => {
    if (cinemaState.active) stopCinematic();
    player.x = Number(x) || 0;
    player.z = Number(z) || 0;
    if (typeof yaw === "number" && !Number.isNaN(yaw)) {
      player.yaw = yaw;
    }
    player.pitch = typeof pitch === "number" ? pitch : -0.06;
    player.floorY = world.getFloorHeightAt(player.x, player.z);
    player.y = player.floorY + 1.48;
    world.update(0.016, state.elapsedShiftSeconds, player, worldHelpers);
    syncCameraToPlayer(1.0);
    weaponRig.update(0.016, state.elapsedShiftSeconds, 0, false, state.visorActive);
    if (state.visorActive) runBioVisorScan(0.6);
    updateReticleAffordance();
    updateHud();
    renderSingleFrame(0.016);
    return getDebugState();
  },
  stepWorld: (dt = 0.25, steps = 1) => {
    const n = Math.max(1, Math.floor(Number(steps) || 1));
    for (let i = 0; i < n; i++) {
      state.elapsedShiftSeconds += dt;
      world.update(dt, state.elapsedShiftSeconds, player, worldHelpers);
      updateDeadSpaceNavigator(dt, state.elapsedShiftSeconds);
    }
    syncCameraToPlayer(dt);
    updateReticleAffordance();
    updateHud();
    renderSingleFrame(dt);
    return getDebugState();
  },
  armPlayer: () => {
    const st = armPlayer();
    updateReticleAffordance();
    renderSingleFrame(0.016);
    return st;
  },
  openTerminal: (id) => {
    if (!state.shiftStarted) startShift();
    terminals.openTerminal(id);
    return getDebugState();
  },
  triggerNavigator: () => {
    if (!state.shiftStarted) startShift();
    triggerDeadSpaceNavigator({ silent: false, duration: 4.8 });
    renderSingleFrame(0.016);
    return getDebugState();
  },
  getState: () => getDebugState(),
  fire: () => {
    const res = fireDart();
    updateReticleAffordance();
    renderSingleFrame(0.016);
    return res;
  },
  toggleVisor: (b) => {
    const active = toggleVisor(b);
    updateReticleAffordance();
    renderSingleFrame(0.016);
    return active;
  },
  interact: () => {
    const res = triggerInteract();
    renderSingleFrame(0.016);
    return res;
  },
  shove: () => {
    const res = meleeShove();
    renderSingleFrame(0.016);
    return res;
  },
  useMedGel: () => useMedGel(),
  damage: (n = 16) => {
    state.invulnTimer = 0;
    handlePlayerDamage(n);
    return getDebugState();
  },
  scanFor: (sec = 1.5) => {
    let last = null;
    for (let t = 0; t < sec; t += 0.1) last = runBioVisorScan(0.1);
    return Boolean(last && last.locked);
  },
  closeModal: () => {
    terminals.close();
    renderSingleFrame(0.016);
    return getDebugState();
  },
  getCampaignProgress: () => campaignProgress,
  startFlythrough: () => {
    if (!state.shiftStarted) startShift();
    const ok = typeof world.getOverviewFlythrough === 'function' ? startCinematic(world.getOverviewFlythrough()) : false;
    renderSingleFrame(0.016);
    return getDebugState();
  },
  skipFlythrough: () => {
    stopCinematic();
    renderSingleFrame(0.016);
    return getDebugState();
  },
  isFullscreen: () => isGameFullscreen(),
  toggleFullscreen: (b) => toggleGameFullscreen(b),
  terminals,
  _internals: {
    scene,
    camera,
    pipeline,
    get world() {
      return world;
    },
    set world(w) {
      world = w;
    },
    weaponRig,
    entityManager,
  },
};
