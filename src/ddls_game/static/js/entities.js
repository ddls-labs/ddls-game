import * as THREE from "../vendor/three.module.min.js";
import { applyPS1Material } from "./shaders.js";

/**
 * DEAD LIVES (DDLS) // Episode 01: Precinct 04
 * Third-Person 1998 Rookie Bio-Agent Rig + Procedural Articulated PS1 Enemies,
 * Survivors, Pooled Zero-Stall Cryo Shockwaves & Bio-Visor Scanner.
 *
 * Architectural Guarantees:
 *  - Constant scene light count (heroRimLight, muzzleLight, cryoBlastLight stay permanently
 *    mounted on scene with visible=true, animated strictly via .intensity & .position -> 0 GLSL recompiles).
 *  - 100% PS1 vertex-snap parity across every character/weapon/enemy sub-mesh + non-overlapping stacked parts.
 *  - True world-right handedness matching right-shoulder camera + CQB converged raycast.
 *  - Pre-allocated pooled Dart Tracers & 3D Cryo Shockwave / Ice-Shard FX (0 runtime allocations/disposals).
 */

function safePS1(mat) {
  try {
    if (typeof applyPS1Material === "function") {
      const out = applyPS1Material(mat);
      if (out && out.isMaterial) {
        return out;
      }
    }
  } catch (_) {
    // Fallback cleanly if shader hook differs
  }
  return mat;
}

