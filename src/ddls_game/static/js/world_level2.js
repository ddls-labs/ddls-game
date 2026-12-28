import * as THREE from "../vendor/three.module.min.js";
import {
  build3DGearProp,
  buildSpokedWheelProp,
  buildTrenchcoatTyrantRig,
  createWorldKit,
  makeZoneDescriptor,
} from "./world_shared.js";

/**
 * DEAD LIVES (DDLS) // Episode 02 – "CLOCKWORK ARCHIVE B2: THE BROKEN LOCKDRIVE"
 * Teaches Lesson 2: Reproducible Data Analysis in Python
 *
 * Signature Gameplay & Set-Pieces:
 *  1. Broken 3-Shaft Brass Lockdrive Motor in the Grand Rotunda – requires scavenging &
 *     physically slotting 3 concentric reproducibility parts (Seed-42 Brass Cog, uv.lock
 *     Hardened Sprocket, Container Titanium Flywheel).
 *  2. Tomb Raider Counterweight Foundry (West Wing) – turn the Brass Clutch Wheel to expose
 *     the overhead Red Brass Shear-Pin, then SHOOT the pin across the pit to drop the vault gate!
 *  3. Boiler One-Way Pipe Puzzle (East Wing) – turn 3 physical brass pipe valves to enforce
 *     immutable `data/raw/ -> src/ -> data/processed/` flow and pop open the Flywheel Bell.
 *  4. THE MR. X TRENCHCOAT CORRIDOR SET-PIECE (North Corridor) – a burning barricade blocks
 *     the passage; a 2.35m grey-skinned juggernaut in a black trenchcoat & black fedora shoves
 *     the wreckage aside in real-time 3D, marches toward Leon, and triggers a Kojima/Fares
 *     fourth-wall Reproducibility Spot-Check (with a physical slap & dart fine on wrong answers!).
 *  5. Indiana Jones "Choose Wisely" Gear Vault – decoy rusted `pip freeze` cog physically jams
 *     and sparks on the motor shaft; hardened `uv.lock` sprocket meshes cleanly!
 *  6. Hidden Tomb Raider Cracked Brick Wall (`[F] Kick` / `[E] Breach`) -> 2009 Forensic Relic Vault!
 */

const ZONES = {
  ARRIVAL: makeZoneDescriptor(
    0,
    "ep2_zone_0_arrival",
    "SUB-LEVEL B2 // FREIGHT LANDING & TOOL BENCH",
    "Arrived from B1 Morgue – Step into the Power Hub",
    true
  ),
  ROTUNDA: makeZoneDescriptor(
    1,
    "ep2_zone_1_rotunda",
    "SUB-LEVEL B2 // 3-SHAFT GENERATOR ROTUNDA",
    "Find & Install 3 Missing Reproducibility Drive Parts",
    true
  ),
  WEST_FOUNDRY: makeZoneDescriptor(
    2,
    "ep2_zone_2_foundry",
    "WEST WING // CRYO-GEAR FOUNDRY & SHEAR-PIN PIT",
    "Turn Clutch Wheel & Shoot Red Shear-Pin for Seed-42 Gear",
    true
  ),
  EAST_BOILER: makeZoneDescriptor(
    3,
    "ep2_zone_3_boiler",
    "EAST WING // ONE-WAY PIPELINE BOILER ROOM",
    "Align 3 Brass Valves (raw -> src -> processed) for Container Flywheel",
    true
  ),
  NORTH_CORRIDOR: makeZoneDescriptor(
    4,
    "ep2_zone_4_north",
    "NORTH CORRIDOR // ARCHIVE PASSAGE & LOCKFILE VAULT",
    "Clear the Barricade & Choose the True Lockfile Sprocket",
    true
  ),
  SECRET_VAULT: makeZoneDescriptor(
    5,
    "ep2_zone_5_secret",
    "HIDDEN ALCOVE // 2009 FORENSIC REPLICATION VAULT",
    "Secret Discovery – Baggerly & Coombes Audit Archive",
    true
  ),
  EXTRACTION: makeZoneDescriptor(
    6,
    "ep2_zone_6_lift",
    "BULKHEAD SHAFT // SUB-LEVEL B3 DESCENT LIFT",
    "Pull Lever to Descend to Bio-Waste Cistern B3",
    true
  ),
};

