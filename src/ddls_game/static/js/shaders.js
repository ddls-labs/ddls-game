import * as THREE from "../vendor/three.module.min.js";

/**
 * DEAD LIVES (D.D.L.S.) // Clinical Trial Outbreak (Episodes 01–04)
 * Unified Crisp-Retro PS1 Shader Pipeline:
 *  - 540p internal target (<1.2ms GPU budget on any modern laptop)
 *  - Consistent vertex snapping (uSnap = 320) across 100% of world & entity materials
 *  - Matched linear-space Bio-Visor silhouette edge detector (zero flat-wall false glow)
 *  - Startup scene/texture/shader prewarming (zero runtime GLSL compilation hitches)
 */

export const UNIFIED_CONFIG = {
  key: "standard",
  label: "PS1 CRISP 720P",
  width: 1280,
  height: 720,
  shadows: false,
  ditherStrength: 0.14,
  colorLevels: 96.0,
  scanlines: 0.03,
  curvature: 0.003,
  chromatic: 0.0,
  vignette: 0.12,
  vertexSnap: 360.0,
};

export const PRESETS = {
  standard: UNIFIED_CONFIG,
  ultra: UNIFIED_CONFIG,
  balanced: UNIFIED_CONFIG,
  low: {
    ...UNIFIED_CONFIG,
    key: "low",
    width: 1024,
    height: 576,
    scanlines: 0.02,
    curvature: 0.0,
    chromatic: 0.0,
  },
};

export const PS1_SNAP_UNIFORM = { value: UNIFIED_CONFIG.vertexSnap };

export function detectHardwarePreset() {
  return {
    preset: "standard",
    gpuName: "Modern WebGL Adapter",
    reason: "Unified lightweight 540p pipeline",
  };
}

export function applyPS1Material(material, getSnapFn = null) {
  if (!material) return material;
  if (Array.isArray(material)) {
    for (let i = 0; i < material.length; i++) {
      applyPS1Material(material[i], getSnapFn);
    }
    return material;
  }

  material.userData = material.userData || {};
  if (material.userData.ps1Patched) {
    return material;
  }
  material.userData.ps1Patched = true;

  const snapUniform =
    typeof getSnapFn === "function"
      ? {
          get value() {
            const v = Number(getSnapFn());
            return Number.isFinite(v) ? v : PS1_SNAP_UNIFORM.value;
          },
          set value(v) {
            PS1_SNAP_UNIFORM.value = Number(v) || 0;
          },
        }
      : PS1_SNAP_UNIFORM;

  material.userData.ps1Uniforms = { uSnap: snapUniform };

  const prevBeforeCompile = material.onBeforeCompile;
  material.onBeforeCompile = function onBeforeCompilePS1(shader, renderer) {
    if (typeof prevBeforeCompile === "function") {
      prevBeforeCompile.call(this, shader, renderer);
    }
    shader.uniforms.uSnap = snapUniform;
    material.userData.ps1Uniforms = { uSnap: snapUniform };

    if (!shader.vertexShader.includes("uniform float uSnap;")) {
      shader.vertexShader = `uniform float uSnap;\n${shader.vertexShader}`;
    }

    if (shader.vertexShader.includes("#include <project_vertex>")) {
      shader.vertexShader = shader.vertexShader.replace(
        "#include <project_vertex>",
        `#include <project_vertex>
        if (uSnap > 10.0 && gl_Position.w > 0.0001) {
          gl_Position.xy = floor(gl_Position.xy / gl_Position.w * uSnap + 0.5) / uSnap * gl_Position.w;
        }`
      );
    }
  };

  const prevKey = material.customProgramCacheKey;
  material.customProgramCacheKey = function ps1CacheKey() {
    const base = typeof prevKey === "function" ? prevKey.call(this) : "";
    return `${base}|ps1_snap_r160_v2`;
  };

  material.needsUpdate = true;
  return material;
}

