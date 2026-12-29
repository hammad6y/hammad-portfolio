(() => {
  "use strict";

  const THEMES = {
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
    redVelvet: {
      label: "RED VELVET NOIR",
      bgDeep: new THREE.Color("#0f0105"),
      bgMid: new THREE.Color("#420413"),
      bgSilk: new THREE.Color("#9e0b2a"),
      glowA: new THREE.Color("#ff2a54"),
      glowB: new THREE.Color("#ff9b85"),
      accentHex: "#ff4d6d",
      accentGlow: "rgba(255, 77, 109, 0.38)",
      petalAmount: 0.35,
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
    convergence: {
      label: "PRISMATIC CONVERGENCE",
      bgDeep: new THREE.Color("#0e0310"),
      bgMid: new THREE.Color("#3c093b"),
      bgSilk: new THREE.Color("#8a1c64"),
      glowA: new THREE.Color("#ff6b9d"),
      glowB: new THREE.Color("#d8b4fe"),
      accentHex: "#f4a2c8",
      accentGlow: "rgba(244, 162, 200, 0.4)",
      petalAmount: 0.8,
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
      petalAmount: 0.15,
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
      petalAmount: 0.1,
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
      petalAmount: 0.2,
    },
  };

  const defaultThemeKey = document.body.dataset.defaultTheme || "sakura";
const AUTO_THEME_BY_SEC = [
  "sakura",
  "redVelvet",
  "purpleVelvet",
  "emeraldVelvet",
  "midnightGold",
  "convergence",
];

  const PERSPECTIVES = [
    {
      pos: new THREE.Vector3(0.0, 0.2, 8.8),
      look: new THREE.Vector3(0.0, 0.0, -4.0),
      fov: 50,
    },
    {
      pos: new THREE.Vector3(0.8, -0.5, 6.4),
      look: new THREE.Vector3(-0.3, 0.2, -5.0),
      fov: 56,
    },
    {
      pos: new THREE.Vector3(-0.7, 0.7, 7.6),
      look: new THREE.Vector3(0.2, 0.0, -5.0),
      fov: 52,
    },
    {
      pos: new THREE.Vector3(0.5, 0.4, 7.0),
      look: new THREE.Vector3(-0.2, -0.1, -5.0),
      fov: 54,
    },
    {
      pos: new THREE.Vector3(-0.5, -0.3, 6.8),
      look: new THREE.Vector3(0.2, 0.2, -5.0),
      fov: 55,
    },
    {
      pos: new THREE.Vector3(0.0, 0.0, 5.8),
      look: new THREE.Vector3(0.0, 0.0, -8.0),
      fov: 62,
    },
  ];

  const WorldState = {
    themeLock:
      document.body.dataset.lockTheme === "true" ? defaultThemeKey : null,
    activeThemeKey: defaultThemeKey,
    methodology: "drift",
    scrollTargetY: 0,
    scrollSmoothY: 0,
    entranceActive: false,
    entranceProg: 0,
    entranceStr: 0,
    foldDensity: 2.2,
    flowVelocity: 1.0,
    mouseNDC: new THREE.Vector2(0, 0),
    mouseSmooth: new THREE.Vector2(0, 0),
    cursorInit: false,
  };

  // 4-slot localized touch/click ripple ring buffer
  const MAX_RIPPLES = 4;
  const smallRipples = Array.from(
    { length: MAX_RIPPLES },
    () => new THREE.Vector4(0, 0, 99.0, 0.0),
  );
  let rippleIdx = 0;

  function spawnSmallRipple(clientX, clientY, strength = 1.0) {
    const ndcX = (clientX / window.innerWidth) * 2 - 1;
    const ndcY = -(clientY / window.innerHeight) * 2 + 1;
    smallRipples[rippleIdx].set(ndcX, ndcY, 0.0, strength);
    rippleIdx = (rippleIdx + 1) % MAX_RIPPLES;
  }

  // Preloader (optional per page)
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

  // One-time white background ripple at 2.0s after load
  setTimeout(() => {
    WorldState.entranceActive = true;
    WorldState.entranceProg = 0.0;
    WorldState.entranceStr = 1.0;
  }, 2000);

  // Toast Helper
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
    ctx: null,
    master: null,
    enabled: false,
    toggle(btn, labelEl) {
      try {
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          this.ctx = new AC();
          this.master = this.ctx.createGain();
          this.master.gain.value = 0;
          this.master.connect(this.ctx.destination);
          const lpf = this.ctx.createBiquadFilter();
          lpf.type = "lowpass";
          lpf.frequency.value = 340;
          lpf.connect(this.master);
          [174.61, 220.0, 261.63, 329.63].forEach((freq) => {
            const osc = this.ctx.createOscillator();
            osc.type = "sine";
            osc.frequency.value = freq * 0.5;
            osc.connect(lpf);
            osc.start();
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
      } catch (e) {
        this.enabled = false;
      }
    },
    chime(freq = 440) {
      if (!this.enabled || !this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.25, now + 0.4);
        g.gain.setValueAtTime(0.11, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc.connect(g);
        g.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.48);
      } catch (e) {}
    },
  };

  // Three.js Setup
  const canvas = document.getElementById("webgl-canvas");
  if (!canvas || !window.THREE) return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    50,
    window.innerWidth / window.innerHeight,
    0.1,
    100,
  );
  camera.position.copy(PERSPECTIVES[0].pos);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  let composer = null,
    bloomPass = null;
  try {
    if (THREE.EffectComposer && THREE.UnrealBloomPass) {
      composer = new THREE.EffectComposer(renderer);
      composer.addPass(new THREE.RenderPass(scene, camera));
      bloomPass = new THREE.UnrealBloomPass(
        new THREE.Vector2(window.innerWidth, window.innerHeight),
        0.42,
        0.55,
        0.62,
      );
      composer.addPass(bloomPass);
    }
  } catch (e) {
    composer = null;
  }

  const initTheme = THEMES[defaultThemeKey] || THEMES.sakura;

  const bgUniforms = {
    uTime: { value: 0 },
    uAspect: { value: window.innerWidth / window.innerHeight },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uFoldDensity: { value: 2.2 },
    uRippleMix: { value: 0.0 },
    uAuroraMix: { value: 0.0 },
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
        uniform float uTime; uniform float uAspect; uniform vec2 uMouse;
        uniform float uFoldDensity; uniform float uRippleMix; uniform float uAuroraMix;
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

          vec2 q = vec2(fbm(p*uFoldDensity + vec2(uTime*0.08, -uTime*0.05)),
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
          float silk = fbm(p*(uFoldDensity*0.85) + warp*1.9);

          float auroraBand = (sin(p.x*4.5 + q.x*5.0 + uTime*0.35)*0.5 + 0.5) * smoothstep(0.65, -0.4, p.y);
          silk = mix(silk, clamp(silk*0.6 + auroraBand*0.65, 0.0, 1.0), uAuroraMix);

          vec3 col = mix(uBgDeep, uBgMid, smoothstep(0.15, 0.65, silk));
          col = mix(col, uBgSilk, smoothstep(0.48, 0.88, silk));
          col += uGlowA * pow(smoothstep(0.55, 0.95, silk), 2.4) * 0.24;
          col += mix(uGlowA, uGlowB, 0.5) * exp(-distM * 4.8) * (0.45 + 0.55 * silk) * 0.07;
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

  // 10,000 Petals & Bokeh
 const P_COUNT = window.innerWidth < 768 ? 3500 : 10000;
  const pPositions = new Float32Array(P_COUNT * 3);
  const pSeeds = new Float32Array(P_COUNT * 4);
  for (let i = 0; i < P_COUNT; i++) {
    pPositions[i * 3] = (Math.random() - 0.5) * 30.0;
    pPositions[i * 3 + 1] = (Math.random() - 0.5) * 16.0;
    pPositions[i * 3 + 2] = (Math.random() - 0.5) * 14.0 - 4.0;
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
    uAspect: { value: window.innerWidth / window.innerHeight },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uDriftMix: { value: 1.0 },
    uRippleMix: { value: 0.0 },
    uAuroraMix: { value: 0.0 },
    uPetalAmount: { value: initTheme.petalAmount },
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
      uniform float uTime; uniform float uAspect; uniform float uPixelRatio; uniform vec2 uMouse;
      uniform float uDriftMix; uniform float uRippleMix; uniform float uAuroraMix;
      uniform float uEntranceProg; uniform float uEntranceStr; uniform vec4 uRipples[4];
      attribute vec4 aSeed;
      varying float vRot; varying float vHue; varying float vAlpha; varying float vIsPetal;

      void main() {
        vec3 pos = position; float sp = 0.5 + aSeed.y * 0.9;
        vec3 driftPos = pos;
        driftPos.x = mod(pos.x + uTime*0.65*sp + 15.0, 30.0) - 15.0;
        driftPos.y = mod(pos.y - uTime*0.42*sp + sin(uTime*0.8 + aSeed.z*6.28)*0.45 + 8.0, 16.0) - 8.0;

        vec3 ripplePos = pos;
        ripplePos.y += sin(pos.x*0.55 + uTime*1.4) * cos(pos.z*0.5 + uTime*0.9) * 1.35;
        ripplePos.x += cos(pos.y*0.4 + uTime*0.8) * 0.6;

        vec3 auroraPos = pos;
        auroraPos.y = mod(pos.y + uTime*0.75*sp + 8.0, 16.0) - 8.0;
        auroraPos.x += sin(pos.z*0.6 + uTime*0.9) * 1.1;

        vec3 finalPos = driftPos*uDriftMix + ripplePos*uRippleMix + auroraPos*uAuroraMix;

        float distC = length(finalPos.xy);
        float entWave = exp(-abs(distC - uEntranceProg*14.0) * 0.75) * uEntranceStr;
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
        gl_PointSize = (18.0 + aSeed.x*26.0) * (1.0 + breeze*0.65 + entWave*0.9 + touchBoost*0.85) * uPixelRatio * (1.0 / max(-mv.z, 1.2));
        vRot = aSeed.z*6.2831 + uTime*(0.4 + aSeed.y*0.8) + breeze*1.5;
        vHue = aSeed.x; vIsPetal = aSeed.w;

        float edgeFade = smoothstep(15.0, 10.5, abs(finalPos.x)) * smoothstep(8.0, 5.2, abs(finalPos.y));
        float camFade = smoothstep(0.8, 3.2, -mv.z) * smoothstep(20.0, 6.0, -mv.z);
        vAlpha = (0.30 + aSeed.y*0.52 + breeze*0.35 + entWave*0.45 + touchBoost*0.5) * edgeFade * camFade;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uPetalAmount; uniform vec3 uGlowA; uniform vec3 uGlowB;
      varying float vRot; varying float vHue; varying float vAlpha; varying float vIsPetal;
      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float c = cos(vRot), s = sin(vRot);
        vec2 ruv = mat2(c, -s, s, c) * uv;
        float bokeh = smoothstep(0.5, 0.12, length(uv));
        vec2 puv = ruv; puv.x *= 1.55; puv.y -= 0.04;
        float cleft = smoothstep(0.0, 0.11, abs(puv.x) - (puv.y - 0.19)*1.1);
        float petal = smoothstep(0.42, 0.18, length(puv)) * mix(1.0, cleft, smoothstep(0.12, 0.22, puv.y));
        float shapeMask = mix(bokeh, petal, uPetalAmount * step(0.32, vIsPetal));
        if (shapeMask < 0.015 || vAlpha < 0.01) discard;
        gl_FragColor = vec4(mix(uGlowA, uGlowB, vHue)*1.35, shapeMask * clamp(vAlpha, 0.0, 0.92));
      }
    `,
  });
  scene.add(new THREE.Points(pGeo, pMat));

  // Optional UI Bindings (safe across all pages)
  const dimReadout = document.getElementById("dimension-readout");
  const themePills = document.querySelectorAll(".theme-pill");
  const methodBtns = document.querySelectorAll(".method-btn[data-method]");
  const railBtns = document.querySelectorAll(".rail-btn");
  const sections = Array.from(document.querySelectorAll("section.world-sec"));
  let sectionTops = [];
  function measureSections() {
    sectionTops = sections.map((s) => s.offsetTop);
  }
  measureSections();

  function applyCSSAccent(hex, glow) {
    document.documentElement.style.setProperty("--accent", hex);
    document.documentElement.style.setProperty("--accent-glow", glow);
  }
  applyCSSAccent(initTheme.accentHex, initTheme.accentGlow);

  function setThemeSelection(mode) {
    WorldState.themeLock = mode === "auto" ? null : mode;
    themePills.forEach((b) =>
      b.classList.toggle("active", b.dataset.theme === mode),
    );
    const key = WorldState.themeLock || WorldState.activeThemeKey;
    const t = THEMES[key];
    if (t) {
      applyCSSAccent(t.accentHex, t.accentGlow);
      if (dimReadout)
        dimReadout.textContent =
          (mode === "auto" ? "SYNC // " : "LOCKED // ") + t.label;
    }
  }

  function setMethodology(method) {
    WorldState.methodology = method;
    methodBtns.forEach((b) =>
      b.classList.toggle("active", b.dataset.method === method),
    );
    AudioEngine.chime(
      method === "drift" ? 523.25 : method === "ripple" ? 440 : 587.33,
    );
  }

  function scrollToSection(index) {
    if (sections[index])
      sections[index].scrollIntoView({ behavior: "smooth", block: "start" });
  }

  themePills.forEach((btn) =>
    btn.addEventListener("click", (e) => {
      setThemeSelection(btn.dataset.theme);
      spawnSmallRipple(
        e.clientX || window.innerWidth * 0.5,
        e.clientY || 60,
        0.9,
      );
    }),
  );

  methodBtns.forEach((btn) =>
    btn.addEventListener("click", (e) => {
      setMethodology(btn.dataset.method);
      spawnSmallRipple(
        e.clientX || window.innerWidth * 0.5,
        e.clientY || window.innerHeight - 60,
        0.95,
      );
    }),
  );

  const pulseBtn = document.getElementById("pulse-btn");
  if (pulseBtn)
    pulseBtn.addEventListener("click", (e) => {
      spawnSmallRipple(
        e.clientX || window.innerWidth * 0.5,
        e.clientY || window.innerHeight * 0.5,
        1.3,
      );
      AudioEngine.chime(659.25);
    });

  const finalePulseBtn = document.getElementById("finale-pulse-btn");
  if (finalePulseBtn)
    finalePulseBtn.addEventListener("click", (e) => {
      spawnSmallRipple(
        e.clientX || window.innerWidth * 0.5,
        e.clientY || window.innerHeight * 0.5,
        1.35,
      );
      AudioEngine.chime(659.25);
    });

  const startBtn = document.getElementById("start-journey-btn");
  if (startBtn) startBtn.addEventListener("click", () => scrollToSection(1));

  const jumpContactBtn = document.getElementById("jump-contact-btn");
  if (jumpContactBtn)
    jumpContactBtn.addEventListener("click", () => scrollToSection(5));

  const toOriginBtn = document.getElementById("to-origin-btn");
  if (toOriginBtn)
    toOriginBtn.addEventListener("click", () => {
      setThemeSelection("auto");
      setMethodology("drift");
      scrollToSection(0);
    });

  railBtns.forEach((btn) =>
    btn.addEventListener("click", () =>
      scrollToSection(parseInt(btn.dataset.sec, 10)),
    ),
  );

  const audioBtn = document.getElementById("audio-btn");
  if (audioBtn)
    audioBtn.addEventListener("click", function () {
      AudioEngine.toggle(this, document.getElementById("audio-label"));
    });

  // Tech Stack Filter
  const filterBtns = document.querySelectorAll(".filter-btn");
  const skillTiles = document.querySelectorAll(".skill-tile");
  filterBtns.forEach((btn) =>
    btn.addEventListener("click", (e) => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const cat = btn.dataset.filter;
      skillTiles.forEach((tile) =>
        tile.classList.toggle(
          "hidden",
          cat !== "all" && tile.dataset.cat !== cat,
        ),
      );
      measureSections();
      spawnSmallRipple(e.clientX, e.clientY, 0.85);
      AudioEngine.chime(523.25);
    }),
  );

  // Copy Chips
  document.querySelectorAll(".copy-chip").forEach((chip) =>
    chip.addEventListener("click", async (e) => {
      const val = chip.dataset.copy;
      try {
        await navigator.clipboard.writeText(val);
        showToast(`COPIED: ${val}`);
      } catch {
        showToast(`CONTACT: ${val}`);
      }
      spawnSmallRipple(e.clientX, e.clientY, 1.0);
      AudioEngine.chime(698.46);
    }),
  );

  const skyCard = document.getElementById("skywheels-info-card");
  if (skyCard)
    skyCard.addEventListener("click", (e) => {
      showToast("SKY WHEELS: INSTAGRAM & FACEBOOK REFERENCES AVAILABLE");
      spawnSmallRipple(e.clientX, e.clientY, 0.9);
    });

  // Sliders
  const rngFold = document.getElementById("rng-fold");
  if (rngFold)
    rngFold.addEventListener("input", (e) => {
      WorldState.foldDensity = parseFloat(e.target.value);
      bgUniforms.uFoldDensity.value = WorldState.foldDensity;
      document.getElementById("lbl-fold").textContent =
        WorldState.foldDensity.toFixed(2);
    });
  const rngVel = document.getElementById("rng-vel");
  if (rngVel)
    rngVel.addEventListener("input", (e) => {
      WorldState.flowVelocity = parseFloat(e.target.value);
      document.getElementById("lbl-vel").textContent =
        WorldState.flowVelocity.toFixed(2);
    });
  const rngBloom = document.getElementById("rng-bloom");
  if (rngBloom)
    rngBloom.addEventListener("input", (e) => {
      const v = parseFloat(e.target.value);
      if (bloomPass) bloomPass.strength = v;
      document.getElementById("lbl-bloom").textContent = v.toFixed(2);
    });

  // Cursor, Touch Ripples & Scroll
  const cDot = document.getElementById("cursor-dot");
  const cRing = document.getElementById("cursor-ring");
  const cText = document.getElementById("cursor-text");
  let rawX = 0,
    rawY = 0,
    dotX = 0,
    dotY = 0,
    ringX = 0,
    ringY = 0;

  function updatePointerNDC(cx, cy) {
    WorldState.mouseNDC.x = (cx / window.innerWidth) * 2 - 1;
    WorldState.mouseNDC.y = -(cy / window.innerHeight) * 2 + 1;
  }

  window.addEventListener("mousemove", (e) => {
    rawX = e.clientX;
    rawY = e.clientY;
    if (!WorldState.cursorInit && cDot && cRing) {
      WorldState.cursorInit = true;
      dotX = ringX = rawX;
      dotY = ringY = rawY;
      cDot.classList.add("visible");
      cRing.classList.add("visible");
    }
    updatePointerNDC(e.clientX, e.clientY);
  });

  window.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches && e.touches[0]) {
        const t = e.touches[0];
        updatePointerNDC(t.clientX, t.clientY);
        if (!e.target.closest("button, input, a"))
          spawnSmallRipple(t.clientX, t.clientY, 1.0);
      }
    },
    { passive: true },
  );

  window.addEventListener(
    "touchmove",
    (e) => {
      if (e.touches && e.touches[0])
        updatePointerNDC(e.touches[0].clientX, e.touches[0].clientY);
    },
    { passive: true },
  );

  window.addEventListener("click", (e) => {
    if (
      e.target.closest(
        "button, input, a, .glass-panel, .skill-tile, .exp-card, .kpi-card, .method-dock, .theme-bar, .rail",
      )
    )
      return;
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

  window.addEventListener(
    "scroll",
    () => {
      WorldState.scrollTargetY = window.scrollY;
    },
    { passive: true },
  );
  WorldState.scrollTargetY = WorldState.scrollSmoothY = window.scrollY;

  window.addEventListener("resize", () => {
    const w = window.innerWidth,
      h = window.innerHeight,
      aspect = w / h,
      pr = Math.min(window.devicePixelRatio, 2);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    renderer.setPixelRatio(pr);
    bgUniforms.uAspect.value = aspect;
    pUniforms.uAspect.value = aspect;
    pUniforms.uPixelRatio.value = pr;
    if (composer) composer.setSize(w, h);
    if (bloomPass) bloomPass.resolution.set(w, h);
    measureSections();
  });

  const clock = new THREE.Clock();
  let shaderTime = 0;
  const curCamPos = PERSPECTIVES[0].pos.clone();
  const curLookAt = PERSPECTIVES[0].look.clone();

  function damp(c, t, l, dt) {
    return THREE.MathUtils.lerp(c, t, 1 - Math.exp(-l * dt));
  }

  function computeSectionFloat(scrollY) {
    if (sectionTops.length < 2) return 0;
    if (scrollY <= sectionTops[0]) return 0;
    for (let i = 0; i < sectionTops.length - 1; i++) {
      if (scrollY <= sectionTops[i + 1]) {
        return (
          i +
          (scrollY - sectionTops[i]) /
            Math.max(1, sectionTops[i + 1] - sectionTops[i])
        );
      }
    }
    return sectionTops.length - 1;
  }
const radarReadout = document.getElementById('radar-readout');
document.querySelectorAll('[data-radar]').forEach((node) => {
  node.addEventListener('mouseenter', () => {
    if (radarReadout) radarReadout.textContent = node.dataset.radar;
    AudioEngine.chime(587.33);
  });
});

const splineReadout = document.getElementById('spline-readout');
document.querySelectorAll('[data-spline]').forEach((node) => {
  node.addEventListener('mouseenter', () => {
    if (splineReadout) splineReadout.textContent = node.dataset.spline;
    AudioEngine.chime(659.25);
  });
});
  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    shaderTime += dt * WorldState.flowVelocity;

    if (WorldState.cursorInit && cDot && cRing) {
      dotX = damp(dotX, rawX, 24, dt);
      dotY = damp(dotY, rawY, 24, dt);
      ringX = damp(ringX, rawX, 10, dt);
      ringY = damp(ringY, rawY, 10, dt);
      cDot.style.transform = `translate(${dotX}px, ${dotY}px) translate(-50%, -50%)`;
      cRing.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
    }
    const scrollProgEl = document.getElementById('scroll-progress');
if (scrollProgEl) {
  const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  scrollProgEl.style.width = `${Math.min(100, (WorldState.scrollSmoothY / maxS) * 100)}%`;
}

    WorldState.scrollSmoothY = damp(
      WorldState.scrollSmoothY,
      WorldState.scrollTargetY,
      6.5,
      dt,
    );
    const secFloat = computeSectionFloat(WorldState.scrollSmoothY);
    const secIdx = Math.min(5, Math.round(secFloat));
    railBtns.forEach((btn, idx) =>
      btn.classList.toggle("active", idx === secIdx),
    );

    const desiredThemeKey =
      WorldState.themeLock || AUTO_THEME_BY_SEC[secIdx] || defaultThemeKey;
    if (WorldState.activeThemeKey !== desiredThemeKey) {
      WorldState.activeThemeKey = desiredThemeKey;
      const tData = THEMES[desiredThemeKey];
      applyCSSAccent(tData.accentHex, tData.accentGlow);
      if (!WorldState.themeLock && dimReadout)
        dimReadout.textContent = `SYNC // ${tData.label}`;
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
    pUniforms.uPetalAmount.value = damp(
      pUniforms.uPetalAmount.value,
      targetTheme.petalAmount,
      3.5,
      dt,
    );

    const mRate = 4.5;
    pUniforms.uDriftMix.value = damp(
      pUniforms.uDriftMix.value,
      WorldState.methodology === "drift" ? 1.0 : 0.0,
      mRate,
      dt,
    );
    pUniforms.uRippleMix.value = damp(
      pUniforms.uRippleMix.value,
      WorldState.methodology === "ripple" ? 1.0 : 0.0,
      mRate,
      dt,
    );
    pUniforms.uAuroraMix.value = damp(
      pUniforms.uAuroraMix.value,
      WorldState.methodology === "aurora" ? 1.0 : 0.0,
      mRate,
      dt,
    );
    bgUniforms.uRippleMix.value = pUniforms.uRippleMix.value;
    bgUniforms.uAuroraMix.value = pUniforms.uAuroraMix.value;

    if (WorldState.entranceActive) {
      WorldState.entranceProg += dt * 0.72;
      if (WorldState.entranceProg >= 1.0) {
        WorldState.entranceActive = false;
        WorldState.entranceProg = 0;
        WorldState.entranceStr = 0;
      } else {
        WorldState.entranceStr = Math.sin(WorldState.entranceProg * Math.PI);
      }
    }
    bgUniforms.uEntranceProg.value = pUniforms.uEntranceProg.value =
      WorldState.entranceProg;
    bgUniforms.uEntranceStr.value = pUniforms.uEntranceStr.value =
      WorldState.entranceStr;

    for (let i = 0; i < MAX_RIPPLES; i++) {
      if (smallRipples[i].w > 0.01) {
        smallRipples[i].z += dt;
        if (smallRipples[i].z >= 1.2) smallRipples[i].w = 0.0;
      }
    }

    WorldState.mouseSmooth.x = damp(
      WorldState.mouseSmooth.x,
      WorldState.mouseNDC.x,
      8.0,
      dt,
    );
    WorldState.mouseSmooth.y = damp(
      WorldState.mouseSmooth.y,
      WorldState.mouseNDC.y,
      8.0,
      dt,
    );
    bgUniforms.uMouse.value.copy(WorldState.mouseSmooth);
    pUniforms.uMouse.value.copy(WorldState.mouseSmooth);
    bgUniforms.uTime.value = pUniforms.uTime.value = shaderTime;

    const i0 = Math.min(PERSPECTIVES.length - 2, Math.floor(secFloat));
    const i1 = i0 + 1;
    const f = THREE.MathUtils.clamp(secFloat - i0, 0, 1);
    const targetCamPos = new THREE.Vector3().lerpVectors(
      PERSPECTIVES[i0].pos,
      PERSPECTIVES[i1].pos,
      f,
    );
    const targetLook = new THREE.Vector3().lerpVectors(
      PERSPECTIVES[i0].look,
      PERSPECTIVES[i1].look,
      f,
    );
    const targetFov = THREE.MathUtils.lerp(
      PERSPECTIVES[i0].fov,
      PERSPECTIVES[i1].fov,
      f,
    );

    curCamPos.x = damp(
      curCamPos.x,
      targetCamPos.x + WorldState.mouseSmooth.x * 0.45,
      5.0,
      dt,
    );
    curCamPos.y = damp(
      curCamPos.y,
      targetCamPos.y + WorldState.mouseSmooth.y * 0.28,
      5.0,
      dt,
    );
    curCamPos.z = damp(curCamPos.z, targetCamPos.z, 5.0, dt);
    camera.position.copy(curCamPos);

    curLookAt.lerp(targetLook, 1 - Math.exp(-5.0 * dt));
    camera.lookAt(curLookAt);
    if (Math.abs(camera.fov - targetFov) > 0.05) {
      camera.fov = damp(camera.fov, targetFov, 5.0, dt);
      camera.updateProjectionMatrix();
    }

    if (composer) composer.render();
    else renderer.render(scene, camera);
  }
  // Smooth Circular Velvet Page Transitions
  const curtain = document.createElement('div');
  curtain.className = 'page-curtain';
  curtain.setAttribute('data-label', 'TRANSITIONING');
  document.body.appendChild(curtain);

  let isLeaving = false;

  // Reset transition if user presses browser Back/Forward button
  window.addEventListener('pageshow', () => {
    isLeaving = false;
    document.body.classList.remove('page-leaving');
    curtain.classList.remove('active');
  });

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href]');
    if (!link || isLeaving) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;

    const rawHref = link.getAttribute('href');
    if (
      !rawHref ||
      rawHref.startsWith('#') ||
      rawHref.startsWith('mailto:') ||
      rawHref.startsWith('tel:') ||
      link.target === '_blank' ||
      (/^https?:\/\//i.test(rawHref) && !rawHref.startsWith(window.location.origin))
    ) {
      return;
    }

    e.preventDefault();
    isLeaving = true;

    const tx = `${e.clientX || window.innerWidth * 0.5}px`;
    const ty = `${e.clientY || window.innerHeight * 0.5}px`;
    curtain.style.setProperty('--tx', tx);
    curtain.style.setProperty('--ty', ty);

    const labelText = (link.textContent || 'DIMENSION').replace(/[←→↗]/g, '').trim().toUpperCase();
    curtain.setAttribute('data-label', `ENTERING // ${labelText}`);

    spawnSmallRipple(e.clientX || window.innerWidth * 0.5, e.clientY || window.innerHeight * 0.5, 1.25);
    AudioEngine.chime(587.33);

    document.body.classList.add('page-leaving');
    requestAnimationFrame(() => curtain.classList.add('active'));

    setTimeout(() => {
      window.location.href = link.href;
    }, 560);
  });
  // Live Scroll-Triggered Chart Drawing & Staggered Card Reveals
  const splineLine = document.querySelector('.spline-line');
  if (splineLine && splineLine.getTotalLength) {
    const len = splineLine.getTotalLength();
    splineLine.style.strokeDasharray = len;
    splineLine.style.strokeDashoffset = len;
  }

  const barFills = document.querySelectorAll('.bar-fill');
  barFills.forEach((b) => { b.style.transform = 'scaleX(0)'; });

  const revealTargets = document.querySelectorAll('.kpi-card, .exp-card, .skill-tile, .profile-link-card, .glass-panel');
  revealTargets.forEach((el) => el.classList.add('reveal-item'));

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in-view');

        if (entry.target.contains(splineLine) && splineLine) {
          splineLine.style.transition = 'stroke-dashoffset 1.4s cubic-bezier(0.16, 1, 0.3, 1)';
          splineLine.style.strokeDashoffset = '0';
        }
        entry.target.querySelectorAll('.bar-fill').forEach((b) => {
          b.style.transform = 'scaleX(1)';
        });
        io.unobserve(entry.target);
      });
    }, { threshold: 0.08 });

    revealTargets.forEach((el) => io.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('in-view'));
    if (splineLine) splineLine.style.strokeDashoffset = '0';
    barFills.forEach((b) => { b.style.transform = 'scaleX(1)'; });
  }
  animate();
})();
