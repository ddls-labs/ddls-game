/**
 * DEAD LIVES (D.D.L.S.) // SUB-LEVEL AUDIO ENGINE
 * 100% Procedural Web Audio API Retro Survival-Horror Synthesizer
 * Zero external audio files. Safe in headless browsers without audio hardware.
 */

export class RetroAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.compressor = null;
    this.sfxBus = null;
    this.ambienceBus = null;

    this.muted = false;
    this.masterVolume = 0.78;
    this.unlocked = false;

    this.whiteBuffer = null;
    this.pinkBuffer = null;
    this.brownBuffer = null;
    this.snarlCurve = null;

    this.currentZone = "silent";
    this._activeAmbience = null;
  }

  _ensureContext() {
    if (this.ctx) return this.ctx;
    try {
      const AudioCtx =
        typeof window !== "undefined"
          ? window.AudioContext || window.webkitAudioContext
          : null;
      if (!AudioCtx) return null;

      const ctx = new AudioCtx();
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-16, ctx.currentTime);
      compressor.knee.setValueAtTime(18, ctx.currentTime);
      compressor.ratio.setValueAtTime(6, ctx.currentTime);
      compressor.attack.setValueAtTime(0.004, ctx.currentTime);
      compressor.release.setValueAtTime(0.18, ctx.currentTime);

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(this.muted ? 0.0 : this.masterVolume, ctx.currentTime);

      const sfxBus = ctx.createGain();
      sfxBus.gain.setValueAtTime(0.92, ctx.currentTime);

      const ambienceBus = ctx.createGain();
      ambienceBus.gain.setValueAtTime(0.75, ctx.currentTime);

      sfxBus.connect(compressor);
      ambienceBus.connect(compressor);
      compressor.connect(masterGain);
      masterGain.connect(ctx.destination);

      this.ctx = ctx;
      this.compressor = compressor;
      this.masterGain = masterGain;
      this.sfxBus = sfxBus;
      this.ambienceBus = ambienceBus;

      this._buildBuffers(ctx);
      return ctx;
    } catch (_) {
      return null;
    }
  }

  _buildBuffers(ctx) {
    try {
      const sr = ctx.sampleRate || 44100;
      const len = Math.floor(sr * 2.5);

      const white = ctx.createBuffer(1, len, sr);
      const pink = ctx.createBuffer(1, len, sr);
      const brown = ctx.createBuffer(1, len, sr);

      const wData = white.getChannelData(0);
      const pData = pink.getChannelData(0);
      const bData = brown.getChannelData(0);

      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      let b3 = 0;
      let b4 = 0;
      let b5 = 0;
      let b6 = 0;
      let lastBrown = 0;
      let seed = 0x51a7e9;

      for (let i = 0; i < len; i++) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const rnd = (seed / 2147483648) - 1.0;
        wData[i] = rnd;

        b0 = 0.99886 * b0 + rnd * 0.0555179;
        b1 = 0.99332 * b1 + rnd * 0.0750759;
        b2 = 0.96900 * b2 + rnd * 0.1538520;
        b3 = 0.86650 * b3 + rnd * 0.3104856;
        b4 = 0.55000 * b4 + rnd * 0.5329522;
        b5 = -0.7616 * b5 - rnd * 0.0168980;
        pData[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + rnd * 0.5362) * 0.11;
        b6 = rnd * 0.115926;

        lastBrown = (lastBrown + 0.02 * rnd) / 1.02;
        bData[i] = lastBrown * 3.4;
      }

      this.whiteBuffer = white;
      this.pinkBuffer = pink;
      this.brownBuffer = brown;

      // Soft-clipping waveshaper curve for mutant bio-snarls & industrial distortion
      const curveLen = 512;
      const curve = new Float32Array(curveLen);
      for (let i = 0; i < curveLen; i++) {
        const x = (i * 2) / curveLen - 1;
        curve[i] = Math.tanh(x * 4.5);
      }
      this.snarlCurve = curve;
    } catch (_) {
      // Ignore buffer synthesis failure in stubbed contexts
    }
  }

  _ready() {
    if (this.muted) return null;
    const ctx = this._ensureContext();
    if (!ctx) return null;
    try {
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
    } catch (_) {
      // Ignore
    }
    return ctx;
  }

  unlock() {
    try {
      const ctx = this._ensureContext();
      if (!ctx) return false;
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      // Play 1-sample silent buffer to unlock iOS/Safari audio hardware
      const silent = ctx.createBuffer(1, 1, ctx.sampleRate || 44100);
      const src = ctx.createBufferSource();
      src.buffer = silent;
      src.connect(ctx.destination);
      src.start(0);
      this.unlocked = true;

      if (this.currentZone && this.currentZone !== "silent" && !this._activeAmbience) {
        this.setZoneAmbience(this.currentZone);
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  setMuted(bool) {
    this.muted = Boolean(bool);
    try {
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(this.muted ? 0.0 : this.masterVolume, now, 0.03);
      }
    } catch (_) {
      // Ignore
    }
    return this.muted;
  }

  isMuted() {
    return Boolean(this.muted);
  }

  /* ------------------------------------------------------------------------ */
  /* Zone Ambience                                                            */
  /* ------------------------------------------------------------------------ */

  _stopAmbience() {
    const prev = this._activeAmbience;
    this._activeAmbience = null;
    if (!prev) return;

    try {
      for (let i = 0; i < prev.timers.length; i++) {
        clearTimeout(prev.timers[i]);
      }
      prev.disposed = true;

      if (this.ctx && prev.gain) {
        const now = this.ctx.currentTime;
        prev.gain.gain.cancelScheduledValues(now);
        prev.gain.gain.setTargetAtTime(0.0001, now, 0.14);
      }

      setTimeout(() => {
        for (let i = 0; i < prev.sources.length; i++) {
          try {
            prev.sources[i].stop();
          } catch (_) {}
          try {
            prev.sources[i].disconnect();
          } catch (_) {}
        }
        try {
          if (prev.gain) prev.gain.disconnect();
        } catch (_) {}
      }, 650);
    } catch (_) {
      // Ignore
    }
  }

  setZoneAmbience(zoneName) {
    const targetZone = String(zoneName || "silent").toLowerCase();
    if (this._activeAmbience && this._activeAmbience.zone === targetZone) {
      return;
    }

    this.currentZone = targetZone;
    this._stopAmbience();

    if (targetZone === "silent") return;

    const ctx = this._ensureContext();
    if (!ctx) return;
    try {
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }

      const now = ctx.currentTime;
      const zoneGain = ctx.createGain();
      zoneGain.gain.setValueAtTime(0.0001, now);
      zoneGain.gain.setTargetAtTime(1.0, now, 0.35);
      zoneGain.connect(this.ambienceBus);

      const state = {
        zone: targetZone,
        gain: zoneGain,
        sources: [],
        timers: [],
        disposed: false,
      };
      this._activeAmbience = state;

      if (targetZone === "street") {
        this._startStreetAmbience(ctx, state);
      } else if (targetZone === "precinct" || targetZone === "archive") {
        this._startPrecinctAmbience(ctx, state);
      } else if (targetZone === "morgue" || targetZone === "cistern") {
        this._startMorgueAmbience(ctx, state);
      } else if (targetZone === "elevator" || targetZone === "observatory") {
        this._startElevatorAmbience(ctx, state);
      }
    } catch (_) {
      // Ignore headless errors
    }
  }

  _startStreetAmbience(ctx, state) {
    const now = ctx.currentTime;

    // Dual-channel stereo filtered rain noise
    if (this.pinkBuffer) {
      const pans = [-0.65, 0.65];
      const freqs = [1050, 1480];
      for (let c = 0; c < 2; c++) {
        const rainSrc = ctx.createBufferSource();
        rainSrc.buffer = this.pinkBuffer;
        rainSrc.loop = true;

        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(freqs[c], now);
        bp.Q.setValueAtTime(0.75, now);

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.19, now);

        if (typeof ctx.createStereoPanner === "function") {
          const pan = ctx.createStereoPanner();
          pan.pan.setValueAtTime(pans[c], now);
          rainSrc.connect(bp);
          bp.connect(pan);
          pan.connect(g);
        } else {
          rainSrc.connect(bp);
          bp.connect(g);
        }
        g.connect(state.gain);
        rainSrc.start(now, c * 0.8);
        state.sources.push(rainSrc);
      }
    }

    // Distant eerie police siren LFO filtered through night air
    const siren = ctx.createOscillator();
    siren.type = "triangle";
    siren.frequency.setValueAtTime(590, now);

    const sirenLfo = ctx.createOscillator();
    sirenLfo.type = "sine";
    sirenLfo.frequency.setValueAtTime(0.24, now);

    const sirenDepth = ctx.createGain();
    sirenDepth.gain.setValueAtTime(115, now);
    sirenLfo.connect(sirenDepth);
    sirenDepth.connect(siren.frequency);

    const sirenLp = ctx.createBiquadFilter();
    sirenLp.type = "lowpass";
    sirenLp.frequency.setValueAtTime(820, now);

    const sirenGain = ctx.createGain();
    sirenGain.gain.setValueAtTime(0.018, now);

    siren.connect(sirenLp);
    sirenLp.connect(sirenGain);
    sirenGain.connect(state.gain);

    siren.start(now);
    sirenLfo.start(now);
    state.sources.push(siren, sirenLfo);

    // Occasional distant low thunder boom
    const scheduleThunder = () => {
      if (state.disposed || this._activeAmbience !== state) return;
      const delayMs = 7500 + Math.random() * 10000;
      const tid = setTimeout(() => {
        if (state.disposed || this._activeAmbience !== state) return;
        this._triggerThunderBoom(ctx, state.gain);
        scheduleThunder();
      }, delayMs);
      state.timers.push(tid);
    };
    scheduleThunder();
  }

  _triggerThunderBoom(ctx, dest) {
    try {
      if (this.muted || !this.brownBuffer) return;
      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.brownBuffer;

      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(125, now);
      lp.frequency.exponentialRampToValueAtTime(48, now + 2.4);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.34, now + 0.18);
      g.gain.exponentialRampToValueAtTime(0.001, now + 2.5);

      src.connect(lp);
      lp.connect(g);
      g.connect(dest);
      src.start(now);
      src.stop(now + 2.55);
    } catch (_) {
      // Ignore
    }
  }

  _startPrecinctAmbience(ctx, state) {
    const now = ctx.currentTime;

    // 60Hz fluorescent ceiling ballast buzz
    const buzz = ctx.createOscillator();
    buzz.type = "sawtooth";
    buzz.frequency.setValueAtTime(60, now);

    const buzzBp = ctx.createBiquadFilter();
    buzzBp.type = "bandpass";
    buzzBp.frequency.setValueAtTime(180, now);
    buzzBp.Q.setValueAtTime(3.2, now);

    const buzzGain = ctx.createGain();
    buzzGain.gain.setValueAtTime(0.024, now);

    buzz.connect(buzzBp);
    buzzBp.connect(buzzGain);
    buzzGain.connect(state.gain);
    buzz.start(now);
    state.sources.push(buzz);

    // Dark late-90s survival-horror minor-second low pad drone (D2 + Eb2 + D1)
    const padLp = ctx.createBiquadFilter();
    padLp.type = "lowpass";
    padLp.frequency.setValueAtTime(220, now);

    const padLfo = ctx.createOscillator();
    padLfo.type = "sine";
    padLfo.frequency.setValueAtTime(0.08, now);
    const padLfoGain = ctx.createGain();
    padLfoGain.gain.setValueAtTime(65, now);
    padLfo.connect(padLfoGain);
    padLfoGain.connect(padLp.frequency);

    const padOut = ctx.createGain();
    padOut.gain.setValueAtTime(0.085, now);
    padLp.connect(padOut);
    padOut.connect(state.gain);

    const notes = [
      { freq: 36.71, type: "sine" },
      { freq: 73.42, type: "sawtooth" },
      { freq: 77.78, type: "triangle" },
    ];
    for (let i = 0; i < notes.length; i++) {
      const osc = ctx.createOscillator();
      osc.type = notes[i].type;
      osc.frequency.setValueAtTime(notes[i].freq, now);
      osc.connect(padLp);
      osc.start(now);
      state.sources.push(osc);
    }
    padLfo.start(now);
    state.sources.push(padLfo);
  }

  _startMorgueAmbience(ctx, state) {
    const now = ctx.currentTime;

    // Deep sub-bass cryo refrigeration hum
    const sub1 = ctx.createOscillator();
    sub1.type = "sine";
    sub1.frequency.setValueAtTime(43.65, now);

    const sub2 = ctx.createOscillator();
    sub2.type = "triangle";
    sub2.frequency.setValueAtTime(87.8, now);

    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(145, now);

    const humGain = ctx.createGain();
    humGain.gain.setValueAtTime(0.14, now);

    sub1.connect(lp);
    sub2.connect(lp);
    lp.connect(humGain);
    humGain.connect(state.gain);

    sub1.start(now);
    sub2.start(now);
    state.sources.push(sub1, sub2);

    // Resonant metallic basement water-drip pings
    const scheduleDrip = () => {
      if (state.disposed || this._activeAmbience !== state) return;
      const delayMs = 2000 + Math.random() * 3200;
      const tid = setTimeout(() => {
        if (state.disposed || this._activeAmbience !== state) return;
        this._triggerWaterDrip(ctx, state.gain);
        scheduleDrip();
      }, delayMs);
      state.timers.push(tid);
    };
    scheduleDrip();
  }

  _triggerWaterDrip(ctx, dest) {
    try {
      if (this.muted) return;
      const now = ctx.currentTime;
      const base = 1350 + Math.random() * 650;

      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(base * 0.72, now);
      osc.frequency.exponentialRampToValueAtTime(base * 1.42, now + 0.055);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.09, now + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.16);

      // Metallic short slapback echo
      const delay = ctx.createDelay(0.25);
      delay.delayTime.setValueAtTime(0.095, now);
      const fb = ctx.createGain();
      fb.gain.setValueAtTime(0.36, now);

      osc.connect(g);
      g.connect(dest);
      g.connect(delay);
      delay.connect(fb);
      fb.connect(delay);
      delay.connect(dest);

      osc.start(now);
      osc.stop(now + 0.18);
      // Disconnect feedback cycle after echo tail so WebAudio GC never leaks DSP nodes
      setTimeout(() => {
        try {
          delay.disconnect();
          fb.disconnect();
          g.disconnect();
        } catch (_) {}
      }, 750);
    } catch (_) {
      // Ignore
    }
  }

  _startElevatorAmbience(ctx, state) {
    const now = ctx.currentTime;

    if (this.brownBuffer) {
      const rumble = ctx.createBufferSource();
      rumble.buffer = this.brownBuffer;
      rumble.loop = true;

      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(95, now);
      lp.Q.setValueAtTime(1.8, now);

      const rGain = ctx.createGain();
      rGain.gain.setValueAtTime(0.28, now);

      rumble.connect(lp);
      lp.connect(rGain);
      rGain.connect(state.gain);
      rumble.start(now);
      state.sources.push(rumble);
    }

    const motor = ctx.createOscillator();
    motor.type = "sawtooth";
    motor.frequency.setValueAtTime(48, now);

    const mLp = ctx.createBiquadFilter();
    mLp.type = "lowpass";
    mLp.frequency.setValueAtTime(130, now);

    const mGain = ctx.createGain();
    mGain.gain.setValueAtTime(0.09, now);

    const rattleLfo = ctx.createOscillator();
    rattleLfo.type = "sine";
    rattleLfo.frequency.setValueAtTime(4.6, now);
    const rattleDepth = ctx.createGain();
    rattleDepth.gain.setValueAtTime(0.03, now);
    rattleLfo.connect(rattleDepth);
    rattleDepth.connect(mGain.gain);

    motor.connect(mLp);
    mLp.connect(mGain);
    mGain.connect(state.gain);

    motor.start(now);
    rattleLfo.start(now);
    state.sources.push(motor, rattleLfo);
  }

  /* ------------------------------------------------------------------------ */
  /* Gameplay Sound Effects                                                   */
  /* ------------------------------------------------------------------------ */

  playFootstep(surface = "tile", sprinting = false) {
    const ctx = this._ready();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const surf = String(surface || "tile").toLowerCase();
      const vol = sprinting ? 0.24 : 0.15;
      const jitter = 0.92 + Math.random() * 0.16;

      // Boot sole low thump
      const thud = ctx.createOscillator();
      thud.type = "triangle";
      const startFreq = (surf.includes("metal") || surf.includes("morgue") ? 210 : 145) * jitter;
      thud.frequency.setValueAtTime(startFreq, now);
      thud.frequency.exponentialRampToValueAtTime(48, now + 0.065);

      const thudGain = ctx.createGain();
      thudGain.gain.setValueAtTime(0.0001, now);
      thudGain.gain.linearRampToValueAtTime(vol, now + 0.0025);
      thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

      thud.connect(thudGain);
      thudGain.connect(this.sfxBus);
      thud.start(now);
      thud.stop(now + 0.08);

      // Surface texture transient
      if (this.whiteBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this.whiteBuffer;

        const filt = ctx.createBiquadFilter();
        let dur = 0.055;
        if (surf.includes("wet") || surf.includes("asphalt") || surf.includes("street")) {
          filt.type = "bandpass";
          filt.frequency.setValueAtTime(2200 * jitter, now);
          filt.Q.setValueAtTime(0.9, now);
          dur = 0.085;
        } else if (surf.includes("metal") || surf.includes("morgue") || surf.includes("elevator")) {
          filt.type = "bandpass";
          filt.frequency.setValueAtTime(1350 * jitter, now);
          filt.Q.setValueAtTime(4.2, now);
          dur = 0.07;
        } else {
          filt.type = "bandpass";
          filt.frequency.setValueAtTime(980 * jitter, now);
          filt.Q.setValueAtTime(1.8, now);
        }

        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.0001, now);
        nGain.gain.linearRampToValueAtTime(vol * 0.72, now + 0.0025);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

        src.connect(filt);
        filt.connect(nGain);
        nGain.connect(this.sfxBus);
        src.start(now, Math.random() * 1.2);
        src.stop(now + dur + 0.01);
      }
    } catch (_) {}
  }

  playDartShot() {
    const ctx = this._ready();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;

      // 1. Punchy pneumatic compressed-air burst
      if (this.whiteBuffer) {
        const air = ctx.createBufferSource();
        air.buffer = this.whiteBuffer;

        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(2100, now);
        bp.frequency.exponentialRampToValueAtTime(480, now + 0.11);
        bp.Q.setValueAtTime(1.4, now);

        const airGain = ctx.createGain();
        airGain.gain.setValueAtTime(0.0001, now);
        airGain.gain.linearRampToValueAtTime(0.38, now + 0.0025);
        airGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

        air.connect(bp);
        bp.connect(airGain);
        airGain.connect(this.sfxBus);
        air.start(now);
        air.stop(now + 0.13);
      }

      // 2. Pneumatic piston thwack
      const punch = ctx.createOscillator();
      punch.type = "triangle";
      punch.frequency.setValueAtTime(230, now);
      punch.frequency.exponentialRampToValueAtTime(52, now + 0.065);

      const punchGain = ctx.createGain();
      punchGain.gain.setValueAtTime(0.0001, now);
      punchGain.gain.linearRampToValueAtTime(0.42, now + 0.0025);
      punchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

      punch.connect(punchGain);
      punchGain.connect(this.sfxBus);
      punch.start(now);
      punch.stop(now + 0.08);

      // 3. High-tech serum dart telemetry chirp
      const chirp = ctx.createOscillator();
      chirp.type = "sine";
      chirp.frequency.setValueAtTime(1350, now + 0.01);
      chirp.frequency.exponentialRampToValueAtTime(2950, now + 0.085);

      const chirpGain = ctx.createGain();
      chirpGain.gain.setValueAtTime(0.001, now);
      chirpGain.gain.linearRampToValueAtTime(0.16, now + 0.015);
      chirpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);

      chirp.connect(chirpGain);
      chirpGain.connect(this.sfxBus);
      chirp.start(now + 0.01);
      chirp.stop(now + 0.1);
    } catch (_) {}
  }

  playEnemyHit(isCrit = false) {
    const ctx = this._ready();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;

      // Wet bio-impact body thud
      const body = ctx.createOscillator();
      body.type = "sawtooth";
      body.frequency.setValueAtTime(isCrit ? 195 : 150, now);
      body.frequency.exponentialRampToValueAtTime(42, now + 0.13);

      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(520, now);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(isCrit ? 0.42 : 0.3, now + 0.0025);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

      body.connect(lp);
      lp.connect(g);
      g.connect(this.sfxBus);
      body.start(now);
      body.stop(now + 0.15);

      if (this.pinkBuffer) {
        const splat = ctx.createBufferSource();
        splat.buffer = this.pinkBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(780, now);
        bp.Q.setValueAtTime(2.5, now);

        const sg = ctx.createGain();
        sg.gain.setValueAtTime(0.28, now);
        sg.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

        splat.connect(bp);
        bp.connect(sg);
        sg.connect(this.sfxBus);
        splat.start(now, 0.2);
        splat.stop(now + 0.11);
      }

      if (isCrit) {
        // Valve-style crisp metallic headshot "dink" resonance ping
        const dink = ctx.createOscillator();
        dink.type = "triangle";
        dink.frequency.setValueAtTime(1760, now);
        dink.frequency.exponentialRampToValueAtTime(2640, now + 0.042);

        const dg = ctx.createGain();
        dg.gain.setValueAtTime(0.0001, now);
        dg.gain.linearRampToValueAtTime(0.24, now + 0.003);
        dg.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

        dink.connect(dg);
        dg.connect(this.sfxBus);
        dink.start(now);
        dink.stop(now + 0.15);

        const overtone = ctx.createOscillator();
        overtone.type = "sine";
        overtone.frequency.setValueAtTime(3520, now);
        const og = ctx.createGain();
        og.gain.setValueAtTime(0.11, now);
        og.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        overtone.connect(og);
        og.connect(this.sfxBus);
        overtone.start(now);
        overtone.stop(now + 0.1);
      }
    } catch (_) {}
  }

  playKnockoutWhack() {
    const ctx = this._ready();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      // Heavy blunt pistol-butt impact thud
      const thud = ctx.createOscillator();
      thud.type = "sine";
      thud.frequency.setValueAtTime(145, now);
      thud.frequency.exponentialRampToValueAtTime(32, now + 0.24);
      const tg = ctx.createGain();
      tg.gain.setValueAtTime(0.001, now);
      tg.gain.linearRampToValueAtTime(0.65, now + 0.006);
      tg.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      thud.connect(tg);
      tg.connect(this.sfxBus);
      thud.start(now);
      thud.stop(now + 0.3);

      if (this.brownBuffer) {
        const crack = ctx.createBufferSource();
        crack.buffer = this.brownBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(420, now);
        const cg = ctx.createGain();
        cg.gain.setValueAtTime(0.45, now);
        cg.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        crack.connect(bp);
        bp.connect(cg);
        cg.connect(this.sfxBus);
        crack.start(now);
        crack.stop(now + 0.18);
      }

      // Faint cinematic ear-ringing sine tail fading into blackout
      const ring = ctx.createOscillator();
      ring.type = "sine";
      ring.frequency.setValueAtTime(2950, now + 0.08);
      const rg = ctx.createGain();
      rg.gain.setValueAtTime(0.0001, now + 0.08);
      rg.gain.linearRampToValueAtTime(0.055, now + 0.22);
      rg.gain.exponentialRampToValueAtTime(0.0008, now + 1.55);
      ring.connect(rg);
      rg.connect(this.sfxBus);
      ring.start(now + 0.08);
      ring.stop(now + 1.6);
    } catch (_) {}
  }

  playStudioRevealFanfare() {
    const ctx = this._ready();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      // Warm ascending major-9th studio reveal chord
      const freqs = [261.63, 329.63, 392.0, 493.88, 587.33];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, now + idx * 0.075);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now + idx * 0.075);
        g.gain.linearRampToValueAtTime(0.11, now + idx * 0.075 + 0.05);
        g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.075 + 1.35);
        osc.connect(g);
        g.connect(this.sfxBus);
        osc.start(now + idx * 0.075);
        osc.stop(now + idx * 0.075 + 1.4);
      });
    } catch (_) {}
  }

  playMilestoneFanfare(kind = "secret") {
    const ctx = this._ready();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const notes =
        kind === "patient"
          ? [392.0, 493.88, 587.33, 783.99]
          : [440.0, 554.37, 659.25, 880.0];
      notes.forEach((f, idx) => {
        const t = now + idx * 0.085;
        const osc = ctx.createOscillator();
        osc.type = idx === notes.length - 1 ? "triangle" : "sawtooth";
        osc.frequency.setValueAtTime(f, t);
        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(2400, t);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(idx === notes.length - 1 ? 0.14 : 0.085, t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0008, t + (idx === notes.length - 1 ? 1.15 : 0.45));
        osc.connect(lp);
        lp.connect(g);
        g.connect(this.sfxBus);
        osc.start(t);
        osc.stop(t + 1.2);
      });
    } catch (_) {}
  }

  playStalkerAlert() {
    const ctx = this._ready();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const dur = 0.72;

      // Distorted dual-sawtooth + vocal formant guttural bio-snarl
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = "sawtooth";
      osc2.type = "sawtooth";

      osc1.frequency.setValueAtTime(86, now);
      osc1.frequency.linearRampToValueAtTime(148, now + 0.16);
      osc1.frequency.exponentialRampToValueAtTime(54, now + dur);

      osc2.frequency.setValueAtTime(91, now);
      osc2.frequency.linearRampToValueAtTime(156, now + 0.18);
      osc2.frequency.exponentialRampToValueAtTime(57, now + dur);

      // Guttural vocal-cord rattle FM
      const growlMod = ctx.createOscillator();
      growlMod.type = "sine";
      growlMod.frequency.setValueAtTime(29, now);
      const growlDepth = ctx.createGain();
      growlDepth.gain.setValueAtTime(22, now);
      growlMod.connect(growlDepth);
      growlDepth.connect(osc1.frequency);
      growlDepth.connect(osc2.frequency);

      // Parallel vocal throat formants
      const f1 = ctx.createBiquadFilter();
      f1.type = "bandpass";
      f1.frequency.setValueAtTime(380, now);
      f1.frequency.linearRampToValueAtTime(660, now + 0.2);
      f1.frequency.linearRampToValueAtTime(310, now + dur);
      f1.Q.setValueAtTime(3.6, now);

      const f2 = ctx.createBiquadFilter();
      f2.type = "bandpass";
      f2.frequency.setValueAtTime(1180, now);
      f2.frequency.linearRampToValueAtTime(840, now + dur);
      f2.Q.setValueAtTime(4.2, now);

      const shaper = ctx.createWaveShaper();
      if (this.snarlCurve) shaper.curve = this.snarlCurve;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.001, now);
      env.gain.linearRampToValueAtTime(0.38, now + 0.06);
      env.gain.setValueAtTime(0.34, now + 0.28);
      env.gain.exponentialRampToValueAtTime(0.001, now + dur);

      osc1.connect(f1);
      osc2.connect(f1);
      osc1.connect(f2);
      osc2.connect(f2);

      if (this.pinkBuffer) {
        const rasp = ctx.createBufferSource();
        rasp.buffer = this.pinkBuffer;
        const rg = ctx.createGain();
        rg.gain.setValueAtTime(0.22, now);
        rasp.connect(rg);
        rg.connect(f2);
        rasp.start(now);
        rasp.stop(now + dur);
      }

      f1.connect(shaper);
      f2.connect(shaper);
      shaper.connect(env);
      env.connect(this.sfxBus);

      osc1.start(now);
      osc2.start(now);
      growlMod.start(now);
      osc1.stop(now + dur + 0.02);
      osc2.stop(now + dur + 0.02);
      growlMod.stop(now + dur + 0.02);
    } catch (_) {}
  }

  playPlayerHurt() {
    const ctx = this._ready();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;

      const hit = ctx.createOscillator();
      hit.type = "sawtooth";
      hit.frequency.setValueAtTime(140, now);
      hit.frequency.exponentialRampToValueAtTime(32, now + 0.24);

      const shaper = ctx.createWaveShaper();
      if (this.snarlCurve) shaper.curve = this.snarlCurve;

      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(420, now);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.46, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

      hit.connect(shaper);
      shaper.connect(lp);
      lp.connect(g);
      g.connect(this.sfxBus);
      hit.start(now);
      hit.stop(now + 0.27);

      if (this.whiteBuffer) {
        const crunch = ctx.createBufferSource();
        crunch.buffer = this.whiteBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(620, now);
        const cg = ctx.createGain();
        cg.gain.setValueAtTime(0.32, now);
        cg.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        crunch.connect(bp);
        bp.connect(cg);
        cg.connect(this.sfxBus);
        crunch.start(now);
        crunch.stop(now + 0.15);
      }
    } catch (_) {}
  }

  playVisorToggle(on = true) {
    const ctx = this._ready();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;

      // Tactical relay switch click
      const click = ctx.createOscillator();
      click.type = "square";
      click.frequency.setValueAtTime(on ? 920 : 640, now);
      const cg = ctx.createGain();
      cg.gain.setValueAtTime(0.14, now);
      cg.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
      click.connect(cg);
      cg.connect(this.sfxBus);
      click.start(now);
      click.stop(now + 0.03);

      // Night-vision capacitor charge/discharge whine
      const whine = ctx.createOscillator();
      whine.type = "sine";
      const dur = on ? 0.38 : 0.26;
      if (on) {
        whine.frequency.setValueAtTime(680, now + 0.015);
        whine.frequency.exponentialRampToValueAtTime(4450, now + dur);
      } else {
        whine.frequency.setValueAtTime(3600, now + 0.01);
        whine.frequency.exponentialRampToValueAtTime(310, now + dur);
      }

      const wg = ctx.createGain();
      wg.gain.setValueAtTime(0.001, now);
      wg.gain.linearRampToValueAtTime(0.13, now + 0.04);
      wg.gain.exponentialRampToValueAtTime(0.001, now + dur + 0.02);

      whine.connect(wg);
      wg.connect(this.sfxBus);
      whine.start(now + 0.01);
      whine.stop(now + dur + 0.03);
    } catch (_) {}
  }

  playScanComplete(isHostile = false) {
    const ctx = this._ready();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const notes = isHostile ? [880, 1244.5, 880, 1244.5] : [1046.5, 1318.5, 1568.0];
      const step = isHostile ? 0.075 : 0.068;

      for (let i = 0; i < notes.length; i++) {
        const t = now + i * step;
        const osc = ctx.createOscillator();
        osc.type = isHostile ? "sawtooth" : "sine";
        osc.frequency.setValueAtTime(notes[i], t);

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(isHostile ? 0.16 : 0.15, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.001, t + step * 1.35);

        osc.connect(g);
        g.connect(this.sfxBus);
        osc.start(t);
        osc.stop(t + step * 1.4);
      }
    } catch (_) {}
  }

  playPickup() {
    const ctx = this._ready();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const tones = [
        { f: 659.25, t: 0.0, d: 0.22 },
        { f: 987.77, t: 0.055, d: 0.28 },
        { f: 1318.51, t: 0.11, d: 0.34 },
      ];
      for (let i = 0; i < tones.length; i++) {
        const item = tones[i];
        const osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(item.f, now + item.t);

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, now + item.t);
        g.gain.linearRampToValueAtTime(0.18, now + item.t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, now + item.t + item.d);

        osc.connect(g);
        g.connect(this.sfxBus);
        osc.start(now + item.t);
        osc.stop(now + item.t + item.d + 0.02);
      }
    } catch (_) {}
  }

  playDoorSlide() {
    const ctx = this._ready();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;

      // Initial solenoid latch release clunk & end stop thud
      const clunks = [0.0, 0.5];
      for (let i = 0; i < clunks.length; i++) {
        const t = now + clunks[i];
        const osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(i === 0 ? 155 : 110, t);
        osc.frequency.exponentialRampToValueAtTime(42, t + 0.08);

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.26, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);

        osc.connect(g);
        g.connect(this.sfxBus);
        osc.start(t);
        osc.stop(t + 0.1);
      }

      // Sliding heavy metal rail hiss
      if (this.pinkBuffer) {
        const slide = ctx.createBufferSource();
        slide.buffer = this.pinkBuffer;

        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(320, now);
        bp.frequency.linearRampToValueAtTime(640, now + 0.25);
        bp.frequency.linearRampToValueAtTime(280, now + 0.52);
        bp.Q.setValueAtTime(2.0, now);

        const sg = ctx.createGain();
        sg.gain.setValueAtTime(0.001, now);
        sg.gain.linearRampToValueAtTime(0.2, now + 0.06);
        sg.gain.setValueAtTime(0.18, now + 0.42);
        sg.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

        slide.connect(bp);
        bp.connect(sg);
        sg.connect(this.sfxBus);
        slide.start(now);
        slide.stop(now + 0.56);
      }
    } catch (_) {}
  }

  playTerminalBoot() {
    const ctx = this._ready();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;

      // CRT degauss coil thump
      const deg = ctx.createOscillator();
      deg.type = "sawtooth";
      deg.frequency.setValueAtTime(95, now);
      deg.frequency.exponentialRampToValueAtTime(48, now + 0.18);

      const dlp = ctx.createBiquadFilter();
      dlp.type = "lowpass";
      dlp.frequency.setValueAtTime(260, now);

      const dg = ctx.createGain();
      dg.gain.setValueAtTime(0.24, now);
      dg.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

      deg.connect(dlp);
      dlp.connect(dg);
      dg.connect(this.sfxBus);
      deg.start(now);
      deg.stop(now + 0.21);

      // Classic 1998 BIOS POST single square beep
      const post = ctx.createOscillator();
      post.type = "square";
      post.frequency.setValueAtTime(1024, now + 0.14);

      const pg = ctx.createGain();
      pg.gain.setValueAtTime(0.11, now + 0.14);
      pg.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

      post.connect(pg);
      pg.connect(this.sfxBus);
      post.start(now + 0.14);
      post.stop(now + 0.26);
    } catch (_) {}
  }

  playKeyClick() {
    const ctx = this._ready();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const pitch = 1950 + Math.random() * 450;

      const osc = ctx.createOscillator();
      osc.type = "square";
      osc.frequency.setValueAtTime(pitch, now);
      osc.frequency.exponentialRampToValueAtTime(440, now + 0.018);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.09, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.022);

      osc.connect(g);
      g.connect(this.sfxBus);
      osc.start(now);
      osc.stop(now + 0.025);
    } catch (_) {}
  }

  playHackSuccess() {
    const ctx = this._ready();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const seq = [587.33, 739.99, 880.0, 1174.66];
      for (let i = 0; i < seq.length; i++) {
        const t = now + i * 0.065;
        const osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(seq[i], t);

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.18, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);

        osc.connect(g);
        g.connect(this.sfxBus);
        osc.start(t);
        osc.stop(t + 0.19);
      }

      // Magnetic lock deadbolt release clunk
      const bolt = ctx.createOscillator();
      bolt.type = "triangle";
      bolt.frequency.setValueAtTime(175, now + 0.26);
      bolt.frequency.exponentialRampToValueAtTime(55, now + 0.36);

      const bg = ctx.createGain();
      bg.gain.setValueAtTime(0.24, now + 0.26);
      bg.gain.exponentialRampToValueAtTime(0.001, now + 0.37);

      bolt.connect(bg);
      bg.connect(this.sfxBus);
      bolt.start(now + 0.26);
      bolt.stop(now + 0.38);
    } catch (_) {}
  }

  playHackError() {
    const ctx = this._ready();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const pulses = [0.0, 0.14];
      for (let p = 0; p < pulses.length; p++) {
        const t = now + pulses[p];
        const freqs = [116, 123];
        for (let f = 0; f < freqs.length; f++) {
          const osc = ctx.createOscillator();
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(freqs[f], t);

          const lp = ctx.createBiquadFilter();
          lp.type = "lowpass";
          lp.frequency.setValueAtTime(540, t);

          const g = ctx.createGain();
          g.gain.setValueAtTime(0.15, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);

          osc.connect(lp);
          lp.connect(g);
          g.connect(this.sfxBus);
          osc.start(t);
          osc.stop(t + 0.12);
        }
      }
    } catch (_) {}
  }

  playHeartbeat(severity = 1) {
    const ctx = this._ready();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const sev = Math.max(0.25, Math.min(3.0, Number(severity) || 1));
      const gainScale = Math.min(0.48, 0.18 * sev);

      // Anatomical Lub-Dub (S1 + S2)
      const beats = [
        { offset: 0.0, fStart: 64, fEnd: 32, dur: 0.12, amp: 1.0 },
        { offset: 0.145, fStart: 78, fEnd: 38, dur: 0.10, amp: 0.78 },
      ];

      for (let i = 0; i < beats.length; i++) {
        const b = beats[i];
        const t = now + b.offset;
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(b.fStart, t);
        osc.frequency.exponentialRampToValueAtTime(b.fEnd, t + b.dur);

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(gainScale * b.amp, t + 0.014);
        g.gain.exponentialRampToValueAtTime(0.001, t + b.dur + 0.02);

        osc.connect(g);
        g.connect(this.sfxBus);
        osc.start(t);
        osc.stop(t + b.dur + 0.03);
      }
    } catch (_) {}
  }

  duckAmbience(isDucked = false) {
    try {
      if (this.ctx && this.ambienceBus) {
        const now = this.ctx.currentTime;
        this.ambienceBus.gain.cancelScheduledValues(now);
        this.ambienceBus.gain.setTargetAtTime(isDucked ? 0.28 : 0.75, now, 0.08);
      }
    } catch (_) {}
  }

  playMeleeKick() {
    const ctx = this._ready();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;

      // 1. Fast leg-swing air whoosh
      if (this.pinkBuffer) {
        const whoosh = ctx.createBufferSource();
        whoosh.buffer = this.pinkBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(420, now);
        bp.frequency.exponentialRampToValueAtTime(1250, now + 0.09);
        bp.Q.setValueAtTime(1.4, now);

        const wg = ctx.createGain();
        wg.gain.setValueAtTime(0.0001, now);
        wg.gain.linearRampToValueAtTime(0.34, now + 0.025);
        wg.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

        whoosh.connect(bp);
        bp.connect(wg);
        wg.connect(this.sfxBus);
        whoosh.start(now, 0.1);
        whoosh.stop(now + 0.15);
      }

      // 2. Heavy combat-boot kinetic thump
      const boot = ctx.createOscillator();
      boot.type = "triangle";
      boot.frequency.setValueAtTime(175, now + 0.03);
      boot.frequency.exponentialRampToValueAtTime(44, now + 0.14);

      const bg = ctx.createGain();
      bg.gain.setValueAtTime(0.0001, now + 0.03);
      bg.gain.linearRampToValueAtTime(0.42, now + 0.038);
      bg.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

      boot.connect(bg);
      bg.connect(this.sfxBus);
      boot.start(now + 0.03);
      boot.stop(now + 0.17);
    } catch (_) {}
  }

  playCryoExplosion() {
    const ctx = this._ready();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;

      // 1. Sub-bass pressurized steel cylinder rupture boom
      const sub = ctx.createOscillator();
      sub.type = "sawtooth";
      sub.frequency.setValueAtTime(145, now);
      sub.frequency.exponentialRampToValueAtTime(28, now + 0.45);

      const subLp = ctx.createBiquadFilter();
      subLp.type = "lowpass";
      subLp.frequency.setValueAtTime(340, now);

      const subGain = ctx.createGain();
      subGain.gain.setValueAtTime(0.0001, now);
      subGain.gain.linearRampToValueAtTime(0.55, now + 0.006);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

      sub.connect(subLp);
      subLp.connect(subGain);
      subGain.connect(this.sfxBus);
      sub.start(now);
      sub.stop(now + 0.5);

      // 2. High-pressure liquid-nitrogen flash-freeze blast hiss
      if (this.whiteBuffer) {
        const hiss = ctx.createBufferSource();
        hiss.buffer = this.whiteBuffer;

        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(3600, now);
        bp.frequency.exponentialRampToValueAtTime(580, now + 0.62);
        bp.Q.setValueAtTime(1.1, now);

        const hg = ctx.createGain();
        hg.gain.setValueAtTime(0.0001, now);
        hg.gain.linearRampToValueAtTime(0.48, now + 0.012);
        hg.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

        hiss.connect(bp);
        bp.connect(hg);
        hg.connect(this.sfxBus);
        hiss.start(now);
        hiss.stop(now + 0.67);
      }

      // 3. Four crystalline sub-zero ice-shatter resonance chimes
      const chimes = [2480, 3120, 3790, 4320];
      for (let i = 0; i < chimes.length; i++) {
        const t = now + 0.03 + i * 0.045;
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(chimes[i], t);
        osc.frequency.exponentialRampToValueAtTime(chimes[i] * 0.76, t + 0.19);

        const cg = ctx.createGain();
        cg.gain.setValueAtTime(0.0001, t);
        cg.gain.linearRampToValueAtTime(0.14, t + 0.005);
        cg.gain.exponentialRampToValueAtTime(0.001, t + 0.21);

        osc.connect(cg);
        cg.connect(this.sfxBus);
        osc.start(t);
        osc.stop(t + 0.22);
      }
    } catch (_) {}
  }

  playIceShatter() {
    const ctx = this._ready();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      if (this.whiteBuffer) {
        const crack = ctx.createBufferSource();
        crack.buffer = this.whiteBuffer;
        const hp = ctx.createBiquadFilter();
        hp.type = "highpass";
        hp.frequency.setValueAtTime(1900, now);

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.38, now + 0.004);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.19);

        crack.connect(hp);
        hp.connect(g);
        g.connect(this.sfxBus);
        crack.start(now, 0.3);
        crack.stop(now + 0.2);
      }
      const notes = [2950, 2240, 3520];
      for (let i = 0; i < notes.length; i++) {
        const t = now + i * 0.032;
        const osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(notes[i], t);
        const cg = ctx.createGain();
        cg.gain.setValueAtTime(0.0001, t);
        cg.gain.linearRampToValueAtTime(0.16, t + 0.004);
        cg.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
        osc.connect(cg);
        cg.connect(this.sfxBus);
        osc.start(t);
        osc.stop(t + 0.15);
      }
    } catch (_) {}
  }

  playGearTurn() {
    const ctx = this._ready();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const clicks = [0.0, 0.075, 0.155, 0.245];
      for (let i = 0; i < clicks.length; i++) {
        const t = now + clicks[i];
        const osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(190 + i * 28, t);
        osc.frequency.exponentialRampToValueAtTime(78, t + 0.065);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.28, t + 0.005);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
        osc.connect(g);
        g.connect(this.sfxBus);
        osc.start(t);
        osc.stop(t + 0.08);
      }
    } catch (_) {}
  }

  playValveHiss() {
    const ctx = this._ready();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      this.playGearTurn();
      if (this.whiteBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this.whiteBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(2200, now + 0.06);
        bp.frequency.exponentialRampToValueAtTime(640, now + 0.45);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now + 0.06);
        g.gain.linearRampToValueAtTime(0.25, now + 0.09);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
        src.connect(bp);
        bp.connect(g);
        g.connect(this.sfxBus);
        src.start(now + 0.06);
        src.stop(now + 0.5);
      }
    } catch (_) {}
  }

  playLockSnap() {
    const ctx = this._ready();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const ping = ctx.createOscillator();
      ping.type = "square";
      ping.frequency.setValueAtTime(980, now);
      ping.frequency.exponentialRampToValueAtTime(220, now + 0.16);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.32, now + 0.004);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      ping.connect(g);
      g.connect(this.sfxBus);
      ping.start(now);
      ping.stop(now + 0.2);

      const thud = ctx.createOscillator();
      thud.type = "sine";
      thud.frequency.setValueAtTime(110, now + 0.14);
      thud.frequency.exponentialRampToValueAtTime(34, now + 0.36);
      const tg = ctx.createGain();
      tg.gain.setValueAtTime(0.0001, now + 0.14);
      tg.gain.linearRampToValueAtTime(0.45, now + 0.155);
      tg.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      thud.connect(tg);
      tg.connect(this.sfxBus);
      thud.start(now + 0.14);
      thud.stop(now + 0.4);
    } catch (_) {}
  }

  playSecretChime() {
    const ctx = this._ready();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      // Classic Tomb Raider / Kojima mysterious 4-note discovery arpeggio
      const notes = [587.33, 739.99, 880.0, 1174.66];
      for (let i = 0; i < notes.length; i++) {
        const t = now + i * 0.095;
        const osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(notes[i], t);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.24, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
        osc.connect(g);
        g.connect(this.sfxBus);
        osc.start(t);
        osc.stop(t + 0.44);
      }
    } catch (_) {}
  }

  playTyrantStomp() {
    const ctx = this._ready();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const sub = ctx.createOscillator();
      sub.type = "sine";
      sub.frequency.setValueAtTime(92, now);
      sub.frequency.exponentialRampToValueAtTime(28, now + 0.28);
      const sg = ctx.createGain();
      sg.gain.setValueAtTime(0.0001, now);
      sg.gain.linearRampToValueAtTime(0.58, now + 0.01);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      sub.connect(sg);
      sg.connect(this.sfxBus);
      sub.start(now);
      sub.stop(now + 0.34);

      const horn = ctx.createOscillator();
      horn.type = "sawtooth";
      horn.frequency.setValueAtTime(65.4, now);
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(260, now);
      const hg = ctx.createGain();
      hg.gain.setValueAtTime(0.0001, now);
      hg.gain.linearRampToValueAtTime(0.18, now + 0.04);
      hg.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      horn.connect(lp);
      lp.connect(hg);
      hg.connect(this.sfxBus);
      horn.start(now);
      horn.stop(now + 0.38);
    } catch (_) {}
  }

  playNavigatorPulse() {
    const ctx = this._ready();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      // Low RIG sonar thump
      const sub = ctx.createOscillator();
      sub.type = "sine";
      sub.frequency.setValueAtTime(115, now);
      sub.frequency.exponentialRampToValueAtTime(48, now + 0.18);
      const sg = ctx.createGain();
      sg.gain.setValueAtTime(0.0001, now);
      sg.gain.linearRampToValueAtTime(0.22, now + 0.012);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      sub.connect(sg);
      sg.connect(this.sfxBus);
      sub.start(now);
      sub.stop(now + 0.22);

      // Holographic cyan locator chirp (Dead Space RIG beacon)
      const hi = ctx.createOscillator();
      hi.type = "triangle";
      hi.frequency.setValueAtTime(340, now);
      hi.frequency.exponentialRampToValueAtTime(680, now + 0.075);
      hi.frequency.exponentialRampToValueAtTime(510, now + 0.24);
      const hg = ctx.createGain();
      hg.gain.setValueAtTime(0.0001, now);
      hg.gain.linearRampToValueAtTime(0.16, now + 0.018);
      hg.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      hi.connect(hg);
      hg.connect(this.sfxBus);
      hi.start(now);
      hi.stop(now + 0.28);
    } catch (_) {}
  }

  playRecordScratch() {
    const ctx = this._ready();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.linearRampToValueAtTime(1450, now + 0.06);
      osc.frequency.exponentialRampToValueAtTime(75, now + 0.24);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.32, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.connect(g);
      g.connect(this.sfxBus);
      osc.start(now);
      osc.stop(now + 0.28);
    } catch (_) {}
  }
}
