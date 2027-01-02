import * as THREE from "../vendor/three.module.min.js";
import {
  createWorldKit,
  makeZoneDescriptor,
  buildWadaOngRig,
  buildTrenchcoatTyrantRig,
} from "./world_shared.js";

/**
 * DEAD LIVES (D.D.L.S.) // Episode 07 - "SUB-LEVEL B7: THE INTERROGATION & DAWN REVEAL"
 * Combined Lessons 8 & 9 Finale: Clinical-Trial Data Foundations (CDISC SDTM -> ADSL,
 * No-Day-0 Timeline, Traceability) + Clinical-Trial Data Analysis (SAP, Table 1, ANCOVA,
 * ITT Sensitivity, Distinct-Subject AE & Kaplan-Meier Survival).
 *
 * Two-Act Campaign Finale (4 Disjoint Zero-Z-Fight Studio Zones + Sunlit Dawn Portal):
 *   Act I  ("interrogation"): Keon wakes up tied to a steel interrogation chair facing
 *          Wada Ong (Ada Wong-inspired Lead Clinical Biostatistician) across a steel table
 *          beneath a single spotlight. Survive 4 clinical-trial interrogation rounds!
 *   Act II ("reveal"): Wada laughs, unties Keon, swaps her prop pistol for a coffee mug,
 *          and flips the studio breaker - revealing the entire zombie outbreak was an
 *          over-engineered Day-1 Technical Onboarding Simulation (with an official humorous
 *          HR Disclaimer!). The test is 100% over and the Dawn Exit opens immediately:
 *          explore the sunlit studio (coffee bar, Gary ex-Mr. X-04, QA Volunteer Maya,
 *          Prop Closet secret door) or walk straight North to collect your Permanent Badge!
 */

const ZONE_1 = makeZoneDescriptor(
  1,
  "zone_1_interrogation",
  "SUB-LEVEL B7 // INTERROGATION CHAMBER",
  "Tied to the Chair - Wada Ong's Final Clinical Audit",
  true
);
const ZONE_1_REVEAL = makeZoneDescriptor(
  1,
  "zone_1_atrium",
  "D.D.L.S. HQ // SUNLIT ONBOARDING STUDIO",
  "Simulation Over - Welcome to the Team, Keon!",
  true
);
const ZONE_2 = makeZoneDescriptor(
  2,
  "zone_2_west_coffee",
  "STUDIO WEST // WELCOME COFFEE BAR & PROP RACK",
  "Official HR Disclaimer & Gary (Formerly Mr. X-04)",
  true
);
const ZONE_3 = makeZoneDescriptor(
  3,
  "zone_3_east_cast",
  "STUDIO EAST // QA CAST LOUNGE & PROP CLOSET",
  "QA Volunteer SUBJ-010 & 2004/2015 SAP Lock Relic",
  true
);
const ZONE_4 = makeZoneDescriptor(
  4,
  "zone_4_north_stage",
  "STUDIO NORTH // GRADUATION STAGE & DAWN EXIT",
  "Sunlit Graduation Aisle & Permanent Staff Badge Hand-Off",
  true
);

