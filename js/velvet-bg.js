(() => {
  "use strict";

  const THEMES = {
    redVelvet: {
      label: "RED VELVET NOIR",
      bgDeep: new THREE.Color("#0e0104"),
      bgMid: new THREE.Color("#450413"),
      bgSilk: new THREE.Color("#a80d2f"),
      glowA: new THREE.Color("#ff2a54"),
      glowB: new THREE.Color("#ff99aa"),
      accentHex: "#ff4d6d",
      accentGlow: "rgba(255, 77, 109, 0.38)",
      petalAmount: 0.4,
    },
    sakura: {
      label: "SAKURA ETHEREA",
      bgDeep: new THREE.Color("#13050f"),
      bgMid: new THREE.Color("#3a0f29"),
      bgSilk: new THREE.Color("#8c2356"),
      glowA: new THREE.Color("#ff8fab"),
      glowB: new THREE.Color("#ffd6e0"),
      accentHex: "#ff9ebb",
      accentGlow: "rgba(255, 158, 187, 0.36)",
      petalAmount: 1.0,
    },
    purpleVelvet: {
      label: "PURPLE VELVET ASTRAL",
      bgDeep: new THREE.Color("#080212"),
      bgMid: new THREE.Color("#250945"),
      bgSilk: new THREE.Color("#5e179e"),
      glowA: new THREE.Color("#c77dff"),
      glowB: new THREE.Color("#ff85c0"),
      accentHex: "#c77dff",
      accentGlow: "rgba(199, 125, 255, 0.38)",
      petalAmount: 0.25,
    },
    emeraldVelvet: {
      label: "EMERALD VELVET",
      bgDeep: new THREE.Color("#02120c"),
      bgMid: new THREE.Color("#083322"),
      bgSilk: new THREE.Color("#106b49"),
      glowA: new THREE.Color("#34d399"),
      glowB: new THREE.Color("#a7f3d0"),
      accentHex: "#34d399",
      accentGlow: "rgba(52, 211, 153, 0.34)",
      petalAmount: 0.2,
    },
    midnightGold: {
      label: "MIDNIGHT GOLD",
      bgDeep: new THREE.Color("#0c0803"),
      bgMid: new THREE.Color("#2b1d07"),
      bgSilk: new THREE.Color("#6e4b10"),
      glowA: new THREE.Color("#f59e0b"),
      glowB: new THREE.Color("#fde68a"),
      accentHex: "#fbbf24",
      accentGlow: "rgba(251, 191, 36, 0.34)",
      petalAmount: 0.15,
    },
    arcticSapphire: {
      label: "ARCTIC SAPPHIRE",
      bgDeep: new THREE.Color("#030816"),
      bgMid: new THREE.Color("#0a1d47"),
      bgSilk: new THREE.Color("#174596"),
      glowA: new THREE.Color("#38bdf8"),
      glowB: new THREE.Color("#bae6fd"),
      accentHex: "#38bdf8",
      accentGlow: "rgba(56, 189, 248, 0.34)",
      petalAmount: 0.25,
    },
    convergence: {
      label: "PRISMATIC CONVERGENCE",
      bgDeep: new THREE.Color("#140208"),
      bgMid: new THREE.Color("#520624"),
      bgSilk: new THREE.Color("#9e1142"),
      glowA: new THREE.Color("#ff477e"),
      glowB: new THREE.Color("#ffb3c6"),
      accentHex: "#ff5c8a",
      accentGlow: "rgba(255, 92, 138, 0.4)",
      petalAmount: 0.75,
    },
  };

  // Default Theme = Red Velvet everywhere unless locked otherwise
  const defaultThemeKey = document.body.dataset.defaultTheme || "redVelvet";
  const AUTO_THEME_BY_SEC = [
    "redVelvet",
    "redVelvet",
    "sakura",
    "purpleVelvet",
    "midnightGold",
    "convergence",
  ];

  // Broad-Viewed Expansive Camera Perspectives (Wide FOV + Deep Horizon)
  const PERSPECTIVES = [
    { pos: new THREE.Vector3(0.0, 0.35, 11.4), look: new THREE.Vector3(0.0, -0.1, -8.0), fov: 64 },
    { pos: new THREE.Vector3(0.9, -0.4, 9.6), look: new THREE.Vector3(-0.3, 0.1, -8.0), fov: 66 },
    { pos: new THREE.Vector3(-0.8, 0.8, 10.6), look: new THREE.Vector3(0.2, 0.0, -8.0), fov: 64 },
    { pos: new THREE.Vector3(0.6, 0.5, 10.0), look: new THREE.Vector3(-0.2, -0.1, -8.0), fov: 64 },
    { pos: new THREE.Vector3(-0.6, -0.2, 9.8), look: new THREE.Vector3(0.2, 0.2, -8.0), fov: 65 },
    { pos: new THREE.Vector3(0.0, 0.1, 8.8), look: new THREE.Vector3(0.0, 0.0, -11.0), fov: 70 },
  ];

  const WorldState = {
    themeLock: document.body.dataset.lockTheme === "true" ? defaultThemeKey : null,
    activeThemeKey: defaultThemeKey,
    methodology: "drift",
    particleStyle: "auto",
    particleBrightness: 1.0,
    petalsFalling: false,
    rainEnabled: false,
    rainAmount: 0.75,
    heavyWind: false,
    windForce: 0.35,
    fallSpeed: 0.85,
    depthFog: 0.90,     // Broad-viewed depth default
    foldDensity: 1.55,  // Broad sweeping velvet waves default
    flowVelocity: 1.0,
    autoThunder: false,
    nextThunderAt: 4.5,
    lightningAge: 99.0,
    lightningFlash: 0.0,
    boltSeed: 0.3,
    boltX: 0.1,
    scrollTargetY: 0,
    scrollSmoothY: 0,
    entranceActive: false,
    entranceProg: 0,
    entranceStr: 0,
    mouseNDC: new THREE.Vector2(0, 0),
    mouseSmooth: new THREE.Vector2(0, 0),
    cursorInit: false,
  };

  const MAX_RIPPLES = 4;
  const smallRipples = Array.from({ length: MAX_RIPPLES }, () => new THREE.Vector4(0, 0, 99.0, 0.0));
  let rippleIdx = 0;

  function spawnSmallRipple(clientX, clientY, strength = 1.0) {
    const ndcX = (clientX / window.innerWidth) * 2 - 1;
    const ndcY = -(clientY / window.innerHeight) * 2 + 1;
    smallRipples[rippleIdx].set(ndcX, ndcY, 0.0, strength);
    rippleIdx = (rippleIdx + 1) % MAX_RIPPLES;
  }

  // Preloader
  const preloader = document.getElementById("preloader");
  const preCount = document.getElementById("pre-count");
  const preFill = document.getElementById("pre-fill");
  if (preloader && preCount && preFill) {
    let pct = 0;
    const preTimer = setInterval(() => {
      pct = Math.min(100, pct + Math.floor(Math.random() * 16) + 12);
      preCount.textContent = String(pct).padStart(2, "0") + "%";
      preFill.style.width = pct + "%";
      if (pct === 100) {
        clearInterval(preTimer);
        setTimeout(() => preloader.classList.add("done"), 220);
      }
    }, 36);
  }

  // One-time 2s white entrance ripple
  setTimeout(() => {
    WorldState.entranceActive = true;
    WorldState.entranceProg = 0.0;
    WorldState.entranceStr = 1.0;
  }, 2000);

  // Toast
  const toastEl = document.getElementById("toast");
  let toastTimeout = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => toastEl.classList.remove("show"), 2200);
  }

  // Audio Engine