function createBadgeTexture(text, subtext, bgHex, borderHex, textHex) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = bgHex;
  ctx.fillRect(6, 6, canvas.width - 12, canvas.height - 12);

  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

  ctx.fillStyle = textHex;
  ctx.font = "bold 32px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, canvas.width * 0.5, subtext ? 46 : 64, canvas.width - 32);

  if (subtext) {
    ctx.fillStyle = borderHex;
    ctx.font = "bold 22px monospace";
    ctx.fillText(subtext, canvas.width * 0.5, 88, canvas.width - 32);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Ray vs AABB slab intersection distance. Returns Infinity if no hit.
 */
function intersectRayAABB(origin, dir, box, maxDist = 40) {
  let tmin = 0.0;
  let tmax = maxDist;

  if (Math.abs(dir.x) < 1e-8) {
    if (origin.x < box.minX || origin.x > box.maxX) return Infinity;
  } else {
    const inv = 1.0 / dir.x;
    let t1 = (box.minX - origin.x) * inv;
    let t2 = (box.maxX - origin.x) * inv;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
    }
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
    if (tmin > tmax) return Infinity;
  }

  if (Math.abs(dir.y) < 1e-8) {
    if (origin.y < box.minY || origin.y > box.maxY) return Infinity;
  } else {
    const inv = 1.0 / dir.y;
    let t1 = (box.minY - origin.y) * inv;
    let t2 = (box.maxY - origin.y) * inv;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
    }
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
    if (tmin > tmax) return Infinity;
  }

  if (Math.abs(dir.z) < 1e-8) {
    if (origin.z < box.minZ || origin.z > box.maxZ) return Infinity;
  } else {
    const inv = 1.0 / dir.z;
    let t1 = (box.minZ - origin.z) * inv;
    let t2 = (box.maxZ - origin.z) * inv;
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

// ============================================================================
// THIRD-PERSON ROOKIE AGENT PROTAGONIST RIG (1998 PS1 SURVIVAL-HORROR HOMAGE)
// ============================================================================
export class WeaponAndVisorRig {
  constructor(camera, scene = null) {
    this.camera = camera;
    this.scene = scene || (camera ? camera.parent : null);
    this.armed = false;
    this.visorActive = false;
    this.aiming = false;

    this.visorBlend = 0;
    this.recoil = 0;
    this.shovePhase = 0;
    this.aimHoldTimer = 0;
    this.flashTimer = 0;
    this.walkPhase = 0;
    this.leanYaw = 0;
    this.aimPitch = 0;

    this.root = new THREE.Group();
    this.root.name = "KeonLennedyRookieIntern";

    this._tmpMuzzle = new THREE.Vector3();
    this._buildRookieCharacter();

    // Tactical Shoulder Flashlight attached to camera aim
    this.flashlight = new THREE.SpotLight(0xfff4e0, 5.4, 28.0, 0.58, 0.46, 0.7);
    this.flashlight.position.set(-0.22, -0.08, -0.2);
    this.flashlightTarget = new THREE.Object3D();
    this.flashlightTarget.position.set(0.0, -0.02, -9.0);

    if (this.camera && typeof this.camera.add === "function") {
      this.camera.add(this.flashlight);
      this.camera.add(this.flashlightTarget);
      this.flashlight.target = this.flashlightTarget;
    }

    // Constant scene-mounted PointLights (never hidden with root/handGunGroup -> 0 shader recompiles!)
    this.heroRimLight = new THREE.PointLight(0x93c5fd, 1.35, 3.4, 0.85);
    this.heroRimLight.position.set(0.0, 2.15, 22.8);

    this.muzzleLight = new THREE.PointLight(0x67e8f9, 0.0, 4.8, 0.8);
    this.muzzleLight.position.set(0.0, 1.4, 22.5);

    // Pre-allocated Valve-style precision aim laser (visible only while holding RMB)
    this.aimLaserPosArr = new Float32Array(6);
    this.aimLaserGeo = new THREE.BufferGeometry();
    this.aimLaserGeo.setAttribute("position", new THREE.BufferAttribute(this.aimLaserPosArr, 3));
    this.aimLaserMat = new THREE.LineBasicMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: 0.56,
    });
    this.aimLaserLine = new THREE.Line(this.aimLaserGeo, this.aimLaserMat);
    this.aimLaserLine.frustumCulled = false;
    this.aimLaserLine.visible = false;

    this.aimLaserDotMat = safePS1(
      new THREE.MeshBasicMaterial({
        color: 0xfca5a5,
        transparent: true,
        opacity: 0.92,
      })
    );
    this.aimLaserDot = new THREE.Mesh(
      new THREE.BoxGeometry(0.032, 0.032, 0.032),
      this.aimLaserDotMat
    );
    this.aimLaserDot.visible = false;

    this.prewarmObjects = [
      this.root,
      this.handGunGroup,
      this.muzzleFlashGroup,
      this.visorEyeMesh,
      this.aimLaserLine,
      this.aimLaserDot,
    ];

    if (this.scene && typeof this.scene.add === "function") {
      this.attachToScene(this.scene);
    }
  }

  attachToScene(scene) {
    if (!scene || typeof scene.add !== "function") return;
    this.scene = scene;
    if (this.root.parent !== scene) scene.add(this.root);
    if (this.heroRimLight.parent !== scene) scene.add(this.heroRimLight);
    if (this.muzzleLight.parent !== scene) scene.add(this.muzzleLight);
    if (this.aimLaserLine.parent !== scene) scene.add(this.aimLaserLine);
    if (this.aimLaserDot.parent !== scene) scene.add(this.aimLaserDot);
  }

  setAiming(bool) {
    this.aiming = Boolean(bool);
    if (!this.aiming) {
      this.aimLaserLine.visible = false;
      this.aimLaserDot.visible = false;
    }
  }

  updateAimLaser(active, startVec, endVec, targetKind = "idle") {
    const show = Boolean(active && this.armed && startVec && endVec);
    this.aimLaserLine.visible = show;
    this.aimLaserDot.visible = show;
    if (!show) return;

    this.aimLaserPosArr[0] = startVec.x;
    this.aimLaserPosArr[1] = startVec.y;
    this.aimLaserPosArr[2] = startVec.z;
    this.aimLaserPosArr[3] = endVec.x;
    this.aimLaserPosArr[4] = endVec.y;
    this.aimLaserPosArr[5] = endVec.z;
    this.aimLaserGeo.attributes.position.needsUpdate = true;
    this.aimLaserDot.position.copy(endVec);

    if (targetKind === "head") {
      this.aimLaserMat.color.setHex(0xef4444);
      this.aimLaserDotMat.color.setHex(0xfecaca);
      this.aimLaserDot.scale.setScalar(1.35);
    } else if (targetKind === "hostile") {
      this.aimLaserMat.color.setHex(0xf59e0b);
      this.aimLaserDotMat.color.setHex(0xfde68a);
      this.aimLaserDot.scale.setScalar(1.05);
    } else if (targetKind === "cryo") {
      this.aimLaserMat.color.setHex(0x38bdf8);
      this.aimLaserDotMat.color.setHex(0xbae6fd);
      this.aimLaserDot.scale.setScalar(1.2);
    } else if (targetKind === "safe") {
      this.aimLaserMat.color.setHex(0x4f9d69);
      this.aimLaserDotMat.color.setHex(0x86efac);
      this.aimLaserDot.scale.setScalar(0.85);
    } else {
      this.aimLaserMat.color.setHex(0xd4d4d8);
      this.aimLaserDotMat.color.setHex(0xf4f3ef);
      this.aimLaserDot.scale.setScalar(0.9);
    }
  }

  toggleFlashlight(forceBool = undefined) {
    if (!this.flashlight) return false;
    const next = typeof forceBool === "boolean" ? forceBool : this.flashlight.intensity <= 0.05;
    this.flashlight.intensity = next ? 5.4 : 0.0;
    return next;
  }

  _buildRookieCharacter() {
    // 100% PS1-snapped materials -> zero relative drift between hero sub-meshes
    const navyShirtMat = safePS1(new THREE.MeshLambertMaterial({ color: 0x224678 }));
    const navyPantsMat = safePS1(new THREE.MeshLambertMaterial({ color: 0x193257 }));
    const vestMat = safePS1(new THREE.MeshLambertMaterial({ color: 0x1c222b }));
    const strapMat = safePS1(new THREE.MeshLambertMaterial({ color: 0x2c3542 }));
    const bootMat = safePS1(new THREE.MeshLambertMaterial({ color: 0x12151a }));
    const skinMat = safePS1(new THREE.MeshLambertMaterial({ color: 0xe3bca0 }));
    const whiteTeeMat = safePS1(new THREE.MeshLambertMaterial({ color: 0xf1f5f9 }));
    const hairTopMat = safePS1(new THREE.MeshLambertMaterial({ color: 0xc59659 }));
    const hairBangsMat = safePS1(new THREE.MeshLambertMaterial({ color: 0xd4a66a }));
    const hairBackMat = safePS1(new THREE.MeshLambertMaterial({ color: 0xa77942 }));
    const silverMat = safePS1(
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.3, metalness: 0.8 })
    );
    const cyanBadgeMat = safePS1(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    const eyeMat = safePS1(new THREE.MeshBasicMaterial({ color: 0x1e293b }));
    const gunBodyMat = safePS1(
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.75 })
    );
    this.serumMat = safePS1(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    const flashMat = safePS1(new THREE.MeshBasicMaterial({ color: 0xa5f3fc }));

    this.bodyPivot = new THREE.Group();
    this.root.add(this.bodyPivot);

    // Note on local coordinates:
    // Character front is +Z_local. Since root.rotation.y = cameraYaw + Math.PI,
    // x_local < 0 is anatomical/world RIGHT (matching right-shoulder camera),
    // and x_local > 0 is anatomical/world LEFT!

    // --- LEGS & COMBAT BOOTS (sequential non-overlapping segments pivoted at hips y = 0.88) ---
    this.rightLeg = new THREE.Group();
    this.rightLeg.position.set(-0.135, 0.88, 0);
    const rThigh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.38, 0.2), navyPantsMat);
    rThigh.position.y = -0.19;
    // Drop-leg holster mounted cleanly outside right thigh (x: -0.154..-0.094 vs thigh -0.09..+0.09)
    const rHolster = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.2, 0.14), bootMat);
    rHolster.position.set(-0.124, -0.21, 0.01);
    const rKnee = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.1, 0.22), strapMat);
    rKnee.position.set(0, -0.435, 0.01);
    const rBoot = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.39, 0.24), bootMat);
    rBoot.position.set(0, -0.685, 0.02);
    this.rightLeg.add(rThigh, rHolster, rKnee, rBoot);

    this.leftLeg = new THREE.Group();
    this.leftLeg.position.set(0.135, 0.88, 0);
    const lThigh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.38, 0.2), navyPantsMat);
    lThigh.position.y = -0.19;
    const lKnee = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.1, 0.22), strapMat);
    lKnee.position.set(0, -0.435, 0.01);
    const lBoot = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.39, 0.24), bootMat);
    lBoot.position.set(0, -0.685, 0.02);
    this.leftLeg.add(lThigh, lKnee, lBoot);

    this.bodyPivot.add(this.rightLeg, this.leftLeg);

    // --- TORSO, UTILITY BELT & ARMORED TACTICAL VEST (stacked non-overlapping layers at y = 0.88) ---
    this.torso = new THREE.Group();
    this.torso.position.set(0, 0.88, 0);

    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.09, 0.28), bootMat);
    belt.position.y = 0.045;
    // Front-only silver belt buckle proud of z = +0.14
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.024), silverMat);
    buckle.position.set(0, 0.045, 0.156);
    // Rear belt pouches proud of z = -0.14
    const rearPouchR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.11, 0.06), strapMat);
    rearPouchR.position.set(-0.13, 0.055, -0.174);
    const rearPouchL = rearPouchR.clone();
    rearPouchL.position.x = 0.13;

    // Stacked navy uniform waist band -> tactical vest -> upper shirt -> white collar tee (zero volume overlap!)
    const lowerShirt = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.06, 0.25), navyShirtMat);
    lowerShirt.position.y = 0.123;

    const armoredVest = new THREE.Mesh(new THREE.BoxGeometry(0.465, 0.41, 0.285), vestMat);
    armoredVest.position.y = 0.362;

    const upperShirt = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.052, 0.25), navyShirtMat);
    upperShirt.position.y = 0.596;

    const collarTee = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.034, 0.18), whiteTeeMat);
    collarTee.position.set(0, 0.642, 0.02);

    const shoulderPadR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.074, 0.29), strapMat);
    shoulderPadR.position.set(-0.255, 0.614, 0);
    shoulderPadR.rotation.z = 0.16;
    const shoulderPadL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.074, 0.29), strapMat);
    shoulderPadL.position.set(0.255, 0.614, 0);
    shoulderPadL.rotation.z = -0.16;

    // Stepped back plate (z: -0.165..-0.145) + glowing cyan badge stripe proud behind it (z: -0.183..-0.167)
    const backPlate = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.13, 0.02), strapMat);
    backPlate.position.set(0, 0.43, -0.155);
    const backStripe = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.038, 0.016), cyanBadgeMat);
    backStripe.position.set(0, 0.43, -0.175);
    const frontBadge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.07, 0.018), silverMat);
    frontBadge.position.set(0.11, 0.45, 0.155);

    this.torso.add(
      belt,
      buckle,
      rearPouchR,
      rearPouchL,
      lowerShirt,
      armoredVest,
      upperShirt,
      collarTee,
      shoulderPadR,
      shoulderPadL,
      backPlate,
      backStripe,
      frontBadge
    );

    // --- HEAD, NON-OVERLAPPING 90s PARTED CURTAIN HAIR & BIO-VISOR (y = 0.66 on torso) ---
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 0.66, 0.01);

    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.06, 0.13), skinMat);
    neck.position.y = 0.03;
    const headSkull = new THREE.Mesh(new THREE.BoxGeometry(0.236, 0.23, 0.24), skinMat);
    headSkull.position.y = 0.178;

    const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.032, 0.016), eyeMat);
    eyeR.position.set(-0.058, 0.182, 0.131);
    const eyeL = eyeR.clone();
    eyeL.position.x = 0.058;

    // Sculpted 90s Parted Curtain Hair with clean gaps between part seam, lobes, back, nape & side locks
    const hairPartSeam = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.052, 0.26), hairBackMat);
    hairPartSeam.position.set(0, 0.322, -0.005);

    const hairLobeR = new THREE.Mesh(new THREE.BoxGeometry(0.114, 0.062, 0.265), hairTopMat);
    hairLobeR.position.set(-0.074, 0.326, -0.005);
    hairLobeR.rotation.z = 0.08;

    const hairLobeL = new THREE.Mesh(new THREE.BoxGeometry(0.114, 0.062, 0.265), hairBangsMat);
    hairLobeL.position.set(0.074, 0.326, -0.005);
    hairLobeL.rotation.z = -0.08;

    const hairBackR = new THREE.Mesh(new THREE.BoxGeometry(0.116, 0.152, 0.054), hairTopMat);
    hairBackR.position.set(-0.064, 0.216, -0.152);
    hairBackR.rotation.z = 0.04;

    const hairBackL = new THREE.Mesh(new THREE.BoxGeometry(0.116, 0.152, 0.054), hairBangsMat);
    hairBackL.position.set(0.064, 0.216, -0.152);
    hairBackL.rotation.z = -0.04;

    const hairNape = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.072, 0.05), hairBackMat);
    hairNape.position.set(0, 0.098, -0.148);

    const hairSideR = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.175, 0.2), hairTopMat);
    hairSideR.position.set(-0.144, 0.202, -0.005);
    hairSideR.rotation.z = 0.1;

    const hairSideL = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.175, 0.2), hairBangsMat);
    hairSideL.position.set(0.144, 0.202, -0.005);
    hairSideL.rotation.z = -0.1;

    const bangR = new THREE.Mesh(new THREE.BoxGeometry(0.096, 0.155, 0.036), hairBangsMat);
    bangR.position.set(-0.078, 0.228, 0.146);
    bangR.rotation.z = 0.14;

    const bangL = new THREE.Mesh(new THREE.BoxGeometry(0.096, 0.165, 0.036), hairBangsMat);
    bangL.position.set(0.082, 0.222, 0.146);
    bangL.rotation.z = -0.18;

    this.visorEyeMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.268, 0.066, 0.032),
      safePS1(
        new THREE.MeshBasicMaterial({
          color: 0x22d3ee,
          transparent: true,
          opacity: 0.88,
        })
      )
    );
    this.visorEyeMesh.position.set(0, 0.184, 0.182);
    this.visorEyeMesh.visible = false;

    this.headGroup.add(
      neck,
      headSkull,
      eyeR,
      eyeL,
      hairPartSeam,
      hairLobeR,
      hairLobeL,
      hairBackR,
      hairBackL,
      hairNape,
      hairSideR,
      hairSideL,
      bangR,
      bangL,
      this.visorEyeMesh
    );
    this.torso.add(this.headGroup);

    // --- RIGHT (GUN) & LEFT (SUPPORT) ARMS (sequential non-overlapping segments, YXZ Euler order) ---
    this.rightArm = new THREE.Group();
    this.rightArm.rotation.order = "YXZ";
    this.rightArm.position.set(-0.31, 0.56, 0);
    const rSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.142, 0.2, 0.15), navyShirtMat);
    rSleeve.position.y = -0.1;
    const rForearm = new THREE.Mesh(new THREE.BoxGeometry(0.118, 0.2, 0.122), skinMat);
    rForearm.position.y = -0.305;
    const rGlove = new THREE.Mesh(new THREE.BoxGeometry(0.124, 0.11, 0.132), bootMat);
    rGlove.position.y = -0.465;
    this.rightArm.add(rSleeve, rForearm, rGlove);

    this.leftArm = new THREE.Group();
    this.leftArm.rotation.order = "YXZ";
    this.leftArm.position.set(0.31, 0.56, 0);
    const lSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.142, 0.2, 0.15), navyShirtMat);
    lSleeve.position.y = -0.1;
    const lForearm = new THREE.Mesh(new THREE.BoxGeometry(0.118, 0.2, 0.122), skinMat);
    lForearm.position.y = -0.305;
    const lGlove = new THREE.Mesh(new THREE.BoxGeometry(0.124, 0.11, 0.132), bootMat);
    lGlove.position.y = -0.465;
    this.leftArm.add(lSleeve, lForearm, lGlove);

    // --- 3D PNEUMATIC BIO-INJECTOR PISTOL IN TRUE WORLD-RIGHT HAND ---
    this.handGunGroup = new THREE.Group();
    this.handGunGroup.position.set(0, -0.48, 0.085);
    this.handGunGroup.rotation.x = Math.PI * 0.5;
    this.handGunGroup.visible = false;

    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.062, 0.22), gunBodyMat);
    receiver.position.set(0, 0.03, 0.08);
    // Serum vial stacked cleanly ON TOP of receiver (y: 0.064..0.092 vs receiver -0.001..0.061)
    const serumVial = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.028, 0.11), this.serumMat);
    serumVial.position.set(0, 0.078, 0.09);
    // Barrel stacked cleanly IN FRONT of receiver (z: 0.193..0.303 vs receiver -0.03..0.19)
    const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.032, 0.11), silverMat);
    barrel.position.set(0, 0.034, 0.248);

    this.muzzleAnchor = new THREE.Object3D();
    this.muzzleAnchor.position.set(0, 0.034, 0.318);

    // Non-overlapping 3-piece muzzle flash star
    this.muzzleFlashGroup = new THREE.Group();
    this.muzzleFlashGroup.position.copy(this.muzzleAnchor.position);
    this.muzzleFlashGroup.visible = false;
    const fVert = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.14, 0.022), flashMat);
    const fLeft = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.022, 0.022), flashMat);
    fLeft.position.x = -0.042;
    const fRight = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.022, 0.022), flashMat);
    fRight.position.x = 0.042;
    this.muzzleFlashGroup.add(fVert, fLeft, fRight);

    this.handGunGroup.add(receiver, serumVial, barrel, this.muzzleAnchor, this.muzzleFlashGroup);
    this.rightArm.add(this.handGunGroup);

    this.torso.add(this.rightArm, this.leftArm);
    this.bodyPivot.add(this.torso);
  }

  setArmed(bool) {
    this.armed = Boolean(bool);
    if (this.handGunGroup) {
      this.handGunGroup.visible = this.armed;
    }
  }

  markMaterialsNeedsUpdate() {
    this.root.traverse((node) => {
      if (node && node.isMesh && node.material) {
        const mats = Array.isArray(node.material) ? node.material : [node.material];
        for (const m of mats) {
          if (m) m.needsUpdate = true;
        }
      }
    });
  }

  equip() {
    this.setArmed(true);
  }

  isArmed() {
    return this.armed;
  }

  setVisor(_bool) {
    this.visorActive = false;
    if (this.visorEyeMesh) {
      this.visorEyeMesh.visible = false;
    }
  }

  setVisorActive(bool) {
    this.setVisor(bool);
  }

  getMuzzleWorldPosition(outVec = new THREE.Vector3()) {
    if (this.armed && this.muzzleAnchor) {
      this.root.updateMatrixWorld(true);
      this.muzzleAnchor.getWorldPosition(outVec);
      return outVec;
    }
    outVec.copy(this.root.position);
    outVec.y += 1.38;
    return outVec;
  }

  triggerShot() {
    if (!this.armed) return false;
    this.recoil = 1.0;
    this.aimHoldTimer = 1.35;
    this.flashTimer = 0.085;
    this.muzzleFlashGroup.visible = true;
    this.muzzleFlashGroup.rotation.z = Math.random() * Math.PI;
    this.getMuzzleWorldPosition(this._tmpMuzzle);
    this.muzzleLight.position.copy(this._tmpMuzzle);
    this.muzzleLight.intensity = 2.8;
    return true;
  }

  triggerFire() {
    return this.triggerShot();
  }

  playFire() {
    return this.triggerShot();
  }

  onShoot() {
    return this.triggerShot();
  }

  triggerShove() {
    this.shovePhase = 1.0;
    return true;
  }

  playShove() {
    return this.triggerShove();
  }

  syncTransform(
    px,
    floorY,
    pz,
    cameraYaw,
    cameraPitch = 0,
    strafeInput = 0,
    forwardInput = 0,
    camTooClose = false
  ) {
    this.root.position.set(px, floorY, pz);
    this.root.visible = !camTooClose;
    this.aimPitch = cameraPitch;

    const isAiming = this.aiming || this.visorActive || this.aimHoldTimer > 0.01 || this.shovePhase > 0.01;
    let targetLean = 0;
    if (!isAiming && (strafeInput !== 0 || forwardInput < 0)) {
      if (forwardInput >= 0) {
        targetLean = -strafeInput * 0.52;
      } else {
        targetLean = strafeInput * 0.42;
      }
    }
    this.leanYaw += (targetLean - this.leanYaw) * 0.22;
    this.root.rotation.y = cameraYaw + Math.PI + this.leanYaw;

    // Keep constant scene-mounted heroRimLight tracking right above/behind our hero's shoulders
    const rotY = this.root.rotation.y;
    this.heroRimLight.position.set(
      px - Math.sin(rotY) * 0.45,
      floorY + 2.15,
      pz - Math.cos(rotY) * 0.45
    );
    this.heroRimLight.intensity = camTooClose ? 0.0 : 1.35;
  }

  update(dt = 0.016, elapsed = 0, moveSpeed = 0, sprinting = false, visorActive = undefined) {
    if (typeof visorActive === "boolean") {
      this.setVisor(visorActive);
    }
    const safeDt = Math.min(Math.max(dt, 0.001), 0.1);
    if (this.handGunGroup) {
      this.handGunGroup.visible = this.armed;
    }

    this.recoil = Math.max(0, this.recoil - safeDt * 5.4);
    this.shovePhase = Math.max(0, this.shovePhase - safeDt * 3.2);
    this.aimHoldTimer = Math.max(0, this.aimHoldTimer - safeDt);

    if (this.flashTimer > 0) {
      this.flashTimer -= safeDt;
      if (this.flashTimer <= 0) {
        this.flashTimer = 0;
        this.muzzleFlashGroup.visible = false;
        this.muzzleLight.intensity = 0;
      } else {
        this.getMuzzleWorldPosition(this._tmpMuzzle);
        this.muzzleLight.position.copy(this._tmpMuzzle);
        this.muzzleLight.intensity = Math.max(0, (this.flashTimer / 0.085) * 2.8);
      }
    }

    const normSpeed = Math.min(1.4, Math.max(0, moveSpeed || 0) / 4.25);
    const strideFreq = sprinting ? 12.2 : 8.6;
    if (normSpeed > 0.05) {
      this.walkPhase += safeDt * strideFreq;
    } else {
      this.walkPhase += safeDt * 1.8;
    }

    const kickSin = Math.sin(this.shovePhase * Math.PI);

    // 1. Leg animation (Walk / Sprint / Right-Boot Action Front-Kick!)
    if (kickSin > 0.02) {
      this.rightLeg.rotation.x = -kickSin * 1.42;
      this.leftLeg.rotation.x = kickSin * 0.24;
      this.torso.rotation.x = -kickSin * 0.26;
      this.bodyPivot.position.y = kickSin * 0.05;
    } else if (normSpeed > 0.05) {
      const legAmp = sprinting ? 0.68 : 0.48;
      this.leftLeg.rotation.x = Math.sin(this.walkPhase) * legAmp;
      this.rightLeg.rotation.x = -Math.sin(this.walkPhase) * legAmp;
      this.bodyPivot.position.y = Math.abs(Math.cos(this.walkPhase)) * (sprinting ? 0.045 : 0.025);
      this.torso.rotation.x = sprinting ? 0.14 : 0.05;
    } else {
      this.leftLeg.rotation.x *= 0.82;
      this.rightLeg.rotation.x *= 0.82;
      this.bodyPivot.position.y = Math.sin(elapsed * 2.2) * 0.008;
      this.torso.rotation.x = 0.02 * Math.sin(elapsed * 2.2);
    }

    // 2. Two-Handed Weaver Pistol Stance (Right hand holds pistol on camera side, Left hand supports!)
    const isAimingStance =
      this.armed && (this.aiming || this.visorActive || this.aimHoldTimer > 0.01 || (!sprinting && normSpeed < 0.08));

    if (isAimingStance && kickSin <= 0.05) {
      const pitchOffset = Math.max(-0.55, Math.min(0.55, this.aimPitch));
      this.rightArm.rotation.x = -1.52 - pitchOffset + this.recoil * 0.34;
      this.rightArm.rotation.y = 0.14;
      this.rightArm.rotation.z = 0;

      this.leftArm.rotation.x = -1.46 - pitchOffset + this.recoil * 0.22;
      this.leftArm.rotation.y = -0.56;
      this.leftArm.rotation.z = 0;

      this.headGroup.rotation.x = -pitchOffset * 0.65;
      this.headGroup.rotation.y = 0;
    } else if (normSpeed > 0.05) {
      const armAmp = sprinting ? 0.56 : 0.36;
      this.leftArm.rotation.x = -Math.sin(this.walkPhase) * armAmp;
      this.leftArm.rotation.y = 0;
      this.rightArm.rotation.x = this.armed
        ? -0.58 + Math.sin(this.walkPhase) * (armAmp * 0.45)
        : Math.sin(this.walkPhase) * armAmp;
      this.rightArm.rotation.y = 0;
      this.headGroup.rotation.x = 0;
      this.headGroup.rotation.y = 0;
    } else {
      this.leftArm.rotation.x = -0.06 + Math.sin(elapsed * 1.9) * 0.02;
      this.leftArm.rotation.y = 0;
      this.rightArm.rotation.x = -0.06 - Math.sin(elapsed * 1.9) * 0.02;
      this.rightArm.rotation.y = 0;
      this.headGroup.rotation.x = -Math.max(-0.35, Math.min(0.35, this.aimPitch * 0.45));
      this.headGroup.rotation.y = Math.sin(elapsed * 0.9) * 0.04;
    }
  }
}

