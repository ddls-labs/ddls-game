import * as THREE from "../vendor/three.module.min.js";
import {
  createWorldKit,
  makeZoneDescriptor,
  buildSpokedWheelProp,
  build3DGearProp,
} from "./world_shared.js";

/**
 * DEAD LIVES (DDLS) // Episode 04 – "OBSERVATORY ATRIUM B4: THE PRISM OF SIGNAL & NOISE"
 * Lesson 4: Statistics & Experimental Design for Life Sciences
 *
 * 5 Connected Zero-Z-Fight Zones (Obsidian Stone, Burnished Brass & Starlight Indigo/Gold):
 *   Zone 0: Obsidian Vestibule (x: -6..6, z: 14..22, floor y = 0, ceil y = 4.2)
 *   Zone 1: Heliostat Shadow Rotunda – 3-Wheel Real-Time Shadow Alignment Puzzle
 *           (x: -11..11, z: -5..14, floor y = 0, ceil y = 4.8)
 *   Zone 2: West Randomization & Missingness Gallery – SUBJ-003, Site-D & MNAR Audit
 *           (x: -21..-11, z: -2..9, floor y = 0, ceil y = 3.8, doorway x = -11, z: 1..5)
 *   Zone 3: East Biomarker Gallery – Kojima 20-Marker P-Hack Trap & Bonferroni 0.0025 Lever
 *           (x: 11..21, z: -2..9, floor y = 0, ceil y = 3.8, doorway x = 11, z: 1..5)
 *   Zone 4: North Inner Sanctum (Across Chasm Drawbridge z: -5..-11) & Secret WHI-2002 Vault
 *           (x: -8..8, z: -11..-25 + Vault x: 8..13, z: -14..-19, floor y = 0, ceil y = 4.2)
 */

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const ZONE_0 = makeZoneDescriptor(
  0,
  "zone_0_vestibule",
  "SUB-LEVEL B4 // DEEP LAB AIRLOCK",
  "Arrived from B3 – Sample Framing & Pre-Specified Endpoint",
  true
);
const ZONE_1 = makeZoneDescriptor(
  1,
  "zone_1_rotunda",
  "SUB-LEVEL B4 // OPTICAL LASER CALIBRATION LAB",
  "3-Wheel Optical Gimbal & 95% CI Efficacy Screen",
  true
);
const ZONE_2 = makeZoneDescriptor(
  2,
  "zone_2_west_gallery",
  "B4 WEST // RANDOMIZATION & DROPOUT WARD",
  "Site-D Balance, Missingness & SUBJ-003",
  true
);
const ZONE_3 = makeZoneDescriptor(
  3,
  "zone_3_east_gallery",
  "B4 EAST // HIGH-THROUGHPUT BIOMARKER BAY",
  "20-Marker P-Hack Trap & Bonferroni 0.0025",
  true
);
const ZONE_4 = makeZoneDescriptor(
  4,
  "zone_4_sanctum",
  "B4 CORE // EXECUTIVE LAB & LEAK CRIME SCENE",
  "Containment Bridge, Rogue Laptop DEV-LAPTOP-07 & Welch Console",
  true
);

const WHEEL_SPECS = [
  {
    id: "ep4_wheel_scale",
    stageNum: 1,
    tabLabel: "Units (%)",
    shortName: "Stage 1: Units (%)",
    calloutSub: "[E] HARMONIZE % SCALE",
    modalKicker: "SEAL 1/3 · STAGE 1",
    modalTitle: "Put all 4 clinics on one % HbA1c scale before testing efficacy",
    problemHtml:
      "Clinic C's raw 36–63 mmol/mol numbers inflate standard error 10× and hide the Treatment's real -1.19% reduction under p = 0.93.",
    x: -4.2,
    z: 6.2,
    y: 1.05,
    color: 0x38bdf8,
    targetIndex: 2,
    options: [
      {
        label: "Raw Mixed % + mmol/mol (+0.10%, p=0.93)",
        title: 'df["hba1c_raw"]',
        sub: "Use raw exported column directly",
        feedback: "Mixing % (~7.7) with mmol/mol (~36.1) inflates standard error 10× and buries the drug signal.",
        dialTitle: "RAW MIXED UNITS",
        dialSub: "diff = +0.10% (p = 0.93 NOISE)",
        dx: 2.45,
        dw: 1.15,
      },
      {
        label: "Filter Out Values > 14 as Outliers",
        title: 'df[df["hba1c_raw"] <= 14.0]',
        sub: "Trim readings above 14 as lab outliers",
        feedback: "Readings of 36–63 mmol/mol are normal European units – trimming >14 silently deletes all of Clinic C!",
        dialTitle: "DROP >14 OUTLIERS",
        dialSub: "ERASES ALL CLINIC C PATIENTS",
        dx: 1.35,
        dw: 0.65,
      },
      {
        label: "Harmonized % Scale (SiteC → 7.67%)",
        title: "(mmol_mol / 10.929) + 2.15",
        sub: "Convert mmol/mol rows onto the % scale first",
        correct: true,
        feedback: "Wheel 1 locked – walk over to Wheel 2 in the center of the hall!",
        dialTitle: "HARMONIZED % RULER",
        dialSub: "SiteC -> 7.67% (Same % Scale)",
        dx: 0.0,
        dw: 0.0,
      },
      {
        label: "Global Z-Score on Raw Column",
        title: '(df["hba1c_raw"] - mean) / std',
        sub: "Standardize pooled raw column to z-scores",
        feedback: "Z-scoring a column that still mixes % and mmol/mol preserves the unit distortion and loses the -0.50% clinical target.",
        dialTitle: "POOLED RAW Z-SCORE",
        dialSub: "STILL MIXES % & mmol/mol",
        dx: 0.95,
        dw: 0.5,
      },
    ],
  },
  {
    id: "ep4_wheel_cohort",
    stageNum: 2,
    tabLabel: "1 Row/Patient",
    shortName: "Stage 2: 1 Row/Patient",
    calloutSub: "[E] 1 ROW / PATIENT",
    modalKicker: "SEAL 1/3 · STAGE 2",
    modalTitle: "Define 1 independent outcome per patient for Welch's two-sample t-test",
    problemHtml:
      "A two-sample t-test assumes every row is an independent person – feeding repeated visits from the same patient violates independence.",
    x: 0.0,
    z: 7.4,
    y: 1.05,
    color: 0x22d3ee,
    targetIndex: 1,
    options: [
      {
        label: "All 935 Recorded Visit Rows",
        title: "ttest_ind(drug_visits, placebo_visits)",
        sub: "Run t-test across all harmonized visit rows",
        feedback: "Pseudo-replication: 4 visits from 1 person are correlated measurements, not 4 independent patients!",
        dialTitle: "POOLED 935 VISITS",
        dialSub: "4 VISITS != 4 STRANGERS",
        dx: 1.4,
        dw: 0.55,
      },
      {
        label: "1 Pre-to-Post Change Per Patient (n=216)",
        title: 'wide["Week24"] - wide["Day0"]',
        sub: "One baseline-to-Week-24 change score per patient",
        correct: true,
        feedback: "Wheel 2 locked – walk over to Wheel 3 on the right!",
        dialTitle: "1 ROW / PATIENT (n=216)",
        dialSub: "Week24 - Day0 · n=(101, 115)",
        dx: 0.0,
        dw: 0.0,
      },
      {
        label: "Single US Clinic Subset (SiteA Only)",
        title: 'wide.loc[wide["site_id"] == "SiteA", "change"]',
        sub: "Restrict comparison to Clinic A patients",
        feedback: "Discarding 3 of 4 randomized clinics throws away 75% of the enrolled trial and breaks the pre-specified analysis.",
        dialTitle: "SITE-A ONLY",
        dialSub: "DROPS 75% OF TRIAL COHORT",
        dx: 0.65,
        dw: 0.45,
      },
      {
        label: "Late-Phase Change (Week24 − Week12)",
        title: 'wide["Week24"] - wide["Week12"]',
        sub: "Measure change starting from mid-trial Week 12",
        feedback: "Week 12 is already post-treatment – subtracting it erases the drug's early Day-0 to Week-12 improvement!",
        dialTitle: "WEEK-12 BASELINE BUG",
        dialSub: "ERASES EARLY DRUG HEALING",
        dx: 1.05,
        dw: 0.4,
      },
    ],
  },
  {
    id: "ep4_wheel_ci",
    stageNum: 3,
    tabLabel: "Welch 95% CI",
    shortName: "Stage 3: Welch 95% CI",
    calloutSub: "[E] LOCK WELCH 95% CI",
    modalKicker: "SEAL 1/3 · STAGE 3",
    modalTitle: "Quantify effect size & uncertainty against the -0.50% clinical goal",
    problemHtml:
      "Clinical sign-off requires proving both statistical precision and practical medical magnitude past the -0.50% HbA1c target.",
    x: 4.2,
    z: 6.2,
    y: 1.05,
    color: 0xf59e0b,
    targetIndex: 3,
    options: [
      {
        label: "Binary p < 0.05 Check Only",
        title: "ttest_ind(drug, placebo).pvalue < 0.05",
        sub: "Report p-value significance boolean only",
        feedback: "A p-value alone cannot show whether the drop was a trivial -0.08% or a clinically meaningful -1.19%.",
        dialTitle: "BARE P-VALUE ONLY",
        dialSub: "HIDES CLINICAL EFFECT SIZE",
        dx: 0.9,
        dw: 0.85,
      },
      {
        label: "Mean Difference ± 1 Patient SD",
        title: "mean_diff ± drug.std()",
        sub: "Bound difference using individual patient SD (±0.41%)",
        feedback: "Standard deviation (SD) measures person-to-person spread; precision of the group mean requires standard error (95% CI).",
        dialTitle: "INDIVIDUAL +-1 SD",
        dialSub: "CONFUSES SD (0.41%) WITH SE",
        dx: 0.15,
        dw: 1.3,
      },
      {
        label: "20-Patient Pilot Slice 95% CI",
        title: "ttest_ind(drug[:10], placebo[:10])  # 95% CI",
        sub: "Compute 95% CI on first 20 patients",
        feedback: "With only n=20, standard error is too wide and the 95% confidence interval overlaps the -0.50% clinical threshold.",
        dialTitle: "TINY n=20 SLICE",
        dialSub: "UNDERPOWERED WIDE 95% CI",
        dx: -0.35,
        dw: 1.05,
      },
      {
        label: "Full-Cohort Welch Diff + 95% CI",
        title: "ttest_ind(drug, placebo, equal_var=False)  # 95% CI",
        sub: "Welch difference & 95% CI across all 216 evaluable patients",
        correct: true,
        feedback: "Seal 1 Green! -1.19% (95% CI [-1.30%, -1.08%], t = -21.06) clears the -0.50% clinical goal!",
        dialTitle: "WELCH 95% CI LOCKED",
        dialSub: "[-1.30%, -1.08%] · t = -21.06",
        dx: 0.0,
        dw: 0.0,
      },
    ],
  },
];