const AudioEngine = {
    ctx: null, master: null, analyser: null, freqData: null, enabled: false,
    toggle(btn, labelEl) {
      try {
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          this.ctx = new AC();
          this.master = this.ctx.createGain();
          this.master.gain.value = 0;

          this.analyser = this.ctx.createAnalyser();
          this.analyser.fftSize = 128;
          this.freqData = new Uint8Array(this.analyser.frequencyBinCount);

          this.master.connect(this.analyser);
          this.analyser.connect(this.ctx.destination);

          const lpf = this.ctx.createBiquadFilter();
          lpf.type = "lowpass"; lpf.frequency.value = 340; lpf.connect(this.master);
          [174.61, 220.0, 261.63, 329.63].forEach((freq) => {
            const osc = this.ctx.createOscillator();
            osc.type = "sine"; osc.frequency.value = freq * 0.5;
            osc.connect(lpf); osc.start();
          });
        }
        this.enabled = !this.enabled;
        if (this.enabled) {
          if (this.ctx.state === "suspended") this.ctx.resume();
          this.master.gain.setTargetAtTime(0.11, this.ctx.currentTime, 0.4);
          btn.classList.add("active");
          if (labelEl) labelEl.textContent = "AUDIO ON";
          this.chime(523.25);
        } else {
          this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.25);
          btn.classList.remove("active");
          if (labelEl) labelEl.textContent = "AUDIO OFF";
        }
      } catch (e) { this.enabled = false; }
    },
    chime(freq = 440) {
      if (!this.enabled || !this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "sine"; osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.25, now + 0.4);
        g.gain.setValueAtTime(0.11, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc.connect(g); g.connect(this.analyser || this.ctx.destination);
        osc.start(now); osc.stop(now + 0.48);
      } catch (e) {}
    },
    thunder() {
      if (!this.enabled || !this.ctx) return;
      try {
        const sr = this.ctx.sampleRate;
        const len = Math.floor(sr * 2.4);
        const buf = this.ctx.createBuffer(1, len, sr);
        const data = buf.getChannelData(0);
        let lastOut = 0;
        for (let i = 0; i < len; i++) {
          const white = Math.random() * 2 - 1;
          lastOut = (lastOut + 0.04 * white) / 1.04;
          data[i] = lastOut * 3.2;
        }
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const filter = this.ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(420, this.ctx.currentTime);
        filter.frequency.exponentialRampToValueAtTime(48, this.ctx.currentTime + 2.2);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.01, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.55, this.ctx.currentTime + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 2.35);
        src.connect(filter); filter.connect(gain); gain.connect(this.analyser || this.ctx.destination);
        src.start();
      } catch (e) {}
    },
  };

  // Three.js Setup
  const canvas = document.getElementById("webgl-canvas");
  if (!canvas || !window.THREE) return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(64, window.innerWidth / window.innerHeight, 0.1, 140);
  camera.position.copy(PERSPECTIVES[0].pos);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  let composer = null, bloomPass = null;
  try {
    if (THREE.EffectComposer && THREE.UnrealBloomPass) {
      composer = new THREE.EffectComposer(renderer);
      composer.addPass(new THREE.RenderPass(scene, camera));
      bloomPass = new THREE.UnrealBloomPass(
        new THREE.Vector2(window.innerWidth, window.innerHeight),
        0.42, 0.55, 0.62
      );
      composer.addPass(bloomPass);
    }
  } catch (e) { composer = null; }

  const initTheme = THEMES[defaultThemeKey] || THEMES.redVelvet;

  // LAYER 1: BROAD-VIEWED MULTI-DEPTH FBM VELVET + LIGHTNING
  const bgUniforms = {
    uTime: { value: 0 },
    uWindScroll: { value: 0 },
    uAspect: { value: window.innerWidth / window.innerHeight },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uFoldDensity: { value: 1.55 },
    uDepthFog: { value: 0.90 },
    uRippleMix: { value: 0.0 },
    uAuroraMix: { value: 0.0 },
    uMinimalMix: { value: 0.0 },
    uLightningFlash: { value: 0.0 },
    uBoltSeed: { value: 0.3 },
    uBoltX: { value: 0.1 },
    uEntranceProg: { value: 0.0 },
    uEntranceStr: { value: 0.0 },
    uRipples: { value: smallRipples },
    uBgDeep: { value: initTheme.bgDeep.clone() },
    uBgMid: { value: initTheme.bgMid.clone() },
    uBgSilk: { value: initTheme.bgSilk.clone() },
    uGlowA: { value: initTheme.glowA.clone() },
    uGlowB: { value: initTheme.glowB.clone() },
  };

  const bgMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms: bgUniforms,
      depthWrite: false,
      depthTest: false,
      vertexShader: `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = vec4(position.xy, 0.9999, 1.0); }
      `,
      fragmentShader: `
        uniform float uTime; uniform float uWindScroll; uniform float uAspect; uniform vec2 uMouse;
        uniform float uFoldDensity; uniform float uDepthFog;
        uniform float uRippleMix; uniform float uAuroraMix; uniform float uMinimalMix;
        uniform float uLightningFlash; uniform float uBoltSeed; uniform float uBoltX;
        uniform float uEntranceProg; uniform float uEntranceStr; uniform vec4 uRipples[4];
        uniform vec3 uBgDeep; uniform vec3 uBgMid; uniform vec3 uBgSilk;
        uniform vec3 uGlowA; uniform vec3 uGlowB;
        varying vec2 vUv;

        float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
        float noise(vec2 p){
          vec2 i = floor(p); vec2 f = fract(p); vec2 u = f*f*(3.0-2.0*f);
          return mix(mix(hash(i), hash(i+vec2(1.0,0.0)), u.x), mix(hash(i+vec2(0.0,1.0)), hash(i+vec2(1.0,1.0)), u.x), u.y);
        }
        float fbm(vec2 p){
          float v = 0.0; float a = 0.5; mat2 rot = mat2(0.8,0.6,-0.6,0.8);
          for(int i=0; i<4; i++){ v += a*noise(p); p = rot*p*2.02; a *= 0.5; }
          return v;
        }
        void main() {
          vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
          vec2 m = uMouse * 0.5 * vec2(uAspect, 1.0);
          float distM = length(p - m);

          vec2 farP = p * (uFoldDensity * 0.55) - m * 0.12 + vec2(-uWindScroll * 0.05, uTime * 0.03);
          float farCloud = fbm(farP);

          vec2 q = vec2(fbm(p*uFoldDensity + vec2(-uWindScroll*0.18, -uTime*0.05)),
                        fbm(p*uFoldDensity + vec2(4.2, -2.7) - vec2(uTime*0.06)));

          float modeRipple = sin(distM*16.0 - uTime*3.8) * exp(-distM*2.4) * uRippleMix;
          float entRadius = uEntranceProg * max(uAspect, 1.0) * 1.15;
          float entRing = exp(-abs(length(p) - entRadius) * 11.0) * uEntranceStr;
          float entDistort = sin(length(p)*16.0 - uEntranceProg*14.0) * entRing;

          float smallWarp = 0.0; float smallGlow = 0.0;
          for (int i = 0; i < 4; i++) {
            float age = uRipples[i].z; float str = uRipples[i].w;
            if (str > 0.01 && age < 1.2) {
              vec2 rCenter = uRipples[i].xy * 0.5 * vec2(uAspect, 1.0);
              float d = length(p - rCenter);
              float ring = exp(-abs(d - age*0.36)*28.0) * exp(-d*4.5) * (1.0 - age/1.2) * str;
              smallWarp += sin(d*42.0 - age*14.0) * ring;
              smallGlow += ring;
            }
          }

          vec2 warp = q + vec2(modeRipple + entDistort + smallWarp*0.6) * 0.35;
          float nearSilk = fbm(p*(uFoldDensity*0.85) + warp*1.9 - vec2(uWindScroll*0.12, 0.0));
          float silk = mix(nearSilk, mix(farCloud, nearSilk, 0.58), uDepthFog);

          float auroraBand = (sin(p.x*4.5 + q.x*5.0 + uTime*0.35)*0.5 + 0.5) * smoothstep(0.65, -0.4, p.y);
          silk = mix(silk, clamp(silk*0.6 + auroraBand*0.65, 0.0, 1.0), uAuroraMix);

          float calmGrad = clamp(0.65 - length(p) * 0.55, 0.0, 1.0);
          silk = mix(silk, calmGrad * 0.65, uMinimalMix);

          vec3 col = mix(uBgDeep, uBgMid, smoothstep(0.14, 0.64, silk));
          col = mix(col, uBgSilk, smoothstep(0.48, 0.88, silk) * (1.0 - uMinimalMix * 0.65));
          col += uGlowA * pow(smoothstep(0.55, 0.95, silk), 2.4) * 0.24 * (1.0 - uMinimalMix * 0.7);
          col += mix(uGlowA, uGlowB, 0.5) * exp(-distM * 4.8) * (0.45 + 0.55 * silk) * 0.07;

          float depthShadow = smoothstep(1.35, 0.25, length(p * vec2(0.75, 1.0)));
          col *= mix(1.0, 0.58 + 0.48 * depthShadow, uDepthFog);

          if (uLightningFlash > 0.005) {
            float jag1 = (noise(vec2(p.y * 9.0, uBoltSeed * 37.0)) - 0.5) * 0.22;
            float jag2 = (noise(vec2(p.y * 28.0, uBoltSeed * 83.0)) - 0.5) * 0.06;
            float bx = uBoltX + jag1 + jag2 - p.y * 0.14;
            float bDist = abs(p.x - bx);
            float vMask = smoothstep(-0.55, 0.52, p.y);
            float boltCore = exp(-bDist * 135.0) * vMask;
            float boltHalo = exp(-bDist * 14.0) * vMask;

            float forkBx = bx + (p.y - 0.12) * 0.55 + jag2 * 1.4;
            float forkMask = smoothstep(0.12, -0.32, p.y) * step(p.y, 0.12);
            float forkCore = exp(-abs(p.x - forkBx) * 160.0) * forkMask;

            vec3 flashTint = mix(uGlowB, vec3(0.88, 0.95, 1.0), 0.72);
            col += flashTint * uLightningFlash * (0.42 * silk + 0.08);
            col += vec3(0.95, 0.98, 1.0) * (boltCore * 2.1 + forkCore * 1.4 + boltHalo * 0.38) * uLightningFlash;
          }

          col += vec3(1.0, 0.98, 1.0) * entRing * 1.05;
          col += mix(uGlowB, vec3(1.0), 0.55) * smallGlow * 0.9;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    }),
  );
  bgMesh.frustumCulled = false;
  bgMesh.renderOrder = -100;
  scene.add(bgMesh);

  // LAYER 2: BROAD-VIEWED DEEP 3D PARTICLES (48 x 28 x 27 span!)
  const P_COUNT = window.innerWidth < 768 ? 3500 : 10000;
  const pPositions = new Float32Array(P_COUNT * 3);
  const pSeeds = new Float32Array(P_COUNT * 4);
  for (let i = 0; i < P_COUNT; i++) {
    pPositions[i * 3] = (Math.random() - 0.5) * 48.0;
    pPositions[i * 3 + 1] = (Math.random() - 0.5) * 28.0;
    pPositions[i * 3 + 2] = Math.random() * 27.0 - 25.0; // broad deep [-25, +2]
    pSeeds[i * 4] = Math.random();
    pSeeds[i * 4 + 1] = Math.random();
    pSeeds[i * 4 + 2] = Math.random();
    pSeeds[i * 4 + 3] = Math.random();
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
  pGeo.setAttribute("aSeed", new THREE.BufferAttribute(pSeeds, 4));

  const pUniforms = {
    uTime: { value: 0 },
    uWindScroll: { value: 0 },
    uFallScroll: { value: 0 },
    uWind: { value: 0.35 },
    uAspect: { value: window.innerWidth / window.innerHeight },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uDriftMix: { value: 1.0 },
    uRippleMix: { value: 0.0 },
    uAuroraMix: { value: 0.0 },
    uMinimalMix: { value: 0.0 },
    uPetalAmount: { value: initTheme.petalAmount },
    uBrightness: { value: 1.0 },
    uFlutterBoost: { value: 0.0 },
    uEntranceProg: { value: 0.0 },
    uEntranceStr: { value: 0.0 },
    uRipples: { value: smallRipples },
    uGlowA: { value: initTheme.glowA.clone() },
    uGlowB: { value: initTheme.glowB.clone() },
  };

  const pMat = new THREE.ShaderMaterial({
    uniforms: pUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float uTime; uniform float uWindScroll; uniform float uFallScroll; uniform float uWind;
      uniform float uAspect; uniform float uPixelRatio; uniform vec2 uMouse;
      uniform float uDriftMix; uniform float uRippleMix; uniform float uAuroraMix; uniform float uMinimalMix;
      uniform float uBrightness; uniform float uFlutterBoost;
      uniform float uEntranceProg; uniform float uEntranceStr; uniform vec4 uRipples[4];
      attribute vec4 aSeed;
      varying float vRot; varying float vFlutter; varying float vHue; varying float vAlpha; varying float vIsPetal; varying float vDepthBlur;

      void main() {
        vec3 pos = position; float sp = 0.55 + aSeed.y * 0.9;

        vec3 driftPos = pos;
        driftPos.x = mod(pos.x + uWindScroll * sp + sin(uTime * 1.8 + aSeed.z * 10.0) * (0.35 + uFlutterBoost * 0.65) + 24.0, 48.0) - 24.0;
        driftPos.y = mod(pos.y - uFallScroll * sp + sin(uTime * 0.9 + aSeed.z * 6.28) * 0.4 + 14.0, 28.0) - 14.0;

        vec3 ripplePos = pos;
        ripplePos.y += sin(pos.x * 0.45 + uTime * 1.4) * cos(pos.z * 0.4 + uTime * 0.9) * 1.4;
        ripplePos.x = mod(pos.x + uWindScroll * 0.4 * sp + 24.0, 48.0) - 24.0;

        vec3 auroraPos = pos;
        auroraPos.y = mod(pos.y + uTime * 0.75 * sp + 14.0, 28.0) - 14.0;
        auroraPos.x = mod(pos.x + sin(pos.z * 0.5 + uTime * 0.9) * 1.1 + uWindScroll * 0.45 * sp + 24.0, 48.0) - 24.0;

        vec3 minPos = pos;
        minPos.y += sin(uTime * 0.35 + aSeed.z * 6.28) * 0.25;

        vec3 finalPos = driftPos*uDriftMix + ripplePos*uRippleMix + auroraPos*uAuroraMix + minPos*uMinimalMix;

        float distC = length(finalPos.xy);
        float entWave = exp(-abs(distC - uEntranceProg*18.0) * 0.65) * uEntranceStr;
        finalPos.xy += normalize(finalPos.xy + vec2(0.001)) * entWave * 1.7;

        vec4 preClip = projectionMatrix * modelViewMatrix * vec4(finalPos, 1.0);
        float breeze = 0.0; float touchBoost = 0.0;
        if (preClip.w > 0.25) {
          vec2 ndc = preClip.xy / preClip.w;
          float mDist = length((ndc - uMouse) * vec2(uAspect, 1.0));
          breeze = smoothstep(0.32, 0.0, mDist);
          finalPos.xy += normalize(ndc - uMouse + vec2(0.001)) * breeze * 1.35;
          finalPos.z += breeze * 0.75;
          for (int i = 0; i < 4; i++) {
            float age = uRipples[i].z; float str = uRipples[i].w;
            if (str > 0.01 && age < 1.2) {
              float d = length((ndc - uRipples[i].xy) * vec2(uAspect, 1.0));
              float rRing = exp(-abs(d - age*0.72)*14.0) * exp(-d*2.5) * (1.0 - age/1.2) * str;
              finalPos.xy += normalize(ndc - uRipples[i].xy + vec2(0.001)) * rRing * 1.2;
              touchBoost += rRing;
            }
          }
        }

        vec4 mv = modelViewMatrix * vec4(finalPos, 1.0);
        float flutterSize = 1.0 + uFlutterBoost * 0.35;
        gl_PointSize = (18.0 + aSeed.x*28.0) * flutterSize * (1.0 + breeze*0.65 + entWave*0.9 + touchBoost*0.85) * uPixelRatio * (1.0 / max(-mv.z, 1.4));

        vRot = aSeed.z*6.2831 + uTime*(0.45 + aSeed.y*0.9 + uWind*0.6) + breeze*1.5;
        vFlutter = cos(uTime * (2.2 + aSeed.y * 2.4 + uFlutterBoost * 1.5) + aSeed.z * 6.28);
        vHue = aSeed.x; vIsPetal = aSeed.w;
        vDepthBlur = smoothstep(6.0, 32.0, -mv.z);

        float edgeFade = smoothstep(24.0, 17.0, abs(finalPos.x)) * smoothstep(14.0, 9.5, abs(finalPos.y));
        float camFade = smoothstep(0.8, 3.6, -mv.z) * smoothstep(38.0, 8.0, -mv.z);
        float minDim = 1.0 - uMinimalMix * 0.55;
        vAlpha = (0.30 + aSeed.y*0.52 + breeze*0.35 + entWave*0.45 + touchBoost*0.5) * edgeFade * camFade * uBrightness * minDim;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uPetalAmount; uniform vec3 uGlowA; uniform vec3 uGlowB;
      varying float vRot; varying float vFlutter; varying float vHue; varying float vAlpha; varying float vIsPetal; varying float vDepthBlur;
      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float c = cos(vRot), s = sin(vRot);
        vec2 ruv = mat2(c, -s, s, c) * uv;
        float bokeh = smoothstep(0.5, 0.08 + vDepthBlur * 0.14, length(uv));

        vec2 puv = ruv;
        puv.x = (puv.x * 1.55) / max(abs(vFlutter), 0.32);
        puv.y -= 0.04;
        float cleft = smoothstep(0.0, 0.11, abs(puv.x) - (puv.y - 0.19)*1.1);
        float petal = smoothstep(0.42, 0.18, length(puv)) * mix(1.0, cleft, smoothstep(0.12, 0.22, puv.y));

        float shapeMask = mix(bokeh, petal, uPetalAmount * step(0.32, vIsPetal));
        if (shapeMask < 0.015 || vAlpha < 0.01) discard;
        gl_FragColor = vec4(mix(uGlowA, uGlowB, vHue)*1.35, shapeMask * clamp(vAlpha, 0.0, 0.92));
      }
    `,
  });
  scene.add(new THREE.Points(pGeo, pMat));

  // LAYER 3: BROAD WIND-SLANTED RAIN STREAKS
  const R_COUNT = window.innerWidth < 768 ? 700 : 1800;
  const rPositions = new Float32Array(R_COUNT * 3);
  const rSeeds = new Float32Array(R_COUNT * 4);
  for (let i = 0; i < R_COUNT; i++) {
    rPositions[i * 3] = (Math.random() - 0.5) * 48.0;
    rPositions[i * 3 + 1] = (Math.random() - 0.5) * 26.0;
    rPositions[i * 3 + 2] = Math.random() * 22.0 - 20.0;
    rSeeds[i * 4] = Math.random();
    rSeeds[i * 4 + 1] = 0.75 + Math.random() * 0.6;
    rSeeds[i * 4 + 2] = Math.random();
    rSeeds[i * 4 + 3] = Math.random();
  }
  const rGeo = new THREE.BufferGeometry();
  rGeo.setAttribute("position", new THREE.BufferAttribute(rPositions, 3));
  rGeo.setAttribute("aSeed", new THREE.BufferAttribute(rSeeds, 4));

  const rUniforms = {
    uRainFallScroll: { value: 0 },
    uRainWindScroll: { value: 0 },
    uWind: { value: 0.35 },
    uRainMix: { value: 0.0 },
    uRainDensity: { value: 0.75 },
    uLightningFlash: { value: 0.0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    uGlowB: { value: initTheme.glowB.clone() },
  };

  const rMat = new THREE.ShaderMaterial({
    uniforms: rUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float uRainFallScroll; uniform float uRainWindScroll; uniform float uWind;
      uniform float uRainMix; uniform float uRainDensity; uniform float uPixelRatio;
      attribute vec4 aSeed;
      varying float vTilt; varying float vAlpha;
      void main() {
        vec3 pos = position;
        float sp = aSeed.y;
        pos.y = mod(pos.y - uRainFallScroll * sp + 13.0, 26.0) - 13.0;
        pos.x = mod(pos.x + uRainWindScroll * sp + 24.0, 48.0) - 24.0;

        vec4 mv = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = (32.0 + aSeed.x * 26.0) * uPixelRatio * (1.0 / max(-mv.z, 1.5));
        vTilt = atan(uWind * 2.4, 10.0);
        float densMask = step(aSeed.z, uRainDensity);
        float camFade = smoothstep(1.0, 3.5, -mv.z) * smoothstep(32.0, 7.0, -mv.z);
        vAlpha = uRainMix * densMask * camFade * (0.28 + aSeed.x * 0.42);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec3 uGlowB; uniform float uLightningFlash;
      varying float vTilt; varying float vAlpha;
      void main() {
        if (vAlpha < 0.01) discard;
        vec2 uv = gl_PointCoord - vec2(0.5);
        float c = cos(vTilt), s = sin(vTilt);
        vec2 ruv = mat2(c, -s, s, c) * uv;
        float streak = smoothstep(0.045, 0.0, abs(ruv.x)) * smoothstep(0.5, 0.05, abs(ruv.y)) * smoothstep(-0.5, 0.35, ruv.y);
        if (streak < 0.01) discard;
        vec3 col = mix(uGlowB, vec3(0.92, 0.96, 1.0), 0.65 + uLightningFlash * 0.35);
        gl_FragColor = vec4(col, streak * vAlpha);
      }
    `,
  });
  scene.add(new THREE.Points(rGeo, rMat));
  
  // LAYER 4: 3D FLOATING NEON SOUND WAVE (HERO SPACE)
  const hasHeroSec = Boolean(document.getElementById("sec-0"));
  const waveGroup = new THREE.Group();
  const waveLines = [];
  const WAVE_LINE_COUNT = 14;
  const WAVE_SEGS = 120;
  const WAVE_WIDTH = 6.8;
  let wavePulse = 0.0;

  if (hasHeroSec) {
    const neonPalette = [
      new THREE.Color(1.45, 0.22, 0.42),
      new THREE.Color(1.35, 0.45, 1.45),
      new THREE.Color(0.25, 1.25, 1.55),
      new THREE.Color(1.50, 1.15, 0.25),
    ];

    for (let l = 0; l < WAVE_LINE_COUNT; l++) {
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(WAVE_SEGS * 3);
      const col = new Float32Array(WAVE_SEGS * 3);
      const layerRatio = l / (WAVE_LINE_COUNT - 1);

      for (let i = 0; i < WAVE_SEGS; i++) {
        const u = i / (WAVE_SEGS - 1);
        pos[i * 3] = (u - 0.5) * WAVE_WIDTH;
        pos[i * 3 + 1] = 0;
        pos[i * 3 + 2] = (layerRatio - 0.5) * 2.2;

        const cPos = (u * 2.4 + layerRatio * 0.9) % 3.0;
        const cIdx = Math.floor(cPos);
        const cFrac = cPos - cIdx;
        const cA = neonPalette[cIdx % neonPalette.length];
        const cB = neonPalette[(cIdx + 1) % neonPalette.length];
        col[i * 3] = THREE.MathUtils.lerp(cA.r, cB.r, cFrac);
        col[i * 3 + 1] = THREE.MathUtils.lerp(cA.g, cB.g, cFrac);
        col[i * 3 + 2] = THREE.MathUtils.lerp(cA.b, cB.b, cFrac);
      }

      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      geo.setAttribute("color", new THREE.BufferAttribute(col, 3));

      const distFromCenter = Math.abs(layerRatio - 0.5) * 2.0;
      const mat = new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.85 * (1.0 - distFromCenter * 0.65),
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      const line = new THREE.Line(geo, mat);
      waveGroup.add(line);
      waveLines.push({ line, geo, mat, layerRatio, baseOpacity: 0.85 * (1.0 - distFromCenter * 0.65) });
    }

    waveGroup.position.set(window.innerWidth > 1020 ? 3.2 : 0.0, window.innerWidth > 1020 ? 0.55 : -1.8, 1.8);
    scene.add(waveGroup);
    window.addEventListener("click", () => { wavePulse = 1.0; });
  }

  // =========================================================
  // TABBED STUDIO FX CUSTOMIZER + PORTFOLIO CHATBOT
  // =========================================================
  const studioMarkup = `
    <button type="button" class="fab-btn studio-fab interactive" id="studio-fab" data-cursor="STUDIO">
      <span class="fab-dot"></span><span>Customize FX</span>
    </button>

    <aside class="floating-box studio-drawer" id="studio-drawer" aria-label="Theme and Weather Studio">
      <div class="box-head">
        <span>STUDIO // VISUAL CUSTOMIZER</span>
        <button type="button" class="box-close" id="studio-close" aria-label="Close Studio">×</button>
      </div>

      <div class="studio-tabs" role="tablist">
        <button type="button" class="st-tab active" data-tab="colors">Colors</button>
        <button type="button" class="st-tab" data-tab="weather">Weather</button>
        <button type="button" class="st-tab" data-tab="effects">Depth &amp; FX</button>
      </div>

      <div class="box-body">
        <!-- TAB 1: COLORS & PALETTES -->
        <div class="st-pane active" id="pane-colors">
          <div class="ctrl-section" style="margin-bottom:10px;">
            <span class="ctrl-title">Choose Atmosphere Palette</span>
            <div class="swatch-grid">
              <button type="button" class="swatch-btn active" data-stheme="auto"><i style="background:linear-gradient(135deg,#ff4d6d,#c77dff)"></i>Auto Scroll</button>
              <button type="button" class="swatch-btn" data-stheme="redVelvet"><i style="background:linear-gradient(135deg,#ff2a54,#6b051a)"></i>Red Velvet</button>
              <button type="button" class="swatch-btn" data-stheme="sakura"><i style="background:linear-gradient(135deg,#ffd6e0,#ff6b9d)"></i>Sakura Rose</button>
              <button type="button" class="swatch-btn" data-stheme="purpleVelvet"><i style="background:linear-gradient(135deg,#c77dff,#480ca8)"></i>Purple Velvet</button>
              <button type="button" class="swatch-btn" data-stheme="emeraldVelvet"><i style="background:linear-gradient(135deg,#34d399,#064e3b)"></i>Emerald Silk</button>
              <button type="button" class="swatch-btn" data-stheme="midnightGold"><i style="background:linear-gradient(135deg,#fbbf24,#78350f)"></i>Midnight Gold</button>
              <button type="button" class="swatch-btn" data-stheme="arcticSapphire"><i style="background:linear-gradient(135deg,#38bdf8,#1e3a8a)"></i>Sapphire</button>
              <button type="button" class="swatch-btn" data-stheme="convergence"><i style="background:linear-gradient(135deg,#ff5c8a,#9e1142)"></i>Crimson Bloom</button>
            </div>
          </div>
        </div>

        <!-- TAB 2: WEATHER & STORM CONTROLS -->
        <div class="st-pane" id="pane-weather">
          <div class="ctrl-section">
            <span class="ctrl-title">Quick Weather Scenes</span>
            <div class="weather-grid">
              <button type="button" class="weather-card-btn active" data-weather="calm"><strong>Calm Breeze</strong><span>Soft drift &amp; mist</span></button>
              <button type="button" class="weather-card-btn" data-weather="petals"><strong>Petal Shower</strong><span>Tumbling petals</span></button>
              <button type="button" class="weather-card-btn" data-weather="rain"><strong>Velvet Rain</strong><span>Slanted rainfall</span></button>
              <button type="button" class="weather-card-btn" data-weather="storm"><strong>Thunderstorm</strong><span>Wind + Rain + Bolts</span></button>
            </div>
          </div>

          <div class="ctrl-section">
            <span class="ctrl-title">Toggle Individual Effects</span>
            <div class="switch-list">
              <button type="button" class="switch-row" id="tog-petals"><span>Falling Petals</span><span class="switch-track"><span class="switch-knob"></span></span></button>
              <button type="button" class="switch-row" id="tog-rain"><span>Rain Streaks</span><span class="switch-track"><span class="switch-knob"></span></span></button>
              <button type="button" class="switch-row" id="tog-wind"><span>Heavy Wind Gusts</span><span class="switch-track"><span class="switch-knob"></span></span></button>
              <button type="button" class="switch-row" id="tog-thunder"><span>Auto Lightning &amp; Thunder</span><span class="switch-track"><span class="switch-knob"></span></span></button>
            </div>
          </div>

          <div class="studio-actions">
            <button type="button" class="btn-primary" id="st-lightning-btn" style="grid-column:span 2;padding:10px;font-size:10px;">⚡ Strike Lightning Now</button>
          </div>
        </div>

        <!-- TAB 3: BACKGROUND STYLE, DEPTH & MOTION -->
        <div class="st-pane" id="pane-effects">
          <div class="ctrl-section">
            <span class="ctrl-title">Background Pattern</span>
            <div class="seg-grid">
              <button type="button" class="seg-btn active" data-smethod="drift">Silk Waves</button>
              <button type="button" class="seg-btn" data-smethod="ripple">Water Ripples</button>
              <button type="button" class="seg-btn" data-smethod="aurora">Aurora Veil</button>
              <button type="button" class="seg-btn" data-smethod="minimal">Clean Minimal</button>
            </div>
          </div>

          <div class="ctrl-section">
            <span class="ctrl-title">Floating Particles</span>
            <div class="seg-grid">
              <button type="button" class="seg-btn active" data-sparticle="auto">Auto</button>
              <button type="button" class="seg-btn" data-sparticle="petals">Petals</button>
              <button type="button" class="seg-btn" data-sparticle="bokeh">Bokeh Orbs</button>
              <button type="button" class="seg-btn" data-sparticle="off">None</button>
            </div>
          </div>

          <div class="ctrl-section">
            <span class="ctrl-title">Fine-Tune Motion &amp; Depth</span>
            <div class="range-row">
              <div class="range-meta"><span>WIND POWER</span><span id="st-lbl-wind">0.35</span></div>
              <input type="range" id="st-rng-wind" min="0.0" max="2.8" step="0.05" value="0.35">
            </div>
            <div class="range-row">
              <div class="range-meta"><span>RAIN AMOUNT</span><span id="st-lbl-rain">0.75</span></div>
              <input type="range" id="st-rng-rain" min="0.1" max="1.0" step="0.05" value="0.75">
            </div>
            <div class="range-row">
              <div class="range-meta"><span>BROAD 3D DEPTH</span><span id="st-lbl-depth">0.90</span></div>
              <input type="range" id="st-rng-depth" min="0.0" max="1.0" step="0.05" value="0.90">
            </div>
            <div class="range-row">
              <div class="range-meta"><span>WAVE SCALE</span><span id="st-lbl-fold">1.55</span></div>
              <input type="range" id="st-rng-fold" min="1.0" max="4.5" step="0.05" value="1.55">
            </div>
            <div class="range-row">
              <div class="range-meta"><span>FLOW SPEED</span><span id="st-lbl-vel">1.00</span></div>
              <input type="range" id="st-rng-vel" min="0.2" max="2.6" step="0.05" value="1.00">
            </div>
            <div class="range-row" style="margin-bottom:0;">
              <div class="range-meta"><span>GLOW INTENSITY</span><span id="st-lbl-bloom">0.42</span></div>
              <input type="range" id="st-rng-bloom" min="0.0" max="1.4" step="0.05" value="0.42">
            </div>
          </div>

          <div class="studio-actions">
            <button type="button" class="btn-secondary" id="st-pulse-btn" style="padding:9px 8px;font-size:9.5px;">Emit Ripple</button>
            <button type="button" class="btn-secondary" id="st-reset-btn" style="padding:9px 8px;font-size:9.5px;">Reset Red Default</button>
          </div>
        </div>
      </div>
    </aside>

    <button type="button" class="fab-btn chat-fab interactive" id="chat-fab" data-cursor="ASK">
      <span class="fab-dot"></span><span>Ask Assistant</span>
    </button>

<section class="floating-box chat-widget" id="chat-widget" aria-label="Hammad Portfolio Assistant">
      <div class="box-head">
        <div class="chat-status">
          <span class="chat-status-dot"></span>
          <span>HAMMAD'S ASSISTANT // ONLINE</span>
        </div>
        <button type="button" class="box-close" id="chat-close" aria-label="Close Chat">×</button>
      </div>
      <div class="chat-messages" id="chat-messages">
        <div class="msg bot">Hey there! 👋 I’m Hammad’s portfolio assistant. Whether you’re looking into his <strong>web development skills</strong>, his <strong>Sky Wheels operations background</strong>, or just want to play with the <strong>weather &amp; themes</strong>, feel free to ask me anything!</div>
      </div>
      <div class="chat-quick">
        <button type="button" class="q-chip" data-ask="What is Hammad's tech stack?">Tech Stack</button>
        <button type="button" class="q-chip" data-ask="Tell me about Sky Wheels">Sky Wheels</button>
        <button type="button" class="q-chip" data-ask="Activate thunderstorm">Thunderstorm</button>
        <button type="button" class="q-chip" data-ask="Sakura falling petals">Petal Shower</button>
      </div>
      <form class="chat-form" id="chat-form">
        <input type="text" class="chat-input" id="chat-input" placeholder="Ask about Hammad or try 'storm' / 'gold'..." autocomplete="off" />
        <button type="submit" class="chat-send">SEND</button>
      </form>
    </section>
  `;
  document.body.insertAdjacentHTML("beforeend", studioMarkup);

  // =========================================================
  // UNIFIED CONTROLLERS
  // =========================================================
  const dimReadout = document.getElementById("dimension-readout");
  const themePills = document.querySelectorAll(".theme-pill");
  const studioThemeBtns = document.querySelectorAll("[data-stheme]");
  const methodBtns = document.querySelectorAll(".method-btn[data-method]");
  const studioMethodBtns = document.querySelectorAll("[data-smethod]");
  const studioParticleBtns = document.querySelectorAll("[data-sparticle]");
  const weatherPresetBtns = document.querySelectorAll("[data-weather]");
  const railBtns = document.querySelectorAll(".rail-btn");
  const sections = Array.from(document.querySelectorAll("section.world-sec"));
  let sectionTops = [];
  function measureSections() { sectionTops = sections.map((s) => s.offsetTop); }
  measureSections();

  function applyCSSAccent(hex, glow) {
    document.documentElement.style.setProperty("--accent", hex);
    document.documentElement.style.setProperty("--accent-glow", glow);
  }
  applyCSSAccent(initTheme.accentHex, initTheme.accentGlow);
  if (dimReadout && !WorldState.themeLock) dimReadout.textContent = `SYNC // ${initTheme.label}`;

  function setThemeSelection(mode) {
    WorldState.themeLock = mode === "auto" ? null : mode;
    themePills.forEach((b) => b.classList.toggle("active", b.dataset.theme === mode));
    studioThemeBtns.forEach((b) => b.classList.toggle("active", b.dataset.stheme === mode));
    const key = WorldState.themeLock || WorldState.activeThemeKey;
    const t = THEMES[key];
    if (t) {
      applyCSSAccent(t.accentHex, t.accentGlow);
      if (dimReadout) dimReadout.textContent = (mode === "auto" ? "SYNC // " : "LOCKED // ") + t.label;
    }
  }

  function setMethodology(method) {
    WorldState.methodology = method;
    methodBtns.forEach((b) => b.classList.toggle("active", b.dataset.method === method));
    studioMethodBtns.forEach((b) => b.classList.toggle("active", b.dataset.smethod === method));
    AudioEngine.chime(method === "drift" ? 523.25 : method === "ripple" ? 440 : 587.33);
  }

  function setParticleStyle(style) {
    WorldState.particleStyle = style;
    studioParticleBtns.forEach((b) => b.classList.toggle("active", b.dataset.sparticle === style));
  }

  function setWindForce(val) {
    WorldState.windForce = val;
    WorldState.heavyWind = val >= 1.25;
    document.getElementById("tog-wind").classList.toggle("active", WorldState.heavyWind);
    document.getElementById("st-rng-wind").value = val;
    document.getElementById("st-lbl-wind").textContent = val.toFixed(2);
  }

  function triggerLightning() {
    WorldState.lightningAge = 0.0;
    WorldState.boltSeed = Math.random();
    WorldState.boltX = (Math.random() - 0.5) * 1.1;
    AudioEngine.thunder();
  }

  function syncWeatherToggles() {
    document.getElementById("tog-petals").classList.toggle("active", WorldState.petalsFalling);
    document.getElementById("tog-rain").classList.toggle("active", WorldState.rainEnabled);
    document.getElementById("tog-wind").classList.toggle("active", WorldState.heavyWind);
    document.getElementById("tog-thunder").classList.toggle("active", WorldState.autoThunder);
  }

  function applyWeatherPreset(preset) {
    weatherPresetBtns.forEach((b) => b.classList.toggle("active", b.dataset.weather === preset));
    if (preset === "calm") {
      WorldState.petalsFalling = false;
      WorldState.rainEnabled = false;
      WorldState.autoThunder = false;
      WorldState.fallSpeed = 0.85;
      setWindForce(0.35);
      setParticleStyle("auto");
    } else if (preset === "petals") {
      WorldState.petalsFalling = true;
      WorldState.rainEnabled = false;
      WorldState.autoThunder = false;
      WorldState.fallSpeed = 1.65;
      setWindForce(0.85);
      setParticleStyle("petals");
    } else if (preset === "rain") {
      WorldState.petalsFalling = false;
      WorldState.rainEnabled = true;
      WorldState.autoThunder = false;
      WorldState.fallSpeed = 1.0;
      setWindForce(1.05);
      setParticleStyle("bokeh");
    } else if (preset === "storm") {
      WorldState.petalsFalling = true;
      WorldState.rainEnabled = true;
      WorldState.autoThunder = true;
      WorldState.fallSpeed = 2.1;
      setWindForce(2.35);
      setParticleStyle("auto");
      triggerLightning();
    }
    syncWeatherToggles();
  }

  function setFoldDensity(val) {
    WorldState.foldDensity = val;
    bgUniforms.uFoldDensity.value = val;
    const l1 = document.getElementById("lbl-fold"), l2 = document.getElementById("st-lbl-fold");
    const r1 = document.getElementById("rng-fold"), r2 = document.getElementById("st-rng-fold");
    if (l1) l1.textContent = val.toFixed(2); if (l2) l2.textContent = val.toFixed(2);
    if (r1) r1.value = val; if (r2) r2.value = val;
  }

  function setFlowVelocity(val) {
    WorldState.flowVelocity = val;
    const l1 = document.getElementById("lbl-vel"), l2 = document.getElementById("st-lbl-vel");
    const r1 = document.getElementById("rng-vel"), r2 = document.getElementById("st-rng-vel");
    if (l1) l1.textContent = val.toFixed(2); if (l2) l2.textContent = val.toFixed(2);
    if (r1) r1.value = val; if (r2) r2.value = val;
  }

  function setBloom(val) {
    if (bloomPass) bloomPass.strength = val;
    const l1 = document.getElementById("lbl-bloom"), l2 = document.getElementById("st-lbl-bloom");
    const r1 = document.getElementById("rng-bloom"), r2 = document.getElementById("st-rng-bloom");
    if (l1) l1.textContent = val.toFixed(2); if (l2) l2.textContent = val.toFixed(2);
    if (r1) r1.value = val; if (r2) r2.value = val;
  }

  // Sync Section 02 fold slider initial value to broad 1.55
  setFoldDensity(1.55);

  // Studio Tab Switching
  document.querySelectorAll(".st-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".st-tab").forEach((t) => t.classList.remove("active"));
      document.querySelectorAll(".st-pane").forEach((p) => p.classList.remove("active"));
      tab.classList.add("active");
      const targetPane = document.getElementById(`pane-${tab.dataset.tab}`);
      if (targetPane) targetPane.classList.add("active");
    });
  });

  // Bind Drawers
  const studioFab = document.getElementById("studio-fab");
  const studioDrawer = document.getElementById("studio-drawer");
  const chatFab = document.getElementById("chat-fab");
  const chatWidget = document.getElementById("chat-widget");

  studioFab.addEventListener("click", () => {
    const opening = !studioDrawer.classList.contains("open");
    studioDrawer.classList.toggle("open", opening);
    studioFab.classList.toggle("active", opening);
    if (opening && window.innerWidth <= 1020) {
      chatWidget.classList.remove("open"); chatFab.classList.remove("active");
    }
  });
  document.getElementById("studio-close").addEventListener("click", () => {
    studioDrawer.classList.remove("open"); studioFab.classList.remove("active");
  });

  chatFab.addEventListener("click", () => {
    const opening = !chatWidget.classList.contains("open");
    chatWidget.classList.toggle("open", opening);
    chatFab.classList.toggle("active", opening);
    if (opening && window.innerWidth <= 1020) {
      studioDrawer.classList.remove("open"); studioFab.classList.remove("active");
    }
  });
  document.getElementById("chat-close").addEventListener("click", () => {
    chatWidget.classList.remove("open"); chatFab.classList.remove("active");
  });

  studioThemeBtns.forEach((btn) => btn.addEventListener("click", (e) => {
    setThemeSelection(btn.dataset.stheme);
    spawnSmallRipple(e.clientX || window.innerWidth * 0.25, e.clientY || window.innerHeight * 0.6, 0.95);
    AudioEngine.chime(587.33);
  }));
  weatherPresetBtns.forEach((btn) => btn.addEventListener("click", () => applyWeatherPreset(btn.dataset.weather)));
  studioMethodBtns.forEach((btn) => btn.addEventListener("click", () => setMethodology(btn.dataset.smethod)));
  studioParticleBtns.forEach((btn) => btn.addEventListener("click", () => setParticleStyle(btn.dataset.sparticle)));

  document.getElementById("tog-petals").addEventListener("click", () => {
    WorldState.petalsFalling = !WorldState.petalsFalling;
    WorldState.fallSpeed = WorldState.petalsFalling ? 1.65 : 0.85;
    if (WorldState.petalsFalling) setParticleStyle("petals");
    syncWeatherToggles();
  });
  document.getElementById("tog-rain").addEventListener("click", () => {
    WorldState.rainEnabled = !WorldState.rainEnabled;
    syncWeatherToggles();
  });
  document.getElementById("tog-wind").addEventListener("click", () => {
    WorldState.heavyWind = !WorldState.heavyWind;
    setWindForce(WorldState.heavyWind ? 2.25 : 0.35);
  });
  document.getElementById("tog-thunder").addEventListener("click", () => {
    WorldState.autoThunder = !WorldState.autoThunder;
    if (WorldState.autoThunder) triggerLightning();
    syncWeatherToggles();
  });

  document.getElementById("st-rng-wind").addEventListener("input", (e) => setWindForce(parseFloat(e.target.value)));
  document.getElementById("st-rng-rain").addEventListener("input", (e) => {
    WorldState.rainAmount = parseFloat(e.target.value);
    rUniforms.uRainDensity.value = WorldState.rainAmount;
    document.getElementById("st-lbl-rain").textContent = WorldState.rainAmount.toFixed(2);
  });
  document.getElementById("st-rng-depth").addEventListener("input", (e) => {
    WorldState.depthFog = parseFloat(e.target.value);
    bgUniforms.uDepthFog.value = WorldState.depthFog;
    document.getElementById("st-lbl-depth").textContent = WorldState.depthFog.toFixed(2);
  });
  document.getElementById("st-rng-fold").addEventListener("input", (e) => setFoldDensity(parseFloat(e.target.value)));
  document.getElementById("st-rng-vel").addEventListener("input", (e) => setFlowVelocity(parseFloat(e.target.value)));
  document.getElementById("st-rng-bloom").addEventListener("input", (e) => setBloom(parseFloat(e.target.value)));

  document.getElementById("st-lightning-btn").addEventListener("click", triggerLightning);
  document.getElementById("st-pulse-btn").addEventListener("click", () => {
    spawnSmallRipple(window.innerWidth * 0.5, window.innerHeight * 0.5, 1.35);
    AudioEngine.chime(659.25);
  });
  document.getElementById("st-reset-btn").addEventListener("click", () => {
    setThemeSelection("redVelvet");
    setMethodology("drift");
    applyWeatherPreset("calm");
    WorldState.depthFog = 0.90;
    bgUniforms.uDepthFog.value = 0.90;
    document.getElementById("st-rng-depth").value = 0.90;
    document.getElementById("st-lbl-depth").textContent = "0.90";
    setFoldDensity(1.55);
    setFlowVelocity(1.0);
    setBloom(0.42);
    showToast("RESET TO RED VELVET BROAD VIEW");
  });

  // =========================================================
  // =========================================================
  // HUMAN-LIKE CONVERSATIONAL PORTFOLIO AGENT
  // =========================================================
  const chatMessages = document.getElementById("chat-messages");
  const chatForm = document.getElementById("chat-form");
  const chatInput = document.getElementById("chat-input");

  const ChatMemory = {
    userName: null,
    lastTopic: null,
    pendingAction: null,
    isTyping: false,
  };

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function appendMsg(html, sender) {
    const div = document.createElement("div");
    div.className = `msg ${sender}`;
    div.innerHTML = html;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function showTypingBubble() {
    const div = document.createElement("div");
    div.className = "typing-bubble";
    div.id = "typing-indicator";
    div.innerHTML = "<span></span><span></span><span></span>";
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function removeTypingBubble() {
    const el = document.getElementById("typing-indicator");
    if (el) el.remove();
  }

  function buildHumanReply(raw) {
    const q = raw.toLowerCase().trim();
    const namePrefix = ChatMemory.userName ? `${ChatMemory.userName}, ` : "";

    // Remember visitor's name ("I'm Ali" / "my name is Sara")
    const nameMatch = raw.match(/(?:my name is|i'm|i am|call me)\s+([a-zA-Z]{2,20})/i);
    if (nameMatch && !["looking", "hiring", "interested", "here", "good", "fine", "great"].includes(nameMatch[1].toLowerCase())) {
      ChatMemory.userName = nameMatch[1].charAt(0).toUpperCase() + nameMatch[1].slice(1).toLowerCase();
      return `Nice to meet you, <strong>${ChatMemory.userName}</strong>! 😊 How can I help you today—looking to learn about Hammad’s tech work, his experience at Sky Wheels, or how to reach him?`;
    }

    // Handle "yes / sure / ok" follow-ups
    if (/^(yes|yeah|yep|sure|ok|okay|please|go ahead|do it)\b/.test(q) && ChatMemory.pendingAction) {
      const act = ChatMemory.pendingAction;
      ChatMemory.pendingAction = null;
      if (act === "goSkyWheels") {
        return `Here you go—click below to open the dedicated Sky Wheels page! <div class="chat-inline-actions"><a href="skywheels.html" class="chat-inline-btn">Open Sky Wheels →</a></div>`;
      }
      if (act === "goProjects") {
        return `Awesome—here is the link to his Web &amp; Systems projects page: <div class="chat-inline-actions"><a href="projects.html" class="chat-inline-btn">Open Projects →</a></div>`;
      }
      if (act === "tryStorm") {
        applyWeatherPreset("storm");
        return `Done! ⚡ I’ve turned on the thunderstorm—if you toggle <strong>Audio On</strong> at the top right, you’ll hear the thunder too.`;
      }
    }

    // Handle "tell me more" / follow-up elaboration
    if (q.includes("more") || q.includes("detail") || q.includes("elaborate") || q.includes("else")) {
      if (ChatMemory.lastTopic === "stack") {
        return `On the technical side, ${namePrefix}he’s comfortable working across frontend UI (<strong>HTML5, CSS3, JavaScript</strong>) and server-side <strong>PHP / Laravel</strong> with <strong>MySQL &amp; JSON</strong> integrations—plus WordPress, junior-level ASP.NET, and <strong>12+ years</strong> of hands-on PC/OS troubleshooting. <div class="chat-inline-actions"><a href="projects.html" class="chat-inline-btn">View Projects Page →</a></div>`;
      }
      if (ChatMemory.lastTopic === "skywheels") {
        return `At Sky Wheels, he wasn’t just observing—as Co-Owner over <strong>5–7 years</strong>, he handled customer-facing advisory on rims &amp; tyres, consultative sales, and wholesale order workflows. That’s why he brings strong commercial awareness to tech roles too! <div class="chat-inline-actions"><a href="skywheels.html" class="chat-inline-btn">Open Sky Wheels Page →</a></div>`;
      }
    }

    // Natural Greetings & Small Talk
    if (/^(hi|hello|hey|salam|assalam|aoa|yo|greetings)\b/.test(q)) {
      return pick([
        `Hey ${ChatMemory.userName || "there"}! 👋 Great to have you here. Are you exploring Hammad’s profile for a role, checking out his builds, or testing the customizer?`,
        `Hello${ChatMemory.userName ? " " + ChatMemory.userName : ""}! Welcome to Hammad’s portfolio. Feel free to ask me anything about his background or tell me to switch up the weather &amp; colors!`
      ]);
    }
    if (q.includes("how are you") || q.includes("how r u")) {
      return `I’m doing great, thanks for asking! 😊 Ready to walk you through Hammad’s work whenever you are. What would you like to know?`;
    }
    if (q.includes("thank") || q.includes("thx")) {
      return pick([
        `You’re very welcome${ChatMemory.userName ? ", " + ChatMemory.userName : ""}! Let me know if you need anything else.`,
        `Anytime! Happy to help. 😊`
      ]);
    }
    if (q.includes("cool") || q.includes("nice") || q.includes("awesome") || q.includes("amazing") || q.includes("love it")) {
      return `Thank you! Hammad built this whole site with custom GLSL shaders and zero external images—want to see what happens during a thunderstorm? <div class="chat-inline-actions"><button type="button" class="chat-inline-btn" data-chat-act="storm">Try Thunderstorm ⚡</button></div>`;
    }
    if (q.includes("who are you") || q.includes("your name")) {
      return `I’m Hammad’s virtual studio assistant! I know his full CV, links, and I can even control the site’s weather and colors for you.`;
    }

    // Weather & Visual Commands
    if (q.includes("storm") || q.includes("thunder") || q.includes("lightning")) {
      applyWeatherPreset("storm");
      return `Boom—just switched on the <strong>Thunderstorm</strong> ⚡! You’ll see lightning bolts and heavy wind-slanted rain. Turn <strong>Audio On</strong> in the top corner if you want to hear the thunder rumble.`;
    }
    if (q.includes("rain")) {
      applyWeatherPreset("rain");
      return `Done! 🌧️ Enjoy the <strong>Velvet Rain</strong> drifting across the screen.`;
    }
    if (q.includes("wind")) {
      setWindForce(2.35);
      return `Turned up the <strong>Heavy Wind</strong> gusts—watch how fast the particles and rain tilt!`;
    }
    if (q.includes("petal") || q.includes("shower")) {
      applyWeatherPreset("petals");
      return `Switched on the <strong>Falling Petals</strong> shower 🌸—you can see them tumbling in 3D.`;
    }
    if (q.includes("calm") || q.includes("clear") || q.includes("stop rain")) {
      applyWeatherPreset("calm");
      return `All calm again! Restored the gentle breeze.`;
    }
    if (q.includes("red") || q.includes("crimson")) { setThemeSelection("redVelvet"); return `Back to signature <strong>Red Velvet Noir</strong>.`; }
    if (q.includes("sakura") || q.includes("pink")) { setThemeSelection("sakura"); return `Switched the vibe to <strong>Sakura Etherea</strong> 🌸`; }
    if (q.includes("purple") || q.includes("violet")) { setThemeSelection("purpleVelvet"); return `Switched to <strong>Purple Velvet Astral</strong>.`; }
    if (q.includes("emerald") || q.includes("green")) { setThemeSelection("emeraldVelvet"); return `Switched to <strong>Emerald Velvet</strong>.`; }
    if (q.includes("gold") || q.includes("midnight")) { setThemeSelection("midnightGold"); return `Switched to <strong>Midnight Gold</strong> ✨`; }
    if (q.includes("sapphire") || q.includes("blue")) { setThemeSelection("arcticSapphire"); return `Switched to <strong>Arctic Sapphire</strong>.`; }
    if (q.includes("minimal")) { setMethodology("minimal"); return `Switched to <strong>Clean Minimal</strong> mode for distraction-free reading.`; }

    // Grounded CV Topics with Follow-up Prompts & Inline Buttons
    if (q.includes("stack") || q.includes("skill") || q.includes("laravel") || q.includes("php") || q.includes("web") || q.includes("tech") || q.includes("code") || q.includes("project")) {
      ChatMemory.lastTopic = "stack";
      ChatMemory.pendingAction = "goProjects";
      return `Hammad builds with <strong>HTML5, CSS3, JavaScript, PHP, Laravel, MySQL, JSON, and WordPress</strong> (plus junior-level <strong>ASP.NET</strong>), backed by <strong>12+ years</strong> of hands-on PC and systems experience. Would you like to check out his Projects page? <div class="chat-inline-actions"><a href="projects.html" class="chat-inline-btn">Open Projects →</a><a href="https://github.com/hammad6y" target="_blank" rel="noopener noreferrer" class="chat-inline-btn">GitHub ↗</a></div>`;
    }
    if (q.includes("sky") || q.includes("wheel") || q.includes("work") || q.includes("experience") || q.includes("business") || q.includes("retail") || q.includes("wholesale")) {
      ChatMemory.lastTopic = "skywheels";
      ChatMemory.pendingAction = "goSkyWheels";
      return `Hammad spent <strong>5–7 years as Co-Owner of Sky Wheels</strong>, his family’s specialist rims &amp; tyres retail and wholesale business—managing showroom retail, product advisory, and wholesale workflows. Want to open the Sky Wheels showcase page? <div class="chat-inline-actions"><a href="skywheels.html" class="chat-inline-btn">Open Sky Wheels →</a></div>`;
    }
    if (q.includes("edu") || q.includes("aptech") || q.includes("school") || q.includes("study") || q.includes("degree")) {
      ChatMemory.lastTopic = "edu";
      return `He completed Intermediate / Higher Secondary at <strong>The Smart School (Gulshan-e-Iqbal Campus)</strong> and is currently advancing his software engineering studies at <strong>Aptech</strong>.`;
    }
    if (q.includes("crypto") || q.includes("mining") || q.includes("trading")) {
      return `Yes—he has up to <strong>2 years of past, partial experience</strong> working with cryptocurrency mining setups and trading.`;
    }
    if (q.includes("contact") || q.includes("phone") || q.includes("whatsapp") || q.includes("email") || q.includes("hire") || q.includes("available") || q.includes("remote") || q.includes("reach")) {
      return `Hammad is available right now for both <strong>remote (work-from-home)</strong> and <strong>on-site</strong> opportunities! You can reach him directly here:<div class="chat-inline-actions"><a href="https://wa.me/923253453082" target="_blank" rel="noopener noreferrer" class="chat-inline-btn">WhatsApp 0325 3453082 ↗</a><button type="button" class="chat-inline-btn" data-chat-copy="hmzalt41@gmail.com">Copy Email</button></div>`;
    }
    if (q.includes("github") || q.includes("linkedin") || q.includes("link")) {
      return `Here are his verified profiles:<div class="chat-inline-actions"><a href="https://www.linkedin.com/in/hammad-abrar-5628a63a7" target="_blank" rel="noopener noreferrer" class="chat-inline-btn">LinkedIn ↗</a><a href="https://github.com/hammad6y" target="_blank" rel="noopener noreferrer" class="chat-inline-btn">GitHub ↗</a></div>`;
    }

    return `I want to make sure I give you the right info! You can ask me about Hammad’s <strong>web &amp; Laravel skills</strong>, <strong>Sky Wheels (5–7 yrs)</strong>, <strong>education at Aptech</strong>, or <strong>contact details</strong>—or just ask me to trigger <strong>rain, thunder, or a new color</strong>. <div class="chat-inline-actions"><button type="button" class="chat-inline-btn" data-chat-act="storm">Try Thunderstorm ⚡</button><button type="button" class="chat-inline-btn" data-chat-copy="hmzalt41@gmail.com">Copy Email</button></div>`;
  }

  function handleChatQuery(text) {
    const clean = text.trim();
    if (!clean || ChatMemory.isTyping) return;
    appendMsg(clean.replace(/</g, "&lt;"), "user");
    ChatMemory.isTyping = true;
    showTypingBubble();

    const replyHtml = buildHumanReply(clean);
    const delay = Math.min(950, 420 + replyHtml.length * 1.4);

    setTimeout(() => {
      removeTypingBubble();
      appendMsg(replyHtml, "bot");
      ChatMemory.isTyping = false;
      AudioEngine.chime(659.25);
    }, delay);
  }

  // Handle clickable buttons inside chat replies
  chatMessages.addEventListener("click", async (e) => {
    const actBtn = e.target.closest("[data-chat-act]");
    if (actBtn && actBtn.dataset.chatAct === "storm") {
      applyWeatherPreset("storm");
      appendMsg("Boom—switched on the <strong>Thunderstorm</strong> ⚡!", "bot");
      return;
    }
    const copyBtn = e.target.closest("[data-chat-copy]");
    if (copyBtn) {
      const val = copyBtn.dataset.chatCopy;
      try { await navigator.clipboard.writeText(val); showToast(`COPIED: ${val}`); }
      catch { showToast(`EMAIL: ${val}`); }
      AudioEngine.chime(698.46);
    }
  });

  chatForm.addEventListener("submit", (e) => {
    e.preventDefault();
    handleChatQuery(chatInput.value);
    chatInput.value = "";
  });
  document.querySelectorAll(".q-chip").forEach((chip) => {
    chip.addEventListener("click", () => handleChatQuery(chip.dataset.ask));
  });
  // =========================================================
  // EXISTING PAGE CONTROLS & SYNC
  // =========================================================
  function scrollToSection(index) {
    if (sections[index]) sections[index].scrollIntoView({ behavior: "smooth", block: "start" });
  }

  themePills.forEach((btn) => btn.addEventListener("click", (e) => {
    setThemeSelection(btn.dataset.theme);
    spawnSmallRipple(e.clientX || window.innerWidth * 0.5, e.clientY || 60, 0.9);
  }));
  methodBtns.forEach((btn) => btn.addEventListener("click", (e) => {
    setMethodology(btn.dataset.method);
    spawnSmallRipple(e.clientX || window.innerWidth * 0.5, e.clientY || window.innerHeight - 60, 0.95);
  }));

  const pulseBtn = document.getElementById("pulse-btn");
  if (pulseBtn) pulseBtn.addEventListener("click", (e) => {
    spawnSmallRipple(e.clientX || window.innerWidth * 0.5, e.clientY || window.innerHeight * 0.5, 1.3);
    AudioEngine.chime(659.25);
  });
  const finalePulseBtn = document.getElementById("finale-pulse-btn");
  if (finalePulseBtn) finalePulseBtn.addEventListener("click", (e) => {
    spawnSmallRipple(e.clientX || window.innerWidth * 0.5, e.clientY || window.innerHeight * 0.5, 1.35);
    AudioEngine.chime(659.25);
  });

  const startBtn = document.getElementById("start-journey-btn");
  if (startBtn) startBtn.addEventListener("click", () => scrollToSection(1));
  const jumpContactBtn = document.getElementById("jump-contact-btn");
  if (jumpContactBtn) jumpContactBtn.addEventListener("click", () => scrollToSection(5));
  const toOriginBtn = document.getElementById("to-origin-btn");
  if (toOriginBtn) toOriginBtn.addEventListener("click", () => {
    setThemeSelection("auto"); setMethodology("drift"); scrollToSection(0);
  });

  railBtns.forEach((btn) => btn.addEventListener("click", () => scrollToSection(parseInt(btn.dataset.sec, 10))));
  const audioBtn = document.getElementById("audio-btn");
  if (audioBtn) audioBtn.addEventListener("click", function () {
    AudioEngine.toggle(this, document.getElementById("audio-label"));
  });

  const filterBtns = document.querySelectorAll(".filter-btn");
  const skillTiles = document.querySelectorAll(".skill-tile");
  filterBtns.forEach((btn) => btn.addEventListener("click", (e) => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const cat = btn.dataset.filter;
    skillTiles.forEach((tile) => tile.classList.toggle("hidden", cat !== "all" && tile.dataset.cat !== cat));
    measureSections();
    spawnSmallRipple(e.clientX, e.clientY, 0.85);
    AudioEngine.chime(523.25);
  }));

  document.querySelectorAll(".copy-chip").forEach((chip) => chip.addEventListener("click", async (e) => {
    const val = chip.dataset.copy;
    try { await navigator.clipboard.writeText(val); showToast(`COPIED: ${val}`); }
    catch { showToast(`CONTACT: ${val}`); }
    spawnSmallRipple(e.clientX, e.clientY, 1.0);
    AudioEngine.chime(698.46);
  }));

  const skyCard = document.getElementById("skywheels-info-card");
  if (skyCard) skyCard.addEventListener("click", (e) => {
    showToast("SKY WHEELS: INSTAGRAM & FACEBOOK REFERENCES AVAILABLE");
    spawnSmallRipple(e.clientX, e.clientY, 0.9);
  });

  const rngFold = document.getElementById("rng-fold");
  if (rngFold) rngFold.addEventListener("input", (e) => setFoldDensity(parseFloat(e.target.value)));
  const rngVel = document.getElementById("rng-vel");
  if (rngVel) rngVel.addEventListener("input", (e) => setFlowVelocity(parseFloat(e.target.value)));
  const rngBloom = document.getElementById("rng-bloom");
  if (rngBloom) rngBloom.addEventListener("input", (e) => setBloom(parseFloat(e.target.value)));

  // Cursor, Touch Ripples & Scroll
  const cDot = document.getElementById("cursor-dot");
  const cRing = document.getElementById("cursor-ring");
  const cText = document.getElementById("cursor-text");
  let rawX = 0, rawY = 0, dotX = 0, dotY = 0, ringX = 0, ringY = 0;

  function updatePointerNDC(cx, cy) {
    WorldState.mouseNDC.x = (cx / window.innerWidth) * 2 - 1;
    WorldState.mouseNDC.y = -(cy / window.innerHeight) * 2 + 1;
  }

  window.addEventListener("mousemove", (e) => {
    rawX = e.clientX; rawY = e.clientY;
    if (!WorldState.cursorInit && cDot && cRing) {
      WorldState.cursorInit = true;
      dotX = ringX = rawX; dotY = ringY = rawY;
      cDot.classList.add("visible"); cRing.classList.add("visible");
    }
    updatePointerNDC(e.clientX, e.clientY);
  });

  window.addEventListener("touchstart", (e) => {
    if (e.touches && e.touches[0]) {
      const t = e.touches[0];
      updatePointerNDC(t.clientX, t.clientY);
      if (!e.target.closest("button, input, a, .floating-box")) spawnSmallRipple(t.clientX, t.clientY, 1.0);
    }
  }, { passive: true });

  window.addEventListener("touchmove", (e) => {
    if (e.touches && e.touches[0]) updatePointerNDC(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });

  window.addEventListener("click", (e) => {
    if (e.target.closest("button, input, a, .glass-panel, .skill-tile, .exp-card, .kpi-card, .method-dock, .theme-bar, .rail, .floating-box")) return;
    spawnSmallRipple(e.clientX, e.clientY, 1.0);
    AudioEngine.chime(659.25);
  });

  document.querySelectorAll(".interactive").forEach((el) => {
    el.addEventListener("mouseenter", () => {
      if (cRing) cRing.classList.add("hover");
      if (cText) cText.textContent = el.dataset.cursor || "";
    });
    el.addEventListener("mouseleave", () => {
      if (cRing) cRing.classList.remove("hover");
      if (cText) cText.textContent = "";
    });
  });

  window.addEventListener("scroll", () => { WorldState.scrollTargetY = window.scrollY; }, { passive: true });
  WorldState.scrollTargetY = WorldState.scrollSmoothY = window.scrollY;

  window.addEventListener("resize", () => {
    const w = window.innerWidth, h = window.innerHeight, aspect = w / h, pr = Math.min(window.devicePixelRatio, 2);
    camera.aspect = aspect; camera.updateProjectionMatrix();
    renderer.setSize(w, h); renderer.setPixelRatio(pr);
    bgUniforms.uAspect.value = aspect; pUniforms.uAspect.value = aspect;
    pUniforms.uPixelRatio.value = pr; rUniforms.uPixelRatio.value = pr;
    if (composer) composer.setSize(w, h);
    if (bloomPass) bloomPass.resolution.set(w, h);
    measureSections();
  });

  const radarReadout = document.getElementById("radar-readout");
  document.querySelectorAll("[data-radar]").forEach((node) => {
    node.addEventListener("mouseenter", () => {
      if (radarReadout) radarReadout.textContent = node.dataset.radar;
      AudioEngine.chime(587.33);
    });
  });

  const splineReadout = document.getElementById("spline-readout");
  document.querySelectorAll("[data-spline]").forEach((node) => {
    node.addEventListener("mouseenter", () => {
      if (splineReadout) splineReadout.textContent = node.dataset.spline;
      AudioEngine.chime(659.25);
    });
  });

  // =========================================================
  // RENDER LOOP
  // =========================================================
  const clock = new THREE.Clock();
  let shaderTime = 0, windScroll = 0, fallScroll = 0, rainFallScroll = 0, rainWindScroll = 0;
  let smoothWind = 0.35;
  const curCamPos = PERSPECTIVES[0].pos.clone();
  const curLookAt = PERSPECTIVES[0].look.clone();

  function damp(c, t, l, dt) { return THREE.MathUtils.lerp(c, t, 1 - Math.exp(-l * dt)); }

  function computeSectionFloat(scrollY) {
    if (sectionTops.length < 2) return 0;
    if (scrollY <= sectionTops[0]) return 0;
    for (let i = 0; i < sectionTops.length - 1; i++) {
      if (scrollY <= sectionTops[i + 1]) {
        return i + (scrollY - sectionTops[i]) / Math.max(1, sectionTops[i + 1] - sectionTops[i]);
      }
    }
    return sectionTops.length - 1;
  }

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    shaderTime += dt * WorldState.flowVelocity;

    smoothWind = damp(smoothWind, WorldState.windForce, 3.2, dt);
    windScroll += dt * (0.42 + smoothWind * 3.4);
    fallScroll += dt * (0.45 + WorldState.fallSpeed * (WorldState.petalsFalling ? 1.45 : 0.45));
    rainFallScroll += dt * (11.0 + smoothWind * 2.5);
    rainWindScroll += dt * (smoothWind * 3.6);

    bgUniforms.uWindScroll.value = windScroll;
    pUniforms.uWindScroll.value = windScroll;
    pUniforms.uFallScroll.value = fallScroll;
    pUniforms.uWind.value = smoothWind;
    pUniforms.uFlutterBoost.value = damp(pUniforms.uFlutterBoost.value, WorldState.petalsFalling ? 1.0 : 0.0, 4.0, dt);

    rUniforms.uRainFallScroll.value = rainFallScroll;
    rUniforms.uRainWindScroll.value = rainWindScroll;
    rUniforms.uWind.value = smoothWind;
    rUniforms.uRainMix.value = damp(rUniforms.uRainMix.value, WorldState.rainEnabled ? 1.0 : 0.0, 4.0, dt);

    if (WorldState.autoThunder) {
      WorldState.nextThunderAt -= dt;
      if (WorldState.nextThunderAt <= 0) {
        triggerLightning();
        WorldState.nextThunderAt = 4.0 + Math.random() * 5.5;
      }
    }
    if (WorldState.lightningAge < 0.75) {
      WorldState.lightningAge += dt;
      const a = WorldState.lightningAge;
      const flicker1 = Math.exp(-a * 16.0);
      const flicker2 = a > 0.11 ? Math.exp(-(a - 0.11) * 10.0) * 0.85 : 0.0;
      WorldState.lightningFlash = Math.min(1.0, flicker1 + flicker2);
    } else {
      WorldState.lightningFlash = 0.0;
    }
    bgUniforms.uLightningFlash.value = WorldState.lightningFlash;
    bgUniforms.uBoltSeed.value = WorldState.boltSeed;
    bgUniforms.uBoltX.value = WorldState.boltX;
    rUniforms.uLightningFlash.value = WorldState.lightningFlash;

    if (WorldState.cursorInit && cDot && cRing) {
      dotX = damp(dotX, rawX, 24, dt); dotY = damp(dotY, rawY, 24, dt);
      ringX = damp(ringX, rawX, 10, dt); ringY = damp(ringY, rawY, 10, dt);
      cDot.style.transform = `translate(${dotX}px, ${dotY}px) translate(-50%, -50%)`;
      cRing.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
    }

    const scrollProgEl = document.getElementById("scroll-progress");
    if (scrollProgEl) {
      const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgEl.style.width = `${Math.min(100, (WorldState.scrollSmoothY / maxS) * 100)}%`;
    }

    WorldState.scrollSmoothY = damp(WorldState.scrollSmoothY, WorldState.scrollTargetY, 6.5, dt);
    const secFloat = computeSectionFloat(WorldState.scrollSmoothY);
    const secIdx = Math.min(5, Math.round(secFloat));
    railBtns.forEach((btn, idx) => btn.classList.toggle("active", idx === secIdx));

    const desiredThemeKey = WorldState.themeLock || AUTO_THEME_BY_SEC[secIdx] || defaultThemeKey;
    if (WorldState.activeThemeKey !== desiredThemeKey) {
      WorldState.activeThemeKey = desiredThemeKey;
      const tData = THEMES[desiredThemeKey];
      applyCSSAccent(tData.accentHex, tData.accentGlow);
      if (!WorldState.themeLock && dimReadout) dimReadout.textContent = `SYNC // ${tData.label}`;
    }

    const targetTheme = THEMES[WorldState.activeThemeKey];
    const colorAlpha = 1 - Math.exp(-3.2 * dt);
    bgUniforms.uBgDeep.value.lerp(targetTheme.bgDeep, colorAlpha);
    bgUniforms.uBgMid.value.lerp(targetTheme.bgMid, colorAlpha);
    bgUniforms.uBgSilk.value.lerp(targetTheme.bgSilk, colorAlpha);
    bgUniforms.uGlowA.value.lerp(targetTheme.glowA, colorAlpha);
    bgUniforms.uGlowB.value.lerp(targetTheme.glowB, colorAlpha);
    pUniforms.uGlowA.value.copy(bgUniforms.uGlowA.value);
    pUniforms.uGlowB.value.copy(bgUniforms.uGlowB.value);
    rUniforms.uGlowB.value.copy(bgUniforms.uGlowB.value);

    let targetPetal = targetTheme.petalAmount;
    let targetBright = WorldState.particleBrightness;
    if (WorldState.particleStyle === "petals") targetPetal = 1.0;
    else if (WorldState.particleStyle === "bokeh") targetPetal = 0.0;
    else if (WorldState.particleStyle === "off") targetBright = 0.0;

    pUniforms.uPetalAmount.value = damp(pUniforms.uPetalAmount.value, targetPetal, 4.0, dt);
    pUniforms.uBrightness.value = damp(pUniforms.uBrightness.value, targetBright, 4.5, dt);

    const mRate = 4.5;
    pUniforms.uDriftMix.value = damp(pUniforms.uDriftMix.value, WorldState.methodology === "drift" ? 1.0 : 0.0, mRate, dt);
    pUniforms.uRippleMix.value = damp(pUniforms.uRippleMix.value, WorldState.methodology === "ripple" ? 1.0 : 0.0, mRate, dt);
    pUniforms.uAuroraMix.value = damp(pUniforms.uAuroraMix.value, WorldState.methodology === "aurora" ? 1.0 : 0.0, mRate, dt);
    pUniforms.uMinimalMix.value = damp(pUniforms.uMinimalMix.value, WorldState.methodology === "minimal" ? 1.0 : 0.0, mRate, dt);
    bgUniforms.uRippleMix.value = pUniforms.uRippleMix.value;
    bgUniforms.uAuroraMix.value = pUniforms.uAuroraMix.value;
    bgUniforms.uMinimalMix.value = pUniforms.uMinimalMix.value;

    if (WorldState.entranceActive) {
      WorldState.entranceProg += dt * 0.72;
      if (WorldState.entranceProg >= 1.0) {
        WorldState.entranceActive = false; WorldState.entranceProg = 0; WorldState.entranceStr = 0;
      } else {
        WorldState.entranceStr = Math.sin(WorldState.entranceProg * Math.PI);
      }
    }
    bgUniforms.uEntranceProg.value = pUniforms.uEntranceProg.value = WorldState.entranceProg;
    bgUniforms.uEntranceStr.value = pUniforms.uEntranceStr.value = WorldState.entranceStr;

    for (let i = 0; i < MAX_RIPPLES; i++) {
      if (smallRipples[i].w > 0.01) {
        smallRipples[i].z += dt;
        if (smallRipples[i].z >= 1.2) smallRipples[i].w = 0.0;
      }
    }

    WorldState.mouseSmooth.x = damp(WorldState.mouseSmooth.x, WorldState.mouseNDC.x, 8.0, dt);
    WorldState.mouseSmooth.y = damp(WorldState.mouseSmooth.y, WorldState.mouseNDC.y, 8.0, dt);
    bgUniforms.uMouse.value.copy(WorldState.mouseSmooth);
    pUniforms.uMouse.value.copy(WorldState.mouseSmooth);
    bgUniforms.uTime.value = pUniforms.uTime.value = shaderTime;

    const i0 = Math.min(PERSPECTIVES.length - 2, Math.floor(secFloat));
    const i1 = i0 + 1;
    const f = THREE.MathUtils.clamp(secFloat - i0, 0, 1);
    const targetCamPos = new THREE.Vector3().lerpVectors(PERSPECTIVES[i0].pos, PERSPECTIVES[i1].pos, f);
    const targetLook = new THREE.Vector3().lerpVectors(PERSPECTIVES[i0].look, PERSPECTIVES[i1].look, f);
    const targetFov = THREE.MathUtils.lerp(PERSPECTIVES[i0].fov, PERSPECTIVES[i1].fov, f);

    curCamPos.x = damp(curCamPos.x, targetCamPos.x + WorldState.mouseSmooth.x * 0.45, 5.0, dt);
    curCamPos.y = damp(curCamPos.y, targetCamPos.y + WorldState.mouseSmooth.y * 0.28, 5.0, dt);
    curCamPos.z = damp(curCamPos.z, targetCamPos.z, 5.0, dt);
    camera.position.copy(curCamPos);

    curLookAt.lerp(targetLook, 1 - Math.exp(-5.0 * dt));
    camera.lookAt(curLookAt);
    if (Math.abs(camera.fov - targetFov) > 0.05) {
      camera.fov = damp(camera.fov, targetFov, 5.0, dt);
      camera.updateProjectionMatrix();
    }
if (hasHeroSec && waveLines.length) {
      const heroVis = Math.max(0.0, 1.0 - THREE.MathUtils.smoothstep(secFloat, 0.12, 0.78));
      waveGroup.visible = heroVis > 0.01;
      if (waveGroup.visible) {
        const isDesktop = window.innerWidth > 1020;
        const targetWX = isDesktop ? 3.2 : 0.0;
        const targetWY = isDesktop ? 0.55 + Math.sin(shaderTime * 1.1) * 0.16 : -1.8;
        waveGroup.position.x = damp(waveGroup.position.x, targetWX + WorldState.mouseSmooth.x * 0.35, 4.0, dt);
        waveGroup.position.y = damp(waveGroup.position.y, targetWY + WorldState.mouseSmooth.y * 0.25, 4.0, dt);
        waveGroup.rotation.y = damp(waveGroup.rotation.y, -0.32 + WorldState.mouseSmooth.x * 0.28, 4.5, dt);
        waveGroup.rotation.x = damp(waveGroup.rotation.x, 0.18 - WorldState.mouseSmooth.y * 0.22, 4.5, dt);
        waveGroup.rotation.z = Math.sin(shaderTime * 0.6) * 0.05;

        wavePulse = damp(wavePulse, 0.0, 3.0, dt);
        if (AudioEngine.enabled && AudioEngine.analyser && AudioEngine.freqData) {
          AudioEngine.analyser.getByteFrequencyData(AudioEngine.freqData);
        }

        const cursorFocus = (WorldState.mouseSmooth.x - 0.32) * 3.5;

        for (let l = 0; l < waveLines.length; l++) {
          const item = waveLines[l];
          const posAttr = item.geo.attributes.position;
          const arr = posAttr.array;
          const phase = item.layerRatio * Math.PI * 2.2;
          const depthScale = 1.0 - Math.abs(item.layerRatio - 0.5) * 0.55;

          item.mat.opacity = item.baseOpacity * heroVis;

          for (let i = 0; i < WAVE_SEGS; i++) {
            const x = arr[i * 3];
            const u = i / (WAVE_SEGS - 1);
            const env = Math.exp(-x * x * 0.16);

            let audioBoost = 0.0;
            if (AudioEngine.enabled && AudioEngine.freqData) {
              const bin = Math.min(AudioEngine.freqData.length - 1, Math.floor(u * 48));
              audioBoost = (AudioEngine.freqData[bin] / 255.0) * 1.15;
            }

            const cursorBoost = Math.exp(-Math.pow(x - cursorFocus, 2) * 0.7) * 0.55;
            const amp = (0.72 + audioBoost + cursorBoost + wavePulse * 0.85) * env * depthScale;

            arr[i * 3 + 1] =
              Math.sin(x * 2.1 - shaderTime * 3.6 + phase) * 0.55 * amp +
              Math.sin(x * 4.8 + shaderTime * 5.2 - phase * 0.7) * 0.28 * amp +
              Math.cos(x * 9.2 - shaderTime * 7.5 + phase) * 0.12 * amp;
          }
          posAttr.needsUpdate = true;
        }
      }
    }
    if (composer) composer.render();
    else renderer.render(scene, camera);
  }

  // Smooth Circular Velvet Page Transitions
  const curtain = document.createElement("div");
  curtain.className = "page-curtain";
  curtain.setAttribute("data-label", "TRANSITIONING");
  document.body.appendChild(curtain);

  let isLeaving = false;
  window.addEventListener("pageshow", () => {
    isLeaving = false;
    document.body.classList.remove("page-leaving");
    curtain.classList.remove("active");
  });

  document.addEventListener("click", (e) => {
    const link = e.target.closest("a[href]");
    if (!link || isLeaving) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;

    const rawHref = link.getAttribute("href");
    if (
      !rawHref ||
      rawHref.startsWith("#") ||
      rawHref.startsWith("mailto:") ||
      rawHref.startsWith("tel:") ||
      link.target === "_blank" ||
      (/^https?:\/\//i.test(rawHref) && !rawHref.startsWith(window.location.origin))
    ) {
      return;
    }

    e.preventDefault();
    isLeaving = true;

    const tx = `${e.clientX || window.innerWidth * 0.5}px`;
    const ty = `${e.clientY || window.innerHeight * 0.5}px`;
    curtain.style.setProperty("--tx", tx);
    curtain.style.setProperty("--ty", ty);
    const labelText = (link.textContent || "DIMENSION").replace(/[←→↗]/g, "").trim().toUpperCase();
    curtain.setAttribute("data-label", `ENTERING // ${labelText}`);

    spawnSmallRipple(e.clientX || window.innerWidth * 0.5, e.clientY || window.innerHeight * 0.5, 1.25);
    AudioEngine.chime(587.33);

    document.body.classList.add("page-leaving");
    requestAnimationFrame(() => curtain.classList.add("active"));
    setTimeout(() => { window.location.href = link.href; }, 560);
  });

  // Scroll-Triggered Chart Drawing & Card Reveals
  const splineLine = document.querySelector(".spline-line");
  if (splineLine && splineLine.getTotalLength) {
    const len = splineLine.getTotalLength();
    splineLine.style.strokeDasharray = len;
    splineLine.style.strokeDashoffset = len;
  }

  const barFills = document.querySelectorAll(".bar-fill");
  barFills.forEach((b) => { b.style.transform = "scaleX(0)"; });

  const revealTargets = document.querySelectorAll(".kpi-card, .exp-card, .skill-tile, .profile-link-card, .glass-panel");
  revealTargets.forEach((el) => el.classList.add("reveal-item"));

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in-view");
        if (entry.target.contains(splineLine) && splineLine) {
          splineLine.style.transition = "stroke-dashoffset 1.4s cubic-bezier(0.16, 1, 0.3, 1)";
          splineLine.style.strokeDashoffset = "0";
        }
        entry.target.querySelectorAll(".bar-fill").forEach((b) => { b.style.transform = "scaleX(1)"; });
        io.unobserve(entry.target);
      });
    }, { threshold: 0.08 });
    revealTargets.forEach((el) => io.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add("in-view"));
    if (splineLine) splineLine.style.strokeDashoffset = "0";
    barFills.forEach((b) => { b.style.transform = "scaleX(1)"; });
  }

  animate();
})();