// ============================================================================
// ENTITY MANAGER (STALKERS, SITE-D BRUTE, SURVIVORS, POOLED FX & BIO-VISOR)
// ============================================================================
export class EntityManager {
  constructor(scene, world, audio = null) {
    this.scene = scene;
    this.world = world;
    this.audio = audio;

    this.root = new THREE.Group();
    this.root.name = "PrecinctEntitiesRoot";
    this.scene.add(this.root);

    this.fxGroup = new THREE.Group();
    this.fxGroup.name = "PrecinctCombatFX";
    this.scene.add(this.fxGroup);

    // Permanent scene-mounted Cryo Blast light (intensity = 0 at rest -> ZERO shader recompiles on detonation!)
    this.cryoBlastLight = new THREE.PointLight(0x22d3ee, 0.0, 9.8, 0.75);
    this.cryoBlastLight.position.set(0, -10, 0);
    this.scene.add(this.cryoBlastLight);
    this._cryoLightTimer = 0;
    this._cryoLightDuration = 0.65;

    this.raycaster = new THREE.Raycaster();
    this._tmpOrigin = new THREE.Vector3();
    this._tmpDir = new THREE.Vector3();
    this._tmpRight = new THREE.Vector3();
    this._tmpUp = new THREE.Vector3();
    this._tmpAimPoint = new THREE.Vector3();
    this._tmpMuzzleDir = new THREE.Vector3();
    this._tmpDesired = new THREE.Vector3();
    this._tmpResolved = new THREE.Vector3();
    this._tmpBestNav = new THREE.Vector3();
    this._tmpConePos = new THREE.Vector3();
    this._rayCandidates = [];

    this.enemies = [];
    this.survivors = [];
    this.prewarmObjects = [];

    this.enemiesSedated = 0;
    this.survivorsRescued = 0;
    this.friendlyFireCount = 0;
    this.survivorsLost = 0;

    this.scanTargetKey = null;
    this.scanProgress = 0;

    // Mipmapped survivor overhead marker textures (prewarmed at startup)
    this._texUnknown = createBadgeTexture(
      "[ ? ] UNKNOWN PERSON",
      "HOLD RMB TO SCAN",
      "rgba(24, 24, 27, 0.92)",
      "#fbbf24",
      "#fef3c7"
    );
    this._texSafe = createBadgeTexture(
      "SAFE PATIENT",
      "PRESS [E] TO RESCUE",
      "rgba(4, 47, 30, 0.95)",
      "#10b981",
      "#6ee7b7"
    );
    this._texRescued = createBadgeTexture(
      "RESCUED",
      "UNINFECTED",
      "rgba(5, 40, 26, 0.90)",
      "#34d399",
      "#d1fae5"
    );
    this.preloadTextures = [this._texUnknown, this._texSafe, this._texRescued];

    this._initCombatFXPools();
    this.reset();
  }

  _initCombatFXPools() {
    // 1. Pool of 4 reusable Dart Tracers (Line + Impact Spark) -> zero geometry/material allocations on LMB!
    this._tracerPool = [];
    this._tracerCursor = 0;
    const sparkGeo = new THREE.BoxGeometry(0.11, 0.11, 0.11);

    for (let i = 0; i < 4; i++) {
      const posArr = new Float32Array(6);
      const lineGeo = new THREE.BufferGeometry();
      lineGeo.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
      const lineMat = new THREE.LineBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.95,
      });
      const line = new THREE.Line(lineGeo, lineMat);
      line.frustumCulled = false;
      line.visible = false;

      const sparkMat = safePS1(
        new THREE.MeshBasicMaterial({
          color: 0xa5f3fc,
          transparent: true,
          opacity: 0.95,
        })
      );
      const spark = new THREE.Mesh(sparkGeo, sparkMat);
      spark.visible = false;