export function buildLevel4World(scene, textures = {}, makeSignTexture = null) {
  const kit = createWorldKit(scene, textures, makeSignTexture, "Level4ObservatoryWorld");

  const buildSignTex = (title, subtitle = "", opts = {}) => {
    if (typeof makeSignTexture === "function") {
      const tex = makeSignTexture(title, subtitle, opts);
      kit.preloadTextures.push(tex);
      return tex;
    }
    const probe = kit.addSign(1.0, 0.5, 0, -90, 0, 0, title, subtitle, opts);
    kit.worldGroup.remove(probe.group);
    return probe.tex;
  };

  // =========================================================================
  // PALETTE & PS1-PATINA MATERIALS (Clean Underground NEST Bio-Lab Steel & Cyan)
  // =========================================================================
  const obsidianFloorMat = kit.makeStdMat({
    map: kit.resolveTex(["precinctTile", "morgueSteel"], 6, 6, "#1a2830", "#0f1920"),
    color: 0x8ea6b4,
    roughness: 0.52,
    metalness: 0.22,
  });
  const rotundaFloorMat = kit.makeStdMat({
    map: kit.resolveTex(["morgueSteel", "precinctTile"], 9, 9, "#1e2e38", "#121d24"),
    color: 0x95aebc,
    roughness: 0.48,
    metalness: 0.24,
  });
  const wingFloorMat = kit.makeStdMat({
    map: kit.resolveTex(["morgueSteel", "precinctTile"], 5, 5, "#1b2832", "#101920"),
    color: 0x8ba2b0,
    roughness: 0.52,
    metalness: 0.22,
  });
  const obsidianWallMat = kit.makeMat({
    map: kit.resolveTex(["lockerFront", "plasterWall"], 6, 2, "#283844", "#18242c"),
    color: 0x98aebc,
  });
  const sanctumWallMat = kit.makeMat({
    map: kit.resolveTex(["morgueSteel", "lockerFront"], 5, 2, "#263642", "#162129"),
    color: 0x9ab0be,
  });
  const vaultedCeilMat = kit.makeMat({
    map: kit.resolveTex(["ceilingGrid", "plasterWall"], 6, 6, "#16222a", "#0d151b"),
    color: 0x768c99,
  });
  const parchmentMuralMat = kit.makeStdMat({
    map: kit.resolveTex(["plasterWall", "precinctTile"], 4, 2, "#e8dec8", "#cfc1a3"),
    color: 0xf5ebd6,
    roughness: 0.65,
    metalness: 0.06,
  });
  const burnishedBrassMat = kit.makeStdMat({
    map: kit.resolveTex(["metalDoor", "morgueSteel"], 2, 2, "#9a6b16", "#5e3f0a"),
    color: 0xd99b26,
    roughness: 0.32,
    metalness: 0.78,
  });
  const gleamingGoldMat = kit.makeStdMat({
    color: 0xfacc15,
    roughness: 0.22,
    metalness: 0.86,
  });
  const darkObsidianTrimMat = kit.makeStdMat({
    map: kit.resolveTex(["metalDoor", "cinderblock"], 2, 2, "#191827", "#0e0d17"),
    color: 0x3b3d54,
    roughness: 0.45,
    metalness: 0.58,
  });
  const bridgeTimberBrassMat = kit.makeStdMat({
    map: kit.resolveTex(["woodDesk", "metalDoor"], 3, 4, "#4b3621", "#2c1e11"),
    color: 0xb8894a,
    roughness: 0.52,
    metalness: 0.34,
  });
  const chasmVoidMat = kit.makeBasicMat({ color: 0x050d14 });
  const starlightIndigoMat = kit.makeBasicMat({ color: 0x0e3a4c });
  const goldGlowMat = kit.makeBasicMat({ color: 0xfef08a });
  const amberGlowMat = kit.makeBasicMat({ color: 0xf59e0b });
  const emeraldGlowMat = kit.makeBasicMat({ color: 0x10b981 });
  const coralGlowMat = kit.makeBasicMat({ color: 0xf43f5e });
  const shadowBarCoreMat = kit.makeStdMat({
    color: 0x0f172a,
    roughness: 0.35,
    metalness: 0.5,
  });
  const shadowBarRimMat = kit.makeBasicMat({ color: 0xf43f5e });

  const meridianDecalMat = kit.makeBasicMat({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
  });
  const indigoDecalMat = kit.makeBasicMat({
    color: 0x0e7490,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  // =========================================================================
  // SKY/VOID ENCLOSURE (Width = 92 for QA recognition, PS1-patched BasicMat)
  // =========================================================================
  const skyBox = new THREE.Mesh(
    new THREE.BoxGeometry(92, 46, 92),
    kit.makeBasicMat({ color: 0x060512, side: THREE.BackSide })
  );
  skyBox.name = "skyBox";
  skyBox.position.set(0, 12, -2);
  kit.worldGroup.add(skyBox);

  // =========================================================================
  // PERMANENTLY MOUNTED ROOM-BOUNDED LIGHTS (decay = 1.45, visible = true)
  // =========================================================================
  const ambientLight = new THREE.AmbientLight(0x201d3a, 0.96);
  kit.worldGroup.add(ambientLight);

  const hemiLight = new THREE.HemisphereLight(0x8d96cc, 0x2a2133, 1.28);
  kit.worldGroup.add(hemiLight);

  // Zone 0 (span 12m x 8m)
  const vestibuleLight = new THREE.PointLight(0xfde68a, 2.85, 7.6, 1.45);
  vestibuleLight.position.set(0, 3.6, 18.0);
  kit.worldGroup.add(vestibuleLight);

  // Zone 1 Rotunda (span 22m x 19m)
  const rotundaAstrolabeLight = new THREE.PointLight(0xfbbf24, 3.45, 14.0, 1.45);
  rotundaAstrolabeLight.position.set(0, 4.0, 4.2);
  kit.worldGroup.add(rotundaAstrolabeLight);

  const muralSpotlight = new THREE.PointLight(0xfef3c7, 3.35, 9.2, 1.45);
  muralSpotlight.position.set(0, 3.85, -1.6);
  kit.worldGroup.add(muralSpotlight);

  const laserBeamLight = new THREE.PointLight(0xfacc15, 0.65, 8.0, 1.45);
  laserBeamLight.position.set(-1.6, 3.25, -3.4);
  kit.worldGroup.add(laserBeamLight);

  // Zone 2 West Gallery (span 10m x 11m)
  const westGalleryLight = new THREE.PointLight(0x93c5fd, 2.95, 8.8, 1.45);
  westGalleryLight.position.set(-16.2, 3.2, 3.5);
  kit.worldGroup.add(westGalleryLight);

  // Zone 3 East Gallery (span 10m x 11m)
  const eastGalleryLight = new THREE.PointLight(0xfde047, 2.85, 8.8, 1.45);
  eastGalleryLight.position.set(15.8, 3.2, 3.5);
  kit.worldGroup.add(eastGalleryLight);

  const eastTrapLight = new THREE.PointLight(0xf59e0b, 2.25, 5.4, 1.45);
  eastTrapLight.position.set(17.4, 2.35, 4.2);
  kit.worldGroup.add(eastTrapLight);

  // Zone 4 Chasm, Sanctum & Vault (spans 6m, 10m, 4.8m, 3.9m)
  const chasmGlowLight = new THREE.PointLight(0x6366f1, 2.5, 5.6, 1.45);
  chasmGlowLight.position.set(0, -1.1, -8.0);
  kit.worldGroup.add(chasmGlowLight);

  const sanctumMainLight = new THREE.PointLight(0xfde68a, 3.15, 9.4, 1.45);
  sanctumMainLight.position.set(0, 3.6, -15.8);
  kit.worldGroup.add(sanctumMainLight);

  const secretVaultLight = new THREE.PointLight(0xfacc15, 0.95, 4.5, 1.45);
  secretVaultLight.position.set(10.6, 3.2, -16.5);
  kit.worldGroup.add(secretVaultLight);

  const tramBeaconLight = new THREE.PointLight(0x10b981, 0.35, 3.5, 1.45);
  tramBeaconLight.position.set(0, 3.15, -23.2);
  kit.worldGroup.add(tramBeaconLight);

  // Helper: 3-tier non-overlapping obsidian & brass structural column
  function addObservatoryPillar(px, pz, ceilH, idSuffix) {
    // Base plinth: y 0.02..0.20
    kit.addBox(0.76, 0.18, 0.76, px, 0.11, pz, burnishedBrassMat);
    // Obsidian shaft: y 0.22..(ceilH - 0.22)
    const shaftH = ceilH - 0.44;
    kit.addBox(0.62, shaftH, 0.62, px, ceilH * 0.5, pz, darkObsidianTrimMat, {
      collide: true,
      colliderId: `pillar_${idSuffix}`,
    });
    // Capital block: y (ceilH - 0.20)..(ceilH - 0.02)
    kit.addBox(0.76, 0.18, 0.76, px, ceilH - 0.11, pz, burnishedBrassMat);
  }

  // Helper: 2-tier non-overlapping pedestal (top surface at y = 0.85)
  function addSupplyPedestal(px, pz, w, d, idSuffix) {
    kit.addBox(w, 0.74, d, px, 0.39, pz, darkObsidianTrimMat, {
      collide: true,
      colliderId: `pedestal_${idSuffix}`,
    });
    kit.addBox(w + 0.08, 0.07, d + 0.08, px, 0.815, pz, burnishedBrassMat);
  }

  // =========================================================================
  // PUZZLE & PROGRESSION STATE
  // =========================================================================
  const wheelIndices = [0, 0, 0]; // Starts misaligned: +0.10% (p = 0.93 – BURIED IN NOISE!)
  let shadowsAligned = false;
  let westAuditLocked = false;
  let phackExposed = false;
  let bonferroniArmed = false;
  let bonferroniLocked = false;
  let secretVaultOpened = false;
  let primaryConsoleSolved = false;

  let drawbridgeAngle = 1.32; // Tilted ~75.6 deg upright at start; lowers to 0.0 once checkSanctumReady() passes!
  let exitDoorSlide = 0.0;
  let bonferroniLeverAngle = 0.52;

  function checkSanctumReady() {
    return Boolean(shadowsAligned && westAuditLocked && bonferroniLocked);
  }

  // =========================================================================
  // ZONE 0 – OBSIDIAN VESTIBULE (x: -6..6, z: 14..22, floor y = 0, ceil y = 4.2)
  // =========================================================================
  // Floor: x -5.96..5.96, z 14.28..21.96; Door threshold: x -2.04..2.04, z 13.77..14.23
  kit.addBox(11.92, 0.3, 7.68, 0, -0.15, 18.12, obsidianFloorMat, { name: "z0_floor" });
  kit.addBox(4.08, 0.3, 0.46, 0, -0.15, 14.0, obsidianFloorMat, { name: "z0_z1_threshold" });
  kit.addBox(11.92, 0.3, 7.68, 0, 4.35, 18.12, vaultedCeilMat, { name: "z0_ceiling" });

  // Perimeter walls (strictly non-overlapping intervals with >= 0.02m corner clearance)
  kit.addBox(13.0, 4.5, 0.5, 0, 2.25, 22.25, obsidianWallMat, {
    collide: true,
    colliderId: "z0_wall_south",
  });
  kit.addBox(0.5, 4.5, 7.68, -6.25, 2.25, 18.12, obsidianWallMat, {
    collide: true,
    colliderId: "z0_wall_west",
  });
  kit.addBox(0.5, 4.5, 7.68, 6.25, 2.25, 18.12, obsidianWallMat, {
    collide: true,
    colliderId: "z0_wall_east",
  });

  // Partition wall between Zone 0 & Zone 1 (z: 13.75..14.25, archway x: -2.10..2.10, y: 0..3.12)
  kit.addBox(9.4, 4.8, 0.5, -6.8, 2.4, 14.0, obsidianWallMat, {
    collide: true,
    colliderId: "z0_z1_part_west",
  });
  kit.addBox(9.4, 4.8, 0.5, 6.8, 2.4, 14.0, obsidianWallMat, {
    collide: true,
    colliderId: "z0_z1_part_east",
  });
  kit.addBox(4.12, 1.68, 0.5, 0, 3.96, 14.0, obsidianWallMat, {
    collide: true,
    colliderId: "z0_z1_part_lintel",
  });

  // Vestibule ceiling brass chandelier bar & meridian carpet runner
  kit.addBox(2.2, 0.08, 0.52, 0, 4.12, 18.0, goldGlowMat);
  kit.addFloorDecal(0.32, 6.8, 0, 0.014, 17.6, 0, meridianDecalMat);

  addObservatoryPillar(-4.9, 20.8, 4.2, "z0_sw");
  addObservatoryPillar(4.9, 20.8, 4.2, "z0_se");
  addObservatoryPillar(-4.9, 15.2, 4.2, "z0_nw");
  addObservatoryPillar(4.9, 15.2, 4.2, "z0_ne");

  // Vestibule signs (>= 0.06m proud of wall surfaces z = 14.25 and z = 22.00)
  kit.addSign(
    4.8,
    0.68,
    0,
    3.58,
    14.32,
    0,
    "SUB-LEVEL B4 // CLINICAL TRIAL VERIFICATION ATRIUM",
    "UNLOCK 3 BRIDGE SEALS (CENTER · WEST · EAST) TO REACH LEAK LAPTOP",
    { style: "nest_acrylic" }
  );
  kit.addSign(
    4.4,
    0.64,
    0,
    2.55,
    21.92,
    Math.PI,
    "CONFIRMATORY PROTOCOL LOCKED UP FRONT",
    "POPULATION -> SAMPLE n=240 (216 EVALUABLE: 101 DRUG, 115 PLACEBO)",
    { style: "brass_engraved" }
  );

  // Starter Supplies in Zone 0
  addSupplyPedestal(-3.2, 17.5, 0.96, 0.78, "z0_ammo");
  kit.addPickupAmmo("ep4_ammo_start", -3.2, 0.85, 17.5, 5);

  addSupplyPedestal(3.2, 17.5, 0.96, 0.78, "z0_med");
  kit.addPickupMed("ep4_med_start", 3.2, 0.85, 17.5, 1);

  // Engraved Brass Protocol Lectern Clue (stampSlot: 1)
  const lecternGroup = new THREE.Group();
  lecternGroup.position.set(-1.75, 0, 16.05);
  kit.addBox(0.74, 0.92, 0.6, 0, 0.48, 0, darkObsidianTrimMat, {
    parent: lecternGroup,
    collide: false,
  });
  const lecternTablet = kit.addBox(0.84, 0.08, 0.56, 0, 1.04, 0, burnishedBrassMat, {
    parent: lecternGroup,
    rotX: 0.3,
  });
  const lecternCallout = kit.attachDiegeticCallout(lecternGroup, {
    icon: "clue",
    title: "PROTOCOL LECTERN",
    subtitle: "[E] INSPECT ENDPOINT",
    bg: "rgba(15, 14, 34, 0.94)",
    accent: "#fbbf24",
    fg: "#fef3c7",
    y: 1.66,
    isClue: true,
  });
  kit.worldGroup.add(lecternGroup);
  kit.addCollider(-2.16, -1.34, 0, 1.22, 15.72, 16.38, "z0_lectern_col", true);

  kit.registerInteractable({
    id: "ep4_clue_vestibule_lectern",
    type: "clue",
    title: "Treatment vs. Placebo Confirmatory Trial Protocol",
    subtitle: "POPULATION VS. SAMPLE // PRE-SPECIFIED ENDPOINT",
    prompt: "Read Engraved Protocol Lectern",
    position: new THREE.Vector3(-1.75, 1.08, 16.05),
    facingNormal: { x: 0, z: 1 },
    mesh: lecternTablet,
    callout: lecternCallout,
    stampSlot: 1,
    stampId: 1,
    radius: 2.4,
    summary:
      "Sample n=240 enrolled -> n=216 evaluable (101 Drug, 115 Placebo). Primary confirmatory endpoint: Week24 - Day0 HbA1c (%) change clearing -0.50% clinical goal.",
    lines: [
      "<strong>Sample vs. Population:</strong> 240 enrolled patients (<code>n = 216</code> evaluable: <code>101 Drug, 115 Placebo</code> after 19 dropouts &amp; 5 blank labs) represent target Type 2 Diabetes adults.",
      "<strong>Confirmatory vs. Exploratory:</strong> Lock 1 primary endpoint (<code>Week24 - Day0</code> HbA1c %, clinical goal <code>-0.50%</code>) <em>before</em> viewing data – never pass off post-hoc p-hacking as proof!",
    ],
  });

  // =========================================================================
  // ZONE 1 – THE HELIOSTAT SHADOW ROTUNDA (x: -11..11, z: -5..14, ceil y = 4.8)
  // =========================================================================
  kit.addBox(21.92, 0.3, 18.44, 0, -0.15, 4.51, rotundaFloorMat, { name: "z1_floor" });
  kit.addBox(21.92, 0.3, 18.44, 0, 4.95, 4.51, vaultedCeilMat, { name: "z1_ceiling" });

  // =========================================================================
  // 3 COLOR-CODED FLOOR POWER CONDUITS (Strictly Non-Overlapping XZ Segments!)
  // Every puzzle room is physically wired along the floor straight to the
  // 3 North Drawbridge Seal Pylons – turning crimson/amber -> emerald green!
  // =========================================================================
  const makeConduitMat = (hex) =>
    kit.makeBasicMat({
      color: hex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    });

  const centerConduitMat = makeConduitMat(0xf43f5e); // Seal 1: Center 3-Stage Projector -> Bridge
  const westConduitMat = makeConduitMat(0xf59e0b);   // Seal 2: West Cohort Ward -> West Bridge Pylon
  const eastConduitMat = makeConduitMat(0xf59e0b);   // Seal 3: East Biomarker Bay -> East Bridge Pylon

  // Conduit 1 (Center Projector z = 7.05 -> Bridge threshold z = -4.75 along x = 0)
  kit.addFloorDecal(0.22, 11.8, 0.0, 0.016, 1.15, 0, centerConduitMat);
  kit.addFloorDecal(3.72, 0.16, -2.06, 0.016, 6.2, 0, centerConduitMat);
  kit.addFloorDecal(3.72, 0.16, 2.06, 0.016, 6.2, 0, centerConduitMat);

  // Conduit 2 (West Ward Workstation x = -18.25 -> x = -3.28 at z = 3.20, then North to West Seal Pylon)
  kit.addFloorDecal(14.97, 0.2, -10.765, 0.016, 3.2, 0, westConduitMat);
  kit.addFloorDecal(0.2, 7.12, -3.15, 0.016, -0.26, 0, westConduitMat);

  // Conduit 3 (East Biomarker Wall x = 20.60 -> x = 3.28 at z = 3.20, plus branches to Scanner & Lever, then North to East Seal Pylon)
  kit.addFloorDecal(17.32, 0.2, 11.94, 0.016, 3.2, 0, eastConduitMat);
  kit.addFloorDecal(0.2, 7.12, 3.15, 0.016, -0.26, 0, eastConduitMat);
  kit.addFloorDecal(0.18, 1.28, 16.5, 0.016, 3.98, 0, eastConduitMat);
  kit.addFloorDecal(0.18, 1.48, 18.2, 0.016, 2.32, 0, eastConduitMat);

  // -------------------------------------------------------------------------
  // 3 PHYSICAL BRIDGE SEAL PYLONS AT THE CHASM GATE (Visualizing checkSanctumReady!)
  // -------------------------------------------------------------------------
  const centerSealCrystalMat = kit.makeBasicMat({ color: 0xf43f5e });
  const westSealCrystalMat = kit.makeBasicMat({ color: 0xf59e0b });
  const eastSealCrystalMat = kit.makeBasicMat({ color: 0xf59e0b });

  function buildBridgeSealPylon(px, pz, crystalMat, idSuffix, labelTop, labelSub) {
    // Disjoint stacked boxes (>= 0.025m vertical clearance on every face -> 0 Z-fight)
    kit.addBox(0.56, 0.72, 0.56, px, 0.38, pz, darkObsidianTrimMat, {
      collide: true,
      colliderId: `bridge_seal_pylon_${idSuffix}`,
    });
    kit.addBox(0.64, 0.06, 0.64, px, 0.80, pz, burnishedBrassMat);
    kit.addBox(0.26, 0.42, 0.26, px, 1.07, pz, crystalMat);
    kit.addBox(0.42, 0.06, 0.42, px, 1.34, pz, burnishedBrassMat);
    kit.addSign(
      1.15,
      0.32,
      px,
      1.62,
      pz + 0.04,
      0,
      labelTop,
      labelSub,
      { style: "brass_plate", thin: true }
    );
  }

  buildBridgeSealPylon(-3.15, -4.22, westSealCrystalMat, "west", "SEAL 2 · WEST WARD", "SITE-D & 19 DROPOUTS");
  buildBridgeSealPylon(3.15, -4.22, eastSealCrystalMat, "east", "SEAL 3 · EAST BAY", "0.0025 P-HACK FILTER");
  // Center Seal 1 Archway Keystone Beacon (y = 2.31, strictly disjoint from mural frame y >= 2.43 & wall z <= -4.85)
  kit.addBox(1.36, 0.11, 0.08, 0.0, 2.31, -4.74, centerSealCrystalMat, {
    name: "bridge_seal_keystone_center",
  });

  // Master 3-Seal Bridge Status Board mounted on Left North Wall (x = -6.75, z = -4.74, 0.11m proud of wall z = -4.85)
  const bridgeMasterTextures = [
    buildSignTex("BRIDGE LOCKED – 0/3 SEALS VERIFIED", "UNLOCK CENTER · WEST · EAST CONDUITS", {
      style: "led_matrix",
      accent: "#d64045",
      width: 768,
      height: 256,
    }),
    buildSignTex("BRIDGE LOCKED – 1/3 SEALS VERIFIED", "FOLLOW REMAINING AMBER FLOOR CONDUITS", {
      style: "led_matrix",
      accent: "#d99b38",
      width: 768,
      height: 256,
    }),
    buildSignTex("BRIDGE LOCKED – 2/3 SEALS VERIFIED", "1 FINAL CONDUIT REMAINING FOR BRIDGE!", {
      style: "led_matrix",
      accent: "#d99b38",
      width: 768,
      height: 256,
    }),
    buildSignTex("ALL 3 SEALS GREEN – BRIDGE EXTENDED!", "CROSS CHASM TO PATIENT-ZERO LAPTOP ↓", {
      style: "led_matrix",
      accent: "#52b788",
      width: 768,
      height: 256,
    }),
  ];
  const bridgeMasterSign = kit.addSign(
    3.4,
    0.54,
    -6.75,
    2.15,
    -4.74,
    0,
    "BRIDGE LOCKED – 0/3 SEALS VERIFIED",
    "UNLOCK CENTER · WEST · EAST CONDUITS",
    { style: "led_matrix", accent: "#d64045", noHood: true }
  );
  bridgeMasterSign.setTexture(bridgeMasterTextures[0]);

  // Starlight Oculus Dome Ring under Rotunda ceiling (y: 4.68..4.77)
  const oculusDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(3.1, 3.1, 0.05, 24),
    starlightIndigoMat
  );
  oculusDisc.position.set(0, 4.74, 3.5);
  kit.worldGroup.add(oculusDisc);

  const oculusBrassRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.18, 0.08, 8, 28),
    burnishedBrassMat
  );
  oculusBrassRing.rotation.x = Math.PI * 0.5;
  oculusBrassRing.position.set(0, 4.71, 3.5);
  kit.worldGroup.add(oculusBrassRing);

  // West Rotunda Wall (x: -11.50..-11.00, doorway to Zone 2 at z: 1.00..5.00, y: 0..3.06)
  kit.addBox(0.5, 4.8, 8.7, -11.25, 2.4, 9.37, obsidianWallMat, {
    collide: true,
    colliderId: "z1_west_south",
  });
  kit.addBox(0.5, 4.8, 5.75, -11.25, 2.4, -1.895, obsidianWallMat, {
    collide: true,
    colliderId: "z1_west_north",
  });
  kit.addBox(0.5, 1.74, 3.92, -11.25, 3.93, 3.0, obsidianWallMat, {
    collide: true,
    colliderId: "z1_west_lintel",
  });
  kit.addBox(0.46, 0.3, 3.94, -11.25, -0.15, 3.0, rotundaFloorMat, {
    name: "z1_z2_threshold",
  });

  // East Rotunda Wall (x: 11.00..11.50, doorway to Zone 3 at z: 1.00..5.00, y: 0..3.06)
  kit.addBox(0.5, 4.8, 8.7, 11.25, 2.4, 9.37, obsidianWallMat, {
    collide: true,
    colliderId: "z1_east_south",
  });
  kit.addBox(0.5, 4.8, 5.75, 11.25, 2.4, -1.895, obsidianWallMat, {
    collide: true,
    colliderId: "z1_east_north",
  });
  kit.addBox(0.5, 1.74, 3.92, 11.25, 3.93, 3.0, obsidianWallMat, {
    collide: true,
    colliderId: "z1_east_lintel",
  });
  kit.addBox(0.46, 0.3, 3.94, 11.25, -0.15, 3.0, rotundaFloorMat, {
    name: "z1_z3_threshold",
  });

  // Directional gallery signs in Rotunda (0.08m proud of x = +-11.00)
  kit.addSign(
    3.8,
    0.62,
    -10.92,
    3.46,
    3.0,
    Math.PI * 0.5,
    "← SEAL 2: WEST COHORT & RANDOMIZATION WARD",
    "AUDIT SITE-D (24/36) & 19 DROPOUTS · RESCUE SUBJ-003",
    { style: "nest_acrylic" }
  );
  kit.addSign(
    3.8,
    0.62,
    10.92,
    3.46,
    3.0,
    -Math.PI * 0.5,
    "SEAL 3: EAST BIOMARKER P-HACK BAY →",
    "20-MARKER NOISE WALL & BONFERRONI 0.0025 SHIELD",
    { style: "nest_acrylic" }
  );

  // Structural Rotunda Pillars
  addObservatoryPillar(-9.2, 11.4, 4.8, "z1_sw");
  addObservatoryPillar(9.2, 11.4, 4.8, "z1_se");
  addObservatoryPillar(-9.2, -2.6, 4.8, "z1_nw");
  addObservatoryPillar(9.2, -2.6, 4.8, "z1_ne");

  // North Sanctum Archway Wall (z: -5.25..-4.85; Drawbridge Doorway x: -2.15..2.15, y: 0..2.42)
  kit.addBox(9.33, 4.8, 0.4, -6.815, 2.4, -5.05, sanctumWallMat, {
    collide: true,
    colliderId: "z1_north_left",
  });
  kit.addBox(9.33, 4.8, 0.4, 6.815, 2.4, -5.05, sanctumWallMat, {
    collide: true,
    colliderId: "z1_north_right",
  });
  kit.addBox(4.22, 2.38, 0.4, 0, 3.61, -5.05, sanctumWallMat, {
    collide: true,
    colliderId: "z1_north_mural_wall",
  });
  kit.addBox(4.22, 0.3, 0.24, 0, -0.15, -4.88, rotundaFloorMat, {
    name: "z1_drawbridge_lip",
  });

  // Chasm gate collider (blocks stepping into chasm until all 3 wheels align)
  const chasmCollider = kit.addCollider(
    -2.22,
    2.22,
    -0.2,
    2.48,
    -5.26,
    -4.82,
    "ep4_chasm_gate",
    true
  );

  // -------------------------------------------------------------------------
  // THE NORTH SHADOW PROJECTION MURAL (Elevated Archway above Drawbridge Gate)
  // Layered Z-planes (strictly non-overlapping, >= 0.03m gap between layers):
  //   Wall +Z face:      z = -4.85
  //   Mural Backdrop:    z = -4.78 (d = 0.08 -> z: -4.82..-4.74)
  //   Outer Brass Frame: z = -4.76 (d = 0.10 -> z: -4.81..-4.71, strictly outside backdrop XY)
  //   Reference Strips:  z = -4.68 (d = 0.05 -> z: -4.705..-4.655)
  //   Moving Shadow Bar: z = -4.60 (d = 0.05 -> z: -4.625..-4.575)
  //   Point-Est Pip:     z = -4.53 (d = 0.04 -> z: -4.55..-4.51)
  // -------------------------------------------------------------------------
  kit.addBox(10.4, 2.08, 0.08, 0, 3.56, -4.78, parchmentMuralMat, {
    name: "north_shadow_mural_backdrop",
  });
  // Non-overlapping outer burnished-brass frame bars
  kit.addBox(11.0, 0.1, 0.1, 0, 4.68, -4.76, burnishedBrassMat);
  kit.addBox(11.0, 0.07, 0.1, 0, 2.465, -4.76, burnishedBrassMat);
  kit.addBox(0.12, 2.06, 0.1, -5.32, 3.56, -4.76, burnishedBrassMat);
  kit.addBox(0.12, 2.06, 0.1, 5.32, 3.56, -4.76, burnishedBrassMat);

  // Right Reference Line (x = +2.2): ZERO EFFECT (0.00%)
  kit.addBox(0.08, 0.94, 0.05, 2.2, 3.44, -4.68, coralGlowMat);
  kit.addSign(
    2.45,
    0.42,
    2.45,
    4.25,
    -4.68,
    0,
    "ZERO EFFECT (0.00%)",
    "H0: NO GROUP DIFFERENCE",
    { style: "brass_plate", thin: true }
  );

  // Center-Right Reference Line (x = +0.5): CLINICAL GOAL (-0.50% DROP)
  kit.addBox(0.08, 0.94, 0.05, 0.5, 3.44, -4.68, emeraldGlowMat);
  kit.addSign(
    2.6,
    0.38,
    0.52,
    2.76,
    -4.68,
    0,
    "CLINICAL GOAL (-0.50% DROP)",
    "MIN CLINICALLY IMPORTANT DIFF",
    { style: "brass_plate", thin: true }
  );

  // Left Golden Target Frame (x = -2.2, spanning -2.9..-1.5)
  kit.addBox(1.44, 0.08, 0.05, -2.2, 3.8, -4.68, gleamingGoldMat);
  kit.addBox(1.44, 0.08, 0.05, -2.2, 3.08, -4.68, gleamingGoldMat);
  kit.addBox(0.07, 0.56, 0.05, -2.885, 3.44, -4.68, gleamingGoldMat);
  kit.addBox(0.07, 0.56, 0.05, -1.515, 3.44, -4.68, gleamingGoldMat);
  kit.addBox(0.06, 0.11, 0.05, -2.2, 3.93, -4.68, goldGlowMat);

  kit.addSign(
    4.2,
    0.46,
    -2.38,
    4.26,
    -4.68,
    0,
    "TARGET: TREATMENT TRUE 95% CI [-1.30%, -1.08%]",
    "EFFECT -1.19% (t = -21.06 · >2x PAST -0.50% GOAL)",
    { style: "brass_engraved", thin: true }
  );

  // Live Mural Status Readout Plaque (prewarmed textures for 0/3, 1/3, 2/3, 3/3 + Sanctum Ready)
  const muralTierTextures = [
    buildSignTex("PROJECTED: +0.10% (p = 0.93)", "0/3 ALIGNED – BURIED IN NOISE!", {
      style: "led_matrix",
      accent: "#d64045",
      width: 640,
      height: 256,
    }),
    buildSignTex("PROJECTED: PARTIAL CONVERGENCE", "1/3 OPTICAL WHEELS LOCKED", {
      style: "led_matrix",
      accent: "#d99b38",
      width: 640,
      height: 256,
    }),
    buildSignTex("PROJECTED: NEAR TARGET FRAME", "2/3 OPTICAL WHEELS LOCKED", {
      style: "led_matrix",
      accent: "#d99b38",
      width: 640,
      height: 256,
    }),
    buildSignTex("95% CI LOCKED: [-1.30%, -1.08%]", "CLEAR WEST & EAST GALLERIES FOR BRIDGE!", {
      style: "led_matrix",
      accent: "#d99b38",
      width: 640,
      height: 256,
    }),
    buildSignTex("LOCKED: -1.19% [-1.30%, -1.08%]", "SEALS VERIFIED // LAB BRIDGE OPEN ↓", {
      style: "led_matrix",
      accent: "#52b788",
      width: 640,
      height: 256,
    }),
  ];

  const muralStatusSign = kit.addSign(
    2.7,
    0.38,
    3.52,
    2.76,
    -4.68,
    0,
    "PROJECTED: +0.10% (p = 0.93)",
    "0/3 ALIGNED – BURIED IN NOISE!",
    { style: "led_matrix", accent: "#d64045", thin: true }
  );
  muralStatusSign.setTexture(muralTierTextures[0]);

  // Real-Time Moving 3D Projected Shadow Bar (y = 3.44, z = -4.60, glides cleanly between brackets!)
  let currentShadowX = 2.55;
  let currentShadowWidth = 3.83;
  let targetShadowX = 2.55;
  let targetShadowWidth = 3.83;

  const shadowBarMesh = kit.addBox(1.0, 0.28, 0.05, 2.55, 3.44, -4.6, shadowBarCoreMat, {
    name: "shadowBarMesh",
  });
  shadowBarMesh.scale.x = currentShadowWidth;

  const shadowCenterPip = kit.addBox(0.11, 0.36, 0.04, 2.55, 3.44, -4.53, shadowBarRimMat, {
    name: "shadowBarPointEstimate",
  });

  // -------------------------------------------------------------------------
  // OVERHEAD 3D CONCENTRIC BRASS ASTROLABE (x = 0, y = 2.85..3.52, z = 3.5)
  // -------------------------------------------------------------------------
  const astrolabeRoot = new THREE.Group();
  astrolabeRoot.position.set(0, 0, 3.5);
  kit.worldGroup.add(astrolabeRoot);

  const centralSpindle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.085, 0.98, 12),
    burnishedBrassMat
  );
  centralSpindle.position.set(0, 4.18, 0);
  astrolabeRoot.add(centralSpindle);

  function buildAstrolabeArmRing(yHeight, ringRadius, lensColorHex) {
    const armGroup = new THREE.Group();
    armGroup.position.set(0, yHeight, 0);

    const torus = new THREE.Mesh(
      new THREE.TorusGeometry(ringRadius, 0.046, 8, 28),
      burnishedBrassMat
    );
    torus.rotation.x = Math.PI * 0.5;
    armGroup.add(torus);

    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.15, 0.09, 12),
      burnishedBrassMat
    );
    armGroup.add(hub);

    const spokeLen = Math.max(0.4, ringRadius - 0.28);
    const spokeMid = 0.17 + spokeLen * 0.5;
    kit.addBox(0.06, 0.05, spokeLen, 0, 0, spokeMid, burnishedBrassMat, { parent: armGroup });
    kit.addBox(0.06, 0.05, spokeLen, 0, 0, -spokeMid, burnishedBrassMat, { parent: armGroup });

    const lensMat = kit.makeBasicMat({ color: lensColorHex });
    const prism = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), lensMat);
    prism.position.set(0, 0, -(ringRadius + 0.15));
    armGroup.add(prism);

    const decorativeGear = build3DGearProp(kit.makeStdMat, {
      radius: 0.2,
      thickness: 0.05,
      color: 0xd97706,
    });
    decorativeGear.rotation.x = Math.PI * 0.5;
    decorativeGear.position.set(ringRadius + 0.15, 0, 0);
    armGroup.add(decorativeGear);

    astrolabeRoot.add(armGroup);
    return { armGroup, lensMat };
  }

  const astrolabeArms = [
    buildAstrolabeArmRing(2.85, 1.12, 0xf59e0b),
    buildAstrolabeArmRing(3.18, 1.62, 0x38bdf8),
    buildAstrolabeArmRing(3.52, 2.12, 0xfacc15),
  ];

  // Overhead Heliostat Projection Beam (permanent visible mesh, shifts color/scale on solve)
  const laserBeamMat = kit.makeBasicMat({
    color: 0x4c1d95,
    transparent: true,
    opacity: 0.34,
  });
  const laserBeamMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.065, 7.9, 10),
    laserBeamMat
  );
  laserBeamMesh.rotation.x = Math.PI * 0.5;
  laserBeamMesh.position.set(0, 3.36, -0.52);
  kit.worldGroup.add(laserBeamMesh);

  // -------------------------------------------------------------------------
  // 3 PHYSICAL BRASS CAPSTAN WHEELS & STONE CLUE PLAQUES ON ROTUNDA FLOOR
  // -------------------------------------------------------------------------
  const wheelRecords = [];

  for (let wIdx = 0; wIdx < WHEEL_SPECS.length; wIdx++) {
    const spec = WHEEL_SPECS[wIdx];

    // Pedestal: y 0.02..1.06, z: spec.z - 0.26 .. spec.z + 0.26
    kit.addBox(0.66, 1.04, 0.52, spec.x, 0.54, spec.z, darkObsidianTrimMat, {
      collide: true,
      colliderId: `${spec.id}_pedestal`,
    });
    kit.addBox(0.74, 0.08, 0.6, spec.x, 1.12, spec.z, burnishedBrassMat);

    // Brass axle boss proud of pedestal front (z: spec.z + 0.28 .. spec.z + 0.42)
    const axle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.075, 0.14, 10),
      burnishedBrassMat
    );
    axle.rotation.x = Math.PI * 0.5;
    axle.position.set(spec.x, spec.y, spec.z + 0.35);
    kit.worldGroup.add(axle);

    // Spoked Brass Capstan Wheel proud at z = spec.z + 0.49
    const wheelGroup = new THREE.Group();
    wheelGroup.position.set(spec.x, spec.y, spec.z + 0.49);
    const wheelMesh = buildSpokedWheelProp(kit.makeStdMat, {
      radius: 0.38,
      color: spec.color,
    });
    wheelGroup.add(wheelMesh);
    kit.worldGroup.add(wheelGroup);

    // Clean glowing LED status strip on wheel pedestal front (replaces cluttered ankle-high plaques & bulky stele walls!)
    const statusLedMat = kit.makeBasicMat({ color: 0xf59e0b });
    kit.addBox(0.46, 0.08, 0.03, spec.x, 0.68, spec.z + 0.285, statusLedMat);

    const callout = kit.attachDiegeticCallout(wheelGroup, {
      icon: "wheel",
      title: spec.shortName,
      subtitle: spec.calloutSub || "[E] CALIBRATE",
      bg: "rgba(24, 16, 6, 0.94)",
      accent: "#fbbf24",
      fg: "#fef3c7",
      y: 0.72,
      scaleW: 1.22,
    });

    const interactItem = kit.registerInteractable({
      id: spec.id,
      type: "shadow_wheel",
      title: `${spec.shortName} (${spec.options[0].label})`,
      prompt: `Calibrate ${spec.shortName}`,
      position: new THREE.Vector3(spec.x, spec.y, spec.z + 0.35),
      mesh: wheelGroup,
      callout,
      radius: 2.45,
      visorReadout: {
        title: spec.shortName.toUpperCase(),
        badge: "OPTICAL CALIBRATION WHEEL",
        status: `Current setting – ${spec.options[0].label}`,
        lines: [
          "Press [E] to choose the optical lens notch that locks the Treatment's 95% CI inside [-1.30%, -1.08%]!",
        ],
        hint: "Press [E] to open the Optical Lens Selector.",
      },
    });

    wheelRecords.push({
      spec,
      wheelMesh,
      statusLedMat,
      callout,
      interactItem,
      visualAngle: 0,
    });
  }

  function recomputeShadowProjection() {
    let dx = 0;
    let dw = 0;
    let alignedCount = 0;
    for (let i = 0; i < 3; i++) {
      const idx = wheelIndices[i];
      const spec = WHEEL_SPECS[i];
      const opt = spec.options[idx];
      dx += opt.dx;
      dw += opt.dw;
      if (idx === spec.targetIndex) {
        alignedCount += 1;
      }
      astrolabeArms[i].lensMat.color.setHex(idx === spec.targetIndex ? 0x10b981 : 0xf59e0b);
    }
    targetShadowX = Math.max(-3.5, Math.min(3.1, -2.2 + dx));
    targetShadowWidth = 1.28 + dw;

    const tierIdx = alignedCount === 3 && checkSanctumReady() ? 4 : alignedCount;
    muralStatusSign.setTexture(muralTierTextures[tierIdx]);

    if (alignedCount === 3) {
      shadowBarRimMat.color.setHex(0xfacc15);
    } else if (alignedCount === 2) {
      shadowBarRimMat.color.setHex(0xf59e0b);
    } else {
      shadowBarRimMat.color.setHex(0xf43f5e);
    }
    return alignedCount;
  }

  recomputeShadowProjection();

  // =========================================================================
  // ZONE 2 – WEST RANDOMIZATION & MISSINGNESS GALLERY (x: -21..-11, z: -2..9)
  // =========================================================================
  kit.addBox(9.44, 0.3, 10.94, -16.25, -0.15, 3.5, wingFloorMat, { name: "z2_floor" });
  kit.addBox(9.44, 0.3, 10.94, -16.25, 3.95, 3.5, vaultedCeilMat, { name: "z2_ceiling" });

  kit.addBox(0.5, 4.1, 11.96, -21.25, 2.05, 3.5, obsidianWallMat, {
    collide: true,
    colliderId: "z2_wall_west",
  });
  kit.addBox(9.44, 4.1, 0.5, -16.25, 2.05, -2.25, obsidianWallMat, {
    collide: true,
    colliderId: "z2_wall_north",
  });
  kit.addBox(9.44, 4.1, 0.5, -16.25, 2.05, 9.25, obsidianWallMat, {
    collide: true,
    colliderId: "z2_wall_south",
  });

  addObservatoryPillar(-19.8, -0.8, 3.8, "z2_nw");
  addObservatoryPillar(-19.8, 7.8, 3.8, "z2_sw");

  // Wall plaque + Physical 3D 4-Clinic Enrollment Balance Display above West Workstation!
  kit.addSign(
    4.6,
    0.64,
    -20.92,
    2.86,
    3.5,
    Math.PI * 0.5,
    "SEAL 2 // SITE-D IMBALANCE: 24 DRUG vs 36 PLACEBO",
    "DAY-0 HbA1c 8.89% (OLDER/SICKER) -> ADJUST PRE-DOSE DAY-0 ONLY",
    { style: "clinical_chart" }
  );

  // 3D Physical Bar Chart on West Wall (x = -20.86, strictly >= 0.06m clear of wall x = -21.00)
  const clinicBalancedDrugMat = kit.makeBasicMat({ color: 0x38bdf8 });
  const clinicBalancedPlacMat = kit.makeBasicMat({ color: 0x64748b });
  const siteDSkewDrugMat = kit.makeBasicMat({ color: 0xf43f5e });
  const siteDSkewPlacMat = kit.makeBasicMat({ color: 0xf59e0b });
  // Backing board at x = -20.93 (w = 0.04 -> x: -20.95..-20.91)
  kit.addBox(0.04, 0.96, 3.36, -20.93, 1.76, 3.2, darkObsidianTrimMat, { name: "west_clinic_board" });
  // 4 pairs of 3D enrollment bars at x = -20.83 (w = 0.06 -> x: -20.86..-20.80, 0.05m clear of board!)
  const clinicBarsSpec = [
    { z: 1.95, hD: 0.54, hP: 0.54, skewed: false }, // Site A (30/30)
    { z: 2.78, hD: 0.54, hP: 0.54, skewed: false }, // Site B (30/30)
    { z: 3.62, hD: 0.54, hP: 0.54, skewed: false }, // Site C (30/30)
    { z: 4.45, hD: 0.41, hP: 0.67, skewed: true },  // Site D (24/36 IMBALANCED!)
  ];
  for (const cb of clinicBarsSpec) {
    kit.addBox(
      0.06,
      cb.hD,
      0.16,
      -20.83,
      1.36 + cb.hD * 0.5,
      cb.z - 0.11,
      cb.skewed ? siteDSkewDrugMat : clinicBalancedDrugMat
    );
    kit.addBox(
      0.06,
      cb.hP,
      0.16,
      -20.83,
      1.36 + cb.hP * 0.5,
      cb.z + 0.11,
      cb.skewed ? siteDSkewPlacMat : clinicBalancedPlacMat
    );
  }
  kit.addSign(
    4.8,
    0.68,
    -16.25,
    2.42,
    8.92,
    Math.PI,
    "MISSINGNESS AUDIT: 240 ENROLLED -> 216 EVALUABLE",
    "MCAR (5 CLOTTED TUBES) · MAR (DAY-0) · MNAR (19 DROPOUTS / NAUSEA)",
    { style: "clinical_chart" }
  );

  // Cryo Barrel in West Gallery
  kit.addCryoBarrel("ep4_cryo_west", -15.2, 0, 1.5);

  // Sleek West Ward Cohort Audit Console / Lectern (`ep4_west_audit`, right near SUBJ-003 in Zone 2!)
  const westAuditGroup = new THREE.Group();
  westAuditGroup.position.set(-18.8, 0, 3.2);
  // Strictly non-overlapping pedestal (y: 0.02..0.94), brass cap (y: 0.96..1.02), and status screen (y: 1.05..1.35)
  kit.addBox(0.68, 0.92, 0.84, 0, 0.48, 0, darkObsidianTrimMat, { parent: westAuditGroup });
  kit.addBox(0.76, 0.06, 0.92, 0, 0.99, 0, burnishedBrassMat, { parent: westAuditGroup });
  const westAuditLedMat = kit.makeBasicMat({ color: 0xf59e0b });
  const westAuditScreenMesh = kit.addBox(0.08, 0.30, 0.62, 0.22, 1.20, 0, westAuditLedMat, {
    parent: westAuditGroup,
    rotZ: -0.22,
  });
  const westAuditCallout = kit.attachDiegeticCallout(westAuditGroup, {
    icon: "gear",
    title: "SEAL 2: COHORT PR AUDIT",
    subtitle: "[E] FIX SITE-D & DROPOUTS",
    bg: "rgba(9, 24, 38, 0.95)",
    accent: "#38bdf8",
    fg: "#e0f2fe",
    y: 1.72,
    scaleW: 1.26,
  });
  kit.worldGroup.add(westAuditGroup);
  kit.addCollider(-19.24, -18.36, 0, 1.38, 2.72, 3.68, "ep4_west_audit_col", true);

  const westAuditItem = kit.registerInteractable({
    id: "ep4_west_audit",
    type: "west_audit",
    title: "West Ward Cohort & Site-D Baseline Audit Console",
    prompt: "Verify Cohort Dropouts (240 -> 216) & Site-D Pre-Dose Covariate Rule",
    position: new THREE.Vector3(-18.6, 1.15, 3.2),
    facingNormal: { x: 1, z: 0 },
    strictScreenView: true,
    mesh: westAuditScreenMesh,
    callout: westAuditCallout,
    radius: 2.5,
    visorReadout: {
      title: "WEST WARD COHORT & COVARIATE SEAL",
      badge: "REQUIRED TRIAL AUDIT",
      status: "240 enrolled -> 216 completed Week 24; Clinic D enrolled 24 Drug / 36 Placebo at 8.89% baseline.",
      lines: [
        "Press [E] to lock pre-dose Day-0 baseline adjustment & MNAR dropout sensitivity check (and rescue SUBJ-003 nearby!).",
      ],
      hint: "Press [E] to complete West Ward Cohort Audit.",
    },
  });

  // Forensic Clue Desk on Site-D Randomization, Day-0 Covariate Adjustment & MCAR/MAR/MNAR
  const westDeskGroup = new THREE.Group();
  westDeskGroup.position.set(-16.2, 0, 7.95);
  kit.addBox(2.04, 0.78, 0.76, 0, 0.41, 0, darkObsidianTrimMat, { parent: westDeskGroup });
  kit.addBox(2.14, 0.06, 0.84, 0, 0.85, 0, burnishedBrassMat, { parent: westDeskGroup });
  const westLedgerMesh = kit.addBox(0.56, 0.05, 0.38, 0, 0.93, 0, parchmentMuralMat, {
    parent: westDeskGroup,
  });
  const westClueCallout = kit.attachDiegeticCallout(westDeskGroup, {
    icon: "clue",
    title: "SITE-D & MNAR LEDGER",
    subtitle: "[E] AUDIT RANDOMIZATION",
    bg: "rgba(9, 24, 38, 0.94)",
    accent: "#38bdf8",
    fg: "#e0f2fe",
    y: 1.55,
    isClue: true,
  });
  kit.worldGroup.add(westDeskGroup);
  kit.addCollider(-17.3, -15.1, 0, 1.0, 7.52, 8.38, "z2_desk_col", true);

  kit.registerInteractable({
    id: "ep4_clue_site_d_missingness",
    type: "clue",
    title: "Clinic D Imbalance & Missing Week-24 Audit Note",
    subtitle: "FIELD NOTE · BASELINE ADJUSTMENT & DROPOUTS",
    prompt: "Read Clinic D Baseline & Dropout Audit Note",
    position: new THREE.Vector3(-16.2, 0.98, 7.95),
    mesh: westLedgerMesh,
    callout: westClueCallout,
    stampSlot: 4,
    stampId: 4,
    radius: 2.4,
    summary:
      "Clinic D enrolled sicker Day-0 patients (8.89%) with 24 Treatment / 36 Placebo; adjust only for pre-dose Day 0, and audit 19 dropouts separately from 5 clotted tubes.",
    lines: [
      "<strong>Pre-Dose Day 0 vs. Post-Dose Week 12:</strong> Clinic D started with higher Day-0 blood sugar (<code>8.89%</code>) and landed at <code>24 Treatment / 36 Placebo</code>. Adjust regression models ONLY for pre-treatment <strong>Day-0</strong> baselines – adjusting for post-dose Week 12 erases part of the drug's real effect!",
      "<strong>24 Missing Week-24 Labs (240 &rarr; 216):</strong> 5 missing values are random clotted blood tubes, while 19 patients dropped out early (11 Treatment vs 8 Placebo). Never silently ignore side-effect dropouts – flag them for sensitivity bounds!",
    ],
  });

  // =========================================================================
  // ZONE 3 – EAST BIOMARKER GALLERY & KOJIMA P-HACKING SLOT-MACHINE TRAP
  // (x: 11..21, z: -2..9, floor y = 0, ceil y = 3.8, doorway x = 11, z: 1..5)
  // =========================================================================
  kit.addBox(9.44, 0.3, 10.94, 16.25, -0.15, 3.5, wingFloorMat, { name: "z3_floor" });
  kit.addBox(9.44, 0.3, 10.94, 16.25, 3.95, 3.5, vaultedCeilMat, { name: "z3_ceiling" });

  kit.addBox(0.5, 4.1, 11.96, 21.25, 2.05, 3.5, obsidianWallMat, {
    collide: true,
    colliderId: "z3_wall_east",
  });
  kit.addBox(9.44, 4.1, 0.5, 16.25, 2.05, -2.25, obsidianWallMat, {
    collide: true,
    colliderId: "z3_wall_north",
  });
  kit.addBox(9.44, 4.1, 0.5, 16.25, 2.05, 9.25, obsidianWallMat, {
    collide: true,
    colliderId: "z3_wall_south",
  });

  addObservatoryPillar(19.8, -0.8, 3.8, "z3_ne");
  addObservatoryPillar(19.8, 7.8, 3.8, "z3_se");

  // Ammo pickup (+5) in East Biomarker Gallery
  addSupplyPedestal(13.4, 7.6, 0.9, 0.74, "z3_ammo");
  kit.addPickupAmmo("ep4_ammo_east", 13.4, 0.85, 7.6, 5);

  // Dynamic 20-Biomarker Wall Board (proud of East Wall x = 21.00 at x = 20.91)
  const biomarkerTemptTex = buildSignTex(
    "20 SECONDARY MARKERS READY (p < 0.05)",
    "PRESS GOLDEN PEDESTAL FOR INSTANT BREAKTHROUGH!",
    { style: "led_matrix", accent: "#d99b38", width: 896, height: 256 }
  );
  const biomarkerTrapTex = buildSignTex(
    "M07: p = 0.031 FAKE CORAL HIT! (1 - 0.95^20 = 64%)",
    "64% FALSE-ALARM RISK – DISARM GOLDEN 20-MARKER SCANNER!",
    { style: "led_matrix", accent: "#d64045", width: 896, height: 256 }
  );
  const biomarkerBonferroniTex = buildSignTex(
    "CUTOFF 0.0025 LOCKED – FAKE M07 BLOCKED!",
    "EAST SEAL VERIFIED (USE BH FDR ON 100+ OMICS SCREENS)",
    { style: "led_matrix", accent: "#52b788", width: 896, height: 256 }
  );

  // Centered cleanly at exact midpoint z = 3.50 between East Bay pillars (z = -0.8 and z = 7.8)!
  const biomarkerBoardSign = kit.addSign(
    4.2,
    0.68,
    20.91,
    2.92,
    3.5,
    -Math.PI * 0.5,
    "20 SECONDARY MARKERS READY (p < 0.05)",
    "PRESS GOLDEN PEDESTAL FOR INSTANT BREAKTHROUGH!",
    { style: "led_matrix", accent: "#d99b38", noHood: true }
  );
  biomarkerBoardSign.setTexture(biomarkerTemptTex);

  // -------------------------------------------------------------------------
  // PHYSICAL 3D 20-BIOMARKER WALL MATRIX (M01..M20) + BONFERRONI 0.0025 LASER!
  // Mounted on East Wall (wall inner face x = 21.00):
  //   Backing slate: x = 20.93 (w = 0.04 -> 20.91..20.95)
  //   20 Marker LEDs: x = 20.83 (w = 0.06 -> 20.80..20.86, 4 rows x 5 cols, M07 = idx 6)
  //   Bonferroni Laser Bar: x = 20.72 (w = 0.04 -> 20.70..20.74, sweeps down over M07!)
  // -------------------------------------------------------------------------
  kit.addBox(0.04, 1.06, 3.84, 20.93, 1.76, 3.5, darkObsidianTrimMat, {
    name: "east_20marker_backing",
  });
  const markerNoiseMat = kit.makeBasicMat({ color: 0xd99b38 }); // Tempting gold -> slate noise after scan
  const markerM07Mat = kit.makeBasicMat({ color: 0xfacc15 });   // M07 flares coral-red -> quenched cyan-emerald!
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 5; c++) {
      const mIdx = r * 5 + c;
      const my = 2.09 - r * 0.22;
      const mz = 2.06 + c * 0.72;
      kit.addBox(
        0.06,
        0.13,
        0.52,
        20.83,
        my,
        mz,
        mIdx === 6 ? markerM07Mat : markerNoiseMat,
        { name: `east_marker_cell_${mIdx + 1}` }
      );
    }
  }
  const bonfWallLaserMat = kit.makeBasicMat({ color: 0xf59e0b });
  let bonfLaserY = 2.34;
  const bonfWallLaserMesh = kit.addBox(0.04, 0.045, 3.92, 20.72, bonfLaserY, 3.5, bonfWallLaserMat, {
    name: "east_bonferroni_laser_bar",
  });

  // Centerpiece: Neon-Gold Kojima P-Hacking Slot-Machine Pedestal (x = 16.5, z = 5.2)
  const phackGroup = new THREE.Group();
  phackGroup.position.set(16.5, 0, 5.2);
  kit.addBox(1.22, 0.18, 1.02, 0, 0.11, 0, burnishedBrassMat, { parent: phackGroup });
  kit.addBox(0.94, 0.78, 0.78, 0, 0.61, 0, gleamingGoldMat, { parent: phackGroup });
  kit.addBox(1.08, 0.08, 0.9, 0, 1.06, 0, darkObsidianTrimMat, { parent: phackGroup });

  const phackButtonMat = kit.makeBasicMat({ color: 0xfacc15 });
  const phackButtonMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.21, 0.1, 14),
    phackButtonMat
  );
  phackButtonMesh.position.set(0, 1.16, -0.05);
  phackGroup.add(phackButtonMesh);

  const phackCallout = kit.attachDiegeticCallout(phackGroup, {
    icon: "secret",
    title: "20-Marker p<0.05 Scanner",
    subtitle: "[E] SCAN",
    bg: "rgba(36, 22, 4, 0.95)",
    accent: "#facc15",
    fg: "#fef9c3",
    y: 1.52,
    scaleW: 1.28,
  });
  kit.worldGroup.add(phackGroup);
  kit.addCollider(15.86, 17.14, 0, 1.35, 4.66, 5.74, "ep4_phack_pedestal_col", true);

  kit.registerInteractable({
    id: "ep4_kojima_phack",
    type: "kojima_phack",
    title: "Golden 20-Biomarker Auto-Scanner (p < 0.05)",
    prompt: "Press Golden Button: Scan 20 Biomarkers at p < 0.05 (INSTANT WIN!)",
    position: new THREE.Vector3(16.5, 1.18, 5.2),
    mesh: phackGroup,
    callout: phackCallout,
    radius: 2.5,
    visorReadout: {
      title: "UNADJUSTED 20-BIOMARKER SCANNER",
      badge: "SUSPICIOUS SHORTCUT [!]",
      status: "Tests 20 secondary blood markers at unadjusted p < 0.05 (1 - 0.95^20 = 64% false-alarm risk!).",
      lines: [
        "Warning: Scanning 20 zero-effect markers at alpha = 0.05 yields a 64% chance of a fake hit like M07 (p = 0.031)!",
      ],
      hint: "Press [E] to test the machine, then pull the Bonferroni 0.0025 Lever nearby!",
    },
  });

  // Beside it at x = 18.2, z = 1.2: Bonferroni Optical Cutoff Lever
  const bonfGroup = new THREE.Group();
  bonfGroup.position.set(18.2, 0, 1.2);
  kit.addBox(0.72, 0.96, 0.62, 0, 0.5, 0, darkObsidianTrimMat, { parent: bonfGroup });
  kit.addBox(0.8, 0.07, 0.7, 0, 1.035, 0, burnishedBrassMat, { parent: bonfGroup });

  const bonfLeverPivot = new THREE.Group();
  bonfLeverPivot.position.set(0, 1.12, 0);
  bonfLeverPivot.rotation.x = bonferroniLeverAngle;
  kit.addBox(0.06, 0.42, 0.06, 0, 0.21, 0, burnishedBrassMat, { parent: bonfLeverPivot });
  const bonfHandleMat = kit.makeBasicMat({ color: 0x475569 });
  kit.addBox(0.28, 0.08, 0.08, 0, 0.45, 0, bonfHandleMat, { parent: bonfLeverPivot });
  bonfGroup.add(bonfLeverPivot);

  const bonfCallout = kit.attachDiegeticCallout(bonfGroup, {
    icon: "valve",
    title: "BONFERRONI 0.0025 LEVER",
    subtitle: "LOCKED · AUDIT 20-MARKER SCANNER",
    bg: "rgba(6, 26, 36, 0.95)",
    accent: "#64748b",
    fg: "#e0f2fe",
    y: 1.88,
    scaleW: 1.28,
  });
  kit.worldGroup.add(bonfGroup);
  kit.addCollider(17.8, 18.6, 0, 1.3, 0.85, 1.55, "ep4_bonferroni_col", true);

  const bonferroniLeverItem = kit.registerInteractable({
    id: "ep4_bonferroni_lever",
    type: "bonferroni_lever",
    title: "Bonferroni Optical Cutoff Lever (0.05 / 20 = 0.0025)",
    prompt: "Engage Bonferroni α/20 = 0.0025 Filter (Block Fake Hit M07)",
    position: new THREE.Vector3(18.2, 1.18, 1.2),
    mesh: bonfGroup,
    callout: bonfCallout,
    radius: 2.5,
    enabled: true,
    visorReadout: {
      title: "BONFERRONI α/20 = 0.0025 OPTICAL FILTER",
      badge: "MULTIPLE-TESTING LOCK",
      status: "Divides alpha = 0.05 across 20 tests -> 0.0025 cutoff, blocking fake coral hit M07 (p = 0.031).",
      lines: [
        "Engage [E] to block fake hit M07 (p = 0.031 > 0.0025) and unseal the Deep Core Console!",
      ],
      hint: "Press [E] to engage Bonferroni 0.0025 cutoff.",
    },
  });

  // =========================================================================
  // ZONE 4 – SUBTERRANEAN CHASM DRAWBRIDGE, NORTH INNER SANCTUM & WHI VAULT
  // =========================================================================
  // Chasm Atrium (x: -8..8, z: -11..-5): Deep pit + left/right chasm drop guard colliders
  kit.addBox(15.92, 0.24, 5.44, 0, -3.48, -8.0, chasmVoidMat, { name: "z4_chasm_void" });
  kit.addBox(15.92, 0.3, 5.66, 0, 4.35, -8.12, vaultedCeilMat, { name: "z4_chasm_ceiling" });
  kit.addBox(0.5, 7.8, 5.68, -8.25, 0.3, -8.12, sanctumWallMat, {
    collide: true,
    colliderId: "z4_chasm_wall_west",
  });
  kit.addBox(0.5, 7.8, 5.68, 8.25, 0.3, -8.12, sanctumWallMat, {
    collide: true,
    colliderId: "z4_chasm_wall_east",
  });

  // Guard colliders on left/right of drawbridge (x < -2.2 and x > 2.2 along z: -5..-11)
  kit.addCollider(-8.2, -2.18, -0.5, 3.2, -11.04, -4.96, "z4_chasm_drop_west", true);
  kit.addCollider(2.18, 8.2, -0.5, 3.2, -11.04, -4.96, "z4_chasm_drop_east", true);

  // Brass chasm bridge pylons flanking the bridge path (strictly outside x = +-2.05)
  for (const [px, pz] of [
    [-2.42, -5.55],
    [2.42, -5.55],
    [-2.42, -10.45],
    [2.42, -10.45],
  ]) {
    kit.addBox(0.36, 4.44, 0.36, px, -1.12, pz, darkObsidianTrimMat);
    kit.addBox(0.42, 0.14, 0.42, px, 1.19, pz, burnishedBrassMat);
  }

  // 3D Lowering Sanctum Drawbridge (pivoted at z = -5.04, spans z: -5.04..-10.96, x: -2.05..2.05)
  const drawbridgePivot = new THREE.Group();
  drawbridgePivot.position.set(0, -0.02, -5.04);
  drawbridgePivot.rotation.x = drawbridgeAngle;
  // Bridge deck slab: local y -0.22..0.00, local z -5.92..0.00
  kit.addBox(4.1, 0.22, 5.92, 0, -0.11, -2.96, bridgeTimberBrassMat, {
    parent: drawbridgePivot,
    name: "sanctum_drawbridge_deck",
  });
  // Left & right brass curb rails: local y 0.02..0.20 (0.02m gap above deck)
  kit.addBox(0.14, 0.18, 5.84, -1.96, 0.11, -2.96, burnishedBrassMat, {
    parent: drawbridgePivot,
  });
  kit.addBox(0.14, 0.18, 5.84, 1.96, 0.11, -2.96, burnishedBrassMat, {
    parent: drawbridgePivot,
  });
  kit.worldGroup.add(drawbridgePivot);

  // North Inner Sanctum Main Hall (x: -8..8, z: -21..-11, floor y = 0, ceil y = 4.2)
  kit.addBox(15.56, 0.3, 9.96, 0, -0.15, -15.99, obsidianFloorMat, { name: "z4_sanctum_floor" });
  kit.addBox(15.56, 0.3, 9.96, 0, 4.35, -15.99, vaultedCeilMat, { name: "z4_sanctum_ceiling" });
  // Sub-cliff retaining wall beneath z = -11.01 (strictly below floor -0.30)
  kit.addBox(15.92, 3.0, 0.24, 0, -1.83, -10.86, darkObsidianTrimMat);

  // West Sanctum Wall
  kit.addBox(0.5, 4.5, 9.98, -8.25, 2.25, -15.99, sanctumWallMat, {
    collide: true,
    colliderId: "z4_wall_west",
  });

  // East Sanctum Wall (x = 8.0, w = 0.36) with Secret Breakable Astrolabe Opening at z: -17.66..-15.34, y: 0..2.94
  kit.addBox(0.36, 4.5, 4.34, 8.0, 2.25, -13.17, sanctumWallMat, {
    collide: true,
    colliderId: "z4_east_south",
  });
  kit.addBox(0.36, 4.5, 3.32, 8.0, 2.25, -19.32, sanctumWallMat, {
    collide: true,
    colliderId: "z4_east_north",
  });
  kit.addBox(0.36, 1.56, 2.2, 8.0, 3.72, -16.5, sanctumWallMat, {
    collide: true,
    colliderId: "z4_east_secret_lintel",
  });
  // Sunken threshold at y: -0.32..-0.02 (0.02m below y=0 so secret wall slab & rubble never share y=0!)
  kit.addBox(0.42, 0.3, 2.24, 8.0, -0.17, -16.5, obsidianFloorMat, {
    name: "z4_secret_threshold",
  });

  addObservatoryPillar(-6.2, -12.6, 4.2, "z4_sw");
  addObservatoryPillar(6.2, -12.6, 4.2, "z4_se");
  addObservatoryPillar(-6.2, -19.2, 4.2, "z4_nw");
  addObservatoryPillar(6.2, -19.2, 4.2, "z4_ne");

  // Sanctum Cryo Barrel (pairs with Heavy Brute at x = -1.8, z = -15.0)
  kit.addCryoBarrel("ep4_cryo_sanctum", 1.8, 0, -14.2);

  // Unified Boarded Secret Archive Door on East Sanctum Wall (x = 8.0, z = -16.5, facing -X)
  kit.addBreakableSecret({
    id: "ep4_secret_wall",
    kind: "wall",
    facing: "-x",
    x: 8.0,
    y: 0,
    z: -16.5,
    w: 0.36,
    h: 2.88,
    d: 2.22,
    title: "SEALED SECRET ARCHIVE DOOR",
    prompt: "Kick Secret Barricade",
    onBreached: () => {
      secretVaultOpened = true;
      secretVaultLight.intensity = 3.25;
    },
  });

  // Secret Women's Health Initiative 2002 Vault (x: 8.22..13.0, z: -19.0..-14.0, floor y = 0, ceil y = 4.2)
  kit.addBox(4.76, 0.3, 4.96, 10.6, -0.15, -16.5, obsidianFloorMat, { name: "z4_vault_floor" });
  kit.addBox(4.76, 0.3, 4.96, 10.6, 4.35, -16.5, vaultedCeilMat, { name: "z4_vault_ceiling" });
  kit.addBox(0.5, 4.5, 5.96, 13.25, 2.25, -16.5, sanctumWallMat, {
    collide: true,
    colliderId: "z4_vault_east",
  });
  kit.addBox(4.76, 4.5, 0.5, 10.6, 2.25, -19.25, sanctumWallMat, {
    collide: true,
    colliderId: "z4_vault_north",
  });
  kit.addBox(4.76, 4.5, 0.5, 10.6, 2.25, -13.75, sanctumWallMat, {
    collide: true,
    colliderId: "z4_vault_south",
  });

  kit.addSign(
    3.8,
    0.72,
    12.91,
    2.45,
    -16.5,
    -Math.PI * 0.5,
    "WOMEN'S HEALTH INITIATIVE (JAMA 2002)",
    "16,608 RCT: +29% CHD REVERSED HEALTHY-USER CONFOUNDING",
    { style: "brass_engraved" }
  );

  addSupplyPedestal(10.6, -16.5, 0.94, 0.94, "z4_whi_relic");
  kit.addGoldenRelic(
    "ep4_relic_whi",
    10.6,
    0.85,
    -16.5,
    "GOLDEN WHI-2002 CAUSAL RELIC",
    [
      "Observational cohorts claimed 40-50% less heart disease; the 16,608-patient randomized WHI trial proved +29% higher risk due to healthy-user confounding!",
    ],
    4,
    true
  );

  addSupplyPedestal(11.6, -14.9, 0.78, 0.68, "z4_vault_ammo");
  kit.addPickupAmmo("ep4_ammo_vault", 11.6, 0.85, -14.9, 6);

  // -------------------------------------------------------------------------
  // PATIENT-ZERO CRIME SCENE: ROGUE "CLAUDE CODE" LAPTOP + "ONLY COPILOT" MEMO
  // (x = -4.1, z = -17.6 in Deep Clinical Core – unmissable detective reveal!)
  // -------------------------------------------------------------------------
  let leakInvestigated = false;

  const crimeDeskGroup = new THREE.Group();
  crimeDeskGroup.position.set(-4.1, 0, -17.6);
  kit.worldGroup.add(crimeDeskGroup);
  // Desk pedestal (y: 0.02..0.80) + steel tabletop (y: 0.82..0.88) – strictly disjoint!
  kit.addBox(1.66, 0.78, 0.78, 0, 0.41, 0, darkObsidianTrimMat, { parent: crimeDeskGroup });
  kit.addBox(1.78, 0.06, 0.86, 0, 0.85, 0, burnishedBrassMat, { parent: crimeDeskGroup });
  kit.addCollider(-5.02, -3.18, 0, 1.35, -18.08, -17.12, "ep4_crime_desk_col", true);

  // 1. Open Rogue Developer Laptop (`DEV-LAPTOP-07`) on Left Side of Desk (x = -0.40)
  kit.addBox(0.58, 0.03, 0.38, -0.40, 0.905, 0.08, darkObsidianTrimMat, { parent: crimeDeskGroup });
  kit.addBox(0.48, 0.014, 0.22, -0.40, 0.932, 0.11, shadowBarCoreMat, { parent: crimeDeskGroup });
  // Vertical Laptop Lid at z = -0.14 (z: -0.155..-0.125, y: 0.92..1.32)
  kit.addBox(0.58, 0.40, 0.03, -0.40, 1.12, -0.14, darkObsidianTrimMat, { parent: crimeDeskGroup });

  const rogueScreenActiveTex = buildSignTex(
    "$ claude --dangerously-skip-permissions",
    "UPLOADED subjects.csv -> PUSHED 938 BUG!",
    { style: "crt_screen", accent: "#d99b38", width: 640, height: 256 }
  );
  const rogueScreenKilledTex = buildSignTex(
    "[CLAUDE CODE TUNNEL TERMINATED]",
    "EVIDENCE LOGGED // COPILOT-ONLY ENFORCED",
    { style: "crt_screen", accent: "#52b788", width: 640, height: 256 }
  );
  const rogueLaptopScreen = kit.addSign(
    0.52,
    0.32,
    -0.40,
    1.12,
    -0.08,
    0,
    "$ claude --dangerously-skip-permissions",
    "UPLOADED subjects.csv -> PUSHED 938 BUG!",
    { style: "crt_screen", accent: "#d99b38", frameless: true, thin: true, singleSided: true },
    crimeDeskGroup
  );
  rogueLaptopScreen.setTexture(rogueScreenActiveTex);

  // 2. Corporate InfoSec Directive Placard & Sticky Note Right Beside Laptop (x = +0.42)
  kit.addBox(0.64, 0.38, 0.03, 0.42, 1.11, -0.14, darkObsidianTrimMat, { parent: crimeDeskGroup });
  kit.addSign(
    0.58,
    0.32,
    0.42,
    1.11,
    -0.08,
    0,
    "CORP POLICY: ONLY COPILOT APPROVED",
    "CLAUDE CODE & OTHER AI TOOLS FORBIDDEN",
    { style: "paper_memo", frameless: true, thin: true, singleSided: true },
    crimeDeskGroup
  );
  // Yellow sticky note lying flat on right front corner of desk (y: 0.89..0.904)
  kit.addBox(0.24, 0.014, 0.22, 0.46, 0.897, 0.16, goldGlowMat, { parent: crimeDeskGroup });

  const crimeCallout = kit.attachDiegeticCallout(crimeDeskGroup, {
    icon: "alert",
    title: "LEAK ORIGIN: CLAUDE CODE",
    subtitle: "[E] INSPECT LAPTOP & MEMO",
    bg: "rgba(38, 10, 12, 0.96)",
    accent: "#f97316",
    fg: "#ffedd5",
    y: 1.72,
    scaleW: 1.32,
  });

  const rogueLaptopItem = kit.registerInteractable({
    id: "ep4_leak_laptop",
    type: "leak_laptop",
    title: "Rogue Developer Laptop (Claude Code) & Corporate Copilot Policy Memo",
    prompt: "Inspect Rogue Claude Code Laptop & Corporate AI Policy Note",
    position: new THREE.Vector3(-4.1, 1.12, -17.62),
    facingNormal: { x: 0, z: 1 },
    strictScreenView: true,
    mesh: crimeDeskGroup,
    callout: crimeCallout,
    radius: 2.55,
    visorReadout: {
      title: "DEV-LAPTOP-07 // UNAUTHORIZED CLAUDE CODE SESSION",
      badge: "PATIENT-ZERO DATA LEAK!",
      status: "Running unapproved Claude Code CLI right next to a 'Copilot-Only' security directive!",
      lines: [
        "Smoking gun of the clinical data outbreak! Walk up and press [E] to inspect the terminal & policy note.",
      ],
      hint: "Press [E] to inspect the leak source & terminate the rogue session.",
    },
  });

  // -------------------------------------------------------------------------
  // WELCH SIGNAL-VS-NOISE SANCTUM CONSOLE (x = 0, z = -19.8, y = 0)
  // -------------------------------------------------------------------------
  const consoleGroup = new THREE.Group();
  consoleGroup.position.set(0, 0, -19.8);
  kit.addBox(1.26, 0.94, 0.62, 0, 0.49, 0, darkObsidianTrimMat, { parent: consoleGroup });
  kit.addBox(1.36, 0.07, 0.7, 0, 1.015, 0, burnishedBrassMat, { parent: consoleGroup });
  const crtMat = kit.makeBasicMat({
    map: kit.resolveTex(["crtScreenGreen", "crtScreenRed"], 1, 1, "#082f1e", "#10b981"),
    color: 0xa7f3d0,
  });
  const consoleScreenMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.88, 0.46, 0.14),
    [
      darkObsidianTrimMat,
      darkObsidianTrimMat,
      darkObsidianTrimMat,
      darkObsidianTrimMat,
      crtMat,
      darkObsidianTrimMat,
    ]
  );
  consoleScreenMesh.position.set(0, 1.32, -0.14);
  consoleScreenMesh.rotation.x = -0.18;
  consoleGroup.add(consoleScreenMesh);

  const consoleCallout = kit.attachDiegeticCallout(consoleGroup, {
    icon: "gear",
    title: "WELCH 95% CI CONSOLE",
    subtitle: "[E] VERIFY t = -21.06",
    bg: "rgba(6, 26, 20, 0.95)",
    accent: "#34d399",
    fg: "#ecfdf5",
    y: 1.92,
    scaleW: 1.24,
  });
  kit.worldGroup.add(consoleGroup);
  kit.addCollider(-0.68, 0.68, 0, 1.45, -20.14, -19.46, "ep4_sanctum_console_col", true);

  kit.registerInteractable({
    id: "ep4_terminal",
    terminalId: "ep4_terminal",
    type: "terminal",
    title: "Welch 95% CI & Signal-to-Noise Core Console",
    prompt: "Operate Welch 95% CI & Signal-to-Noise Core Console",
    position: new THREE.Vector3(0, 1.15, -19.8),
    facingNormal: { x: 0, z: 1 },
    strictScreenView: true,
    mesh: consoleScreenMesh,
    callout: consoleCallout,
    radius: 2.45,
    visorReadout: {
      title: "WELCH SIGNAL-VS-NOISE CORE CONSOLE",
      badge: "PRIMARY TRIAL VERIFICATION",
      status: "Verifies n=(101, 115), diff = -1.19%, 95% CI [-1.30%, -1.08%], t = -21.06 vs -0.50% goal.",
      lines: [
        "Requires East Bay Bonferroni 0.0025 Multiple-Testing Seal & Rogue Laptop inspection before final sign-off!",
      ],
      hint: "Press [E] to operate the Core Console.",
    },
  });

  // -------------------------------------------------------------------------
  // SANCTUM EXIT GATE (z = -21.2) & ACT I EXECUTIVE TRAM ALCOVE (z: -21.4..-25.0)
  // -------------------------------------------------------------------------
  kit.addBox(6.4, 4.5, 0.4, -5.3, 2.25, -21.2, sanctumWallMat, {
    collide: true,
    colliderId: "z4_exit_wall_west",
  });
  kit.addBox(6.08, 4.5, 0.4, 5.14, 2.25, -21.2, sanctumWallMat, {
    collide: true,
    colliderId: "z4_exit_wall_east",
  });
  kit.addBox(4.12, 1.54, 0.4, 0, 3.73, -21.2, sanctumWallMat, {
    collide: true,
    colliderId: "z4_exit_lintel",
  });

  const sanctumExitCollider = kit.addCollider(
    -2.14,
    2.14,
    -0.2,
    2.96,
    -21.42,
    -20.98,
    "sanctum_exit_door",
    true
  );

  // Double Brass Blast Doors mounted 0.07m proud at z = -20.86 (zero wall overlap when sliding!)
  const exitDoorLeft = kit.addBox(2.04, 2.88, 0.14, -1.06, 1.46, -20.86, burnishedBrassMat, {
    name: "sanctum_exit_door_left",
  });
  const exitDoorRight = kit.addBox(2.04, 2.88, 0.14, 1.06, 1.46, -20.86, burnishedBrassMat, {
    name: "sanctum_exit_door_right",
  });

  const sanctumSealLockedTex = buildSignTex(
    "CORE SEAL: VERIFY WEST COHORT & EAST 0.0025 FILTER",
    "CLEAR BOTH GALLERIES BEFORE OPERATING CORE CONSOLE",
    { style: "led_matrix", accent: "#d99b38", width: 960, height: 256 }
  );
  const sanctumSealReadyTex = buildSignTex(
    "WEST COHORT & BONFERRONI 0.0025 VERIFIED",
    "INSPECT ROGUE LAPTOP & COMPLETE WELCH 95% CI SIGN-OFF",
    { style: "led_matrix", accent: "#52b788", width: 960, height: 256 }
  );
  const sanctumTramOpenTex = buildSignTex(
    "DEEP CLINICAL CORE VERIFIED – B5 TRAM UNLOCKED ↓",
    "STEP INSIDE & PULL EXTRACTION LEVER",
    { style: "led_matrix", accent: "#52b788", width: 960, height: 256 }
  );

  const sanctumGateSign = kit.addSign(
    4.3,
    0.58,
    0,
    3.44,
    -20.91,
    0,
    "CORE SEAL: VERIFY WEST COHORT & EAST 0.0025 FILTER",
    "CLEAR BOTH GALLERIES BEFORE OPERATING CORE CONSOLE",
    { style: "led_matrix", accent: "#d99b38", noHood: true }
  );
  sanctumGateSign.setTexture(sanctumSealLockedTex);

  // Tram Extraction Chamber (x: -3.2..3.2, z: -25.0..-21.03)
  kit.addBox(6.36, 0.3, 3.95, 0, -0.15, -23.005, obsidianFloorMat, { name: "z4_tram_floor" });
  kit.addBox(6.36, 0.3, 3.54, 0, 4.35, -23.21, vaultedCeilMat, { name: "z4_tram_ceiling" });
  kit.addBox(0.5, 4.5, 3.96, -3.45, 2.25, -23.42, sanctumWallMat, {
    collide: true,
    colliderId: "z4_tram_west",
  });
  kit.addBox(0.5, 4.5, 3.96, 3.45, 2.25, -23.42, sanctumWallMat, {
    collide: true,
    colliderId: "z4_tram_east",
  });
  kit.addBox(6.36, 4.5, 0.5, 0, 2.25, -25.25, sanctumWallMat, {
    collide: true,
    colliderId: "z4_tram_north",
  });

  kit.addSign(
    3.8,
    0.66,
    0,
    2.45,
    -24.91,
    0,
    "DEEP LAB FREIGHT TRAM // SUB-LEVEL B4",
    "TREATMENT SIGNAL VERIFIED (-1.19%, 95% CI [-1.30%, -1.08%])",
    { style: "exit_lightbox", noHood: true }
  );

  // Act I Executive Tram Extraction Lever (x = 0, z = -24.0, y = 1.15)
  const tramLeverGroup = new THREE.Group();
  tramLeverGroup.position.set(0, 0, -24.0);
  kit.addBox(0.5, 1.04, 0.44, 0, 0.54, 0, darkObsidianTrimMat, { parent: tramLeverGroup });
  kit.addBox(0.58, 0.06, 0.52, 0, 1.11, 0, burnishedBrassMat, { parent: tramLeverGroup });
  kit.addBox(0.06, 0.34, 0.06, 0, 1.33, 0.08, burnishedBrassMat, {
    parent: tramLeverGroup,
    rotX: 0.42,
  });
  kit.addBox(0.3, 0.08, 0.08, 0, 1.48, 0.2, emeraldGlowMat, { parent: tramLeverGroup });

  const tramCallout = kit.attachDiegeticCallout(tramLeverGroup, {
    icon: "checked",
    title: "DEEP LAB TRAM LEVER",
    subtitle: "[E] COMPLETE ACT I",
    bg: "rgba(5, 28, 19, 0.95)",
    accent: "#10b981",
    fg: "#ecfdf5",
    y: 1.92,
    scaleW: 1.22,
  });
  kit.worldGroup.add(tramLeverGroup);
  kit.addCollider(-0.32, 0.32, 0, 1.35, -24.28, -23.72, "ep4_tram_stanchion_col", true);

  const elevatorLeverItem = kit.registerInteractable({
    id: "ep4_elevator_lever",
    type: "elevator_lever",
    title: "Deep Lab Freight Tram Extraction Lever",
    prompt: "Pull Lever – Complete Sub-Level B4 Deep Lab",
    position: new THREE.Vector3(0, 1.15, -24.0),
    mesh: tramLeverGroup,
    callout: tramCallout,
    radius: 2.5,
    enabled: true,
  });

  // =========================================================================
  // ENEMIES & UNINFECTED SURVIVOR (SUBJ-003)
  // =========================================================================
  const enemySpawns = [
    {
      id: "ep4_stalker_west",
      kind: "stalker",
      title: "B4 Lab Dropout Stalker",
      x: -15.6,
      z: -0.4,
      yaw: 0.35,
      zoneId: ZONE_2.id,
      patrolA: new THREE.Vector3(-16.9, 0, -0.6),
      patrolB: new THREE.Vector3(-14.0, 0, 1.6),
      readout: {
        title: "B4 LAB STALKER (HOSTILE)",
        badge: "INFECTED HOSTILE",
        status: "Confirmed infected – shoot nearby Cryo Tank (-15.2, 1.5) or aim for 1-dart headshot!",
        lines: [
          "Confirmed infected hostile! Keep fire clear of uninfected Drug responder SUBJ-003 nearby.",
        ],
        hint: "Shoot head or rupture Cryo Tank + [F] Kick.",
      },
    },
    {
      id: "ep4_stalker_east",
      kind: "stalker",
      title: "Biomarker Noise Stalker",
      x: 16.0,
      z: -0.5,
      yaw: -0.4,
      zoneId: ZONE_3.id,
      patrolA: new THREE.Vector3(14.0, 0, -0.5),
      patrolB: new THREE.Vector3(17.6, 0, -0.6),
      readout: {
        title: "BIOMARKER NOISE STALKER (HOSTILE)",
        badge: "INFECTED HOSTILE",
        status: "False-positive predator guarding the Bonferroni 0.0025 Cutoff Lever!",
        lines: [
          "Confirmed infected! Aim for head (1-dart sedation) or press [F] to kick back.",
        ],
        hint: "Shoot head or press [F] to kick.",
      },
    },
    {
      id: "ep4_brute_sanctum",
      kind: "brute",
      title: "Core Confounder Brute",
      x: -1.8,
      z: -15.0,
      yaw: 0.12,
      zoneId: ZONE_4.id,
      stampSlot: 3,
      patrolA: new THREE.Vector3(-2.6, 0, -14.6),
      patrolB: new THREE.Vector3(1.4, 0, -15.8),
      readout: {
        title: "SITE-D CONFOUNDER BRUTE (HOSTILE)",
        badge: "HEAVY INFECTED HOSTILE",
        status: "Imbalanced Site-D baseline (24 Drug / 36 Placebo, Day-0 HbA1c 8.89%). Shoot Cryo Tank!",
        lines: [
          "Heavy Lab Brute – rupture the Cryo Tank (x=1.8, z=-14.2) to freeze, then [F] shatter!",
        ],
        hint: "Shoot nearby Cryo Tank, then press [F] Kick!",
      },
    },
  ];

  const survivorSpawns = [
    {
      id: "SUBJ-003",
      siteId: "SiteA",
      x: -18.0,
      z: 5.5,
      yaw: 0.68,
      prompt: "Rescue Patient SUBJ-003 (+4 Darts, +1 Med-Gel)",
      dartsReward: 4,
      medGelReward: 1,
      stampSlot: 4,
      stampId: 4,
      rescueTitle: "SUBJ-003 RESCUED – -1.21% DRUG RESPONDER VERIFIED",
      rescueMessage:
        "SUBJ-003 RESCUED! True -1.21% Drug responder verified; 24 missing Week-24 rows audited for MNAR dropout! (+4 Darts, +1 Med-Gel)",
      rescueNote:
        "SUBJ-003 (SiteA, Drug group): Day0 7.34% -> Week24 6.13% (change = -1.21%) – true clinical responder verified alongside 24 missing Week-24 rows!",
      readout: {
        title: "PATIENT SUBJ-003 (UNINFECTED DRUG RESPONDER)",
        badge: "SAFE – DO NOT SHOOT",
        status: "SiteA, Drug group: Day0 7.34% -> Week24 6.13% (change = -1.21%)! Press [E] to rescue.",
        lines: [
          "Real Treatment responder (SiteA, Drug group: Day0 7.34% -> Week24 6.13%, change = -1.21%)! Walk up and press [E] to rescue.",
        ],
        hint: "Walk close and press [E] to rescue (+4 Darts, +1 Med-Gel).",
      },
    },
  ];

  // =========================================================================
  // SPATIAL & COLLISION HELPERS
  // =========================================================================
  function getFloorHeightAt(_x, _z) {
    return 0.0;
  }

  function getLocalCeilingHeight(x, z) {
    if (z >= 14.0) return 4.15;
    if (z > -3.0 && (x <= -11.0 || x >= 11.0)) return 3.75;
    if (z <= -5.0) return 4.15;
    return 4.75;
  }

  function getZoneAt(x, z) {
    if (z >= 14.0) return ZONE_0;
    if (z > -3.0 && x <= -11.0) return ZONE_2;
    if (z > -3.0 && x >= 11.0) return ZONE_3;
    if (z <= -5.0) return ZONE_4;
    return ZONE_1;
  }

  const { resolveMovement } = kit.buildSlidingCollisionHelpers(getFloorHeightAt);

  // =========================================================================
  // INTERACTIONS, 3-SEAL CONDUIT SYNC & ANIMATION
  // =========================================================================
  function unlockStampViaHelpers(helpers, slot, shortText) {
    if (typeof helpers?.unlockConceptStamp === "function") {
      helpers.unlockConceptStamp(slot, shortText);
    } else if (typeof helpers?.unlockStamp === "function") {
      helpers.unlockStamp(slot, shortText);
    }
  }

  function refreshConduitsAndBridgeBoard() {
    centerConduitMat.color.setHex(shadowsAligned ? 0x10b981 : 0xf43f5e);
    centerSealCrystalMat.color.setHex(shadowsAligned ? 0x10b981 : 0xf43f5e);

    westConduitMat.color.setHex(westAuditLocked ? 0x10b981 : 0xf59e0b);
    westSealCrystalMat.color.setHex(westAuditLocked ? 0x10b981 : 0xf59e0b);
    siteDSkewDrugMat.color.setHex(westAuditLocked ? 0x10b981 : 0xf43f5e);
    siteDSkewPlacMat.color.setHex(westAuditLocked ? 0x38bdf8 : 0xf59e0b);

    eastConduitMat.color.setHex(
      bonferroniLocked ? 0x10b981 : bonferroniArmed ? 0x38bdf8 : phackExposed ? 0xf43f5e : 0xf59e0b
    );
    eastSealCrystalMat.color.setHex(
      bonferroniLocked ? 0x10b981 : bonferroniArmed ? 0x38bdf8 : phackExposed ? 0xf43f5e : 0xf59e0b
    );

    const sealsCount =
      (shadowsAligned ? 1 : 0) + (westAuditLocked ? 1 : 0) + (bonferroniLocked ? 1 : 0);
    bridgeMasterSign.setTexture(bridgeMasterTextures[sealsCount]);
  }

  function syncSanctumBridgeState(helpers = null) {
    refreshConduitsAndBridgeBoard();
    if (!checkSanctumReady()) return false;
    if (chasmCollider.enabled) {
      chasmCollider.enabled = false;
      muralStatusSign.setTexture(muralTierTextures[4]);
      muralStatusSign.setMeta(
        "LOCKED: -1.19% [-1.30%, -1.08%]",
        "ALL 3 SEALS GREEN // LAB BRIDGE OPEN ↓",
        "",
        "#52b788"
      );
      if (!primaryConsoleSolved) {
        sanctumGateSign.setTexture(sanctumSealReadyTex);
      }
      helpers?.audio?.playDoorSlide?.();
    }
    return true;
  }

  function lockBonferroniFilter(helpers = {}) {
    if (bonferroniLocked) return false;
    bonferroniLocked = true;
    bonferroniArmed = true;
    phackExposed = true;
    biomarkerBoardSign.setTexture(biomarkerBonferroniTex);
    phackButtonMat.color.setHex(0x475569);
    bonfHandleMat.color.setHex(0x10b981);
    markerNoiseMat.color.setHex(0x334155);
    markerM07Mat.color.setHex(0x10b981);
    bonfWallLaserMat.color.setHex(0x22d3ee);
    eastTrapLight.color.setHex(0x10b981);
    eastTrapLight.intensity = 2.8;

    phackCallout.updateLabel({
      icon: "checked",
      title: "SEAL 3: M07 BLOCKED",
      subtitle: "BONFERRONI 0.0025 ACTIVE",
      bg: "rgba(5, 28, 19, 0.95)",
      accent: "#10b981",
      fg: "#ecfdf5",
    });
    bonfCallout.updateLabel({
      icon: "checked",
      title: "0.0025 LEVER ENGAGED",
      subtitle: "EAST CONDUIT POWERED",
      bg: "rgba(5, 28, 19, 0.95)",
      accent: "#10b981",
      fg: "#ecfdf5",
    });
    bonferroniLeverItem.prompt = "Bonferroni α/20 = 0.0025 Engaged (Fake Hit M07 Blocked)";

    helpers.audio?.playLockSnap?.();
    helpers.audio?.playHackSuccess?.();
    helpers.flashScreen?.("heal-flash");
    unlockStampViaHelpers(
      helpers,
      3,
      "20 tests = 64% False-Alarm Risk; Bonferroni 0.05/20 = 0.0025 blocks fake M07"
    );

    const sanctumNowReady = syncSanctumBridgeState(helpers);
    const sealsAfterEast = (shadowsAligned ? 1 : 0) + (westAuditLocked ? 1 : 0) + 1;
    helpers.showPickupShowcase?.({
      icon: "checked",
      kicker: sanctumNowReady
        ? "ALL 3 BRIDGE SEALS GREEN – NORTH BRIDGE LOWERED!"
        : `BRIDGE SEAL ${sealsAfterEast}/3 UNLOCKED – EAST 0.0025 FILTER LOCKED!`,
      title: "Fake Biomarker M07 (p = 0.031) Blocked by Bonferroni 0.0025",
      rule: sanctumNowReady
        ? "<strong>Next:</strong> Cross the lowered <strong>North Containment Bridge</strong> to inspect the Rogue Laptop &amp; Core Console!"
        : "<strong>Next:</strong> Power the remaining glowing floor conduits to lower the North Bridge!",
      accent: "#22c55e",
    });
    helpers.showSubtitle?.(
      sanctumNowReady
        ? "<strong>East Bridge Seal #3 Powered!</strong> All 3 conduits green &ndash; <strong>North Core Drawbridge Lowered!</strong>"
        : "<strong>East Bridge Seal #3 Powered!</strong> Bonferroni <code>0.0025</code> laser swept across the wall and blocked fake hit M07!",
      "stamp",
      5200
    );
    helpers.updateHud?.();
    helpers.triggerNavigator?.(true, 3.8);
    return true;
  }

  function onKojimaPHackDisarmed(helpers = {}) {
    if (bonferroniLocked) return;
    phackExposed = true;
    bonferroniArmed = true;
    phackButtonMat.color.setHex(0x475569);
    bonfHandleMat.color.setHex(0x38bdf8);
    phackCallout.updateLabel({
      icon: "checked",
      title: "P-HACK AUDIT PASSED",
      subtitle: "PULL 0.0025 LEVER BESIDE WALL →",
      bg: "rgba(6, 26, 36, 0.95)",
      accent: "#38bdf8",
      fg: "#e0f2fe",
    });
    bonfCallout.updateLabel({
      icon: "valve",
      title: "BONFERRONI 0.0025 LEVER",
      subtitle: "[E] PULL LEVER TO BLOCK M07",
      bg: "rgba(6, 26, 36, 0.95)",
      accent: "#22d3ee",
      fg: "#ecfeff",
    });
    bonferroniLeverItem.prompt = "Pull Bonferroni α/20 = 0.0025 Lever (Block Fake Hit M07)";
    refreshConduitsAndBridgeBoard();
    helpers.audio?.playLockSnap?.();
    helpers.showSubtitle?.(
      "<strong>Bonferroni Lever Unlocked!</strong> Walk over to the glowing <strong>0.0025 Lever</strong> beside the 20-Marker Wall and press <kbd>E</kbd> to pull it!",
      "stamp",
      5400
    );
    helpers.updateHud?.();
  }

  function consumePendingCutscene() {
    return null;
  }

  function getObjectiveState(player, state) {
    const px = Number.isFinite(player?.x) ? player.x : 0;
    const pz = Number.isFinite(player?.z) ? player.z : 19.0;
    const solvedPrimary = Boolean(
      primaryConsoleSolved || state?.routerSolved || state?.primaryConsoleSolved
    );

    if (solvedPrimary) {
      return {
        step: 5,
        title: "Pull the Deep Lab Freight Tram Lever to complete Sub-Level B4",
        wayfinderLabel: "EXTRACTION TRAM",
        x: 0.0,
        y: 1.4,
        z: -24.0,
        hudBadgeText: "95% CI [-1.30%, -1.08%] VERIFIED",
        hudBadgeOk: true,
      };
    }

    if (checkSanctumReady()) {
      if (pz > -5.2) {
        return {
          step: 4,
          title: "Cross the lowered Containment Bridge into the North Core",
          wayfinderLabel: "LAB BRIDGE",
          x: 0.0,
          y: 1.4,
          z: -5.8,
          hudBadgeText: "BRIDGE OPEN // SEALS 3/3",
          hudBadgeOk: true,
        };
      }
      if (!leakInvestigated) {
        return {
          step: 4,
          title: "Inspect the Rogue Developer Laptop (DEV-LAPTOP-07) on the left desk",
          wayfinderLabel: "LEAK LAPTOP",
          x: -4.1,
          y: 1.35,
          z: -17.4,
          hudBadgeText: "TRACE PATIENT-ZERO LEAK",
          hudBadgeOk: false,
        };
      }
      return {
        step: 4,
        title: "Operate the Welch 95% CI Core Console for final trial sign-off",
        wayfinderLabel: "LAB CONSOLE",
        x: 0.0,
        y: 1.4,
        z: -19.8,
        hudBadgeText: "LEAK TRACED // READY",
        hudBadgeOk: true,
      };
    }

    if (pz > 14.3) {
      return {
        step: 1,
        title: "Step into the B4 Verification Atrium ahead (3 Bridge Seals)",
        wayfinderLabel: "ATRIUM",
        x: 0.0,
        y: 1.65,
        z: 13.6,
        hudBadgeText: "SEALS 0/3 · BRIDGE UP",
        hudBadgeOk: false,
      };
    }

    const sealsDone =
      (shadowsAligned ? 1 : 0) + (westAuditLocked ? 1 : 0) + (bonferroniLocked ? 1 : 0);

    if (!shadowsAligned) {
      let alignedCount = 0;
      let nextWheel = WHEEL_SPECS[0];
      for (let i = 0; i < WHEEL_SPECS.length; i++) {
        if (wheelIndices[i] === WHEEL_SPECS[i].targetIndex) alignedCount += 1;
      }
      if (wheelIndices[0] !== WHEEL_SPECS[0].targetIndex) nextWheel = WHEEL_SPECS[0];
      else if (wheelIndices[1] !== WHEEL_SPECS[1].targetIndex) nextWheel = WHEEL_SPECS[1];
      else nextWheel = WHEEL_SPECS[2];

      return {
        step: 2,
        title: `Step 1/5 (Center Hall): Focus 3-Stage 95% CI Projector (${alignedCount}/3 stages)`,
        wayfinderLabel: nextWheel.shortName.toUpperCase(),
        x: nextWheel.x,
        y: 1.35,
        z: nextWheel.z,
        hudBadgeText: `BRIDGE SEALS ${sealsDone}/3`,
        hudBadgeOk: false,
      };
    }

    if (!westAuditLocked) {
      return {
        step: 3,
        title: "Step 2/5 (West Ward): Audit Clinic-D Day-0 Imbalance & 19 Dropouts [E]",
        wayfinderLabel: "WEST AUDIT",
        x: -18.6,
        y: 1.35,
        z: 3.2,
        hudBadgeText: `BRIDGE SEALS ${sealsDone}/3`,
        hudBadgeOk: false,
      };
    }

    return {
      step: 3,
      title: bonferroniArmed
        ? "Step 3/5 (East Bay): Pull the unlocked Bonferroni 0.0025 Lever [E]"
        : "Step 3/5 (East Bay): Disarm the Golden 20-Marker Scanner [E]",
      wayfinderLabel: bonferroniArmed ? "0.0025 LEVER" : "20-MARKER SCAN",
      x: bonferroniArmed ? 18.2 : 16.5,
      y: 1.35,
      z: bonferroniArmed ? 1.2 : 5.2,
      hudBadgeText: `BRIDGE SEALS ${sealsDone}/3`,
      hudBadgeOk: false,
    };
  }

  // Live SVG Clinical Forest-Plot & t = Signal / Noise Scope for the 3-Stage Central Projector!
  function renderLiveForestPlotHtml() {
    let ac = 0;
    for (let k = 0; k < 3; k++) {
      if (wheelIndices[k] === WHEEL_SPECS[k].targetIndex) ac += 1;
    }
    const uOk = wheelIndices[0] === WHEEL_SPECS[0].targetIndex;
    const pOk = wheelIndices[1] === WHEEL_SPECS[1].targetIndex;
    const cOk = wheelIndices[2] === WHEEL_SPECS[2].targetIndex;

    let est = 0.10;
    let low = -1.85;
    let high = 2.05;
    let seTxt = "1.12%";
    let tTxt = "+0.09 (p = 0.93)";
    let caption = "RAW MIXED NOISE: European mmol/mol inflates noise 10x -> hides drug!";
    let barColor = "#fb7185";
    let hideBar = false;

    if (!uOk) {
      if (wheelIndices[0] === 1) {
        est = -0.82; low = -1.42; high = -0.22; seTxt = "0.31%"; tTxt = "BIASED (SiteC deleted)";
        caption = "SELECTION BIAS: Deleting >10 wiped out 100% of European Clinic C!";
      } else if (wheelIndices[0] === 3) {
        est = -0.18; low = -0.95; high = 0.59; seTxt = "0.39%"; tTxt = "-0.46 (log-distorted)";
        caption = "INVALID SCALE: Log-squashing mixed units destroys clinical % meaning.";
      }
    } else if (!pOk) {
      if (wheelIndices[1] === 0) {
        est = -0.58; low = -0.76; high = -0.40; seTxt = "0.09% (FAKE n=924)"; tTxt = "INVALID CLUSTERING";
        caption = "PSEUDO-REPLICATION: Pooling Day 0 + Week 24 visits treats 1 person as 4 strangers!";
        barColor = "#fbbf24";
      } else if (wheelIndices[1] === 2) {
        est = -1.44; low = -1.78; high = -1.10; seTxt = "0.17% (SiteA only)"; tTxt = "CHERRY-PICKED";
        caption = "CHERRY-PICKING: Dropping Sites B, C, D invalidates randomized comparison.";
        barColor = "#fbbf24";
      } else {
        est = -0.34; low = -0.52; high = -0.16; seTxt = "0.09%"; tTxt = "POST-DOSE BIAS";
        caption = "POST-DOSE BASELINE: Subtracting Week 12 erases early healing!";
        barColor = "#fbbf24";
      }
    } else if (!cOk) {
      if (wheelIndices[2] === 0) {
        hideBar = true;
        seTxt = "0.056%";
        tTxt = "p < 0.001 (Effect Hidden!)";
        caption = "BARE P-VALUE TRAP: Doctors cannot tell if HbA1c dropped -0.05% or -1.19%!";
        barColor = "#fbbf24";
      } else if (wheelIndices[2] === 1) {
        est = -1.19; low = -1.60; high = -0.78; seTxt = "SD = 0.41% (Not SE!)"; tTxt = "SD != SE MIX-UP";
        caption = "SD vs SE: Plotted individual patient spread (±0.41%) instead of group 95% CI!";
        barColor = "#fbbf24";
      } else if (wheelIndices[2] === 2) {
        est = -0.95; low = -1.62; high = -0.28; seTxt = "0.34% (n = 20)"; tTxt = "-2.79 (Overlaps -0.50%!)";
        caption = "UNDERPOWERED n=20 PILOT: Wide 95% CI overlaps the -0.50% clinical goal!";
        barColor = "#fbbf24";
      }
    } else {
      est = -1.19;
      low = -1.30;
      high = -1.08;
      seTxt = "0.056%";
      tTxt = "-21.06 (p < 0.001)";
      caption = "SEAL 1 VERIFIED: Entire 95% CI [-1.30%, -1.08%] beats -0.50% clinical goal by >2x!";
      barColor = "#34d399";
    }

    // Map HbA1c % scale [-1.80% .. +0.80%] -> SVG X [26 .. 422]
    const mapX = (v) => Math.round(26 + ((Math.max(-1.8, Math.min(0.8, v)) + 1.8) / 2.6) * 396);
    const xZero = mapX(0.0);
    const xGoal = mapX(-0.5);
    const xTargL = mapX(-1.30);
    const xTargR = mapX(-1.08);
    const xLow = mapX(low);
    const xHigh = mapX(high);
    const xEst = mapX(est);

    return `
      <div class="term-viz-plot">
        <div class="term-viz-topline">
          <span>&gt;&gt;&gt; scipy.stats.ttest_ind &middot; SE = ${escapeHtml(seTxt)}</span>
          <strong style="color:${ac === 3 ? "#4ade80" : "#fbbf24"}">t = ${escapeHtml(tTxt)}</strong>
        </div>
        <svg viewBox="0 0 448 76" style="width:100%;height:auto;display:block" aria-label="Clinical Forest Plot">
          <rect x="${xTargL}" y="14" width="${Math.max(8, xTargR - xTargL)}" height="32" rx="3" fill="rgba(250, 204, 21, 0.14)" stroke="#facc15" stroke-width="1.2" stroke-dasharray="3,2"/>
          <text x="${Math.round((xTargL + xTargR) * 0.5)}" y="10" text-anchor="middle" fill="#fde047" font-size="8.5" font-family="monospace" font-weight="700">TARGET [-1.30,-1.08]</text>
          <line x1="${xGoal}" y1="12" x2="${xGoal}" y2="52" stroke="#10b981" stroke-width="1.5" stroke-dasharray="4,3"/>
          <text x="${xGoal}" y="64" text-anchor="middle" fill="#34d399" font-size="8.5" font-family="monospace">-0.50% Goal</text>
          <line x1="${xZero}" y1="12" x2="${xZero}" y2="52" stroke="#f43f5e" stroke-width="1.5"/>
          <text x="${xZero}" y="64" text-anchor="middle" fill="#fda4af" font-size="8.5" font-family="monospace">0.0% (H0)</text>
          <line x1="20" y1="52" x2="428" y2="52" stroke="#262e3d" stroke-width="1"/>
          ${
            hideBar
              ? `<text x="224" y="34" text-anchor="middle" fill="#fbbf24" font-size="10.5" font-family="monospace" font-weight="700">[ EFFECT &amp; 95% CI HIDDEN &ndash; ONLY p &lt; 0.001 ]</text>`
              : `
                <line x1="${xLow}" y1="30" x2="${xHigh}" y2="30" stroke="${barColor}" stroke-width="4" stroke-linecap="round"/>
                <line x1="${xLow}" y1="22" x2="${xLow}" y2="38" stroke="${barColor}" stroke-width="2"/>
                <line x1="${xHigh}" y1="22" x2="${xHigh}" y2="38" stroke="${barColor}" stroke-width="2"/>
                <polygon points="${xEst},21 ${xEst + 6},30 ${xEst},39 ${xEst - 6},30" fill="#ffffff" stroke="${barColor}" stroke-width="2"/>
              `
          }
        </svg>
        <div class="term-viz-caption" style="color:${ac === 3 ? "#86efac" : "#94a3b8"}">${escapeHtml(caption)}</div>
      </div>
    `;
  }

  function openProjectorStageModal(stageIdx, helpers = {}) {
    const rec = wheelRecords[stageIdx];
    if (!rec || typeof helpers.openMechanismModal !== "function") return;

    const applyWheelNotch = (pickedNotch) => {
      wheelIndices[stageIdx] = pickedNotch;
      const opt = rec.spec.options[pickedNotch];
      const isThisWheelAligned = pickedNotch === rec.spec.targetIndex;

      if (rec.statusLedMat) {
        rec.statusLedMat.color.setHex(isThisWheelAligned ? 0x10b981 : 0xf59e0b);
      }
      rec.interactItem.title = `${rec.spec.shortName} (${opt.label})`;
      rec.interactItem.prompt = isThisWheelAligned
        ? `${rec.spec.shortName} ✓ Locked (${opt.dialTitle})`
        : `Calibrate ${rec.spec.shortName}`;
      rec.interactItem.visorReadout.status = `Current setting – ${opt.label}`;
      rec.callout.updateLabel({
        icon: isThisWheelAligned ? "checked" : "wheel",
        title: isThisWheelAligned ? `${rec.spec.shortName} ✓` : rec.spec.shortName,
        subtitle: isThisWheelAligned ? "LOCKED" : rec.spec.calloutSub || "[E] CALIBRATE",
        bg: isThisWheelAligned ? "rgba(6, 28, 20, 0.95)" : "rgba(24, 16, 6, 0.94)",
        accent: isThisWheelAligned ? "#34d399" : "#fbbf24",
        fg: "#fef3c7",
      });

      helpers.audio?.playGearTurn?.();
      if (isThisWheelAligned) {
        helpers.audio?.playLockSnap?.();
      }

      const alignedCount = recomputeShadowProjection();
      const tierLabels = [
        ["PROJECTED: +0.10% (p = 0.93)", "0/3 STAGES – BURIED IN NOISE!", "#d64045"],
        ["PROJECTED: PARTIAL CONVERGENCE", "1/3 PROJECTOR STAGES LOCKED", "#d99b38"],
        ["PROJECTED: NEAR TARGET FRAME", "2/3 PROJECTOR STAGES LOCKED", "#d99b38"],
        ["SEAL 1 GREEN: [-1.30%, -1.08%]", "UNLOCK WEST & EAST CONDUITS FOR BRIDGE!", "#52b788"],
      ][alignedCount];
      if (tierLabels) {
        muralStatusSign.setMeta(tierLabels[0], tierLabels[1], "", tierLabels[2]);
      }

      if (alignedCount === 3 && !shadowsAligned) {
        shadowsAligned = true;
        laserBeamMat.color.setHex(0xfacc15);
        laserBeamMat.opacity = 0.86;
        laserBeamLight.intensity = 3.9;

        const bridgeNowOpen = syncSanctumBridgeState(helpers);
        helpers.audio?.playSecretChime?.();
        helpers.flashScreen?.("heal-flash");
        helpers.triggerCameraShake?.(0.22, 0.036);
        unlockStampViaHelpers(
          helpers,
          2,
          "Treatment Welch 95% CI [-1.30%, -1.08%] (t = -21.06) clears -0.50% goal"
        );
        helpers.showPickupShowcase?.({
          icon: "checked",
          kicker: bridgeNowOpen
            ? "ALL 3 BRIDGE SEALS GREEN – DRAWBRIDGE EXTENDING!"
            : "BRIDGE SEAL 1/3 UNLOCKED – CENTER CONDUIT GREEN!",
          title: "True Drug Effect: -1.19% (95% CI [-1.30%, -1.08%], t = -21.06)",
          rule: "<strong>Next:</strong> Follow the <strong>West</strong> &amp; <strong>East</strong> glowing floor conduits to power the remaining 2 Bridge Seals!",
          accent: "#22c55e",
        });
        helpers.showSubtitle?.(
          bridgeNowOpen
            ? "<strong>All 3 Bridge Seals Powered!</strong> North Core Drawbridge Extending!"
            : "<strong>Center Bridge Seal #1 Powered (-1.19%, 95% CI [-1.30%, -1.08%])!</strong> Follow the <strong>West</strong> &amp; <strong>East</strong> floor conduits to lower the bridge!",
          "stamp",
          5600
        );
      } else {
        refreshConduitsAndBridgeBoard();
        if (isThisWheelAligned) {
          helpers.triggerNavigator?.(true, 3.6);
        }
      }
      helpers.updateHud?.();
    };

    helpers.openMechanismModal({
      toolBadge: `SCIPY · PROJECTOR WHEEL ${stageIdx + 1}/3`,
      kicker: rec.spec.modalKicker,
      title: rec.spec.modalTitle,
      problemHtml: rec.spec.problemHtml,
      optionsHeader: `CALIBRATE ${rec.spec.shortName.toUpperCase()} (KEYS 1–4 OR CLICK)`,
      getTelemetryHtml: () => renderLiveForestPlotHtml(),
      selectedIndex: wheelIndices[stageIdx],
      alreadySolved: wheelIndices[stageIdx] === rec.spec.targetIndex,
      confirmLabel: shadowsAligned ? "SEAL 1 VERIFIED [Enter]" : `LOCK WHEEL ${stageIdx + 1} [Enter]`,
      options: rec.spec.options,
      onSelect: (pickedIdx) => {
        applyWheelNotch(pickedIdx);
      },
    });
  }

  function handleWorldInteract(item, helpers = {}) {
    if (!item) return false;

    // 1. 3-Stage Efficacy Projector Wheels – Interactive Forest-Plot Workbench
    if (item.type === "shadow_wheel") {
      const idx = wheelRecords.findIndex((r) => r.spec.id === item.id);
      if (idx < 0) return false;
      if (typeof helpers.openMechanismModal === "function") {
        openProjectorStageModal(idx, helpers);
      } else {
        wheelIndices[idx] = (wheelIndices[idx] + 1) % 4;
        recomputeShadowProjection();
      }
      return true;
    }

    // 1B. West Ward Cohort Dropouts & Site-D Baseline Audit (`ep4_west_audit`)
    if (item.type === "west_audit" || item.id === "ep4_west_audit") {
      if (!shadowsAligned) {
        helpers.audio?.playHackError?.();
        helpers.triggerNavigator?.(false, 4.2);
        helpers.showSubtitle?.(
          "<strong>Step 1 First:</strong> Focus the Center Hall 3-Stage 95% CI Projector &ndash; follow the cyan <kbd>Q</kbd> Path!",
          "warn",
          4600
        );
        return true;
      }
      const applyWestAuditLock = () => {
        if (!westAuditLocked) {
          westAuditLocked = true;
          westAuditLedMat.color.setHex(0x10b981);
          westAuditCallout.updateLabel({
            icon: "checked",
            title: "SEAL 2: COHORT VERIFIED",
            subtitle: "WEST CONDUIT GREEN",
            bg: "rgba(5, 28, 19, 0.95)",
            accent: "#10b981",
            fg: "#ecfdf5",
          });
          westAuditItem.prompt = "West Cohort Seal #2 Verified (Pre-Dose Day-0 + MNAR Check)";
          helpers.audio?.playLockSnap?.();
          helpers.flashScreen?.("heal-flash");
          unlockStampViaHelpers(
            helpers,
            4,
            "Pre-dose Day-0 covariate adjustment + MNAR sensitivity check on 19 dropouts"
          );
          const bridgeOpen = syncSanctumBridgeState(helpers);
          const sealsAfterWest = (shadowsAligned ? 1 : 0) + 1 + (bonferroniLocked ? 1 : 0);
          helpers.showPickupShowcase?.({
            icon: "checked",
            kicker: bridgeOpen
              ? "ALL 3 BRIDGE SEALS GREEN – NORTH BRIDGE LOWERED!"
              : `BRIDGE SEAL ${sealsAfterWest}/3 UNLOCKED – WEST CONDUIT GREEN!`,
            title: "Clinic D Balanced on Pre-Dose Day 0 + 19 Dropouts Flagged",
            rule: bridgeOpen
              ? "<strong>Next:</strong> Cross the lowered <strong>North Containment Bridge</strong> into the Deep Clinical Core!"
              : "<strong>Next:</strong> Follow the <strong>East</strong> floor conduit to disarm the 20-Marker P-Hack Scanner &amp; pull the 0.0025 Lever!",
            accent: "#22c55e",
          });
          helpers.showSubtitle?.(
            bridgeOpen
              ? "<strong>West Bridge Seal #2 Powered!</strong> All 3 conduits green &ndash; <strong>North Core Drawbridge Lowering!</strong>"
              : "<strong>West Bridge Seal #2 Powered!</strong> Pre-dose Day-0 baseline &amp; 19-dropout <code>MNAR</code> check locked (rescue <strong>SUBJ-003</strong> nearby)!",
            "stamp",
            5000
          );
          helpers.updateHud?.();
          helpers.triggerNavigator?.(true, 3.8);
        }
      };

      if (typeof helpers.openMechanismModal === "function") {
        helpers.openMechanismModal({
          toolBadge: "statsmodels · cohort audit",
          kicker: "SEAL 2/3 · WEST WARD",
          title: "Balance Clinic D's sicker Day-0 baseline & audit 24 missing Week-24 labs",
          problemHtml:
            "Clinic D started sicker on Day 0 (8.89%) and got 36 Placebo vs 24 Treatment – adjust ONLY for pre-treatment Day 0, never mid-trial Week 12.",
          getTelemetryHtml: (selIdx) => {
            const ok = selIdx === 1 || (selIdx === null && westAuditLocked);
            return `<pre class="term-viz-pre"><span class="tv-dim">&gt;&gt;&gt; pd.crosstab(subjects.site_id, subjects.group)</span>
SiteA..C : <span class="tv-cyan">30 Drug │ 30 Placebo</span>  (Day0: ~8.05%)
SiteD    : <span class="${ok ? "tv-ok" : "tv-bad"}">24 Drug │ 36 Placebo</span>  (Day0:  8.89% &middot; ${ok ? "Day0-adjusted ✓" : "imbalanced!"})
Missing  : <span class="${ok ? "tv-ok" : "tv-warn"}">5 clotted tubes + 19 dropouts (${ok ? "audited ✓" : "unflagged!"})</span></pre>`;
          },
          selectedIndex: westAuditLocked ? 1 : null,
          alreadySolved: westAuditLocked,
          confirmLabel: "LOCK WEST SEAL [E]",
          options: [
            {
              title: 'ols("week24 ~ group + week12_hba1c", df.dropna())',
              sub: "Adjust for mid-trial Week 12 on complete cases",
              correct: false,
              feedback: "Week 12 was measured AFTER patients started taking the drug – controlling for a post-dose variable blocks part of the treatment effect!",
            },
            {
              title: 'ols("change ~ group + day0_hba1c + C(site_id)")',
              sub: "Adjust for pre-dose Day-0 baseline & bound 19 dropouts",
              correct: true,
              feedback: "West Bridge Seal #2 green – adjusted strictly for pre-dose Day 0 and flagged all 19 dropouts!",
            },
          ],
          onSelect: (_idx, opt) => {
            if (opt.correct) {
              applyWestAuditLock();
            } else {
              helpers.triggerCameraShake?.(0.14, 0.025);
            }
          },
        });
      } else {
        applyWestAuditLock();
      }
      return true;
    }

    // 2. Kojima 20-Biomarker P-Hacking Slot-Machine Trap (`ep4_kojima_phack`)
    if (
      item.type === "kojima_phack" ||
      item.id === "ep4_kojima_phack" ||
      item.id === "ep4_biomarker_slot"
    ) {
      if (!shadowsAligned || !westAuditLocked) {
        helpers.audio?.playHackError?.();
        helpers.triggerNavigator?.(false, 4.2);
        helpers.showSubtitle?.(
          !shadowsAligned
            ? "<strong>Step 1 First:</strong> Focus the Center Hall 95% CI Projector &ndash; follow the cyan <kbd>Q</kbd> Path!"
            : "<strong>Step 2 First:</strong> Audit Clinic D &amp; 19 Dropouts in the West Ward &ndash; follow the cyan <kbd>Q</kbd> Path!",
          "warn",
          4600
        );
        return true;
      }
      phackExposed = true;
      if (!bonferroniLocked && !bonferroniArmed) {
        biomarkerBoardSign.setTexture(biomarkerTrapTex);
        phackButtonMat.color.setHex(0xf43f5e);
        markerNoiseMat.color.setHex(0x334155);
        markerM07Mat.color.setHex(0xf43f5e);
        eastTrapLight.color.setHex(0xf43f5e);
        eastTrapLight.intensity = 3.4;
        phackCallout.updateLabel({
          icon: "alert",
          title: "TRAP: M07 p=0.031 FAKE!",
          subtitle: "[E] DISARM TO UNLOCK LEVER",
          bg: "rgba(38, 8, 12, 0.95)",
          accent: "#f43f5e",
          fg: "#ffe4e6",
        });
        bonfCallout.updateLabel({
          icon: "valve",
          title: "BONFERRONI 0.0025 LEVER",
          subtitle: "LOCKED · DISARM SCANNER FIRST",
          bg: "rgba(6, 26, 36, 0.95)",
          accent: "#64748b",
          fg: "#e0f2fe",
        });
        refreshConduitsAndBridgeBoard();
      }

      if (typeof helpers.openTerminal === "function") {
        helpers.openTerminal("kojima_phack");
      } else if (typeof helpers.terminals?.openTerminal === "function") {
        helpers.terminals.openTerminal("kojima_phack");
      } else {
        helpers.audio?.playRecordScratch?.();
        lockBonferroniFilter(helpers);
      }

      helpers.updateHud?.();
      return true;
    }

    // 3. Bonferroni Optical Cutoff Lever (0.05 / 20 = 0.0025)
    if (item.type === "bonferroni_lever" || item.id === "ep4_bonferroni_lever") {
      if (!shadowsAligned || !westAuditLocked) {
        helpers.audio?.playHackError?.();
        helpers.triggerNavigator?.(false, 4.2);
        helpers.showSubtitle?.(
          !shadowsAligned
            ? "<strong>Step 1 First:</strong> Focus the Center Hall 95% CI Projector &ndash; follow the cyan <kbd>Q</kbd> Path!"
            : "<strong>Step 2 First:</strong> Audit Clinic D &amp; 19 Dropouts in the West Ward &ndash; follow the cyan <kbd>Q</kbd> Path!",
          "warn",
          4600
        );
        return true;
      }
      if (bonferroniLocked) {
        helpers.audio?.playKeyClick?.();
        helpers.showSubtitle?.(
          "<strong>East Seal #3 Active:</strong> Bonferroni <code>0.0025</code> laser is blocking fake M07 (<code>p = 0.031</code>) and powering the North Bridge!",
          "stamp",
          3800
        );
        return true;
      }

      if (!bonferroniArmed) {
        helpers.audio?.playHackError?.();
        helpers.showSubtitle?.(
          phackExposed
            ? "<strong>Lever Locked!</strong> Finish disarming the 20-Marker P-Hacking trap at the <strong>Golden Scanner</strong> right beside you first!"
            : "<strong>Lever Locked!</strong> Inspect &amp; disarm the glowing <strong>Golden 20-Marker Scanner</strong> right beside you first!",
          "warn",
          4800
        );
        return true;
      }

      lockBonferroniFilter(helpers);
      return true;
    }

    // 4. Breakable Secret Astrolabe Wall
    if (item.type === "breakable_secret") {
      const breachedNow = typeof item.triggerBreach === "function" ? item.triggerBreach() : false;
      if (breachedNow) {
        helpers.audio?.playSecretChime?.();
        helpers.audio?.playDoorSlide?.();
        helpers.flashScreen?.("heal-flash");
        helpers.triggerCameraShake?.(0.2, 0.035);
        helpers.showSubtitle?.(
          "<strong>Secret Archive Breached!</strong> Hidden WHI-2002 Randomized Trial Vault discovered!",
          "stamp",
          4600
        );
        helpers.updateHud?.();
      }
      return true;
    }

    // 5. Golden WHI-2002 Causal Relic
    if (item.type === "pickup_relic") {
      item.consume();
      const pts = Number(item.pointsBonus || 250);
      if (typeof helpers.addBonusPoints === "function") {
        helpers.addBonusPoints(pts);
      } else if (helpers.state && typeof helpers.state.bonusPoints === "number") {
        helpers.state.bonusPoints += pts;
      }
      helpers.audio?.playSecretChime?.();
      helpers.audio?.playPickup?.();
      helpers.flashScreen?.("heal-flash");
      unlockStampViaHelpers(
        helpers,
        item.stampSlot || 4,
        "WHI-2002 RCT (n=16,608): +29% CHD exposed observational healthy-user confounding"
      );
      helpers.showSubtitle?.(
        `<strong>SECRET RELIC (+${pts} PTS): WHI-2002 RCT!</strong> Observational cohorts claimed -40..50% heart disease; 16,608-patient RCT proved <strong>+29% higher risk</strong> (healthy-user confounding)!`,
        "stamp",
        5800
      );
      helpers.updateHud?.();
      return true;
    }

    // 5B. Smoking-Gun Detective Investigation: Rogue Claude Code Laptop + Copilot-Only Memo!
    if (item.type === "leak_laptop" || item.id === "ep4_leak_laptop") {
      leakInvestigated = true;
      rogueLaptopScreen.setTexture(rogueScreenKilledTex);
      crimeCallout.updateLabel({
        icon: "checked",
        title: "LEAK TRACED: CLAUDE CODE",
        subtitle: "COPILOT-ONLY POLICY LOGGED",
        bg: "rgba(6, 28, 20, 0.95)",
        accent: "#34d399",
        fg: "#ecfdf5",
      });
      rogueLaptopItem.prompt = "Re-inspect Rogue Claude Code Laptop & Copilot Policy Note";
      unlockStampViaHelpers(
        helpers,
        4,
        "Outbreak traced to banned Claude Code CLI violating Copilot-Only corporate policy"
      );
      if (typeof helpers.openTerminal === "function") {
        helpers.openTerminal("leak_laptop");
      }
      helpers.updateHud?.();
      return true;
    }

    // 6. Deep Lab Terminal Seal Check
    if (item.type === "terminal" && item.id === "ep4_terminal") {
      if (!westAuditLocked) {
        helpers.audio?.playHackError?.();
        helpers.showSubtitle?.(
          "<strong>West Seal #2 Missing!</strong> Verify Clinic D &amp; 19 dropouts in the <strong>West Randomization Ward</strong> first!",
          "warn",
          4800
        );
        return true;
      }
      if (!bonferroniLocked) {
        helpers.audio?.playHackError?.();
        helpers.showSubtitle?.(
          "<strong>East Seal #3 Missing!</strong> Disarm the <strong>20-Biomarker P-Hack Scanner</strong> (<code>0.0025</code>) in the East Bay first!",
          "warn",
          5200
        );
        return true;
      }
      if (!leakInvestigated) {
        helpers.audio?.playHackError?.();
        helpers.showSubtitle?.(
          "<strong>Forensic Hold!</strong> Inspect the glowing <strong>Rogue Laptop (DEV-LAPTOP-07)</strong> on the desk to your left first!",
          "warn",
          4800
        );
        return true;
      }
      return false;
    }

    return false;
  }

  function onPrimaryConsoleSolved() {
    primaryConsoleSolved = true;
    sanctumExitCollider.enabled = false;
    elevatorLeverItem.enabled = true;
    elevatorLeverItem.active = true;
    sanctumGateSign.setTexture(sanctumTramOpenTex);
    tramBeaconLight.intensity = 3.5;
  }

  function update(dt = 0.016, elapsed = 0, player = null, helpers = null) {
    const safeDt = Math.min(Math.max(Number(dt) || 0.016, 0.001), 0.1);
    const lerpRate = Math.min(1.0, safeDt * 6.5);

    const px = Number.isFinite(player?.x)
      ? player.x
      : Number.isFinite(player?.position?.x)
        ? player.position.x
        : 0;
    const pz = Number.isFinite(player?.z)
      ? player.z
      : Number.isFinite(player?.position?.z)
        ? player.position.z
        : 19.0;
    const py = Number.isFinite(player?.y) ? player.y : getFloorHeightAt(px, pz);

    // 1. Rotate 3 physical floor wheels & 3 overhead concentric brass astrolabe arms smoothly by 90 deg
    for (let i = 0; i < 3; i++) {
      const targetAngle = wheelIndices[i] * (Math.PI * 0.5);
      const rec = wheelRecords[i];
      rec.visualAngle += (targetAngle - rec.visualAngle) * lerpRate;
      rec.wheelMesh.rotation.z = -rec.visualAngle;
      astrolabeArms[i].armGroup.rotation.y = rec.visualAngle;
    }

    // 2. Smoothly interpolate North Mural 3D Projected Shadow Bar position & width
    currentShadowX += (targetShadowX - currentShadowX) * lerpRate;
    currentShadowWidth += (targetShadowWidth - currentShadowWidth) * lerpRate;
    shadowBarMesh.position.x = currentShadowX;
    shadowBarMesh.scale.x = Math.max(0.25, currentShadowWidth);
    shadowCenterPip.position.x = currentShadowX;

    // 3. Lower the 3D Sanctum Drawbridge across the chasm smoothly once all 3 seals are green
    const targetBridgeAngle = checkSanctumReady() ? 0.0 : 1.32;
    if (Math.abs(drawbridgeAngle - targetBridgeAngle) > 0.0005) {
      drawbridgeAngle += (targetBridgeAngle - drawbridgeAngle) * Math.min(1.0, safeDt * 2.1);
      if (Math.abs(drawbridgeAngle - targetBridgeAngle) <= 0.001) {
        drawbridgeAngle = targetBridgeAngle;
      }
      drawbridgePivot.rotation.x = drawbridgeAngle;
    }

    // 4. Animate Bonferroni Lever handle & 3D Cyan Laser Threshold Bar across 20-Biomarker Wall!
    const targetBonfAngle = bonferroniLocked ? -0.58 : 0.52;
    bonferroniLeverAngle += (targetBonfAngle - bonferroniLeverAngle) * lerpRate;
    bonfLeverPivot.rotation.x = bonferroniLeverAngle;

    const targetLaserY = bonferroniLocked ? 1.76 : 2.34;
    bonfLaserY += (targetLaserY - bonfLaserY) * lerpRate;
    bonfWallLaserMesh.position.y = bonfLaserY;

    // 5. Pulse East Biomarker Gallery light, unlocked lever handle, M07 trap cell & Subterranean Chasm glow
    chasmGlowLight.intensity = 2.25 + 0.45 * Math.sin(elapsed * 2.1);
    if (shadowsAligned) {
      laserBeamLight.intensity = 3.5 + 0.55 * Math.sin(elapsed * 3.8);
    }
    if (!bonferroniLocked) {
      if (bonferroniArmed) {
        bonfHandleMat.color.setHex(Math.sin(elapsed * 7.5) > 0 ? 0x38bdf8 : 0x7dd3fc);
      }
      if (phackExposed) {
        eastTrapLight.intensity = 2.4 + 1.3 * Math.abs(Math.sin(elapsed * 6.5));
        markerM07Mat.color.setHex(Math.sin(elapsed * 10.0) > 0 ? 0xf43f5e : 0xfda4af);
      } else {
        markerM07Mat.color.setHex(Math.sin(elapsed * 4.5) > 0 ? 0xfacc15 : 0xd97706);
      }
    }

    // 6. Slide open Sanctum Tram Exit Doors & pulse extraction beacon on console solve
    if (primaryConsoleSolved) {
      if (exitDoorSlide < 1.0) {
        exitDoorSlide = Math.min(1.0, exitDoorSlide + safeDt * 1.35);
        const offset = exitDoorSlide * 2.08;
        exitDoorLeft.position.x = -1.06 - offset;
        exitDoorRight.position.x = 1.06 + offset;
      }
      tramBeaconLight.intensity = 2.8 + 1.1 * Math.abs(Math.sin(elapsed * 4.4));
    }

    if (secretVaultOpened) {
      secretVaultLight.intensity = 2.95 + 0.45 * Math.sin(elapsed * 2.8);
    }

    kit.updateSharedVisuals(elapsed, px, py, pz);
  }

  kit.worldGroup.updateMatrixWorld(true);

  function getTrackerChips(state) {
    let ac = 0;
    for (let i = 0; i < 3; i++) {
      if (wheelIndices[i] === WHEEL_SPECS[i].targetIndex) ac += 1;
    }
    const solvedPrimary = Boolean(
      primaryConsoleSolved || state?.routerSolved || state?.primaryConsoleSolved
    );
    return [
      shadowsAligned
        ? { label: "1. Center: -1.19% CI ✓", status: "done" }
        : { label: `1. Center: 95% CI (${ac}/3)`, status: "carrying" },
      westAuditLocked
        ? { label: "2. West: Site-D & Dropouts ✓", status: "done" }
        : { label: "2. West: Site-D & Dropouts", status: "carrying" },
      bonferroniLocked
        ? { label: "3. East: 0.0025 Lever ✓", status: "done" }
        : bonferroniArmed
          ? { label: "3. East: Pull 0.0025 Lever!", status: "carrying" }
          : { label: "3. East: 0.0025 P-Hack Filter", status: "carrying" },
      solvedPrimary
        ? { label: "4. North Core: Leak & Sign-Off ✓", status: "done" }
        : {
            label: leakInvestigated ? "4. North Core: Final Console" : "4. North Core: Leak Laptop",
            status: checkSanctumReady() ? "carrying" : "",
          },
    ];
  }

  return {
    episode: 4,
    worldGroup: kit.worldGroup,
    startArmed: true,
    initialDarts: 10,
    initialMedGels: 1,
    fogColor: 0x061017,
    fogDensity: 0.015,
    spawnPoint: new THREE.Vector3(0, 1.48, 19.0),
    spawnYaw: 0,
    colliders: kit.colliders,
    interactables: kit.interactables,
    cryoBarrels: kit.cryoBarrels,
    shootTargets: kit.shootTargets,
    kickTargets: kit.kickTargets,
    worldSigns: kit.worldSigns,
    enemySpawns,
    survivorSpawns,
    preloadTextures: kit.preloadTextures,
    prewarmObjects: kit.prewarmObjects,
    getFloorHeightAt,
    getLocalCeilingHeight,
    getZoneAt,
    resolveMovement,
    getAmbienceForZone: () => "observatory",
    getObjectiveState,
    getTrackerChips,
    consumePendingCutscene,
    handleWorldInteract,
    onKojimaPHackDisarmed,
    onPrimaryConsoleSolved,
    checkSanctumReady,
    setPresetQuality() {},
    update,
  };
}
