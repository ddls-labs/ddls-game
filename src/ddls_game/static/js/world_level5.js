import * as THREE from "../vendor/three.module.min.js";
import {
  createWorldKit,
  makeZoneDescriptor,
  buildSpokedWheelProp,
  build3DGearProp,
  buildTrenchcoatTyrantRig,
} from "./world_shared.js";

/**
 * DEAD LIVES (D.D.L.S.) // Episode 05 – "BIOREACTOR B5: THE 0.952 MIRAGE & THE MODEL LADDER"
 * Lessons 5 & 6: Classical Machine Learning + Evaluation, Leakage & Uncertainty
 *
 * 6 Connected Zero-Z-Fight Zones (Patinated Copper-Green Steel, Burnished Brass & Clinical Emerald):
 *   Zone 0: Formulation Tram Landing (x: -5.5..5.5, z: 14.28..21.46, floor y = 0, ceil y = 3.85)
 *   Zone 1: Twin-Drum Bioreactor Rotunda – 75 Train Drum + 26 Padlocked Test Drum + 4-Rung Gearbox
 *           (x: -10.5..10.5, z: -4.72..13.72, floor y = 0, ceil y = 4.65)
 *   Zone 2: West Split Switchyard & Baseline Bay – GroupShuffleSplit (0.952 -> 0.704), Scales & SUBJ-005
 *           (x: -20.96..-11.02, z: -2.46..9.46, floor y = 0, ceil y = 3.85)
 *   Zone 3: East Pipeline & Calibration Sluice – 2 Brass Valves (make_pipeline + 45 deg Calibration Laser)
 *           (x: 11.02..20.96, z: -2.46..9.46, floor y = 0, ceil y = 3.85)
 *   Zone 4: North Sealed Test Sign-Off Vault – Mr. X-04 Cameo, PCA/Permutation Stand & Test Console
 *           (x: -7.46..7.46, z: -20.46..-5.28, floor y = 0, ceil y = 4.05)
 *   Zone 5: Secret 2021 Clinical ML Audit Vault (0/62 Usable) & Sub-Level B6 Neural Archive Lift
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
  "zone_0_landing",
  "SUB-LEVEL B5 // FORMULATION TRAM LANDING",
  "Arrived from B4 – Individual Day-0 Forecasting & Leakage Audit",
  true
);
const ZONE_1 = makeZoneDescriptor(
  1,
  "zone_1_bioreactor",
  "SUB-LEVEL B5 // TWIN-DRUM BIOREACTOR ROTUNDA",
  "75 Train Drum, 26 Sealed Test Vault & 4-Rung Model Ladder",
  true
);
const ZONE_2 = makeZoneDescriptor(
  2,
  "zone_2_west_switchyard",
  "B5 WEST // SPLIT SWITCHYARD & BASELINE BAY",
  "GroupShuffleSplit (0.952 -> 0.704), Baseline Scale & SUBJ-005",
  true
);
const ZONE_3 = makeZoneDescriptor(
  3,
  "zone_3_east_sluice",
  "B5 EAST // PIPELINE & CALIBRATION SLUICE",
  "Sealed make_pipeline Manifold & 45-Deg Reliability Laser",
  true
);
const ZONE_4 = makeZoneDescriptor(
  4,
  "zone_4_signoff_vault",
  "B5 NORTH // SEALED TEST SIGN-OFF VAULT",
  "Mr. X-04 Clipboard Check, PCA Stand & Sealed Test Console",
  true
);
const ZONE_5 = makeZoneDescriptor(
  5,
  "zone_5_lift_and_archive",
  "SUB-LEVEL B5 // SECRET ARCHIVE & B6 LIFT SHAFT",
  "2021 Clinical ML Audit Relic & Neural Archive Freight Lift",
  true
);

export function buildLevel5World(scene, textures = {}, makeSignTexture = null) {
  const kit = createWorldKit(scene, textures, makeSignTexture, "Level5BioreactorWorld");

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
  // PALETTE & PS1-PATINA MATERIALS (Patinated Copper-Green, Brass & Obsidian)
  // =========================================================================
  const landingFloorMat = kit.makeStdMat({
    map: kit.resolveTex(["precinctTile", "morgueSteel"], 6, 5, "#192b26", "#0f1c18"),
    color: 0x8dada3,
    roughness: 0.52,
    metalness: 0.22,
  });
  const rotundaFloorMat = kit.makeStdMat({
    map: kit.resolveTex(["morgueSteel", "precinctTile"], 9, 9, "#1c302a", "#111f1b"),
    color: 0x94b5ab,
    roughness: 0.48,
    metalness: 0.25,
  });
  const wingFloorMat = kit.makeStdMat({
    map: kit.resolveTex(["morgueSteel", "precinctTile"], 5, 6, "#182924", "#0f1a17"),
    color: 0x89a89f,
    roughness: 0.52,
    metalness: 0.22,
  });
  const copperWallMat = kit.makeMat({
    map: kit.resolveTex(["cinderblock", "plasterWall"], 6, 2, "#253c35", "#162621"),
    color: 0x93b3a8,
  });
  const vaultWallMat = kit.makeMat({
    map: kit.resolveTex(["morgueSteel", "lockerFront"], 5, 2, "#223632", "#14221f"),
    color: 0x96b4ad,
  });
  const ceilingMat = kit.makeMat({
    map: kit.resolveTex(["ceilingGrid", "plasterWall"], 6, 6, "#13221e", "#0b1512"),
    color: 0x739188,
  });
  const burnishedBrassMat = kit.makeStdMat({
    map: kit.resolveTex(["metalDoor", "morgueSteel"], 2, 2, "#9a6b16", "#5e3f0a"),
    color: 0xd99b26,
    roughness: 0.32,
    metalness: 0.78,
  });
  const copperPipeMat = kit.makeStdMat({
    color: 0xb87333,
    roughness: 0.34,
    metalness: 0.74,
  });
  const darkIronMat = kit.makeStdMat({
    map: kit.resolveTex(["morgueSteel", "cinderblock"], 2, 2, "#1a2028", "#0e1217"),
    color: 0x394452,
    roughness: 0.46,
    metalness: 0.62,
  });
  const slateInactiveMat = kit.makeStdMat({
    color: 0x334155,
    roughness: 0.55,
    metalness: 0.38,
  });
  const boothGlassMat = kit.makeStdMat({
    color: 0x67e8f9,
    transparent: true,
    opacity: 0.26,
    roughness: 0.18,
    metalness: 0.12,
    depthWrite: false,
  });
  const trainDrumGlassMat = kit.makeStdMat({
    color: 0xf97316,
    transparent: true,
    opacity: 0.32,
    roughness: 0.18,
    metalness: 0.14,
    depthWrite: false,
  });
  const testDrumGlassMat = kit.makeStdMat({
    color: 0x2dd4bf,
    transparent: true,
    opacity: 0.30,
    roughness: 0.18,
    metalness: 0.14,
    depthWrite: false,
  });

  const goldGlowMat = kit.makeBasicMat({ color: 0xfacc15 });
  const amberGlowMat = kit.makeBasicMat({ color: 0xf59e0b });
  const emeraldGlowMat = kit.makeBasicMat({ color: 0x10b981 });
  const crimsonGlowMat = kit.makeBasicMat({ color: 0xf43f5e });
  const violetLeakMat = kit.makeBasicMat({ color: 0xc084fc });
  const cyanLaserMat = kit.makeBasicMat({ color: 0x22d3ee });

  const runnerDecalMat = kit.makeBasicMat({
    color: 0x2dd4bf,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  // =========================================================================
  // SKY/VOID ENCLOSURE (Width = 92 for QA parity, PS1-patched BasicMat)
  // =========================================================================
  const skyBox = new THREE.Mesh(
    new THREE.BoxGeometry(92, 46, 92),
    kit.makeBasicMat({ color: 0x050e0b, side: THREE.BackSide })
  );
  skyBox.name = "skyBox";
  skyBox.position.set(0, 12, -2);
  kit.worldGroup.add(skyBox);

  // =========================================================================
  // PERMANENTLY MOUNTED ROOM-BOUNDED LIGHTS (decay = 1.45, visible = true)
  // =========================================================================
  const ambientLight = new THREE.AmbientLight(0x1b2e28, 1.02);
  kit.worldGroup.add(ambientLight);

  const hemiLight = new THREE.HemisphereLight(0x95c9b8, 0x22261f, 1.26);
  kit.worldGroup.add(hemiLight);

  const landingLight = new THREE.PointLight(0xfde68a, 2.85, 8.2, 1.45);
  landingLight.position.set(0, 3.35, 17.8);
  kit.worldGroup.add(landingLight);

  const rotundaMainLight = new THREE.PointLight(0xfbbf24, 3.35, 14.5, 1.45);
  rotundaMainLight.position.set(0, 4.05, 4.2);
  kit.worldGroup.add(rotundaMainLight);

  const reactorCoreLight = new THREE.PointLight(0xf43f5e, 2.75, 8.8, 1.45);
  reactorCoreLight.position.set(0, 2.55, 3.5);
  kit.worldGroup.add(reactorCoreLight);

  const westBayLight = new THREE.PointLight(0x93c5fd, 2.95, 9.4, 1.45);
  westBayLight.position.set(-16.0, 3.3, 3.4);
  kit.worldGroup.add(westBayLight);

  const eastSluiceLight = new THREE.PointLight(0xfde047, 2.9, 9.4, 1.45);
  eastSluiceLight.position.set(16.0, 3.3, 3.0);
  kit.worldGroup.add(eastSluiceLight);

  const vaultMainLight = new THREE.PointLight(0xa7f3d0, 3.1, 10.2, 1.45);
  vaultMainLight.position.set(0, 3.5, -13.0);
  kit.worldGroup.add(vaultMainLight);

  const secretArchiveLight = new THREE.PointLight(0xfacc15, 1.15, 4.8, 1.45);
  secretArchiveLight.position.set(10.5, 2.8, -13.5);
  kit.worldGroup.add(secretArchiveLight);

  const liftBeaconLight = new THREE.PointLight(0x10b981, 0.45, 4.2, 1.45);
  liftBeaconLight.position.set(0, 2.85, -23.2);
  kit.worldGroup.add(liftBeaconLight);

  // Structural Helpers (Disjoint vertical tiers -> 0 Z-fighting)
  function addBioreactorPillar(px, pz, ceilH, idSuffix) {
    kit.addBox(0.74, 0.16, 0.74, px, 0.10, pz, burnishedBrassMat);
    const shaftH = ceilH - 0.44;
    kit.addBox(0.60, shaftH, 0.60, px, ceilH * 0.5, pz, darkIronMat, {
      collide: true,
      colliderId: `pillar_${idSuffix}`,
    });
    kit.addBox(0.74, 0.16, 0.74, px, ceilH - 0.10, pz, burnishedBrassMat);
  }

  function addSupplyPedestal(px, pz, w, d, idSuffix) {
    kit.addBox(w, 0.74, d, px, 0.39, pz, darkIronMat, {
      collide: true,
      colliderId: `pedestal_${idSuffix}`,
    });
    kit.addBox(w + 0.08, 0.07, d + 0.08, px, 0.815, pz, burnishedBrassMat);
  }

  // =========================================================================
  // PUZZLE & PROGRESSION STATE
  // =========================================================================
  let westSplitLocked = false;
  let eastValve1Locked = false;
  let eastValve2Locked = false;
  let overfitPinSnapped = false;
  let centerLadderLocked = false;
  let secretVaultOpened = false;
  let primaryConsoleSolved = false;

  let airlockSlide = 0.0;
  let eastSluiceSlide = 0.0;
  let boothDoorSlide = 0.0;
  let liftDoorSlide = 0.0;
  let balanceTiltAngle = -0.24;
  let railSwitchAngle = -0.34;
  let valve1Spin = 0.0;
  let valve2Spin = 0.0;
  let calLaserAngle = 0.36;
  let ladderLeverAngle = -0.48;

  function isEastManifoldLocked() {
    return Boolean(eastValve1Locked && eastValve2Locked);
  }

  function isNorthVaultOpen() {
    return Boolean(westSplitLocked && isEastManifoldLocked() && centerLadderLocked);
  }

  // =========================================================================
  // ZONE 0 – FORMULATION TRAM LANDING (x: -5.5..5.5, z: 14.28..21.46, ceil 3.85)
  // =========================================================================
  kit.addBox(10.92, 0.3, 7.18, 0, -0.15, 17.87, landingFloorMat, { name: "z0_floor" });
  kit.addBox(4.12, 0.3, 0.48, 0, -0.15, 14.0, landingFloorMat, { name: "z0_z1_threshold" });
  kit.addBox(10.92, 0.3, 7.18, 0, 4.0, 17.87, ceilingMat, { name: "z0_ceiling" });

  kit.addBox(12.0, 4.45, 0.48, 0, 1.925, 21.74, copperWallMat, {
    collide: true,
    colliderId: "z0_wall_south",
  });
  kit.addBox(0.48, 4.45, 7.18, -5.74, 1.925, 17.87, copperWallMat, {
    collide: true,
    colliderId: "z0_wall_west",
  });
  kit.addBox(0.48, 4.45, 7.18, 5.74, 1.925, 17.87, copperWallMat, {
    collide: true,
    colliderId: "z0_wall_east",
  });

  // Partition between Zone 0 & Zone 1 (z = 14.0, doorway x: -2.10..2.10, y: 0..3.12)
  kit.addBox(8.36, 5.25, 0.48, -6.32, 2.325, 14.0, copperWallMat, {
    collide: true,
    colliderId: "z0_z1_part_west",
  });
  kit.addBox(8.36, 5.25, 0.48, 6.32, 2.325, 14.0, copperWallMat, {
    collide: true,
    colliderId: "z0_z1_part_east",
  });
  kit.addBox(4.12, 1.83, 0.48, 0, 4.035, 14.0, copperWallMat, {
    collide: true,
    colliderId: "z0_z1_part_lintel",
  });

  kit.addFloorDecal(0.30, 6.4, 0, 0.014, 17.6, 0, runnerDecalMat);
  addBioreactorPillar(-4.6, 20.6, 3.85, "z0_sw");
  addBioreactorPillar(4.6, 20.6, 3.85, "z0_se");
  addBioreactorPillar(-4.6, 15.0, 3.85, "z0_nw");
  addBioreactorPillar(4.6, 15.0, 3.85, "z0_ne");

  kit.addSign(
    4.6,
    0.66,
    0,
    3.44,
    14.32,
    0,
    "SUB-LEVEL B5 // PREDICTIVE BIOREACTOR DECK",
    "PURGE 0.952 LEAKAGE MIRAGE & LOCK 4-RUNG MODEL LADDER",
    { style: "nest_acrylic" }
  );
  kit.addSign(
    4.3,
    0.62,
    0,
    2.45,
    21.42,
    Math.PI,
    "ML & EVALUATION ROTATION // DAY-0 COHORT",
    "114 DRUG ENROLLED -> 101 EVALUABLE (75 TRAIN / 26 SEALED TEST)",
    { style: "brass_engraved" }
  );

  // Zone 0 Starter Supplies (West Bench)
  addSupplyPedestal(-3.6, 18.0, 0.92, 0.74, "z0_ammo");
  kit.addPickupAmmo("ep5_ammo_landing", -3.6, 0.85, 18.0, 6);
  addSupplyPedestal(-3.6, 16.6, 0.92, 0.74, "z0_med");
  kit.addPickupMed("ep5_med_landing", -3.6, 0.85, 16.6, 1);

  // Zone 0 East Briefing Desk (Clue #1, Stamp #1)
  const handoffGroup = new THREE.Group();
  handoffGroup.position.set(3.6, 0, 16.8);
  kit.addBox(1.12, 0.78, 0.76, 0, 0.41, 0, darkIronMat, { parent: handoffGroup });
  const handoffSheet = kit.addBox(0.72, 0.05, 0.52, 0, 0.855, 0, burnishedBrassMat, {
    parent: handoffGroup,
  });
  const handoffCallout = kit.attachDiegeticCallout(handoffGroup, {
    icon: "clue",
    title: "ML ROTATION BRIEF",
    subtitle: "[E] DAY-0 FORECAST RULES",
    bg: "rgba(9, 25, 21, 0.94)",
    accent: "#fbbf24",
    fg: "#fef3c7",
    y: 1.48,
    isClue: true,
  });
  kit.worldGroup.add(handoffGroup);
  kit.addCollider(2.98, 4.22, 0, 1.05, 16.36, 17.24, "z0_handoff_desk", true);

  kit.registerInteractable({
    id: "ep5_clue_handoff",
    type: "clue",
    title: "ML Engineering & Evaluation Handoff Memo",
    subtitle: "CAUSAL INFERENCE (B4) VS. INDIVIDUAL PREDICTION (B5)",
    prompt: "Read ML Rotation Handoff Memo",
    position: new THREE.Vector3(3.6, 0.96, 16.8),
    mesh: handoffSheet,
    callout: handoffCallout,
    stampSlot: 1,
    stampId: 1,
    radius: 2.4,
    lines: [
      "<strong>Inference vs. Prediction:</strong> Floor B4 proved the Drug beats Placebo on average (<code>-1.19%</code> Welch RCT). Floor B5 scores <em>unseen individuals</em> on Day 0 (<code>101</code> evaluable Drug patients: <code>75</code> Train / <code>26</code> Sealed Test) and audits repeated-visit splits.",
      "<strong>Applicability Domain &amp; Tree Limits:</strong> Match splits to deployment (<code>GroupShuffleSplit</code> by patient, or chemical <strong>scaffold splits</strong>) and flag out-of-range inputs (e.g., <code>89 yr</code> adults or <code>1,000 Da</code> molecules past <code>500 Da</code> where outer tree leaves predict flat constants).",
    ],
  });

  // =========================================================================
  // ZONE 1 – TWIN-DRUM BIOREACTOR ROTUNDA (x: -10.5..10.5, z: -4.72..13.72)
  // =========================================================================
  kit.addBox(20.92, 0.3, 18.44, 0, -0.15, 4.5, rotundaFloorMat, { name: "z1_floor" });
  kit.addBox(20.92, 0.3, 18.44, 0, 4.8, 4.5, ceilingMat, { name: "z1_ceiling" });

  // West Wall of Zone 1 (doorway z: 1.20..5.20 to Zone 2)
  kit.addBox(0.48, 5.25, 8.48, -10.74, 2.325, 9.48, copperWallMat, {
    collide: true,
    colliderId: "z1_west_south",
  });
  kit.addBox(0.48, 5.25, 5.88, -10.74, 2.325, -1.78, copperWallMat, {
    collide: true,
    colliderId: "z1_west_north",
  });
  kit.addBox(0.48, 1.85, 4.0, -10.74, 4.025, 3.2, copperWallMat, {
    collide: true,
    colliderId: "z1_west_lintel",
  });
  kit.addBox(0.56, 0.3, 4.02, -10.74, -0.15, 3.2, wingFloorMat, { name: "z1_z2_threshold" });

  // East Wall of Zone 1 (doorway z: 1.20..5.20 to Zone 3)
  kit.addBox(0.48, 5.25, 8.48, 10.74, 2.325, 9.48, copperWallMat, {
    collide: true,
    colliderId: "z1_east_south",
  });
  kit.addBox(0.48, 5.25, 5.88, 10.74, 2.325, -1.78, copperWallMat, {
    collide: true,
    colliderId: "z1_east_north",
  });
  kit.addBox(0.48, 1.85, 4.0, 10.74, 4.025, 3.2, copperWallMat, {
    collide: true,
    colliderId: "z1_east_lintel",
  });
  kit.addBox(0.56, 0.3, 4.02, 10.74, -0.15, 3.2, wingFloorMat, { name: "z1_z3_threshold" });

  // Physical Sliding East Sluice Bulkhead Door (unlocks once West 0.952 Mirage is purged!)
  const ep5LeafDoorMat = kit.makeSectionDoorMat(1, 2);
  const eastSluiceDoor = kit.addBox(0.18, 3.06, 3.96, 10.74, 1.53, 3.2, kit.materials.sectionDoorMat, {
    name: "z1_east_sluice_door",
  });
  const eastSluiceDoorCol = kit.addCollider(
    10.48,
    11.0,
    0,
    3.12,
    1.18,
    5.22,
    "z1_east_sluice_door_col",
    true
  );

  // North Wall of Zone 1 (Armored Airlock z = -5.00, doorway x: -2.10..2.10)
  kit.addBox(8.36, 5.25, 0.48, -6.32, 2.325, -5.0, copperWallMat, {
    collide: true,
    colliderId: "z1_north_west",
  });
  kit.addBox(8.36, 5.25, 0.48, 6.32, 2.325, -5.0, copperWallMat, {
    collide: true,
    colliderId: "z1_north_east",
  });
  kit.addBox(4.16, 1.85, 0.48, 0, 4.025, -5.0, copperWallMat, {
    collide: true,
    colliderId: "z1_north_lintel",
  });
  kit.addBox(4.12, 0.3, 0.48, 0, -0.15, -5.0, vaultWallMat, { name: "z1_z4_threshold" });

  const airlockDoorLeft = kit.addBox(2.02, 3.02, 0.16, -1.03, 1.54, -5.0, ep5LeafDoorMat, {
    name: "z1_airlock_door_l",
  });
  const airlockDoorRight = kit.addBox(2.02, 3.02, 0.16, 1.03, 1.54, -5.0, ep5LeafDoorMat, {
    name: "z1_airlock_door_r",
  });
  const airlockCollider = kit.addCollider(-2.12, 2.12, 0, 3.1, -5.26, -4.74, "z1_airlock_gate", true);

  addBioreactorPillar(-9.2, 12.2, 4.65, "z1_sw");
  addBioreactorPillar(9.2, 12.2, 4.65, "z1_se");
  addBioreactorPillar(-9.2, -3.4, 4.65, "z1_nw");
  addBioreactorPillar(9.2, -3.4, 4.65, "z1_ne");

  // Wing Header Signs in Rotunda
  kit.addSign(
    3.6,
    0.54,
    -10.42,
    3.48,
    3.2,
    Math.PI * 0.5,
    "WEST BAY // SPLIT SWITCHYARD & BASELINE",
    "GROUPSHUFFLESPLIT (0.952 -> 0.704) & DUMMY 0.500",
    { style: "industrial_placard" }
  );
  const eastSluiceOpenTex = buildSignTex(
    "EAST SLUICE // PIPELINE & CALIBRATION",
    "MAKE_PIPELINE MANIFOLD & 45-DEG BRIER LASER",
    { style: "industrial_placard", accent: "#10b981" }
  );
  const eastSluiceStatusSign = kit.addSign(
    3.8,
    0.58,
    10.42,
    3.48,
    3.2,
    -Math.PI * 0.5,
    "EAST SLUICE LOCKED – PURGE WEST 0.952 MIRAGE FIRST",
    "PURGE 57 SHARED PATIENTS IN WEST BAY TO UNLOCK",
    { style: "industrial_placard", accent: "#f43f5e" }
  );

  // =========================================================================
  // 3 GLOWING FLOOR POWER CONDUITS (Strictly Non-Overlapping XZ Segments!)
  // =========================================================================
  const makeConduitMat = (hex) =>
    kit.makeBasicMat({
      color: hex,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    });

  const westConduitMat = makeConduitMat(0xf59e0b);
  const eastConduitMat = makeConduitMat(0xf59e0b);
  const centerConduitMat = makeConduitMat(0xf43f5e);

  // Conduit 1: West Switchyard (x = -16.1 -> -3.3 at z = 3.2, then North to West Pylon at z = -4.2)
  kit.addFloorDecal(12.76, 0.2, -9.72, 0.016, 3.2, 0, westConduitMat);
  kit.addFloorDecal(0.2, 7.16, -3.2, 0.016, -0.5, 0, westConduitMat);

  // Conduit 2: East Manifold (x = 18.4 -> 3.3 at z = 3.2, then North to East Pylon at z = -4.2)
  kit.addFloorDecal(15.06, 0.2, 10.85, 0.016, 3.2, 0, eastConduitMat);
  kit.addFloorDecal(0.2, 7.16, 3.2, 0.016, -0.5, 0, eastConduitMat);

  // Conduit 3: Center Gearbox (z = 5.6 -> 6.8 south lead & z = 1.6 -> -4.2 north lead along x = 0)
  kit.addFloorDecal(0.22, 5.7, 0.0, 0.016, -1.35, 0, centerConduitMat);

  // 3 Airlock Seal Pylons at North Gate (z = -4.25)
  const westSealCrystalMat = kit.makeBasicMat({ color: 0xf59e0b });
  const eastSealCrystalMat = kit.makeBasicMat({ color: 0xf59e0b });
  const centerSealCrystalMat = kit.makeBasicMat({ color: 0xf43f5e });

  function buildAirlockPylon(px, pz, crystalMat, idSuffix, topTxt, subTxt) {
    kit.addBox(0.54, 0.70, 0.54, px, 0.37, pz, darkIronMat, {
      collide: true,
      colliderId: `airlock_pylon_${idSuffix}`,
    });
    kit.addBox(0.62, 0.06, 0.62, px, 0.78, pz, burnishedBrassMat);
    kit.addBox(0.24, 0.40, 0.24, px, 1.04, pz, crystalMat);
    kit.addBox(0.40, 0.06, 0.40, px, 1.30, pz, burnishedBrassMat);
    kit.addSign(1.18, 0.32, px, 1.58, pz + 0.34, 0, topTxt, subTxt, { style: "brass_plate" });
  }

  buildAirlockPylon(-3.2, -4.25, westSealCrystalMat, "west", "SEAL 1: WEST", "GROUP SPLIT & BASELINE");
  buildAirlockPylon(0.0, -4.25, centerSealCrystalMat, "center", "SEAL 3: CENTER", "4-RUNG MODEL LADDER");
  buildAirlockPylon(3.2, -4.25, eastSealCrystalMat, "east", "SEAL 2: EAST", "PIPELINE & CALIBRATION");

  const airlockBannerTextures = [
    buildSignTex(
      "NORTH TEST VAULT // LOCKED (0/3 SEALS)",
      "PURGE WEST SPLIT, EAST PIPELINE & CENTER LADDER",
      { style: "led_matrix", accent: "#f43f5e" }
    ),
    buildSignTex(
      "NORTH TEST VAULT // 1/3 SEALS GREEN",
      "COMPLETE REMAINING CONDUITS TO UNLOCK VAULT",
      { style: "led_matrix", accent: "#f59e0b" }
    ),
    buildSignTex(
      "NORTH TEST VAULT // 2/3 SEALS GREEN",
      "SHIFT 4-RUNG MODEL LADDER GEARBOX TO LOGISTIC REG [E]!",
      { style: "led_matrix", accent: "#38bdf8" }
    ),
    buildSignTex(
      "ALL 3 ML SEALS GREEN // VAULT OPEN",
      "ENTER NORTH VAULT -> SCORE 26 TEST VIALS ONCE!",
      { style: "led_matrix", accent: "#10b981" }
    ),
  ];
  const airlockStatusSign = kit.addSign(
    4.3,
    0.58,
    0,
    3.52,
    -4.68,
    0,
    "NORTH TEST VAULT // LOCKED (0/3 SEALS)",
    "PURGE WEST SPLIT, EAST PIPELINE & CENTER LADDER",
    { style: "led_matrix", accent: "#f43f5e" }
  );

  // =========================================================================
  // CENTERPIECE: TWIN-DRUM PREDICTIVE BIOREACTOR & 4-RUNG MODEL LADDER (0, 0, 3.5)
  // =========================================================================
  const reactorBaseX = 0.0;
  const reactorBaseZ = 3.5;

  // Raised octagonal/stepped plinth (y: 0.02..0.34)
  kit.addBox(5.4, 0.32, 2.7, reactorBaseX, 0.18, reactorBaseZ, darkIronMat, {
    collide: true,
    colliderId: "bioreactor_plinth",
  });
  kit.addBox(5.56, 0.06, 2.86, reactorBaseX, 0.39, reactorBaseZ, burnishedBrassMat);

  // Left Drum: 75 TRAINING VIALS + 5 Rotating StratifiedKFold Rings (x = -1.72, z = 3.35)
  const trainDrumX = -1.72;
  const drumZ = 3.35;
  const trainCapBot = new THREE.Mesh(new THREE.CylinderGeometry(1.04, 1.08, 0.14, 16), burnishedBrassMat);
  trainCapBot.position.set(trainDrumX, 0.52, drumZ);
  const trainGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.96, 1.92, 16), trainDrumGlassMat);
  trainGlass.position.set(trainDrumX, 1.58, drumZ);
  const trainCoreMat = kit.makeBasicMat({ color: 0xf43f5e });
  const trainCoreRod = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.76, 12), trainCoreMat);
  trainCoreRod.position.set(trainDrumX, 1.58, drumZ);
  const trainCapTop = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.04, 0.16, 16), burnishedBrassMat);
  trainCapTop.position.set(trainDrumX, 2.65, drumZ);
  kit.worldGroup.add(trainCapBot, trainGlass, trainCoreRod, trainCapTop);

  const cvRings = [];
  const cvRingMat = kit.makeStdMat({
    color: 0xf59e0b,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.35,
    roughness: 0.28,
    metalness: 0.75,
  });
  for (let i = 0; i < 5; i++) {
    const ringPivot = new THREE.Group();
    ringPivot.position.set(trainDrumX, 0.86 + i * 0.36, drumZ);
    const torus = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.036, 6, 18), cvRingMat);
    torus.rotation.x = Math.PI * 0.5;
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.08), burnishedBrassMat);
    fin.position.set(1.09, 0, 0);
    ringPivot.add(torus, fin);
    kit.worldGroup.add(ringPivot);
    cvRings.push(ringPivot);
  }

  kit.addSign(
    1.85,
    0.34,
    trainDrumX,
    2.96,
    drumZ + 0.92,
    0,
    "75 TRAIN POOL (5-FOLD CV)",
    "PRACTICE PATIENTS ONLY",
    { style: "brass_plate" }
  );

  // Right Drum: 26 SEALED TEST VIALS behind Armor Ribs & Padlock (x = +1.72, z = 3.35)
  const testDrumX = 1.72;
  const testCapBot = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 1.02, 0.14, 16), darkIronMat);
  testCapBot.position.set(testDrumX, 0.52, drumZ);
  const testGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 1.92, 16), testDrumGlassMat);
  testGlass.position.set(testDrumX, 1.58, drumZ);
  const testCoreMat = kit.makeBasicMat({ color: 0x0ea5e9 });
  const testCoreRod = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.76, 12), testCoreMat);
  testCoreRod.position.set(testDrumX, 1.58, drumZ);
  const testCapTop = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 0.98, 0.16, 16), darkIronMat);
  testCapTop.position.set(testDrumX, 2.65, drumZ);
  kit.worldGroup.add(testCapBot, testGlass, testCoreRod, testCapTop);

  // 4 Vertical Armor Cage Bars + Front Padlock on the 26-Vial Sealed Test Drum
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
    kit.addBox(
      0.08,
      1.86,
      0.08,
      testDrumX + Math.cos(ang) * 0.98,
      1.58,
      drumZ + Math.sin(ang) * 0.98,
      darkIronMat
    );
  }
  const testPadlockMat = kit.makeBasicMat({ color: 0xfacc15 });
  const testPadlockBody = kit.addBox(0.32, 0.34, 0.12, testDrumX, 1.52, drumZ + 1.02, testPadlockMat);

  kit.addSign(
    1.85,
    0.34,
    testDrumX,
    2.96,
    drumZ + 0.92,
    0,
    "26 SEALED TEST VAULT",
    "PADLOCKED: OPEN ONCE AT END",
    { style: "brass_plate" }
  );

  // 4 Glowing Crimson "57 Shared Patients" Leak Bridges connecting Left & Right Drums!
  const leakBridgeMat = kit.makeBasicMat({ color: 0xf43f5e });
  const leakBridgeMeshes = [];
  for (let i = 0; i < 4; i++) {
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 1.36, 8), leakBridgeMat);
    tube.rotation.z = Math.PI * 0.5;
    tube.position.set(0.0, 0.98 + i * 0.38, drumZ);
    kit.worldGroup.add(tube);
    leakBridgeMeshes.push(tube);
  }

  // Boasting Overhead Mirage Banner above the Bioreactor (faces South toward arriving player!)
  const mirageBannerTextures = {
    leaked: buildSignTex(
      "CHAMPION AI DEPLOYED // 0.952 ROC-AUC!",
      "303 VISITS · 57 SHARED PATIENTS LEAKING + 100-TREE OVERFIT",
      { style: "led_matrix", accent: "#f43f5e" }
    ),
    splitFixed: buildSignTex(
      "ROW-SPLIT MIRAGE PURGED: 0.952 -> 0.704",
      "0 SHARED PATIENTS! SEAL EAST PIPELINE & SHIFT MODEL LADDER",
      { style: "led_matrix", accent: "#f59e0b" }
    ),
    readyForLadder: buildSignTex(
      "SEALS 1 & 2 GREEN // SHIFT MODEL LADDER!",
      "PRESS [E] ON 4-RUNG GEARBOX -> 0.752 5-FOLD CV",
      { style: "led_matrix", accent: "#38bdf8" }
    ),
    ladderLocked: buildSignTex(
      "MODEL LADDER LOCKED // 0.752 5-FOLD CV",
      "NORTH VAULT OPEN -> SCORE 26 SEALED TEST VIALS ONCE!",
      { style: "led_matrix", accent: "#10b981" }
    ),
    finalVerified: buildSignTex(
      "SEALED TEST VAULT: 0.787 ROC-AUC VERIFIED",
      "GROUPED VISITS 0.704 · BRIER 0.184 · B6 LIFT OPEN!",
      { style: "led_matrix", accent: "#10b981" }
    ),
  };
  const mirageBannerSign = kit.addSign(
    5.2,
    0.74,
    0.0,
    3.62,
    4.92,
    0,
    "CHAMPION AI DEPLOYED // 0.952 ROC-AUC!",
    "303 VISITS · 57 SHARED PATIENTS LEAKING + 100-TREE OVERFIT",
    { style: "led_matrix", accent: "#f43f5e" }
  );

  // Front 4-Rung Model Ladder Gearbox & Overhead Brass Gantry Frame
  kit.addBox(1.56, 1.02, 0.74, 0.0, 0.54, 5.22, darkIronMat, {
    collide: true,
    colliderId: "model_ladder_pedestal",
  });
  kit.addBox(1.66, 0.07, 0.82, 0.0, 1.105, 5.22, burnishedBrassMat);
  const ladderGearMesh = build3DGearProp(kit.makeStdMat, {
    radius: 0.34,
    thickness: 0.09,
    color: 0xd97706,
    hubColor: 0xfef08a,
  });
  ladderGearMesh.position.set(-0.46, 1.46, 5.24);
  kit.worldGroup.add(ladderGearMesh);

  const ladderLeverPivot = new THREE.Group();
  ladderLeverPivot.position.set(0.26, 1.24, 5.34);
  ladderLeverPivot.rotation.x = ladderLeverAngle;
  const ladderArm = kit.addBox(0.08, 0.56, 0.08, 0, 0.28, 0, burnishedBrassMat, {
    parent: ladderLeverPivot,
  });
  const ladderKnobMat = kit.makeBasicMat({ color: 0xf43f5e });
  kit.addBox(0.24, 0.12, 0.14, 0, 0.58, 0, ladderKnobMat, { parent: ladderLeverPivot });
  kit.worldGroup.add(ladderLeverPivot);

  // Overhead gantry frame above the 4-Rung Model Ladder
  kit.addBox(0.14, 1.40, 0.14, -0.68, 1.87, 5.05, darkIronMat);
  kit.addBox(0.14, 1.40, 0.14, 0.68, 1.87, 5.05, darkIronMat);
  kit.addBox(1.52, 0.14, 0.16, 0.0, 2.68, 5.05, burnishedBrassMat);

  let ladderCallout = null;
  let ladderItem = null;

  const ladderGroup = new THREE.Group();
  ladderGroup.position.set(0.0, 1.18, 5.38);
  kit.worldGroup.add(ladderGroup);
  ladderCallout = kit.attachDiegeticCallout(ladderGroup, {
    icon: "gear",
    title: "4-RUNG MODEL LADDER",
    subtitle: "LOCK WEST & EAST SEALS FIRST",
    bg: "rgba(28, 14, 8, 0.94)",
    accent: "#f59e0b",
    fg: "#fef3c7",
    y: 0.72,
  });

  ladderItem = kit.registerInteractable({
    id: "ep5_model_ladder",
    type: "model_ladder",
    title: "4-Rung Model Ladder Gearbox",
    prompt: "Shift 4-Rung Model Ladder Gearbox (5-Fold CV Selection)",
    position: new THREE.Vector3(0.0, 1.22, 5.45),
    mesh: ladderArm,
    callout: ladderCallout,
    enabled: false,
    isControl: true,
    radius: 2.5,
  });

  // =========================================================================
  // ZONE 2 – WEST SPLIT SWITCHYARD & BASELINE BAY (x: -20.96..-11.02, z: -2.46..9.46)
  // =========================================================================
  kit.addBox(9.94, 0.3, 11.92, -15.99, -0.15, 3.5, wingFloorMat, { name: "z2_floor" });
  kit.addBox(9.94, 0.3, 11.92, -15.99, 4.0, 3.5, ceilingMat, { name: "z2_ceiling" });

  kit.addBox(0.48, 4.45, 12.88, -21.24, 1.925, 3.5, copperWallMat, {
    collide: true,
    colliderId: "z2_wall_west",
  });
  kit.addBox(10.44, 4.45, 0.48, -16.24, 1.925, 9.74, copperWallMat, {
    collide: true,
    colliderId: "z2_wall_south",
  });
  kit.addBox(10.44, 4.45, 0.48, -16.24, 1.925, -2.74, copperWallMat, {
    collide: true,
    colliderId: "z2_wall_north",
  });

  kit.addSign(
    4.6,
    0.62,
    -20.9,
    2.78,
    2.2,
    Math.PI * 0.5,
    "DEPLOYMENT-MATCHED SPLITS & BASELINES",
    "303 VISITS: ROW SPLIT 0.952 (57 SHARED) -> GROUPED 0.704 (0 SHARED)",
    { style: "clinical_chart" }
  );

  // Two-Pan Brass Baseline Balance Scale & Vial Rail Switchyard at (-16.4, 0, 3.2)
  const westRigGroup = new THREE.Group();
  westRigGroup.position.set(-16.4, 0, 3.2);
  kit.worldGroup.add(westRigGroup);

  kit.addBox(1.86, 0.82, 1.16, 0, 0.43, 0, darkIronMat, { parent: westRigGroup });
  kit.addBox(1.96, 0.06, 1.26, 0, 0.89, 0, burnishedBrassMat, { parent: westRigGroup });
  kit.addCollider(-17.4, -15.4, 0, 1.5, 2.55, 3.85, "z2_switchyard_bench", true);

  // Balance Scale Mast & Tilting Beam
  kit.addBox(0.12, 0.78, 0.12, 0, 1.34, -0.18, burnishedBrassMat, { parent: westRigGroup });
  const scaleBeamPivot = new THREE.Group();
  scaleBeamPivot.position.set(0, 1.78, -0.02);
  scaleBeamPivot.rotation.z = balanceTiltAngle;
  kit.addBox(1.36, 0.07, 0.08, 0, 0, 0, burnishedBrassMat, { parent: scaleBeamPivot });
  // Left pan: Dummy 0.500 lead weight; Right pan: Candidate Model Flask
  kit.addBox(0.32, 0.24, 0.28, -0.58, -0.22, 0, slateInactiveMat, { parent: scaleBeamPivot });
  const modelFlaskMat = kit.makeBasicMat({ color: 0xf59e0b });
  kit.addBox(0.28, 0.30, 0.28, 0.58, -0.22, 0, modelFlaskMat, { parent: scaleBeamPivot });
  westRigGroup.add(scaleBeamPivot);

  // Vial Rail Switch Arm on front of bench
  const switchArmPivot = new THREE.Group();
  switchArmPivot.position.set(0, 0.985, 0.32);
  switchArmPivot.rotation.y = railSwitchAngle;
  const switchRailBar = kit.addBox(0.84, 0.06, 0.12, 0, 0, 0, copperPipeMat, {
    parent: switchArmPivot,
  });
  westRigGroup.add(switchArmPivot);

  const westRigCallout = kit.attachDiegeticCallout(westRigGroup, {
    icon: "wheel",
    title: "SPLIT & BASELINE RIG",
    subtitle: "[E] FIX 0.952 ROW-SPLIT LEAK",
    bg: "rgba(26, 15, 5, 0.95)",
    accent: "#fbbf24",
    fg: "#fef3c7",
    y: 2.15,
  });

  const westRigItem = kit.registerInteractable({
    id: "ep5_split_baseline_rig",
    type: "west_split_rig",
    title: "Patient-Grouped Split Switchyard & Baseline Scale",
    prompt: "Operate Split Switchyard & Baseline Scale",
    position: new THREE.Vector3(-16.4, 1.15, 3.2),
    mesh: switchRailBar,
    callout: westRigCallout,
    isControl: true,
    radius: 2.55,
  });

  // Glass Dosing Booth in SW Corner of Zone 2 holding Survivor SUBJ-005 (-19.0, 0, 7.5)
  // Fixed East glass wall of booth (x = -17.15, z: 5.85..9.42) + Fixed North glass panel (x: -20.90..-19.25, z = 5.85)
  kit.addBox(0.12, 2.75, 3.54, -17.15, 1.41, 7.64, boothGlassMat);
  kit.addCollider(-17.26, -17.04, 0, 2.8, 5.84, 9.45, "z2_booth_east_wall", true);
  kit.addBox(1.66, 2.75, 0.12, -20.08, 1.41, 5.85, boothGlassMat);
  kit.addCollider(-20.95, -19.22, 0, 2.8, 5.75, 5.95, "z2_booth_north_fixed", true);

  // Sliding Door of SUBJ-005's Booth (x: -19.18..-17.24 at z = 5.85)
  const boothSlidingDoor = kit.addBox(1.92, 2.68, 0.10, -18.21, 1.38, 5.72, ep5LeafDoorMat);
  const boothDoorCollider = kit.addCollider(-19.22, -17.18, 0, 2.8, 5.64, 5.96, "z2_booth_door", true);

  const boothOpenTex = buildSignTex(
    "DOSING BOOTH OPEN // SUBJ-005",
    "WALK INSIDE TO RESCUE SUBJ-005 [E]",
    { style: "nest_acrylic", accent: "#10b981" }
  );
  const boothSign = kit.addSign(
    2.1,
    0.38,
    -18.3,
    2.96,
    5.66,
    Math.PI,
    "DOSING BOOTH // SUBJ-005 (DRUG)",
    "SEAL 1 UNLOCKS BOOTH DOOR",
    { style: "nest_acrylic" }
  );

  // Tactical Cryo Canister in Zone 2 (clear of SUBJ-005's booth!)
  kit.addCryoBarrel("ep5_cryo_west", -14.6, 0.0, 1.2);

  // =========================================================================
  // ZONE 3 – EAST PIPELINE & CALIBRATION SLUICE (x: 11.02..20.96, z: -2.46..9.46)
  // =========================================================================
  kit.addBox(9.94, 0.3, 11.92, 15.99, -0.15, 3.5, wingFloorMat, { name: "z3_floor" });
  kit.addBox(9.94, 0.3, 11.92, 15.99, 4.0, 3.5, ceilingMat, { name: "z3_ceiling" });

  kit.addBox(0.48, 4.45, 12.88, 21.24, 1.925, 3.5, copperWallMat, {
    collide: true,
    colliderId: "z3_wall_east",
  });
  kit.addBox(10.44, 4.45, 0.48, 16.24, 1.925, 9.74, copperWallMat, {
    collide: true,
    colliderId: "z3_wall_south",
  });
  kit.addBox(10.44, 4.45, 0.48, 16.24, 1.925, -2.74, copperWallMat, {
    collide: true,
    colliderId: "z3_wall_north",
  });

  kit.addSign(
    4.6,
    0.62,
    20.9,
    2.92,
    2.7,
    -Math.PI * 0.5,
    "SKLEARN PIPELINE & 45-DEG CALIBRATION",
    "FIT IMPUTER+SCALER INSIDE TRAIN · BRIER 0.128 -> 0.111 · +-0.74%",
    { style: "clinical_chart" }
  );

  // 3-Filter Copper & Glass Manifold along East Wall (x = 19.35, z = 4.9, 2.7, 0.5)
  const filterLabels = [
    { z: 4.9, top: "1. SIMPLEIMPUTER", sub: "TRAIN MEDIAN ONLY" },
    { z: 2.7, top: "2. STANDARDSCALER", sub: "MEAN=0, SD=1 RULER" },
    { z: 0.5, top: "3. CALIBRATOR + OHE", sub: "SIGMOID 45 DEG + 0.14" },
  ];
  for (let i = 0; i < filterLabels.length; i++) {
    const fz = filterLabels[i].z;
    kit.addBox(0.84, 0.44, 0.84, 19.55, 0.24, fz, darkIronMat, {
      collide: true,
      colliderId: `z3_filter_${i}`,
    });
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.32, 14), testDrumGlassMat);
    cyl.position.set(19.55, 1.18, fz);
    kit.worldGroup.add(cyl);
    kit.addBox(0.80, 0.12, 0.80, 19.55, 1.935, fz, copperPipeMat);
    kit.addSign(1.25, 0.30, 19.05, 2.18, fz, -Math.PI * 0.5, filterLabels[i].top, filterLabels[i].sub, {
      style: "brass_plate",
    });
  }

  // Violet Week-4 Future Pipe & Red 101-Row Pre-Split Bypass Pipe (drain out on Valve 1!)
  const eastWeek4PipeMat = kit.makeBasicMat({ color: 0xc084fc });
  const eastPresplitPipeMat = kit.makeBasicMat({ color: 0xf43f5e });
  const wk4Pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.2, 10), eastWeek4PipeMat);
  wk4Pipe.rotation.x = Math.PI * 0.5;
  wk4Pipe.position.set(19.95, 1.54, 2.7);
  const prePipe = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.2, 10), eastPresplitPipeMat);
  prePipe.rotation.x = Math.PI * 0.5;
  prePipe.position.set(19.95, 0.92, 2.7);
  kit.worldGroup.add(wk4Pipe, prePipe);

  // 45-Degree Reliability Laser Tube between Filter 2 & Filter 3 (z = 1.6)
  const calLaserPivot = new THREE.Group();
  calLaserPivot.position.set(19.22, 1.25, 1.6);
  calLaserPivot.rotation.x = calLaserAngle;
  const calLaserBarMat = kit.makeBasicMat({ color: 0xf43f5e });
  kit.addBox(0.06, 0.06, 1.15, 0, 0, 0, calLaserBarMat, { parent: calLaserPivot });
  kit.worldGroup.add(calLaserPivot);

  // Valve 1 (z = 4.6): Seal make_pipeline & Cut Week-4 / Pre-Split Leaks
  const valve1Group = new THREE.Group();
  valve1Group.position.set(18.65, 1.12, 4.6);
  const valve1Wheel = buildSpokedWheelProp(kit.makeStdMat, {
    radius: 0.42,
    tube: 0.048,
    rimColor: 0xd97706,
    hubColor: 0xfef08a,
  });
  valve1Wheel.rotation.y = -Math.PI * 0.5;
  valve1Group.add(valve1Wheel);
  kit.worldGroup.add(valve1Group);
  kit.addCollider(18.25, 19.15, 0, 1.55, 4.15, 5.05, "z3_valve1_col", true);

  const valve1Callout = kit.attachDiegeticCallout(valve1Group, {
    icon: "valve",
    title: "VALVE 1: MAKE_PIPELINE",
    subtitle: "[E] CUT PRE-SPLIT & WEEK-4 LEAK",
    bg: "rgba(26, 15, 5, 0.95)",
    accent: "#fbbf24",
    fg: "#fef3c7",
    y: 0.68,
  });

  const valve1Item = kit.registerInteractable({
    id: "ep5_valve_pipeline",
    type: "east_valve_1",
    title: "Manifold Valve 1: Leak-Free make_pipeline",
    prompt: "Turn Valve 1: Seal make_pipeline Inside Train Split",
    position: new THREE.Vector3(18.55, 1.12, 4.6),
    mesh: valve1Wheel,
    callout: valve1Callout,
    isControl: true,
    radius: 2.45,
  });

  // Valve 2 (z = 0.8): 45-Deg Sigmoid Calibration, 0.14 Cutoff & Conformal Band
  const valve2Group = new THREE.Group();
  valve2Group.position.set(18.65, 1.12, 0.8);
  const valve2Wheel = buildSpokedWheelProp(kit.makeStdMat, {
    radius: 0.42,
    tube: 0.048,
    rimColor: 0x0284c7,
    hubColor: 0xe0f2fe,
  });
  valve2Wheel.rotation.y = -Math.PI * 0.5;
  valve2Group.add(valve2Wheel);
  kit.worldGroup.add(valve2Group);
  kit.addCollider(18.25, 19.15, 0, 1.55, 0.35, 1.25, "z3_valve2_col", true);

  const valve2Callout = kit.attachDiegeticCallout(valve2Group, {
    icon: "valve",
    title: "VALVE 2: CALIBRATION",
    subtitle: "TURN VALVE 1 FIRST",
    bg: "rgba(12, 22, 32, 0.95)",
    accent: "#64748b",
    fg: "#e0f2fe",
    y: 0.68,
  });

  const valve2Item = kit.registerInteractable({
    id: "ep5_valve_calibration",
    type: "east_valve_2",
    title: "Manifold Valve 2: Sigmoid Calibration & Conformal Band",
    prompt: "Turn Valve 2: Calibrate Probabilities & 0.14 Cutoff",
    position: new THREE.Vector3(18.55, 1.12, 0.8),
    mesh: valve2Wheel,
    callout: valve2Callout,
    enabled: false,
    isControl: true,
    radius: 2.45,
  });

  // Zone 3 Clue Desk (Ridge/Lasso + SiteD Shift + Bootstrap vs Conformal, Stamp #3)
  const eastNoteGroup = new THREE.Group();
  eastNoteGroup.position.set(15.2, 0, 7.8);
  kit.addBox(1.16, 0.78, 0.76, 0, 0.41, 0, darkIronMat, { parent: eastNoteGroup });
  const eastNoteSheet = kit.addBox(0.74, 0.05, 0.52, 0, 0.855, 0, burnishedBrassMat, {
    parent: eastNoteGroup,
  });
  const eastNoteCallout = kit.attachDiegeticCallout(eastNoteGroup, {
    icon: "clue",
    title: "WEIGHTS & SHIFT LOG",
    subtitle: "[E] LASSO, SITED & ERROR BARS",
    bg: "rgba(9, 25, 21, 0.94)",
    accent: "#fbbf24",
    fg: "#fef3c7",
    y: 1.48,
    isClue: true,
  });
  kit.worldGroup.add(eastNoteGroup);
  kit.addCollider(14.56, 15.84, 0, 1.05, 7.36, 8.24, "z3_clue_desk", true);

  kit.registerInteractable({
    id: "ep5_clue_regularization_shift",
    type: "clue",
    title: "Regularization, SiteD Shift & Two Kinds of Error Bars",
    subtitle: "RIDGE / LASSO // DATASET SHIFT & CONFORMAL BANDS",
    prompt: "Read Regularization & Dataset-Shift Log",
    position: new THREE.Vector3(15.2, 0.98, 7.8),
    mesh: eastNoteSheet,
    callout: eastNoteCallout,
    stampSlot: 3,
    stampId: 3,
    radius: 2.4,
    lines: [
      "<strong>Ridge (L2) vs. Lasso (L1):</strong> Standardize columns first so <code>triglycerides</code> (~200) and <code>hba1c</code> (~8) face an equal penalty. Lasso zeros <code>weight_kg</code> beside correlated twin <code>baseline_bmi</code> – a <code>0.000</code> Lasso weight <em>never</em> proves zero biology!",
      "<strong>Uncertainty &amp; SiteD Shift:</strong> Separate a <strong>Bootstrap 95% CI</strong> on a dataset metric (<code>[0.516, 0.844]</code> PR-AUC) from a <strong>90% Split Conformal Band</strong> on 1 patient (<code>+-0.74%</code>, covering <code>25/26</code>). At <code>SiteD</code>, lower positive rate (<code>37.4% -&gt; 13.2%</code>) shifts probability calibration even when <code>ROC-AUC = 0.935</code> holds!",
    ],
  });

  // Zone 3 Supply Cache
  addSupplyPedestal(13.6, -1.2, 0.92, 0.74, "z3_ammo");
  kit.addPickupAmmo("ep5_ammo_east", 13.6, 0.85, -1.2, 5);

  // =========================================================================
  // ZONE 4 – NORTH SEALED TEST SIGN-OFF VAULT (x: -7.46..7.46, z: -20.46..-5.28)
  // =========================================================================
  kit.addBox(14.92, 0.3, 15.18, 0, -0.15, -12.87, landingFloorMat, { name: "z4_floor" });
  kit.addBox(14.92, 0.3, 15.18, 0, 4.2, -12.87, ceilingMat, { name: "z4_ceiling" });

  kit.addBox(0.48, 4.65, 15.18, -7.74, 2.025, -12.87, vaultWallMat, {
    collide: true,
    colliderId: "z4_wall_west",
  });

  // East Wall of Zone 4 with Secret Door cutout (z: -14.62..-12.38, span 2.24 at z = -13.50)
  kit.addBox(0.48, 4.65, 7.06, 7.74, 2.025, -8.81, vaultWallMat, {
    collide: true,
    colliderId: "z4_wall_east_south",
  });
  kit.addBox(0.48, 4.65, 5.8, 7.74, 2.025, -17.56, vaultWallMat, {
    collide: true,
    colliderId: "z4_wall_east_north",
  });
  kit.addBox(0.48, 1.4, 2.24, 7.74, 3.65, -13.5, vaultWallMat, {
    collide: true,
    colliderId: "z4_wall_east_secret_lintel",
  });
  kit.addBox(0.48, 0.3, 2.24, 7.74, -0.17, -13.5, landingFloorMat, {
    name: "z4_secret_threshold",
  });

  // North Wall of Zone 4 with B6 Lift Doorway (x: -1.85..1.85 at z = -20.74)
  kit.addBox(5.61, 4.65, 0.48, -4.695, 2.025, -20.74, vaultWallMat, {
    collide: true,
    colliderId: "z4_north_west",
  });
  kit.addBox(5.61, 4.65, 0.48, 4.695, 2.025, -20.74, vaultWallMat, {
    collide: true,
    colliderId: "z4_north_east",
  });
  kit.addBox(3.7, 1.35, 0.48, 0, 3.675, -20.74, vaultWallMat, {
    collide: true,
    colliderId: "z4_north_lintel",
  });
  kit.addBox(3.62, 0.3, 0.48, 0, -0.15, -20.74, landingFloorMat, { name: "z4_z5_threshold" });

  const liftDoorLeft = kit.addBox(1.8, 2.94, 0.16, -0.92, 1.5, -20.74, ep5LeafDoorMat);
  const liftDoorRight = kit.addBox(1.8, 2.94, 0.16, 0.92, 1.5, -20.74, ep5LeafDoorMat);
  const liftGateCollider = kit.addCollider(-1.9, 1.9, 0, 3.05, -20.98, -20.5, "z4_lift_gate", true);

  const liftGateClosedTex = buildSignTex(
    "SUB-LEVEL B6 LIFT // NEURAL RAG ARCHIVE",
    "LOCKED – VERIFY SEALED TEST CONSOLE (0.787) FIRST",
    { style: "led_matrix", accent: "#f59e0b" }
  );
  const liftGateOpenTex = buildSignTex(
    "SUB-LEVEL B6 LIFT // READY FOR DESCENT",
    "0.787 DAY-0 & 0.704 GROUPED AUDIT VERIFIED!",
    { style: "exit_lightbox", accent: "#10b981" }
  );
  const liftGateSign = kit.addSign(
    3.5,
    0.52,
    0,
    3.38,
    -20.42,
    0,
    "SUB-LEVEL B6 LIFT // NEURAL RAG ARCHIVE",
    "LOCKED – VERIFY SEALED TEST CONSOLE (0.787) FIRST",
    { style: "led_matrix", accent: "#f59e0b" }
  );
  void liftGateClosedTex;

  // Mr. X-04 Off-Duty Clipboard Cameo inside North Vault (-3.8, 0, -7.2)
  const mrxRig = buildTrenchcoatTyrantRig(kit.makeMat, kit.makeBasicMat, kit.makeStdMat);
  mrxRig.group.position.set(-3.8, 0.02, -7.2);
  mrxRig.group.rotation.y = 0.55;
  kit.worldGroup.add(mrxRig.group);
  kit.addCollider(-4.35, -3.25, 0, 1.42, -7.75, -6.65, "z4_mrx_cameo", true);

  const mrxCallout = kit.attachDiegeticCallout(mrxRig.group, {
    icon: "clue",
    title: "AUDITOR MR. X-04",
    subtitle: "[E] 0.952 REJECTION CLIPBOARD",
    bg: "rgba(14, 16, 22, 0.95)",
    accent: "#38bdf8",
    fg: "#f8fafc",
    y: 1.72,
    isClue: true,
  });

  kit.registerInteractable({
    id: "ep5_mrx_npc",
    type: "clue",
    title: "Compliance Auditor Mr. X-04 – Model Validation Sign-Off",
    subtitle: "D.D.L.S. QA LEDGER // LOCKED TEST VAULT DISCIPLINE",
    prompt: "Speak with Compliance Auditor Mr. X-04",
    position: new THREE.Vector3(-3.8, 1.35, -7.2),
    mesh: mrxRig.torso,
    callout: mrxCallout,
    radius: 2.55,
    lines: [
      "<strong>Mr. X-04 adjusts his black fedora:</strong> “DEV-LAPTOP-07 boasted <code>0.952 ROC-AUC</code> because 57 patients sat on both sides of a random row split. Your <code>GroupShuffleSplit</code> dropped that mirage straight to <code>0.704</code>.”",
      "<strong>Final Exam Rule:</strong> “Never test 150 hyperparameter tweaks against the 26-vial Sealed Test Vault – peeking repeatedly turns a test set into optimistic validation. Open it <em>once</em> on the console ahead.”",
    ],
  });

  // PCA (53/60 SiteD) & Permutation Importance != Causality Wall Stand (-4.6, 0, -16.4)
  const pcaStandGroup = new THREE.Group();
  pcaStandGroup.position.set(-4.6, 0, -16.4);
  kit.addBox(1.24, 0.88, 0.68, 0, 0.46, 0, darkIronMat, { parent: pcaStandGroup });
  const pcaTablet = kit.addBox(1.14, 0.07, 0.56, 0, 0.98, 0, burnishedBrassMat, {
    parent: pcaStandGroup,
    rotX: 0.28,
  });
  const pcaCallout = kit.attachDiegeticCallout(pcaStandGroup, {
    icon: "clue",
    title: "PCA & IMPORTANCE STAND",
    subtitle: "[E] SITED CLUSTER & CAUSALITY",
    bg: "rgba(9, 25, 21, 0.94)",
    accent: "#fbbf24",
    fg: "#fef3c7",
    y: 1.62,
    isClue: true,
  });
  kit.worldGroup.add(pcaStandGroup);
  kit.addCollider(-5.28, -3.92, 0, 1.2, -16.82, -15.98, "z4_pca_stand", true);

  kit.addSign(
    2.6,
    0.58,
    -7.42,
    2.35,
    -16.4,
    Math.PI * 0.5,
    "PCA CLUSTER 2 = 53/60 SITED",
    "PERMUTATION: HBA1C -0.235 · BMI -0.134 != CAUSATION",
    { style: "clinical_chart" }
  );

  kit.registerInteractable({
    id: "ep5_clue_pca_importance",
    type: "clue",
    title: "Unsupervised PCA Audit & Feature Attribution Guardrails",
    subtitle: "BEFORE & AFTER MODELING // SITED DEMOGRAPHICS VS. CAUSALITY",
    prompt: "Inspect PCA & Permutation Importance Stand",
    position: new THREE.Vector3(-4.6, 1.05, -16.4),
    mesh: pcaTablet,
    callout: pcaCallout,
    stampSlot: 4,
    stampId: 4,
    radius: 2.45,
    lines: [
      "<strong>Before Modeling (PCA + K-Means):</strong> Projecting all <code>240</code> Day-0 patients (<code>35.3% + 18.0%</code> variance) puts <strong><code>53 of 60 SiteD</code></strong> adults in Cluster 2 – exposing Clinic D's older, higher-BMI intake rather than a new diabetes subtype (and K-Means always carves <em>k</em> clusters even in noise!).",
      "<strong>After Modeling (Permutation Importance &amp; SHAP):</strong> Shuffling Day-0 <code>hba1c</code> on the 26 held-out test rows drops ROC-AUC by <code>-0.235</code> and <code>baseline_bmi</code> by <code>-0.134</code>. Always score importance on <em>held-out test rows</em>, and never confuse predictive reliance with biological causation!",
    ],
  });

  // Final Sealed Test Vault Console (`ep5_terminal`, (0.0, 0, -18.0), facing South +Z)
  const consoleGroup = new THREE.Group();
  consoleGroup.position.set(0.0, 0, -18.0);
  kit.worldGroup.add(consoleGroup);

  kit.addBox(1.92, 0.92, 0.88, 0, 0.48, 0, darkIronMat, { parent: consoleGroup });
  kit.addBox(2.02, 0.06, 0.96, 0, 0.995, 0, burnishedBrassMat, { parent: consoleGroup });
  kit.addBox(1.18, 0.76, 0.44, 0, 1.44, -0.14, darkIronMat, { parent: consoleGroup });
  kit.addCollider(-1.05, 1.05, 0, 1.42, -18.52, -17.48, "z4_final_console", true);

  const consoleScreenSign = kit.addSign(
    1.04,
    0.58,
    0.0,
    1.43,
    -17.87,
    0,
    "ep05_ml_audit.ipynb // READY",
    "0.952->0.704 AUDIT & 0.787 SEALED TEST",
    { style: "crt_screen", singleSided: true }
  );

  const consoleCallout = kit.attachDiegeticCallout(consoleGroup, {
    icon: "clue",
    title: "SEALED TEST CONSOLE",
    subtitle: "[E] OPEN ep05_ml_audit.ipynb",
    bg: "rgba(6, 26, 22, 0.95)",
    accent: "#2dd4bf",
    fg: "#ecfdf5",
    y: 2.02,
  });

  kit.registerInteractable({
    id: "ep5_terminal",
    type: "terminal",
    terminalId: "ep5_terminal",
    title: "Sealed Test Vault & Leakage Audit Console",
    prompt: "Operate Sealed Test Vault Console (ep05_ml_audit.ipynb)",
    position: new THREE.Vector3(0.0, 1.25, -17.75),
    facingNormal: { x: 0, z: 1 },
    strictScreenView: true,
    mesh: consoleScreenSign.group,
    callout: consoleCallout,
    isControl: true,
    radius: 2.55,
  });

  // Zone 4 Tactical Cryo Canister (for the Vault Brute!)
  kit.addCryoBarrel("ep5_cryo_vault", 2.2, 0.0, -12.4);

  // =========================================================================
  // ZONE 5A – SECRET 2021 CLINICAL ML AUDIT ARCHIVE (x: 8.02..12.76, z: -16.08..-10.92)
  // =========================================================================
  kit.addBox(4.74, 0.3, 5.16, 10.39, -0.15, -13.5, landingFloorMat, { name: "z5_secret_floor" });
  kit.addBox(4.74, 0.3, 5.16, 10.39, 3.5, -13.5, ceilingMat, { name: "z5_secret_ceiling" });
  kit.addBox(0.48, 3.95, 5.72, 13.04, 1.675, -13.5, vaultWallMat, {
    collide: true,
    colliderId: "z5_secret_east",
  });
  kit.addBox(5.26, 3.95, 0.48, 10.65, 1.675, -10.64, vaultWallMat, {
    collide: true,
    colliderId: "z5_secret_south",
  });
  kit.addBox(5.26, 3.95, 0.48, 10.65, 1.675, -16.36, vaultWallMat, {
    collide: true,
    colliderId: "z5_secret_north",
  });

  kit.addBreakableSecret({
    id: "ep5_secret_wall",
    x: 7.74,
    y: 0.0,
    z: -13.5,
    kind: "wall",
    facing: "-x",
    w: 0.48,
    h: 2.92,
    d: 2.30,
    title: "SEALED 2021 CLINICAL ML ARCHIVE",
    prompt: "Kick Secret Barricade",
    onBreached: () => {
      secretVaultOpened = true;
    },
  });

  kit.addSign(
    3.6,
    0.58,
    12.72,
    2.25,
    -13.5,
    -Math.PI * 0.5,
    "ROBERTS ET AL. (2021) AUDIT: 0 / 62 USABLE",
    "2,212 COVID SCAN MODELS -> DUPLICATE LEAKS & RIBCAGE CONFOUNDING",
    { style: "brass_engraved" }
  );

  addSupplyPedestal(10.5, -13.5, 0.88, 0.88, "z5_relic_ped");
  kit.addGoldenRelic(
    "ep5_relic_roberts_covid",
    10.5,
    0.86,
    -13.5,
    "2021 Roberts 0/62 Clinical ML Audit Relic",
    [
      "<strong>0 of 62 Models Safe for Clinics (Nature Machine Intelligence, 2021):</strong> Screening 2,212 COVID-19 chest-scan ML studies found <em>zero</em> clinically deployable models!",
      "<strong>What Broke:</strong> Public repositories leaked duplicate patient scans across train/test, adult COVID scans were paired against pediatric controls (<em>ribcage-age</em> shortcut), and portable-scanner corner tags replaced real external-hospital validation.",
    ],
    4
  );

  addSupplyPedestal(11.4, -11.9, 0.82, 0.72, "z5_secret_ammo");
  kit.addPickupAmmo("ep5_secret_ammo", 11.4, 0.85, -11.9, 6);

  // =========================================================================
  // ZONE 5B – SUB-LEVEL B6 NEURAL RAG ARCHIVE LIFT (x: -2.88..2.88, z: -25.56..-21.02)
  // =========================================================================
  kit.addBox(5.76, 0.3, 4.54, 0, -0.15, -23.29, landingFloorMat, { name: "z5_lift_floor" });
  kit.addBox(5.76, 0.3, 4.54, 0, 3.4, -23.29, ceilingMat, { name: "z5_lift_ceiling" });
  kit.addBox(6.4, 3.85, 0.48, 0, 1.625, -25.84, vaultWallMat, {
    collide: true,
    colliderId: "z5_lift_north",
  });
  kit.addBox(0.48, 3.85, 4.54, -3.16, 1.625, -23.29, vaultWallMat, {
    collide: true,
    colliderId: "z5_lift_west",
  });
  kit.addBox(0.48, 3.85, 4.54, 3.16, 1.625, -23.29, vaultWallMat, {
    collide: true,
    colliderId: "z5_lift_east",
  });

  kit.addSign(
    3.6,
    0.54,
    0,
    2.38,
    -25.52,
    0,
    "DESCENT TO SUB-LEVEL B6 // NEURAL ARCHIVE",
    "NEXT ROTATION: CONTAINED HYBRID RAG & ABS-008 FIREWALL",
    { style: "industrial_placard" }
  );

  const leverGroup = new THREE.Group();
  leverGroup.position.set(0.0, 0, -24.8);
  kit.worldGroup.add(leverGroup);
  kit.addBox(0.66, 0.96, 0.48, 0, 0.5, 0, darkIronMat, { parent: leverGroup });
  kit.addCollider(-0.36, 0.36, 0, 1.25, -25.08, -24.52, "ep5_lever_col", true);
  const leverHandle = kit.addBox(0.32, 0.14, 0.14, 0, 1.16, 0.16, emeraldGlowMat, {
    parent: leverGroup,
  });
  const leverCallout = kit.attachDiegeticCallout(leverGroup, {
    icon: "checked",
    title: "B6 DESCENT LEVER",
    subtitle: "[E] COMPLETE SUB-LEVEL B5",
    bg: "rgba(5, 28, 19, 0.95)",
    accent: "#10b981",
    fg: "#ecfdf5",
    y: 1.64,
  });

  const elevatorLeverItem = kit.registerInteractable({
    id: "ep5_elevator_lever",
    type: "elevator_lever",
    title: "Sub-Level B6 Neural Archive Freight Lift Lever",
    prompt: "Pull Sub-Level B6 Descent Lever",
    position: new THREE.Vector3(0.0, 1.15, -24.8),
    mesh: leverHandle,
    callout: leverCallout,
    enabled: false,
    isControl: true,
    radius: 2.5,
  });

  // =========================================================================
  // ENEMIES (3 TOTAL) & SURVIVOR SUBJ-005 (1 TOTAL)
  // =========================================================================
  const enemySpawns = [
    {
      id: "ep5_stalker_west",
      kind: "stalker",
      title: "Row-Split Leak Stalker",
      x: -14.2,
      z: -0.4,
      yaw: 0.2,
      hp: 2,
      speed: 2.65,
      damage: 16,
      zoneId: ZONE_2.id,
      connectedZones: [ZONE_1.id],
      patrolA: new THREE.Vector3(-14.2, 0, -1.1),
      patrolB: new THREE.Vector3(-14.4, 0, 4.3),
      readout: {
        title: "ROW-SPLIT LEAK STALKER (HOSTILE)",
        badge: "INFECTED HOSTILE",
        status: "Patrolling West Switchyard – shoot Cryo Tank (-14.6, 1.2) to freeze!",
        lines: ["Hostile lab technician – rupture nearby Cryo Tank, then [F] shatter!"],
        hint: "Headshot with [LMB] or detonate Cryo Tank!",
      },
    },
    {
      id: "ep5_stalker_east",
      kind: "stalker",
      title: "Uncalibrated Drift Stalker",
      x: 15.4,
      z: 0.6,
      yaw: -0.3,
      hp: 2,
      speed: 2.65,
      damage: 16,
      zoneId: ZONE_3.id,
      connectedZones: [ZONE_1.id],
      patrolA: new THREE.Vector3(15.4, 0, -0.9),
      patrolB: new THREE.Vector3(15.4, 0, 5.2),
      readout: {
        title: "UNCALIBRATED DRIFT STALKER (HOSTILE)",
        badge: "INFECTED HOSTILE",
        status: "Guarding East Pipeline Manifold – sedate with tranquilizer darts!",
        lines: ["Infected technician guarding the 2-valve preprocessing manifold."],
        hint: "Aim for a 1-dart headshot [LMB]!",
      },
    },
    {
      id: "ep5_brute_vault",
      kind: "brute",
      title: "Depth-25 Overfit Brute",
      x: -1.2,
      z: -12.8,
      yaw: 0.1,
      hp: 5,
      speed: 2.05,
      damage: 24,
      zoneId: ZONE_4.id,
      connectedZones: [],
      patrolA: new THREE.Vector3(-2.4, 0, -12.6),
      patrolB: new THREE.Vector3(2.2, 0, -13.2),
      readout: {
        title: "DEPTH-25 OVERFIT BRUTE (HEAVY HOSTILE)",
        badge: "HEAVY INFECTED HOSTILE",
        status: "Memorized 75 training rows at 1.000 AUC! Rupture Cryo Tank (2.2, -12.4)!",
        lines: ["Heavy Bioreactor Brute – detonate the Vault Cryo Tank to freeze & [F] shatter!"],
        hint: "Shoot Vault Cryo Tank, then press [F] Kick!",
      },
    },
  ];

  const survivorSpawns = [
    {
      id: "SUBJ-005",
      siteId: "SiteA",
      x: -19.0,
      z: 7.5,
      yaw: -0.55,
      isLocked: () => boothDoorCollider.enabled,
      prompt: "Rescue Patient SUBJ-005 (+5 Darts, +1 Med-Gel)",
      dartsReward: 5,
      medGelReward: 1,
      stampSlot: 2,
      stampId: 2,
      rescueTitle: "SUBJ-005 RESCUED – -1.90% RESPONDER & GROUP-SPLIT KEY",
      rescueMessage:
        "SUBJ-005 RESCUED! Day0 8.39% -> Week24 6.49% (-1.90%, age 43: Depth-2 Tree Leaf 2 responder & repeated-visit ID key)! (+5 Darts, +1 Med-Gel)",
      rescueNote:
        "SUBJ-005 (SiteA, Drug): Day0 8.39% -> Week4 7.47% -> Week24 6.49% (-1.90%, responder=1; age 43, BMI 31.9 repeated across visits exposed the 0.952 row-split leak!).",
      readout: {
        title: "PATIENT SUBJ-005 (UNINFECTED DRUG RESPONDER)",
        badge: "SAFE – DO NOT SHOOT",
        status: "SiteA, Drug group: Day0 8.39% -> Week24 6.49% (-1.90%, age 43)! Press [E] to rescue.",
        lines: [
          "Strong Drug responder (Day0 8.39% -> Week24 6.49%, change = -1.90%)! Walk in after Seal 1 opens the booth and press [E].",
        ],
        hint: "Walk close and press [E] to rescue (+5 Darts, +1 Med-Gel).",
      },
    },
  ];

  // =========================================================================
  // SPATIAL & COLLISION QUERIES
  // =========================================================================
  function getFloorHeightAt(_x, _z) {
    return 0.0;
  }

  function getLocalCeilingHeight(x, z) {
    if (z >= 14.0) return 3.8;
    if (z > -3.0 && (x <= -10.8 || x >= 10.8)) return 3.8;
    if (z <= -20.8) return 3.2;
    if (z <= -5.0 && x >= 7.8) return 3.3;
    if (z <= -5.0) return 4.0;
    return 4.6;
  }

  function getZoneAt(x, z) {
    if (z >= 14.0) return ZONE_0;
    if (z > -3.0 && x <= -10.8) return ZONE_2;
    if (z > -3.0 && x >= 10.8) return ZONE_3;
    if (z <= -20.8 || (z <= -5.0 && x >= 7.8)) return ZONE_5;
    if (z <= -5.0) return ZONE_4;
    return ZONE_1;
  }

  const { resolveMovement } = kit.buildSlidingCollisionHelpers(getFloorHeightAt);

  function unlockStampViaHelpers(helpers, slot, shortText) {
    if (typeof helpers?.unlockConceptStamp === "function") {
      helpers.unlockConceptStamp(slot, shortText);
    } else if (typeof helpers?.unlockStamp === "function") {
      helpers.unlockStamp(slot, shortText);
    }
  }

  function refreshAllVisualStates(helpers = null) {
    const eastDone = isEastManifoldLocked();
    const sealsCount = (westSplitLocked ? 1 : 0) + (eastDone ? 1 : 0) + (centerLadderLocked ? 1 : 0);

    westConduitMat.color.setHex(westSplitLocked ? 0x10b981 : 0xf59e0b);
    westSealCrystalMat.color.setHex(westSplitLocked ? 0x10b981 : 0xf59e0b);

    eastConduitMat.color.setHex(eastDone ? 0x10b981 : eastValve1Locked ? 0x38bdf8 : 0xf59e0b);
    eastSealCrystalMat.color.setHex(eastDone ? 0x10b981 : eastValve1Locked ? 0x38bdf8 : 0xf59e0b);

    centerConduitMat.color.setHex(
      centerLadderLocked ? 0x10b981 : overfitPinSnapped ? 0x38bdf8 : 0xf43f5e
    );
    centerSealCrystalMat.color.setHex(
      centerLadderLocked ? 0x10b981 : overfitPinSnapped ? 0x38bdf8 : 0xf43f5e
    );

    // Extinguish the 57 shared-patient crimson leak bridges once West GroupShuffleSplit locks!
    leakBridgeMat.color.setHex(westSplitLocked ? 0x1e293b : 0xf43f5e);

    // Unlock physical East Sluice Door automatically once West Split is locked!
    if (westSplitLocked && eastSluiceDoorCol.enabled) {
      eastSluiceDoorCol.enabled = false;
      eastSluiceStatusSign.setTexture(eastSluiceOpenTex);
      helpers?.audio?.playDoorSlide?.();
    }

    // Unlock Valve 2 once Valve 1 is sealed!
    if (eastValve1Locked && !valve2Item.enabled) {
      valve2Item.enabled = true;
      valve2Item.active = true;
    }

    // Automatically unlock the 4-Rung Model Ladder Gearbox for [E] once BOTH West & East conduits are green!
    if (westSplitLocked && eastDone && !overfitPinSnapped) {
      overfitPinSnapped = true;
      ladderKnobMat.color.setHex(0x38bdf8);
      ladderItem.enabled = true;
      ladderItem.active = true;
      ladderItem.prompt = "Shift 4-Rung Model Ladder Gearbox (5-Fold CV Selection)";
      ladderCallout.updateLabel({
        icon: "gear",
        title: "4-RUNG MODEL LADDER",
        subtitle: "[E] SHIFT TO LOGISTIC REG",
        bg: "rgba(6, 26, 36, 0.95)",
        accent: "#38bdf8",
        fg: "#e0f2fe",
      });
    }

    // Update CV rings & reactor core color
    if (centerLadderLocked) {
      trainCoreMat.color.setHex(0x10b981);
      cvRingMat.color.setHex(0x10b981);
      cvRingMat.emissive.setHex(0x10b981);
      reactorCoreLight.color.setHex(0x10b981);
    } else if (eastDone) {
      cvRingMat.color.setHex(0x38bdf8);
      cvRingMat.emissive.setHex(0x38bdf8);
    }

    airlockStatusSign.setTexture(airlockBannerTextures[sealsCount]);

    if (primaryConsoleSolved) {
      mirageBannerSign.setTexture(mirageBannerTextures.finalVerified);
    } else if (centerLadderLocked) {
      mirageBannerSign.setTexture(mirageBannerTextures.ladderLocked);
    } else if (westSplitLocked && eastDone) {
      mirageBannerSign.setTexture(mirageBannerTextures.readyForLadder);
    } else if (westSplitLocked) {
      mirageBannerSign.setTexture(mirageBannerTextures.splitFixed);
    } else {
      mirageBannerSign.setTexture(mirageBannerTextures.leaked);
    }

    if (isNorthVaultOpen() && airlockCollider.enabled) {
      airlockCollider.enabled = false;
      helpers?.audio?.playDoorSlide?.();
    }
  }

  // =========================================================================
  // INTERACTIVE MECHANISM HANDLERS (WEST SWITCHYARD, EAST 2 VALVES, CENTER LADDER)
  // =========================================================================
  function handleWorldInteract(item, helpers = {}) {
    if (!item) return false;

    // 1. WEST BAY: GroupShuffleSplit Switchyard & Baseline Balance Scale (`ep5_split_baseline_rig`)
    if (item.id === "ep5_split_baseline_rig") {
      const applyWestLock = () => {
        if (westSplitLocked) return;
        westSplitLocked = true;
        boothDoorCollider.enabled = false;
        boothSign.setTexture(boothOpenTex);
        modelFlaskMat.color.setHex(0x10b981);
        westRigCallout.updateLabel({
          icon: "checked",
          title: "SEAL 1: 0.952 -> 0.704 FIXED",
          subtitle: "GROUP SPLIT & BASELINE LOCKED",
          bg: "rgba(5, 28, 19, 0.95)",
          accent: "#10b981",
          fg: "#ecfdf5",
        });
        westRigItem.prompt = "Split Switchyard & Baseline Scale Verified (0.952 -> 0.704)";
        helpers.audio?.playLockSnap?.();
        helpers.audio?.playDoorSlide?.();
        helpers.flashScreen?.("heal-flash");
        unlockStampViaHelpers(
          helpers,
          1,
          "GroupShuffleSplit purged 57 shared patients (0.952 -> 0.704) & set 0.500 Dummy floor"
        );
        refreshAllVisualStates(helpers);
        helpers.showPickupShowcase?.({
          icon: "checked",
          kicker: "SEAL 1/3 GREEN – 0.952 MIRAGE DEFLATED TO 0.704!",
          title: "GroupShuffleSplit (0 Shared Patients) + Dummy 0.500 & PR-AUC Floor",
          rule: "<strong>Booth Unlocked:</strong> Rescue <strong>SUBJ-005</strong> nearby, then seal the <strong>East Pipeline Manifold</strong>!",
          accent: "#22c55e",
        });
        helpers.showSubtitle?.(
          "<strong>West Seal #1 Powered!</strong> Rotunda banner dropped <code>0.952 -&gt; 0.704</code> (0 shared patients) and <strong>SUBJ-005's</strong> glass booth opened!",
          "stamp",
          5200
        );
        helpers.updateHud?.();
        helpers.triggerNavigator?.(true, 3.8);
      };

      if (typeof helpers.openMechanismModal === "function") {
        helpers.openMechanismModal({
          toolBadge: "sklearn · splits & baselines",
          kicker: "SEAL 1/3 · WEST SPLIT SWITCHYARD & BASELINE SCALE",
          title: "Purge the 0.952 repeated-visit split mirage & beat an honest baseline floor",
          problemHtml:
            "<strong>Trap 1 (Repeated Visits):</strong> 303 check-ins come from 101 Drug patients (3 rows/person) – random row splits leak 57 people into both train and test. <strong>Trap 2 (Rare-Class Accuracy):</strong> On a 4%-active molecule screen, guessing 'inactive' every time scores 96.0% accuracy with 0 hits. Fix both:",
          getTelemetryHtml: (selIdx) => {
            const ok = selIdx === 1 || (selIdx === null && westSplitLocked);
            return `
              <div class="term-viz-plot">
                <div class="term-viz-topline">
                  <span>&gt;&gt;&gt; 303 early visits (101 Drug patients)</span>
                  <strong style="color:${ok ? "#4ade80" : "#fb7185"}">${ok ? "Shared = 0 (Honest 0.704)" : "Shared = 57 (FAKE 0.952!)"}</strong>
                </div>
                <svg viewBox="0 0 448 68" style="width:100%;height:auto;display:block" aria-label="Leakage & Baseline Bar Plot">
                  <rect x="92" y="10" width="${ok ? 148 : 326}" height="18" rx="3" fill="${ok ? "#10b981" : "#f43f5e"}"/>
                  <text x="8" y="23" fill="#cbd5e1" font-size="9.5" font-family="monospace">303 Visits</text>
                  <text x="${ok ? 248 : 330}" y="23" fill="#f8fafc" font-size="9.5" font-family="monospace" font-weight="700">${ok ? "0.704 GroupSplit (0 shared)" : "0.952 RowSplit (57 leaked!)"}</text>
                  <rect x="92" y="38" width="90" height="16" rx="3" fill="#64748b"/>
                  <text x="8" y="50" fill="#94a3b8" font-size="9.5" font-family="monospace">Baseline</text>
                  <text x="190" y="50" fill="#fde047" font-size="9.5" font-family="monospace">Dummy 0.500 AUC (96% acc = 0 hits!)</text>
                </svg>
              </div>`;
          },
          selectedIndex: westSplitLocked ? 1 : null,
          alreadySolved: westSplitLocked,
          confirmLabel: "LOCK SPLIT & BASELINE [Enter]",
          options: [
            {
              title: 'train_test_split(early_303)  # + report 96.0% raw accuracy',
              sub: "Split 303 visit rows randomly and rank rare screens by raw % accuracy",
              correct: false,
              feedback:
                "Random row splitting puts 57 of 101 patients in BOTH train and test (0.952 lookup mirage), while guessing 'inactive' hits 96.0% accuracy with 0 active hits!",
            },
            {
              title: 'GroupShuffleSplit(groups=subject_id)  # + Dummy 0.500 & PR-AUC',
              sub: "Keep each patient's visits on one side (0 shared) & benchmark ROC-AUC / PR-AUC",
              correct: true,
              feedback:
                "Seal 1 locked! Grouping by subject_id drops 0.952 to an honest 0.704 (0 shared patients), and DummyClassifier anchors the 0.500 floor!",
            },
            {
              title: 'Drop Day0 & Week4 rows after peeking at test_auc > 0.90',
              sub: "Select whichever visit subset maximizes the test-set leaderboard",
              correct: false,
              feedback:
                "Cherry-picking subsets by peeking at the test vault turns your test set into an overfit validation mirage!",
            },
          ],
          onSelect: (_idx, opt) => {
            if (opt.correct) applyWestLock();
            else helpers.triggerCameraShake?.(0.14, 0.025);
          },
        });
      } else {
        applyWestLock();
      }
      return true;
    }

    // 2A. EAST SLUICE VALVE 1: Leak-Free `make_pipeline` & Day-0 Inputs (`ep5_valve_pipeline`)
    if (item.id === "ep5_valve_pipeline") {
      const applyValve1 = () => {
        if (eastValve1Locked) return;
        eastValve1Locked = true;
        eastWeek4PipeMat.color.setHex(0x1e293b);
        eastPresplitPipeMat.color.setHex(0x1e293b);
        valve1Callout.updateLabel({
          icon: "checked",
          title: "VALVE 1: PIPELINE SEALED",
          subtitle: "NOW TURN VALVE 2 (CALIBRATION)",
          bg: "rgba(5, 28, 19, 0.95)",
          accent: "#10b981",
          fg: "#ecfdf5",
        });
        valve2Callout.updateLabel({
          icon: "valve",
          title: "VALVE 2: CALIBRATION",
          subtitle: "[E] ALIGN 45-DEG BRIER LASER",
          bg: "rgba(6, 26, 36, 0.95)",
          accent: "#38bdf8",
          fg: "#e0f2fe",
        });
        valve1Item.prompt = "Valve 1 Locked: make_pipeline(SimpleImputer, StandardScaler, model)";
        valve2Item.enabled = true;
        valve2Item.active = true;
        helpers.audio?.playGearTurn?.();
        helpers.audio?.playLockSnap?.();
        refreshAllVisualStates(helpers);
        helpers.showSubtitle?.(
          "<strong>Valve 1/2 Sealed!</strong> Post-dose <code>Week-4</code> &amp; pre-split leaks closed &ndash; now turn <strong>Valve 2</strong> right beside you to calibrate probabilities!",
          "stamp",
          4600
        );
        helpers.updateHud?.();
      };

      if (typeof helpers.openMechanismModal === "function") {
        helpers.openMechanismModal({
          toolBadge: "sklearn.pipeline · valve 1/2",
          kicker: "SEAL 2/3 · VALVE 1: PREPROCESSING & DAY-0 BOUNDARY",
          title: "Block pre-split & future-visit leakage inside a single scikit-learn Pipeline",
          problemHtml:
            "Right now StandardScaler fits across all 101 patients before splitting, and a violet bypass feeds post-dose Week-4 weight into Day-0 screening.",
          getTelemetryHtml: (selIdx) => {
            const ok = selIdx === 1 || (selIdx === null && eastValve1Locked);
            return `<pre class="term-viz-pre"><span class="tv-dim">&gt;&gt;&gt; Day-0 Inputs (75 Train | 26 Locked Test)</span>
Week-4 Pipe  : <span class="${ok ? "tv-ok" : "tv-bad"}">${ok ? "CLOSED (strictly pre-dose Day-0 cols) ✓" : "LEAKING future post-dose labs!"}</span>
Imputer/Scale: <span class="${ok ? "tv-ok" : "tv-bad"}">${ok ? "make_pipeline -> fit on X_train folds only ✓" : "fit(X_all_101) leaks 26 test stats!"}</span>
Categories   : <span class="tv-cyan">OneHotEncoder(handle_unknown="ignore")</span></pre>`;
          },
          selectedIndex: eastValve1Locked ? 1 : null,
          alreadySolved: eastValve1Locked,
          confirmLabel: "SEAL PIPELINE VALVE 1 [Enter]",
          options: [
            {
              title: "X_scaled = StandardScaler().fit_transform(X_all_101_with_week4)",
              sub: "Scale all 101 rows up front and keep Week-4 follow-up weight",
              correct: false,
              feedback:
                "Double leak! Week-4 weight does not exist on Day 0, and fitting StandardScaler before splitting leaks the 26 test patients' distribution into training.",
            },
            {
              title: 'make_pipeline(SimpleImputer("median"), StandardScaler(), model)',
              sub: "Day-0 columns only; learn medians & scales strictly inside each training fold",
              correct: true,
              feedback:
                "Valve 1 sealed! Medians and z-score scales stay strictly inside X_train – now turn Valve 2 right beside you!",
            },
          ],
          onSelect: (_idx, opt) => {
            if (opt.correct) applyValve1();
            else helpers.triggerCameraShake?.(0.14, 0.025);
          },
        });
      } else {
        applyValve1();
      }
      return true;
    }

    // 2B. EAST SLUICE VALVE 2: Sigmoid Calibration, 0.14 Threshold & Conformal Band (`ep5_valve_calibration`)
    if (item.id === "ep5_valve_calibration") {
      if (!eastValve1Locked) return true;

      const applyValve2 = () => {
        if (eastValve2Locked) return;
        eastValve2Locked = true;
        calLaserBarMat.color.setHex(0x22d3ee);
        valve2Callout.updateLabel({
          icon: "checked",
          title: "SEAL 2: CALIBRATED 45°",
          subtitle: "BRIER 0.111 & +-0.74% BAND",
          bg: "rgba(5, 28, 19, 0.95)",
          accent: "#10b981",
          fg: "#ecfdf5",
        });
        valve2Item.prompt = "Valve 2 Locked: Sigmoid Calibration (Brier 0.111) & 0.14 Cutoff";
        helpers.audio?.playGearTurn?.();
        helpers.audio?.playLockSnap?.();
        helpers.flashScreen?.("heal-flash");
        unlockStampViaHelpers(
          helpers,
          3,
          "Sealed make_pipeline + Sigmoid calibration (Brier 0.128 -> 0.111) + 0.14 rare-event cutoff"
        );
        refreshAllVisualStates(helpers);
        const bothWingsReady = westSplitLocked && isEastManifoldLocked();
        helpers.showPickupShowcase?.({
          icon: "checked",
          kicker: bothWingsReady
            ? "SEALS 1 & 2 GREEN – 4-RUNG MODEL LADDER UNLOCKED IN ROTUNDA!"
            : "SEAL 2/3 GREEN – EAST PIPELINE & CALIBRATION LOCKED!",
          title: "45° Sigmoid Calibration (Brier 0.111), 0.14 Cutoff (88% Recall) & ±0.74% Band",
          rule: bothWingsReady
            ? "<strong>Next:</strong> Return to the <strong>Central Bioreactor</strong> and shift the <strong>4-Rung Model Ladder Gearbox [E]</strong>!"
            : "<strong>Next:</strong> Head to the <strong>West Bay</strong> to purge the <code>0.952</code> row-split mirage!",
          accent: "#22c55e",
        });
        helpers.showSubtitle?.(
          bothWingsReady
            ? "<strong>East Seal #2 Powered!</strong> Return to the Central Rotunda and <strong>shift the 4-Rung Model Ladder Gearbox [E]</strong>!"
            : "<strong>East Seal #2 Powered!</strong> Pipeline sealed and 45&deg; reliability laser aligned!",
          "stamp",
          5200
        );
        helpers.updateHud?.();
        helpers.triggerNavigator?.(true, 3.8);
      };

      if (typeof helpers.openMechanismModal === "function") {
        helpers.openMechanismModal({
          toolBadge: "sklearn.calibration · valve 2/2",
          kicker: "SEAL 2/3 · VALVE 2: CALIBRATION, RARE THRESHOLD & ERROR BARS",
          title: "Align overconfident tree probabilities & rare-remission cutoff (11.1% positives)",
          problemHtml:
            "Uncalibrated boosted trees predict 94% where 78% actually succeed (<strong>Brier score</strong> measures probability accuracy – lower is better, and a 45&deg; diagonal means honest probabilities). Meanwhile, a default 0.50 cutoff catches only 42% (10/24) of rare 11.1% remitters, and individual patient forecasts need a <strong>Conformal error band</strong> (+-0.74%):",
          getTelemetryHtml: (selIdx) => {
            const ok = selIdx === 1 || (selIdx === null && eastValve2Locked);
            return `<pre class="term-viz-pre"><span class="tv-dim">&gt;&gt;&gt; Reliability, Rare Cutoff (n=216) &amp; Conformal Band</span>
Top Prob Bin : <span class="${ok ? "tv-ok" : "tv-bad"}">${ok ? "78% pred vs 78% actual (Brier 0.111 · 45° line) ✓" : "94% pred vs 78% actual (Brier 0.128 overconfident!)"}</span>
11.1% Remit  : <span class="${ok ? "tv-ok" : "tv-warn"}">${ok ? "Val-tuned 0.14 cutoff -> 88% Recall (PR-AUC 0.693) ✓" : "Default 0.50 cutoff -> misses 58% of remitters!"}</span>
Patient Band : <span class="tv-cyan">90% Split Conformal = Predicted +- 0.74% (25/26 covered)</span></pre>`;
          },
          selectedIndex: eastValve2Locked ? 1 : null,
          alreadySolved: eastValve2Locked,
          confirmLabel: "ALIGN 45-DEG CALIBRATION [Enter]",
          options: [
            {
              title: "Keep raw tree scores + default 0.50 cutoff + bare point estimate",
              sub: "Trust high ROC-AUC alone without checking Brier score or thresholds",
              correct: false,
              feedback:
                "ROC-AUC checks rank order only – raw tree probabilities overshoot (94% vs 78%), and a 0.50 cutoff misses more than half of rare 11.1% remitters!",
            },
            {
              title: 'CalibratedClassifierCV(method="sigmoid")  # + val 0.14 cutoff & +-0.74%',
              sub: "Fit sigmoid calibration on train folds (Brier 0.111), tune cutoff on val, add error bars",
              correct: true,
              feedback:
                "East Seal #2 green! Sigmoid calibration hugs the 45° diagonal (Brier 0.111) without overfitting small cohorts, and +-0.74% bounds individual forecasts!",
            },
          ],
          onSelect: (_idx, opt) => {
            if (opt.correct) applyValve2();
            else helpers.triggerCameraShake?.(0.14, 0.025);
          },
        });
      } else {
        applyValve2();
      }
      return true;
    }

    // 3. CENTRAL ROTUNDA: 4-Rung Model Ladder Gearbox (`ep5_model_ladder`)
    if (item.id === "ep5_model_ladder") {
      if (!westSplitLocked || !isEastManifoldLocked()) return true;

      const applyCenterLadder = () => {
        if (centerLadderLocked) return;
        centerLadderLocked = true;
        ladderKnobMat.color.setHex(0x10b981);
        ladderCallout.updateLabel({
          icon: "checked",
          title: "RUNG 3: LOGREG 0.752 CV",
          subtitle: "NORTH SIGN-OFF VAULT OPEN!",
          bg: "rgba(5, 28, 19, 0.95)",
          accent: "#10b981",
          fg: "#ecfdf5",
        });
        ladderItem.prompt = "4-Rung Model Ladder Locked: Regularized LogisticRegression (0.752 CV)";
        helpers.audio?.playGearTurn?.();
        helpers.audio?.playSecretChime?.();
        helpers.flashScreen?.("heal-flash");
        helpers.triggerCameraShake?.(0.2, 0.032);
        refreshAllVisualStates(helpers);
        helpers.showPickupShowcase?.({
          icon: "checked",
          kicker: "ALL 3 ML SEALS GREEN – NORTH SIGN-OFF VAULT OPEN!",
          title: "Regularized Logistic Regression (0.752 ± 0.090 CV) Beats Overfit 100-Tree Booster",
          rule: "<strong>Next:</strong> Enter the <strong>North Vault</strong> (say hi to <strong>Mr. X-04</strong>!) and run <code>ep05_ml_audit.ipynb</code> to open the 26-vial Test Vault once!",
          accent: "#22c55e",
        });
        helpers.showSubtitle?.(
          "<strong>All 3 Conduits Emerald!</strong> North Sign-Off Airlock sliding open &ndash; head inside to run <code>ep05_ml_audit.ipynb</code>!",
          "stamp",
          5400
        );
        helpers.updateHud?.();
        helpers.triggerNavigator?.(true, 4.0);
      };

      if (typeof helpers.openMechanismModal === "function") {
        helpers.openMechanismModal({
          toolBadge: "5-fold StratifiedKFold · n_train = 75",
          kicker: "SEAL 3/3 · CENTRAL 4-RUNG MODEL LADDER (26 TEST VIALS UNTOUCHED)",
          title: "Pick the winning pipeline on 5-fold CV inside the 75-patient training pool",
          problemHtml:
            "On a compact 75-patient training cohort, 100 unconstrained depth-3 trees memorize noise (1.000 Train / 0.650 Test). Compare all 4 rungs fairly via 5-fold CV:",
          getTelemetryHtml: (selIdx) => {
            const ok = selIdx === 2 || (selIdx === null && centerLadderLocked);
            return `
              <div class="term-viz-plot">
                <div class="term-viz-topline">
                  <span>&gt;&gt;&gt; cross_val_score(cv=5, X_train=75)</span>
                  <strong style="color:${ok ? "#4ade80" : "#fbbf24"}">26-Vial Test Vault: PADLOCKED</strong>
                </div>
                <svg viewBox="0 0 448 84" style="width:100%;height:auto;display:block" aria-label="Model Ladder 5-Fold CV">
                  <rect x="124" y="6" width="110" height="14" rx="2" fill="#64748b"/>
                  <text x="6" y="17" fill="#94a3b8" font-size="9" font-family="monospace">Dummy Baseline</text>
                  <text x="240" y="17" fill="#cbd5e1" font-size="9" font-family="monospace">0.500 +/- 0.000 (floor)</text>

                  <rect x="124" y="26" width="198" height="14" rx="2" fill="#f43f5e"/>
                  <text x="6" y="37" fill="#fda4af" font-size="9" font-family="monospace">Rung 4: 100 Trees</text>
                  <text x="328" y="37" fill="#fda4af" font-size="9" font-family="monospace">0.696 CV (1.000 Train!)</text>

                  <rect x="124" y="46" width="214" height="14" rx="2" fill="#f59e0b"/>
                  <text x="6" y="57" fill="#fde68a" font-size="9" font-family="monospace">Rung 4: 25 Trees</text>
                  <text x="344" y="57" fill="#fde68a" font-size="9" font-family="monospace">0.720 CV (depth=2)</text>

                  <rect x="124" y="66" width="246" height="14" rx="2" fill="#10b981"/>
                  <text x="6" y="77" fill="#6ee7b7" font-size="9" font-family="monospace" font-weight="700">Rung 3: LogReg+L2</text>
                  <text x="375" y="77" fill="#6ee7b7" font-size="9" font-family="monospace" font-weight="700">0.752 CV ★</text>
                </svg>
              </div>`;
          },
          selectedIndex: centerLadderLocked ? 2 : null,
          alreadySolved: centerLadderLocked,
          confirmLabel: "SHIFT GEARBOX TO RUNG 3 [Enter]",
          options: [
            {
              title: "Rung 1: LinearRegression()  # y_hat = 1.19 - 0.31 * hba1c",
              sub: "Unbounded straight line (R² = 0.25) used directly as responder probability",
              correct: false,
              feedback:
                "Linear regression predicts continuous % drops well, but a straight line shoots below 0% and above 100% for binary yes/no probabilities!",
            },
            {
              title: "Rung 4: GradientBoostingClassifier(n_estimators=100, max_depth=3)",
              sub: "Pick the 1.000 Training ROC-AUC tree ensemble",
              correct: false,
              feedback:
                "1.000 on training rows with 0.696 CV (and 0.650 unseen test) is textbook overfitting – 100 trees memorized random quirks of 75 patients!",
            },
            {
              title: "Rung 3: make_pipeline(SimpleImputer, StandardScaler, LogisticRegression)",
              sub: "L2-regularized sigmoid probability model (wins 5-fold CV at 0.752 ± 0.090)",
              correct: true,
              feedback:
                "Rung 3 locked! Simpler regularized linear/logistic models resist noise on small n=75 clinical cohorts – North Sign-Off Vault open!",
            },
          ],
          onSelect: (_idx, opt) => {
            if (opt.correct) applyCenterLadder();
            else helpers.triggerCameraShake?.(0.14, 0.025);
          },
        });
      } else {
        applyCenterLadder();
      }
      return true;
    }

    // 4. Breakable Secret Wall
    if (item.type === "breakable_secret") {
      const breachedNow = typeof item.triggerBreach === "function" ? item.triggerBreach() : false;
      if (breachedNow) {
        helpers.audio?.playSecretChime?.();
        helpers.audio?.playDoorSlide?.();
        helpers.flashScreen?.("heal-flash");
        helpers.triggerCameraShake?.(0.2, 0.035);
        helpers.showSubtitle?.(
          "<strong>Secret Archive Breached!</strong> Hidden 2021 Clinical ML Audit Vault (<code>0 / 62</code> COVID scan models usable) discovered!",
          "stamp",
          4800
        );
        helpers.updateHud?.();
      }
      return true;
    }

    // 5. Golden Roberts 2021 Clinical ML Audit Relic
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
        "Roberts et al. (2021): 0/62 COVID chest-scan ML models passed leak & external-hospital checks"
      );
      helpers.showSubtitle?.(
        `<strong>SECRET RELIC (+${pts} PTS): 2021 ROBERTS AUDIT!</strong> Out of 2,212 COVID chest-scan ML papers (62 audited in depth), <strong>0 / 62</strong> were clinically usable due to duplicate leaks &amp; pediatric ribcage shortcuts!`,
        "stamp",
        5800
      );
      helpers.updateHud?.();
      return true;
    }

    // 6. North Vault Final Console Gate Check
    if (item.type === "terminal" && item.id === "ep5_terminal") {
      if (!isNorthVaultOpen()) {
        helpers.audio?.playHackError?.();
        helpers.showSubtitle?.(
          "<strong>Vault Interlock Active!</strong> Lock all 3 floor conduits (West Split, East Pipeline, Center Model Ladder) before opening the Sealed Test Vault!",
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
    liftGateCollider.enabled = false;
    elevatorLeverItem.enabled = true;
    elevatorLeverItem.active = true;
    testPadlockMat.color.setHex(0x10b981);
    testPadlockBody.position.y = 1.64;
    testCoreMat.color.setHex(0x10b981);
    liftGateSign.setTexture(liftGateOpenTex);
    liftBeaconLight.intensity = 3.4;
    refreshAllVisualStates();
  }

  function consumePendingCutscene() {
    return null;
  }

  function getObjectiveState(player, state) {
    const pz = Number.isFinite(player?.z) ? player.z : 19.0;
    const solvedPrimary = Boolean(
      primaryConsoleSolved || state?.routerSolved || state?.primaryConsoleSolved
    );

    if (solvedPrimary) {
      return {
        step: 5,
        title: "Pull the Sub-Level B6 Neural Archive Lift Lever [E]",
        wayfinderLabel: "B6 DESCENT LIFT",
        x: 0.0,
        y: 1.35,
        z: -24.8,
        hudBadgeText: "0.787 TEST & 0.704 GROUPED VERIFIED",
        hudBadgeOk: true,
      };
    }

    if (isNorthVaultOpen()) {
      if (pz > -5.2) {
        return {
          step: 4,
          title: "Enter the unlocked North Sign-Off Vault ahead",
          wayfinderLabel: "SIGN-OFF VAULT",
          x: 0.0,
          y: 1.35,
          z: -6.2,
          hudBadgeText: "SEALS 3/3 // VAULT OPEN",
          hudBadgeOk: true,
        };
      }
      return {
        step: 4,
        title: "Run ep05_ml_audit.ipynb at the Sealed Test Console [E]",
        wayfinderLabel: "TEST CONSOLE",
        x: 0.0,
        y: 1.35,
        z: -17.75,
        hudBadgeText: "OPEN 26-VIAL TEST VAULT ONCE",
        hudBadgeOk: true,
      };
    }

    if (pz > 14.3) {
      return {
        step: 1,
        title: "Step into the B5 Twin-Drum Bioreactor Rotunda ahead",
        wayfinderLabel: "BIOREACTOR",
        x: 0.0,
        y: 1.5,
        z: 13.4,
        hudBadgeText: "0.952 MIRAGE ACTIVE",
        hudBadgeOk: false,
      };
    }

    const eastDone = isEastManifoldLocked();
    const sealsDone = (westSplitLocked ? 1 : 0) + (eastDone ? 1 : 0);

    if (!westSplitLocked) {
      return {
        step: 2,
        title: "Step 1/3 (West Bay): Purge 0.952 Row-Split Mirage & Set Baseline Scale [E]",
        wayfinderLabel: "WEST SWITCHYARD",
        x: -16.4,
        y: 1.35,
        z: 3.2,
        hudBadgeText: `ML SEALS ${sealsDone}/3`,
        hudBadgeOk: false,
      };
    }

    if (!eastValve1Locked) {
      return {
        step: 2,
        title: "Step 2/3 (East Sluice): Turn Valve 1 to Seal make_pipeline [E]",
        wayfinderLabel: "VALVE 1: PIPELINE",
        x: 18.55,
        y: 1.35,
        z: 4.6,
        hudBadgeText: `ML SEALS ${sealsDone}/3`,
        hudBadgeOk: false,
      };
    }

    if (!eastValve2Locked) {
      return {
        step: 2,
        title: "Step 2/3 (East Sluice): Turn Valve 2 to Align 45° Calibration Laser [E]",
        wayfinderLabel: "VALVE 2: CALIBRATE",
        x: 18.55,
        y: 1.35,
        z: 0.8,
        hudBadgeText: `ML SEALS ${sealsDone}/3`,
        hudBadgeOk: false,
      };
    }

    return {
      step: 3,
      title: "Step 3/3 (Center): Shift 4-Rung Model Ladder Gearbox to Logistic Reg [E]",
      wayfinderLabel: "MODEL LADDER",
      x: 0.0,
      y: 1.35,
      z: 5.45,
      hudBadgeText: "ML SEALS 2/3 · READY",
      hudBadgeOk: false,
    };
  }

  function getTrackerChips(state) {
    const eastDone = isEastManifoldLocked();
    const solvedPrimary = Boolean(
      primaryConsoleSolved || state?.routerSolved || state?.primaryConsoleSolved
    );
    return [
      westSplitLocked
        ? { label: "1. West: GroupSplit 0.704 ✓", status: "done" }
        : { label: "1. West: 0.952->0.704 & Baseline", status: "carrying" },
      eastDone
        ? { label: "2. East: Pipeline & 45° Cal ✓", status: "done" }
        : {
            label: `2. East: Pipeline Valves (${(eastValve1Locked ? 1 : 0) + (eastValve2Locked ? 1 : 0)}/2)`,
            status: "carrying",
          },
      centerLadderLocked
        ? { label: "3. Center: LogReg 0.752 CV ✓", status: "done" }
        : {
            label: westSplitLocked && eastDone ? "3. Center: Shift Gearbox [E]" : "3. Center: Model Ladder",
            status: westSplitLocked && eastDone ? "carrying" : "",
          },
      solvedPrimary
        ? { label: "4. North: 0.787 Test Vault ✓", status: "done" }
        : {
            label: "4. North: 0.787 Sealed Test",
            status: isNorthVaultOpen() ? "carrying" : "",
          },
    ];
  }

  function update(dt = 0.016, elapsed = 0, player = null) {
    const safeDt = Math.min(Math.max(Number(dt) || 0.016, 0.001), 0.1);
    const lerpRate = Math.min(1.0, safeDt * 6.0);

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
    const py = Number.isFinite(player?.y) ? player.y : 0.0;

    // 1. Spin 5 StratifiedKFold rings around Left Training Drum (overfit runaway -> calm synchronized hum)
    const ringSpeed = centerLadderLocked ? 0.95 : overfitPinSnapped ? 2.1 : 6.4;
    for (let i = 0; i < cvRings.length; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      cvRings[i].rotation.y += safeDt * ringSpeed * (centerLadderLocked ? 1 : dir);
    }
    ladderGearMesh.rotation.z += safeDt * (centerLadderLocked ? 0.85 : 3.4);

    // 2. Pulse leak bridges & reactor core before solved
    if (!westSplitLocked) {
      leakBridgeMat.color.setHex(Math.sin(elapsed * 8.0) > 0 ? 0xf43f5e : 0xfb7185);
    }
    reactorCoreLight.intensity = centerLadderLocked
      ? 2.6 + 0.35 * Math.sin(elapsed * 2.6)
      : 2.5 + 0.95 * Math.abs(Math.sin(elapsed * 6.2));

    // 3. West Balance Scale & Rail Switch smooth animation
    const targetTilt = westSplitLocked ? 0.22 : -0.24;
    balanceTiltAngle += (targetTilt - balanceTiltAngle) * lerpRate;
    scaleBeamPivot.rotation.z = balanceTiltAngle;

    const targetSwitch = westSplitLocked ? 0.34 : -0.34;
    railSwitchAngle += (targetSwitch - railSwitchAngle) * lerpRate;
    switchArmPivot.rotation.y = railSwitchAngle;

    if (westSplitLocked && boothDoorSlide < 1.0) {
      boothDoorSlide = Math.min(1.0, boothDoorSlide + safeDt * 1.6);
      boothSlidingDoor.position.x = -18.21 - boothDoorSlide * 1.72;
    }

    if (westSplitLocked && eastSluiceSlide < 1.0) {
      eastSluiceSlide = Math.min(1.0, eastSluiceSlide + safeDt * 1.45);
      eastSluiceDoor.position.z = 3.2 + eastSluiceSlide * 4.05;
    }

    // 4. East Manifold Wheels & 45-Deg Calibration Laser animation
    const targetV1 = eastValve1Locked ? Math.PI * 1.5 : 0.0;
    valve1Spin += (targetV1 - valve1Spin) * lerpRate;
    valve1Wheel.rotation.z = valve1Spin;

    const targetV2 = eastValve2Locked ? Math.PI * 1.5 : 0.0;
    valve2Spin += (targetV2 - valve2Spin) * lerpRate;
    valve2Wheel.rotation.z = valve2Spin;

    const targetCalAngle = eastValve2Locked ? 0.785 : 0.22; // 0.785 rad = exact 45 degrees!
    calLaserAngle += (targetCalAngle - calLaserAngle) * lerpRate;
    calLaserPivot.rotation.x = calLaserAngle;

    // 5. Center 4-Rung Model Ladder Lever & North Airlock Doors
    const targetLadderAngle = centerLadderLocked ? 0.44 : -0.48;
    ladderLeverAngle += (targetLadderAngle - ladderLeverAngle) * lerpRate;
    ladderLeverPivot.rotation.x = ladderLeverAngle;

    if (isNorthVaultOpen() && airlockSlide < 1.0) {
      airlockSlide = Math.min(1.0, airlockSlide + safeDt * 1.45);
      airlockDoorLeft.position.x = -1.03 - airlockSlide * 2.08;
      airlockDoorRight.position.x = 1.03 + airlockSlide * 2.08;
    }

    // 6. Subtle idle breathing & fedora nod on Mr. X-04 in North Vault
    mrxRig.torso.position.y = 0.86 + Math.sin(elapsed * 1.8) * 0.012;
    mrxRig.hatGroup.rotation.x = 0.04 + Math.sin(elapsed * 1.2) * 0.03;

    // 7. North B6 Lift Doors & Secret Archive Light
    if (primaryConsoleSolved) {
      if (liftDoorSlide < 1.0) {
        liftDoorSlide = Math.min(1.0, liftDoorSlide + safeDt * 1.4);
        liftDoorLeft.position.x = -0.92 - liftDoorSlide * 1.86;
        liftDoorRight.position.x = 0.92 + liftDoorSlide * 1.86;
      }
      liftBeaconLight.intensity = 2.8 + 0.95 * Math.abs(Math.sin(elapsed * 4.2));
    }

    if (secretVaultOpened) {
      secretArchiveLight.intensity = 2.85 + 0.4 * Math.sin(elapsed * 2.6);
    }

    kit.updateSharedVisuals(elapsed, px, py, pz);
  }

  kit.worldGroup.updateMatrixWorld(true);

  return {
    episode: 5,
    worldGroup: kit.worldGroup,
    startArmed: true,
    initialDarts: 10,
    initialMedGels: 1,
    fogColor: 0x071410,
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
    getAmbienceForZone: (zid) => (zid === "zone_5_lift_and_archive" ? "elevator" : "observatory"),
    getObjectiveState,
    getTrackerChips,
    consumePendingCutscene,
    handleWorldInteract,
    onPrimaryConsoleSolved,
    setPresetQuality() {},
    update,
  };
}