      this.fxGroup.add(line, spark);
      this.prewarmObjects.push(line, spark);
      this._tracerPool.push({
        active: false,
        age: 0,
        duration: 0.16,
        posArr,
        lineGeo,
        lineMat,
        line,
        sparkMat,
        spark,
      });
    }

    // 2. Pool of 2 reusable 3D Cryo-Shockwave & Ice-Shard Rigs -> zero first-shot lag, super crisp visual punch!
    this._cryoFXPool = [];
    this._cryoFXCursor = 0;

    const ringGeo = new THREE.RingGeometry(0.64, 1.0, 28);
    ringGeo.rotateX(-Math.PI * 0.5);
    const domeGeo = new THREE.IcosahedronGeometry(1.0, 1);
    const shardGeo = new THREE.BoxGeometry(0.13, 0.13, 0.13);

    for (let i = 0; i < 2; i++) {
      const group = new THREE.Group();
      group.visible = false;

      const ringMat = safePS1(
        new THREE.MeshBasicMaterial({
          color: 0x67e8f9,
          transparent: true,
          opacity: 0.92,
          side: THREE.DoubleSide,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -4,
          polygonOffsetUnits: -4,
        })
      );
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.position.y = 0.06;

      const domeMat = safePS1(
        new THREE.MeshBasicMaterial({
          color: 0x22d3ee,
          transparent: true,
          opacity: 0.34,
          wireframe: true,
          depthWrite: false,
        })
      );
      const domeMesh = new THREE.Mesh(domeGeo, domeMat);
      domeMesh.position.y = 0.35;

      const shardMat = safePS1(
        new THREE.MeshBasicMaterial({
          color: 0xcffafe,
          transparent: true,
          opacity: 0.95,
        })
      );

      const shards = [];
      for (let s = 0; s < 10; s++) {
        const sm = new THREE.Mesh(shardGeo, shardMat);
        group.add(sm);
        const angle = (s / 10) * Math.PI * 2 + (s % 2) * 0.22;
        shards.push({
          mesh: sm,
          vx: Math.cos(angle) * (3.6 + (s % 3) * 0.9),
          vy: 2.2 + (s % 4) * 0.55,
          vz: Math.sin(angle) * (3.6 + (s % 3) * 0.9),
          spinX: (s % 2 === 0 ? 1 : -1) * 7.5,
          spinY: 6.2,
        });
      }

      group.add(ringMesh, domeMesh);
      this.fxGroup.add(group);
      this.prewarmObjects.push(group);

      this._cryoFXPool.push({
        active: false,
        isBurstOnly: false,
        age: 0,
        duration: 0.65,
        maxRadius: 4.8,
        group,
        ringMesh,
        ringMat,
        domeMesh,
        domeMat,
        shardMat,
        shards,
      });
    }
  }

  _clearGroup(grp) {
    while (grp.children.length > 0) {
      grp.remove(grp.children[0]);
    }
  }

  setWorld(nextWorld) {
    this.world = nextWorld;
    this.fxGroup.traverse((node) => {
      if (node && node.isMesh && node.material) {
        node.material.needsUpdate = true;
      }
    });
    this.reset();
  }

  reset() {
    this._clearGroup(this.root);
    this.enemies = [];
    this.survivors = [];

    for (const tr of this._tracerPool) {
      tr.active = false;
      tr.line.visible = false;
      tr.spark.visible = false;
    }
    for (const cf of this._cryoFXPool) {
      cf.active = false;
      cf.group.visible = false;
    }
    this.cryoBlastLight.intensity = 0;
    this._cryoLightTimer = 0;

    this.enemiesSedated = 0;
    this.survivorsRescued = 0;
    this.friendlyFireCount = 0;
    this.survivorsLost = 0;
    this.scanTargetKey = null;
    this.scanProgress = 0;

    if (this.world && Array.isArray(this.world.cryoBarrels)) {
      for (const barrel of this.world.cryoBarrels) {
        if (typeof barrel.reset === "function") {
          barrel.reset();
        } else {
          barrel.detonated = false;
          if (barrel.collider) barrel.collider.enabled = true;
        }
      }
    }

    if (this.world && Array.isArray(this.world.shootTargets)) {
      for (const st of this.world.shootTargets) {
        if (typeof st.reset === "function") st.reset();
      }
    }

    const eSpawns = (this.world && this.world.enemySpawns) || [];
    for (const sp of eSpawns) {
      this._spawnEnemy(sp);
    }

    const sSpawns = (this.world && this.world.survivorSpawns) || [];
    for (const sp of sSpawns) {
      this._spawnSurvivor(sp);
    }
  }

  _buildArticulatedHumanoid(opts) {
    const scale = opts.scale || 1.0;
    const group = new THREE.Group();
    group.scale.setScalar(scale);

    const bodyPivot = new THREE.Group();
    group.add(bodyPivot);

    // 100% PS1-snapped materials -> zero relative vertex jitter on enemies/survivors
    const jacketMat = safePS1(new THREE.MeshLambertMaterial({ color: opts.jacketColor }));
    const pantsMat = safePS1(new THREE.MeshLambertMaterial({ color: opts.pantsColor }));
    const skinMat = safePS1(new THREE.MeshLambertMaterial({ color: opts.skinColor }));
    const eyeMat = safePS1(new THREE.MeshBasicMaterial({ color: opts.eyeColor }));
    const accentMat = safePS1(new THREE.MeshBasicMaterial({ color: opts.accentColor }));

    // Legs (pivoted at hips y = 0.84)
    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.14, 0.84, 0);
    const lLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.84, 0.2), pantsMat);
    lLegMesh.position.y = -0.42;
    leftLeg.add(lLegMesh);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(0.14, 0.84, 0);
    const rLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.84, 0.2), pantsMat);
    rLegMesh.position.y = -0.42;
    rightLeg.add(rLegMesh);
    bodyPivot.add(leftLeg, rightLeg);

    // Torso (pivoted at waist y = 0.84, strictly non-overlapping sub-layers!)
    const torso = new THREE.Group();
    torso.position.set(0, 0.84, 0);

    let gownStripeMat = null;
    if (opts.isSurvivor) {
      // Stacked 3-band quarantine scrubs: muted slate until scanned with Bio-Scanner [RMB / Q]!
      const gownLower = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.435, 0.28), jacketMat);
      gownLower.position.y = 0.2175;
      gownStripeMat = safePS1(new THREE.MeshLambertMaterial({ color: 0x475569 }));
      const gownStripe = new THREE.Mesh(
        new THREE.BoxGeometry(0.49, 0.08, 0.286),
        gownStripeMat
      );
      gownStripe.position.y = 0.48;
      const gownUpper = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.095, 0.28), jacketMat);
      gownUpper.position.y = 0.5725;
      torso.add(gownLower, gownStripe, gownUpper);
    } else {
      const chestMesh = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.62, 0.28), jacketMat);
      chestMesh.position.y = 0.31;
      torso.add(chestMesh);
    }

    if (opts.hostileVeins) {
      // Stepped front chest stain (z: 0.143..0.161) + split non-overlapping cross veins proud at z: 0.165..0.183
      const stainMat = safePS1(new THREE.MeshLambertMaterial({ color: 0x5c0c12 }));
      const stain = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.26, 0.018), stainMat);
      stain.position.set(0.02, 0.29, 0.152);

      const veinV = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.34, 0.018), accentMat);
      veinV.position.set(0, 0.34, 0.174);
      const veinHL = new THREE.Mesh(new THREE.BoxGeometry(0.104, 0.044, 0.018), accentMat);
      veinHL.position.set(-0.078, 0.38, 0.174);
      const veinHR = new THREE.Mesh(new THREE.BoxGeometry(0.104, 0.044, 0.018), accentMat);
      veinHR.position.set(0.078, 0.38, 0.174);
      torso.add(stain, veinV, veinHL, veinHR);
    }

    // Head & Glowing/Human Eyes proud of skull front z = +0.13
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.64, 0.03);
    const headVis = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.28, 0.26), skinMat);
    headVis.position.y = 0.14;
    headGroup.add(headVis);

    const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.038, 0.02), eyeMat);
    eyeL.position.set(-0.065, 0.16, 0.144);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.065;
    headGroup.add(eyeL, eyeR);
    torso.add(headGroup);

    // Arms (sequential non-overlapping Sleeve + Hand segments, 10mm clear of chest x = +-0.24)
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.328, 0.56, 0);
    const lArmSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.34, 0.16), jacketMat);
    lArmSleeve.position.y = -0.17;
    const lHand = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.24, 0.14), skinMat);
    lHand.position.y = -0.465;
    leftArm.add(lArmSleeve, lHand);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.328, 0.56, 0);
    const rArmSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.34, 0.16), jacketMat);
    rArmSleeve.position.y = -0.17;
    const rHand = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.24, 0.14), skinMat);
    rHand.position.y = -0.465;
    rightArm.add(rArmSleeve, rHand);

    if (opts.isBrute) {
      // Disjoint articulated shoulder pauldrons (+0.012..+0.122 above sleeve top 0.000) + rear harness & canister
      const harnessMat = safePS1(new THREE.MeshLambertMaterial({ color: 0x52525b }));
      const strapMat = safePS1(new THREE.MeshLambertMaterial({ color: 0xd97706 }));
      const pauldronL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.24), harnessMat);
      pauldronL.position.set(-0.005, 0.067, 0);
      leftArm.add(pauldronL);
      const pauldronR = pauldronL.clone();
      pauldronR.position.x = 0.005;
      rightArm.add(pauldronR);

      const backBelt = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.11, 0.026), strapMat);
      backBelt.position.set(0, 0.34, -0.156);
      const frontBelt = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.09, 0.022), strapMat);
      frontBelt.position.set(0, 0.11, 0.154);

      const canister = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.46, 10), accentMat);
      canister.position.set(0, 0.35, -0.302);
      torso.add(backBelt, frontBelt, canister);
    }

    torso.add(leftArm, rightArm);
    bodyPivot.add(torso);

    // Invisible Raycast Hitboxes (Valve-style collarbone-cleared body + crisp head hitbox)
    const headMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 0.48, 0.48),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    headMesh.position.y = 0.16;
    headGroup.add(headMesh);

    const bodyMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 1.22, 0.46),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    bodyMesh.position.set(0, 0.63, 0);
    bodyPivot.add(bodyMesh);

    return {
      group,
      bodyPivot,
      torso,
      headGroup,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      headMesh,
      bodyMesh,
      jacketMat,
      skinMat,
      eyeMat,
      accentMat,
      gownStripeMat,
    };
  }

  _spawnEnemy(sp) {
    const isBrute = sp.kind === "brute" || sp.type === "brute";
    const isFast = Boolean(sp.fast);

    // Distinct feral bio-hazard silhouette: dark stained coats, crimson veins & glowing amber/red eyes!
    const baseJacket = sp.jacketColor ?? (isBrute ? 0x3b2620 : isFast ? 0x28212b : 0x2c2329);
    const baseSkin = sp.skinColor ?? (isBrute ? 0x9c8e82 : 0xb8ab9c);
    const baseEye = sp.eyeColor ?? (isBrute ? 0xf59e0b : 0xef4444);

    const rig = this._buildArticulatedHumanoid({
      scale: sp.scale || (isBrute ? 1.35 : 1.0),
      jacketColor: baseJacket,
      pantsColor: sp.pantsColor ?? (isBrute ? 0x1c1917 : 0x1b1922),
      skinColor: baseSkin,
      eyeColor: baseEye,
      accentColor: sp.accentColor ?? (isBrute ? 0xd97706 : 0x991b1b),
      hostileVeins: true,
      isBrute,
    });

    const floorY = this.world.getFloorHeightAt(sp.x, sp.z);
    rig.group.position.set(sp.x, floorY, sp.z);
    rig.group.rotation.y = sp.yaw || 0;
    rig.torso.rotation.x = isBrute ? 0.16 : 0.25;
    this.root.add(rig.group);

    const maxHp = sp.hp || (isBrute ? 5 : 2);
    const enemy = {
      id: sp.id,
      kind: isBrute ? "brute" : "stalker",
      type: isBrute ? "brute" : "stalker",
      isBrute,
      isFast,
      baseJacket,
      baseSkin,
      baseEye,
      hp: maxHp,
      maxHp,
      speed: sp.speed || (isBrute ? 2.15 : isFast ? 3.25 : 2.6),
      damage: sp.damage || (isBrute ? 26 : 16),
      radius: isBrute ? 0.48 : 0.36,
      zoneId: sp.zoneId || this.world.getZoneAt(sp.x, sp.z).id,
      connectedZones: Array.isArray(sp.connectedZones) ? sp.connectedZones : [],
      position: rig.group.position,
      group: rig.group,
      rig,
      headMesh: rig.headMesh,
      bodyMesh: rig.bodyMesh,
      aggroed: Boolean(sp.startAggroed),
      wasAggroed: Boolean(sp.startAggroed),
      alertedByShot: Boolean(sp.startAggroed),
      sedated: false,
      collapseAnim: 0,
      stunTimer: 0,
      freezeTimer: 0,
      hitFlashTimer: 0,
      attackCooldown: 0.45,
      attackLunge: 0,
      animSeed: Math.random() * 10,
      patrolA: sp.patrolA ? sp.patrolA.clone() : new THREE.Vector3(sp.x, floorY, sp.z),
      patrolB: sp.patrolB ? sp.patrolB.clone() : new THREE.Vector3(sp.x, floorY, sp.z),
      patrolForward: true,
      scanned: false,
      stampId: sp.stampId !== undefined ? sp.stampId : isBrute ? "stamp_confounding" : null,
      stampSlot: sp.stampSlot !== undefined ? sp.stampSlot : isBrute ? 3 : null,
      toString() {
        return sp.title || (isBrute ? "Site-D Heavy Brute" : isFast ? "Feral Morgue Stalker" : "Feral Metabolic Stalker");
      },
      readout: sp.readout || (isBrute
        ? {
            title: "SITE-D HEAVY BRUTE",
            badge: "INFECTED HOSTILE",
            status: "Older/sicker Site-D cohort (Day-0 HbA1c 8.9%). Shoot Cryo tank to freeze!",
            lines: [
              "Older, sicker Site-D cohort (baseline confounding) – shoot nearby Cryo tank to freeze!",
            ],
            hint: "Shoot nearby Cryo tank, then press [F] to shatter!",
          }
        : {
            title: isFast ? "MORGUE STALKER" : "INFECTED STALKER",
            badge: "INFECTED HOSTILE",
            status: "Confirmed infected – aim for head (1-dart sedation) or [F] kick.",
            lines: [
              "Confirmed infected! Headshot = 1-dart sedation, or press [F] to kick back.",
            ],
            hint: "Shoot head or press [F] to kick.",
          }),
    };

    rig.headMesh.userData.entityKind = "enemy_head";
    rig.headMesh.userData.enemy = enemy;
    rig.bodyMesh.userData.entityKind = "enemy_body";
    rig.bodyMesh.userData.enemy = enemy;

    this.enemies.push(enemy);
  }

  _spawnSurvivor(sp) {
    const baseJacket = 0x1b6b7a;
    const baseSkin = 0xd6b8a0;
    const rig = this._buildArticulatedHumanoid({
      scale: 0.98,
      jacketColor: baseJacket,
      pantsColor: 0x1a3644,
      skinColor: baseSkin,
      eyeColor: 0x1e293b,
      accentColor: 0x34d399,
      hostileVeins: false,
      isSurvivor: true,
    });
    if (rig.gownStripeMat) {
      rig.gownStripeMat.color.setHex(0x34d399);
    }

    const floorY = this.world.getFloorHeightAt(sp.x, sp.z);
    rig.group.position.set(sp.x, floorY, sp.z);
    rig.group.rotation.y = sp.yaw || 0;
    this.root.add(rig.group);

    const badgeMat = new THREE.SpriteMaterial({
      map: this._texUnknown,
      transparent: true,
      depthTest: true,
    });
    const badgeSprite = new THREE.Sprite(badgeMat);
    badgeSprite.scale.set(1.55, 0.43, 1);
    badgeSprite.position.set(0, 2.08, 0);
    // Hidden in 3D framebuffer so survivors never display a giant floating 3D billboard above their heads
    badgeSprite.visible = false;
    rig.group.add(badgeSprite);

    const is121 = sp.id === "SUBJ-121";
    const defaultReadout = is121
      ? {
          title: "PATIENT SUBJ-121 (UNINFECTED – CLINIC C)",
          badge: "SAFE – DO NOT SHOOT",
          status: "63.0 mmol/mol (European scale) = normal 7.9% blood sugar! Press [E] to rescue.",
          lines: [
            "European Clinic C recorded 63.0 mmol/mol (= normal 7.9% on US scale). Walk up and press [E] to rescue.",
          ],
          hint: "Walk close and press [E] to rescue (+5 Darts).",
        }
      : {
          title: "PATIENT SUBJ-019 (UNINFECTED – CLINIC A)",
          badge: "SAFE – DO NOT SHOOT",
          status: "ALT = -1.0 just means a clotted blood tube (blood sugar 6.60% is normal)! Press [E] to rescue.",
          lines: [
            "Lab code ALT = -1.0 means the blood sample clotted in the tube – SUBJ-019 is healthy! Press [E] to rescue.",
          ],
          hint: "Walk close and press [E] to rescue (+1 Med-Gel).",
        };
    const readout = sp.readout || defaultReadout;

    const survivor = {
      id: sp.id,
      name: sp.name || sp.id,
      subjectId: sp.id,
      siteId: sp.siteId,
      kind: "survivor",
      type: "survivor",
      position: rig.group.position,
      group: rig.group,
      rig,
      badgeSprite,
      badgeMat,
      headMesh: rig.headMesh,
      bodyMesh: rig.bodyMesh,
      scanned: false,
      rescued: false,
      _rescueProcessed: false,
      flinchTimer: 0,
      dartsReward: sp.dartsReward !== undefined ? sp.dartsReward : is121 ? 5 : 0,
      medGelReward: sp.medGelReward !== undefined ? sp.medGelReward : is121 ? 0 : 1,
      stampId: sp.stampId || "stamp_artifact",
      stampSlot: sp.stampSlot || 2,
      rescueTitle:
        sp.rescueTitle ||
        (is121
          ? "SUBJ-121 SAFE – EUROPEAN LAB SCALE (+5 DARTS)"
          : "SUBJ-019 SAFE – CLOTTED BLOOD TUBE (+1 MED-GEL)"),
      rescueMessage: sp.rescueMessage || null,
      rescueNote:
        sp.rescueNote ||
        (is121
          ? "European Clinic C recorded blood sugar as 63.0 mmol/mol (= normal 7.9% in US %). Healthy trial patient!"
          : "Lab error code ALT = -1.0 just means the blood tube clotted – blood sugar (6.60%) is normal and uninfected!"),
      prompt: sp.prompt || (is121
        ? "Rescue Patient SUBJ-121 (+5 Darts)"
        : "Rescue Patient SUBJ-019 (+1 Med-Gel)"),
      isLocked: typeof sp.isLocked === "function" ? sp.isLocked : null,
      readout,
    };

    rig.headMesh.userData.entityKind = "survivor";
    rig.headMesh.userData.survivor = survivor;
    rig.bodyMesh.userData.entityKind = "survivor";
    rig.bodyMesh.userData.survivor = survivor;

    this.survivors.push(survivor);
  }

  _ensureCameraInScene(camera) {
    if (camera && !camera.parent && this.scene) {
      this.scene.add(camera);
    }
  }

  _updateRaycastMatrices(camera) {
    camera.updateMatrixWorld(true);
    this.root.updateMatrixWorld(true);
    const barrels = (this.world && this.world.cryoBarrels) || [];
    for (let i = 0; i < barrels.length; i++) {
      if (barrels[i].group) barrels[i].group.updateMatrixWorld(true);
    }
    const sTargets = (this.world && this.world.shootTargets) || [];
    for (let i = 0; i < sTargets.length; i++) {
      if (sTargets[i].group) sTargets[i].group.updateMatrixWorld(true);
    }
  }

  _computeWallHitDistance(origin, dir, maxDist) {
    let best = maxDist;
    const cols = (this.world && this.world.colliders) || [];
    for (let i = 0; i < cols.length; i += 1) {
      const c = cols[i];
      if (!c.enabled) continue;
      const cid = String(c.id || "");
      // Allow darts & scanner beams to pass through open prison bars, grates, low guardrails, and pedestals
      if (
        cid.startsWith("cryo_") ||
        cid.includes("_bars_") ||
        cid.includes("portcullis") ||
        cid.includes("pit_guard") ||
        cid.includes("channel_guard") ||
        cid.includes("chasm") ||
        cid.includes("_ped")
      ) {
        continue;
      }
      const d = intersectRayAABB(origin, dir, c, best);
      if (d < best) {
        best = d;
      }
    }
    return best;
  }

  _hasLineOfSight(ax, ay, az, bx, by, bz) {
    const dx = bx - ax;
    const dy = by - ay;
    const dz = bz - az;
    const dist = Math.hypot(dx, dy, dz);
    if (dist < 0.05) return true;
    this._tmpOrigin.set(ax, ay, az);
    this._tmpDir.set(dx / dist, dy / dist, dz / dist);
    const wallDist = this._computeWallHitDistance(this._tmpOrigin, this._tmpDir, dist);
    return wallDist >= dist - 0.15;
  }

  _spawnDartTracer(startVec, endVec, colorHex = 0x38bdf8) {
    const slot = this._tracerPool[this._tracerCursor];
    this._tracerCursor = (this._tracerCursor + 1) % this._tracerPool.length;

    slot.posArr[0] = startVec.x;
    slot.posArr[1] = startVec.y;
    slot.posArr[2] = startVec.z;
    slot.posArr[3] = endVec.x;
    slot.posArr[4] = endVec.y;
    slot.posArr[5] = endVec.z;
    slot.lineGeo.attributes.position.needsUpdate = true;

    slot.lineMat.color.setHex(colorHex);
    slot.lineMat.opacity = 0.95;
    slot.sparkMat.color.setHex(colorHex === 0xf43f5e ? 0xfda4af : 0xa5f3fc);
    slot.sparkMat.opacity = 0.95;
    slot.spark.position.copy(endVec);
    slot.spark.scale.setScalar(1.0);

    slot.age = 0;
    slot.active = true;
    slot.line.visible = true;
    slot.spark.visible = true;
  }

  _spawnCryoShockwaveFX(wx, floorY, wz, isBurstOnly = false) {
    const slot = this._cryoFXPool[this._cryoFXCursor];
    this._cryoFXCursor = (this._cryoFXCursor + 1) % this._cryoFXPool.length;

    slot.group.position.set(wx, floorY, wz);
    slot.age = 0;
    slot.duration = isBurstOnly ? 0.38 : 0.65;
    slot.maxRadius = isBurstOnly ? 1.45 : 4.8;
    slot.isBurstOnly = isBurstOnly;
    slot.active = true;
    slot.group.visible = true;

    slot.ringMesh.visible = !isBurstOnly;
    slot.domeMesh.visible = !isBurstOnly;
    slot.ringMesh.scale.setScalar(0.35);
    slot.domeMesh.scale.setScalar(0.35);
    slot.ringMat.opacity = 0.92;
    slot.domeMat.opacity = 0.36;
    slot.shardMat.opacity = 0.95;

    for (let s = 0; s < slot.shards.length; s++) {
      const sh = slot.shards[s];
      sh.mesh.position.set(0, isBurstOnly ? 0.95 : 0.55, 0);
      sh.mesh.rotation.set(s * 0.4, s * 0.7, 0);
      sh.mesh.scale.setScalar(isBurstOnly ? 0.85 : 1.0);
    }

    if (!isBurstOnly) {
      this.cryoBlastLight.position.set(wx, floorY + 1.05, wz);
      this.cryoBlastLight.intensity = 3.6;
      this._cryoLightDuration = 0.65;
      this._cryoLightTimer = 0.65;
    }
  }

  _triggerCryoDetonation(barrel) {
    if (!barrel || barrel.detonated) return [];
    if (typeof barrel.detonate === "function") {
      barrel.detonate();
    } else {
      barrel.detonated = true;
      if (barrel.collider) barrel.collider.enabled = false;
    }

    try {
      this.audio?.playCryoExplosion?.();
    } catch (_) {
      // Non-fatal
    }

    const floorY = this.world.getFloorHeightAt(barrel.position.x, barrel.position.z);
    this._spawnCryoShockwaveFX(barrel.position.x, floorY, barrel.position.z, false);

    // Deal 3 damage + 4.0s deep freeze to all living enemies within 4.8m
    const affected = [];
    for (const enemy of this.enemies) {
      if (enemy.sedated) continue;
      const d = Math.hypot(
        enemy.position.x - barrel.position.x,
        enemy.position.z - barrel.position.z
      );
      if (d <= 4.8) {
        enemy.hp -= 3;
        enemy.aggroed = true;
        enemy.alertedByShot = true;
        enemy.freezeTimer = Math.max(enemy.freezeTimer, 4.0);
        enemy.hitFlashTimer = 0.35;
        if (enemy.hp <= 0 && !enemy.sedated) {
          this._markEnemySedated(enemy);
        }
        affected.push(enemy);
      }
    }
    return affected;
  }

  _markEnemySedated(enemy) {
    if (enemy.sedated) return;
    enemy.sedated = true;
    enemy.hp = 0;
    enemy.freezeTimer = 0;
    enemy.stunTimer = 0;
    this.enemiesSedated += 1;
    enemy.rig.eyeMat.color.setHex(0x0ea5e9);
    enemy.rig.accentMat.color.setHex(0x0284c7);
  }

  _populateShootCandidates(outArr) {
    outArr.length = 0;
    for (let i = 0; i < this.enemies.length; i++) {
      const enemy = this.enemies[i];
      if (!enemy.sedated) {
        outArr.push(enemy.headMesh, enemy.bodyMesh);
      }
    }
    for (let i = 0; i < this.survivors.length; i++) {
      const surv = this.survivors[i];
      // Keep ALL living civilians hittable (before AND after rescue!) so shooting civilians always counts Friendly Fire!
      if (!surv.casualty && surv.group && surv.group.visible !== false) {
        outArr.push(surv.headMesh, surv.bodyMesh);
      }
    }
    const barrels = (this.world && this.world.cryoBarrels) || [];
    for (let i = 0; i < barrels.length; i++) {
      const b = barrels[i];
      if (!b.detonated && b.hitMesh) {
        outArr.push(b.hitMesh);
      }
    }
    const sTargets = (this.world && this.world.shootTargets) || [];
    for (let i = 0; i < sTargets.length; i++) {
      const st = sTargets[i];
      if (!st.broken && st.enabled && st.hitMesh) {
        outArr.push(st.hitMesh);
      }
    }
    return outArr;
  }

  /**
   * Valve-style head-priority resolver: if a ray clips a hunched enemy's upper chest/collar
   * AND also intersects their head hitbox within 0.65m along the same ray, award HEADSHOT.
   */
  _resolveHeadPriorityHit(hits, wallDist) {
    if (!hits || hits.length === 0) return null;
    const maxD = wallDist + 0.08;
    const first = hits[0];
    if (!first || first.distance > maxD) return null;
    if (first.object?.userData?.entityKind === "enemy_body") {
      const targetEnemy = first.object.userData.enemy;
      for (let i = 1; i < hits.length; i++) {
        const h = hits[i];
        if (h.distance > maxD || h.distance > first.distance + 0.65) break;
        if (h.object?.userData?.entityKind === "enemy_head" && h.object.userData.enemy === targetEnemy) {
          return h;
        }
      }
    }
    return first;
  }

  /**
   * Cancels subtle PS1 vertex-snap (uSnap=360) visual offset on enemy heads without auto-aiming
   * through walls or overriding a safe survivor in front of the ray.
   */
  _findSnapForgivenHeadHit(origin, dir, wallDist, allowRadius = 0.24) {
    // Never forgive a head shot if a living civilian sits directly along the sightline
    for (let i = 0; i < this.survivors.length; i++) {
      const s = this.survivors[i];
      if (s.casualty || !s.group || s.group.visible === false) continue;
      const sx = s.position.x - origin.x;
      const sy = s.position.y + 1.05 - origin.y;
      const sz = s.position.z - origin.z;
      const sProj = sx * dir.x + sy * dir.y + sz * dir.z;
      if (sProj > 0.2 && sProj < wallDist) {
        const sPerpSq = sx * sx + sy * sy + sz * sz - sProj * sProj;
        if (sPerpSq <= 0.34 * 0.34) return null;
      }
    }

    let bestHit = null;
    let bestDist = wallDist + 0.05;
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (e.sedated || !e.headMesh) continue;
      e.headMesh.getWorldPosition(this._tmpConePos);
      const dx = this._tmpConePos.x - origin.x;
      const dy = this._tmpConePos.y - origin.y;
      const dz = this._tmpConePos.z - origin.z;
      const proj = dx * dir.x + dy * dir.y + dz * dir.z;
      if (proj <= 0.25 || proj >= bestDist) continue;
      const perpSq = Math.max(0, dx * dx + dy * dy + dz * dz - proj * proj);
      const r = allowRadius * (e.group?.scale?.x || 1.0);
      if (perpSq <= r * r) {
        bestDist = proj;
        bestHit = {
          object: e.headMesh,
          distance: proj,
          point: this._tmpConePos.clone(),
        };
      }
    }
    return bestHit;
  }

  /**
   * Lightweight live crosshair target probe so the player gets instant visual affordance
   * on shootable Cryo-Barrels, infected hostiles, headshots, and safe trial patients.
   */
  getReticleTarget(camera, isAiming = false) {
    if (!camera) return { kind: "idle", label: "", hitPoint: null };
    this._ensureCameraInScene(camera);
    this._updateRaycastMatrices(camera);

    camera.getWorldPosition(this._tmpOrigin);
    camera.getWorldDirection(this._tmpDir).normalize();

    const maxRange = 28.0;
    const wallDist = this._computeWallHitDistance(this._tmpOrigin, this._tmpDir, maxRange);
    const defaultPoint = this._tmpOrigin.clone().addScaledVector(this._tmpDir, wallDist);

    this.raycaster.set(this._tmpOrigin, this._tmpDir);
    this.raycaster.near = 0.12;
    this.raycaster.far = wallDist + 0.08;

    const candidates = this._populateShootCandidates(this._rayCandidates);
    const hits = this.raycaster.intersectObjects(candidates, false);
    let topHit = this._resolveHeadPriorityHit(hits, wallDist);
    if (!topHit) {
      topHit = this._findSnapForgivenHeadHit(this._tmpOrigin, this._tmpDir, wallDist, isAiming ? 0.26 : 0.21);
    }

    if (topHit) {
      const obj = topHit.object;
      const hitPoint = topHit.point ? topHit.point.clone() : defaultPoint;
      if (obj.userData.cryoBarrel) {
        return { kind: "cryo", label: "SHOOT: CRYO BLAST", hitPoint };
      }
      if (obj.userData.shootTarget) {
        return { kind: "cryo", label: obj.userData.shootTarget.reticleLabel || "SHOOT: BREAK LOCK", hitPoint };
      }
      if (obj.userData.enemy) {
        const isHead = obj.userData.entityKind === "enemy_head";
        const e = obj.userData.enemy;
        if (e.freezeTimer > 0) {
          return { kind: "cryo", label: "FROZEN – [F] SHATTER!", hitPoint };
        }
        return isHead
          ? { kind: "head", label: "HEADSHOT", hitPoint }
          : { kind: "hostile", label: "HOSTILE", hitPoint };
      }
      if (obj.userData.survivor) {
        const s = obj.userData.survivor;
        return {
          kind: "safe",
          label: s.rescued ? "SAFE PATIENT ✓" : "SAFE PATIENT – [E] RESCUE",
          hitPoint,
        };
      }
    }

    // Gentle cone affordance specifically for intact Cryo-Barrels within 13m (~3.5 deg)
    const barrels = (this.world && this.world.cryoBarrels) || [];
    for (let i = 0; i < barrels.length; i++) {
      const b = barrels[i];
      if (b.detonated) continue;
      const dx = b.position.x - this._tmpOrigin.x;
      const dy = b.position.y + 0.15 - this._tmpOrigin.y;
      const dz = b.position.z - this._tmpOrigin.z;
      const dist = Math.hypot(dx, dy, dz);
      if (dist > 0.3 && dist <= Math.min(13.0, wallDist + 0.35)) {
        const dot = (dx * this._tmpDir.x + dy * this._tmpDir.y + dz * this._tmpDir.z) / dist;
        const perp = dist * Math.sqrt(Math.max(0, 1 - dot * dot));
        if (dot > 0.96 && perp <= 0.58) {
          return { kind: "cryo", label: "SHOOT: CRYO BLAST", hitPoint: b.position.clone() };
        }
      }
    }

    return { kind: "idle", label: "", hitPoint: defaultPoint };
  }

  fireDart(camera, customMuzzleWorldPos = null, isAiming = false) {
    if (!camera) {
      return { hit: false, type: "miss" };
    }
    this._ensureCameraInScene(camera);
    this._updateRaycastMatrices(camera);

    camera.getWorldPosition(this._tmpOrigin);
    camera.getWorldDirection(this._tmpDir).normalize();
    this._tmpRight.setFromMatrixColumn(camera.matrixWorld, 0).normalize();
    this._tmpUp.setFromMatrixColumn(camera.matrixWorld, 1).normalize();

    const muzzleStart = customMuzzleWorldPos
      ? customMuzzleWorldPos.clone()
      : this._tmpOrigin
          .clone()
          .addScaledVector(this._tmpRight, 0.18)
          .addScaledVector(this._tmpUp, -0.18)
          .addScaledVector(this._tmpDir, 0.42);

    const maxRange = 36.0;
    const wallDist = this._computeWallHitDistance(this._tmpOrigin, this._tmpDir, maxRange);

    this.raycaster.set(this._tmpOrigin, this._tmpDir);
    this.raycaster.near = 0.1;
    this.raycaster.far = wallDist + 0.08;

    const candidates = this._populateShootCandidates(this._rayCandidates);
    const hits = this.raycaster.intersectObjects(candidates, false);
    let topHit = this._resolveHeadPriorityHit(hits, wallDist);

    if (!topHit) {
      topHit = this._findSnapForgivenHeadHit(this._tmpOrigin, this._tmpDir, wallDist, isAiming ? 0.26 : 0.21);
    }

    // Converged Third-Person CQB Raycast:
    // If an enemy rushes point-blank (< 3.8m in front of Keon's chest), cast a converged ray
    // from the pistol muzzle to the camera aimPoint so point-blank CQB shots ALWAYS connect!
    if (!topHit) {
      this._tmpAimPoint.copy(this._tmpOrigin).addScaledVector(this._tmpDir, wallDist);
      this._tmpMuzzleDir.subVectors(this._tmpAimPoint, muzzleStart);
      const muzzleToAimDist = this._tmpMuzzleDir.length();
      if (muzzleToAimDist > 0.15) {
        this._tmpMuzzleDir.divideScalar(muzzleToAimDist);
        const cqbMax = Math.min(3.8, muzzleToAimDist);
        const muzzleWall = this._computeWallHitDistance(muzzleStart, this._tmpMuzzleDir, cqbMax);
        this.raycaster.set(muzzleStart, this._tmpMuzzleDir);
        this.raycaster.near = 0.05;
        this.raycaster.far = muzzleWall + 0.05;

        const cqbHits = this.raycaster.intersectObjects(candidates, false);
        const cqbResolved = this._resolveHeadPriorityHit(cqbHits, muzzleWall);
        if (cqbResolved) {
          const cObj = cqbResolved.object;
          if (cObj.userData.enemy || cObj.userData.cryoBarrel || cObj.userData.shootTarget) {
            topHit = cqbResolved;
          } else if (cObj.userData.survivor) {
            // Register CQB shots fired directly toward a civilian's torso/head
            const sPos = cObj.userData.survivor.position;
            const sdx = sPos.x - this._tmpOrigin.x;
            const sdy = sPos.y + 1.0 - this._tmpOrigin.y;
            const sdz = sPos.z - this._tmpOrigin.z;
            const sLen = Math.hypot(sdx, sdy, sdz) || 1;
            const aimOnSurv = (sdx * this._tmpDir.x + sdy * this._tmpDir.y + sdz * this._tmpDir.z) / sLen;
            if (aimOnSurv >= 0.94) {
              topHit = cqbResolved;
            }
          }
        }
      }
    }

    if (topHit) {
      const obj = topHit.object;
      const hitPoint = topHit.point.clone();

      // 1. Cryo-Canister Detonation
      if (obj.userData.cryoBarrel) {
        const barrel = obj.userData.cryoBarrel;
        this._spawnDartTracer(muzzleStart, hitPoint, 0x67e8f9);
        const affected = this._triggerCryoDetonation(barrel);
        const cryoKills = affected.filter((e) => e.sedated).length;
        return {
          hit: true,
          type: "cryo",
          barrel,
          affectedCount: affected.length,
          killed: cryoKills > 0,
          neutralized: cryoKills > 0,
          point: hitPoint,
          message: `CRYO-CANISTER DETONATED! ${affected.length} HOST(S) FROZEN!`,
        };
      }

      // 1B. Tomb Raider / Uncharted Shootable Puzzle Lock / Shear-Pin
      if (obj.userData.shootTarget) {
        const st = obj.userData.shootTarget;
        this._spawnDartTracer(muzzleStart, hitPoint, 0xfbbf24);
        const snapped = st.triggerHit();
        if (snapped) {
          this.audio?.playLockSnap?.();
        }
        return {
          hit: true,
          type: "puzzle_lock",
          lockId: st.id,
          title: st.title,
          snapped,
          point: hitPoint,
          message: `${st.title} SNAPPED!`,
        };
      }

      // 2. Hostile Enemy (Headshot = 2 DMG instant Stalker sedation; Body = 1 DMG)
      if (obj.userData.enemy) {
        const enemy = obj.userData.enemy;
        const isHeadshot = obj.userData.entityKind === "enemy_head";
        const damage = isHeadshot ? 2 : 1;

        enemy.hp -= damage;
        enemy.hitFlashTimer = 0.24;
        enemy.stunTimer = Math.max(enemy.stunTimer, isHeadshot ? 0.55 : 0.32);
        enemy.alertedByShot = true;
        if (!enemy.wasAggroed) {
          enemy.wasAggroed = true;
          enemy.aggroed = true;
          this.audio?.playStalkerAlert?.();
        } else {
          enemy.aggroed = true;
        }

        this._spawnDartTracer(muzzleStart, hitPoint, isHeadshot ? 0xa5f3fc : 0x38bdf8);

        let sedatedNow = false;
        if (enemy.hp <= 0) {
          this._markEnemySedated(enemy);
          sedatedNow = true;
        }

        return {
          hit: true,
          type: "enemy",
          enemyType: enemy.kind,
          critical: isHeadshot,
          headshot: isHeadshot,
          damage,
          sedated: sedatedNow,
          killed: sedatedNow,
          entity: enemy,
          point: hitPoint,
          message: sedatedNow
            ? isHeadshot
              ? "CRITICAL SERUM HEADSHOT – HOST SEDATED!"
              : "HOST TRANQUILIZED & SEDATED!"
            : isHeadshot
              ? `CRITICAL HIT! (${enemy.hp}/${enemy.maxHp} HP REMAINING)`
              : `SERUM DART HIT (${enemy.hp}/${enemy.maxHp} HP REMAINING)`,
        };
      }

      // 3. Uninfected Trial Survivor (Friendly-Fire Penalty without soft-locking)
      if (obj.userData.survivor) {
        const survivor = obj.userData.survivor;
        this.friendlyFireCount += 1;
        survivor.hits = (survivor.hits || 0) + 1;
        survivor.flinchTimer = 0.65;
        let casualty = false;
        if (survivor.hits >= 2 && !survivor.casualty) {
          // Second hit: the patient is lost for good (no rescue reward, no case file)
          survivor.casualty = true;
          survivor.scanned = true;
          this.survivorsLost += 1;
          casualty = true;
        }
        this._spawnDartTracer(muzzleStart, hitPoint, 0xf43f5e);
        return {
          hit: true,
          type: "survivor",
          penalty: true,
          friendlyFire: true,
          casualty,
          hits: survivor.hits,
          entity: survivor,
          id: survivor.id,
          friendlyFireCount: this.friendlyFireCount,
          point: hitPoint,
          message: `FRIENDLY FIRE PENALTY! ${survivor.id} IS AN UNINFECTED PATIENT IN TEAL SCRUBS!`,
        };
      }
    }

    const missEnd = this._tmpOrigin.clone().addScaledVector(this._tmpDir, wallDist);
    this._spawnDartTracer(muzzleStart, missEnd, 0x38bdf8);
    return {
      hit: false,
      type: "miss",
      point: missEnd,
    };
  }

  meleeShove(playerPos, forwardDir) {
    if (!playerPos) return { hit: false, count: 0, shattered: false, cryoTriggered: false, enemies: [] };
    const fx = forwardDir ? forwardDir.x : 0;
    const fz = forwardDir ? forwardDir.z : -1;
    const fLen = Math.hypot(fx, fz) || 1;
    const nfx = fx / fLen;
    const nfz = fz / fLen;

    // 1. Kicking an intact Cryo-Barrel right in front of you ruptures its valve!
    let cryoTriggered = false;
    let secretBreached = false;
    let breachedSecretId = null;
    const kTargets = (this.world && this.world.kickTargets) || [];
    for (const kt of kTargets) {
      if (kt.isBreached && kt.isBreached()) continue;
      const kdx = kt.position.x - playerPos.x;
      const kdz = kt.position.z - playerPos.z;
      const kdy = Math.abs(kt.position.y - playerPos.y);
      const kDist = Math.hypot(kdx, kdz);
      if (kDist <= (kt.radius || 2.5) && kdy <= 2.2) {
        const kDot = kDist > 0.05 ? (kdx / kDist) * nfx + (kdz / kDist) * nfz : 1.0;
        if (kDot >= 0.15 || kDist <= 1.2) {
          if (kt.triggerBreach()) {
            secretBreached = true;
            breachedSecretId = kt.id || null;
            this.audio?.playSecretChime?.();
          }
        }
      }
    }
    const barrels = (this.world && this.world.cryoBarrels) || [];
    for (const barrel of barrels) {
      if (barrel.detonated) continue;
      const bdx = barrel.position.x - playerPos.x;
      const bdz = barrel.position.z - playerPos.z;
      const bdy = Math.abs(barrel.position.y - playerPos.y);
      const bDist = Math.hypot(bdx, bdz);
      if (bDist <= 2.1 && bdy <= 2.0) {
        const bDot = bDist > 0.05 ? (bdx / bDist) * nfx + (bdz / bDist) * nfz : 1.0;
        if (bDot >= 0.25) {
          this._triggerCryoDetonation(barrel);
          cryoTriggered = true;
        }
      }
    }

    // 2. Push back nearby enemies (+ RE4 Freeze-Kick Ice Shatter combo for 2 bonus DMG!)
    const shoved = [];
    let shattered = false;

    for (const enemy of this.enemies) {
      if (enemy.sedated) continue;
      const dx = enemy.position.x - playerPos.x;
      const dz = enemy.position.z - playerPos.z;
      const dy = Math.abs(enemy.position.y + 0.9 - playerPos.y);
      const dist = Math.hypot(dx, dz);

      if (dist <= 2.5 && dy <= 1.9) {
        const dot = dist > 0.05 ? (dx / dist) * nfx + (dz / dist) * nfz : 1.0;
        if (dot >= -0.15 || dist <= 1.15) {
          const pushDirX = dist > 0.05 ? dx / dist : nfx;
          const pushDirZ = dist > 0.05 ? dz / dist : nfz;
          this._tmpDesired.set(
            enemy.position.x + pushDirX * 1.6,
            enemy.position.y,
            enemy.position.z + pushDirZ * 1.6
          );
          const resolved = this.world.resolveMovement(
            enemy.position,
            this._tmpDesired,
            enemy.radius,
            this._tmpResolved
          );
          enemy.position.set(
            resolved.x,
            this.world.getFloorHeightAt(resolved.x, resolved.z),
            resolved.z
          );

          if (enemy.freezeTimer > 0) {
            shattered = true;
            enemy.hp -= 2;
            enemy.freezeTimer = 0;
            enemy.hitFlashTimer = 0.35;
            this._spawnCryoShockwaveFX(enemy.position.x, enemy.position.y, enemy.position.z, true);
            if (enemy.hp <= 0) {
              this._markEnemySedated(enemy);
            }
          }

          enemy.stunTimer = Math.max(enemy.stunTimer, 1.45);
          enemy.attackCooldown = Math.max(enemy.attackCooldown, 1.45);
          enemy.aggroed = true;
          shoved.push(enemy);
        }
      }
    }

    return {
      hit: shoved.length > 0 || cryoTriggered || secretBreached,
      count: shoved.length,
      shattered,
      cryoTriggered,
      secretBreached,
      secretId: breachedSecretId,
      enemies: shoved,
    };
  }

  /**
   * Soft body-to-body pushout so Leon never clips inside standing survivors or frozen/living enemies.
   */
  resolvePlayerOverlap(px, floorY, pz, playerRadius = 0.38, outObj = { x: 0, z: 0 }) {
    let rx = px;
    let rz = pz;

    for (let i = 0; i < this.survivors.length; i++) {
      const s = this.survivors[i];
      if (Math.abs(s.position.y - floorY) > 1.4) continue;
      const dx = rx - s.position.x;
      const dz = rz - s.position.z;
      const dist = Math.hypot(dx, dz);
      const minSep = playerRadius + 0.28;
      if (dist < minSep) {
        if (dist > 1e-4) {
          const push = minSep - dist;
          rx += (dx / dist) * push;
          rz += (dz / dist) * push;
        } else {
          rz += minSep;
        }
      }
    }

    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (e.sedated || Math.abs(e.position.y - floorY) > 1.4) continue;
      const dx = rx - e.position.x;
      const dz = rz - e.position.z;
      const dist = Math.hypot(dx, dz);
      const minSep = playerRadius + e.radius * 0.72;
      if (dist < minSep) {
        if (dist > 1e-4) {
          const push = minSep - dist;
          rx += (dx / dist) * push;
          rz += (dz / dist) * push;
        } else {
          rz += minSep;
        }
      }
    }

    outObj.x = rx;
    outObj.z = rz;
    return outObj;
  }

  updateScan(camera, visorActive, dt = 0.016) {
    if (!visorActive || !camera) {
      this.scanProgress = 0;
      this.scanTargetKey = null;
      return {
        target: null,
        progress: 0,
        locked: false,
        stampId: null,
        readout: null,
      };
    }

    this._ensureCameraInScene(camera);
    this._updateRaycastMatrices(camera);

    const safeDt = Math.min(Math.max(dt, 0.001), 0.1);
    camera.getWorldPosition(this._tmpOrigin);
    camera.getWorldDirection(this._tmpDir).normalize();

    const maxScanDist = 18.0;
    const wallDist = this._computeWallHitDistance(this._tmpOrigin, this._tmpDir, maxScanDist);

    this.raycaster.set(this._tmpOrigin, this._tmpDir);
    this.raycaster.near = 0.1;
    this.raycaster.far = Math.min(maxScanDist, wallDist + 0.35);

    const rayMeshes = this._rayCandidates;
    rayMeshes.length = 0;
    for (const enemy of this.enemies) {
      if (!enemy.sedated) {
        rayMeshes.push(enemy.headMesh, enemy.bodyMesh);
      }
    }
    for (const surv of this.survivors) {
      if (surv.casualty) continue;
      rayMeshes.push(surv.headMesh, surv.bodyMesh);
    }
    const barrels = (this.world && this.world.cryoBarrels) || [];
    for (const b of barrels) {
      if (!b.detonated && b.hitMesh) {
        rayMeshes.push(b.hitMesh);
      }
    }
    const sTargets = (this.world && this.world.shootTargets) || [];
    for (const st of sTargets) {
      if (!st.broken && st.hitMesh) {
        rayMeshes.push(st.hitMesh);
      }
    }
    const worldItems = (this.world && this.world.interactables) || [];
    for (const item of worldItems) {
      if (item.enabled === false || item.collected) continue;
      if (Array.isArray(item.meshes) && item.meshes.length > 0) {
        for (let m = 0; m < item.meshes.length; m++) rayMeshes.push(item.meshes[m]);
      } else if (item.mesh) {
        rayMeshes.push(item.mesh);
      }
    }

    let foundTarget = null;
    const hits = this.raycaster.intersectObjects(rayMeshes, false);

    if (hits.length > 0) {
      const obj = hits[0].object;
      if (obj.userData.survivor) {
        const s = obj.userData.survivor;
        foundTarget = {
          key: `survivor:${s.id}`,
          id: s.id,
          type: "survivor",
          kind: "survivor",
          entity: s,
          stampId: s.stampId,
          alreadyScanned: s.scanned,
          baseReadout: s.readout,
        };
      } else if (obj.userData.enemy) {
        const e = obj.userData.enemy;
        foundTarget = {
          key: `enemy:${e.id}`,
          id: e.id,
          type: e.kind,
          kind: "enemy",
          entity: e,
          stampId: e.stampId,
          alreadyScanned: e.scanned,
          baseReadout: e.readout,
        };
      } else if (obj.userData.cryoBarrel) {
        const b = obj.userData.cryoBarrel;
        foundTarget = {
          key: `cryo:${b.id}`,
          id: b.id,
          type: "cryo_barrel",
          kind: "cryo_barrel",
          entity: b,
          stampId: null,
          alreadyScanned: true,
          baseReadout: {
            title: "CRYO-NITROGEN TANK",
            badge: "SHOOT TO FREEZE",
            status: "Shoot with 1 dart to flash-freeze nearby hostiles!",
            lines: [
              "Shoot with 1 dart to detonate a 4.8m freeze shockwave (then [F] kick to shatter!).",
            ],
            hint: "Shoot tank when enemies are close!",
          },
        };
      } else if (obj.userData.shootTarget) {
        const st = obj.userData.shootTarget;
        foundTarget = {
          key: `shootTarget:${st.id}`,
          id: st.id,
          type: "puzzle_lock",
          kind: "puzzle_lock",
          entity: st,
          stampId: null,
          alreadyScanned: true,
          baseReadout: st.visorReadout,
        };
      } else if (obj.userData.interactable) {
        const it = obj.userData.interactable;
        foundTarget = {
          key: `interactable:${it.id}`,
          id: it.id,
          type: it.type,
          kind: "interactable",
          entity: it,
          stampId: it.stampId || null,
          alreadyScanned: it.inspected,
          baseReadout: it.visorReadout || {
            title: it.title,
            badge: String(it.type || "OBJECT").toUpperCase(),
            status: "FORENSIC TARGET IDENTIFIED",
            lines: it.lines && it.lines.length > 0 ? it.lines : [it.summary || it.prompt],
            hint: it.prompt,
          },
        };
      }
    }

    // Zero-allocation center-cone assist (including Cryo-Barrels!)
    if (!foundTarget) {
      let bestScore = Infinity;
      const tryConeCandidate = (px, py, pz, radiusAllowance, builder) => {
        const dx = px - this._tmpOrigin.x;
        const dy = py - this._tmpOrigin.y;
        const dz = pz - this._tmpOrigin.z;
        const dist = Math.hypot(dx, dy, dz);
        if (dist > maxScanDist || dist > wallDist + 0.45 || dist < 0.2) return;
        const dot = (dx * this._tmpDir.x + dy * this._tmpDir.y + dz * this._tmpDir.z) / dist;
        const perp = dist * Math.sqrt(Math.max(0, 1 - dot * dot));
        if (dot > 0.935 && perp <= radiusAllowance && dist < bestScore) {
          bestScore = dist;
          foundTarget = builder();
        }
      };

      for (const s of this.survivors) {
        if (s.casualty) continue;
        tryConeCandidate(s.position.x, s.position.y + 1.05, s.position.z, 0.88, () => ({
          key: `survivor:${s.id}`,
          id: s.id,
          type: "survivor",
          kind: "survivor",
          entity: s,
          stampId: s.stampId,
          alreadyScanned: s.scanned,
          baseReadout: s.readout,
        }));
      }
      for (const e of this.enemies) {
        if (e.sedated) continue;
        tryConeCandidate(e.position.x, e.position.y + 1.1, e.position.z, 0.84, () => ({
          key: `enemy:${e.id}`,
          id: e.id,
          type: e.kind,
          kind: "enemy",
          entity: e,
          stampId: e.stampId,
          alreadyScanned: e.scanned,
          baseReadout: e.readout,
        }));
      }
      for (const b of barrels) {
        if (b.detonated) continue;
        tryConeCandidate(b.position.x, b.position.y + 0.15, b.position.z, 0.72, () => ({
          key: `cryo:${b.id}`,
          id: b.id,
          type: "cryo_barrel",
          kind: "cryo_barrel",
          entity: b,
          stampId: null,
          alreadyScanned: true,
          baseReadout: {
            title: "CRYO-NITROGEN TANK",
            badge: "SHOOT TO FREEZE",
            status: "Shoot with 1 dart to flash-freeze nearby hostiles!",
            lines: [
              "Shoot with 1 dart to detonate a 4.8m freeze shockwave (then [F] kick to shatter!).",
            ],
            hint: "Shoot tank when enemies are close!",
          },
        }));
      }
      for (const it of worldItems) {
        if (it.enabled === false || it.collected) continue;
        tryConeCandidate(it.position.x, it.position.y, it.position.z, 0.56, () => ({
          key: `interactable:${it.id}`,
          id: it.id,
          type: it.type,
          kind: "interactable",
          entity: it,
          stampId: it.stampId || null,
          alreadyScanned: it.inspected,
          baseReadout: it.visorReadout || {
            title: it.title,
            badge: String(it.type || "OBJECT").toUpperCase(),
            status: "FORENSIC TARGET IDENTIFIED",
            lines: it.lines && it.lines.length > 0 ? it.lines : [it.summary || it.prompt],
            hint: it.prompt,
          },
        }));
      }
    }

    if (!foundTarget) {
      this.scanProgress = Math.max(0, this.scanProgress - safeDt * 2.5);
      if (this.scanProgress === 0) this.scanTargetKey = null;
      return {
        target: null,
        progress: 0,
        locked: false,
        stampId: null,
        readout: null,
      };
    }

    if (this.scanTargetKey !== foundTarget.key) {
      this.scanTargetKey = foundTarget.key;
      this.scanProgress = foundTarget.alreadyScanned ? 0.78 : 0.12;
    }

    const lockSpeed = foundTarget.alreadyScanned ? 3.2 : 1.95;
    this.scanProgress = Math.min(1.0, this.scanProgress + safeDt * lockSpeed);
    const locked = this.scanProgress >= 1.0;

    if (locked) {
      if (foundTarget.kind === "survivor") {
        const s = foundTarget.entity;
        if (!s.scanned) {
          s.scanned = true;
          if (!s.rescued) {
            s.badgeMat.map = this._texSafe;
            s.badgeMat.needsUpdate = true;
          }
        }
      } else if (foundTarget.kind === "enemy") {
        foundTarget.entity.scanned = true;
      } else if (foundTarget.kind === "interactable" && foundTarget.entity) {
        const it = foundTarget.entity;
        if (!it.scanned) {
          it.scanned = true;
          if (typeof it.onScanned === "function") {
            it.onScanned();
          }
        }
      }
    }

    const base = foundTarget.baseReadout;
    const uiCategory =
      foundTarget.kind === "survivor"
        ? "SAFE_SURVIVOR"
        : foundTarget.kind === "enemy"
          ? "HOSTILE"
          : "CLUE";

    return {
      target: {
        id: foundTarget.id,
        type: foundTarget.type,
        kind: foundTarget.kind,
        entity: foundTarget.entity,
      },
      kind: uiCategory,
      category: uiCategory,
      name: base.title,
      title: base.title,
      metrics: Array.isArray(base.lines) ? base.lines.join(" · ") : String(base.status || ""),
      note: base.hint,
      progress: this.scanProgress,
      locked,
      stampId: locked ? foundTarget.stampId || null : null,
      readout: {
        title: base.title,
        badge: locked ? base.badge : `SCANNING ${Math.round(this.scanProgress * 100)}%`,
        status: locked ? base.status : "ACQUIRING CLINICAL LAB TELEMETRY...",
        lines: base.lines,
        hint: base.hint,
      },
    };
  }

  getNearbySurvivor(playerPos, maxDist = 2.65) {
    if (!playerPos) return null;
    let best = null;
    let bestDist = maxDist;
    for (const s of this.survivors) {
      if (s.rescued || s.casualty) continue;
      if (typeof s.isLocked === "function" && s.isLocked()) continue;
      const d = Math.hypot(s.position.x - playerPos.x, s.position.z - playerPos.z);
      const dy = Math.abs(s.position.y + 1.0 - playerPos.y);
      if (d <= bestDist && dy <= 2.0) {
        bestDist = d;
        best = s;
      }
    }
    return best;
  }

  rescueSurvivor(idOrObj) {
    let targetId = idOrObj;
    if (idOrObj && typeof idOrObj === "object") {
      targetId = idOrObj.id || idOrObj.subjectId;
    }
    let survivor = this.survivors.find((s) => s.id === targetId);
    if (!survivor && !targetId) {
      survivor = this.survivors.find((s) => !s.rescued) || null;
    }
    if (!survivor) {
      return {
        ok: false,
        darts: 0,
        medGel: 0,
        stampId: null,
        message: "No matching survivor in range.",
      };
    }
    if (survivor.casualty) {
      return {
        ok: false,
        darts: 0,
        medGel: 0,
        stampId: null,
        message: `${survivor.id} was lost to friendly fire \u2014 no rescue possible.`,
      };
    }
    if (typeof survivor.isLocked === "function" && survivor.isLocked()) {
      return {
        ok: false,
        darts: 0,
        medGel: 0,
        stampId: null,
        message: `${survivor.id} is sealed inside a locked containment booth.`,
      };
    }
    if (survivor._rescueProcessed) {
      return {
        ok: false,
        alreadyRescued: true,
        darts: 0,
        medGel: 0,
        stampId: survivor.stampId,
        message: `${survivor.id} is already stabilized and safe.`,
      };
    }

    survivor._rescueProcessed = true;
    survivor.rescued = true;
    survivor.scanned = true;
    survivor.badgeMat.map = this._texRescued;
    survivor.badgeMat.needsUpdate = true;
    this.survivorsRescued += 1;

    const rescueTitle =
      survivor.rescueTitle ||
      (survivor.id === "SUBJ-121"
        ? "SUBJ-121 SAFE – EUROPEAN LAB SCALE (+5 DARTS)"
        : survivor.id === "SUBJ-019"
          ? "SUBJ-019 SAFE – CLOTTED BLOOD TUBE (+1 MED-GEL)"
          : `${survivor.id} RESCUED – UNINFECTED PARTICIPANT`);

    const message =
      survivor.rescueNote ||
      survivor.rescueMessage ||
      (survivor.id === "SUBJ-121"
        ? "European Clinic C recorded blood sugar as 63.0 mmol/mol (= normal 7.9% in US %). Healthy trial patient!"
        : "Lab error code ALT = -1.0 just means the blood tube clotted – blood sugar (6.60%) is normal and uninfected!");

    return {
      ok: true,
      id: survivor.id,
      name: survivor.name || survivor.id,
      darts: survivor.dartsReward,
      medGel: survivor.medGelReward,
      stampId: survivor.stampId,
      rescueTitle,
      message,
    };
  }

  _stepEnemyNavigation(enemy, targetX, targetZ, stepDist) {
    const dx = targetX - enemy.position.x;
    const dz = targetZ - enemy.position.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 1e-4) return;

    const baseAngle = Math.atan2(dx, dz);
    const tryAngles = [0, 0.95, -0.95, 1.48, -1.48];
    let hasBest = false;
    let bestScore = -Infinity;
    let chosenAngle = baseAngle;

    for (let i = 0; i < tryAngles.length; i += 1) {
      const ang = baseAngle + tryAngles[i];
      const candX = enemy.position.x + Math.sin(ang) * stepDist;
      const candZ = enemy.position.z + Math.cos(ang) * stepDist;
      this._tmpDesired.set(candX, enemy.position.y, candZ);
      const resolved = this.world.resolveMovement(
        enemy.position,
        this._tmpDesired,
        enemy.radius,
        this._tmpResolved
      );

      const moved = Math.hypot(resolved.x - enemy.position.x, resolved.z - enemy.position.z);
      const newDist = Math.hypot(targetX - resolved.x, targetZ - resolved.z);
      const progressTowardTarget = dist - newDist;
      const score = progressTowardTarget * 2.0 + moved * 0.45 - Math.abs(tryAngles[i]) * 0.04;

      if (score > bestScore) {
        bestScore = score;
        this._tmpBestNav.copy(resolved);
        hasBest = true;
        chosenAngle = ang;
      }
      if (i === 0 && moved >= stepDist * 0.65) {
        break;
      }
    }

    if (hasBest) {
      let sepX = 0;
      let sepZ = 0;
      for (const other of this.enemies) {
        if (other === enemy || other.sedated) continue;
        const odx = this._tmpBestNav.x - other.position.x;
        const odz = this._tmpBestNav.z - other.position.z;
        const od = Math.hypot(odx, odz);
        const minSep = enemy.radius + other.radius + 0.14;
        if (od > 1e-4 && od < minSep) {
          const push = (minSep - od) * 0.35;
          sepX += (odx / od) * push;
          sepZ += (odz / od) * push;
        }
      }

      this._tmpDesired.set(this._tmpBestNav.x + sepX, enemy.position.y, this._tmpBestNav.z + sepZ);
      const finalResolved = this.world.resolveMovement(
        enemy.position,
        this._tmpDesired,
        enemy.radius,
        this._tmpResolved
      );
      enemy.position.set(
        finalResolved.x,
        this.world.getFloorHeightAt(finalResolved.x, finalResolved.z),
        finalResolved.z
      );

      let diff = chosenAngle - enemy.group.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      enemy.group.rotation.y += diff * 0.18;
    }
  }

  setVisorActive(active) {
    this.visorActive = Boolean(active);
  }

  resetEnemiesForCheckpointRespawn(safeX, safeZ) {
    for (const enemy of this.enemies) {
      if (enemy.sedated) continue;
      enemy.aggroed = false;
      enemy.alertedByShot = false;
      enemy.stunTimer = 0;
      enemy.attackLunge = 0;
      enemy.attackCooldown = 1.2;
      const anchor = enemy.patrolA || enemy.position;
      const floorY = this.world.getFloorHeightAt(anchor.x, anchor.z);
      enemy.position.set(anchor.x, floorY, anchor.z);
      if (Math.hypot(enemy.position.x - safeX, enemy.position.z - safeZ) < 3.2 && enemy.patrolB) {
        const fyB = this.world.getFloorHeightAt(enemy.patrolB.x, enemy.patrolB.z);
        enemy.position.set(enemy.patrolB.x, fyB, enemy.patrolB.z);
      }
    }
  }

  update(dt = 0.016, elapsed = 0, playerPos = null, flashlightOn = true, onPlayerHit = null) {
    const safeDt = Math.min(Math.max(dt, 0.001), 0.1);

    // 1A. Update pooled Dart Tracers (zero allocation/disposal)
    for (let i = 0; i < this._tracerPool.length; i++) {
      const tr = this._tracerPool[i];
      if (!tr.active) continue;
      tr.age += safeDt;
      const t = Math.min(1, tr.age / tr.duration);
      tr.lineMat.opacity = 1.0 - t;
      tr.spark.scale.setScalar(1.0 + t * 1.8);
      tr.sparkMat.opacity = 1.0 - t;
      if (t >= 1) {
        tr.active = false;
        tr.line.visible = false;
        tr.spark.visible = false;
      }
    }

    // 1B. Update pooled 3D Cryo Shockwave Rings, Vapor Domes & Flying Ice Shards
    for (let i = 0; i < this._cryoFXPool.length; i++) {
      const cf = this._cryoFXPool[i];
      if (!cf.active) continue;
      cf.age += safeDt;
      const t = Math.min(1, cf.age / cf.duration);
      const easeOut = 1 - Math.pow(1 - t, 2.3);

      if (!cf.isBurstOnly) {
        const radius = 0.35 + (cf.maxRadius - 0.35) * easeOut;
        cf.ringMesh.scale.setScalar(radius);
        cf.ringMat.opacity = (1.0 - t) * 0.92;

        const domeScale = 0.4 + cf.maxRadius * 0.72 * easeOut;
        cf.domeMesh.scale.set(domeScale, domeScale * 0.52, domeScale);
        cf.domeMat.opacity = (1.0 - t) * 0.38;
      }

      cf.shardMat.opacity = Math.max(0, 1.0 - t * 1.05);
      for (let s = 0; s < cf.shards.length; s++) {
        const sh = cf.shards[s];
        const age = cf.age;
        const speedMul = cf.isBurstOnly ? 0.7 : 1.0;
        sh.mesh.position.x = sh.vx * speedMul * age;
        sh.mesh.position.y = Math.max(
          0.06,
          (cf.isBurstOnly ? 0.95 : 0.55) + sh.vy * age - 6.8 * age * age
        );
        sh.mesh.position.z = sh.vz * speedMul * age;
        sh.mesh.rotation.x += sh.spinX * safeDt;
        sh.mesh.rotation.y += sh.spinY * safeDt;
      }

      if (t >= 1) {
        cf.active = false;
        cf.group.visible = false;
      }
    }

    if (this._cryoLightTimer > 0) {
      this._cryoLightTimer = Math.max(0, this._cryoLightTimer - safeDt);
      this.cryoBlastLight.intensity = (this._cryoLightTimer / this._cryoLightDuration) * 3.6;
    }

    // 2. Animate Survivors & Thermal Bio-Scanner Signatures
    const visorOn = Boolean(this.visorActive);
    for (const s of this.survivors) {
      s.badgeSprite.position.y = 2.08 + Math.sin(elapsed * 2.6 + s.position.x) * 0.05;
      if (s.flinchTimer > 0) {
        s.flinchTimer = Math.max(0, s.flinchTimer - safeDt);
      }

      // Distinct clinical teal scrubs + emerald chest stripe (flashes crimson on friendly fire)
      const ffFlash = s.flinchTimer > 0.36;
      if (s.rig.jacketMat) {
        s.rig.jacketMat.color.setHex(
          ffFlash ? 0xdc2626 : s.rescued ? 0x26828e : 0x1b6b7a
        );
      }
      if (s.rig.gownStripeMat) {
        s.rig.gownStripeMat.color.setHex(
          ffFlash ? 0xfca5a5 : 0x34d399
        );
      }

      const flinch = s.flinchTimer > 0 ? Math.sin(s.flinchTimer * 28.0) * 0.28 : 0;
      if (s.casualty) {
        s.collapseAnim = Math.min(1, (s.collapseAnim || 0) + safeDt * 2.1);
        const ease = 1 - Math.pow(1 - s.collapseAnim, 2);
        s.rig.bodyPivot.rotation.x = -ease * (Math.PI * 0.48);
        s.rig.bodyPivot.position.y = ease * 0.16;
        s.rig.leftArm.rotation.x = -0.3 * (1 - ease);
        s.rig.rightArm.rotation.x = -0.3 * (1 - ease);
        if (s.rig.jacketMat) s.rig.jacketMat.color.setHex(0x3b1d22);
        if (s.rig.gownStripeMat) s.rig.gownStripeMat.color.setHex(0x6b2630);
        s.badgeSprite.visible = false;
      } else if (!s.rescued) {
        const shiver = Math.sin(elapsed * 16.0 + s.position.z) * 0.045;
        s.rig.leftArm.rotation.x = -2.25 + shiver + flinch;
        s.rig.rightArm.rotation.x = -2.2 - shiver + flinch;
        s.rig.leftArm.rotation.z = -0.18;
        s.rig.rightArm.rotation.z = 0.18;
        s.rig.headGroup.rotation.y = Math.sin(elapsed * 3.1) * 0.2 + flinch;
        s.rig.torso.rotation.x = 0.1 + flinch * 0.5;
      } else {
        s.rig.leftArm.rotation.x += (-0.15 + flinch - s.rig.leftArm.rotation.x) * Math.min(1, safeDt * 8);
        s.rig.rightArm.rotation.x += (-0.15 + flinch - s.rig.rightArm.rotation.x) * Math.min(1, safeDt * 8);
        s.rig.torso.rotation.x = 0.03 * Math.sin(elapsed * 2.0) + flinch * 0.45;
        s.rig.headGroup.rotation.y = Math.sin(elapsed * 1.2) * 0.08 + flinch;
      }

      if (playerPos && !s.casualty) {
        const dx = playerPos.x - s.position.x;
        const dz = playerPos.z - s.position.z;
        if (dx * dx + dz * dz < 64) {
          const desiredYaw = Math.atan2(dx, dz);
          let diff = desiredYaw - s.group.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          s.group.rotation.y += diff * Math.min(1, safeDt * 3.5);
        }
      }
    }

    // 3. Update Enemies
    const playerZone = playerPos ? this.world.getZoneAt(playerPos.x, playerPos.z) : null;
    const playerFeetY = playerPos ? this.world.getFloorHeightAt(playerPos.x, playerPos.z) : 0;

    for (const enemy of this.enemies) {
      if (enemy.sedated) {
        if (enemy.collapseAnim < 1) {
          enemy.collapseAnim = Math.min(1, enemy.collapseAnim + safeDt * 2.1);
          const ease = 1 - Math.pow(1 - enemy.collapseAnim, 2);
          enemy.rig.bodyPivot.rotation.x = -ease * (Math.PI * 0.48);
          enemy.rig.bodyPivot.position.y = ease * 0.16;
          enemy.rig.leftArm.rotation.x = -0.3 * (1 - ease);
          enemy.rig.rightArm.rotation.x = -0.3 * (1 - ease);
        }
        continue;
      }

      if (enemy.hitFlashTimer > 0) {
        enemy.hitFlashTimer = Math.max(0, enemy.hitFlashTimer - safeDt);
      }

      if (enemy.freezeTimer > 0) {
        enemy.freezeTimer = Math.max(0, enemy.freezeTimer - safeDt);
        enemy.rig.jacketMat.color.setHex(0x38bdf8);
        enemy.rig.skinMat.color.setHex(0xbae6fd);
        enemy.rig.eyeMat.color.setHex(0xe0f2fe);
        continue;
      } else {
        const baseJacket = enemy.baseJacket ?? (enemy.isBrute ? 0x3b2620 : enemy.isFast ? 0x28212b : 0x2c2329);
        const baseSkin = enemy.baseSkin ?? (enemy.isBrute ? 0x9c8e82 : 0xb8ab9c);
        const baseEye = enemy.baseEye ?? (enemy.isBrute ? 0xf59e0b : 0xef4444);
        enemy.rig.jacketMat.color.setHex(
          enemy.hitFlashTimer > 0 ? 0x67e8f9 : baseJacket
        );
        enemy.rig.skinMat.color.setHex(enemy.hitFlashTimer > 0 ? 0xcffafe : baseSkin);
        enemy.rig.eyeMat.color.setHex(baseEye);
        if (enemy.rig.accentMat) {
          enemy.rig.accentMat.color.setHex(enemy.isBrute ? 0xd97706 : 0x991b1b);
        }
      }

      if (enemy.stunTimer > 0) {
        enemy.stunTimer = Math.max(0, enemy.stunTimer - safeDt);
        enemy.rig.headGroup.rotation.z = Math.sin(elapsed * 24.0) * 0.25;
        enemy.rig.torso.rotation.z = Math.sin(elapsed * 16.0) * 0.12;
        continue;
      }
      enemy.rig.headGroup.rotation.z = 0;
      enemy.rig.torso.rotation.z = 0;

      enemy.attackCooldown = Math.max(0, enemy.attackCooldown - safeDt);
      enemy.attackLunge = Math.max(0, enemy.attackLunge - safeDt * 3.2);

      if (!playerPos) continue;

      const dx = playerPos.x - enemy.position.x;
      const dz = playerPos.z - enemy.position.z;
      const distToPlayer = Math.hypot(dx, dz);
      const verticalGap = Math.abs(playerFeetY - enemy.position.y);

      const enemyZone = this.world.getZoneAt(enemy.position.x, enemy.position.z);
      const sameOrConnectedZone =
        playerZone &&
        (playerZone.id === enemyZone.id ||
          playerZone.id === enemy.zoneId ||
          (enemy.connectedZones && enemy.connectedZones.includes(playerZone.id)) ||
          (enemy.zoneId === "zone_4_morgue" && playerZone.id === "zone_4_stairwell"));

      const detectRange = enemy.alertedByShot ? 15.0 : flashlightOn === false ? 8.4 : 11.0;

      if (!enemy.aggroed) {
        if (
          distToPlayer <= detectRange &&
          (sameOrConnectedZone || enemy.alertedByShot) &&
          this._hasLineOfSight(
            enemy.position.x,
            enemy.position.y + 1.35,
            enemy.position.z,
            playerPos.x,
            playerFeetY + 1.35,
            playerPos.z
          )
        ) {
          enemy.aggroed = true;
          if (!enemy.wasAggroed) {
            enemy.wasAggroed = true;
            this.audio?.playStalkerAlert?.();
          }
        }
      } else if (distToPlayer > 19.0 && !sameOrConnectedZone && !enemy.alertedByShot) {
        enemy.aggroed = false;
      }

      if (enemy.aggroed) {
        if (distToPlayer > 1.26) {
          this._stepEnemyNavigation(enemy, playerPos.x, playerPos.z, enemy.speed * safeDt);
        } else {
          enemy.group.rotation.y = Math.atan2(dx, dz);
        }

        const stride = elapsed * (enemy.isFast ? 11.5 : 9.0) + enemy.animSeed;
        enemy.rig.leftLeg.rotation.x = Math.sin(stride) * 0.62;
        enemy.rig.rightLeg.rotation.x = -Math.sin(stride) * 0.62;
        enemy.rig.leftArm.rotation.x = -1.15 + Math.cos(stride) * 0.35 - enemy.attackLunge * 0.85;
        enemy.rig.rightArm.rotation.x = -1.2 - Math.cos(stride) * 0.35 - enemy.attackLunge * 0.85;
        enemy.rig.torso.rotation.x = (enemy.isBrute ? 0.18 : 0.28) + enemy.attackLunge * 0.32;

        if (distToPlayer <= 1.55 && verticalGap <= 1.65 && enemy.attackCooldown <= 0) {
          enemy.attackCooldown = 1.35;
          enemy.attackLunge = 1.0;
          if (typeof onPlayerHit === "function") {
            onPlayerHit(enemy.damage, enemy);
          }
        }
      } else {
        const target = enemy.patrolForward ? enemy.patrolB : enemy.patrolA;
        const pdx = target.x - enemy.position.x;
        const pdz = target.z - enemy.position.z;
        const pDist = Math.hypot(pdx, pdz);
        if (pDist > 0.25) {
          this._stepEnemyNavigation(enemy, target.x, target.z, enemy.speed * 0.36 * safeDt);
          const pStride = elapsed * 4.2 + enemy.animSeed;
          enemy.rig.leftLeg.rotation.x = Math.sin(pStride) * 0.28;
          enemy.rig.rightLeg.rotation.x = -Math.sin(pStride) * 0.28;
          enemy.rig.leftArm.rotation.x = -0.45 + Math.cos(pStride) * 0.18;
          enemy.rig.rightArm.rotation.x = -0.45 - Math.cos(pStride) * 0.18;
        } else {
          enemy.patrolForward = !enemy.patrolForward;
          enemy.rig.leftLeg.rotation.x = 0;
          enemy.rig.rightLeg.rotation.x = 0;
          enemy.rig.leftArm.rotation.x = -0.35 + Math.sin(elapsed * 2.1 + enemy.animSeed) * 0.06;
          enemy.rig.rightArm.rotation.x = -0.35 - Math.sin(elapsed * 2.1 + enemy.animSeed) * 0.06;
        }
        enemy.rig.headGroup.rotation.y = Math.sin(elapsed * 1.7 + enemy.animSeed) * 0.26;
      }
    }
  }

  getStats() {
    return {
      enemiesSedated: this.enemiesSedated,
      enemiesTotal: this.enemies.length,
      survivorsRescued: this.survivorsRescued,
      survivorsTotal: this.survivors.length,
      survivorsLost: this.survivorsLost,
      friendlyFireCount: this.friendlyFireCount,
    };
  }
}