export function buildLevel7World(scene, textures = {}, makeSignTexture = null) {
  const kit = createWorldKit(scene, textures, makeSignTexture, "Level7InterrogationFinaleWorld");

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

  const addPointLight = (x, y, z, color, intensity, distance = 14.0) => {
    const lt = new THREE.PointLight(color, intensity, distance, 1.35);
    lt.position.set(x, y, z);
    lt.visible = true;
    kit.worldGroup.add(lt);
    return lt;
  };

  const paperClueMat = kit.makeMat({ color: 0xf5f0e1 });
  const addClueDeskProp = ({ id, x, y, z, title, subtitle, prompt, stampSlot = 1, lines = [] }) => {
    const mesh = kit.addBox(0.36, 0.024, 0.44, x, y, z, paperClueMat, { name: `clue_${id}` });
    return kit.registerInteractable({
      id,
      type: "clue",
      title,
      subtitle,
      prompt,
      stampSlot,
      lines,
      position: new THREE.Vector3(x, y + 0.1, z),
      radius: 2.5,
      mesh,
    });
  };

  // =========================================================================
  // MATERIALS (Moody Obsidian Concrete -> Warm Sunlit Studio Gold)
  // =========================================================================
  const floorMat = kit.makeStdMat({
    map: kit.resolveTex(["precinctTile", "morgueSteel"], 8, 8, "#252930", "#161920"),
    color: 0xa2a8b4,
    roughness: 0.48,
    metalness: 0.18,
  });
  const wallMat = kit.makeMat({
    map: kit.resolveTex(["plasterWall", "cinderblock"], 6, 2, "#2f343e", "#1e222a"),
    color: 0xa6acb8,
  });
  const ceilingMat = kit.makeMat({
    map: kit.resolveTex(["ceilingGrid", "plasterWall"], 6, 6, "#1b1e26", "#11131a"),
    color: 0x848b99,
  });
  const darkSteelMat = kit.makeStdMat({
    map: kit.resolveTex(["morgueSteel", "cinderblock"], 2, 2, "#222730", "#12151c"),
    color: 0x454e5e,
    roughness: 0.42,
    metalness: 0.56,
  });
  const warmWoodMat = kit.makeMat({
    map: kit.resolveTex(["woodDesk", "plasterWall"], 3, 2, "#7c502a", "#4e3017"),
    color: 0xb68252,
  });
  const brassMat = kit.makeStdMat({
    color: 0xd99b26,
    roughness: 0.3,
    metalness: 0.68,
  });
  const glassMat = kit.makeStdMat({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.28,
    roughness: 0.14,
    metalness: 0.16,
    depthWrite: false,
  });
  const emeraldGlowMat = kit.makeBasicMat({ color: 0x10b981 });
  const goldGlowMat = kit.makeBasicMat({ color: 0xfbbf24 });
  const warmSkylightMat = kit.makeBasicMat({ color: 0x1e222b });
  const dawnSkyMat = kit.makeBasicMat({ color: 0xfef08a });
  const dawnGlowMat = kit.makeBasicMat({ color: 0xfde68a });
  const ceramicWhiteMat = kit.makeMat({ color: 0xf8fafc });
  const pinkGlazeMat = kit.makeMat({ color: 0xf472b6 });

  // =========================================================================
  // SKY/VOID ENCLOSURE & BASE STUDIO LIGHTING (Smooth Act I -> Act II Blend)
  // =========================================================================
  const skyBox = new THREE.Mesh(
    new THREE.BoxGeometry(92, 46, 92),
    kit.makeBasicMat({ color: 0x0b0f17, side: THREE.BackSide })
  );
  skyBox.name = "skyBox";
  skyBox.position.set(0, 12, -2);
  kit.worldGroup.add(skyBox);

  const ambientLight = new THREE.AmbientLight(0x222632, 0.72);
  kit.worldGroup.add(ambientLight);

  const hemiLight = new THREE.HemisphereLight(0xcbd5e1, 0x181b22, 0.85);
  kit.worldGroup.add(hemiLight);

  function addDisplayPedestal(px, pz, w, d, idSuffix) {
    kit.addBox(w, 0.74, d, px, 0.39, pz, darkSteelMat, {
      collide: true,
      colliderId: `pedestal_${idSuffix}`,
    });
    kit.addBox(w + 0.08, 0.07, d + 0.08, px, 0.815, pz, brassMat);
  }

  // =========================================================================
  // FINALE STATE MACHINE (Act I: Interrogation -> Act II: Sunlit Reveal)
  // =========================================================================
  const puzzle = {
    phase: "interrogation", // "interrogation" | "reveal"
    round1Done: false,
    round2Done: false,
    round3Done: false,
    round4Done: false,
    consoleSolved: false,
    finaleActive: false,
    revealBlend: 0,
    dawnDoorSlide: 0,
  };

  // =========================================================================
  // ZONE 1: CENTRAL INTERROGATION CHAMBER / SUNLIT ATRIUM (x: -10.5..10.5, z: -6.5..10.5)
  // =========================================================================
  kit.addBox(21.0, 0.3, 17.0, 0, -0.15, 2.0, floorMat, { name: "z1_floor" });
  kit.addBox(21.0, 0.3, 17.0, 0, 5.05, 2.0, ceilingMat, { name: "z1_ceil" });
  // Skylight panel inset cleanly below ceiling (y = 4.84, clear of ceiling bottom 4.90)
  kit.addBox(8.0, 0.06, 5.0, 0, 4.84, 1.5, warmSkylightMat, { name: "z1_skylight" });

  // South wall
  kit.addBox(21.52, 5.5, 0.52, 0, 2.45, 10.78, wallMat, { collide: true, name: "z1_south_wall" });
  // West wall with Studio Shutter Doorway z: -0.5..3.5
  kit.addBox(0.52, 5.5, 7.0, -10.76, 2.45, 7.0, wallMat, { collide: true, name: "z1_west_s" });
  kit.addBox(0.52, 5.5, 6.0, -10.76, 2.45, -3.5, wallMat, { collide: true, name: "z1_west_n" });
  kit.addBox(0.52, 2.1, 3.96, -10.76, 4.15, 1.5, wallMat, { name: "z1_west_hdr" });
  // East wall with Studio Shutter Doorway z: -0.5..3.5
  kit.addBox(0.52, 5.5, 7.0, 10.76, 2.45, 7.0, wallMat, { collide: true, name: "z1_east_s" });
  kit.addBox(0.52, 5.5, 6.0, 10.76, 2.45, -3.5, wallMat, { collide: true, name: "z1_east_n" });
  kit.addBox(0.52, 2.1, 3.96, 10.76, 4.15, 1.5, wallMat, { name: "z1_east_hdr" });
  // North wall with Graduation Stage Doorway x: -2.4..2.4
  kit.addBox(8.1, 5.5, 0.52, -6.45, 2.45, -6.76, wallMat, { collide: true, name: "z1_north_l" });
  kit.addBox(8.1, 5.5, 0.52, 6.45, 2.45, -6.76, wallMat, { collide: true, name: "z1_north_r" });
  kit.addBox(4.74, 2.1, 0.52, 0, 4.15, -6.76, wallMat, { name: "z1_north_hdr" });
  // Non-overlapping doorway floor threshold slabs (zero void gaps between Studio Zones!)
  kit.addBox(0.56, 0.3, 4.04, -10.76, -0.15, 1.5, floorMat, { name: "z1_z2_threshold" });
  kit.addBox(0.56, 0.3, 4.04, 10.76, -0.15, 1.5, floorMat, { name: "z1_z3_threshold" });
  kit.addBox(4.84, 0.3, 0.58, 0, -0.15, -6.77, floorMat, { name: "z1_z4_threshold" });

  // Animated Studio Blast Shutters (closed with real colliders in Act I, slide open in Act II!)
  const westShutter = kit.addBox(0.22, 3.04, 3.92, -10.76, 1.52, 1.5, kit.materials.sectionDoorMat, {
    name: "ep7_shutter_west",
  });
  const westShutterCol = kit.addCollider(-10.94, -10.58, 0, 3.08, -0.5, 3.5, "ep7_shutter_west_col", true);

  const eastShutter = kit.addBox(0.22, 3.04, 3.92, 10.76, 1.52, 1.5, kit.materials.sectionDoorMat, {
    name: "ep7_shutter_east",
  });
  const eastShutterCol = kit.addCollider(10.58, 10.94, 0, 3.08, -0.5, 3.5, "ep7_shutter_east_col", true);

  const northShutter = kit.addBox(4.68, 3.04, 0.22, 0, 1.52, -6.76, kit.materials.sectionDoorMat, {
    name: "ep7_shutter_north",
  });
  const northShutterCol = kit.addCollider(-2.4, 2.4, 0, 3.08, -6.96, -6.56, "ep7_shutter_north_col", true);

  // Interrogation Steel Table & Keon's Grounded Steel Chair (center stage)
  kit.addBox(2.2, 0.08, 1.1, 0, 0.78, 0.9, darkSteelMat, { collide: true, name: "z1_table_top" });
  kit.addBox(0.1, 0.72, 0.1, -0.96, 0.36, 0.44, darkSteelMat, { name: "z1_tleg_1" });
  kit.addBox(0.1, 0.72, 0.1, 0.96, 0.36, 0.44, darkSteelMat, { name: "z1_tleg_2" });
  kit.addBox(0.1, 0.72, 0.1, -0.96, 0.36, 1.36, darkSteelMat, { name: "z1_tleg_3" });
  kit.addBox(0.1, 0.72, 0.1, 0.96, 0.36, 1.36, darkSteelMat, { name: "z1_tleg_4" });

  // Grounded Steel Interrogation Chair (at z = 2.55 with 4 real steel legs!)
  kit.addBox(0.58, 0.07, 0.56, 0, 0.46, 2.55, darkSteelMat, { name: "z1_chair_seat" });
  kit.addBox(0.58, 0.62, 0.07, 0, 0.84, 2.84, darkSteelMat, { name: "z1_chair_back" });
  kit.addBox(0.06, 0.42, 0.06, -0.25, 0.21, 2.31, darkSteelMat, { name: "z1_cleg_1" });
  kit.addBox(0.06, 0.42, 0.06, 0.25, 0.21, 2.31, darkSteelMat, { name: "z1_cleg_2" });
  kit.addBox(0.06, 0.42, 0.06, -0.25, 0.21, 2.79, darkSteelMat, { name: "z1_cleg_3" });
  kit.addBox(0.06, 0.42, 0.06, 0.25, 0.21, 2.79, darkSteelMat, { name: "z1_cleg_4" });

  // WADA ONG (Ada Wong-inspired Lead Clinical Biostatistician / Onboarding Director!)
  const vadaRig = buildWadaOngRig(kit.makeMat, kit.makeBasicMat, kit.makeStdMat);
  vadaRig.group.position.set(0, 0, -0.35);
  vadaRig.group.rotation.y = 0; // Facing +Z directly toward Keon!
  kit.worldGroup.add(vadaRig.group);
  const vadaCollider = kit.addCollider(-0.42, 0.42, 0, 1.42, -0.78, 0.08, "z1_vada_col", true);

  const vadaCallout = kit.attachDiegeticCallout(vadaRig.group, {
    icon: "alert",
    title: "WADA ONG (ROUND 1/4)",
    subtitle: "[E] ANSWER CLINICAL AUDIT",
    bg: "rgba(38, 10, 12, 0.95)",
    accent: "#ef4444",
    fg: "#fee2e2",
    y: 1.92,
  });

  const vadaInteract = kit.registerInteractable({
    id: "vada_interrogation",
    type: "mechanism",
    title: "Wada Ong - Clinical Audit Interrogation",
    prompt: "Answer Wada Ong (Round 1/4)",
    position: new THREE.Vector3(0, 1.32, -0.25),
    radius: 4.2,
    mesh: vadaRig.group,
    callout: vadaCallout,
  });

  // Overhead Studio Banner + Live Dual 3D Clinical Wall Board behind Wada (z = -6.38)
  const mainBanner = kit.addSign(6.4, 1.0, 0, 4.1, -6.38, 0, "B7 INTERROGATION // CLINICAL AUDIT", "ANSWER WADA ONG TO UNSEAL THE TRIAL", {
    style: "led_matrix",
    accent: "#ef4444",
    fg: "#fecaca",
    singleSided: true,
  });
  const revealBannerTex = buildSignTex("CONGRATULATIONS, KEON!", "ONBOARDING SIMULATION PASSED - WELCOME TO THE TEAM!", {
    style: "led_matrix",
    accent: "#fbbf24",
    fg: "#fef3c7",
  });

  const leftWallScreen = kit.addSign(3.2, 1.35, -4.6, 2.15, -6.38, 0, "SDTM -> ADSL: CORRUPTED", "53/240 KEPT (-69.55) · NO DAY 0?", {
    style: "crt_screen",
    accent: "#ef4444",
    singleSided: true,
  });
  const leftWallDoneTex = buildSignTex("ADSL LOCKED: 240 ITT | 216 PP", "NO DAY 0 · BASE PRE-DOSE · SRCSEQ OK", {
    style: "crt_screen",
    accent: "#10b981",
  });

  const rightWallScreen = kit.addSign(3.2, 1.35, 4.6, 2.15, -6.38, 0, "SAP / ANCOVA / KM: PENDING", "AWAITING ROUNDS 2, 3 & 4", {
    style: "crt_screen",
    accent: "#f59e0b",
    singleSided: true,
  });
  const rightWallR2Tex = buildSignTex("SAP SEALED · ANCOVA -1.18%", "PRE-DOSE DAY0+SITE LOCKED", {
    style: "crt_screen",
    accent: "#38bdf8",
  });
  const rightWallR3Tex = buildSignTex("ITT SENSITIVITY: -0.99% OK", "MNAR PENALTY CLEARS -0.50% GOAL", {
    style: "crt_screen",
    accent: "#38bdf8",
  });
  const rightWallDoneTex = buildSignTex("AE 55.3% VS 27.8% · KM DAY 116", "ALL 4 INTERROGATION ROUNDS PASSED!", {
    style: "crt_screen",
    accent: "#10b981",
  });

  // Permanent Mounted Lights (animated strictly via .intensity -> 0 GLSL recompiles!)
  const spotLight = addPointLight(0, 3.5, 0.9, 0xfff1d6, 3.2, 12.0);
  const alarmLight = addPointLight(0, 3.8, -4.5, 0xef4444, 1.6, 13.0);
  const houseLightA = addPointLight(-4.8, 4.2, 4.5, 0xfef3c7, 0.0, 22.0);
  const houseLightB = addPointLight(4.8, 4.2, 4.5, 0xfef3c7, 0.0, 22.0);
  const houseLightC = addPointLight(0, 4.3, -2.0, 0xfffbeb, 0.0, 22.0);

  // =========================================================================
  // ZONE 2: WEST COFFEE BAR & BACKSTAGE PROP RACK (x: -19.5..-11.02, z: -4.5..7.5)
  // =========================================================================
  kit.addBox(8.48, 0.3, 12.0, -15.26, -0.15, 1.5, floorMat, { name: "z2_floor" });
  kit.addBox(8.48, 0.3, 12.0, -15.26, 4.1, 1.5, ceilingMat, { name: "z2_ceil" });
  kit.addBox(0.48, 4.55, 12.56, -19.74, 1.975, 1.5, wallMat, { collide: true, name: "z2_west_wall" });
  kit.addBox(9.0, 4.55, 0.48, -15.26, 1.975, -4.74, wallMat, { collide: true, name: "z2_north_wall" });
  kit.addBox(9.0, 4.55, 0.48, -15.26, 1.975, 7.74, wallMat, { collide: true, name: "z2_south_wall" });

  // Coffee & Donuts Bar + Physical Espresso Machine, Mugs & Donut Box + Official HR Disclaimer!
  kit.addBox(3.4, 0.96, 1.0, -16.8, 0.48, 4.8, warmWoodMat, { collide: true, name: "z2_coffee_bar" });
  kit.addBox(0.56, 0.54, 0.44, -17.9, 1.24, 4.8, darkSteelMat, { name: "z2_espresso_machine" });
  kit.addBox(0.14, 0.16, 0.14, -17.15, 1.05, 4.65, ceramicWhiteMat, { name: "z2_mug_1" });
  kit.addBox(0.14, 0.16, 0.14, -16.85, 1.05, 4.92, ceramicWhiteMat, { name: "z2_mug_2" });
  kit.addBox(0.56, 0.14, 0.44, -15.8, 1.04, 4.8, pinkGlazeMat, { name: "z2_donut_box" });

  kit.addSign(3.8, 1.15, -19.42, 2.25, 1.5, Math.PI * 0.5, "OFFICIAL HR ONBOARDING DISCLAIMER", "NORMAL ONBOARDING IS JUST SLACK & FREE COFFEE!", {
    style: "brass_engraved",
    accent: "#fbbf24",
    singleSided: true,
  });

  addClueDeskProp({
    id: "ep7_clue_hr_disclaimer",
    x: -16.4,
    y: 0.985,
    z: 4.65,
    title: "OFFICIAL HR ONBOARDING DISCLAIMER (MEMO #HR-001)",
    subtitle: "HUMAN RESOURCES · PLEASE DO NOT SUE US",
    prompt: "Read Official HR Disclaimer",
    stampSlot: 4,
    lines: [
      "Normal company onboarding is NOT a zombie-outbreak survival simulation! Usually it's just laptop setup, Slack invites, free donuts, and a 20-minute slide deck.",
      "Someone accidentally left PROD_CHAOS_MODE=true in the intern script. You passed with flying colors - grab a glazed donut and welcome to D.D.L.S.!",
    ],
  });

  // Gary (formerly Mr. X-04!) off-duty beside his backstage prop table & cardboard DEV-LAPTOP-07
  // Exact same 2.35m (1.48 scale) Trenchcoat Tyrant rig as Episodes 02 & 05!
  const garyRig = buildTrenchcoatTyrantRig(kit.makeMat, kit.makeBasicMat, kit.makeStdMat);
  garyRig.group.position.set(-14.6, 0, -2.1);
  garyRig.group.rotation.y = 0.35;
  kit.worldGroup.add(garyRig.group);
  const garyCollider = kit.addCollider(-15.16, -14.04, 0, 2.38, -2.66, -1.54, "z2_gary_col", true);
  const garyCallout = kit.attachDiegeticCallout(garyRig.group, {
    icon: "clue",
    title: "GARY (EX-MR. X-04)",
    subtitle: "[E] BACKSTAGE DEBRIEF",
    bg: "rgba(18, 20, 28, 0.95)",
    accent: "#fbbf24",
    fg: "#fef3c7",
    y: 1.72,
  });
  kit.registerInteractable({
    id: "ep7_gary_chat",
    type: "clue",
    title: "GARY FROM COMPLIANCE (FORMERLY 'MR. X-04')",
    subtitle: "BACKSTAGE CAST DEBRIEF",
    prompt: "Chat with Gary (Ex-Mr. X-04)",
    position: new THREE.Vector3(-14.6, 1.52, -1.7),
    radius: 2.8,
    stampSlot: 4,
    lines: [
      "Gary tips his black fedora with a grin: 'Sorry about stomping after you on B2, Keon! Compliance really commits to roleplay. Grab a donut - and remember: never mutate data/raw/!'",
      "Beside him sits the cardboard prop 'DEV-LAPTOP-07' stamped: PROPERTY OF L&D SIMULATION TEAM (DO NOT ACTUALLY RUN UNGOVERNED AGENTS ON PROD).",
    ],
    mesh: garyRig.torso,
    callout: garyCallout,
  });

  // Clue #1: CDISC vs. OMOP & Subject-Consistent Date Shifting
  kit.addBox(1.5, 0.84, 0.8, -17.6, 0.42, -2.4, warmWoodMat, { collide: true, name: "z2_clue_desk" });
  addClueDeskProp({
    id: "ep7_clue_cdisc_omop",
    x: -17.6,
    y: 0.865,
    z: -2.4,
    title: "FIELD CARD: CDISC VS. OMOP & PRIVACY SHIFTING",
    subtitle: "LESSON 8 · PART 4 NOTE",
    prompt: "Read CDISC vs. OMOP Card",
    stampSlot: 1,
    lines: [
      "CDISC (SDTM/ADaM) structures protocol-driven clinical trials; OMOP Common Data Model structures open-ended hospital EHR/claims records.",
      "To de-identify dates without breaking Study Day (ADY) intervals, apply ONE secret random day offset consistently across all visits of each subject.",
    ],
  });

  const westStudioLight = addPointLight(-15.3, 3.4, 1.5, 0xfef3c7, 0.5, 16.0);

  // =========================================================================
  // ZONE 3: EAST QA CAST LOUNGE & SECRET PROP CLOSET (x: 11.02..19.5, z: -4.5..7.5)
  // =========================================================================
  kit.addBox(8.48, 0.3, 12.0, 15.26, -0.15, 1.5, floorMat, { name: "z3_floor" });
  kit.addBox(8.48, 0.3, 12.0, 15.26, 4.1, 1.5, ceilingMat, { name: "z3_ceil" });
  kit.addBox(9.0, 4.55, 0.48, 15.26, 1.975, -4.74, wallMat, { collide: true, name: "z3_north_wall" });
  kit.addBox(9.0, 4.55, 0.48, 15.26, 1.975, 7.74, wallMat, { collide: true, name: "z3_south_wall" });
  // East wall with Secret Prop Closet Doorway z: 0.20..2.80 (width 2.60m, center z = 1.50, lintel bottom 2.80)
  kit.addBox(0.48, 4.55, 4.7, 19.74, 1.975, -2.15, wallMat, { collide: true, name: "z3_east_n" });
  kit.addBox(0.48, 4.55, 4.94, 19.74, 1.975, 5.27, wallMat, { collide: true, name: "z3_east_s" });
  kit.addBox(0.48, 1.5, 2.6, 19.74, 3.55, 1.5, wallMat, { name: "z3_east_hdr" });
  kit.addBox(0.48, 0.3, 2.6, 19.74, -0.17, 1.5, floorMat, { name: "z3_secret_threshold" });

  // Secret Prop Closet Room (x: 20.04..24.4, z: -1.1..4.1)
  kit.addBox(4.36, 0.3, 5.2, 22.22, -0.15, 1.5, floorMat, { name: "z3_sec_floor" });
  kit.addBox(4.36, 0.3, 5.2, 22.22, 3.7, 1.5, ceilingMat, { name: "z3_sec_ceil" });
  kit.addBox(0.48, 4.15, 5.76, 24.64, 1.775, 1.5, wallMat, { collide: true, name: "z3_sec_east" });
  kit.addBox(4.9, 4.15, 0.48, 22.4, 1.775, -1.34, wallMat, { collide: true, name: "z3_sec_north" });
  kit.addBox(4.9, 4.15, 0.48, 22.4, 1.775, 4.34, wallMat, { collide: true, name: "z3_sec_south" });

  kit.addBreakableSecret({
    id: "ep7_secret_door",
    x: 19.74,
    y: 0,
    z: 1.5,
    facing: "-x",
    kind: "wall",
    w: 0.48,
    h: 2.78,
    d: 2.58,
    title: "SECRET PROP CLOSET // SAP LOCK RELIC",
  });
  kit.addSign(
    3.6,
    0.58,
    24.34,
    2.25,
    1.5,
    -Math.PI * 0.5,
    "CHAN (2004) & KAPLAN/IRVIN (2015)",
    "MANDATORY SAP LOCK: POSITIVE RATES FELL 57% -> 8%",
    { style: "brass_engraved", singleSided: true }
  );
  addDisplayPedestal(22.5, 1.5, 0.88, 0.88, "ep7_relic_ped");
  kit.addGoldenRelic(
    "ep7_golden_relic",
    22.5,
    0.86,
    1.5,
    "2004/2015 CLINICALTRIALS.GOV SAP LOCK RELIC (57% -> 8%)",
    [
      "Chan et al. (2004, JAMA): 62% of trials silently switched primary endpoints. Kaplan & Irvin (2015, PLOS ONE): once mandatory ClinicalTrials.gov registration locked endpoints upfront, positive trial rates fell from 57% to 8%.",
      "Confirmatory claims must strictly match the pre-unblinding SAP; post-unblinding slices are always exploratory.",
    ],
    4
  );

  // East Cast Lounge Reference Table (Read-only Cohort Denominator Ledger - 240 ITT vs. 216 PP)
  const cohortLedgerGroup = new THREE.Group();
  cohortLedgerGroup.position.set(15.2, 0, -1.8);
  kit.worldGroup.add(cohortLedgerGroup);
  kit.addBox(1.56, 0.84, 0.82, 0, 0.42, 0, warmWoodMat, {
    parent: cohortLedgerGroup,
    name: "z3_cohort_ledger_desk",
  });
  kit.addBox(1.64, 0.06, 0.9, 0, 0.87, 0, brassMat, { parent: cohortLedgerGroup });
  const ledgerProp = kit.addBox(0.38, 0.03, 0.46, -0.22, 0.915, 0.04, paperClueMat, {
    parent: cohortLedgerGroup,
    name: "z3_cohort_ledger_sheet",
  });
  kit.addBox(0.14, 0.16, 0.14, 0.36, 0.98, -0.06, ceramicWhiteMat, { parent: cohortLedgerGroup });
  kit.addCollider(14.38, 16.02, 0, 1.15, -2.26, -1.34, "z3_cohort_ledger_desk_col", true);
  const ledgerCallout = kit.attachDiegeticCallout(cohortLedgerGroup, {
    icon: "clue",
    title: "COHORT LEDGER",
    subtitle: "[E] READ 240 ITT VS 216 PP",
    bg: "rgba(18, 20, 28, 0.95)",
    accent: "#fbbf24",
    fg: "#fef3c7",
    y: 1.56,
    isClue: true,
  });
  kit.registerInteractable({
    id: "ep7_clue_cohort_ledger",
    type: "clue",
    title: "SIMULATION COHORT LEDGER: 240 ITT VS. 216 PER-PROTOCOL",
    subtitle: "LESSON 8 & 9 · DENOMINATOR AUDIT SHEET",
    prompt: "Read Cohort Denominator Ledger (240 ITT vs. 216 PP)",
    position: new THREE.Vector3(15.2, 1.02, -1.8),
    radius: 2.8,
    stampSlot: 4,
    lines: [
      "Audit Denominator Breakdown: 240 randomized Intention-to-Treat (ITT) subjects -> 221 completed=True -> 216 Per-Protocol (PP) completers with non-null Week-24 HbA1c.",
      "Why 221 != 216: 5 completers (including SUBJ-010, SiteA, Placebo) had blank Week-24 blood tubes – they stay in the 240 ITT sensitivity denominator while exiting the 216 PP set.",
    ],
    mesh: ledgerProp,
    callout: ledgerCallout,
  });

  const eastStudioLight = addPointLight(15.3, 3.4, 1.5, 0xfef3c7, 0.5, 16.0);
  addPointLight(22.2, 3.0, 1.5, 0xfbbf24, 2.2, 10.0);

  // =========================================================================
  // ZONE 4: NORTH GRADUATION STAGE & SUNLIT DAWN EXIT PORTAL (x: -7.46..7.46, z: -19.5..-7.04)
  // =========================================================================
  kit.addBox(14.92, 0.3, 12.46, 0, -0.15, -13.27, floorMat, { name: "z4_floor" });
  kit.addBox(14.92, 0.3, 12.46, 0, 4.35, -13.27, ceilingMat, { name: "z4_ceil" });
  kit.addBox(0.48, 4.8, 13.0, -7.74, 2.1, -13.27, wallMat, { collide: true, name: "z4_west_wall" });
  kit.addBox(0.48, 4.8, 13.0, 7.74, 2.1, -13.27, wallMat, { collide: true, name: "z4_east_wall" });
  // North wall with Grand Dawn Exit Portal opening x: -2.1..2.1, y: 0..3.15
  kit.addBox(5.76, 4.8, 0.48, -4.98, 2.1, -19.74, wallMat, { collide: true, name: "z4_north_l" });
  kit.addBox(5.76, 4.8, 0.48, 4.98, 2.1, -19.74, wallMat, { collide: true, name: "z4_north_r" });
  kit.addBox(4.2, 1.35, 0.48, 0, 3.825, -19.74, wallMat, { name: "z4_north_hdr" });

  // Golden Sunrise Vestibule beyond the Dawn Exit Portal (z: -19.98..-23.8)
  kit.addBox(6.8, 0.3, 4.2, 0, -0.15, -21.84, floorMat, { name: "z4_dawn_floor" });
  kit.addBox(6.8, 0.3, 4.2, 0, 4.35, -21.84, ceilingMat, { name: "z4_dawn_ceil" });
  kit.addBox(0.48, 4.8, 4.6, -3.64, 2.1, -21.84, wallMat, { collide: true, name: "z4_dawn_west" });
  kit.addBox(0.48, 4.8, 4.6, 3.64, 2.1, -21.84, wallMat, { collide: true, name: "z4_dawn_east" });
  kit.addBox(7.2, 4.6, 0.36, 0, 2.15, -24.0, dawnSkyMat, { collide: true, name: "z4_dawn_horizon" });
  kit.addBox(2.8, 0.02, 4.0, 0, 0.014, -21.4, dawnGlowMat, { name: "z4_sunbeam_runner" });

  // Animated Brass & Glass Double Dawn Exit Doors (slide wide open immediately on Act II Reveal!)
  const dawnDoorLeft = kit.addBox(2.04, 3.06, 0.14, -1.04, 1.54, -19.62, brassMat, { name: "z4_dawn_door_l" });
  const dawnDoorRight = kit.addBox(2.04, 3.06, 0.14, 1.04, 1.54, -19.62, brassMat, { name: "z4_dawn_door_r" });
  const dawnDoorCol = kit.addCollider(-2.15, 2.15, 0, 3.15, -19.86, -19.44, "z4_dawn_door_col", true);

  // Open Sunlit Red-Carpet & Gold-Trim Graduation Aisle leading straight to the Staff Badge Podium
  const redCarpetMat = kit.makeMat({ color: 0x991b1b });
  kit.addBox(2.36, 0.018, 9.6, 0, 0.01, -12.1, redCarpetMat, { name: "z4_grad_carpet" });
  kit.addBox(0.12, 0.022, 9.6, -1.26, 0.012, -12.1, brassMat, { name: "z4_grad_trim_l" });
  kit.addBox(0.12, 0.022, 9.6, 1.26, 0.012, -12.1, brassMat, { name: "z4_grad_trim_r" });

  // Sunlit Dawn Exit Sign & Permanent Staff Badge Presentation Podium (z = -17.6)
  const dawnSign = kit.addSign(4.2, 0.82, 0, 3.62, -19.44, 0, "DAWN EXIT: GRADUATION STAGE", "COMPLETE 4-ROUND AUDIT TO UNLOCK", {
    style: "exit_lightbox",
    accent: "#fbbf24",
    fg: "#fef3c7",
    singleSided: true,
  });
  const dawnOpenTex = buildSignTex("ONBOARDING COMPLETE - YOU'RE HIRED!", "COLLECT PERMANENT STAFF BADGE [E]", {
    style: "exit_lightbox",
    accent: "#10b981",
    fg: "#d1fae5",
  });

  const badgePedGroup = new THREE.Group();
  badgePedGroup.position.set(0, 0, -17.6);
  kit.worldGroup.add(badgePedGroup);
  kit.addBox(0.86, 0.94, 0.62, 0, 0.47, 0, darkSteelMat, { parent: badgePedGroup });
  kit.addBox(0.96, 0.07, 0.72, 0, 0.975, 0, brassMat, { parent: badgePedGroup });
  const badgeRotPivot = new THREE.Group();
  badgeRotPivot.position.set(0, 1.24, 0);
  badgePedGroup.add(badgeRotPivot);
  kit.addBox(0.32, 0.42, 0.04, 0, 0, 0, goldGlowMat, { parent: badgeRotPivot });
  kit.addBox(0.24, 0.14, 0.055, 0, 0.06, 0, emeraldGlowMat, { parent: badgeRotPivot });
  kit.addCollider(-0.48, 0.48, 0, 1.25, -17.96, -17.24, "z4_badge_ped_col", true);

  const dawnCallout = kit.attachDiegeticCallout(badgePedGroup, {
    icon: "checked",
    title: "PERMANENT STAFF BADGE",
    subtitle: "[E] COMPLETE ONBOARDING",
    bg: "rgba(5, 28, 19, 0.96)",
    accent: "#10b981",
    fg: "#ecfdf5",
    y: 1.54,
  });
  const dawnExitItem = kit.registerInteractable({
    id: "ep7_elevator_lever",
    type: "elevator_lever",
    title: "Collect Permanent Badge & Step Into Sunrise",
    prompt: "Collect Permanent Staff Badge & Complete Onboarding",
    position: new THREE.Vector3(0, 1.2, -17.2),
    radius: 3.3,
    enabled: false,
    mesh: badgePedGroup,
    callout: dawnCallout,
  });

  const northStageLight = addPointLight(0, 3.6, -13.2, 0xfef3c7, 0.8, 18.0);
  const dawnPortalLight = addPointLight(0, 2.9, -18.8, 0xfde68a, 0.4, 16.0);

  // =========================================================================
  // ZERO HOSTILES & ZERO RESCUE PATIENTS (POST-TWIST CELEBRATION FINALE!)
  // =========================================================================
  const enemySpawns = [];
  const survivorSpawns = [];

  // =========================================================================
  // INTERROGATION ROUNDS (WADA ONG), REVEAL TRANSITION & FINALE CUTSCENE
  // =========================================================================
  function getFloorHeightAt(_x, _z) {
    return 0;
  }

  function getLocalCeilingHeight(_x, z) {
    if (z <= -6.8) return 4.2;
    if (z <= 10.6) return 4.9;
    return 3.95;
  }

  function getZoneAt(x, z) {
    if (z <= -6.8) return ZONE_4;
    if (x <= -10.8) return ZONE_2;
    if (x >= 10.8) return ZONE_3;
    return puzzle.phase === "reveal" ? ZONE_1_REVEAL : ZONE_1;
  }

  const { resolveMovement } = kit.buildSlidingCollisionHelpers(getFloorHeightAt);

  function triggerReveal(helpers, player) {
    if (puzzle.phase === "reveal") return;
    puzzle.phase = "reveal";
    puzzle.consoleSolved = true;
    westShutterCol.enabled = false;
    eastShutterCol.enabled = false;
    northShutterCol.enabled = false;
    dawnSign.setTexture(dawnOpenTex);
    dawnDoorCol.enabled = false;
    dawnExitItem.enabled = true;
    dawnExitItem.active = true;
    mainBanner.setTexture(revealBannerTex);
    warmSkylightMat.color.setHex(0xfef3c7);

    // Swap Wada's prop pistol for her warm coffee mug!
    vadaRig.propPistol.visible = false;
    vadaRig.coffeeMug.visible = true;
    vadaInteract.prompt = "Chat with Wada Ong (Onboarding Director)";
    vadaCallout.updateLabel({
      icon: "checked",
      title: "WADA ONG · DIRECTOR",
      subtitle: "[E] COFFEE BREAK CHAT",
      bg: "rgba(5, 28, 19, 0.95)",
      accent: "#10b981",
      fg: "#ecfdf5",
    });

    // Step Keon smoothly out of the chair so he stands freely facing Vada
    if (player) {
      player.x = 0;
      player.z = 3.55;
      player.yaw = 0;
      player.pitch = -0.04;
    }

    helpers?.markObjectivesComplete?.();
    helpers?.audio?.playStudioRevealFanfare?.();
    helpers?.flashScreen?.("heal-flash");
    helpers?.showSubtitle?.(
      "<strong>TEST 100% OVER!</strong> Explore the sunlit studio (coffee bar, Gary, Prop Closet) or walk North to collect your <strong>Permanent Staff Badge [E]</strong>!",
      "stamp",
      6400
    );

    // Present the humorous Onboarding Twist & Official HR Disclaimer!
    helpers?.openClueCard?.({
      kicker: "WADA ONG · LEAD CLINICAL BIOSTATISTICIAN & ONBOARDING DIRECTOR",
      title: "SURPRISE - THAT WAS YOUR DAY-1 ONBOARDING SIMULATION!",
      bullets: [
        "Relax, Keon - the test is 100% OVER and zero real zombies exist! That was our Senior QA Team in foam prosthetics (yes, Mr. X-04 is Gary from Compliance; he really commits to the fedora). You passed every clinical-data audit from B1 to B7!",
        "OFFICIAL HR DISCLAIMER: Normal company onboarding is NOT this intense! Explore the sunlit studio (West coffee bar, HR memo & Gary, East Cast Lounge & Prop Closet secret door) if you like, or walk straight North to collect your Permanent Staff Badge [E] at the open Dawn Exit!",
      ],
    });
  }

  function openVadaRoundModal(helpers, player, forcedStageIdx = null) {
    if (puzzle.phase === "reveal") {
      helpers.openClueCard?.({
        kicker: "WADA ONG · COFFEE BREAK",
        title: "WELCOME TO DATA-DRIVEN LIFE SCIENCES!",
        bullets: [
          "The exam is 100% over! Grab a coffee in the West Wing, chat with Gary (ex-Mr. X-04), check the East Prop Closet, or stroll straight North to collect your Permanent Staff Badge [E] at the Dawn Exit.",
          "Official HR Reminder: Next Monday's onboarding really is just coffee and Jira tickets. We promise!",
        ],
      });
      return;
    }

    const rounds = [
      {
        label: "CDISC ADSL",
        toolBadge: "WADA ONG · INTERROGATION ROUND 1 OF 4 (LESSON 8)",
        title: "No-Day-0 Clinical Timeline & 240-Row Master Patient Table (ADSL)",
        problemHtml:
          "<em>Wada taps her clipboard:</em> &ldquo;184 of 240 baseline blood draws happened 1&ndash;2 days off <code>enroll_date</code>. First dose is <code>2025-03-10</code>, screening draw is <code>2025-03-09</code>. Under clinical trial rules (<strong>CDISC</strong> skips Day 0), what are their Study Days, and how do we keep all <strong>240 Intention-to-Treat (ITT)</strong> subjects in the 1-row-per-patient master table (<strong>ADSL</strong>) with row traceability (<strong>SRCSEQ</strong>)?&rdquo;",
        telemetryHtml: `<pre class="term-viz-pre"><span class="tv-dim">$ cdisc-audit --check timeline,adsl</span>
2025-03-09 (pre)  -> <span class="tv-ok">Day -1</span> | 2025-03-10 (Pill #1) -> <span class="tv-ok">Day 1</span> (NO DAY 0!)
Week-24 window (155-183, target 169): Day 167 beats Day 180
ADSL left-merge: <span class="tv-ok">240 ITT (all)</span> -> 221 Completed -> <span class="tv-ok">216 Per-Protocol</span></pre>`,
        doneKey: "round1Done",
        nextStageLabel: "Next Question: Round 2/4 [Enter] →",
        options: [
          {
            title: "Use Day 0 for first dose & inner-join on visit_date == enroll_date",
            sub: "Drop non-matching baselines and missing Week-24 subjects",
            correct: false,
            feedback:
              "Wada frowns: 'Wrong! Clinical CDISC timelines skip Day 0 completely, and exact-date inner joins silently drop 184/240 subjects (leaving only 53)!'",
          },
          {
            title: "Day -1 -> Day 1 (no Day 0), stamp SRCSEQ before dedup & left-merge all 240 ITT / 216 PP rows",
            sub: "Keep pre-dose baseline on/before Pill #1 with full source-row traceability",
            correct: true,
            feedback:
              "Wada smirks: 'Sharp answer, rookie. All 240 randomized subjects stay intact with full SRCSEQ traceability. Press Enter for Round 2.'",
          },
        ],
        onSolved: () => {
          puzzle.round1Done = true;
          leftWallScreen.setTexture(leftWallDoneTex);
          vadaInteract.prompt = "Answer Wada Ong (Round 2/4)";
          vadaCallout.updateLabel({ title: "WADA ONG (ROUND 2/4)" });
          helpers.unlockStamp?.(1, "CDISC No-Day-0 & 240/216 ADSL");
        },
      },
      {
        label: "SAP & ANCOVA",
        toolBadge: "WADA ONG · INTERROGATION ROUND 2 OF 4 (LESSON 9)",
        title: "Pre-Unblinding SAP Lock, Randomized Table 1 & Pre-Dose ANCOVA",
        problemHtml:
          "<em>Wada leans across the table:</em> &ldquo;Before unblinding the locked <strong>Statistical Analysis Plan (SAP)</strong>, someone wants baseline p-values in randomized <strong>Table 1</strong> and wants our baseline-adjusted regression (<strong>ANCOVA</strong>) to control for post-dose <code>Week12</code> HbA1c. What breaks and what do we lock?&rdquo;",
        telemetryHtml: `<pre class="term-viz-pre"><span class="tv-dim">$ sap-ancova-check --pre-unblinding</span>
Table 1 (Randomized)         : <span class="tv-ok">Omit baseline p-values</span> (imbalances are chance)
Pre-dose ANCOVA (Day0+site)  : <span class="tv-ok">-1.18% [-1.28%, -1.08%]</span> (n=216 PP)
<span class="tv-bad">Post-dose Week12 trap        : -0.65% (absorbs causal drug effect!)</span></pre>`,
        doneKey: "round2Done",
        nextStageLabel: "Next Question: Round 3/4 [Enter] →",
        options: [
          {
            title: "Add Table 1 baseline p-values & adjust ANCOVA for post-dose Week12 HbA1c",
            sub: "Screen covariates by baseline p < 0.05 and include mid-trial labs",
            correct: false,
            feedback:
              "Wada shakes her head: 'Randomized Table 1 NEVER has baseline p-values, and adjusting for post-dose Week12 absorbs the causal effect (-1.18% -> -0.65%)!'",
          },
          {
            title: "Lock SAP pre-unblinding, omit Table 1 p-values & fit pre-dose Day0 + site_id OLS ANCOVA (-1.18%)",
            sub: "Adjust only for pre-dose baseline covariates to preserve causal unbiasedness",
            correct: true,
            feedback:
              "Wada nods: 'Clean. Pre-dose Day0 + site_id ANCOVA delivers -1.18% [-1.28%, -1.08%] without post-dose bias. Press Enter for Round 3.'",
          },
        ],
        onSolved: () => {
          puzzle.round2Done = true;
          rightWallScreen.setTexture(rightWallR2Tex);
          vadaInteract.prompt = "Answer Wada Ong (Round 3/4)";
          vadaCallout.updateLabel({ title: "WADA ONG (ROUND 3/4)" });
          helpers.unlockStamp?.(2, "SAP Lock, Table 1 & Pre-Dose ANCOVA (-1.18%)");
        },
      },
      {
        label: "ITT Sensitivity",
        toolBadge: "WADA ONG · INTERROGATION ROUND 3 OF 4 (LESSON 9)",
        title: "Full-ITT Sensitivity (MNAR Penalty vs. LOCF) & Odds Ratio Framing",
        problemHtml:
          "<em>Wada taps the sensitivity printout:</em> &ldquo;24 patients missed Week 24. A contractor wants to carry old values forward (<strong>LOCF</strong>) and headline responder <code>OR = 13.95</code> as <em>&lsquo;14x higher chance of success&rsquo;</em>. Hold the line on full <strong>ITT (n = 240)</strong> sensitivity and plain probabilities!&rdquo;",
        telemetryHtml: `<pre class="term-viz-pre"><span class="tv-dim">$ itt-sensitivity --goal -0.50% --cohort ITT_240</span>
ITT Return-to-Baseline (n=240) : <span class="tv-ok">-1.04% [-1.17%, -0.92%]</span> CLEARS
ITT +0.30% MNAR Penalty (n=240): <span class="tv-ok">-0.99% [-1.13%, -0.86%]</span> CLEARS -0.50%
<span class="tv-bad">LOCF carry-forward             : REJECTED (invents fake precision!)</span>
Responder &lt;7.0%: <span class="tv-ok">51.8% vs 7.1%</span> (7.25x risk) beside OR = 13.95</pre>`,
        doneKey: "round3Done",
        nextStageLabel: "Final Question: Round 4/4 [Enter] →",
        options: [
          {
            title: "Use carry-forward LOCF for dropouts & report OR = 13.95 as '14x higher probability'",
            sub: "Freeze last observed HbA1c and omit raw responder percentages",
            correct: false,
            feedback:
              "Wada snaps: 'LOCF invents fake precision, and 51.8% vs 7.1% is 7.25x risk – NEVER call Odds Ratio 13.95 a 14x probability!'",
          },
          {
            title: "Reject LOCF; run full-ITT Return-to-Baseline (-1.04%) & +0.30% MNAR (-0.99%), pair 51.8% vs 7.1% beside OR 13.95",
            sub: "Stress-test all 240 ITT subjects against -0.50% and report plain responder probabilities",
            correct: true,
            feedback:
              "Wada grins: 'Rock solid. Even under a harsh +0.30% MNAR dropout penalty, -0.99% [-1.13%, -0.86%] clears -0.50%. Press Enter for the final round.'",
          },
        ],
        onSolved: () => {
          puzzle.round3Done = true;
          rightWallScreen.setTexture(rightWallR3Tex);
          vadaInteract.prompt = "Answer Wada Ong (Final Round 4/4)";
          vadaCallout.updateLabel({ title: "WADA ONG (FINAL 4/4)" });
          helpers.unlockStamp?.(3, "Full-ITT MNAR Sensitivity (-0.99%) & 51.8% vs 7.1%");
        },
      },
      {
        label: "Safety & KM",
        toolBadge: "WADA ONG · FINAL INTERROGATION ROUND 4 OF 4 (LESSON 9)",
        title: "Distinct-Patient Safety Rates, Right Censoring & Kaplan-Meier",
        problemHtml:
          "<em>Wada checks her watch:</em> &ldquo;<code>adverse_events.csv</code> has 79 Drug-group event rows across 114 people (only 63 unique patients had >=1 event). A manager divided rows by people to claim <em>69.3% Drug AE incidence</em> and called early-dropout <code>p = 0.33</code> (Hazard Ratio CI <code>[0.63, 3.91]</code>) <em>proven equal safety</em>. Correct the record!&rdquo;",
        telemetryHtml: `<pre class="term-viz-pre"><span class="tv-dim">$ safety-km-audit --cohort Safety_N240</span>
Drug AE (unique people): <span class="tv-ok">63/114 = 55.3%</span> [79 rows] (<span class="tv-bad">NOT 69.3%!</span>)
Placebo AE (unique)    : <span class="tv-ok">35/126 = 27.8%</span> [48 rows] (peak grade)
Kaplan-Meier 1st AE    : Median <span class="tv-ok">Day 116</span> (Hazard Ratio = 2.39)
Early Dropouts (n=19)  : p = 0.33, HR CI [0.63, 3.91] <span class="tv-warn">(underpowered)</span></pre>`,
        doneKey: "round4Done",
        confirmLabel: "Untie & Turn Studio Lights On! [Enter]",
        options: [
          {
            title: "Divide 79 event rows by 114 (69.3%) and delete right-censored Day-86 dropouts from KM",
            sub: "Treat p = 0.33 as proof of identical safety",
            correct: false,
            feedback:
              "Wada laughs: 'Dividing raw event rows can even exceed 100%, deleting censored subjects inflates risk, and CI up to 3.91x never proves equal safety!'",
          },
          {
            title: "Count distinct patients at peak severity (55.3% vs 27.8%), right-censor (+) & reject p=0.33 safety claims",
            sub: "Keep 24-week adult HbA1c labeled as a surrogate marker, not 5-year survival or pediatric approval",
            correct: true,
            feedback:
              "Wada clicks her prop pistol safe and smiles: '4 for 4, Keon! Press Enter – time to turn the studio lights on.'",
          },
        ],
        onSolved: () => {
          puzzle.round4Done = true;
          rightWallScreen.setTexture(rightWallDoneTex);
          helpers.unlockStamp?.(4, "Distinct-Subject AE (55.3%) & Kaplan-Meier (Day 116)");
        },
        onAfterSolvedClose: () => {
          triggerReveal(helpers, player);
        },
      },
    ];

    const stageIdx =
      typeof forcedStageIdx === "number" && forcedStageIdx >= 0 && forcedStageIdx < rounds.length
        ? forcedStageIdx
        : !puzzle.round1Done
          ? 0
          : !puzzle.round2Done
            ? 1
            : !puzzle.round3Done
              ? 2
              : 3;

    const r = rounds[stageIdx];
    const isSolved = Boolean(puzzle[r.doneKey]);

    const isTabLocked = (idx) => {
      if (idx === 1) return !puzzle.round1Done;
      if (idx === 2) return !puzzle.round2Done;
      if (idx === 3) return !puzzle.round3Done;
      return false;
    };

    helpers.openMechanismModal({
      toolBadge: r.toolBadge,
      title: r.title,
      problemHtml: r.problemHtml,
      telemetryHtml: r.telemetryHtml,
      alreadySolved: isSolved,
      selectedIndex: isSolved ? 1 : null,
      nextStageLabel: r.nextStageLabel,
      confirmLabel: r.confirmLabel,
      stageTabs: rounds.map((rd, idx) => {
        const locked = isTabLocked(idx);
        return {
          label: rd.label,
          active: idx === stageIdx,
          done: Boolean(puzzle[rd.doneKey]),
          locked,
          disabled: locked,
        };
      }),
      getNextStageIdx: () => {
        if (stageIdx === 0 && puzzle.round1Done) return 1;
        if (stageIdx === 1 && puzzle.round2Done) return 2;
        if (stageIdx === 2 && puzzle.round3Done) return 3;
        return null;
      },
      onSwitchStage: (nextIdx) => {
        if (!isTabLocked(nextIdx)) {
          openVadaRoundModal(helpers, player, nextIdx);
        }
      },
      options: r.options,
      onSelect: (_idx, opt) => {
        if (opt.correct) {
          r.onSolved();
        }
      },
      onAfterSolvedClose: () => {
        if (puzzle.round4Done && puzzle.phase === "interrogation") {
          triggerReveal(helpers, player);
        }
      },
    });
  }

  function handleWorldInteract(item, helpers = {}) {
    if (!item) return false;
    if (item.id === "vada_interrogation") {
      openVadaRoundModal(helpers, helpers.player || null);
      return true;
    }
    return false;
  }

  function onPrimaryConsoleSolved() {
    puzzle.consoleSolved = true;
    dawnSign.setTexture(dawnOpenTex);
    dawnDoorCol.enabled = false;
    dawnExitItem.enabled = true;
    dawnExitItem.active = true;
  }

  function prepareFinaleStage(player) {
    puzzle.finaleActive = true;
    // Gather Wada Ong & Gary (ex-Mr. X-04) on the sunlit Graduation Stage to toast Keon!
    vadaCollider.enabled = false;
    garyCollider.enabled = false;
    vadaRig.group.position.set(-1.65, 0, -18.35);
    vadaRig.group.rotation.y = 0.35;
    vadaRig.propPistol.visible = false;
    vadaRig.coffeeMug.visible = true;
    garyRig.group.position.set(1.75, 0, -18.35);
    garyRig.group.rotation.y = -0.35;
    if (player) {
      player.x = 0;
      player.z = -16.4;
      player.yaw = 0;
      player.pitch = 0;
    }
  }

  function getFinaleCinematic() {
    return {
      id: "ep7_grand_finale",
      kicker: "D.D.L.S. CAMPAIGN FINALE · ONBOARDING COMPLETE",
      shots: [
        {
          duration: 2.3,
          title: "ONBOARDING SIMULATION PASSED - YOU'RE HIRED, KEON!",
          sub: "Wada Ong & Gary from Compliance (ex-Mr. X-04) toast your 7-floor clinical data audit clear.",
          fromPos: { x: 2.8, y: 2.2, z: -14.2 },
          toPos: { x: -2.2, y: 1.95, z: -14.8 },
          fromLook: { x: 0.0, y: 1.48, z: -18.2 },
          toLook: { x: 0.0, y: 1.56, z: -18.4 },
        },
        {
          duration: 2.2,
          title: "OFFICIAL HR NOTE: NEXT MONDAY IS JUST COFFEE & SLACK",
          sub: "Stepping through the sunlit Dawn Exit - welcome to Data-Driven Life Sciences!",
          fromPos: { x: 0.0, y: 1.75, z: -15.6 },
          toPos: { x: 0.0, y: 1.85, z: -20.6 },
          fromLook: { x: 0.0, y: 1.65, z: -23.5 },
          toLook: { x: 0.0, y: 1.85, z: -24.0 },
        },
      ],
    };
  }

  function isMovementLocked() {
    return puzzle.phase === "interrogation";
  }

  function getCustomCameraPose(_player, _state, _dt) {
    if (puzzle.phase !== "interrogation") return null;
    // Smooth seated eye-level POV from the steel interrogation chair facing Wada Ong!
    return {
      pos: { x: 0, y: 1.24, z: 2.48 },
      lookAt: null, // Uses clamped player.yaw & player.pitch so player can look around naturally!
      fov: 58,
      hidePlayer: true,
    };
  }

  function getObjectiveState(_player, _state) {
    if (puzzle.phase === "interrogation") {
      const roundNum = !puzzle.round1Done ? 1 : !puzzle.round2Done ? 2 : !puzzle.round3Done ? 3 : 4;
      return {
        step: roundNum,
        title: `Act I - Answer Wada Ong's Interrogation (Round ${roundNum}/4) [E]`,
        wayfinderLabel: "WADA ONG",
        x: 0,
        y: 1.35,
        z: -0.25,
        hudBadgeText: `ROUND ${roundNum}/4`,
        hudBadgeOk: false,
      };
    }
    return {
      step: 5,
      title: "Finale - Explore the Studio or Collect Your Permanent Staff Badge at the Dawn Exit [E]",
      wayfinderLabel: "DAWN EXIT",
      x: 0,
      y: 1.2,
      z: -17.2,
      hudBadgeText: "HIRED!",
      hudBadgeOk: true,
    };
  }

  function getTrackerChips() {
    return [
      { label: "R1: ADSL", status: puzzle.round1Done ? "done" : "pending" },
      { label: "R2: ANCOVA", status: puzzle.round2Done ? "done" : "pending" },
      { label: "R3: ITT/MNAR", status: puzzle.round3Done ? "done" : "pending" },
      { label: "R4: AE/KM", status: puzzle.round4Done ? "done" : "pending" },
    ];
  }

  function update(dt = 0.016, elapsed = 0, player = null) {
    const safeDt = Math.min(Math.max(dt, 0.001), 0.1);
    const targetReveal = puzzle.phase === "reveal" ? 1.0 : 0.0;
    puzzle.revealBlend += (targetReveal - puzzle.revealBlend) * Math.min(1, safeDt * 2.8);
    const b = puzzle.revealBlend;

    // Smoothly transition from moody interrogation spotlight to bright sunlit Onboarding Studio!
    ambientLight.intensity = 0.72 + b * 0.68;
    hemiLight.intensity = 0.85 + b * 0.72;
    spotLight.intensity = 3.2 - b * 1.8;
    alarmLight.intensity = 1.6 * (1.0 - b);
    houseLightA.intensity = 3.2 * b;
    houseLightB.intensity = 3.2 * b;
    houseLightC.intensity = 3.0 * b;
    westStudioLight.intensity = 0.5 + 2.4 * b;
    eastStudioLight.intensity = 0.5 + 2.4 * b;
    northStageLight.intensity = 0.8 + 2.6 * b;
    dawnPortalLight.intensity = 0.4 + 1.8 * b + (puzzle.consoleSolved ? 2.4 : 0);

    // Slide studio shutters up cleanly on Act II reveal
    const shutterY = 1.52 + b * 2.85;
    westShutter.position.y = shutterY;
    eastShutter.position.y = shutterY;
    northShutter.position.y = shutterY;

    // Slide golden Dawn Exit double doors wide open once final notebook is signed off!
    if (puzzle.consoleSolved && puzzle.dawnDoorSlide < 1.0) {
      puzzle.dawnDoorSlide = Math.min(1.0, puzzle.dawnDoorSlide + safeDt * 1.35);
      dawnDoorLeft.position.x = -1.04 - puzzle.dawnDoorSlide * 2.02;
      dawnDoorRight.position.x = 1.04 + puzzle.dawnDoorSlide * 2.02;
    }

    // Rotate Staff Badge cleanly on presentation podium
    badgeRotPivot.rotation.y = elapsed * 1.35;
    badgeRotPivot.position.y = 1.24 + Math.sin(elapsed * 2.4) * 0.03;

    // Subtle Wada Ong breathing, pacing & conversational arm animation
    if (puzzle.phase === "interrogation") {
      vadaRig.group.position.x = Math.sin(elapsed * 0.75) * 0.42;
      vadaRig.group.rotation.y = -vadaRig.group.position.x * 0.25;
      vadaRig.rightArm.rotation.x = -0.55 + Math.sin(elapsed * 1.8) * 0.08;
      vadaRig.leftArm.rotation.x = -0.78 + Math.cos(elapsed * 1.5) * 0.05;
    } else if (puzzle.finaleActive) {
      vadaRig.rightArm.rotation.x = -1.25 + Math.sin(elapsed * 2.8) * 0.1; // Toasting coffee mug!
      vadaRig.leftArm.rotation.x = -0.3;
      garyRig.torso.position.y = 0.86 + Math.sin(elapsed * 2.4) * 0.015;
      garyRig.hatGroup.rotation.x = -0.06 + Math.sin(elapsed * 2.6) * 0.08;
    } else {
      vadaRig.group.position.x += (0 - vadaRig.group.position.x) * Math.min(1, safeDt * 3.0);
      vadaRig.group.rotation.y = Math.sin(elapsed * 0.6) * 0.08;
      vadaRig.rightArm.rotation.x = -0.82 + Math.sin(elapsed * 1.4) * 0.06; // Holding coffee mug!
      vadaRig.leftArm.rotation.x = -0.22;
    }
    vadaRig.bodyPivot.position.y = Math.sin(elapsed * 2.1) * 0.01;

    const px = player ? player.x : 0;
    const py = player ? player.y : 1.24;
    const pz = player ? player.z : 2.55;
    kit.updateSharedVisuals(elapsed, px, py, pz);
  }

  kit.worldGroup.updateMatrixWorld(true);

  return {
    episode: 7,
    worldGroup: kit.worldGroup,
    fogColor: 0x0c1018,
    fogDensity: 0.012,
    spawnPoint: new THREE.Vector3(0, 1.24, 2.55),
    spawnYaw: 0,
    startArmed: false,
    initialDarts: 0,
    initialMedGels: 1,
    enemySpawns,
    survivorSpawns,
    colliders: kit.colliders,
    interactables: kit.interactables,
    cryoBarrels: kit.cryoBarrels,
    shootTargets: kit.shootTargets,
    kickTargets: kit.kickTargets,
    worldSigns: kit.worldSigns,
    preloadTextures: kit.preloadTextures,
    prewarmObjects: kit.prewarmObjects,
    getFloorHeightAt,
    getLocalCeilingHeight,
    getZoneAt,
    resolveMovement,
    handleWorldInteract,
    onPrimaryConsoleSolved,
    prepareFinaleStage,
    getFinaleCinematic,
    isMovementLocked,
    getCustomCameraPose,
    getObjectiveState,
    getTrackerChips,
    getAmbienceForZone: () => (puzzle.phase === "reveal" ? "street" : "precinct"),
    update,
    _puzzle: puzzle,
    _triggerReveal: triggerReveal,
  };
}