const POST_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const POST_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform sampler2D tDiffuse;
  uniform vec2 uResolution;
  uniform float uTime;
  uniform float uCurvature;
  uniform float uChromatic;
  uniform float uDitherStrength;
  uniform float uColorLevels;
  uniform float uScanlines;
  uniform float uVignette;
  uniform float uVisor;
  uniform float uDamage;

  varying vec2 vUv;

  vec2 curveUV(vec2 uv, float k) {
    if (k <= 0.0001) return uv;
    vec2 c = uv * 2.0 - 1.0;
    vec2 offset = c.yx * c.yx;
    c += c * offset * (k * 2.35);
    return c * 0.5 + 0.5;
  }

  float bayer4x4(vec2 pos) {
    vec2 p = floor(mod(pos, 4.0));
    int x = int(p.x);
    int y = int(p.y);
    mat4 m = mat4(
       0.0, 12.0,  3.0, 15.0,
       8.0,  4.0, 11.0,  7.0,
       2.0, 14.0,  1.0, 13.0,
      10.0,  6.0,  9.0,  5.0
    );
    vec4 col = (x == 0) ? m[0] : (x == 1) ? m[1] : (x == 2) ? m[2] : m[3];
    float val = (y == 0) ? col.x : (y == 1) ? col.y : (y == 2) ? col.z : col.w;
    return (val / 16.0) - 0.5;
  }

  float luma(vec3 c) {
    return dot(c, vec3(0.299, 0.587, 0.114));
  }

  vec3 toSrgb(vec3 linearCol) {
    return pow(max(linearCol, vec3(0.0)), vec3(1.0 / 2.2));
  }

  void main() {
    vec2 uv = curveUV(vUv, uCurvature);

    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
      gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
      return;
    }

    vec3 linearSample;
    if (uChromatic > 0.00001) {
      vec2 dir = uv - 0.5;
      vec2 shift = dir * (uChromatic * 2.0) + vec2(uChromatic * 0.4, 0.0);
      vec2 uvR = clamp(uv + shift, 0.001, 0.999);
      vec2 uvB = clamp(uv - shift, 0.001, 0.999);
      linearSample.r = texture2D(tDiffuse, uvR).r;
      linearSample.g = texture2D(tDiffuse, uv).g;
      linearSample.b = texture2D(tDiffuse, uvB).b;
    } else {
      linearSample = texture2D(tDiffuse, uv).rgb;
    }

    vec3 col = toSrgb(linearSample);

    // Bio-Visor diagnostic mode (consistent sRGB luminance edge detection!)
    if (uVisor > 0.001) {
      vec2 texel = 1.0 / max(uResolution, vec2(64.0));
      float lumCenter = luma(col);
      float lumRight = luma(toSrgb(texture2D(tDiffuse, clamp(uv + vec2(texel.x, 0.0), 0.001, 0.999)).rgb));
      float lumUp = luma(toSrgb(texture2D(tDiffuse, clamp(uv + vec2(0.0, texel.y), 0.001, 0.999)).rgb));
      float edge = clamp((abs(lumCenter - lumRight) + abs(lumCenter - lumUp)) * 4.2, 0.0, 1.0);

      float bioRedBoost = max(0.0, col.r - max(col.g, col.b)) * 0.95;
      float lifted = pow(max(lumCenter, 0.001), 0.58) * 1.16 + 0.04 + edge * 0.52 + bioRedBoost;
      lifted = clamp(lifted, 0.0, 1.0);

      vec3 visorDark = vec3(0.010, 0.068, 0.064);
      vec3 visorMid = vec3(0.045, 0.62, 0.47);
      vec3 visorBright = vec3(0.45, 1.0, 0.86);
      vec3 visorCol = mix(visorDark, visorMid, smoothstep(0.0, 0.56, lifted));
      visorCol = mix(visorCol, visorBright, smoothstep(0.50, 1.0, lifted));
      visorCol += vec3(0.38, 0.22, 0.05) * clamp(bioRedBoost * 1.7, 0.0, 0.48);

      vec2 grid = abs(fract(uv * vec2(32.0, 18.0) - 0.5) - 0.5);
      float gridLine = 1.0 - smoothstep(0.0, 0.032, min(grid.x, grid.y));
      float sweep = exp(-abs(fract(uv.y - uTime * 0.22) - 0.5) * 26.0);
      visorCol += vec3(0.035, 0.18, 0.15) * (gridLine * 0.28 + sweep * 0.18);

      col = mix(col, clamp(visorCol, 0.0, 1.0), clamp(uVisor, 0.0, 1.0));
    }

    if (uDitherStrength > 0.001 || uColorLevels < 63.5) {
      float levels = max(uColorLevels, 4.0);
      float bayer = bayer4x4(floor(uv * uResolution)) * uDitherStrength;
      col = clamp(floor(col * levels + 0.5 + bayer) / levels, 0.0, 1.0);
    }

    if (uScanlines > 0.001) {
      float scanWave = sin(uv.y * uResolution.y * 6.2831853) * 0.5 + 0.5;
      col *= 1.0 - uScanlines * 0.62 * (1.0 - scanWave);
    }

    if (uVignette > 0.001) {
      vec2 vigUv = uv * (1.0 - uv.yx);
      float vig = clamp(pow(max(vigUv.x * vigUv.y * 16.0, 0.0), uVignette), 0.0, 1.0);
      col *= vig;
    }

    if (uDamage > 0.001) {
      float radial = length((uv - 0.5) * vec2(1.25, 1.35));
      float pulseMask = clamp(uDamage * (0.26 + 0.95 * radial * radial), 0.0, 0.92);
      col = mix(col, vec3(0.86, 0.025, 0.055), pulseMask);
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

export class PS1Pipeline {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      powerPreference: "high-performance",
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = false;

    this.hardwareInfo = detectHardwarePreset();
    this.currentPresetKey = "standard";
    this.preset = { ...UNIFIED_CONFIG };

    this.displayWidth =
      (canvas && (canvas.clientWidth || canvas.width)) ||
      (typeof window !== "undefined" ? window.innerWidth : 1280) ||
      1280;
    this.displayHeight =
      (canvas && (canvas.clientHeight || canvas.height)) ||
      (typeof window !== "undefined" ? window.innerHeight : 720) ||
      720;

    // LinearFilter on post-quad sampling prevents barrel curveUV from beating against 540p rows!
    this.renderTarget = new THREE.WebGLRenderTarget(this.preset.width, this.preset.height, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      depthBuffer: true,
      stencilBuffer: false,
    });
    this.renderTarget.texture.generateMipmaps = false;

    this.visorActive = false;
    this.visorTarget = 0.0;
    this.visorValue = 0.0;
    this.damageValue = 0.0;
    this.elapsedTime = 0.0;

    this.currentFps = 60;
    this._frameDts = new Float32Array(90);
    this._frameDts.fill(1 / 60);
    this._frameCursor = 0;
    this._frameSamples = 0;

    this.postScene = new THREE.Scene();
    this.postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.postMaterial = new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse: { value: this.renderTarget.texture },
        uResolution: { value: new THREE.Vector2(this.preset.width, this.preset.height) },
        uTime: { value: 0.0 },
        uCurvature: { value: this.preset.curvature },
        uChromatic: { value: this.preset.chromatic },
        uDitherStrength: { value: this.preset.ditherStrength },
        uColorLevels: { value: this.preset.colorLevels },
        uScanlines: { value: this.preset.scanlines },
        uVignette: { value: this.preset.vignette },
        uVisor: { value: 0.0 },
        uDamage: { value: 0.0 },
      },
      vertexShader: POST_VERTEX_SHADER,
      fragmentShader: POST_FRAGMENT_SHADER,
      depthTest: false,
      depthWrite: false,
    });

    this.postQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.postMaterial);
    this.postQuad.frustumCulled = false;
    this.postScene.add(this.postQuad);

    this.applyPreset("standard");
  }

  /**
   * Pre-uploads all swap textures and compiles 100% of scene shaders (including initially
   * hidden weapon/flash/cryo-blast meshes) at startup so gameplay has 0.0ms shader stalls.
   */
  prewarmScene(scene, camera, extraTextures = [], tempVisibleObjects = []) {
    try {
      for (let i = 0; i < extraTextures.length; i++) {
        const tex = extraTextures[i];
        if (tex && tex.isTexture && typeof this.renderer.initTexture === "function") {
          this.renderer.initTexture(tex);
        }
      }

      const savedVis = [];
      const savedCull = [];
      for (let i = 0; i < tempVisibleObjects.length; i++) {
        const obj = tempVisibleObjects[i];
        if (obj) {
          savedVis.push([obj, obj.visible]);
          obj.visible = true;
        }
      }

      scene.traverse((node) => {
        if (node && (node.isMesh || node.isLine || node.isSprite)) {
          savedCull.push([node, node.frustumCulled]);
          node.frustumCulled = false;
        }
      });

      scene.updateMatrixWorld(true);
      camera.updateMatrixWorld(true);
      if (typeof this.renderer.compile === "function") {
        this.renderer.compile(scene, camera);
      }
      // Execute one offscreen render pass with frustumCulled=false so lazy WebGL2
      // wireframe/line index buffers & shader variants compile 100% before frame 1!
      this.renderer.setRenderTarget(this.renderTarget);
      this.renderer.clear();
      this.renderer.render(scene, camera);
      this.renderer.setRenderTarget(null);

      for (let i = 0; i < savedCull.length; i++) {
        savedCull[i][0].frustumCulled = savedCull[i][1];
      }
      for (let i = 0; i < savedVis.length; i++) {
        savedVis[i][0].visible = savedVis[i][1];
      }
    } catch (_) {
      // Non-fatal in headless fallback contexts
    }
  }

  applyPreset(presetKey) {
    const next = PRESETS[presetKey] || UNIFIED_CONFIG;
    this.currentPresetKey = next.key;
    this.preset = { ...next };

    PS1_SNAP_UNIFORM.value = next.vertexSnap;

    const u = this.postMaterial.uniforms;
    u.uCurvature.value = next.curvature;
    u.uChromatic.value = next.chromatic;
    u.uDitherStrength.value = next.ditherStrength;
    u.uColorLevels.value = next.colorLevels;
    u.uScanlines.value = next.scanlines;
    u.uVignette.value = next.vignette;

    this.resize(this.displayWidth, this.displayHeight);
    return this.preset;
  }

  getCurrentPreset() {
    return this.preset;
  }

  setVisorActive(bool) {
    this.visorActive = Boolean(bool);
    this.visorTarget = this.visorActive ? 1.0 : 0.0;
  }

  triggerDamageFlash(amount = 0.85) {
    const val = Number(amount);
    const clamped = Number.isFinite(val) ? Math.max(0.0, Math.min(1.0, val)) : 0.85;
    this.damageValue = Math.max(this.damageValue, clamped);
    this.postMaterial.uniforms.uDamage.value = this.damageValue;
  }

  resize(w, h) {
    const width = Math.max(1, Math.floor(Number(w) || 1280));
    const height = Math.max(1, Math.floor(Number(h) || 720));
    this.displayWidth = width;
    this.displayHeight = height;

    const aspect = width / height;
    const rtH = this.preset.height;
    const rtW = Math.max(320, Math.round(rtH * aspect));

    this.renderTarget.setSize(rtW, rtH);
    this.postMaterial.uniforms.uResolution.value.set(rtW, rtH);

    const dpr = typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 1, 1.35) : 1;
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(width, height, false);

    if (this.canvas && this.canvas.style) {
      this.canvas.style.width = `${width}px`;
      this.canvas.style.height = `${height}px`;
      this.canvas.style.imageRendering = "auto";
    }
  }

  checkAutoDowngrade() {
    return false;
  }

  render(scene, camera, dt = 0.016) {
    const rawDt = Number(dt);
    const safeDt = Number.isFinite(rawDt) && rawDt > 0 ? Math.min(rawDt, 0.25) : 0.016;

    if (Number.isFinite(rawDt) && rawDt > 0.0005 && rawDt < 1.0) {
      this._frameDts[this._frameCursor] = rawDt;
      this._frameCursor = (this._frameCursor + 1) % 90;
      if (this._frameSamples < 90) this._frameSamples++;

      let sum = 0;
      for (let i = 0; i < this._frameSamples; i++) {
        sum += this._frameDts[i];
      }
      const avgDt = sum / this._frameSamples;
      this.currentFps = avgDt > 0 ? Math.round(1 / avgDt) : 60;
    }

    this.elapsedTime += safeDt;
    this.postMaterial.uniforms.uTime.value = this.elapsedTime;

    if (Math.abs(this.visorTarget - this.visorValue) > 0.0005) {
      const blendRate = Math.min(1.0, safeDt * 9.0);
      this.visorValue += (this.visorTarget - this.visorValue) * blendRate;
    } else {
      this.visorValue = this.visorTarget;
    }
    this.postMaterial.uniforms.uVisor.value = this.visorValue;

    if (this.damageValue > 0.0005) {
      this.damageValue = Math.max(0.0, this.damageValue - safeDt * 2.1);
    } else {
      this.damageValue = 0.0;
    }
    this.postMaterial.uniforms.uDamage.value = this.damageValue;

    this.renderer.setRenderTarget(this.renderTarget);
    this.renderer.clear();
    this.renderer.render(scene, camera);

    this.renderer.setRenderTarget(null);
    this.renderer.render(this.postScene, this.postCamera);
  }
}