export function buildLevel2World(scene, textures = {}, makeSignTexture = null) {
  const kit = createWorldKit(scene, textures, makeSignTexture, "Level2ClockworkWorld");
  const {
    worldGroup,
    makeMat,
    makeBasicMat,
    makeStdMat,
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
  } = kit;

  // =========================================================================
  // PALETTE & MATERIALS (Warm Brass, Rusted Copper, Brick & Riveted Boiler Steel)
  // =========================================================================
  const stoneFloorMat = makeStdMat({
    map: resolveTex(["cinderblock", "precinctTile"], 7, 7, "#312923", "#1f1915"),
    color: 0xa69484,
    roughness: 0.68,
    metalness: 0.08,
  });
  const metalFloorMat = makeStdMat({
    map: resolveTex(["morgueSteel", "precinctTile"], 5, 5, "#2b2826", "#1a1817"),
    color: 0x9c9288,
    roughness: 0.58,
    metalness: 0.22,
  });
  const brickWallMat = makeMat({
    map: resolveTex(["brickWall", "cinderblock"], 6, 2, "#4d3529", "#2e1f18"),
    color: 0xad8a76,
  });
  const steelWallMat = makeMat({
    map: resolveTex(["morgueSteel", "cinderblock"], 6, 2, "#353941", "#202329"),
    color: 0x9aa4b2,
  });
  const ceilingMat = makeMat({
    map: resolveTex(["ceilingGrid", "cinderblock"], 6, 6, "#241f1c", "#171311"),
    color: 0x7d7268,
  });
  const brassMat = makeStdMat({ color: 0xd97706, roughness: 0.28, metalness: 0.82 });
  const brightGoldMat = makeStdMat({ color: 0xfbbf24, roughness: 0.22, metalness: 0.86 });
  const copperMat = makeStdMat({ color: 0xb45309, roughness: 0.36, metalness: 0.74 });
  const darkIronMat = makeStdMat({ color: 0x272b33, roughness: 0.48, metalness: 0.68 });
  const titaniumMat = makeStdMat({ color: 0x38bdf8, roughness: 0.24, metalness: 0.84 });
  const rustedDecoyMat = makeStdMat({ color: 0x7c2d12, roughness: 0.82, metalness: 0.32 });
  const woodBenchMat = makeMat({
    map: resolveTex(["woodDesk", "wood"], 2, 1, "#4e3624", "#332216"),
    color: 0xb08d71,
  });
  const glassMat = makeStdMat({
    color: 0x67e8f9,
    transparent: true,
    opacity: 0.32,
    roughness: 0.15,
    metalness: 0.1,
    depthWrite: false,
  });
  const crimsonGlowMat = makeBasicMat({ color: 0xef4444 });
  const emeraldGlowMat = makeBasicMat({ color: 0x22c55e });
  const amberGlowMat = makeBasicMat({ color: 0xf59e0b });
  const decalStripeMat = makeBasicMat({
    color: 0xd97706,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
  });

  // Void skybox enclosure (width 92 skipped by box-coplanarity check)
  const skyBox = new THREE.Mesh(
    new THREE.BoxGeometry(92, 46, 92),
    makeBasicMat({ color: 0x080605, side: THREE.BackSide })
  );
  skyBox.position.set(0, 10, -2);
  worldGroup.add(skyBox);

  // =========================================================================
  // CONSTANT SCENE-MOUNTED LIGHTS (Room-Bounded -> Zero Bleed, Zero Recompiles!)
  // =========================================================================
  const ambientLight = new THREE.AmbientLight(0x3a2d24, 0.95);
  const hemiLight = new THREE.HemisphereLight(0xfde68a, 0x292524, 0.92);
  worldGroup.add(ambientLight, hemiLight);

  function addRoomLight(color, intensity, distance, x, y, z) {
    const l = new THREE.PointLight(color, intensity, distance, 1.45);
    l.position.set(x, y, z);
    worldGroup.add(l);
    return l;
  }

  addRoomLight(0xfbbf24, 2.8, 9.5, 0, 3.3, 17.5); // Zone 0 Arrival
  const rotundaMainLight = addRoomLight(0xf59e0b, 3.4, 15.0, 0, 3.9, 5.0); // Zone 1 Rotunda
  const motorStatusLight = addRoomLight(0xef4444, 2.6, 7.5, 0, 2.5, 3.8); // Lockdrive Motor glow
  addRoomLight(0x38bdf8, 3.0, 12.5, -15.0, 3.3, 4.0); // Zone 2 West Foundry
  addRoomLight(0xf97316, 3.0, 12.5, 15.0, 3.3, 2.5); // Zone 3 East Boiler
  const barricadeFireLight = addRoomLight(0xff5500, 3.2, 8.5, 0, 1.8, -9.8); // Zone 4 Burning Barricade
  addRoomLight(0x93c5fd, 2.9, 11.0, 0, 3.4, -18.5); // Zone 4 North Vault
  const secretVaultLight = addRoomLight(0xfacc15, 0.95, 6.5, 12.0, 2.5, 11.2); // Zone 5 Secret warm golden leak -> 3.2 when breached!
  const b3LiftLight = addRoomLight(0x22c55e, 0.0, 6.8, 0, 2.6, -25.0); // Zone 6 B3 Lift (0 until console solved!)

  // =========================================================================
  // ZONE 0 – FREIGHT ELEVATOR LANDING (x: -4.5..4.5, z: 14.0..21.5, y: 0..3.8)
  // =========================================================================
  addBox(9.0, 0.3, 7.5, 0, -0.15, 17.75, metalFloorMat, { name: "z0_floor" });
  addBox(9.0, 0.3, 7.14, 0, 3.95, 17.93, ceilingMat, { name: "z0_ceil" });
  // South back wall (z: 21.5..21.86) + East/West walls (z: 14.36..21.5)
  addBox(9.72, 3.8, 0.36, 0, 1.9, 21.68, steelWallMat, { collide: true });
  addBox(0.36, 3.8, 7.14, -4.68, 1.9, 17.93, steelWallMat, { collide: true });
  addBox(0.36, 3.8, 7.14, 4.68, 1.9, 17.93, steelWallMat, { collide: true });

  addSign(
    4.0,
    0.72,
    0,
    2.55,
    21.42,
    Math.PI,
    "CLINICAL LAB // SUB-LEVEL B2: SERVER & POWER DECK",
    "ARRIVED FROM B1 MORGUE – BULKHEAD LOCKDRIVE OFFLINE",
    { style: "industrial_placard" }
  );

  // Starter Tool Bench (West wall of landing)
  addBox(1.1, 0.84, 2.6, -3.7, 0.42, 17.5, woodBenchMat, { collide: true });
  addPickupAmmo("ep2_ammo_landing", -3.65, 0.84, 18.2, 6);
  addPickupMed("ep2_med_landing", -3.65, 0.84, 16.8, 1);

  // Forensic Clipboard Clue #1 (East bench)
  addBox(1.1, 0.84, 2.2, 3.7, 0.42, 17.5, woodBenchMat, { collide: true });
  const clue1Group = new THREE.Group();
  clue1Group.position.set(3.65, 0.88, 17.5);
  worldGroup.add(clue1Group);
  addBox(0.38, 0.04, 0.48, 0, 0, 0, brassMat, { parent: clue1Group });
  const clue1Callout = attachDiegeticCallout(clue1Group, {
    icon: "clue",
    title: "CHIEF ENGINEER LOG",
    subtitle: "[E] READ CLUE",
    accent: "#fbbf24",
    isClue: true,
    y: 0.5,
  });
  registerInteractable({
    id: "ep2_clue_locks",
    type: "clue",
    title: "SOFTWARE ENG HANDOFF FOR INTERN KEON LENNEDY",
    subtitle: "ROTATION 02: REPRODUCIBLE PYTHON // LESSON 2",
    prompt: "Read Software Engineering Mentor's Note for Keon",
    position: new THREE.Vector3(3.65, 1.0, 17.5),
    mesh: clue1Group,
    callout: clue1Callout,
    stampSlot: 1,
    lines: [
      "<strong>To Intern Keon Lennedy (Software Eng Rotation):</strong> Sorry we evacuated before your 10 AM onboarding! A random seed (<code>seed=42</code>) only reproduces results when exact package hashes (<code>uv.lock</code>) and OS math libraries (Docker <code>ddls-course:2026.10</code>) are frozen underneath it.",
      "<strong>Motor Repair:</strong> Find the <strong>Seed-42 Cog</strong> (West Foundry), the <strong>uv.lock Sprocket</strong> (North Vault – ignore rusted <code>pip freeze</code>!), and the <strong>Container Flywheel</strong> (East Boiler).",
    ],
  });

  // =========================================================================
  // ZONE 1 – GRAND CLOCKWORK ROTUNDA (x: -9.0..9.0, z: -4.0..14.0, y: 0..4.4)
  // =========================================================================
  addBox(18.0, 0.3, 18.0, 0, -0.15, 5.0, stoneFloorMat, { name: "z1_floor" });
  addBox(18.0, 0.3, 18.0, 0, 4.55, 5.0, ceilingMat, { name: "z1_ceil" });
  addFloorDecal(0.22, 7.2, 0, 0.012, 10.0, 0, decalStripeMat);

  // South Rotunda Walls flanking Zone 0 doorway (x: -9..-4.5 and 4.5..9 at z = 14.18)
  addBox(4.5, 4.4, 0.36, -6.75, 2.2, 14.18, brickWallMat, { collide: true });
  addBox(4.5, 4.4, 0.36, 6.75, 2.2, 14.18, brickWallMat, { collide: true });
  addBox(9.0, 0.6, 0.36, 0, 4.1, 14.18, brickWallMat); // Lintel above Zone 0 entry

  // North Rotunda Walls flanking North Corridor doorway (x: -9..-3.2 and 3.2..9 at z = -4.18)
  addBox(5.8, 4.4, 0.36, -6.1, 2.2, -4.18, brickWallMat, { collide: true });
  addBox(5.8, 4.4, 0.36, 6.1, 2.2, -4.18, brickWallMat, { collide: true });
  addBox(6.4, 0.8, 0.36, 0, 4.0, -4.18, brickWallMat);

  // West Rotunda Walls flanking West Foundry doorway (z: -4..2 and 6..14 at x = -9.18)
  addBox(0.36, 4.4, 6.0, -9.18, 2.2, -1.0, brickWallMat, { collide: true });
  addBox(0.36, 4.4, 8.0, -9.18, 2.2, 10.0, brickWallMat, { collide: true });
  addBox(0.36, 0.9, 4.0, -9.18, 3.95, 4.0, brickWallMat);
  addSign(
    2.6,
    0.52,
    -8.92,
    3.1,
    4.0,
    Math.PI * 0.5,
    "← WEST FOUNDRY",
    "SEED-42 DETERMINISM GEAR",
    { style: "brass_plate" }
  );

  // East Rotunda Walls flanking East Boiler doorway (z: 0..4) AND Secret Cracked Wall opening (z: 10.0..12.4)!
  addBox(0.36, 4.4, 4.0, 9.18, 2.2, -2.0, brickWallMat, { collide: true });
  addBox(0.36, 4.4, 6.0, 9.18, 2.2, 7.0, brickWallMat, { collide: true });
  addBox(0.36, 4.4, 1.6, 9.18, 2.2, 13.2, brickWallMat, { collide: true });
  addBox(0.36, 0.9, 4.0, 9.18, 3.95, 2.0, brickWallMat); // Boiler doorway lintel
  addBox(0.36, 1.4, 2.4, 9.18, 3.7, 11.2, brickWallMat); // Secret wall lintel (y: 3.0..4.4)
  addSign(
    2.6,
    0.52,
    8.92,
    3.1,
    2.0,
    -Math.PI * 0.5,
    "EAST BOILER →",
    "ONE-WAY PIPELINE FLYWHEEL",
    { style: "brass_plate" }
  );
  addSign(
    3.4,
    0.56,
    0,
    3.15,
    -3.92,
    0,
    "↑ NORTH ARCHIVE & VAULT",
    "UV.LOCK SPROCKET & B3 DESCENT",
    { style: "wood_header" }
  );

  // =========================================================================
  // ZONE 5 – HIDDEN TOMB RAIDER CRACKED-WALL SECRET VAULT (x: 9.36..14.8, z: 9.0..13.4)
  // =========================================================================
  addBox(5.44, 0.3, 4.4, 12.08, -0.15, 11.2, metalFloorMat, { name: "z5_secret_floor" });
  addBox(5.44, 0.3, 4.4, 12.08, 3.35, 11.2, ceilingMat, { name: "z5_secret_ceil" });
  addBox(5.44, 3.2, 0.36, 12.08, 1.6, 8.82, steelWallMat, { collide: true });
  addBox(5.44, 3.2, 0.36, 12.08, 1.6, 13.58, steelWallMat, { collide: true });
  addBox(0.36, 3.2, 4.4, 14.98, 1.6, 11.2, steelWallMat, { collide: true });

  let secretFound = false;
  addBreakableSecret({
    id: "ep2_secret_brick_wall",
    kind: "wall",
    facing: "-x",
    x: 9.18,
    y: 0,
    z: 11.2,
    w: 0.34,
    h: 2.94,
    d: 2.32,
    title: "SEALED SECRET ARCHIVE DOOR",
    prompt: "Kick Secret Barricade",
    onBreached: () => {
      secretFound = true;
      secretVaultLight.intensity = 3.2;
    },
  });

  addBox(1.1, 0.86, 2.2, 13.8, 0.43, 11.2, woodBenchMat, { collide: true });
  addSign(
    2.6,
    0.68,
    14.72,
    2.1,
    11.2,
    -Math.PI * 0.5,
    "2009 DUKE FORENSIC AUDIT",
    "1,500 HRS: OFF-BY-1 GENE SHIFT & INVERTED LABELS",
    { style: "paper_memo", frameless: true }
  );
  addGoldenRelic(
    "ep2_relic_baggerly",
    13.75,
    0.86,
    11.2,
    "2009 FORENSIC PROVENANCE RELIC",
    [
      "<strong>Baggerly &amp; Coombes (2009):</strong> Unrecorded manual spreadsheet edits, an off-by-one gene row shift, and reversed labels forced 3 cancer trials to shut down.",
      "<strong>Golden Rule:</strong> Block clinical sign-off until a clean checkout from immutable <code>data/raw/</code> + <code>uv.lock</code> reproduces every number identically!",
    ],
    4,
    true
  );
  addPickupAmmo("ep2_secret_ammo", 13.75, 0.86, 12.05, 6);

  // =========================================================================
  // CENTERPIECE: THE BROKEN 3-SHAFT BRASS LOCKDRIVE MOTOR (x = 0, z = 4.2)
  // =========================================================================
  const inventoryGears = new Set(); // "seed42" | "uvlock" | "pipfreeze_decoy" | "container"
  const installedGears = {
    seed42: false,
    uvlock: false,
    container: false,
  };
  let consoleSolved = false;

  // Raised machinery plinth + iron housing + brass columns & empty gear rings!
  addBox(3.8, 0.36, 2.6, 0, 0.18, 4.2, darkIronMat, { collide: true, name: "lockdrive_plinth" });
  addBox(2.8, 2.1, 0.72, 0, 1.41, 4.0, darkIronMat, { collide: true, name: "lockdrive_housing" });
  // Brass side columns & overhead steam manifold framing the housing (strictly outside x: ±1.40, y: 2.46)
  addBox(0.24, 2.28, 0.82, -1.54, 1.50, 4.0, brassMat);
  addBox(0.24, 2.28, 0.82, 1.54, 1.50, 4.0, brassMat);
  addBox(3.36, 0.18, 0.84, 0, 2.73, 4.0, copperMat);

  // 3 Protruding Drive Axles + Empty Brass Target Rings on front (+Z) face of Lockdrive Housing
  const shaftPositions = [
    { key: "seed42", x: -0.95, y: 1.48, color: 0xfbbf24, radius: 0.26 },
    { key: "uvlock", x: 0.0, y: 1.48, color: 0x34d399, radius: 0.29 },
    { key: "container", x: 0.95, y: 1.48, color: 0x38bdf8, radius: 0.31 },
  ];

  const mountedGearMeshes = {};
  const shaftLights = {};
  for (const sp of shaftPositions) {
    const socketRing = new THREE.Mesh(
      new THREE.TorusGeometry(sp.radius + 0.05, 0.022, 6, 16),
      copperMat
    );
    socketRing.position.set(sp.x, sp.y, 4.41);
    worldGroup.add(socketRing);

    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.28, 10), brassMat);
    axle.rotation.x = Math.PI * 0.5;
    axle.position.set(sp.x, sp.y, 4.50);
    worldGroup.add(axle);

    const indicatorMat = makeBasicMat({ color: 0xef4444 });
    const ind = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.04), indicatorMat);
    ind.position.set(sp.x, 2.22, 4.39);
    worldGroup.add(ind);
    shaftLights[sp.key] = indicatorMat;

    const gearMesh = build3DGearProp(makeStdMat, {
      radius: sp.radius,
      color: sp.color,
      hubColor: 0xfef08a,
    });
    gearMesh.position.set(sp.x, sp.y, sp.key === "uvlock" ? 4.578 : 4.556);
    gearMesh.visible = false;
    worldGroup.add(gearMesh);
    kit.prewarmObjects.push(gearMesh);
    mountedGearMeshes[sp.key] = gearMesh;
  }

  const motorSign = addSign(
    2.7,
    0.48,
    0,
    3.12,
    4.0,
    0,
    "REPRODUCIBILITY LOCKDRIVE (0/3)",
    "MISSING: SEED-42 · UV.LOCK · CONTAINER",
    { style: "brass_engraved" }
  );

  const motorAnchor = new THREE.Group();
  motorAnchor.position.set(0, 1.45, 4.65);
  worldGroup.add(motorAnchor);
  const motorCallout = attachDiegeticCallout(motorAnchor, {
    icon: "gear",
    title: "LOCKDRIVE MOTOR (0/3)",
    subtitle: "[E] INSTALL GEARS",
    bg: "rgba(28, 16, 6, 0.94)",
    accent: "#fbbf24",
    fg: "#fef3c7",
    y: 0.62,
    scaleW: 1.18,
  });

  const motorInteractable = registerInteractable({
    id: "ep2_lockdrive_motor",
    type: "lockdrive_motor",
    title: "3-Shaft Reproducibility Lockdrive",
    prompt: "Inspect / Install Gears on Lockdrive Motor (0/3)",
    position: new THREE.Vector3(0, 1.35, 4.85),
    mesh: motorAnchor,
    callout: motorCallout,
    radius: 2.75,
  });

  // Provenance & Lossless ALT Governor Console right beside the Lockdrive Motor (x = 2.45, z = 4.2)
  addBox(1.05, 1.05, 0.85, 2.55, 0.525, 4.2, darkIronMat, { collide: true });
  const crtScreenMat = makeBasicMat({ color: 0x475569 });
  addBox(0.76, 0.54, 0.52, 2.55, 1.32, 4.2, darkIronMat);
  addBox(0.64, 0.40, 0.04, 2.55, 1.34, 4.49, crtScreenMat);
  const crtAnchor = new THREE.Group();
  crtAnchor.position.set(2.55, 1.55, 4.45);
  worldGroup.add(crtAnchor);
  const crtCallout = attachDiegeticCallout(crtAnchor, {
    icon: "clue",
    title: "GOVERNOR CONSOLE",
    subtitle: "NEEDS 3/3 GEARS",
    bg: "rgba(15, 23, 42, 0.92)",
    accent: "#94a3b8",
    fg: "#e2e8f0",
    y: 0.52,
  });
  const governorTerminal = registerInteractable({
    id: "ep2_terminal",
    type: "terminal",
    title: "Lockdrive Provenance & Lossless ALT Console",
    prompt: "Operate Lockdrive Governor Console (Install 3 Gears First)",
    position: new THREE.Vector3(2.55, 1.25, 4.48),
    facingNormal: { x: 0, z: 1 },
    strictScreenView: true,
    mesh: crtAnchor,
    callout: crtCallout,
    radius: 2.5,
  });

  // =========================================================================
  // ZONE 2 – WEST CRYO-GEAR FOUNDRY: CLUTCH WHEEL + SHOOTABLE SHEAR-PIN!
  // (x: -21.0..-9.36, z: -2.0..10.0, y: 0..3.8)
  // =========================================================================
  addBox(11.64, 0.3, 12.0, -15.18, -0.15, 4.0, metalFloorMat, { name: "z2_floor" });
  addBox(11.64, 0.3, 12.0, -15.18, 3.95, 4.0, ceilingMat, { name: "z2_ceil" });
  addBox(11.64, 3.8, 0.36, -15.18, 1.9, 10.18, steelWallMat, { collide: true });
  addBox(11.64, 3.8, 0.36, -15.18, 1.9, -2.18, steelWallMat, { collide: true });
  addBox(0.36, 3.8, 12.72, -21.18, 1.9, 4.0, steelWallMat, { collide: true });

  addCryoBarrel("ep2_cryo_west", -14.2, 0, 2.2);

  // Iron Cage Portcullis on North-West corner (x: -18.5, z: -0.2) guarding Gear #1 (`SEED-42 BRASS COG`)
  const portcullisGroup = new THREE.Group();
  portcullisGroup.position.set(-18.5, 0, 1.2);
  worldGroup.add(portcullisGroup);
  for (let bx = -1.1; bx <= 1.1; bx += 0.44) {
    addBox(0.09, 2.46, 0.09, bx, 1.23, 0, darkIronMat, { parent: portcullisGroup });
  }
  addBox(2.5, 0.14, 0.14, 0, 2.53, 0, brassMat, { parent: portcullisGroup });
  const portcullisCol = addCollider(-19.8, -17.2, 0, 2.6, 1.0, 1.4, "ep2_portcullis_col", true);
  // Side cage walls (x = -17.15, z: -2.0..1.2)
  addBox(0.24, 2.7, 3.0, -17.15, 1.35, -0.5, darkIronMat, { collide: true });

  let clutchAligned = false;
  let portcullisOpen = false;
  let portcullisAnim = 0;

  // Pedestal inside cage holding GEAR #1: SEED-42 BRASS COG (always visible spinning inside cage!)
  addBox(0.9, 0.92, 0.9, -18.6, 0.46, -0.8, darkIronMat, { collide: true });
  const gear1Prop = new THREE.Group();
  gear1Prop.position.set(-18.6, 1.38, -0.8);
  gear1Prop.add(build3DGearProp(makeStdMat, { radius: 0.38, color: 0xfbbf24, hubColor: 0xfef9c3 }));
  worldGroup.add(gear1Prop);
  const gear1Callout = attachDiegeticCallout(gear1Prop, {
    icon: "gear",
    title: "GEAR 1: SEED=42 COG",
    subtitle: "LOCKED IN IRON CAGE",
    accent: "#fbbf24",
    ringColor: 0xfbbf24,
    ringY: -0.44,
    y: 0.62,
  });
  const gear1Pickup = registerInteractable({
    id: "ep2_gear_seed42",
    type: "pickup_gear",
    gearKind: "seed42",
    title: "Gear 1/3: Seed = 42 Randomness Cog",
    prompt: "Take Gear 1/3: Seed = 42 Randomness Cog",
    position: new THREE.Vector3(-18.6, 1.38, -0.8),
    mesh: gear1Prop,
    pickupVisual: gear1Prop,
    callout: gear1Callout,
    enabled: false,
    alwaysVisibleBeforeCollect: true,
    radius: 2.35,
    visorReadout: {
      title: "GEAR 1 OF 3 // SEED = 42 COG",
      badge: "REPRODUCIBILITY LOCK #1",
      status: "Freezes random coin flips & patient splits so every run picks the exact same IDs.",
      lines: [
        "Turn the Foundry Clutch Wheel and shoot the Red Shear-Pin above the cage to lift the bars!",
      ],
    },
  });

  // Shootable Overhead Counterweight Shear-Pin above cage (x: -18.5, y: 2.75, z: 1.45)
  const foundryShearPin = addShootableLock({
    id: "ep2_foundry_shearpin",
    x: -18.5,
    y: 2.82,
    z: 1.45,
    title: "CAGE COUNTERWEIGHT PIN",
    badgeLine1: "[!] SHOOT SHEAR-PIN",
    badgeLine2: "LIFTS SEED-42 VAULT GRATE",
    reticleLabel: "SHOOT: BREAK SHEAR PIN",
    enabled: false,
    onBroken: () => {
      portcullisOpen = true;
      portcullisCol.enabled = false;
      gear1Pickup.enabled = true;
      gear1Pickup.active = true;
      gear1Callout.updateLabel({
        icon: "gear",
        title: "GEAR 1: SEED=42 COG",
        subtitle: "[E] TAKE GEAR 1/3",
        accent: "#4ade80",
      });
    },
  });

  // Brass Clutch Wheel on South-West Foundry Stand (x = -14.8, z = 7.4) – exposes the Shear-Pin!
  addBox(0.7, 1.05, 0.7, -14.8, 0.525, 7.4, darkIronMat, { collide: true });
  const clutchWheelMesh = buildSpokedWheelProp(makeStdMat, { radius: 0.38, color: 0xf59e0b });
  clutchWheelMesh.position.set(-14.8, 1.12, 6.98);
  worldGroup.add(clutchWheelMesh);
  const clutchAnchor = new THREE.Group();
  clutchAnchor.position.set(-14.8, 1.15, 7.0);
  worldGroup.add(clutchAnchor);
  const clutchCallout = attachDiegeticCallout(clutchAnchor, {
    icon: "wheel",
    title: "FOUNDRY CLUTCH WHEEL",
    subtitle: "[E] EXPOSE SHEAR-PIN",
    accent: "#38bdf8",
    y: 0.58,
  });
  registerInteractable({
    id: "ep2_clutch_wheel",
    type: "puzzle_wheel",
    title: "Foundry Sampler Synchronizer (Seed = 42)",
    prompt: "Synchronize Audit Sampler Wheel (Lock Seed = 42)",
    position: new THREE.Vector3(-14.8, 1.15, 6.9),
    mesh: clutchAnchor,
    callout: clutchCallout,
    radius: 2.45,
  });
  addSign(
    3.2,
    0.58,
    -14.8,
    2.55,
    9.92,
    Math.PI,
    "FOUNDRY SAMPLER MECHANISM",
    "1. LOCK SEED=42 SAMPLER  ·  2. SHOOT RED SHEAR-PIN",
    { style: "industrial_placard" }
  );

  // =========================================================================
  // ZONE 3 – EAST BOILER ROOM: 3 ONE-WAY PIPELINE VALVES (x: 9.36..21.0, z: -3.0..8.0)
  // =========================================================================
  addBox(11.64, 0.3, 11.0, 15.18, -0.15, 2.5, metalFloorMat, { name: "z3_floor" });
  addBox(11.64, 0.3, 11.0, 15.18, 3.95, 2.5, ceilingMat, { name: "z3_ceil" });
  addBox(11.64, 3.8, 0.36, 15.18, 1.9, 8.18, steelWallMat, { collide: true });
  addBox(11.64, 3.8, 0.36, 15.18, 1.9, -3.18, steelWallMat, { collide: true });
  addBox(0.36, 3.8, 11.72, 21.18, 1.9, 2.5, steelWallMat, { collide: true });

  addSign(
    4.4,
    0.62,
    20.92,
    3.22,
    2.5,
    -Math.PI * 0.5,
    "ONE-WAY PIPELINE DATA HYGIENE",
    "1: LOCK RAW CSVs  →  2: HIDE .ENV SECRETS  →  3: STRIP NOTEBOOKS",
    { style: "clinical_chart" }
  );

  // Overhead East-Wall Boiler Intake Manifold Header Tank (z: -0.95..5.95 at y = 2.32, feeding all 3 red drop-pipes!)
  const headerTank = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 6.9, 14), darkIronMat);
  headerTank.rotation.x = Math.PI * 0.5;
  headerTank.position.set(20.52, 2.32, 2.5);
  worldGroup.add(headerTank);

  for (const capZ of [-0.96, 5.96]) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.268, 0.268, 0.09, 14), brassMat);
    cap.rotation.x = Math.PI * 0.5;
    cap.position.set(20.52, 2.32, capZ);
    worldGroup.add(cap);
  }
  for (const bandZ of [1.05, 3.95]) {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.256, 0.256, 0.08, 14), brassMat);
    band.rotation.x = Math.PI * 0.5;
    band.position.set(20.52, 2.32, bandZ);
    worldGroup.add(band);
    addBox(0.38, 0.26, 0.24, 20.79, 2.32, bandZ, darkIronMat);
  }

  const signBuilderFn = typeof makeSignTexture === "function" ? makeSignTexture : null;

  // 3 Physical Brass Pipe Valves along East Wall – each teaches 1 concrete Lesson 2 project-hygiene rule!
  const valveSpecs = [
    {
      id: "ep2_valve_raw",
      z: 5.4,
      label: "PIPE 1: RAW HOSPITAL CSVs",
      modalTitle: "Where should the cleaning script write its output table?",
      problemHtml: "",
      options: [
        {
          title: 'df.to_csv("data/raw/visits.csv", index=False)',
          sub: "Write cleaned rows back into data/raw/",
          correct: false,
          feedback: "Never overwrite raw source files – once mutated, original audit evidence is lost.",
        },
        {
          title: 'df.to_parquet("data/processed/clean.parquet")',
          sub: "Write cleaned output into data/processed/",
          correct: true,
          feedback: "data/raw/ stays strictly read-only; derived tables go into data/processed/.",
        },
      ],
      badText: "BACKFLOW: OVERWRITING RAW CSV!",
      goodText: "✓ READ-ONLY RAW → PROCESSED/",
    },
    {
      id: "ep2_valve_src",
      z: 2.5,
      label: "PIPE 2: PATHS & CREDENTIALS",
      modalTitle: "How should src/pipeline.py load files and DB credentials?",
      problemHtml: "",
      options: [
        {
          title: 'read_csv("/Users/keon/visits.csv")  # + hardcoded key',
          sub: "Personal laptop path & inline password in code",
          correct: false,
          feedback: "Personal /Users/... paths fail on CI/teammates' machines, and inline keys leak in Git.",
        },
        {
          title: 'read_csv(ROOT / "data/raw/visits.csv")  # + os.environ',
          sub: "Repo-relative pathlib path & environment variable",
          correct: true,
          feedback: "Project-relative paths run anywhere, and secrets stay in a git-ignored .env file.",
        },
      ],
      badText: "LEAK: HARDCODED PATH & .ENV!",
      goodText: "✓ RELATIVE PATHS + .ENV SAFE",
    },
    {
      id: "ep2_valve_out",
      z: -0.4,
      label: "PIPE 3: JUPYTER NOTEBOOKS",
      modalTitle: "Which pre-commit setup keeps patient outputs out of Git?",
      problemHtml: "",
      options: [
        {
          title: "git add notebooks/*.ipynb && git commit --no-verify",
          sub: "Commit rendered cell tables & plots directly",
          correct: false,
          feedback: "Saved .ipynb cell outputs embed private patient rows and huge base64 plots into Git history.",
        },
        {
          title: "nbstripout notebooks/*.ipynb && pytest tests/",
          sub: "Strip cell outputs and run unit tests before commit",
          correct: true,
          feedback: "nbstripout keeps private patient outputs out of Git while pytest guards code logic.",
        },
      ],
      badText: "LEAK: PATIENT CHARTS IN GIT!",
      goodText: "✓ NBSTRIPOUT CLEAN GIT FLOW",
    },
  ];

  const boilerValves = [];
  let flywheelUnlocked = false;
  let glassBellAnim = 0;

  for (let i = 0; i < valveSpecs.length; i++) {
    const vs = valveSpecs[i];
    const pipeMat = makeBasicMat({ color: 0xef4444 });

    // 1. Overhead branch from Boiler Header Manifold (x = 20.28, y = 2.32) -> smooth 90° curve -> straight down into TOP of Valve Housing (x = 19.40, y = 1.00)
    const headerNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.138, 0.138, 0.09, 12), copperMat);
    headerNozzle.rotation.z = Math.PI * 0.5;
    headerNozzle.position.set(20.26, 2.32, vs.z);
    worldGroup.add(headerNozzle);

    const topFeed = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.7, 10), pipeMat);
    topFeed.rotation.z = Math.PI * 0.5;
    topFeed.position.set(19.93, 2.32, vs.z);
    worldGroup.add(topFeed);

    const topBend = new THREE.Mesh(
      new THREE.TorusGeometry(0.18, 0.085, 10, 14, Math.PI * 0.5),
      pipeMat
    );
    topBend.rotation.z = Math.PI * 0.5;
    topBend.position.set(19.58, 2.14, vs.z);
    worldGroup.add(topBend);

    const dropPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 1.14, 10), pipeMat);
    dropPipe.position.set(19.4, 1.57, vs.z);
    worldGroup.add(dropPipe);

    const valveTopFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 12), copperMat);
    valveTopFlange.position.set(19.4, 1.04, vs.z);
    worldGroup.add(valveTopFlange);

    // 2. Front Valve Outlet Collar (x = 19.09, y = 0.24) + Floor Pipe Saddle (x = 17.0)
    const valveOutFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.138, 0.138, 0.08, 12), copperMat);
    valveOutFlange.rotation.z = Math.PI * 0.5;
    valveOutFlange.position.set(19.09, 0.24, vs.z);
    worldGroup.add(valveOutFlange);
    addBox(0.18, 0.19, 0.26, 17.0, 0.085, vs.z, darkIronMat);

    // 3. Continuous pressurized pipe run from Valve Housing directly into Central Glass Bell Plinth (14.5, 0, 2.5)!
    if (Math.abs(vs.z - 2.5) < 0.1) {
      // Center line (z = 2.5): straight run from valve front (x = 19.09) into East face of center plinth (x = 15.10)
      const midRun = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 3.99, 10), pipeMat);
      midRun.rotation.z = Math.PI * 0.5;
      midRun.position.set(17.095, 0.24, 2.5);
      worldGroup.add(midRun);

      const plinthFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 12), copperMat);
      plinthFlange.rotation.z = Math.PI * 0.5;
      plinthFlange.position.set(15.13, 0.24, 2.5);
      worldGroup.add(plinthFlange);
    } else {
      // Outer lines (z = 5.4 South and z = -0.4 North): straight X run -> seamless curved 90° Torus elbow -> straight Z run into plinth!
      const isSouth = vs.z > 2.5;
      const xRun = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 4.31, 10), pipeMat);
      xRun.rotation.z = Math.PI * 0.5;
      xRun.position.set(16.935, 0.24, vs.z);
      worldGroup.add(xRun);

      const floorBend = new THREE.Mesh(
        new THREE.TorusGeometry(0.28, 0.085, 10, 14, Math.PI * 0.5),
        pipeMat
      );
      if (isSouth) {
        floorBend.rotation.set(Math.PI * 0.5, -Math.PI * 0.5, 0, "YXZ");
        floorBend.position.set(14.78, 0.24, 5.12);
      } else {
        floorBend.rotation.set(Math.PI * 0.5, Math.PI, 0, "YXZ");
        floorBend.position.set(14.78, 0.24, -0.12);
      }
      worldGroup.add(floorBend);

      const ringX = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.118, 0.06, 12), copperMat);
      ringX.rotation.z = Math.PI * 0.5;
      ringX.position.set(14.79, 0.24, vs.z);
      worldGroup.add(ringX);

      const zTurnEnd = isSouth ? 5.12 : -0.12;
      const ringZ = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.118, 0.06, 12), copperMat);
      ringZ.rotation.x = Math.PI * 0.5;
      ringZ.position.set(14.5, 0.24, isSouth ? zTurnEnd - 0.01 : zTurnEnd + 0.01);
      worldGroup.add(ringZ);

      const zPlinthFace = isSouth ? 3.1 : 1.9;
      const zSpan = Math.abs(zTurnEnd - zPlinthFace);
      const zMid = (zTurnEnd + zPlinthFace) * 0.5;
      const zRun = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, zSpan, 10), pipeMat);
      zRun.rotation.x = Math.PI * 0.5;
      zRun.position.set(14.5, 0.24, zMid);
      worldGroup.add(zRun);

      const plinthFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 12), copperMat);
      plinthFlange.rotation.x = Math.PI * 0.5;
      plinthFlange.position.set(14.5, 0.24, isSouth ? 3.13 : 1.87);
      worldGroup.add(plinthFlange);
    }

    addBox(0.55, 1.0, 0.55, 19.4, 0.5, vs.z, copperMat, { collide: true });
    const wheelMesh = buildSpokedWheelProp(makeStdMat, { radius: 0.36, color: 0xd97706 });
    wheelMesh.rotation.y = -Math.PI * 0.5;
    wheelMesh.position.set(19.05, 1.05, vs.z);
    worldGroup.add(wheelMesh);

    const vAnchor = new THREE.Group();
    vAnchor.position.set(19.05, 1.1, vs.z);
    worldGroup.add(vAnchor);
    const vCallout = attachDiegeticCallout(vAnchor, {
      icon: "valve",
      title: vs.label,
      subtitle: "[E] FIX PIPE",
      accent: "#f97316",
      y: 0.56,
    });

    const vObj = {
      ...vs,
      index: i,
      open: false,
      targetRot: 0,
      wheelMesh,
      pipeMat,
      vCallout,
    };
    boilerValves.push(vObj);

    registerInteractable({
      id: vs.id,
      type: "boiler_valve",
      title: vs.label,
      prompt: `Inspect & Fix ${vs.label}`,
      position: new THREE.Vector3(18.9, 1.1, vs.z),
      mesh: vAnchor,
      callout: vCallout,
      radius: 2.35,
      visorReadout: {
        title: vs.label,
        badge: `PIPELINE VALVE ${i + 1} OF 3`,
        status: vs.badText,
        lines: [
          "Press [E] to switch this pipeline stage from bad practice (red backflow) to safe one-way flow (green)!",
        ],
      },
    });
  }

  // Center of Boiler Room (x = 14.5, z = 2.5): Glass Pressure Bell holding GEAR #3: CONTAINER FLYWHEEL (always visible!)
  addBox(1.2, 0.92, 1.2, 14.5, 0.46, 2.5, darkIronMat, { collide: true });
  const glassBellMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 1.14, 14), glassMat);
  glassBellMesh.position.set(14.5, 1.49, 2.5);
  worldGroup.add(glassBellMesh);

  const gear3Prop = new THREE.Group();
  gear3Prop.position.set(14.5, 1.4, 2.5);
  gear3Prop.add(build3DGearProp(makeStdMat, { radius: 0.4, color: 0x38bdf8, hubColor: 0xe0f2fe }));
  worldGroup.add(gear3Prop);
  const gear3Callout = attachDiegeticCallout(gear3Prop, {
    icon: "gear",
    title: "GEAR 3: DOCKER FLYWHEEL",
    subtitle: "FIX 3 RED PIPES FIRST",
    accent: "#38bdf8",
    ringColor: 0x38bdf8,
    ringY: -0.46,
    y: 0.78,
  });
  const gear3Pickup = registerInteractable({
    id: "ep2_gear_container",
    type: "pickup_gear",
    gearKind: "container",
    title: "Gear 3/3: Docker Container Flywheel",
    prompt: "Take Gear 3/3: Docker Container Flywheel",
    position: new THREE.Vector3(14.5, 1.4, 2.5),
    mesh: gear3Prop,
    pickupVisual: gear3Prop,
    callout: gear3Callout,
    enabled: false,
    alwaysVisibleBeforeCollect: true,
    radius: 2.4,
    visorReadout: {
      title: "GEAR 3 OF 3 // DOCKER CONTAINER FLYWHEEL",
      badge: "REPRODUCIBILITY LOCK #3",
      status: "Freezes the Linux OS & math libraries underneath Python (ddls-course:2026.10).",
      lines: [
        "Locked under glass pressure bell – fix the 3 red pipeline valves along the East wall to lift the glass!",
      ],
    },
  });

  // =========================================================================
  // ZONE 4 – NORTH ARCHIVE CORRIDOR (MR. X SET-PIECE!) & CLEAN-ROOM GEAR VAULT
  // Corridor: x: -3.2..3.2, z: -4.0..-15.0 | Vault: x: -6.2..6.2, z: -15.0..-22.0
  // =========================================================================
  addBox(6.4, 0.3, 11.0, 0, -0.15, -9.5, stoneFloorMat, { name: "z4_corr_floor" });
  addBox(6.4, 0.3, 10.64, 0, 3.95, -9.68, ceilingMat, { name: "z4_corr_ceil" });
  addBox(0.36, 3.8, 10.64, -3.38, 1.9, -9.68, brickWallMat, { collide: true });
  addBox(0.36, 3.8, 10.64, 3.38, 1.9, -9.68, brickWallMat, { collide: true });

  // Clean-Room Vault Room (x: -6.2..6.2, z: -15.0..-22.0)
  addBox(12.4, 0.3, 7.0, 0, -0.15, -18.5, metalFloorMat, { name: "z4_vault_floor" });
  addBox(12.4, 0.3, 7.0, 0, 3.95, -18.5, ceilingMat, { name: "z4_vault_ceil" });
  addBox(3.0, 3.8, 0.36, -4.7, 1.9, -15.18, steelWallMat, { collide: true });
  addBox(3.0, 3.8, 0.36, 4.7, 1.9, -15.18, steelWallMat, { collide: true });
  // Non-overlapping doorway lintel framing the North Vault entrance (y: 3.04..3.78, x: -3.18..3.18)
  addBox(6.36, 0.74, 0.34, 0, 3.41, -15.18, steelWallMat, { name: "z4_vault_entry_lintel" });
  addBox(0.36, 3.8, 7.0, -6.38, 1.9, -18.5, steelWallMat, { collide: true });
  addBox(0.36, 3.8, 7.0, 6.38, 1.9, -18.5, steelWallMat, { collide: true });

  // North Vault Walls flanking B3 Extraction Bulkhead Doorway (x: -6.2..-2.2 and 2.2..6.2 at z = -22.18)
  addBox(4.0, 3.8, 0.36, -4.2, 1.9, -22.18, steelWallMat, { collide: true });
  addBox(4.0, 3.8, 0.36, 4.2, 1.9, -22.18, steelWallMat, { collide: true });
  addBox(4.4, 0.8, 0.36, 0, 3.4, -22.18, steelWallMat);

  // Burning Wreckage Barricade blocking North Corridor at z = -9.8!
  const barricadeGroup = new THREE.Group();
  barricadeGroup.position.set(0, 0, -9.8);
  worldGroup.add(barricadeGroup);
  addBox(3.6, 1.15, 0.9, 0, 0.575, 0, darkIronMat, { parent: barricadeGroup });
  addBox(1.8, 0.55, 0.65, -0.5, 1.44, 0.05, copperMat, { parent: barricadeGroup, rotZ: 0.14 });
  addBox(0.95, 0.18, 0.45, 0.7, 1.26, 0, amberGlowMat, { parent: barricadeGroup });
  const barricadeCol = addCollider(-3.2, 3.2, 0, 2.5, -10.4, -9.2, "ep2_mrx_barricade", true);

  // THE 2.35-METER TRENCHCOAT STALKER ("MR. X-04") RIG!
  const mrXRig = buildTrenchcoatTyrantRig(makeMat, makeBasicMat, makeStdMat);
  mrXRig.group.position.set(0, 0, -13.6);
  mrXRig.group.rotation.y = 0; // Facing +Z toward Leon!
  worldGroup.add(mrXRig.group);

  // State machine for Mr. X Corridor Set-Piece:
  // "waiting" -> "shoving" (0..1.35s) -> "marching" (1.35..2.85s) -> "auditing" -> "resolved"
  let mrXState = "waiting";
  let mrXTimer = 0;
  let mrXStompAccum = 0;
  let mrXSlapAnim = 0;
  let mrXTipHatAnim = 0;

  // Post-audit polite bouncer inspectable plaque when Mr. X steps aside!
  const mrXBouncerSpot = new THREE.Group();
  mrXBouncerSpot.position.set(2.35, 1.3, -11.4);
  mrXBouncerSpot.visible = false;
  worldGroup.add(mrXBouncerSpot);
  kit.prewarmObjects.push(mrXBouncerSpot);
  const mrXCallout = attachDiegeticCallout(mrXBouncerSpot, {
    icon: "checked",
    title: "AUDITOR MR. X-04",
    subtitle: "[E] TALK",
    bg: "rgba(12, 16, 24, 0.94)",
    accent: "#4ade80",
    fg: "#f8fafc",
    y: 1.35,
  });
  const mrXTalkItem = registerInteractable({
    id: "ep2_mrx_npc",
    type: "clue",
    title: "COMPLIANCE TYRANT MR. X-04 (OFF DUTY)",
    subtitle: "FOURTH-WALL AUDIT PASSED",
    prompt: "Talk to Compliance Auditor Mr. X-04",
    position: new THREE.Vector3(2.35, 1.3, -11.4),
    mesh: mrXBouncerSpot,
    callout: mrXCallout,
    enabled: false,
    radius: 2.5,
    lines: [
      "<strong>Mr. X-04 adjusts his black fedora:</strong> <em>“Chasing rookies through hallways is terrible cardio. Auditing <code>uv.lock</code> hashes pays overtime AND dental.”</em>",
      "<strong>Vault Tip:</strong> Ahead sit two gears – ignore the rusted <code>pip freeze</code> dump and grab the cross-platform <strong><code>uv.lock</code> Hardened Sprocket</strong>!",
    ],
  });

  // Framed Doorway Header Sign mounted cleanly on the Vault Entry Lintel (zero floating banner, zero duplicate back-wall plaques!)
  addSign(
    3.2,
    0.48,
    0,
    3.41,
    -14.94,
    0,
    "LOCKFILE VAULT – CHOOSE WISELY",
    "ONE SPROCKET FITS ALL OS · ONE JAMS THE MOTOR",
    { style: "brass_engraved", thin: true }
  );

  // Left Pedestal: Decoy Rusted `pip freeze > requirements.txt` Cog (zero back-wall sign duplication!)
  addBox(1.0, 0.92, 1.0, -2.5, 0.46, -19.2, darkIronMat, { collide: true });
  const decoyGearProp = new THREE.Group();
  decoyGearProp.position.set(-2.5, 1.38, -19.2);
  decoyGearProp.add(
    build3DGearProp(makeStdMat, {
      radius: 0.38,
      color: 0xc2410c,
      hubColor: 0xfb923c,
      roughness: 0.78,
      emissiveIntensity: 0.2,
    })
  );
  worldGroup.add(decoyGearProp);
  const decoyCallout = attachDiegeticCallout(decoyGearProp, {
    icon: "gear",
    title: "pip freeze (Unpinned Local Dump)",
    subtitle: "[E] TAKE PART",
    accent: "#f97316",
    ringColor: 0xf97316,
    ringY: -0.44,
    y: 0.62,
  });
  registerInteractable({
    id: "ep2_gear_pipfreeze_decoy",
    type: "pickup_gear",
    gearKind: "pipfreeze_decoy",
    title: "Rusted Decoy Cog (pip freeze > requirements.txt)",
    prompt: "Take Rusted Cog: pip freeze (Unpinned Local Dump)",
    position: new THREE.Vector3(-2.5, 1.38, -19.2),
    mesh: decoyGearProp,
    pickupVisual: decoyGearProp,
    callout: decoyCallout,
    alwaysVisibleBeforeCollect: true,
    radius: 2.3,
  });

  // Right Pedestal: True Hardened `uv.lock` Sprocket (zero back-wall sign duplication!)
  addBox(1.0, 0.92, 1.0, 2.5, 0.46, -19.2, darkIronMat, { collide: true });
  const uvGearProp = new THREE.Group();
  uvGearProp.position.set(2.5, 1.38, -19.2);
  uvGearProp.add(
    build3DGearProp(makeStdMat, {
      radius: 0.39,
      color: 0x34d399,
      hubColor: 0xecfdf5,
      emissiveIntensity: 0.28,
    })
  );
  worldGroup.add(uvGearProp);
  const uvCallout = attachDiegeticCallout(uvGearProp, {
    icon: "gear",
    title: "uv.lock (Pinned Cross-OS Hashes)",
    subtitle: "[E] TAKE GEAR 2/3",
    accent: "#34d399",
    ringColor: 0x34d399,
    ringY: -0.44,
    y: 0.62,
  });
  registerInteractable({
    id: "ep2_gear_uvlock",
    type: "pickup_gear",
    gearKind: "uvlock",
    title: "Gear 2/3: uv.lock Cross-Platform Sprocket",
    prompt: "Take Gear 2/3: uv.lock (Pinned Cross-OS Hashes)",
    position: new THREE.Vector3(2.5, 1.38, -19.2),
    mesh: uvGearProp,
    pickupVisual: uvGearProp,
    callout: uvCallout,
    alwaysVisibleBeforeCollect: true,
    radius: 2.3,
  });

  addPickupAmmo("ep2_vault_ammo", -5.2, 0.02, -18.5, 5);

  // Detective Breadcrumb #1: InfoSec Firewall Alert pointing to the rogue laptop on B4!
  addBox(1.0, 0.84, 1.4, 5.1, 0.42, -18.4, woodBenchMat, { collide: true });
  const leakClue1 = new THREE.Group();
  leakClue1.position.set(5.05, 0.88, -18.4);
  worldGroup.add(leakClue1);
  addBox(0.36, 0.04, 0.44, 0, 0, 0, crimsonGlowMat, { parent: leakClue1 });
  const leakClue1Callout = attachDiegeticCallout(leakClue1, {
    icon: "alert",
    title: "FIREWALL BREACH LOG",
    subtitle: "[E] TRACE OUTBREAK",
    bg: "rgba(35, 8, 12, 0.94)",
    accent: "#f87171",
    fg: "#ffe4e6",
    isClue: true,
    y: 0.52,
  });
  registerInteractable({
    id: "ep2_clue_leak_trail",
    type: "clue",
    title: "CI Firewall Log: Why pytest Missed the Bad CSV",
    subtitle: "DETECTIVE TRAIL 1 · CODE TESTS vs. DATA SCHEMAS",
    prompt: "Read CI Firewall Log (pytest vs. Pandera)",
    position: new THREE.Vector3(5.0, 1.0, -18.4),
    mesh: leakClue1,
    callout: leakClue1Callout,
    stampSlot: 3,
    lines: [
      "<strong>Why <code>pytest</code> Passed While Production Broke:</strong> Unit tests only checked Python functions on a tiny 5-row toy table. Without a <strong><code>Pandera</code></strong> data-schema check on live CSV uploads, negative <code>alt &lt; 0</code> codes and European <code>mmol/mol</code> units slipped straight through!",
      "<strong>Network Trace:</strong> Someone force-pushed the unreviewed scripts from workstation <code>DEV-LAPTOP-07</code> on Sub-Level B4 using an unapproved external AI CLI.",
    ],
  });

  // =========================================================================
  // ZONE 6 – SUB-LEVEL B3 DESCENT BULKHEAD & EXTRACTION LIFT (x: -2.8..2.8, z: -22.36..-27.5)
  // =========================================================================
  // Zone 6 ceiling stopped at z = -22.36 (already 5.14 at -24.93 -> -27.50..-22.36)
  addBox(5.6, 0.3, 5.14, 0, -0.15, -24.93, metalFloorMat, { name: "z6_lift_floor" });
  addBox(5.6, 0.3, 5.14, 0, 3.35, -24.93, ceilingMat, { name: "z6_lift_ceil" });
  addBox(5.96, 3.2, 0.36, 0, 1.6, -27.68, steelWallMat, { collide: true });
  addBox(0.36, 3.2, 5.14, -2.98, 1.6, -24.93, steelWallMat, { collide: true });
  addBox(0.36, 3.2, 5.14, 2.98, 1.6, -24.93, steelWallMat, { collide: true });

  // Sliding Twin Brass Bulkhead Doors at z = -22.18 (strictly disjoint from side walls x = ±2.20 and floor y = 0.00!)
  const bulkheadLeft = addBox(2.16, 2.93, 0.24, -1.09, 1.485, -22.18, brassMat);
  const bulkheadRight = addBox(2.16, 2.93, 0.24, 1.09, 1.485, -22.18, brassMat);
  const bulkheadCol = addCollider(-2.4, 2.4, 0, 3.1, -22.4, -21.95, "ep2_b3_bulkhead", true);
  let bulkheadAnim = 0;

  // Extraction Lever at z = -26.6
  const leverGroup = new THREE.Group();
  leverGroup.position.set(0, 1.05, -26.7);
  worldGroup.add(leverGroup);
  addBox(0.5, 1.05, 0.4, 0, -0.525, 0, darkIronMat, { parent: leverGroup, collide: true });
  addBox(0.1, 0.48, 0.1, 0, 0.2, 0.08, brightGoldMat, { parent: leverGroup, rotX: 0.32 });
  const leverCallout = attachDiegeticCallout(leverGroup, {
    icon: "wheel",
    title: "B3 DESCENT LEVER",
    subtitle: "[E] PULL LEVER",
    accent: "#4ade80",
    y: 0.72,
  });
  registerInteractable({
    id: "ep2_elevator_lever",
    type: "elevator_lever",
    title: "Sub-Level B3 Bio-Cistern Descent Lever",
    prompt: "Pull Lever – Descend to Bio-Waste Cistern B3",
    position: new THREE.Vector3(0, 1.15, -26.4),
    mesh: leverGroup,
    callout: leverCallout,
    radius: 2.5,
  });

  // =========================================================================
  // ENEMIES & SURVIVOR SPAWNS
  // =========================================================================
  const survivorSpawns = [
    {
      id: "SUBJ-022",
      siteId: "SiteA",
      x: -18.5,
      z: 7.5,
      yaw: 0.6,
      dartsReward: 5,
      medGelReward: 0,
      stampSlot: 2,
      prompt: "Rescue Audit Patient SUBJ-022 (+5 Darts)",
      rescueTitle: "SUBJ-022 RESCUED – SEED=42 AUDIT MATCH VERIFIED",
      rescueNote:
        "Deterministic default_rng(42) on unique patients always selects ['SUBJ-022', 'SUBJ-186'] – SUBJ-022 (SiteA, Placebo group) is completely uninfected!",
      rescueMessage:
        "SUBJ-022 RESCUED! Deterministic Seed-42 audit draw ['SUBJ-022', 'SUBJ-186'] verified uninfected (+5 Serum Darts)!",
      readout: {
        title: "PATIENT SUBJ-022 (SEED-42 SPOT CHECK)",
        badge: "SAFE – DO NOT SHOOT",
        status: "Deterministic default_rng(42) spot-check subject! Uninfected – press [E] to rescue.",
        lines: [
          "Sampled identically on every run via default_rng(42) -> ['SUBJ-022', 'SUBJ-186']! Walk close and press [E] to rescue.",
        ],
        hint: "Walk close and press [E] to rescue (+5 Darts).",
      },
    },
  ];

  const enemySpawns = [
    {
      id: "ep2_stalker_foundry",
      kind: "stalker",
      x: -13.5,
      z: -0.2,
      yaw: 0.2,
      zoneId: ZONES.WEST_FOUNDRY.id,
      patrolA: new THREE.Vector3(-13.5, 0, -0.4),
      patrolB: new THREE.Vector3(-12.5, 0, 5.8),
    },
    {
      id: "ep2_stalker_boiler",
      kind: "stalker",
      x: 14.5,
      z: -1.4,
      yaw: 0.4,
      zoneId: ZONES.EAST_BOILER.id,
      patrolA: new THREE.Vector3(13.2, 0, -1.4),
      patrolB: new THREE.Vector3(16.8, 0, 6.2),
    },
    {
      id: "ep2_brute_vault",
      kind: "brute",
      title: "Unpinned Drift Brute",
      x: -3.2,
      z: -17.2,
      yaw: 0.3,
      hp: 4,
      zoneId: ZONES.NORTH_CORRIDOR.id,
      patrolA: new THREE.Vector3(-3.8, 0, -17.2),
      patrolB: new THREE.Vector3(3.4, 0, -17.2),
      readout: {
        title: "UNPINNED DRIFT BRUTE",
        badge: "INFECTED HOSTILE",
        status: "Mutated by unpinned package drift! Headshot or [F] kick back.",
        lines: ["Guards the Clean-Room Lockfile Vault – tranquilize before choosing your sprocket!"],
        hint: "Aim for headshots or kick [F] to stagger.",
      },
    },
  ];

  // =========================================================================
  // NAVIGATION, COLLISION & OBJECTIVE LOGIC
  // =========================================================================
  function getFloorHeightAt() {
    return 0.0;
  }

  function getLocalCeilingHeight(x, z) {
    if (z <= -22.2 || (x >= 9.2 && z >= 8.8 && z <= 13.6)) return 3.15;
    if (z >= 14.0 || x <= -9.2 || x >= 9.2 || z <= -4.0) return 3.75;
    return 4.35;
  }

  function getZoneAt(xOrVec, b) {
    const x = typeof xOrVec === "object" && xOrVec ? xOrVec.x : xOrVec;
    const z = typeof xOrVec === "object" && xOrVec ? xOrVec.z : b;
    if (z >= 14.0) return ZONES.ARRIVAL;
    if (z <= -22.2) return ZONES.EXTRACTION;
    if (z <= -4.0) return ZONES.NORTH_CORRIDOR;
    if (x <= -9.0) return ZONES.WEST_FOUNDRY;
    if (x >= 9.2 && z >= 8.8 && z <= 13.6) return ZONES.SECRET_VAULT;
    if (x >= 9.0) return ZONES.EAST_BOILER;
    return ZONES.ROTUNDA;
  }

  const { resolveMovement } = kit.buildSlidingCollisionHelpers(getFloorHeightAt);

  function countInstalledGears() {
    return (
      (installedGears.seed42 ? 1 : 0) +
      (installedGears.uvlock ? 1 : 0) +
      (installedGears.container ? 1 : 0)
    );
  }

  function refreshMotorLabels() {
    const n = countInstalledGears();
    const all3 = n === 3;
    motorInteractable.prompt = all3
      ? "All 3 Reproducibility Gears Spinning! Use Governor Console →"
      : `Install Collected Gears on Lockdrive Motor (${n}/3 Installed)`;
    motorCallout.updateLabel({
      icon: all3 ? "checked" : "gear",
      title: all3 ? "LOCKDRIVE ACTIVE (3/3)" : `LOCKDRIVE MOTOR (${n}/3)`,
      subtitle: all3 ? "USE CONSOLE →" : "[E] SLOT GEARS",
      bg: all3 ? "rgba(6, 32, 22, 0.94)" : "rgba(28, 16, 6, 0.94)",
      accent: all3 ? "#34d399" : "#fbbf24",
      fg: "#fef3c7",
    });

    if (all3) {
      motorStatusLight.color.setHex(0x22c55e);
      crtScreenMat.color.setHex(0x22d3ee);
      governorTerminal.prompt = "Operate Lockdrive Provenance & Lossless ALT Console";
      crtCallout.updateLabel({
        icon: "clue",
        title: "GOVERNOR CONSOLE",
        subtitle: "[E] RUN PYTHON PATCH",
        bg: "rgba(6, 24, 34, 0.95)",
        accent: "#22d3ee",
        fg: "#ecfeff",
      });
    }
  }

  function hasSeed42Collected() {
    return installedGears.seed42 || inventoryGears.has("seed42");
  }
  function hasContainerCollected() {
    return installedGears.container || inventoryGears.has("container");
  }
  function hasUvLockCollected() {
    return installedGears.uvlock || inventoryGears.has("uvlock");
  }

  function getObjectiveState(_player, state) {
    const installedCount = countInstalledGears();

    if (consoleSolved || state.routerSolved) {
      return {
        step: 6,
        title: "Step 6/6: Pull the B3 Descent Lever in the North Bulkhead [E]",
        wayfinderLabel: "B3 LIFT",
        x: 0,
        y: 1.5,
        z: -25.8,
        hudBadgeText: "LOCKDRIVE VERIFIED",
        hudBadgeOk: true,
      };
    }

    if (installedCount === 3) {
      return {
        step: 5,
        title: "Step 5/6: Run the Reproducibility Console beside the motor [E]",
        wayfinderLabel: "GOVERNOR CRT",
        x: 2.55,
        y: 1.55,
        z: 4.4,
        hudBadgeText: "GEARS 3/3 READY",
        hudBadgeOk: true,
      };
    }

    if (!hasSeed42Collected()) {
      if (!clutchAligned) {
        return {
          step: 1,
          title: "Step 1/6 (West Foundry): Lock Seed=42 at the Brass Clutch Wheel [E]",
          wayfinderLabel: "CLUTCH WHEEL",
          x: -14.8,
          y: 1.5,
          z: 7.0,
          hudBadgeText: `GEARS ${installedCount}/3`,
          hudBadgeOk: false,
        };
      }
      if (!portcullisOpen) {
        return {
          step: 1,
          title: "Step 1/6 (West Foundry): Shoot the glowing Red Pin above the cage [LMB]",
          wayfinderLabel: "SHOOT PIN",
          x: -18.5,
          y: 2.8,
          z: 1.45,
          hudBadgeText: `GEARS ${installedCount}/3`,
          hudBadgeOk: false,
        };
      }
      return {
        step: 1,
        title: "Step 1/6 (West Foundry): Pick up Gear 1 (Seed-42 Cog) inside cage [E]",
        wayfinderLabel: "SEED-42 COG",
        x: -18.6,
        y: 1.4,
        z: -0.8,
        hudBadgeText: `GEARS ${installedCount}/3`,
        hudBadgeOk: false,
      };
    }

    if (!hasContainerCollected()) {
      const nextValve = boilerValves.find((v) => !v.open);
      if (nextValve) {
        return {
          step: 2,
          title: `Step 2/6 (East Boiler): Open Pipeline Valve ${nextValve.index + 1}/3 [E]`,
          wayfinderLabel: `VALVE ${nextValve.index + 1}/3`,
          x: 19.0,
          y: 1.5,
          z: nextValve.z,
          hudBadgeText: `GEARS ${installedCount}/3`,
          hudBadgeOk: false,
        };
      }
      return {
        step: 2,
        title: "Step 2/6 (East Boiler): Pick up Gear 2 (Container Flywheel) [E]",
        wayfinderLabel: "FLYWHEEL",
        x: 14.5,
        y: 1.5,
        z: 2.5,
        hudBadgeText: `GEARS ${installedCount}/3`,
        hudBadgeOk: false,
      };
    }

    if (!hasUvLockCollected()) {
      if (inventoryGears.has("pipfreeze_decoy")) {
        return {
          step: 3,
          title: "Step 3/6 (North Vault): Pick up the green uv.lock Sprocket on right pedestal [E]",
          wayfinderLabel: "UV.LOCK GEAR",
          x: 2.5,
          y: 1.4,
          z: -19.2,
          hudBadgeText: "DECOY WARNING",
          hudBadgeOk: false,
        };
      }
      return {
        step: 3,
        title:
          mrXState === "resolved"
            ? "Step 3/6 (North Vault): Pick up Gear 3 (uv.lock Sprocket) ahead [E]"
            : "Step 3/6 (North Corridor): Pass Mr. X-04's audit & take Gear 3 (uv.lock)",
        wayfinderLabel: "NORTH VAULT",
        x: mrXState === "resolved" ? 2.5 : 0,
        y: 1.5,
        z: mrXState === "resolved" ? -19.2 : -8.5,
        hudBadgeText: `GEARS ${installedCount}/3`,
        hudBadgeOk: false,
      };
    }

    return {
      step: 4,
      title: `Step 4/6 (Central Hub): Install all 3 Gears on Lockdrive Motor [E]`,
      wayfinderLabel: "LOCKDRIVE MOTOR",
      x: 0,
      y: 1.7,
      z: 4.5,
      hudBadgeText: `GEARS ${installedCount}/3`,
      hudBadgeOk: false,
    };
  }

  function handleWorldInteract(item, helpers) {
    if (!item) return false;

    if (item.type === "breakable_secret") {
      if (item.triggerBreach && item.triggerBreach()) {
        helpers.audio?.playSecretChime?.();
        helpers.triggerCameraShake?.(0.2, 0.04);
        helpers.showSubtitle?.(
          "<strong>Secret Chamber Breached!</strong> Discovered the hidden 2009 Forensic Audit Alcove!",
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
          kicker: item.subtitle || "SECRET FORENSIC RELIC (+250 PTS)",
          title: item.title,
          bullets: item.lines,
        });
      }
      return true;
    }

    if (item.id === "ep2_clutch_wheel") {
      const lockClutchWheel = () => {
        if (!clutchAligned) {
          clutchAligned = true;
          foundryShearPin.setEnabled(true);
          helpers.audio?.playGearTurn?.();
          clutchCallout.updateLabel({
            icon: "checked",
            title: "SEED=42 LOCKED!",
            subtitle: "SHOOT PIN ABOVE CAGE",
            accent: "#34d399",
          });
          helpers.showSubtitle?.(
            "<strong>Seed = 42 Locked onto ['SUBJ-022', 'SUBJ-186']!</strong> Look up at the iron cage to <strong>SHOOT the Red Shear-Pin</strong> (and rescue <strong>SUBJ-022</strong> nearby)!",
            "stamp",
            5200
          );
          helpers.updateHud?.();
        }
      };

      if (clutchAligned && typeof helpers.openMechanismModal !== "function") {
        helpers.showSubtitle?.(
          "Shear-Pin is already exposed – aim above the cage bars and shoot it with 1 dart!",
          "info",
          3200
        );
        return true;
      }

      if (typeof helpers.openMechanismModal === "function") {
        helpers.openMechanismModal({
          toolBadge: "python3 · numpy.random",
          kicker: "STEP 1 · DETERMINISTIC SAMPLING",
          title: "Draw 2 unique patients for spot-check so every run returns the exact same pair",
          problemHtml:
            "In visits.csv each patient has ~4 rows, and unseeded random calls return different IDs every time you re-run the script.",
          getTelemetryHtml: (selIdx) => {
            const locked = selIdx === 1 || (selIdx === null && clutchAligned);
            return `<pre class="term-viz-pre"><span class="tv-dim">$ python scripts/spot_check.py  # run twice locally</span>
${
  locked
    ? `<span class="tv-cyan">&gt;&gt;&gt; rng = np.random.default_rng(seed=42)</span>
Run #1 : <span class="tv-ok">['SUBJ-022', 'SUBJ-186']  ✓ 2 unique IDs</span>
Run #2 : <span class="tv-ok">['SUBJ-022', 'SUBJ-186']  ✓ identical</span>`
    : `<span class="tv-dim">&gt;&gt;&gt; visits["subject_id"].sample(n=2)</span>
Run #1 : <span class="tv-bad">['SUBJ-003', 'SUBJ-003']  ✕ duplicate person!</span>
Run #2 : <span class="tv-bad">['SUBJ-088', 'SUBJ-201']  ✕ changes each run!</span>`
}</pre>`;
          },
          selectedIndex: clutchAligned ? 1 : null,
          alreadySolved: clutchAligned,
          options: [
            {
              title: 'visits["subject_id"].sample(n=2)',
              sub: "Sample 2 rows directly from the visits column",
              correct: false,
              feedback: "Sampling visit rows without a seed changes on every run and can pick the same multi-visit patient twice.",
            },
            {
              title: "default_rng(42).choice(unique_ids, 2, replace=False)",
              sub: "Seeded draw without replacement across unique patient IDs",
              correct: true,
              feedback: "Locked ['SUBJ-022', 'SUBJ-186'] on every run – step back and shoot the Red Shear-Pin above the cage!",
            },
          ],
          onSelect: (_idx, opt) => {
            if (opt.correct) {
              lockClutchWheel();
            } else {
              helpers.triggerCameraShake?.(0.14, 0.025);
            }
          },
        });
      } else {
        lockClutchWheel();
      }
      return true;
    }

    if (item.type === "boiler_valve") {
      if (!hasSeed42Collected()) {
        helpers.audio?.playHackError?.();
        helpers.triggerNavigator?.(false, 4.2);
        helpers.showSubtitle?.(
          "<strong>Step 1 First:</strong> Collect Gear 1 (<strong>Seed-42 Cog</strong>) in the West Foundry – follow the cyan <kbd>Q</kbd> Path!",
          "warn",
          4400
        );
        return true;
      }
      const v = boilerValves.find((bv) => bv.id === item.id);
      if (!v) return false;
      if (v.index > 0 && !boilerValves[v.index - 1].open) {
        helpers.audio?.playHackError?.();
        helpers.triggerNavigator?.(false, 3.6);
        helpers.showSubtitle?.(
          `<strong>Sequential Pipeline:</strong> Open <strong>Valve ${v.index}</strong> right beside you before Valve ${v.index + 1}!`,
          "warn",
          3800
        );
        return true;
      }

      const applyValveOpen = () => {
        if (!v.open) {
          v.open = true;
          v.targetRot += Math.PI;
        }
        v.pipeMat.color.setHex(0x22c55e);
        v.vCallout.updateLabel({
          icon: "checked",
          title: v.label,
          subtitle: "✓ SAFE FLOW LOCKED",
          accent: "#34d399",
        });
        helpers.audio?.playValveHiss?.();

        const openCount = boilerValves.filter((bv) => bv.open).length;
        if (openCount === 3 && !flywheelUnlocked) {
          flywheelUnlocked = true;
          gear3Pickup.enabled = true;
          gear3Pickup.active = true;
          gear3Callout.updateLabel({
            icon: "gear",
            title: "GEAR 3: DOCKER FLYWHEEL",
            subtitle: "[E] TAKE GEAR 3/3",
            accent: "#4ade80",
          });
          helpers.audio?.playSecretChime?.();
          helpers.unlockConceptStamp?.(3, "One-way data/raw → src → processed layout");
          helpers.showPickupShowcase?.({
            icon: "checked",
            kicker: "ONE-WAY PIPELINE PRESSURIZED (3/3)",
            title: "Glass Shield Lifted – Grab the Docker Flywheel!",
            rule: "<strong>Lesson 2 Project Hygiene:</strong> Read-only <code>data/raw/</code> + relative paths / <code>.env</code> + stripped notebook outputs!",
            accent: "#22c55e",
          });
          helpers.showSubtitle?.(
            "<strong>All 3 Pipes Green!</strong> Glass cylinder lifted – take <strong>Gear 3: Docker Container Flywheel</strong> in the center of the room!",
            "stamp",
            5000
          );
        }
        helpers.updateHud?.();
      };

      if (typeof helpers.openMechanismModal === "function") {
        const diffPairs = [
          [
            '- df.to_csv("data/raw/visits.csv")      # mutates raw!',
            '+ df.to_parquet("data/processed/clean.parquet")',
          ],
          [
            '- read_csv("/Users/keon/visits.csv")    # local path!',
            '+ read_csv(ROOT / "data/raw/visits.csv")  # + .env',
          ],
          [
            '- git add executed_patient_charts.ipynb # leaks rows!',
            '+ pre-commit: nbstripout + pytest tests/',
          ],
        ][v.index] || ["- bad_pipeline()", "+ clean_pipeline()"];

        const valveSubNotes = [
          "Rule 1 of 3: Original CSVs in data/raw/ are sacred – always write cleaned tables into data/processed/.",
          "Rule 2 of 3: Hardcoded /Users/laptop paths break on teammates' machines, and API keys belong in .env.",
          "Rule 3 of 3: Strip patient charts out of notebooks and run automated pytest checks before every Git commit.",
        ];

        helpers.openMechanismModal({
          toolBadge: `zsh · pre-commit (${v.index + 1}/3)`,
          kicker: v.label,
          title: v.modalTitle,
          problemHtml: valveSubNotes[v.index] || "",
          getTelemetryHtml: (selIdx) => {
            const ok = selIdx === 1 || (selIdx === null && v.open);
            return `<pre class="term-viz-pre"><span class="tv-dim">$ pre-commit run --files src/pipeline.py</span>
<span class="tv-bad">${diffPairs[0]}</span>
${ok ? `<span class="tv-ok">${diffPairs[1]}  ✓ PASSED</span>` : `<span class="tv-warn">[hook blocked – pick clean rule below]</span>`}</pre>`;
          },
          selectedIndex: v.open ? 1 : null,
          alreadySolved: v.open,
          options: v.options,
          onSelect: (_idx, opt) => {
            if (opt.correct) {
              applyValveOpen();
            } else {
              helpers.triggerCameraShake?.(0.14, 0.025);
            }
          },
        });
      } else {
        applyValveOpen();
      }
      return true;
    }

    if (item.type === "pickup_gear") {
      if ((item.gearKind === "uvlock" || item.gearKind === "pipfreeze_decoy") && !hasContainerCollected()) {
        helpers.audio?.playHackError?.();
        helpers.triggerNavigator?.(false, 4.2);
        helpers.showSubtitle?.(
          "<strong>Complete Steps 1 &amp; 2 First:</strong> Collect the West Seed-42 &amp; East Container gears before the North Vault (follow <kbd>Q</kbd> Path)!",
          "warn",
          4400
        );
        return true;
      }
      item.consume();
      inventoryGears.add(item.gearKind);
      helpers.audio?.playPickup?.();
      helpers.flashScreen?.("heal-flash");

      const gearExplain = {
        seed42: {
          icon: "gear",
          kicker: "GEAR 1 OF 3 ACQUIRED (CARRYING IN BAG)",
          title: "Seed = 42 Randomness Cog",
          rule: "<strong>Why we need it:</strong> Fixing <code>seed = 42</code> guarantees random patient splits &amp; audit checks pick the exact same IDs every run.",
          accent: "#fbbf24",
        },
        uvlock: {
          icon: "gear",
          kicker: "GEAR 2 OF 3 ACQUIRED (CARRYING IN BAG)",
          title: "uv.lock Cross-Platform Sprocket",
          rule: "<strong>Why we need it:</strong> <code>uv.lock</code> pins exact package hashes across Mac, Windows, and Linux – unlike <code>pip freeze</code>!",
          accent: "#34d399",
        },
        container: {
          icon: "gear",
          kicker: "GEAR 3 OF 3 ACQUIRED (CARRYING IN BAG)",
          title: "Docker Container Flywheel",
          rule: "<strong>Why we need it:</strong> Freezes the underlying Linux OS &amp; C math libraries so numbers match bit-for-bit across machines.",
          accent: "#38bdf8",
        },
        pipfreeze_decoy: {
          icon: "rust",
          kicker: "SUSPICIOUS PART PICKED UP",
          title: "Rusted Cog: pip freeze > requirements.txt",
          rule: "<strong>Watch out:</strong> <code>pip freeze</code> dumps your local laptop's unhashed packages – try slotting it on the Rotunda motor to see why it fails!",
          accent: "#f97316",
        },
      }[item.gearKind];

      if (gearExplain) {
        helpers.showPickupShowcase?.(gearExplain);
      }
      helpers.showSubtitle?.(
        hasSeed42Collected() && hasContainerCollected() && hasUvLockCollected()
          ? `<strong>All 3 Gears Collected!</strong> Follow the cyan <kbd>Q</kbd> Path back to the Central Motor and press <kbd>E</kbd>!`
          : `<strong>Picked up ${item.title}!</strong> Press <kbd>Q</kbd> to follow the Path to the next step.`,
        "stamp",
        4400
      );
      helpers.updateHud?.();
      helpers.triggerNavigator?.(true, 3.6);
      return true;
    }

    if (item.id === "ep2_lockdrive_motor") {
      let slottedAny = false;

      if (inventoryGears.has("seed42") && !installedGears.seed42) {
        installedGears.seed42 = true;
        mountedGearMeshes.seed42.visible = true;
        shaftLights.seed42.color.setHex(0x22c55e);
        slottedAny = true;
      }
      if (inventoryGears.has("container") && !installedGears.container) {
        installedGears.container = true;
        mountedGearMeshes.container.visible = true;
        shaftLights.container.color.setHex(0x22c55e);
        slottedAny = true;
      }
      if (inventoryGears.has("uvlock") && !installedGears.uvlock) {
        installedGears.uvlock = true;
        inventoryGears.delete("pipfreeze_decoy");
        mountedGearMeshes.uvlock.visible = true;
        shaftLights.uvlock.color.setHex(0x22c55e);
        slottedAny = true;
      } else if (inventoryGears.has("pipfreeze_decoy") && !installedGears.uvlock) {
        inventoryGears.delete("pipfreeze_decoy");
        helpers.audio?.playHackError?.();
        helpers.triggerCameraShake?.(0.24, 0.045);
        helpers.showSubtitle?.(
          "<strong>TEETH JAMMED &amp; SPARKED!</strong> Local <code>pip freeze</code> cog drifted across OS! Go back to the North Vault and take the <strong><code>uv.lock</code> Sprocket</strong>!",
          "danger",
          5400
        );
        return true;
      }

      if (slottedAny) {
        helpers.audio?.playGearTurn?.();
        helpers.flashScreen?.("heal-flash");
        refreshMotorLabels();
        const total = countInstalledGears();
        if (total === 3) {
          helpers.audio?.playSecretChime?.();
          helpers.unlockConceptStamp?.(1, "3 Reproducibility Locks: Seed 42 + uv.lock + Container");
          helpers.showSubtitle?.(
            "<strong>ALL 3 LOCKDRIVE GEARS ENGAGED!</strong> Step right to the <strong>Governor Console</strong> to verify lossless Python provenance!",
            "stamp",
            5200
          );
        } else {
          helpers.showSubtitle?.(
            `<strong>Gear Meshed Smoothly (${total}/3 Installed)!</strong> Find the remaining ${3 - total} part(s).`,
            "stamp",
            3800
          );
        }
      } else {
        const total = countInstalledGears();
        helpers.showSubtitle?.(
          total === 3
            ? "All 3 gears are spinning! Use the <strong>Governor Console</strong> right next to the motor."
            : `Lockdrive has <strong>${total}/3</strong> parts installed. Scavenge West Foundry, East Boiler &amp; North Vault!`,
          "info",
          3800
        );
      }
      return true;
    }

    if (item.id === "ep2_terminal") {
      if (countInstalledGears() < 3) {
        helpers.audio?.playHackError?.();
        helpers.showSubtitle?.(
          `Governor Console offline – install all <strong>3 Reproducibility Gears</strong> on the motor beside it first (${countInstalledGears()}/3)!`,
          "warn",
          4000
        );
        return true;
      }
      helpers.openTerminal?.("ep2_terminal");
      return true;
    }

    return false;
  }

  function triggerMrXPenalty(helpers) {
    mrXSlapAnim = 1.0;
    helpers?.audio?.playTyrantStomp?.();
    helpers?.triggerCameraShake?.(0.28, 0.055);
  }

  function resolveMrXEncounter(flawless, helpers) {
    if (mrXState === "resolved") return;
    mrXState = "resolved";
    mrXTipHatAnim = 1.0;
    mrXBouncerSpot.visible = true;
    mrXTalkItem.enabled = true;
    mrXTalkItem.active = true;
    helpers?.unlockConceptStamp?.(2, "uv.lock + NaN sentinel isolation beat Mr. X's audit");
    if (flawless) {
      helpers?.giveAmmo?.(4);
      helpers?.addScoreBonus?.(300);
      helpers?.showSubtitle?.(
        "<strong>Mr. X-04 Tips His Black Fedora!</strong> Flawless 1st-try audit: <strong>+4 Bonus Darts &amp; +300 PTS</strong>! Corridor clear.",
        "stamp",
        5200
      );
    } else {
      helpers?.showSubtitle?.(
        "<strong>Mr. X-04 Nods &amp; Steps Aside!</strong> Audit passed – proceed into the Lockfile Vault ahead.",
        "stamp",
        4500
      );
    }
  }

  function onPrimaryConsoleSolved() {
    consoleSolved = true;
    bulkheadCol.enabled = false;
    b3LiftLight.intensity = 3.4;
  }

  // =========================================================================
  // REAL-TIME 3D ANIMATIONS & MR. X CORRIDOR CHOREOGRAPHY
  // =========================================================================
  function update(dt = 0.016, elapsed = 0, playerPos = null, helpers = null) {
    const safeDt = Math.min(Math.max(dt, 0.001), 0.08);
    const px = playerPos ? playerPos.x : 0;
    const pz = playerPos ? playerPos.z : 18.8;

    // 1. Spin installed 3D Gears on the Central Lockdrive Motor in interlocking directions!
    if (installedGears.seed42) mountedGearMeshes.seed42.rotation.z = elapsed * 1.9;
    if (installedGears.uvlock) mountedGearMeshes.uvlock.rotation.z = -elapsed * 1.65;
    if (installedGears.container) mountedGearMeshes.container.rotation.z = elapsed * 1.4;

    if (clutchAligned) {
      clutchWheelMesh.rotation.z += (Math.PI - clutchWheelMesh.rotation.z) * Math.min(1, safeDt * 7.0);
    }
    if (portcullisOpen && portcullisAnim < 1) {
      portcullisAnim = Math.min(1, portcullisAnim + safeDt * 1.6);
      portcullisGroup.position.y = portcullisAnim * 2.55;
    }

    // 2. Boiler Valves & Rising Glass Bell
    for (const bv of boilerValves) {
      bv.wheelMesh.rotation.x += (bv.targetRot - bv.wheelMesh.rotation.x) * Math.min(1, safeDt * 8.0);
    }
    if (flywheelUnlocked && glassBellAnim < 1) {
      glassBellAnim = Math.min(1, glassBellAnim + safeDt * 1.5);
      glassBellMesh.position.y = 1.45 + glassBellAnim * 1.35;
    }

    // 3. Flicker Burning Corridor Barricade Light
    barricadeFireLight.intensity = 2.6 + Math.sin(elapsed * 13.0) * 0.65;

    // 4. THE MR. X TRENCHCOAT CORRIDOR SET-PIECE! (Unlocks cleanly on Step 3 once Gears 1 & 2 are collected)
    if (mrXState === "waiting") {
      mrXRig.bodyPivot.position.y = Math.sin(elapsed * 1.8) * 0.015;
      if (Math.abs(px) < 3.1 && pz <= -5.4 && helpers && !helpers.isModalOpen?.()) {
        if (!hasSeed42Collected() || !hasContainerCollected()) {
          helpers.showSubtitle?.(
            "<strong>Barricade Sealed:</strong> Collect Gear 1 (West Foundry) &amp; Gear 2 (East Boiler) first &ndash; press <kbd>Q</kbd> for Path!",
            "warn",
            3600
          );
        } else {
          mrXState = "shoving";
          mrXTimer = 0;
          helpers.audio?.playTyrantStomp?.();
          helpers.triggerCameraShake?.(0.24, 0.045);
          helpers.showSubtitle?.(
            "<strong>HEAVY FOOTSTEPS...</strong> A giant in a black trenchcoat &amp; fedora just stepped up behind the barricade!",
            "danger",
            3200
          );
        }
      }
    } else if (mrXState === "shoving") {
      mrXTimer += safeDt;
      const t = Math.min(1, mrXTimer / 1.25);
      // Mr. X steps up to z = -10.8 and shoves the 600-kg burning barricade aside against the west wall!
      mrXRig.group.position.z = -13.6 + t * 2.75;
      const shoveWave = Math.sin(t * Math.PI);
      mrXRig.leftArm.rotation.x = -1.35 * shoveWave;
      mrXRig.rightArm.rotation.x = -1.45 * shoveWave;
      mrXRig.rightArm.rotation.z = -0.45 * shoveWave;

      if (t > 0.35) {
        const bt = Math.min(1, (t - 0.35) / 0.65);
        const ease = 1 - Math.pow(1 - bt, 2);
        barricadeGroup.position.x = -2.05 * ease;
        barricadeGroup.position.z = -9.8 - 0.55 * ease;
        barricadeGroup.rotation.y = 1.28 * ease;
      }
      if (t >= 1) {
        barricadeCol.enabled = false;
        mrXState = "marching";
        mrXTimer = 0;
        mrXStompAccum = 0.45;
      }
    } else if (mrXState === "marching") {
      mrXTimer += safeDt;
      mrXStompAccum += safeDt;
      if (mrXStompAccum >= 0.48) {
        mrXStompAccum = 0;
        helpers?.audio?.playTyrantStomp?.();
        helpers?.triggerCameraShake?.(0.14, 0.028);
      }

      const targetZ = Math.min(-6.8, pz - 2.65);
      mrXRig.group.position.z += Math.min(2.6 * safeDt, Math.max(0, targetZ - mrXRig.group.position.z));
      const stride = mrXTimer * 7.2;
      mrXRig.leftLeg.rotation.x = Math.sin(stride) * 0.48;
      mrXRig.rightLeg.rotation.x = -Math.sin(stride) * 0.48;
      mrXRig.leftArm.rotation.x = -Math.sin(stride) * 0.32;
      mrXRig.rightArm.rotation.x = Math.sin(stride) * 0.32;

      const distToLeon = Math.hypot(px - mrXRig.group.position.x, pz - mrXRig.group.position.z);
      if ((mrXTimer >= 1.45 || distToLeon <= 2.95) && helpers && !helpers.isModalOpen?.()) {
        mrXState = "auditing";
        mrXRig.leftLeg.rotation.x = 0;
        mrXRig.rightLeg.rotation.x = 0;
        // Impatient wristwatch-check pose!
        mrXRig.leftArm.rotation.x = -0.95;
        mrXRig.leftArm.rotation.z = 0.42;
        mrXRig.rightArm.rotation.x = -0.25;
        mrXRig.headGroup.rotation.x = 0.16;
        helpers.audio?.playRecordScratch?.();
        helpers.openTerminal?.("mrx_encounter");
      }
    } else if (mrXState === "auditing") {
      // Tap right boot impatiently + animate backhand slap if player just picked a wrong answer!
      if (mrXSlapAnim > 0) {
        mrXSlapAnim = Math.max(0, mrXSlapAnim - safeDt * 2.6);
        const s = Math.sin(mrXSlapAnim * Math.PI);
        mrXRig.rightArm.rotation.x = -1.45 * s;
        mrXRig.rightArm.rotation.z = -0.85 * s;
        mrXRig.torso.rotation.y = 0.35 * s;
      } else {
        mrXRig.rightLeg.rotation.x = Math.max(0, Math.sin(elapsed * 6.5)) * 0.12;
        mrXRig.torso.rotation.y = 0;
      }
      // Re-trigger audit modal if player closed it via Esc/Pause and tried to sneak past!
      if (pz <= -8.4 && Math.abs(px) < 3.0 && helpers && !helpers.isModalOpen?.()) {
        helpers.audio?.playRecordScratch?.();
        helpers.openTerminal?.("mrx_encounter");
      }
    } else if (mrXState === "resolved") {
      // Gentlemanly fedora tip & step aside to East Corridor Bouncer spot (x = 2.25, z = -11.4)!
      mrXRig.group.position.x += (2.25 - mrXRig.group.position.x) * Math.min(1, safeDt * 4.2);
      mrXRig.group.position.z += (-11.4 - mrXRig.group.position.z) * Math.min(1, safeDt * 4.2);
      mrXRig.group.rotation.y += (-Math.PI * 0.48 - mrXRig.group.rotation.y) * Math.min(1, safeDt * 4.5);

      if (mrXTipHatAnim > 0) {
        mrXTipHatAnim = Math.max(0, mrXTipHatAnim - safeDt * 1.1);
      }
      const bow = Math.sin(mrXTipHatAnim * Math.PI);
      mrXRig.rightArm.rotation.x = -1.85 * bow;
      mrXRig.rightArm.rotation.z = 0.32 * bow;
      mrXRig.headGroup.rotation.x = 0.24 * bow;
      mrXRig.hatGroup.rotation.x = 0.22 * bow;
      mrXRig.leftArm.rotation.x = -0.1;
      mrXRig.leftArm.rotation.z = 0;
      mrXRig.leftLeg.rotation.x = 0;
      mrXRig.rightLeg.rotation.x = 0;
    }

    // 5. Slide Open B3 Extraction Bulkhead Doors once Live Python Console passes
    if (consoleSolved && bulkheadAnim < 1) {
      bulkheadAnim = Math.min(1, bulkheadAnim + safeDt * 1.4);
      const slide = bulkheadAnim * 2.1;
      bulkheadLeft.position.x = -1.11 - slide;
      bulkheadRight.position.x = 1.11 + slide;
    }

    kit.updateSharedVisuals(elapsed, px, 0, pz);
  }

  worldGroup.updateMatrixWorld(true);

  function getTrackerChips() {
    const c1 = installedGears.seed42
      ? { label: "1. West: Seed=42 ✓", status: "done" }
      : inventoryGears.has("seed42")
        ? { label: "1. West: Seed=42 ✓", status: "done" }
        : { label: "1. West: Seed=42", status: "carrying" };

    const openPipes = boilerValves.filter((v) => v.open).length;
    const c2 = installedGears.container || inventoryGears.has("container")
      ? { label: "2. East: 3 Pipes ✓", status: "done" }
      : { label: `2. East: Pipes (${openPipes}/3)`, status: hasSeed42Collected() ? "carrying" : "" };

    const c3 = installedGears.uvlock || inventoryGears.has("uvlock")
      ? { label: "3. North: uv.lock ✓", status: "done" }
      : inventoryGears.has("pipfreeze_decoy")
        ? { label: "3. pip freeze (DECOY!)", status: "decoy" }
        : { label: "3. North: uv.lock", status: hasContainerCollected() ? "carrying" : "" };

    const c4 = consoleSolved
      ? { label: "4. Hub Console ✓", status: "done" }
      : { label: `4. Hub Motor (${countInstalledGears()}/3)`, status: hasUvLockCollected() ? "carrying" : "" };

    return [c1, c2, c3, c4];
  }

  return {
    episode: 2,
    worldGroup,
    startArmed: true,
    initialDarts: 10,
    initialMedGels: 1,
    fogColor: 0x110b08,
    fogDensity: 0.016,
    spawnPoint: new THREE.Vector3(0, 1.48, 18.8),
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
    getAmbienceForZone: (zid) => (String(zid).includes("lift") ? "elevator" : "archive"),
    getObjectiveState,
    getTrackerChips,
    handleWorldInteract,
    onPrimaryConsoleSolved,
    triggerMrXPenalty,
    resolveMrXEncounter,
    getMrXState: () => mrXState,
    isSecretFound: () => secretFound,
    setPresetQuality() {},
    update,
  };
}
