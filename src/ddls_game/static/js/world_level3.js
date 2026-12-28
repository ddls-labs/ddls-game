import * as THREE from "../vendor/three.module.min.js";
import {
  createWorldKit,
  makeZoneDescriptor,
  buildSpokedWheelProp,
  build3DGearProp,
} from "./world_shared.js";
import { makeSignTexture as defaultMakeSignTexture } from "./textures.js";

/**
 * DEAD LIVES (DDLS) // Episode 03 – "REFINERY AQUEDUCT B3: THE FLOODED PIPELINE"
 * Lesson 3: Analysis-Ready Data Engineering (Clinical Trial & Chemical Tabular Pipeline)
 *
 * Zero-Z-Fight, Zero-Shader-Stall 5-Zone Industrial Cistern Architecture:
 *   Zone 0: B3 Refinery Overlook Landing (x: -6..6, z: 12..21, floor y = 0.0, ceil y = 4.0)
 *   Zone 1: Central Aqueduct Cistern & Clone-Vat Deck (x: -11..11, z: -6..12, catwalks y = 0.0, pit y = -2.4)
 *   Zone 2: East Schema & Cheminformatics Wing (x: 11..21, z: -3..7, floor y = 0.0, ceil y = 3.8)
 *   Zone 3: West Molar Harmonizer Lab (x: -21..-11, z: -3..7, floor y = 0.0, ceil y = 3.8)
 *   Zone 4: Drained Cistern Basin, Kojima Box Secret, Parquet Press Vault & B4 Lift (x: -7..7, z: -23..8, y = -2.4)
 */

export function buildLevel3World(scene, textures = {}, makeSignTexture = null) {
  const kit = createWorldKit(scene, textures, makeSignTexture, "Level3RefineryWorld");

  const ZONES = {
    OVERLOOK: makeZoneDescriptor(
      0,
      "zone_0_overlook",
      "SUB-LEVEL B3 // BIO-WASTE INTAKE DECK",
      "Below B2 Server Deck – Flooded Treatment Cistern",
      true
    ),
    CISTERN: makeZoneDescriptor(
      1,
      "zone_1_cistern",
      "SUB-LEVEL B3 // BIO-WASTE TREATMENT CISTERN",
      "3-Sluice Join Manifold & Bio-Monitor Clone Vat",
      true
    ),
    EAST_WING: makeZoneDescriptor(
      2,
      "zone_2_east_wing",
      "B3 EAST // ASSAY & SMILES LAB",
      "Partial-Date Precision & Canonical SMILES",
      true
    ),
    WEST_LAB: makeZoneDescriptor(
      3,
      "zone_3_west_lab",
      "B3 WEST // MOLAR DOSING LAB",
      "Clinic-C mmol/mol -> % Vat & SUBJ-142 Quarantine",
      true
    ),
    PARQUET_VAULT: makeZoneDescriptor(
      4,
      "zone_4_parquet_vault",
      "B3 LOWER BASIN // PARQUET STORAGE CORE",
      "Drained Treatment Basin & Idempotent Pipeline Console",
      true
    ),
    EXTRACTION_LIFT: makeZoneDescriptor(
      5,
      "zone_4_b4_lift",
      "FREIGHT SHAFT // TO DEEP CLINICAL LAB B4",
      "Descent Shaft to Deep Clinical Core B4",
      true
    ),
  };

  // =========================================================================
  // 1. COHESIVE TOMB RAIDER INDUSTRIAL CISTERN MATERIALS (100% PS1-PATCHED)
  // =========================================================================
  const skyVoidMat = kit.makeBasicMat({
    color: 0x040d0f,
    side: THREE.BackSide,
  });

  const catwalkFloorMat = kit.makeMat({
    map: kit.resolveTex(["morgueSteel", "precinctTile"], 8, 4, "#1e3238", "#0f1c20"),
    color: 0x7ba1a8,
  });
  const wingFloorMat = kit.makeMat({
    map: kit.resolveTex(["precinctTile", "morgueSteel"], 6, 6, "#1b3036", "#101e22"),
    color: 0x75999e,
  });
  const basinFloorMat = kit.makeMat({
    map: kit.resolveTex(["asphaltWet", "cinderblock"], 7, 7, "#182628", "#0d1618"),
    color: 0x6b8285,
  });
  const vaultFloorMat = kit.makeMat({
    map: kit.resolveTex(["morgueSteel", "asphaltWet"], 7, 6, "#1b2b2f", "#0f1a1d"),
    color: 0x7a959c,
  });

  const tealBrickWallMat = kit.makeMat({
    map: kit.resolveTex(["cinderblock", "brickWall"], 6, 2, "#15373d", "#0b2024"),
    color: 0x5c8b92,
  });
  const deepCisternWallMat = kit.makeMat({
    map: kit.resolveTex(["brickWall", "cinderblock"], 6, 2, "#122b30", "#09181b"),
    color: 0x4d777d,
  });
  const labPlasterWallMat = kit.makeMat({
    map: kit.resolveTex(["plasterWall", "cinderblock"], 5, 2, "#1c3d42", "#102529"),
    color: 0x729ba1,
  });
  const ceilingSlabMat = kit.makeMat({
    map: kit.resolveTex(["ceilingGrid", "cinderblock"], 6, 6, "#0d1e22", "#071114"),
    color: 0x47686e,
  });

  const copperTrimMat = kit.makeStdMat({
    color: 0xb45309,
    roughness: 0.36,
    metalness: 0.74,
  });
  const burnishedBrassMat = kit.makeStdMat({
    color: 0xd97706,
    roughness: 0.30,
    metalness: 0.80,
  });
  const oxidizedTealSteelMat = kit.makeStdMat({
    color: 0x1e3f46,
    roughness: 0.52,
    metalness: 0.58,
  });
  const darkIronMat = kit.makeStdMat({
    color: 0x1e293b,
    roughness: 0.48,
    metalness: 0.68,
  });
  const deskWoodMat = kit.makeMat({
    map: kit.resolveTex(["woodDesk", "metalDoor"], 2, 1, "#4a3322", "#2b1c11"),
    color: 0x9c7b5c,
  });
  const blastDoorMat = kit.makeMat({
    map: kit.resolveTex(["metalDoor", "morgueSteel"], 1, 2, "#24373d", "#132024"),
    color: 0x85a3ab,
  });
  const hazardTrimMat = kit.makeMat({
    map: kit.resolveTex(["hazardStripe"], 4, 1, "#ca8a04", "#18181b"),
    color: 0xfacc15,
  });
  const crtGreenMat = kit.makeBasicMat({
    map: kit.resolveTex(["crtScreenGreen"], 1, 1, "#062e22", "#10b981"),
    color: 0xa7f3d0,
  });
  const crtRedMat = kit.makeBasicMat({
    map: kit.resolveTex(["crtScreenRed"], 1, 1, "#330b12", "#ef4444"),
    color: 0xfecaca,
  });

  const cyanGlassMat = kit.makeStdMat({
    color: 0x38bdf8,
    emissive: 0x083344,
    emissiveIntensity: 0.45,
    roughness: 0.16,
    metalness: 0.1,
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
  });
  const quarantineGlassMat = kit.makeStdMat({
    color: 0x67e8f9,
    emissive: 0x0e4f5c,
    emissiveIntensity: 0.35,
    roughness: 0.18,
    metalness: 0.12,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
  });

  const toxicWaterTex = kit.resolveTex(["asphaltWet", "bloodTile"], 5, 4, "#92400e", "#451a03");
  const toxicWaterMat = kit.makeStdMat({
    map: toxicWaterTex,
    color: 0xd97706,
    emissive: 0x78350f,
    emissiveIntensity: 0.46,
    roughness: 0.22,
    metalness: 0.16,
    transparent: true,
    opacity: 0.76,
    depthWrite: false,
  });

  const emeraldGlowMat = kit.makeBasicMat({ color: 0x22c55e });
  const crimsonGlowMat = kit.makeBasicMat({ color: 0xef4444 });
  const amberGlowMat = kit.makeBasicMat({ color: 0xf59e0b });
  const cyanLampMat = kit.makeBasicMat({ color: 0x67e8f9 });

  // Sky / Void Enclosure Box (width = 92 so automated QA recognizes skyBox + PS1 patched)
  const skyBox = kit.addBox(92, 46, 92, 0, 10, -1, skyVoidMat, {
    name: "Level3SkyEnclosure",
    segX: 1,
    segY: 1,
    segZ: 1,
  });
  skyBox.frustumCulled = false;

  // =========================================================================
  // 2. PERMANENT BUILD-TIME LIGHTING (0 RUNTIME ADD/REMOVE/HIDE, DECAY = 1.45)
  // =========================================================================
  const ambientLight = new THREE.AmbientLight(0x1b3539, 0.76);
  ambientLight.visible = true;
  kit.worldGroup.add(ambientLight);

  const hemiLight = new THREE.HemisphereLight(0x67e8f9, 0x241608, 0.52);
  hemiLight.visible = true;
  kit.worldGroup.add(hemiLight);

  function addRoomLight(color, intensity, distance, x, y, z) {
    const light = new THREE.PointLight(color, intensity, distance, 1.45);
    light.position.set(x, y, z);
    light.visible = true;
    kit.worldGroup.add(light);
    return light;
  }

  const overlookLight = addRoomLight(0x67e8f9, 2.6, 10.5, 0.0, 3.4, 16.5);
  const southCisternLight = addRoomLight(0xf59e0b, 2.9, 14.0, 0.0, 3.6, 8.2);
  const cloneVatLight = addRoomLight(0x22d3ee, 3.1, 14.0, 0.0, 2.8, -3.2);
  const eastWingLight = addRoomLight(0xfbbf24, 2.7, 10.0, 16.0, 3.2, 2.0);
  const westLabLight = addRoomLight(0x38bdf8, 2.9, 10.0, -16.0, 3.2, 2.0);
  const vaultMainLight = addRoomLight(0xf59e0b, 2.9, 12.0, 0.0, 1.65, -12.2);
  const liftBeaconLight = addRoomLight(0xef4444, 2.3, 6.5, 0.0, 1.55, -20.6);

  // Helper: add box by exact [minX, maxX], [minY, maxY], [minZ, maxZ] bounds!
  function addBoundsBox(minX, maxX, minY, maxY, minZ, maxZ, mat, opts = {}) {
    const w = maxX - minX;
    const h = maxY - minY;
    const d = maxZ - minZ;
    const cx = (minX + maxX) * 0.5;
    const cy = (minY + maxY) * 0.5;
    const cz = (minZ + maxZ) * 0.5;
    return kit.addBox(w, h, d, cx, cy, cz, mat, opts);
  }

  // Helper: non-overlapping industrial table / bench (top slab + 4 inset legs)
  function buildIndustrialBench(cx, floorY, cz, w, d, topYOffset, topMat, legMat, colliderId = "") {
    const topThick = 0.08;
    const legH = topYOffset - topThick;
    const minX = cx - w * 0.5;
    const maxX = cx + w * 0.5;
    const minZ = cz - d * 0.5;
    const maxZ = cz + d * 0.5;

    addBoundsBox(
      minX,
      maxX,
      floorY + legH,
      floorY + topYOffset,
      minZ,
      maxZ,
      topMat,
      { collide: false }
    );

    const insetX = Math.min(0.14, w * 0.2);
    const insetZ = Math.min(0.12, d * 0.2);
    const legSize = 0.09;
    const lx0 = minX + insetX;
    const lx1 = maxX - insetX - legSize;
    const lz0 = minZ + insetZ;
    const lz1 = maxZ - insetZ - legSize;

    addBoundsBox(lx0, lx0 + legSize, floorY, floorY + legH, lz0, lz0 + legSize, legMat);
    addBoundsBox(lx1, lx1 + legSize, floorY, floorY + legH, lz0, lz0 + legSize, legMat);
    addBoundsBox(lx0, lx0 + legSize, floorY, floorY + legH, lz1, lz1 + legSize, legMat);
    addBoundsBox(lx1, lx1 + legSize, floorY, floorY + legH, lz1, lz1 + legSize, legMat);

    if (colliderId) {
      kit.addCollider(minX, maxX, floorY, floorY + topYOffset, minZ, maxZ, colliderId, true);
    }
  }

  // Helper: non-overlapping guardrail run along X or Z (top bar wider, mid bar narrower than posts)
  function addGuardrailX(xStart, xEnd, zCenter, floorY, postCount = 4) {
    const minX = Math.min(xStart, xEnd);
    const maxX = Math.max(xStart, xEnd);
    const span = maxX - minX;
    if (span < 0.25) return;

    // Top brass bar: y [floorY + 0.96, floorY + 1.03], z thickness 0.13
    addBoundsBox(
      minX,
      maxX,
      floorY + 0.96,
      floorY + 1.03,
      zCenter - 0.065,
      zCenter + 0.065,
      burnishedBrassMat
    );

    // Posts: y [floorY, floorY + 0.96], width 0.09, z thickness 0.09
    const pHalf = 0.045;
    const count = Math.max(2, postCount);
    const postCenters = [];
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0.5 : i / (count - 1);
      const px = minX + 0.08 + t * Math.max(0.02, span - 0.16);
      postCenters.push(px);
      addBoundsBox(
        px - pHalf,
        px + pHalf,
        floorY,
        floorY + 0.96,
        zCenter - pHalf,
        zCenter + pHalf,
        oxidizedTealSteelMat
      );
    }

    // Mid horizontal bars strictly BETWEEN consecutive posts (z thickness 0.05 -> zero overlap!)
    for (let i = 0; i < postCenters.length - 1; i++) {
      const segA = postCenters[i] + pHalf;
      const segB = postCenters[i + 1] - pHalf;
      if (segB - segA > 0.04) {
        addBoundsBox(
          segA,
          segB,
          floorY + 0.48,
          floorY + 0.53,
          zCenter - 0.025,
          zCenter + 0.025,
          darkIronMat
        );
      }
    }
  }

  function addGuardrailZ(zStart, zEnd, xCenter, floorY, postCount = 5) {
    const minZ = Math.min(zStart, zEnd);
    const maxZ = Math.max(zStart, zEnd);
    const span = maxZ - minZ;
    if (span < 0.25) return;

    addBoundsBox(
      xCenter - 0.065,
      xCenter + 0.065,
      floorY + 0.96,
      floorY + 1.03,
      minZ,
      maxZ,
      burnishedBrassMat
    );

    const pHalf = 0.045;
    const count = Math.max(2, postCount);
    const postCenters = [];
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0.5 : i / (count - 1);
      const pz = minZ + 0.08 + t * Math.max(0.02, span - 0.16);
      postCenters.push(pz);
      addBoundsBox(
        xCenter - pHalf,
        xCenter + pHalf,
        floorY,
        floorY + 0.96,
        pz - pHalf,
        pz + pHalf,
        oxidizedTealSteelMat
      );
    }

    for (let i = 0; i < postCenters.length - 1; i++) {
      const segA = postCenters[i] + pHalf;
      const segB = postCenters[i + 1] - pHalf;
      if (segB - segA > 0.04) {
        addBoundsBox(
          xCenter - 0.025,
          xCenter + 0.025,
          floorY + 0.48,
          floorY + 0.53,
          segA,
          segB,
          darkIronMat
        );
      }
    }
  }

  // Helper: ceiling lamp fixture (housing strictly below ceiling bottom by 0.02m, bulb below housing)
  function addCeilingFixture(cx, ceilY, cz, w, d, glowMat) {
    addBoundsBox(
      cx - w * 0.5,
      cx + w * 0.5,
      ceilY - 0.12,
      ceilY - 0.02,
      cz - d * 0.5,
      cz + d * 0.5,
      darkIronMat
    );
    addBoundsBox(
      cx - w * 0.38,
      cx + w * 0.38,
      ceilY - 0.17,
      ceilY - 0.12,
      cz - d * 0.38,
      cz + d * 0.38,
      glowMat
    );
  }

  // =========================================================================
  // 3. STRICTLY DISJOINT FLOOR, CEILING & WALL GEOMETRY (ALL 5 ZONES)
  // =========================================================================

  // --- A. Upper Floor Slabs (y: [-0.24, 0.00]) ---
  addBoundsBox(-6.0, 6.0, -0.24, 0.0, 12.0, 21.0, catwalkFloorMat, { name: "FloorZone0Overlook" });
  addBoundsBox(-11.0, 11.0, -0.24, 0.0, 8.0, 12.0, catwalkFloorMat, { name: "FloorCisternSouth" });
  addBoundsBox(-11.0, -7.0, -0.24, 0.0, -2.0, 8.0, catwalkFloorMat, { name: "FloorCisternWest" });
  addBoundsBox(7.0, 11.0, -0.24, 0.0, -2.0, 8.0, catwalkFloorMat, { name: "FloorCisternEast" });
  addBoundsBox(-11.0, -4.6, -0.24, 0.0, -6.0, -2.0, catwalkFloorMat, { name: "FloorNorthWestDeck" });
  addBoundsBox(-1.2, 11.0, -0.24, 0.0, -6.0, -2.0, catwalkFloorMat, { name: "FloorNorthBridge" });
  addBoundsBox(11.0, 21.0, -0.24, 0.0, -3.0, 7.0, wingFloorMat, { name: "FloorZone2EastWing" });
  addBoundsBox(-21.0, -11.0, -0.24, 0.0, -3.0, 7.0, wingFloorMat, { name: "FloorZone3WestLab" });

  // --- B. Lower Basin, Archway, Vault & Lift Floor Slabs (y: [-2.64, -2.40]) ---
  addBoundsBox(-7.0, 7.0, -2.64, -2.4, -2.0, 2.0, basinFloorMat, { name: "FloorBasinNorth" });
  addBoundsBox(-7.0, -2.2, -2.64, -2.4, 2.0, 8.0, basinFloorMat, { name: "FloorBasinSW" });
  addBoundsBox(2.2, 7.0, -2.64, -2.4, 2.0, 8.0, basinFloorMat, { name: "FloorBasinSE" });
  addBoundsBox(-4.6, -1.2, -2.64, -2.4, -6.4, -2.0, basinFloorMat, { name: "FloorLowerArchway" });
  addBoundsBox(-7.0, 7.0, -2.64, -2.4, -18.0, -6.4, vaultFloorMat, { name: "FloorParquetVault" });
  addBoundsBox(-3.0, 3.0, -2.64, -2.4, -23.0, -18.0, vaultFloorMat, { name: "FloorB4Lift" });
  // Ramp Sub-Floor Seal (closes void beneath sloped ramp without touching tilted ramp faces)
  addBoundsBox(-2.2, 2.2, -2.64, -2.4, 2.0, 8.0, basinFloorMat, { name: "FloorRampSubBase" });

  // --- C. Zone 0 – B3 Refinery Overlook Walls & Ceiling (x: -6..6, z: 12.4..21, ceil y = 4.0) ---
  addBoundsBox(-6.4, 6.4, 4.0, 4.3, 12.4, 21.4, ceilingSlabMat, { name: "CeilZone0" });
  addBoundsBox(-6.4, 6.4, 0.0, 4.0, 21.0, 21.4, tealBrickWallMat, {
    collide: true,
    colliderId: "wall_z0_south",
  });
  addBoundsBox(-6.4, -6.0, 0.0, 4.0, 12.4, 21.0, tealBrickWallMat, {
    collide: true,
    colliderId: "wall_z0_west",
  });
  addBoundsBox(6.0, 6.4, 0.0, 4.0, 12.4, 21.0, tealBrickWallMat, {
    collide: true,
    colliderId: "wall_z0_east",
  });

  // Sealed B2 Upper Intake Bulkhead Door Prop on Zone 0 South Wall (z = 21.0, inset to z: 20.84..20.98)
  addBoundsBox(-1.6, 1.6, 0.02, 2.76, 20.86, 20.98, blastDoorMat);
  addBoundsBox(-1.74, -1.6, 0.02, 2.88, 20.82, 20.98, copperTrimMat);
  addBoundsBox(1.6, 1.74, 0.02, 2.88, 20.82, 20.98, copperTrimMat);
  addBoundsBox(-1.74, 1.74, 2.88, 3.02, 20.82, 20.98, copperTrimMat);
  addCeilingFixture(0.0, 4.0, 16.5, 1.4, 0.45, cyanLampMat);

  // --- D. Zone 1 – Central Aqueduct Cistern Hall Walls & Ceiling (x: -11..11, z: -6..12, ceil y = 4.4) ---
  addBoundsBox(-11.4, 11.4, 4.4, 4.7, -6.4, 12.4, ceilingSlabMat, { name: "CeilZone1Cistern" });

  // South Header Wall (z: [12.0, 12.4]) with wide 9m overlook portal (x: -4.5..4.5, y: 0..3.4)
  addBoundsBox(-11.4, -4.5, 0.0, 4.4, 12.0, 12.4, tealBrickWallMat, {
    collide: true,
    colliderId: "wall_z1_south_w",
  });
  addBoundsBox(4.5, 11.4, 0.0, 4.4, 12.0, 12.4, tealBrickWallMat, {
    collide: true,
    colliderId: "wall_z1_south_e",
  });
  addBoundsBox(-4.5, 4.5, 3.4, 4.4, 12.0, 12.4, tealBrickWallMat, { name: "WallZ1SouthLintel" });

  // North Header Wall (z: [-6.4, -6.0]) with Lower Aqueduct Archway opening (x: -4.6..-1.2, y: -2.4..2.2)
  addBoundsBox(-11.4, 11.4, 2.2, 4.4, -6.4, -6.0, tealBrickWallMat, { name: "WallZ1NorthUpper" });
  addBoundsBox(-11.4, -7.4, 0.0, 2.2, -6.4, -6.0, tealBrickWallMat, {
    collide: true,
    colliderId: "wall_z1_north_fw",
  });
  addBoundsBox(-7.4, -4.6, -2.4, 2.2, -6.4, -6.0, deepCisternWallMat, {
    collide: true,
    colliderId: "wall_z1_north_mw",
  });
  addBoundsBox(-1.2, 7.4, -2.4, 2.2, -6.4, -6.0, deepCisternWallMat, {
    collide: true,
    colliderId: "wall_z1_north_me",
  });
  addBoundsBox(7.4, 11.4, 0.0, 2.2, -6.4, -6.0, tealBrickWallMat, {
    collide: true,
    colliderId: "wall_z1_north_fe",
  });

  // West Wall of Zone 1 (x: [-11.4, -11.0], z: [-6.0, 12.0]) with doorway to Zone 3 at z: [0.0, 4.0], y: [0.0, 2.8]
  addBoundsBox(-11.4, -11.0, 0.0, 4.4, 4.0, 12.0, tealBrickWallMat, {
    collide: true,
    colliderId: "wall_z1_west_s",
  });
  addBoundsBox(-11.4, -11.0, 0.0, 4.4, -6.0, 0.0, tealBrickWallMat, {
    collide: true,
    colliderId: "wall_z1_west_n",
  });
  addBoundsBox(-11.4, -11.0, 2.8, 4.4, 0.0, 4.0, tealBrickWallMat, { name: "WallZ1WestLintel" });

  // East Wall of Zone 1 (x: [11.0, 11.4], z: [-6.0, 12.0]) with doorway to Zone 2 at z: [0.0, 4.0], y: [0.0, 2.8]
  addBoundsBox(11.0, 11.4, 0.0, 4.4, 4.0, 12.0, tealBrickWallMat, {
    collide: true,
    colliderId: "wall_z1_east_s",
  });
  addBoundsBox(11.0, 11.4, 0.0, 4.4, -6.0, 0.0, tealBrickWallMat, {
    collide: true,
    colliderId: "wall_z1_east_n",
  });
  addBoundsBox(11.0, 11.4, 2.8, 4.4, 0.0, 4.0, tealBrickWallMat, { name: "WallZ1EastLintel" });

  addCeilingFixture(0.0, 4.4, 9.6, 1.8, 0.5, amberGlowMat);
  addCeilingFixture(-9.0, 4.4, 3.0, 0.5, 1.6, amberGlowMat);
  addCeilingFixture(9.0, 4.4, 3.0, 0.5, 1.6, amberGlowMat);
  addCeilingFixture(2.4, 4.4, -3.8, 1.6, 0.5, cyanLampMat);

  // Decorative Overhead Viaduct Archway bridging North-West Balcony & North-East Clone-Vat Bridge (y: 2.3..3.4)
  addBoundsBox(-4.58, -4.34, 0.02, 2.55, -3.3, -2.5, copperTrimMat);
  addBoundsBox(-1.46, -1.22, 0.02, 2.55, -3.3, -2.5, copperTrimMat);
  addBoundsBox(-4.58, -1.22, 2.55, 3.1, -3.34, -2.46, deepCisternWallMat);
  addBoundsBox(-4.56, -1.24, 3.1, 3.24, -3.38, -2.42, copperTrimMat);

  // --- E. Cistern Pit Retaining Walls (y: [-2.40, -0.24]), Sloped Ramp & Guardrails ---
  addBoundsBox(-7.28, -7.0, -2.4, -0.24, -2.0, 8.0, deepCisternWallMat, { name: "PitWallWest" });
  addBoundsBox(7.0, 7.28, -2.4, -0.24, -2.0, 8.0, deepCisternWallMat, { name: "PitWallEast" });
  addBoundsBox(-7.28, 7.28, -2.4, -0.24, 8.0, 8.28, deepCisternWallMat, { name: "PitWallSouth" });
  addBoundsBox(-7.28, -4.6, -2.4, -0.24, -2.28, -2.0, deepCisternWallMat, { name: "PitWallNW" });
  addBoundsBox(-1.2, 7.28, -2.4, -0.24, -2.28, -2.0, deepCisternWallMat, { name: "PitWallNE" });
  addBoundsBox(-4.88, -4.6, -2.4, -0.24, -6.0, -2.28, deepCisternWallMat, { name: "ChannelWallW" });
  addBoundsBox(-1.2, -0.92, -2.4, -0.24, -6.0, -2.28, deepCisternWallMat, { name: "ChannelWallE" });

  // South Sloped Ramp (x: -2.16..2.16, z: 8.0 -> 2.0, y: 0.0 -> -2.4)
  const rampAngle = -Math.atan2(2.4, 6.0);
  const rampLen = 6.36;
  const rampThick = 0.22;
  const cosA = Math.cos(Math.abs(rampAngle));
  const sinA = Math.sin(Math.abs(rampAngle));
  kit.addBox(
    4.32,
    rampThick,
    rampLen,
    0.0,
    -1.2 - rampThick * 0.5 * cosA,
    5.0 + rampThick * 0.5 * sinA,
    catwalkFloorMat,
    { rotX: rampAngle, name: "CisternSouthRamp" }
  );

  // Hazard threshold strips at top & bottom of ramp (raised 0.014m proud of floors, narrower width)
  addBoundsBox(-2.05, 2.05, 0.0, 0.022, 8.04, 8.32, hazardTrimMat);
  addBoundsBox(-2.05, 2.05, -2.4, -2.378, 1.64, 1.94, hazardTrimMat);

  // Ramp Side-Curb Retaining Walls + Top Brass Rails (x: [-2.44, -2.20] and [2.20, 2.44], z: [2.0, 8.0])
  addBoundsBox(-2.44, -2.2, -2.4, 0.92, 2.0, 8.0, oxidizedTealSteelMat, {
    collide: true,
    colliderId: "ramp_curb_west",
  });
  addBoundsBox(-2.46, -2.18, 0.92, 1.0, 2.02, 7.98, copperTrimMat);

  addBoundsBox(2.2, 2.44, -2.4, 0.92, 2.0, 8.0, oxidizedTealSteelMat, {
    collide: true,
    colliderId: "ramp_curb_east",
  });
  addBoundsBox(2.18, 2.46, 0.92, 1.0, 2.02, 7.98, copperTrimMat);

  // Full-Depth Cliff + Guardrail Colliders around Pit & Channel (maxY = 1.05 -> unobstructed sight/aim!)
  kit.addCollider(-7.28, -2.2, -2.4, 1.05, 7.82, 8.28, "pit_guard_sw", true);
  kit.addCollider(2.2, 7.28, -2.4, 1.05, 7.82, 8.28, "pit_guard_se", true);
  kit.addCollider(-7.28, -6.82, -2.4, 1.05, -2.0, 8.0, "pit_guard_west", true);
  kit.addCollider(6.82, 7.28, -2.4, 1.05, -2.0, 8.0, "pit_guard_east", true);
  kit.addCollider(-7.28, -4.42, -2.4, 1.05, -2.28, -1.82, "pit_guard_nw", true);
  kit.addCollider(-1.38, 7.28, -2.4, 1.05, -2.28, -1.82, "pit_guard_ne", true);
  kit.addCollider(-4.88, -4.42, -2.4, 1.05, -6.0, -2.0, "channel_guard_west", true);
  kit.addCollider(-1.38, -0.92, -2.4, 1.05, -6.0, -2.0, "channel_guard_east", true);

  // 3D Guardrail Visuals around Upper Catwalks (inset 0.16m onto catwalks, 0.24m corner clearance)
  addGuardrailX(-6.9, -2.56, 8.16, 0.0, 4);
  addGuardrailX(2.56, 6.9, 8.16, 0.0, 4);
  addGuardrailZ(-1.76, 7.76, -7.16, 0.0, 6);
  addGuardrailZ(-1.76, 7.76, 7.16, 0.0, 6);
  addGuardrailX(-6.9, -4.96, -2.16, 0.0, 2);
  addGuardrailX(-0.84, 6.9, -2.16, 0.0, 5);
  addGuardrailZ(-5.82, -2.42, -4.76, 0.0, 3);
  addGuardrailZ(-5.82, -2.42, -1.04, 0.0, 3);

  // Flood-Barrier Gate & Collider at Top of South Ramp (blocks descent while cistern is flooded!)
  const floodCollider = kit.addCollider(
    -2.2,
    2.2,
    -2.4,
    1.22,
    6.88,
    7.26,
    "ep3_flood_barrier",
    true
  );
  const floodGateGroup = new THREE.Group();
  floodGateGroup.position.set(0, 0, 7.06);
  kit.worldGroup.add(floodGateGroup);
  addBoundsBox(-2.14, 2.14, 0.36, 0.56, -0.07, 0.07, hazardTrimMat, { parent: floodGateGroup });
  addBoundsBox(-2.14, 2.14, 0.78, 0.96, -0.06, 0.06, copperTrimMat, { parent: floodGateGroup });
  const floodGateBeaconMat = kit.makeBasicMat({ color: 0xef4444 });
  addBoundsBox(-0.28, 0.28, 0.98, 1.09, -0.08, 0.08, floodGateBeaconMat, { parent: floodGateGroup });
  kit.addSign(
    1.86,
    0.34,
    0,
    0.66,
    0.13,
    0,
    "FLOODED PIPELINE – DO NOT DESCEND",
    "TURN ALL 3 SLUICE WHEELS TO DRAIN CISTERN",
    { style: "hazard_stencil", thin: true },
    floodGateGroup
  );

  // Animated 3D Toxic-Amber Water Surface inside Cistern Pit (x: -6.96..6.96, z: -1.96..7.96)
  const waterGeo = new THREE.PlaneGeometry(13.92, 9.92, 10, 8);
  waterGeo.rotateX(-Math.PI * 0.5);
  const waterMesh = new THREE.Mesh(waterGeo, toxicWaterMat);
  let waterY = -0.35;
  let targetWaterY = -0.35;
  waterMesh.position.set(0.0, waterY, 3.0);
  waterMesh.renderOrder = 2;
  kit.worldGroup.add(waterMesh);

  // --- F. Zone 2 – East Schema & Cheminformatics Wing (x: 11.4..21, z: -3..7, floor y = 0, ceil y = 3.8) ---
  addBoundsBox(11.4, 21.4, 3.8, 4.1, -3.4, 7.4, ceilingSlabMat, { name: "CeilZone2East" });
  addBoundsBox(11.4, 21.4, 0.0, 3.8, -3.4, -3.0, labPlasterWallMat, {
    collide: true,
    colliderId: "wall_z2_north",
  });
  addBoundsBox(11.4, 21.4, 0.0, 3.8, 7.0, 7.4, labPlasterWallMat, {
    collide: true,
    colliderId: "wall_z2_south",
  });
  addBoundsBox(21.0, 21.4, 0.0, 3.8, -3.0, 7.0, labPlasterWallMat, {
    collide: true,
    colliderId: "wall_z2_east",
  });
  addCeilingFixture(16.2, 3.8, 2.0, 1.5, 0.5, amberGlowMat);

  // --- G. Zone 3 – West Molar Harmonizer Lab (x: -21..-11.4, z: -3..7, floor y = 0, ceil y = 3.8) ---
  addBoundsBox(-21.4, -11.4, 3.8, 4.1, -3.4, 7.4, ceilingSlabMat, { name: "CeilZone3West" });
  addBoundsBox(-21.4, -11.4, 0.0, 3.8, -3.4, -3.0, labPlasterWallMat, {
    collide: true,
    colliderId: "wall_z3_north",
  });
  addBoundsBox(-21.4, -11.4, 0.0, 3.8, 7.0, 7.4, labPlasterWallMat, {
    collide: true,
    colliderId: "wall_z3_south",
  });
  addBoundsBox(-21.4, -21.0, 0.0, 3.8, -3.0, 7.0, labPlasterWallMat, {
    collide: true,
    colliderId: "wall_z3_west",
  });
  addCeilingFixture(-16.0, 3.8, 1.5, 1.5, 0.5, cyanLampMat);

  // --- H. Zone 4 – Parquet Press Vault & B4 Extraction Lift (y = -2.4, ceil y = 2.2) ---
  addBoundsBox(-7.4, 7.4, 2.2, 2.5, -18.4, -6.4, ceilingSlabMat, { name: "CeilZone4Vault" });
  addBoundsBox(-7.4, -7.0, -2.4, 2.2, -18.0, -6.4, deepCisternWallMat, {
    collide: true,
    colliderId: "wall_z4_west",
  });
  addBoundsBox(7.0, 7.4, -2.4, 2.2, -18.0, -6.4, deepCisternWallMat, {
    collide: true,
    colliderId: "wall_z4_east",
  });

  // Bulkhead separating Parquet Press Vault from B4 Extraction Lift (z: [-18.4, -18.0], doorway x: -2..2, y: -2.4..0.8)
  addBoundsBox(-7.4, -2.0, -2.4, 2.2, -18.4, -18.0, tealBrickWallMat, {
    collide: true,
    colliderId: "wall_z4_lift_w",
  });
  addBoundsBox(2.0, 7.4, -2.4, 2.2, -18.4, -18.0, tealBrickWallMat, {
    collide: true,
    colliderId: "wall_z4_lift_e",
  });
  addBoundsBox(-2.0, 2.0, 0.8, 2.2, -18.4, -18.0, tealBrickWallMat, { name: "WallZ4LiftLintel" });

  // B4 Extraction Lift Cab Enclosure (x: -3..3, z: -23..-18.4, floor y = -2.4, ceil y = 2.2)
  addBoundsBox(-3.4, 3.4, 2.2, 2.5, -23.4, -18.4, ceilingSlabMat, { name: "CeilZone4Lift" });
  addBoundsBox(-3.4, -3.0, -2.4, 2.2, -23.0, -18.4, oxidizedTealSteelMat, {
    collide: true,
    colliderId: "wall_lift_west",
  });
  addBoundsBox(3.0, 3.4, -2.4, 2.2, -23.0, -18.4, oxidizedTealSteelMat, {
    collide: true,
    colliderId: "wall_lift_east",
  });
  addBoundsBox(-3.4, 3.4, -2.4, 2.2, -23.4, -23.0, oxidizedTealSteelMat, {
    collide: true,
    colliderId: "wall_lift_north",
  });

  addCeilingFixture(0.0, 2.2, -11.5, 1.6, 0.5, amberGlowMat);
  addCeilingFixture(0.0, 2.2, -15.8, 1.6, 0.5, cyanLampMat);
  const liftCeilingLampMat = kit.makeBasicMat({ color: 0xef4444 });
  addCeilingFixture(0.0, 2.2, -20.6, 1.1, 0.45, liftCeilingLampMat);

  // Non-overlapping Copper-Banded Structural Pilasters in Zone 4 Vault
  for (const pz of [-9.2, -14.0]) {
    addBoundsBox(-7.0, -6.74, -2.36, 2.16, pz - 0.24, pz + 0.24, copperTrimMat);
    addBoundsBox(6.74, 7.0, -2.36, 2.16, pz - 0.24, pz + 0.24, copperTrimMat);
  }

  // =========================================================================
  // 4. ZONE 0 SET-PIECES: STARTER SUPPLIES, SIGNS & STAMP 1 FORENSIC CLUE
  // =========================================================================
  buildIndustrialBench(-3.2, 0.0, 16.5, 1.5, 0.82, 0.85, deskWoodMat, darkIronMat, "bench_z0_ammo");
  kit.addPickupAmmo("ep3_ammo_start", -3.2, 0.85, 16.5, 5, true);

  buildIndustrialBench(3.2, 0.0, 16.5, 1.5, 0.82, 0.85, deskWoodMat, darkIronMat, "bench_z0_med");
  kit.addPickupMed("ep3_med_start", 3.2, 0.85, 16.5, 1, true);

  // Forensic Join-Trap Desk & Stamp 1 Clue (x = 3.5, z = 13.8, y = 0.85)
  buildIndustrialBench(3.5, 0.0, 13.8, 1.65, 0.84, 0.85, oxidizedTealSteelMat, darkIronMat, "bench_z0_clue");
  const z0ClueFolderGroup = new THREE.Group();
  z0ClueFolderGroup.position.set(3.5, 0.85, 13.8);
  kit.worldGroup.add(z0ClueFolderGroup);
  addBoundsBox(-0.34, 0.34, 0.0, 0.04, -0.24, 0.24, copperTrimMat, { parent: z0ClueFolderGroup });
  addBoundsBox(-0.28, 0.28, 0.04, 0.058, -0.18, 0.18, crtRedMat, { parent: z0ClueFolderGroup });

  const z0ClueCallout = kit.attachDiegeticCallout(z0ClueFolderGroup, {
    icon: "clue",
    title: "JOIN INFLATION AUDIT",
    subtitle: "[E] INSPECT (938→1,055)",
    bg: "rgba(18, 10, 8, 0.94)",
    accent: "#f59e0b",
    fg: "#fef3c7",
    ringColor: 0xf59e0b,
    ringY: 0.01,
    y: 0.56,
    isClue: true,
  });

  kit.registerInteractable({
    id: "ep3_clue_join_trap",
    type: "clue",
    title: "Data Engineering Mentor's Note for Keon Lennedy",
    subtitle: "ROTATION 03: CLEAN PIPELINES // STAMP 1",
    prompt: "Read Data Engineering Mentor's Note",
    position: new THREE.Vector3(3.5, 0.95, 13.8),
    mesh: z0ClueFolderGroup,
    callout: z0ClueCallout,
    stampId: 1,
    stampSlot: 1,
    lines: [
      "<strong>To Intern Keon Lennedy (Data Eng Rotation):</strong> An unauthorized CLI agent on <code>DEV-LAPTOP-07</code> auto-wrote <code>visits.merge(adverse_events, on='subject_id')</code>, inflating 938 visits to <strong>1,055 rows</strong> (4&times; <code>SUBJ-004</code> clones!) and flooding this B3 Bio-Cistern!",
      "<strong>Pipeline Fix:</strong> Verify <code>visits['subject_id'].isin(subjects['subject_id']).all()</code>, join <code>visits &rarr; 1-row subjects.csv</code> (240 patients) with <code>validate='many_to_one'</code>, and summarize <code>ae_count</code> per patient first.",
    ],
    radius: 2.35,
  });

  // Zone 0 Instructional Signs – Crystal-Clear Plain Human English!
  kit.addSign(
    4.6,
    0.68,
    0.0,
    3.86,
    12.46,
    0,
    "FLOOR B3: TWO DATA BUGS FLOODED THIS PLANT",
    "WEST LAB: CLINIC-C UNITS (36.1 vs 7.67%)  |  CENTER: 4x PATIENT CLONES",
    { style: "industrial_placard" }
  );
  kit.addSign(
    3.4,
    0.76,
    -5.94,
    2.05,
    16.5,
    Math.PI * 0.5,
    "CHILD-TO-CHILD ROW MULTIPLICATION",
    "SUBJ-004: 2 VISITS x 2 SIDE EFFECTS = 4 CLONED ROWS!",
    { style: "clinical_chart" }
  );
  kit.addSign(
    3.4,
    0.76,
    5.94,
    2.05,
    16.5,
    -Math.PI * 0.5,
    "B3 DECONTAMINATION PROTOCOL",
    "1: FIX CLINIC-C UNITS (WEST)  ->  2: DRAIN CLONES  ->  3: SAVE PARQUET",
    { style: "industrial_placard" }
  );
  kit.addSign(
    3.2,
    0.58,
    0.0,
    3.38,
    20.94,
    Math.PI,
    "FREIGHT SHAFT // ARRIVED FROM B2 SERVER DECK",
    "DESCEND TO DEEP CLINICAL LAB B4 TO FIND DEV-LAPTOP-07",
    { style: "steel_plaque" }
  );

  // =========================================================================
  // 5. ZONE 1 SET-PIECES: JOSEF FARES / KOJIMA CLONE-VAT & 3-SLUICE PUZZLE
  // =========================================================================
  let sluice1Solved = false;
  let sluice2Solved = false;
  let sluice3Solved = false;
  let cisternDrained = false;
  let vatHarmonized = false;
  let consoleSolved = false;
  let latestHelpers = null;

  // --- A. Glass Clone-Containment Vat (`SUBJ-004 CHILD-TO-CHILD OVERFLOW`) at (x = 0, z = -5.1, y = 0) ---
  // Note: x = 0 sits cleanly on North Bridge Deck (x: [-1.2, 11.0], z: [-6.0, -2.0], y = 0.0)!
  // Let's keep Vat bounds within x: [-1.06, 1.36], z: [-5.86, -4.46] so it clears channel rail at x = -1.04!
  const vatCenterX = 0.16;
  const vatCenterZ = -5.12;
  addBoundsBox(
    vatCenterX - 1.12,
    vatCenterX + 1.12,
    0.0,
    0.28,
    vatCenterZ - 0.64,
    vatCenterZ + 0.64,
    oxidizedTealSteelMat,
    { collide: true, colliderId: "ep3_clone_vat_base" }
  );
  addBoundsBox(
    vatCenterX - 1.16,
    vatCenterX + 1.16,
    0.28,
    0.34,
    vatCenterZ - 0.66,
    vatCenterZ + 0.66,
    copperTrimMat
  );
  addBoundsBox(
    vatCenterX - 1.14,
    vatCenterX + 1.14,
    2.32,
    2.54,
    vatCenterZ - 0.65,
    vatCenterZ + 0.65,
    oxidizedTealSteelMat
  );

  // Curved Wide Translucent Glass Containment Cylinder
  const cloneGlassMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(1.06, 1.06, 1.96, 18),
    cyanGlassMat
  );
  cloneGlassMesh.position.set(vatCenterX, 1.33, vatCenterZ);
  cloneGlassMesh.scale.set(1.0, 1.0, 0.54);
  kit.worldGroup.add(cloneGlassMesh);

  // 4 Hologram-Cyan Humanoid Silhouettes of SUBJ-004 Twitching Side-by-Side
  const cloneBaseMat = kit.makeBasicMat({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.88,
  });
  const cloneGlitchMat = kit.makeBasicMat({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.72,
  });

  function buildCloneSilhouette(isPrimary) {
    const fig = new THREE.Group();
    const mat = isPrimary ? cloneBaseMat : cloneGlitchMat;
    // Non-overlapping humanoid blocks: legs, torso, head, arms
    addBoundsBox(-0.085, -0.02, 0.0, 0.54, -0.045, 0.045, mat, { parent: fig });
    addBoundsBox(0.02, 0.085, 0.0, 0.54, -0.045, 0.045, mat, { parent: fig });
    addBoundsBox(-0.11, 0.11, 0.55, 1.06, -0.055, 0.055, mat, { parent: fig });
    addBoundsBox(-0.075, 0.075, 1.09, 1.27, -0.055, 0.055, mat, { parent: fig });
    addBoundsBox(-0.175, -0.12, 0.62, 1.03, -0.04, 0.04, mat, { parent: fig });
    addBoundsBox(0.12, 0.175, 0.62, 1.03, -0.04, 0.04, mat, { parent: fig });
    return fig;
  }

  const cloneFigures = [];
  const cloneHomeX = [-0.66, -0.22, 0.22, 0.66];
  for (let i = 0; i < 4; i++) {
    const fig = buildCloneSilhouette(i === 0);
    fig.position.set(vatCenterX + cloneHomeX[i], 0.42, vatCenterZ);
    kit.worldGroup.add(fig);
    cloneFigures.push(fig);
  }

  // Dynamic Sign atop the Clone-Containment Vat (pre-baked cleared texture for zero shader/upload stall!)
  const signMaker =
    typeof makeSignTexture === "function" ? makeSignTexture : defaultMakeSignTexture;

  const cloneVatWarningSign = kit.addSign(
    2.65,
    0.54,
    vatCenterX,
    2.84,
    vatCenterZ + 0.62,
    0,
    "SUBJ-004: 4x ROW MULTIPLICATION",
    "2 VISITS x (DAY-127 FATIGUE + DAY-35 ALT) = 4 CLONED ROWS!",
    { style: "led_matrix", accent: "#d64045", noHood: true }
  );
  const cloneVatClearedTex = signMaker(
    "FAKE CLONES CLEARED – 1 REAL SUBJ-004",
    "JOINED VIA 1-ROW PATIENT LIST (935 CLEAN VISITS)",
    { width: 1024, height: 320, style: "led_matrix", accent: "#52b788" }
  );
  kit.preloadTextures.push(cloneVatClearedTex);

  // Fourth-Wall PA System Plaque Lectern right beside the Clone-Containment Vat (x = 1.68, z = -4.32, y = 0)
  const plaqueGroup = new THREE.Group();
  plaqueGroup.position.set(1.68, 0.0, -4.32);
  kit.worldGroup.add(plaqueGroup);
  addBoundsBox(-0.22, 0.22, 0.0, 0.92, -0.18, 0.18, oxidizedTealSteelMat, {
    parent: plaqueGroup,
    collide: true,
    colliderId: "ep3_vat_plaque_stand",
  });
  addBoundsBox(-0.32, 0.32, 0.92, 1.0, -0.24, 0.24, copperTrimMat, { parent: plaqueGroup });
  addBoundsBox(-0.25, 0.25, 1.0, 1.022, -0.17, 0.17, crtGreenMat, { parent: plaqueGroup });

  const plaqueCallout = kit.attachDiegeticCallout(plaqueGroup, {
    icon: "alert",
    title: "SUBJ-004 CLONE PLAQUE",
    subtitle: "[E] READ PA LOG",
    bg: "rgba(9, 24, 30, 0.94)",
    accent: "#22d3ee",
    fg: "#ecfeff",
    y: 1.48,
    isClue: true,
  });

  kit.registerInteractable({
    id: "ep3_clue_clone_vat",
    type: "clue",
    title: "PA SYSTEM // SUBJ-004 CHILD-TO-CHILD ROW MULTIPLICATION",
    subtitle: "FOURTH-WALL CONTAINMENT NOTICE",
    prompt: "Inspect SUBJ-004 Row-Multiplication Overflow Plaque [E]",
    position: new THREE.Vector3(1.68, 1.05, -4.32),
    mesh: plaqueGroup,
    callout: plaqueCallout,
    lines: [
      "PA SYSTEM: Merging 2 sample visits of SUBJ-004 (SiteA) directly with 2 side effects (Day-127 Fatigue & Day-35 Elevated ALT) on subject_id created 4 cloned rows (inflating 938 -> 1,055) and pasted Day-127 Fatigue onto pre-treatment Day0!",
      "SOLUTION: Turn all 3 Brass Cistern Sluice Wheels around the catwalks to enforce parent-mediated joins through 1-row subjects.csv!",
    ],
    radius: 2.35,
  });

  // --- B. Three Glowing 3D Sluice Pipes (Crimson 0xef4444 -> Emerald 0x22c55e) ---
  function makePipeMaterial() {
    return kit.makeStdMat({
      color: 0xef4444,
      emissive: 0x991b1b,
      emissiveIntensity: 0.62,
      roughness: 0.34,
      metalness: 0.55,
    });
  }

  const pipe1Mat = makePipeMaterial();
  const pipe2Mat = makePipeMaterial();
  const pipe3Mat = makePipeMaterial();

  function addCylinderSegment(radius, len, cx, cy, cz, axis, mat) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 10), mat);
    mesh.position.set(cx, cy, cz);
    if (axis === "x") mesh.rotation.z = Math.PI * 0.5;
    if (axis === "z") mesh.rotation.x = Math.PI * 0.5;
    kit.worldGroup.add(mesh);
    return mesh;
  }

  function addPipeJoint(cx, cy, cz) {
    const joint = new THREE.Mesh(new THREE.SphereGeometry(0.145, 10, 8), copperTrimMat);
    joint.position.set(cx, cy, cz);
    kit.worldGroup.add(joint);
    return joint;
  }

  function addPipeCollar(cx, cy, cz) {
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.08, 12), copperTrimMat);
    collar.position.set(cx, cy, cz);
    kit.worldGroup.add(collar);
    return collar;
  }

  // Pipe 1: West Sluice Pedestal (-8.6, 1.22, 2.76) -> up to y = 3.34 -> North to z = -5.12 -> East & down into Clone-Vat top (y = 2.54)
  addPipeCollar(-8.6, 1.26, 2.76);
  addCylinderSegment(0.11, 2.12, -8.6, 2.28, 2.76, "y", pipe1Mat);
  addPipeJoint(-8.6, 3.34, 2.76);
  addCylinderSegment(0.11, 7.88, -8.6, 3.34, -1.18, "z", pipe1Mat);
  addPipeJoint(-8.6, 3.34, -5.12);
  addCylinderSegment(0.11, 7.92, -4.64, 3.34, -5.12, "x", pipe1Mat);
  addPipeJoint(-0.68, 3.34, -5.12);
  addCylinderSegment(0.11, 0.8, -0.68, 2.94, -5.12, "y", pipe1Mat);
  addPipeCollar(-0.68, 2.58, -5.12);

  // Pipe 2: East Sluice Pedestal (8.6, 1.22, 2.76) -> up to y = 3.56 -> North to z = -5.12 -> West & down into Clone-Vat top (y = 2.54)
  addPipeCollar(8.6, 1.26, 2.76);
  addCylinderSegment(0.11, 2.34, 8.6, 2.39, 2.76, "y", pipe2Mat);
  addPipeJoint(8.6, 3.56, 2.76);
  addCylinderSegment(0.11, 7.88, 8.6, 3.56, -1.18, "z", pipe2Mat);
  addPipeJoint(8.6, 3.56, -5.12);
  addCylinderSegment(0.11, 7.92, 4.64, 3.56, -5.12, "x", pipe2Mat);
  addPipeJoint(0.68, 3.56, -5.12);
  addCylinderSegment(0.11, 1.02, 0.68, 3.05, -5.12, "y", pipe2Mat);
  addPipeCollar(0.68, 2.58, -5.12);

  // Pipe 3: North Bridge Sluice Pedestal (3.8, 1.22, -4.04) -> up to y = 3.02 -> North to z = -5.12 -> West & down into Clone-Vat top (y = 2.54)
  addPipeCollar(3.8, 1.26, -4.04);
  addCylinderSegment(0.11, 1.8, 3.8, 2.12, -4.04, "y", pipe3Mat);
  addPipeJoint(3.8, 3.02, -4.04);
  addCylinderSegment(0.11, 1.08, 3.8, 3.02, -4.58, "z", pipe3Mat);
  addPipeJoint(3.8, 3.02, -5.12);
  addCylinderSegment(0.11, 3.8, 1.9, 3.02, -5.12, "x", pipe3Mat);
  addPipeJoint(0.0, 3.02, -5.12);
  addCylinderSegment(0.11, 0.48, 0.0, 2.78, -5.12, "y", pipe3Mat);
  addPipeCollar(0.0, 2.58, -5.12);

  let wheel2Callout = null;
  let wheel2Item = null;

  // Helper: build a 3D Sluice Pedestal + Spoked Brass Wheel facing +Z
  function buildSluicePedestalAndWheel(wx, wz, colliderId) {
    const pedZ = wz - 0.24;
    addBoundsBox(wx - 0.28, wx + 0.28, 0.0, 0.10, pedZ - 0.22, pedZ + 0.22, copperTrimMat);
    addBoundsBox(wx - 0.24, wx + 0.24, 0.10, 1.22, pedZ - 0.18, pedZ + 0.18, oxidizedTealSteelMat);
    kit.addCollider(
      wx - 0.28,
      wx + 0.28,
      0.0,
      1.22,
      pedZ - 0.22,
      pedZ + 0.22,
      colliderId,
      true
    );
    // Axle shaft extending cleanly from pedZ + 0.18 to wz - 0.05
    const axle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.18, 10),
      burnishedBrassMat
    );
    axle.rotation.x = Math.PI * 0.5;
    axle.position.set(wx, 1.1, wz - 0.06);
    kit.worldGroup.add(axle);

    const wheelMesh = buildSpokedWheelProp(kit.makeStdMat, { radius: 0.38 });
    wheelMesh.position.set(wx, 1.1, wz);
    kit.worldGroup.add(wheelMesh);

    const calloutHost = new THREE.Group();
    calloutHost.position.set(wx, 1.1, wz);
    kit.worldGroup.add(calloutHost);

    return { wheelMesh, calloutHost };
  }

  // Sluice Wheel 1 (West Catwalk, x = -8.6, z = 3.0, y = 1.1)
  const sw1 = buildSluicePedestalAndWheel(-8.6, 3.0, "ped_sluice_1");
  const wheel1Callout = kit.attachDiegeticCallout(sw1.calloutHost, {
    icon: "valve",
    title: "VALVE 1: CUT BAD MERGE",
    subtitle: "[E] STOP 2×2 CLONING",
    bg: "rgba(24, 12, 8, 0.94)",
    accent: "#f59e0b",
    fg: "#fef3c7",
    y: 0.68,
  });
  const wheel1Item = kit.registerInteractable({
    id: "ep3_sluice_wheel_1",
    type: "puzzle_wheel",
    title: "Drain Valve 1 – Cut Direct Visits × Side-Effects Merge",
    prompt: "Fix Valve 1: Stop Direct Visits × Side-Effects Merge [E]",
    position: new THREE.Vector3(-8.6, 1.1, 3.0),
    mesh: sw1.wheelMesh,
    callout: wheel1Callout,
    radius: 2.35,
  });

  // Sluice Wheel 2 (East Catwalk, x = 8.6, z = 3.0, y = 1.1)
  const sw2 = buildSluicePedestalAndWheel(8.6, 3.0, "ped_sluice_2");
  wheel2Callout = kit.attachDiegeticCallout(sw2.calloutHost, {
    icon: "valve",
    title: "VALVE 2: 1-ROW PATIENTS",
    subtitle: "[E] FIX TABLE LINK",
    bg: "rgba(6, 24, 28, 0.94)",
    accent: "#22d3ee",
    fg: "#f8fafc",
    y: 0.68,
  });
  wheel2Item = kit.registerInteractable({
    id: "ep3_sluice_wheel_2",
    type: "puzzle_wheel",
    title: "Drain Valve 2 – Link Visits to 1-Row Patient Table",
    prompt: "Fix Valve 2: Link Visits to 1-Row Patient List [E]",
    position: new THREE.Vector3(8.6, 1.1, 3.0),
    mesh: sw2.wheelMesh,
    callout: wheel2Callout,
    radius: 2.35,
  });

  // Sluice Wheel 3 (North Bridge, x = 3.8, z = -3.8, y = 1.1)
  const sw3 = buildSluicePedestalAndWheel(3.8, -3.8, "ped_sluice_3");
  const wheel3Callout = kit.attachDiegeticCallout(sw3.calloutHost, {
    icon: "valve",
    title: "VALVE 3: COUNT EVENTS FIRST",
    subtitle: "[E] 1:1 PATIENT SUMMARY",
    bg: "rgba(24, 12, 8, 0.94)",
    accent: "#f59e0b",
    fg: "#fef3c7",
    y: 0.68,
  });
  const wheel3Item = kit.registerInteractable({
    id: "ep3_sluice_wheel_3",
    type: "puzzle_wheel",
    title: "Drain Valve 3 – Count Side Effects per Patient First",
    prompt: "Fix Valve 3: Summarize Side Effects per Patient First [E]",
    position: new THREE.Vector3(3.8, 1.1, -3.8),
    mesh: sw3.wheelMesh,
    callout: wheel3Callout,
    radius: 2.35,
  });

  // Wheel animation targets
  const wheelAnim = {
    w1Cur: 0,
    w1Target: 0,
    w2Cur: 0,
    w2Target: 0,
    w2Jiggle: 0,
    w3Cur: 0,
    w3Target: 0,
    dialCur: 0,
    dialTarget: 0,
  };

  // Directional doorway signs on Zone 1 East/West walls (proud by 0.06m)
  kit.addSign(
    2.8,
    0.52,
    -10.94,
    3.15,
    2.0,
    Math.PI * 0.5,
    "← STEP 1: EUROPEAN UNITS LAB",
    "CONVERT CLINIC C (36.1 -> 7.67%) & RESCUE SUBJ-142",
    { style: "industrial_placard" }
  );
  kit.addSign(
    2.7,
    0.5,
    10.94,
    3.15,
    2.0,
    -Math.PI * 0.5,
    "EAST SCHEMA & SMILES WING →",
    "PARTIAL DATES (YM) & CANONICAL SMILES ('CCO')",
    { style: "industrial_placard" }
  );

  // =========================================================================
  // 6. ZONE 2 SET-PIECES: CRYO BARREL, AMMO & STAMP 3 FORENSIC CLUE
  // =========================================================================
  const eastCryo = kit.addCryoBarrel("ep3_cryo_east", 15.5, 0.0, 2.0);
  kit.stylePS1(eastCryo.hitMesh.material);

  buildIndustrialBench(15.6, 0.0, -1.9, 1.5, 0.8, 0.85, deskWoodMat, darkIronMat, "bench_z2_ammo");
  kit.addPickupAmmo("ep3_ammo_east", 15.6, 0.85, -1.9, 5, true);

  // East Forensic Cheminformatics & Partial-Date Bench (Stamp 3)
  buildIndustrialBench(
    18.8,
    0.0,
    5.4,
    1.85,
    0.86,
    0.85,
    oxidizedTealSteelMat,
    darkIronMat,
    "bench_z2_clue"
  );
  const z2ClueGroup = new THREE.Group();
  z2ClueGroup.position.set(18.8, 0.85, 5.4);
  kit.worldGroup.add(z2ClueGroup);
  addBoundsBox(-0.36, 0.36, 0.0, 0.045, -0.24, 0.24, copperTrimMat, { parent: z2ClueGroup });
  addBoundsBox(-0.3, 0.3, 0.045, 0.065, -0.18, 0.18, crtGreenMat, { parent: z2ClueGroup });

  const z2ClueCallout = kit.attachDiegeticCallout(z2ClueGroup, {
    icon: "clue",
    title: "DATES & SMILES LOG",
    subtitle: "[E] INSPECT (STAMP 3)",
    bg: "rgba(10, 24, 20, 0.94)",
    accent: "#34d399",
    fg: "#ecfdf5",
    ringColor: 0x34d399,
    ringY: 0.01,
    y: 0.56,
    isClue: true,
  });

  kit.registerInteractable({
    id: "ep3_clue_smiles_dates",
    type: "clue",
    title: "Lab Note: Partial Dates & Duplicate Molecule Strings",
    subtitle: "FIELD NOTE · DATA CLEANING TRAPS",
    prompt: "Read Partial-Date & Molecule Cleaning Note [E]",
    position: new THREE.Vector3(18.8, 0.95, 5.4),
    mesh: z2ClueGroup,
    callout: z2ClueCallout,
    stampId: 3,
    stampSlot: 3,
    lines: [
      "<strong>Partial Medical Dates:</strong> When a record only says <code>'2024-06'</code>, never invent a fake day like <code>'2024-06-01'</code> – store the precision in a separate column (<code>date_precision = 'YM'</code>).",
      "<strong>Molecule Strings (SMILES):</strong> The same molecule (ethanol) can be written as <code>'OCC'</code> or <code>'CCO'</code>. Standardize to one canonical form (<code>'CCO'</code>) so duplicates don't hide under two spellings.",
    ],
    radius: 2.35,
  });

  kit.addSign(
    3.8,
    0.76,
    20.94,
    2.15,
    2.0,
    -Math.PI * 0.5,
    "CHEMINFORMATICS & TEMPORAL HYGIENE",
    "CANONICAL SMILES: 'OCC' == 'CCO'  |  PARTIAL DATE: '2024-06' (YM)",
    { style: "clinical_chart" }
  );
  kit.addSign(
    3.6,
    0.72,
    16.2,
    2.15,
    -2.94,
    0,
    "SENTINEL & CONTRACT SAFEGUARDS",
    "ALT = -1.0 -> NaN (KEEP VISIT ROW!)  |  MINOR 1.0->1.1 vs MAJOR 1.1->2.0",
    { style: "steel_plaque" }
  );

  // =========================================================================
  // 7. ZONE 3 SET-PIECES: SUBJ-142 QUARANTINE CELL & 3D CLINIC-C MOLAR VAT
  // =========================================================================
  // Quarantine Cell Partition in SW corner of Zone 3 enclosing SUBJ-142 (-18.2, 0, 4.2)
  addBoundsBox(-21.0, -16.36, 0.0, 3.8, 2.0, 2.26, labPlasterWallMat, {
    collide: true,
    colliderId: "quarantine_wall_n",
  });
  addBoundsBox(-16.62, -16.36, 0.0, 3.8, 4.7, 7.0, labPlasterWallMat, {
    collide: true,
    colliderId: "quarantine_wall_e",
  });
  addBoundsBox(-16.62, -16.36, 2.8, 3.8, 2.26, 4.7, labPlasterWallMat, {
    name: "QuarantineDoorLintel",
  });

  // Sliding Translucent Glass Quarantine Barrier (z: 2.26..4.70, slides +Z into wall pocket when solved)
  const quarantineCollider = kit.addCollider(
    -16.64,
    -16.34,
    0.0,
    2.8,
    2.26,
    4.7,
    "ep3_quarantine_barrier",
    true
  );
  const quarantineDoorGroup = new THREE.Group();
  quarantineDoorGroup.position.set(-16.49, 0.0, 3.48);
  kit.worldGroup.add(quarantineDoorGroup);
  addBoundsBox(-0.04, 0.04, 0.06, 2.74, -1.16, 1.16, quarantineGlassMat, {
    parent: quarantineDoorGroup,
  });
  addBoundsBox(-0.055, 0.055, 0.02, 0.06, -1.18, 1.18, copperTrimMat, {
    parent: quarantineDoorGroup,
  });
  addBoundsBox(-0.055, 0.055, 2.74, 2.78, -1.18, 1.18, copperTrimMat, {
    parent: quarantineDoorGroup,
  });

  const quarantineSign = kit.addSign(
    2.1,
    0.44,
    -16.3,
    3.18,
    3.48,
    Math.PI * 0.5,
    "QUARANTINE LOCK: CLINIC C MEAN 36.1",
    "HARMONIZE MOLAR VAT TO RELEASE SUBJ-142",
    { style: "led_matrix", accent: "#d64045", noHood: true }
  );
  const quarantineOpenTex = signMaker(
    "QUARANTINE UNLOCKED – 7.67% MEAN",
    "SUBJ-142 SAFE FOR EXTRACTION (+5 DARTS)",
    { width: 1024, height: 256, style: "led_matrix", accent: "#52b788" }
  );
  kit.preloadTextures.push(quarantineOpenTex);

  // --- 3D Glass Site-C Molar Harmonizer Vat & Optical Dial (x = -15.2, z = -0.8, y = 0) ---
  const molarX = -15.2;
  const molarZ = -0.8;

  // Heavy cylindrical copper/steel plinth & top crown (2.6m tall column!)
  const molarBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.76, 0.30, 14),
    oxidizedTealSteelMat
  );
  molarBase.position.set(molarX, 0.15, molarZ);
  kit.worldGroup.add(molarBase);

  const molarTopCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.74, 0.68, 0.24, 14),
    oxidizedTealSteelMat
  );
  molarTopCap.position.set(molarX, 2.58, molarZ);
  kit.worldGroup.add(molarTopCap);

  const molarGlassCol = new THREE.Mesh(
    new THREE.CylinderGeometry(0.58, 0.58, 2.16, 16),
    cyanGlassMat
  );
  molarGlassCol.position.set(molarX, 1.38, molarZ);
  kit.worldGroup.add(molarGlassCol);

  // Target 7.67% emerald calibration band ring around outside of glass (radius 0.61 > 0.58 -> zero overlap!)
  const targetRingMesh = new THREE.Mesh(
    new THREE.TorusGeometry(0.61, 0.025, 8, 20),
    emeraldGlowMat
  );
  targetRingMesh.rotation.x = Math.PI * 0.5;
  targetRingMesh.position.set(molarX, 0.94, molarZ);
  kit.worldGroup.add(targetRingMesh);

  kit.addCollider(
    molarX - 0.78,
    molarX + 0.78,
    0.0,
    2.72,
    molarZ - 0.78,
    molarZ + 0.78,
    "ep3_molar_vat_col",
    true
  );

  // Physical 3D Floating Inner Hydrometer Indicator Block inside the Glass Column
  const hydrometerMat = kit.makeStdMat({
    color: 0xef4444,
    emissive: 0x991b1b,
    emissiveIntensity: 0.68,
    roughness: 0.28,
    metalness: 0.35,
  });
  const hydrometerMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.38, 0.26, 12),
    hydrometerMat
  );
  let hydrometerY = 1.98;
  let hydrometerTargetY = 1.98;
  hydrometerMesh.position.set(molarX, hydrometerY, molarZ);
  kit.worldGroup.add(hydrometerMesh);

  // Attached Optical Dial Pedestal & Spoked Brass Dial at front (+Z) of Vat (x = -15.2, z = 0.26)
  addBoundsBox(
    molarX - 0.22,
    molarX + 0.22,
    0.0,
    1.16,
    molarZ + 0.78,
    molarZ + 1.06,
    copperTrimMat,
    { collide: true, colliderId: "ep3_molar_dial_ped" }
  );
  const molarDialWheel = buildSpokedWheelProp(kit.makeStdMat, { radius: 0.34 });
  molarDialWheel.position.set(molarX, 1.04, molarZ + 1.16);
  kit.worldGroup.add(molarDialWheel);

  // Pre-build all 4 state sign textures at startup so cycling states causes 0 texture/shader stalls!
  const MOLAR_STATES = [
    {
      label: "Raw 63.0 mmol/mol -> Clinic C mean 36.1 (MIXED-UNIT ALARM!)",
      signTitle: "RAW CLINIC C: 63.0 mmol/mol",
      signSub: "CLINIC C RAW MEAN = 36.1 – MIXED-UNIT ALARM!",
      palette: { width: 1024, height: 256, style: "lcd_counter", accent: "#d64045" },
      targetY: 1.98,
      colorHex: 0xef4444,
      emissiveHex: 0x991b1b,
    },
    {
      label: "(63.0 / 10.929) + 2.15 = 7.91% -> Clinic C mean 7.67% VERIFIED",
      signTitle: "HARMONIZED: (63.0 / 10.929) + 2.15 = 7.91%",
      signSub: "CLINIC C MEAN = 7.67% VERIFIED & PROVENANCE LOGGED!",
      palette: { width: 1024, height: 256, style: "lcd_counter", accent: "#52b788" },
      targetY: 0.94,
      colorHex: 0x22c55e,
      emissiveHex: 0x15803d,
    },
    {
      label: "63.0 * 10.929 = 688.5% -> Lethal Inversion!",
      signTitle: "INVERTED: 63.0 * 10.929 = 688.5%",
      signSub: "LETHAL INVERSION – MULTIPLIED INSTEAD OF DIVIDING!",
      palette: { width: 1024, height: 256, style: "lcd_counter", accent: "#dc2626" },
      targetY: 2.28,
      colorHex: 0xdc2626,
      emissiveHex: 0x7f1d1d,
    },
    {
      label: "63.0 / 10.0 = 6.30% -> Missing +2.15 Offset Under-Reads by 1.6%!",
      signTitle: "NO OFFSET: 63.0 / 10.0 = 6.30%",
      signSub: "MISSING +2.15 OFFSET – UNDER-READS 7.91% BY 1.6%!",
      palette: { width: 1024, height: 256, style: "lcd_counter", accent: "#d99b38" },
      targetY: 0.54,
      colorHex: 0xf59e0b,
      emissiveHex: 0x92400e,
    },
  ];

  const molarStateTextures = MOLAR_STATES.map((st) => {
    const tex = signMaker(st.signTitle, st.signSub, st.palette);
    kit.preloadTextures.push(tex);
    return tex;
  });

  const molarStatusSign = kit.addSign(
    2.45,
    0.52,
    molarX,
    2.98,
    molarZ + 0.72,
    0,
    MOLAR_STATES[0].signTitle,
    MOLAR_STATES[0].signSub,
    { style: "lcd_counter", accent: "#d64045", noHood: true }
  );

  let molarDialState = 0;
  const dialCalloutHost = new THREE.Group();
  dialCalloutHost.position.set(molarX, 1.04, molarZ + 1.16);
  kit.worldGroup.add(dialCalloutHost);

  const molarDialCallout = kit.attachDiegeticCallout(dialCalloutHost, {
    icon: "valve",
    title: "CLINIC-C UNIT CONVERTER",
    subtitle: "[E] CONVERT 36.1 → 7.67%",
    bg: "rgba(6, 20, 28, 0.95)",
    accent: "#38bdf8",
    fg: "#f8fafc",
    y: 0.64,
  });

  const molarDialItem = kit.registerInteractable({
    id: "ep3_molar_dial",
    type: "puzzle_dial",
    title: "Clinic C Blood-Sugar Unit Converter (mmol/mol → %)",
    prompt: "Calibrate Clinic C Blood-Sugar Units (36.1 mmol/mol → 7.67%) [E]",
    position: new THREE.Vector3(molarX, 1.04, molarZ + 1.16),
    mesh: molarDialWheel,
    callout: molarDialCallout,
    radius: 2.45,
  });

  // =========================================================================
  // 8. ZONE 4 SET-PIECES: KOJIMA CARDBOARD BOX, PARQUET CONSOLE & B4 LIFT
  // =========================================================================

  // --- A. Unified Boarded Secret Archive Door in Drained SW Basin (x = -6.05, z = 5.4, y = -2.4, facing +X) ---
  const duckdbRelic = kit.addGoldenRelic(
    "ep3_relic_duckdb",
    -6.34,
    -1.96,
    5.4,
    "GOLDEN DUCKDB SINGLE-FILE RELIC",
    [
      "SMALL-FILES TRAP: Partitioning a 25 KB clinical table by subject_id spawns 240 tiny folders and crushes read latency with file-open metadata overhead.",
      "MODERN STACK: Save <100 MB cleaned tables as ONE typed Apache Parquet file and run fast local SQL directly via duckdb.sql(\"SELECT ... FROM 'visits_clean.parquet'\")!",
    ],
    4,
    false
  );
  duckdbRelic.radius = 2.65;
  const secretBasinAmmo = kit.addPickupAmmo("ep3_secret_ammo", -6.34, -1.94, 4.94, 6, false);

  // Decorative "240 TINY FOLDERS" stenciled parcel crate beside the secret door (non-overlapping at z = 3.82)
  const parcelCrateGroup = new THREE.Group();
  parcelCrateGroup.position.set(-6.36, -2.38, 3.82);
  kit.worldGroup.add(parcelCrateGroup);
  const crateCardboardMat = kit.makeMat({ color: 0xb48246 });
  const crateTapeMat = kit.makeMat({ color: 0x785027 });
  kit.addBox(0.72, 0.56, 0.68, 0, 0.28, 0, crateCardboardMat, { parent: parcelCrateGroup });
  kit.addBox(0.74, 0.04, 0.12, 0, 0.585, 0, crateTapeMat, { parent: parcelCrateGroup });
  kit.addSign(
    0.58,
    0.26,
    0.382,
    0.30,
    0,
    Math.PI * 0.5,
    "240 TINY FOLDERS",
    "DO NOT PARTITION!",
    { style: "stencil_cardboard", frameless: true, thin: true },
    parcelCrateGroup
  );

  const kojimaBoxSecret = kit.addBreakableSecret({
    id: "ep3_kojima_box",
    kind: "alcove",
    facing: "+x",
    x: -6.05,
    y: -2.4,
    z: 5.4,
    span: 1.92,
    h: 2.08,
    title: "SEALED PARQUET ARCHIVE DOOR",
    prompt: "Kick Secret Barricade",
    onBreached: () => {
      duckdbRelic.enabled = true;
      duckdbRelic.active = true;
      if (duckdbRelic.pickupVisual) duckdbRelic.pickupVisual.visible = true;

      secretBasinAmmo.enabled = true;
      secretBasinAmmo.active = true;
      if (secretBasinAmmo.pickupVisual) secretBasinAmmo.pickupVisual.visible = true;

      latestHelpers?.audio?.playPickup?.();
      latestHelpers?.showSubtitle?.(
        "<strong>[!] Secret Archive Breached!</strong> Uncovered the Golden DuckDB Single-File Relic (+250 PTS) &amp; +6 Serum Darts!",
        "stamp",
        4800
      );
    },
  });
  // Keep submerged basin secret HUD indicator hidden ONLY while toxic water floods the pit!
  if (kojimaBoxSecret?.item?.callout) {
    kojimaBoxSecret.item.callout.arHidden = true;
  }

  // --- B. Zone 4 Cryo Barrel & Vault Med-Gel Supply ---
  const basinCryo = kit.addCryoBarrel("ep3_cryo_basin", 1.6, -2.4, -10.2);
  kit.stylePS1(basinCryo.hitMesh.material);

  buildIndustrialBench(5.4, -2.4, -13.6, 1.4, 0.8, 0.85, deskWoodMat, darkIronMat, "bench_z4_med");
  kit.addPickupMed("ep3_med_vault", 5.4, -1.55, -13.6, 1, true);

  // --- C. Idempotent Parquet Press Console (x = 0, z = -16.2, y = -2.4) ---
  buildIndustrialBench(
    0.0,
    -2.4,
    -16.2,
    2.4,
    0.96,
    0.88,
    oxidizedTealSteelMat,
    darkIronMat,
    "ep3_parquet_console_desk"
  );

  const parquetConsoleGroup = new THREE.Group();
  parquetConsoleGroup.position.set(0.0, -1.52, -16.2);
  kit.worldGroup.add(parquetConsoleGroup);

  // Central CRT terminal housing + flanking decorative brass gears
  addBoundsBox(-0.56, 0.56, 0.0, 0.62, -0.28, 0.22, darkIronMat, { parent: parquetConsoleGroup });
  addBoundsBox(-0.48, 0.48, 0.08, 0.54, 0.22, 0.245, crtGreenMat, { parent: parquetConsoleGroup });
  addBoundsBox(-0.62, 0.62, 0.62, 0.68, -0.32, 0.26, copperTrimMat, { parent: parquetConsoleGroup });

  const pressGearL = build3DGearProp(kit.makeStdMat, { radius: 0.24, color: 0xb45309 });
  pressGearL.position.set(-0.92, 0.34, 0.0);
  parquetConsoleGroup.add(pressGearL);

  const pressGearR = build3DGearProp(kit.makeStdMat, { radius: 0.24, color: 0xd97706 });
  pressGearR.position.set(0.92, 0.34, 0.0);
  parquetConsoleGroup.add(pressGearR);

  const parquetCallout = kit.attachDiegeticCallout(parquetConsoleGroup, {
    icon: "gear",
    title: "PARQUET PRESS CONSOLE",
    subtitle: "[E] ATOMIC PIPELINE",
    bg: "rgba(6, 20, 26, 0.95)",
    accent: "#38bdf8",
    fg: "#ecfeff",
    y: 1.05,
  });

  kit.registerInteractable({
    id: "ep3_terminal",
    terminalId: "ep3_terminal",
    type: "terminal",
    title: "Idempotent Parquet Pipeline Console",
    prompt: "Operate Idempotent Parquet Pipeline Console",
    position: new THREE.Vector3(0.0, -1.25, -16.0),
    facingNormal: { x: 0, z: 1 },
    strictScreenView: true,
    mesh: parquetConsoleGroup,
    callout: parquetCallout,
    radius: 2.55,
  });

  // Live Pipeline Gate Status Sign above Parquet Console & B4 Lift Doorway
  const vaultGateSign = kit.addSign(
    3.6,
    0.58,
    0.0,
    1.36,
    -17.94,
    0,
    "B4 EXTRACTION LIFT – PIPELINE GATE LOCKED",
    "SOLVE MOLAR VAT + 3 SLUICES + PARQUET CONSOLE TO UNSEAL",
    { style: "led_matrix", accent: "#d64045", noHood: true }
  );
  const vaultGateReadyTex = signMaker(
    "PARQUET PIPELINE VERIFIED – ATOMIC WRITE OK",
    "B4 EXTRACTION LIFT OPEN – PULL LEVER TO DESCEND",
    { width: 1024, height: 256, style: "led_matrix", accent: "#52b788" }
  );
  kit.preloadTextures.push(vaultGateReadyTex);

  // Symmetrically centered between the two Copper Pilasters (z = -9.20 and z = -14.00 -> exact midpoint z = -11.60!)
  // Clear bay span is 4.32m (-13.76..-9.44); width 3.08m leaves an exact 0.62m brick margin on BOTH sides,
  // and y = 1.02 places the entire plaque cleanly above Leon's hair inside the Lower Vault (-2.4..2.2m).
  kit.addSign(
    3.08,
    0.66,
    -6.94,
    1.02,
    -11.6,
    Math.PI * 0.5,
    "5-STAGE CLEAN PIPELINE",
    "RAW CSV -> VALIDATE -> CLEAN -> PARQUET",
    { style: "steel_plaque" }
  );
  kit.addSign(
    3.08,
    0.66,
    6.94,
    1.02,
    -11.6,
    -Math.PI * 0.5,
    "SINGLE-FILE PARQUET + DUCKDB",
    "25 KB PARQUET vs 54 KB CSV · ATOMIC SAVE",
    { style: "brass_plate" }
  );

  // --- D. Sliding B4 Lift Blast Doors (`vaultExitCollider`) & B4 Extraction Lever ---
  const vaultExitCollider = kit.addCollider(
    -2.0,
    2.0,
    -2.4,
    0.8,
    -18.36,
    -18.04,
    "ep3_vault_exit_bulkhead",
    true
  );

  // Doors sit strictly inside bulkhead z: [-18.26, -18.14], y: [-2.38, 0.78] -> 0 coplanar faces closed or open!
  const liftDoorLeft = addBoundsBox(-1.98, -0.02, -2.38, 0.78, -18.26, -18.14, blastDoorMat);
  const liftDoorRight = addBoundsBox(0.02, 1.98, -2.38, 0.78, -18.26, -18.14, blastDoorMat);

  // B4 Extraction Elevator Lever (x = 0, z = -21.6, y = -1.2)
  const leverStandGroup = new THREE.Group();
  leverStandGroup.position.set(0.0, -2.4, -21.6);
  kit.worldGroup.add(leverStandGroup);

  addBoundsBox(-0.22, 0.22, 0.0, 1.12, -0.18, 0.18, oxidizedTealSteelMat, {
    parent: leverStandGroup,
    collide: true,
    colliderId: "ep3_lift_lever_ped",
  });
  addBoundsBox(-0.28, 0.28, 1.12, 1.2, -0.22, 0.22, copperTrimMat, { parent: leverStandGroup });

  const leverArmPivot = new THREE.Group();
  leverArmPivot.position.set(0.0, 1.2, 0.0);
  leverArmPivot.rotation.x = -0.42;
  leverStandGroup.add(leverArmPivot);
  addBoundsBox(-0.035, 0.035, 0.0, 0.36, -0.035, 0.035, burnishedBrassMat, {
    parent: leverArmPivot,
  });
  addBoundsBox(-0.14, 0.14, 0.36, 0.44, -0.045, 0.045, emeraldGlowMat, {
    parent: leverArmPivot,
  });

  const leverCallout = kit.attachDiegeticCallout(leverStandGroup, {
    icon: "checked",
    title: "B4 EXTRACTION LIFT",
    subtitle: "[E] DESCEND TO B4",
    bg: "rgba(6, 26, 20, 0.95)",
    accent: "#22c55e",
    fg: "#ecfdf5",
    y: 1.72,
  });

  const elevatorLeverItem = kit.registerInteractable({
    id: "ep3_elevator_lever",
    type: "elevator_lever",
    title: "Deep Clinical Lab B4 Freight Lift Lever",
    prompt: "Pull Lever – Descend to Deep Clinical Lab B4",
    position: new THREE.Vector3(0.0, -1.2, -21.6),
    mesh: leverStandGroup,
    callout: leverCallout,
    enabled: false,
    radius: 2.35,
  });

  kit.addSign(
    2.4,
    0.52,
    0.0,
    0.25,
    -22.94,
    0,
    "SUB-LEVEL B4 – DEEP CLINICAL CORE",
    "AUTHORIZED ANALYSIS-READY DATA CARRIERS ONLY",
    { style: "exit_lightbox", noHood: true }
  );

  // =========================================================================
  // 9. ENEMIES & UNINFECTED SURVIVOR SUBJ-142 (SITEC EUROPEAN UNITS & ALT -1.0)
  // =========================================================================
  const enemySpawns = [
    {
      id: "ep3_stalker_east",
      kind: "stalker",
      type: "stalker",
      position: new THREE.Vector3(17.6, 0.0, 2.2),
      x: 17.6,
      y: 0.0,
      z: 2.2,
      yaw: -Math.PI * 0.5,
      hp: 2,
      fast: false,
      zoneId: ZONES.EAST_WING.id,
      patrolA: new THREE.Vector3(17.6, 0.0, -1.1),
      patrolB: new THREE.Vector3(17.6, 0.0, 5.1),
    },
    {
      id: "ep3_brute_vault",
      kind: "brute",
      type: "brute",
      position: new THREE.Vector3(-1.8, -2.4, -11.5),
      x: -1.8,
      y: -2.4,
      z: -11.5,
      yaw: 0.0,
      hp: 5,
      fast: false,
      zoneId: ZONES.PARQUET_VAULT.id,
      patrolA: new THREE.Vector3(-2.6, -2.4, -11.5),
      patrolB: new THREE.Vector3(1.8, -2.4, -11.5),
    },
  ];

  const survivorSpawns = [
    {
      id: "SUBJ-142",
      subjectId: "SUBJ-142",
      siteId: "SiteC",
      position: new THREE.Vector3(-18.2, 0.0, 4.2),
      x: -18.2,
      y: 0.0,
      z: 4.2,
      yaw: 1.15,
      dartsReward: 5,
      medGelReward: 0,
      stampId: "stamp_artifact",
      stampSlot: 2,
      zoneId: ZONES.WEST_LAB.id,
      prompt: "Rescue Patient SUBJ-142 (+5 Darts)",
      rescueTitle: "SUBJ-142 RESCUED – SITEC UNITS & ALT SENTINEL VERIFIED",
      rescueMessage:
        "SUBJ-142 RESCUED! SiteC 61.1 mmol/mol = normal 7.74% & Week-12 ALT = -1.0 clotted-tube sentinel verified! (+5 Serum Darts)",
      rescueNote:
        "SUBJ-142 (SiteC, Placebo group): Day-0 61.1 mmol/mol = healthy 7.74% (Week-4 59.3 = 7.58%), and Week-12 ALT = -1.0 is a clotted blood-tube sentinel!",
      readout: {
        title: "PATIENT SUBJ-142 (UNINFECTED – SITEC)",
        badge: "SAFE – DO NOT SHOOT",
        status:
          "SiteC Placebo patient: Day-0 61.1 mmol/mol = healthy 7.74%, and Week-12 ALT = -1.0 is a clotted blood tube!",
        lines: [
          "SUBJ-142 (SiteC, Placebo group): Day-0 61.1 mmol/mol = 7.74% (Week-4 59.3 = 7.58%), and Week-12 ALT = -1.0 is a clotted-tube sentinel!",
          "Harmonize the Clinic-C Unit Vat to open the quarantine glass, then press [E] to rescue (+5 Darts).",
        ],
        hint: "Walk close and press [E] to rescue (+5 Darts).",
      },
    },
  ];

  // =========================================================================
  // 10. PUZZLE STATE TRANSITIONS & INTERACTION HANDLERS
  // =========================================================================
  function getSolvedSluiceCount() {
    return (sluice1Solved ? 1 : 0) + (sluice2Solved ? 1 : 0) + (sluice3Solved ? 1 : 0);
  }

  function syncCisternWaterAndClones(helpers) {
    const count = getSolvedSluiceCount();
    const waterSteps = [-0.35, -1.05, -1.72, -2.34];
    targetWaterY = waterSteps[count];

    // Hide duplicate SUBJ-004 clones 4, 3, 2 as sluices 1, 2, 3 are solved -> 1 clean patient remains!
    if (count >= 1) cloneFigures[3].visible = false;
    if (count >= 2) cloneFigures[2].visible = false;
    if (count >= 3) cloneFigures[1].visible = false;

    if (count === 3 && !cisternDrained) {
      cisternDrained = true;
      floodCollider.enabled = false;
      if (kojimaBoxSecret?.item && !kojimaBoxSecret.item.collected && kojimaBoxSecret.item.callout) {
        kojimaBoxSecret.item.callout.arHidden = false;
      }
      floodGateBeaconMat.color.setHex(0x22c55e);
      cloneVatWarningSign.setTexture(cloneVatClearedTex);
      cloneVatWarningSign.setMeta(
        "FAKE CLONES CLEARED – 1 REAL SUBJ-004",
        "JOINED VIA 1-ROW PATIENT LIST (935 CLEAN VISITS)",
        "",
        "#52b788"
      );

      helpers?.audio?.playDoorSlide?.();
      helpers?.flashScreen?.("heal-flash");
      helpers?.showPickupShowcase?.({
        icon: "checked",
        kicker: "FAKE CLONE FLOOD DRAINED (1,055 → 935 ROWS)",
        title: "Lesson 3 Rule: Never Merge Two Multi-Row Tables Directly!",
        rule: "Joining 2 visits × 2 side-effects creates 4 fake rows! Always join through the <strong>1-row-per-patient</strong> parent table (<code>subjects.csv</code>).",
        accent: "#22c55e",
      });
      helpers?.showSubtitle?.(
        "<strong>Bio-Waste Cistern Drained!</strong> Fake SUBJ-004 clones cleared (935 real visits) – walk down the South Ramp into the drained basin!",
        "stamp",
        5600
      );
    }
  }

  function markWheelSolvedVisual(callout, pipeMat, titleText) {
    pipeMat.color.setHex(0x22c55e);
    pipeMat.emissive.setHex(0x15803d);
    if (callout) {
      callout.inspected = true;
      callout.updateLabel({
        icon: "checked",
        title: titleText,
        subtitle: "VALVE VERIFIED",
        bg: "rgba(6, 26, 20, 0.90)",
        accent: "#22c55e",
        fg: "#d1fae5",
      });
    }
  }

  function handleWorldInteract(item, helpers = {}) {
    latestHelpers = helpers || latestHelpers;
    if (!item) return false;

    // 1. Sluice Wheel 1 (West Catwalk – Cut Bad Visits × Side-Effects Merge)
    if (item.id === "ep3_sluice_wheel_1") {
      if (!vatHarmonized) {
        helpers?.audio?.playHackError?.();
        helpers?.triggerNavigator?.(false, 4.2);
        helpers?.showSubtitle?.(
          "<strong>Step 1 First:</strong> Harmonize Clinic C's HbA1c Dial in the West Molar Lab &ndash; follow the cyan <kbd>Q</kbd> Path!",
          "warn",
          4600
        );
        return true;
      }
      const solveSluice1 = () => {
        if (!sluice1Solved) {
          sluice1Solved = true;
          wheelAnim.w1Target += Math.PI * 1.5;
          wheel1Item.prompt = "Valve 1 Verified: Direct Visits × Side-Effects Merge Cut";
          markWheelSolvedVisual(wheel1Callout, pipe1Mat, "VALVE 1: VERIFIED");
          helpers?.audio?.playPickup?.();
          syncCisternWaterAndClones(helpers);
          helpers?.updateHud?.();
          helpers?.triggerNavigator?.(true, 3.6);
        }
      };

      if (typeof helpers?.openMechanismModal === "function") {
        helpers.openMechanismModal({
          toolBadge: "duckdb · join inspector",
          kicker: "SLUICE 1/3 · MULTI-ROW JOIN TRAP",
          title: "Why did a LEFT JOIN inflate 935 clinic visits into 1,055 rows?",
          getTelemetryHtml: (selIdx) => {
            const ok = selIdx === 1 || (selIdx === null && sluice1Solved);
            return `<pre class="term-viz-pre"><span class="tv-dim">-- SUBJ-004: 2 visit rows AND 2 adverse_events rows</span>
${
  ok
    ? `<span class="tv-ok">visits["subject_id"].isin(subjects["subject_id"]).all()</span>
<span class="tv-ok">SUBJ-004 : 2 real clinic visits kept (935 rows ✓)</span>`
    : `<span class="tv-bad">visits.merge(adverse_events, on="subject_id", how="left")</span>
<span class="tv-bad">SUBJ-004 : 2 × 2 = 4 cloned rows (1,055 total!)</span>`
}</pre>`;
          },
          problemHtml:
            "A common misconception is that LEFT JOIN never increases row count – if the right table has 2 rows for SUBJ-004, every visit of SUBJ-004 duplicates!",
          selectedIndex: sluice1Solved ? 1 : null,
          alreadySolved: sluice1Solved,
          options: [
            {
              title: 'visits.merge(adverse_events, on="subject_id", how="left")',
              sub: "Left-join adverse_events directly onto visits",
              correct: false,
              feedback: "Even with how='left', multiple matching rows on the right multiply the left table (2 × 2 = 4 rows for SUBJ-004).",
            },
            {
              title: 'visits[visits["subject_id"].isin(subjects["subject_id"])]',
              sub: "Keep multi-row tables separate; verify IDs against 1-row subjects",
              correct: true,
              feedback: "Direct multi-row join cut (1/3) – head across to East Valve 2!",
            },
          ],
          onSelect: (_idx, opt) => {
            if (opt.correct) solveSluice1();
          },
        });
      } else {
        solveSluice1();
      }
      return true;
    }

    // 2. Sluice Wheel 2 (East Catwalk)
    if (item.id === "ep3_sluice_wheel_2") {
      if (!vatHarmonized) {
        helpers?.audio?.playHackError?.();
        helpers?.triggerNavigator?.(false, 4.2);
        helpers?.showSubtitle?.(
          "<strong>Step 1 First:</strong> Harmonize Clinic C's HbA1c Dial in the West Molar Lab &ndash; follow the cyan <kbd>Q</kbd> Path!",
          "warn",
          4600
        );
        return true;
      }
      if (!sluice1Solved) {
        helpers?.audio?.playHackError?.();
        helpers?.triggerNavigator?.(false, 4.2);
        helpers?.showSubtitle?.(
          "<strong>Sequential Sluices:</strong> Turn West Catwalk Sluice Wheel #1 first &ndash; follow the cyan <kbd>Q</kbd> Path!",
          "warn",
          4200
        );
        return true;
      }

      const solveSluice2 = () => {
        if (!sluice2Solved) {
          sluice2Solved = true;
          wheelAnim.w2Target += Math.PI * 1.5;
          wheel2Item.prompt = "Valve 2 Verified: Visits Linked to 1-Row Patient List";
          markWheelSolvedVisual(wheel2Callout, pipe2Mat, "VALVE 2: VERIFIED");
          helpers?.audio?.playPickup?.();
          syncCisternWaterAndClones(helpers);
          helpers?.updateHud?.();
          helpers?.triggerNavigator?.(true, 3.6);
        }
      };

      if (typeof helpers?.openMechanismModal === "function") {
        helpers.openMechanismModal({
          toolBadge: "pandas · merge contract",
          kicker: "SLUICE 2/3 · CARDINALITY GUARD",
          title: "Which pandas validate=... rule fits visits (935 rows) -> subjects (240 rows)?",
          getTelemetryHtml: (selIdx) => {
            const ok = selIdx === 1 || (selIdx === null && sluice2Solved);
            return `<pre class="term-viz-pre"><span class="tv-dim"># left = visits (4 rows/id) | right = subjects (1 row/id)</span>
${
  ok
    ? `<span class="tv-ok">&gt;&gt;&gt; visits.merge(subjects, on="subject_id",</span>
<span class="tv-ok">...              validate="many_to_one").shape</span>
<span class="tv-ok">(935, 8)  ✓ many visits -&gt; 1 patient verified</span>`
    : `<span class="tv-bad">&gt;&gt;&gt; visits.merge(subjects, on="subject_id",</span>
<span class="tv-bad">...              validate="one_to_many")</span>
<span class="tv-bad">MergeError: left keys are not unique!</span>`
}</pre>`;
          },
          problemHtml:
            "Check left vs. right table grain: the left table (visits) has many rows per patient, while the right table (subjects) must have strictly one.",
          selectedIndex: sluice2Solved ? 1 : null,
          alreadySolved: sluice2Solved,
          options: [
            {
              title: 'visits.merge(subjects, validate="one_to_many")',
              sub: "Assert 1 row per key on left, many on right",
              correct: false,
              feedback: "Backwards! Left is visits (many rows per patient) and right is subjects (1 row per patient).",
            },
            {
              title: 'visits.merge(subjects, validate="many_to_one")',
              sub: "Assert many rows on left, strictly 1 unique row on right",
              correct: true,
              feedback: "many_to_one contract locked (2/3) – head to North Bridge Valve 3!",
            },
          ],
          onSelect: (_idx, opt) => {
            if (opt.correct) solveSluice2();
          },
        });
      } else {
        solveSluice2();
      }
      return true;
    }

    // 3. Sluice Wheel 3 (North Bridge – Summarize Side Effects First)
    if (item.id === "ep3_sluice_wheel_3") {
      if (!vatHarmonized || !sluice1Solved || !sluice2Solved) {
        helpers?.audio?.playHackError?.();
        helpers?.triggerNavigator?.(false, 4.2);
        helpers?.showSubtitle?.(
          !vatHarmonized
            ? "<strong>Step 1 First:</strong> Harmonize Clinic C's HbA1c Dial in the West Molar Lab (follow <kbd>Q</kbd> Path)!"
            : "<strong>Sequential Sluices:</strong> Open Sluice Wheels #1 and #2 before North Sluice #3 (follow <kbd>Q</kbd> Path)!",
          "warn",
          4400
        );
        return true;
      }
      const solveSluice3 = () => {
        if (!sluice3Solved) {
          sluice3Solved = true;
          wheelAnim.w3Target += Math.PI * 1.5;
          wheel3Item.prompt = "Valve 3 Verified: Side Effects Counted 1-to-1 per Patient";
          markWheelSolvedVisual(wheel3Callout, pipe3Mat, "VALVE 3: VERIFIED");
          helpers?.audio?.playPickup?.();
          syncCisternWaterAndClones(helpers);
          helpers?.updateHud?.();
          helpers?.triggerNavigator?.(true, 4.0);
        }
      };

      if (typeof helpers?.openMechanismModal === "function") {
        helpers.openMechanismModal({
          toolBadge: "pandas · 1:1 pre-aggregation",
          kicker: "SLUICE 3/3 · PRE-AGGREGATE EVENTS",
          title: "Attach total side-effect count (ae_count) to all 240 patients without losing healthy ones",
          getTelemetryHtml: (selIdx) => {
            const ok = selIdx === 1 || (selIdx === null && sluice3Solved);
            return `<pre class="term-viz-pre"><span class="tv-dim"># SUBJ-004: 2 side effects | SUBJ-022: 0 side effects</span>
${
  ok
    ? `<span class="tv-cyan">cnt = ae.groupby("subject_id").size().rename("ae_n")</span>
<span class="tv-ok">subjects.merge(cnt, on="subject_id", how="left").fillna(0)</span>
<span class="tv-ok">240 patients · SUBJ-004: 2 · SUBJ-022: 0 ✓</span>`
    : `<span class="tv-bad">subjects.merge(ae.drop_duplicates("subject_id"))</span>
<span class="tv-bad">Drops 0-AE patients &amp; loses SUBJ-004's 2nd event!</span>`
}</pre>`;
          },
          problemHtml:
            "Summarize multi-row events to 1 row per patient BEFORE joining, and use how='left' + fillna(0) so patients with zero side effects stay in the cohort.",
          selectedIndex: sluice3Solved ? 1 : null,
          alreadySolved: sluice3Solved,
          options: [
            {
              title: 'subjects.merge(ae.drop_duplicates("subject_id"))',
              sub: "Deduplicate AE keys and inner-join onto subjects",
              correct: false,
              feedback: "drop_duplicates throws away repeat side effects, and default inner join drops every patient who had 0 side effects!",
            },
            {
              title: 'ae.groupby("subject_id").size()  # left-join + fillna(0)',
              sub: "Pre-count events per patient, left-join, and fill missing with 0",
              correct: true,
              feedback: "All 3 drain valves green! Cistern drained to 935 clean rows – walk down the South Ramp!",
            },
          ],
          onSelect: (_idx, opt) => {
            if (opt.correct) solveSluice3();
          },
        });
      } else {
        solveSluice3();
      }
      return true;
    }

    // 4. West Lab Clinic-C Unit Converter Dial (Interactive 4-Option Visual Converter!)
    if (item.id === "ep3_molar_dial") {
      const applyMolarState = (targetStateIdx) => {
        molarDialState = targetStateIdx;
        wheelAnim.dialTarget = targetStateIdx * Math.PI * 0.5;
        const st = MOLAR_STATES[molarDialState];
        hydrometerTargetY = st.targetY;
        hydrometerMat.color.setHex(st.colorHex);
        hydrometerMat.emissive.setHex(st.emissiveHex);
        molarStatusSign.setTexture(molarStateTextures[molarDialState]);
        molarStatusSign.setMeta(st.signTitle, st.signSub, "", st.palette.accent);

        if (molarDialState === 1 && !vatHarmonized) {
          vatHarmonized = true;
          quarantineCollider.enabled = false;
          quarantineSign.setTexture(quarantineOpenTex);
          quarantineSign.setMeta(
            "QUARANTINE UNLOCKED – 7.67% MEAN",
            "SUBJ-142 SAFE FOR EXTRACTION (+5 DARTS)",
            "",
            "#52b788"
          );
          molarDialItem.prompt = "Clinic C Units Harmonized (7.67% Mean)";
          molarDialCallout.inspected = true;
          molarDialCallout.updateLabel({
            icon: "checked",
            title: "7.67% HARMONIZED",
            subtitle: "RESCUE SUBJ-142!",
            bg: "rgba(6, 26, 20, 0.92)",
            accent: "#22c55e",
            fg: "#d1fae5",
          });

          helpers?.unlockConceptStamp?.(
            2,
            "Converted European mmol/mol -> % (Clinic C = 7.67%)"
          );
          helpers?.unlockStamp?.(2, "Converted European mmol/mol -> % (Clinic C = 7.67%)");
          helpers?.audio?.playDoorSlide?.();
          helpers?.flashScreen?.("heal-flash");
          helpers?.showPickupShowcase?.({
            icon: "checked",
            kicker: "EUROPEAN UNITS HARMONIZED (63.0 mmol/mol -> 7.91%, MEAN 7.67%)",
            title: "Quarantine Open – Rescue Patient SUBJ-142 Behind You!",
            rule: "<strong>Lesson 3 Rule:</strong> 120 rows at European Clinic C arrived in <code>mmol/mol</code> mixed with <code>%</code> rows! Converting <code>(mmol / 10.929) + 2.15</code> proves Clinic C's mean is a healthy <code>7.67%</code>.",
            accent: "#22c55e",
          });
          helpers?.showSubtitle?.(
            "<strong>Clinic C Harmonized to 7.67%!</strong> Glass quarantine door behind you slid open – walk in and press <kbd>E</kbd> to rescue <strong>SUBJ-142</strong>!",
            "stamp",
            5400
          );
        }
        helpers?.updateHud?.();
      };

      if (typeof helpers?.openMechanismModal === "function") {
        helpers.openMechanismModal({
          toolBadge: "seaborn · clinic hba1c plot",
          kicker: "STEP 1 · UNIT HARMONIZER",
          title: "Convert European Clinic C (mmol/mol) onto the standard % HbA1c scale",
          problemHtml:
            "US clinics report HbA1c in % (~7.7%), while European Clinic C sent mmol/mol (~36–63), making healthy patients look 5× off-scale.",
          getTelemetryHtml: (selIdx) => {
            const idx = typeof selIdx === "number" ? selIdx : vatHarmonized ? 1 : molarDialState;
            const cMean = idx === 0 ? "36.10" : idx === 1 ? " 7.67%" : idx === 2 ? "688.5" : " 6.30%";
            const cBars = idx === 1 ? "████████░░░░░░░░░░░░" : idx === 3 ? "██████░░░░░░░░░░░░░░" : "████████████████████";
            const ok = idx === 1;
            return `<pre class="term-viz-pre"><span class="tv-dim">&gt;&gt;&gt; sns.barplot(data=visits, x="hba1c", y="site_id")</span>
SiteA (%)  │ <span class="tv-cyan">████████░░░░░░░░░░░░</span>   7.68%
SiteB (%)  │ <span class="tv-cyan">████████░░░░░░░░░░░░</span>   7.72%
SiteC (EU) │ <span class="${ok ? "tv-ok" : "tv-bad"}">${cBars}</span>  <span class="${ok ? "tv-ok" : "tv-bad"}">${cMean} ${ok ? "✓ harmonized" : "✕ off-scale!"}</span>
SiteD (%)  │ <span class="tv-cyan">█████████░░░░░░░░░░░</span>   8.46%</pre>`;
          },
          selectedIndex: vatHarmonized ? 1 : molarDialState,
          alreadySolved: vatHarmonized,
          options: [
            {
              title: 'df["hba1c"]',
              sub: "Use raw column values as exported",
              correct: false,
              feedback: "Leaving 120 mmol/mol rows (~36–63) inside a % column (~7.7) corrupts every chart and t-test.",
            },
            {
              title: "(mmol_mol / 10.929) + 2.15",
              sub: "Standard clinical mmol/mol -> % formula",
              correct: true,
              feedback: "Clinic C harmonized to 7.67%! Quarantine glass behind you is open – rescue SUBJ-142!",
            },
            {
              title: "(mmol_mol - 2.15) * 10.929",
              sub: "Reverse-direction % -> mmol/mol formula",
              correct: false,
              feedback: "Wrong direction – that formula converts % into mmol/mol (~665) instead of mmol/mol into %!",
            },
            {
              title: "mmol_mol / 10.929",
              sub: "Scale factor only (without +2.15 intercept)",
              correct: false,
              feedback: "Omitting the +2.15 intercept systematically under-reads European blood sugar by 2.15 percentage points!",
            },
          ],
          onSelect: (idx) => {
            applyMolarState(idx);
          },
        });
      } else {
        // Headless fallback if called without modal UI
        const nextIdx = vatHarmonized ? 1 : 1;
        applyMolarState(nextIdx);
      }
      return true;
    }

    // 5. Kojima Cardboard Box Secret ([E] Breach)
    if (item.type === "breakable_secret") {
      if (typeof item.triggerBreach === "function") {
        item.triggerBreach();
      }
      return true;
    }

    // 6. Secret Golden DuckDB Relic ([E] Claim +250 PTS + Stamp 4)
    if (item.type === "pickup_relic") {
      item.consume();
      if (item.stampSlot) {
        helpers?.unlockConceptStamp?.(
          item.stampSlot,
          "Single-file Parquet + DuckDB beats 240 tiny folders"
        );
        helpers?.unlockStamp?.(
          item.stampSlot,
          "Single-file Parquet + DuckDB beats 240 tiny folders"
        );
      }
      const bonus = Number(item.pointsBonus || 250);
      helpers?.addBonusPoints?.(bonus);
      helpers?.addScore?.(bonus);
      helpers?.audio?.playHackSuccess?.();
      helpers?.flashScreen?.("heal-flash");
      const openCard =
        helpers?.openClueCard ||
        (helpers?.terminals && typeof helpers.terminals.openClueCard === "function"
          ? helpers.terminals.openClueCard.bind(helpers.terminals)
          : null);
      if (openCard) {
        openCard({
          kicker: item.subtitle || "SECRET FORENSIC RELIC (+250 PTS)",
          title: item.title,
          bullets: item.lines,
        });
      } else {
        helpers?.showSubtitle?.(
          `<strong>SECRET RELIC (+${bonus} PTS):</strong> Save &lt;100 MB tables as ONE Parquet file &amp; query with DuckDB – never 240 tiny folders!`,
          "stamp",
          5200
        );
      }
      helpers?.updateHud?.();
      return true;
    }

    // 7. Idempotent Parquet Pipeline Console Gate Check
    if (item.id === "ep3_terminal" || item.type === "terminal") {
      if (!vatHarmonized) {
        helpers?.audio?.playKeyClick?.();
        helpers?.showSubtitle?.(
          "<strong>Pandera Exit Gate Blocked (SiteC Mean = 36.1!):</strong> Head up to the West Molar Lab and calibrate the Site-C Unit Dial to 7.67% first!",
          "info",
          4800
        );
        return true;
      }
      if (!cisternDrained) {
        helpers?.audio?.playKeyClick?.();
        helpers?.showSubtitle?.(
          "<strong>Pipeline Flooded (1,055-Row Join Overflow!):</strong> Turn all 3 Cistern Sluice Wheels on the upper catwalks first!",
          "info",
          4600
        );
        return true;
      }
      // Return false so main.js opens the terminal modal cleanly!
      return false;
    }

    return false;
  }

  function onPrimaryConsoleSolved() {
    consoleSolved = true;
    vaultExitCollider.enabled = false;
    elevatorLeverItem.enabled = true;
    elevatorLeverItem.active = true;

    liftBeaconLight.color.setHex(0x22c55e);
    liftBeaconLight.intensity = 3.5;
    liftCeilingLampMat.color.setHex(0x22c55e);
    vaultGateSign.setTexture(vaultGateReadyTex);
  }

  // =========================================================================
  // 11. NAVIGATION, 2.5D FLOOR/CEILING HEIGHTS & WAYFINDER STATE
  // =========================================================================
  function extractXZ(xOrVec, b, c) {
    if (typeof xOrVec === "object" && xOrVec !== null) {
      return { x: Number(xOrVec.x) || 0, z: Number(xOrVec.z) || 0 };
    }
    if (arguments.length >= 3 && typeof c === "number") {
      return { x: Number(xOrVec) || 0, z: Number(c) || 0 };
    }
    return { x: Number(xOrVec) || 0, z: Number(b) || 0 };
  }

  function getFloorHeightAt(xOrVec, b, c) {
    const { x, z } = extractXZ(xOrVec, b, c);

    // Zone 4 Parquet Press Vault & B4 Extraction Lift
    if (z < -6.0) return -2.4;

    // Lower Aqueduct Archway Channel connecting Basin (-2.0) to Parquet Vault (-6.0)
    if (z >= -6.0 && z <= -2.0 && x > -4.6 && x < -1.2) {
      return -2.4;
    }

    // South Sloped Ramp (x: -2.25..2.25, z: 8.0 -> 2.0, y: 0.0 -> -2.4)
    if (z >= 2.0 && z <= 8.0 && x >= -2.22 && x <= 2.22) {
      const t = Math.max(0.0, Math.min(1.0, (8.0 - z) / 6.0));
      return -2.4 * t;
    }

    // Central Cistern Pit Basin
    if (z > -2.0 && z < 8.0 && x > -7.0 && x < 7.0) {
      return -2.4;
    }

    // Upper Catwalks, Overlook, North Bridge, East Wing & West Lab
    return 0.0;
  }

  function getLocalCeilingHeight(xOrVec, b, c) {
    const { x, z } = extractXZ(xOrVec, b, c);

    if (z >= 12.0) {
      return z < 12.45 ? 3.36 : 3.95;
    }
    if (z <= -18.0) {
      return z > -18.45 ? 0.76 : 2.15;
    }
    if (z < -6.0) {
      return 2.15;
    }
    if (z >= -6.0 && z <= -2.0 && x > -4.6 && x < -1.2) {
      return 2.15;
    }
    if (x >= 11.0 || x <= -11.0) {
      return Math.abs(x) < 11.45 ? 2.75 : 3.75;
    }
    return 4.35;
  }

  function getZoneAt(xOrVec, b, c) {
    const { x, z } = extractXZ(xOrVec, b, c);
    if (z >= 12.2) return ZONES.OVERLOOK;
    if (z <= -18.2) return ZONES.EXTRACTION_LIFT;
    if (z < -6.0) return ZONES.PARQUET_VAULT;
    if (x >= 11.0) return ZONES.EAST_WING;
    if (x <= -11.0) return ZONES.WEST_LAB;
    if (getFloorHeightAt(x, z) <= -1.9) return ZONES.PARQUET_VAULT;
    return ZONES.CISTERN;
  }

  const { resolveMovement } = kit.buildSlidingCollisionHelpers(getFloorHeightAt);

  function getObjectiveState(player, state) {
    const px = Number(player?.x) || 0;
    const pz = Number(player?.z) || 0;
    const solvedPrimary = Boolean(
      consoleSolved || state?.primaryConsoleSolved || state?.routerSolved || state?.ep3Solved
    );

    if (solvedPrimary) {
      return {
        step: 4,
        title: "Step into the B4 Extraction Lift and pull the descent lever",
        wayfinderLabel: "B4 LIFT LEVER",
        x: 0.0,
        y: -1.1,
        z: -21.6,
        hudBadgeText: "PARQUET ATOMIC: VERIFIED",
        hudBadgeOk: true,
      };
    }

    if (!vatHarmonized) {
      if (px > -11.0) {
        return {
          step: 1,
          title: "Enter the West Molar Lab to harmonize Clinic-C HbA1c units & rescue SUBJ-142",
          wayfinderLabel: "WEST MOLAR LAB",
          x: -11.0,
          y: 1.55,
          z: 2.0,
          hudBadgeText: "CLINIC C MEAN: 36.1 ALARM",
          hudBadgeOk: false,
        };
      }
      return {
        step: 1,
        title: "Harmonize Clinic-C HbA1c Dial to 7.67% ((mmol/mol / 10.929) + 2.15)",
        wayfinderLabel: "MOLAR VAT DIAL",
        x: molarX,
        y: 1.35,
        z: molarZ + 1.16,
        hudBadgeText: "CLINIC C: 36.1 mmol/mol",
        hudBadgeOk: false,
      };
    }

    if (!cisternDrained) {
      const count = getSolvedSluiceCount();
      if (!sluice1Solved) {
        return {
          step: 2,
          title: `Turn West Catwalk Sluice Wheel to close Child×Child Cross-Pipe (${count}/3)`,
          wayfinderLabel: "WEST SLUICE (1/3)",
          x: -8.6,
          y: 1.4,
          z: 3.0,
          hudBadgeText: `JOIN FLOOD: ${count}/3 SLUICES`,
          hudBadgeOk: false,
        };
      }
      if (!sluice2Solved) {
        return {
          step: 2,
          title: `Turn East Catwalk Sluice Wheel for Many-to-One Parent Manifold (${count}/3)`,
          wayfinderLabel: "EAST SLUICE (2/3)",
          x: 8.6,
          y: 1.4,
          z: 3.0,
          hudBadgeText: `JOIN FLOOD: ${count}/3 SLUICES`,
          hudBadgeOk: false,
        };
      }
      return {
        step: 2,
        title: `Turn North Bridge Sluice Wheel for 1:1 Event Rollup (${count}/3)`,
        wayfinderLabel: "NORTH SLUICE (3/3)",
        x: 3.8,
        y: 1.4,
        z: -3.8,
        hudBadgeText: `JOIN FLOOD: ${count}/3 SLUICES`,
        hudBadgeOk: false,
      };
    }

    // Step 3: Both vatHarmonized & cisternDrained -> Descend into Basin & Run Parquet Press Console
    const pFloor = getFloorHeightAt(px, pz);
    if (pFloor > -0.6 && pz > 2.2) {
      return {
        step: 3,
        title: "Descend the drained South Ramp into the Lower Cistern Basin",
        wayfinderLabel: "DRAINED RAMP",
        x: 0.0,
        y: 0.85,
        z: 7.8,
        hudBadgeText: "CISTERN DRAINED: 935 ROWS",
        hudBadgeOk: false,
      };
    }
    if (pz > -5.8) {
      return {
        step: 3,
        title: "Head North through the Lower Drainage Tunnel into the Parquet Storage Core",
        wayfinderLabel: "PARQUET VAULT",
        x: -2.9,
        y: -0.95,
        z: -4.2,
        hudBadgeText: "PIPELINE READY FOR PRESS",
        hudBadgeOk: false,
      };
    }
    return {
      step: 3,
      title: "Operate the Idempotent Parquet Pipeline Console",
      wayfinderLabel: "PARQUET CONSOLE",
      x: 0.0,
      y: -0.95,
      z: -16.0,
      hudBadgeText: "PANDERA + PARQUET GATE",
      hudBadgeOk: false,
    };
  }

  // =========================================================================
  // 12. REAL-TIME ANIMATION LOOP (ZERO ALLOCATIONS, ZERO LIGHT TOGGLES)
  // =========================================================================
  let floodGateOpenAnim = 0;
  let quarantineOpenAnim = 0;
  let liftDoorOpenAnim = 0;

  function update(dt = 0.016, elapsed = 0, player = null, helpers = null) {
    if (helpers) latestHelpers = helpers;
    const safeDt = Math.min(Math.max(dt, 0.001), 0.1);
    const px = Number(player?.x) || 0;
    const pz = Number(player?.z) || 18.0;
    const py = Number.isFinite(player?.y) ? player.y : getFloorHeightAt(px, pz) + 1.48;

    // 1. Smoothly drain 3D Toxic-Amber Water Surface & UV drift
    const waterLerp = Math.min(1.0, safeDt * 2.2);
    waterY += (targetWaterY - waterY) * waterLerp;
    const ripple = cisternDrained ? 0.004 : 0.018;
    waterMesh.position.y = waterY + Math.sin(elapsed * 2.3) * ripple;
    if (toxicWaterTex.offset) {
      toxicWaterTex.offset.x = (elapsed * 0.025) % 1;
      toxicWaterTex.offset.y = (elapsed * 0.018) % 1;
    }
    const targetOpacity = cisternDrained ? 0.34 : 0.76;
    toxicWaterMat.opacity += (targetOpacity - toxicWaterMat.opacity) * waterLerp;

    // 2. Retract South Ramp Flood-Barrier Gate smoothly upward/aside when drained
    if (kojimaBoxSecret?.item?.callout) {
      kojimaBoxSecret.item.callout.arHidden = !cisternDrained;
    }
    if (cisternDrained && floodGateOpenAnim < 1) {
      floodGateOpenAnim = Math.min(1, floodGateOpenAnim + safeDt * 1.6);
      floodGateGroup.position.y = -floodGateOpenAnim * 1.25;
      if (floodGateOpenAnim >= 1) {
        floodGateGroup.visible = false;
      }
    }

    // 3. Rotate 3D Brass Sluice Wheels & West Lab Optical Dial smoothly
    const wheelRate = Math.min(1.0, safeDt * 5.5);
    wheelAnim.w1Cur += (wheelAnim.w1Target - wheelAnim.w1Cur) * wheelRate;
    sw1.wheelMesh.rotation.z = -wheelAnim.w1Cur;

    wheelAnim.w2Cur += (wheelAnim.w2Target - wheelAnim.w2Cur) * wheelRate;
    if (wheelAnim.w2Jiggle > 0) {
      wheelAnim.w2Jiggle = Math.max(0, wheelAnim.w2Jiggle - safeDt * 2.8);
    }
    const jiggleOffset = Math.sin(elapsed * 38.0) * 0.14 * wheelAnim.w2Jiggle;
    sw2.wheelMesh.rotation.z = -wheelAnim.w2Cur + jiggleOffset;

    wheelAnim.w3Cur += (wheelAnim.w3Target - wheelAnim.w3Cur) * wheelRate;
    sw3.wheelMesh.rotation.z = -wheelAnim.w3Cur;

    wheelAnim.dialCur += (wheelAnim.dialTarget - wheelAnim.dialCur) * wheelRate;
    molarDialWheel.rotation.z = -wheelAnim.dialCur;

    // 4. Glide Molar Harmonizer Hydrometer Floater & Slide Quarantine Glass Door
    hydrometerY += (hydrometerTargetY - hydrometerY) * Math.min(1.0, safeDt * 3.8);
    hydrometerMesh.position.y = hydrometerY + Math.sin(elapsed * 2.9) * 0.025;
    hydrometerMesh.rotation.y = elapsed * 0.7;

    if (vatHarmonized && quarantineOpenAnim < 1) {
      quarantineOpenAnim = Math.min(1, quarantineOpenAnim + safeDt * 1.45);
      quarantineDoorGroup.position.z = 3.48 + quarantineOpenAnim * 2.32;
    }

    // 5. Twitching Hologram SUBJ-004 Clones inside North Bridge Containment Vat
    for (let i = 0; i < cloneFigures.length; i++) {
      const fig = cloneFigures[i];
      if (!fig.visible) continue;
      if (i === 0) {
        fig.position.y = 0.42 + Math.sin(elapsed * 2.1) * 0.025;
        fig.rotation.y = Math.sin(elapsed * 0.9) * 0.12;
      } else {
        const twitch = Math.sin(elapsed * (15.0 + i * 4.3) + i * 2.1);
        fig.position.x = vatCenterX + cloneHomeX[i] + twitch * 0.026;
        fig.position.y = 0.42 + Math.cos(elapsed * (6.0 + i * 1.7)) * 0.032;
        fig.rotation.y = twitch * 0.22;
      }
    }
    cloneGlitchMat.opacity = 0.56 + 0.26 * Math.abs(Math.sin(elapsed * 11.0));
    cloneVatLight.intensity = cisternDrained
      ? 2.8
      : 2.7 + 0.55 * Math.sin(elapsed * 6.4);

    // 6. Spin Parquet Press Console Brass Gears & Slide Open B4 Lift Doors when Solved
    const gearSpeed = consoleSolved ? 2.4 : 0.45;
    pressGearL.rotation.z = elapsed * gearSpeed;
    pressGearR.rotation.z = -elapsed * gearSpeed;

    if (consoleSolved && liftDoorOpenAnim < 1) {
      liftDoorOpenAnim = Math.min(1, liftDoorOpenAnim + safeDt * 1.4);
      const slide = liftDoorOpenAnim * 1.92;
      liftDoorLeft.position.x = -1.0 - slide;
      liftDoorRight.position.x = 1.0 + slide;
    }

    // Subtle atmospheric pulse on room-bounded lights (intensity only, visible stays true!)
    overlookLight.intensity = 2.55 + 0.12 * Math.sin(elapsed * 2.4);
    southCisternLight.intensity = 2.85 + 0.18 * Math.sin(elapsed * 3.1);
    eastWingLight.intensity = 2.65 + 0.15 * Math.cos(elapsed * 2.7);
    westLabLight.intensity = 2.85 + 0.14 * Math.sin(elapsed * 2.2);
    vaultMainLight.intensity = 2.85 + 0.18 * Math.sin(elapsed * 3.5);
    liftBeaconLight.intensity = consoleSolved
      ? 3.1 + 0.5 * Math.sin(elapsed * 4.0)
      : 1.9 + 0.65 * Math.sin(elapsed * 5.2);

    kit.updateSharedVisuals(elapsed, px, py, pz);
  }

  kit.worldGroup.updateMatrixWorld(true);

  function getTrackerChips(state) {
    const solvedPrimary = Boolean(
      consoleSolved || state?.primaryConsoleSolved || state?.routerSolved || state?.ep3Solved
    );
    const sc = getSolvedSluiceCount();
    return [
      vatHarmonized
        ? { label: "1. EU Units: 7.67% [OK]", status: "done" }
        : { label: "1. EU Units (West)", status: "carrying" },
      cisternDrained
        ? { label: "2. Clones: 935 Rows [OK]", status: "done" }
        : { label: `2. Drain Tank (${sc}/3)`, status: vatHarmonized ? "carrying" : "" },
      solvedPrimary
        ? { label: "3. Parquet [OK]", status: "done" }
        : { label: "3. Parquet Save", status: cisternDrained ? "carrying" : "" },
    ];
  }

  return {
    episode: 3,
    worldGroup: kit.worldGroup,
    startArmed: true,
    initialDarts: 10,
    initialMedGels: 1,
    fogColor: 0x061315,
    fogDensity: 0.016,
    spawnPoint: new THREE.Vector3(0, 1.48, 18.0),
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
    getAmbienceForZone: (zid) => (String(zid || "").includes("lift") ? "elevator" : "cistern"),
    getObjectiveState,
    getTrackerChips,
    handleWorldInteract,
    onPrimaryConsoleSolved,
    setPresetQuality() {},
    update,
  };
}
