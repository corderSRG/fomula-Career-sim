// ========== 統合3Dワールドエンジン（world3d.js / Three.js r160） ==========
// ガレージ・プロローグ・開発ツリー進化・4コース12台の3Dレース・表彰台を1つのWebGLで描画
(() => {
  if (typeof THREE === "undefined") {
    console.warn("Three.js が読み込まれていません。world3d.js をスキップします。");
    return;
  }

  // 旧 canvas があれば非表示にして専用キャンバスを作成
  const oldCanvas = document.getElementById("garage-canvas");
  if (oldCanvas) oldCanvas.style.display = "none";

  let canvas = document.getElementById("world3d-canvas");
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.id = "world3d-canvas";
    document.body.prepend(canvas);
  }

  // カート／フォーミュラ切替ボタン用の補助スタイル（既存CSSの編集不要）
  if (!document.getElementById("world3d-ext-styles")) {
    const w3dExtStyle = document.createElement("style");
    w3dExtStyle.id = "world3d-ext-styles";
    w3dExtStyle.textContent = `
      .w3d-hud { flex-wrap: wrap; }
      .w3d-hud-sep { width: 1px; height: 18px; background: rgba(148, 163, 184, 0.35); margin: 0 4px; align-self: center; }
      .w3d-hud-btn.is-kart.is-active { background: #d97706; border-color: #fbbf24; color: #ffffff; }
      .w3d-hud-btn.is-formula.is-active { background: #0284c7; border-color: #38bdf8; color: #ffffff; }
    `;
    document.head.appendChild(w3dExtStyle);
  }

  // ---------- レンダラー ----------
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.2, 650);
  const UP = new THREE.Vector3(0, 1, 0);

  // ---------- 共通プロシージャルテクスチャ ----------
  function makeContactShadowTexture() {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 256;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(64, 128, 12, 64, 128, 62);
    g.addColorStop(0, "rgba(0,0,0,0.68)");
    g.addColorStop(0.65, "rgba(0,0,0,0.28)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeAsphaltTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#232833";
    ctx.fillRect(0, 0, 256, 256);

    // 細かいアスファルト粒
    for (let i = 0; i < 4200; i++) {
      const v = 28 + Math.floor(Math.random() * 34);
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
    }
    // 中央のラバーライン（少し濃い走行跡）
    const rg = ctx.createLinearGradient(0, 0, 256, 0);
    rg.addColorStop(0, "rgba(10,12,18,0)");
    rg.addColorStop(0.32, "rgba(10,12,18,0.28)");
    rg.addColorStop(0.5, "rgba(10,12,18,0.34)");
    rg.addColorStop(0.68, "rgba(10,12,18,0.28)");
    rg.addColorStop(1, "rgba(10,12,18,0)");
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, 256, 256);

    // 両端の白線
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(10, 0, 7, 256);
    ctx.fillRect(239, 0, 7, 256);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 38);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeKerbTexture(c1, c2) {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 128;
    const ctx = c.getContext("2d");
    ctx.fillStyle = c1;
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = c2;
    ctx.fillRect(0, 64, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 80);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeCheckerTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 64;
    const ctx = c.getContext("2d");
    const size = 16;
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? "#f8fafc" : "#0f172a";
        ctx.fillRect(x * size, y * size, size, size);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeBuildingWindowTexture(tintHex) {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#0b1120";
    ctx.fillRect(0, 0, 128, 256);
    for (let y = 8; y < 248; y += 16) {
      for (let x = 8; x < 120; x += 18) {
        if (Math.random() < 0.56) {
          ctx.fillStyle = Math.random() < 0.25 ? tintHex : "#fde68a";
          ctx.globalAlpha = 0.45 + Math.random() * 0.55;
          ctx.fillRect(x, y, 10, 9);
        }
      }
    }
    ctx.globalAlpha = 1;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeTurnTableTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#0c1322";
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = "rgba(56,189,248,0.45)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(256, 256, 232, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(239,68,68,0.5)";
    ctx.lineWidth = 3;
    ctx.setLineDash([28, 20]);
    ctx.beginPath();
    ctx.arc(256, 256, 200, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // 角度目盛り
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      const r1 = i % 4 === 0 ? 170 : 182;
      const r2 = 192;
      ctx.strokeStyle = i % 4 === 0 ? "rgba(224,242,254,0.65)" : "rgba(148,163,184,0.3)";
      ctx.lineWidth = i % 4 === 0 ? 3 : 1.5;
      ctx.beginPath();
      ctx.moveTo(256 + Math.cos(a) * r1, 256 + Math.sin(a) * r1);
      ctx.lineTo(256 + Math.cos(a) * r2, 256 + Math.sin(a) * r2);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // ライブ更新するテレメトリモニター用キャンバス
  const teleCanvas = document.createElement("canvas");
  teleCanvas.width = 512;
  teleCanvas.height = 256;
  const teleCtx = teleCanvas.getContext("2d");
  const teleTex = new THREE.CanvasTexture(teleCanvas);
  teleTex.colorSpace = THREE.SRGBColorSpace;

  function updateTelemetryScreen(time) {
    const ctx = teleCtx;
    ctx.fillStyle = "#06101f";
    ctx.fillRect(0, 0, 512, 256);

    ctx.strokeStyle = "rgba(56,189,248,0.16)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= 512; x += 32) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke();
    }
    for (let y = 0; y <= 256; y += 32) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
    }

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 18px monospace";
    ctx.fillText("LIVE TELEMETRY // AERO & POWER", 18, 28);

    // 速度波形
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x < 512; x += 4) {
      const y = 100 + Math.sin(x * 0.03 + time * 3.1) * 28 + Math.sin(x * 0.08 - time * 2.0) * 12;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // RPM 波形
    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 0; x < 512; x += 4) {
      const y = 175 + Math.cos(x * 0.045 + time * 4.4) * 22;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // バーインジケーター
    for (let i = 0; i < 8; i++) {
      const h = 14 + Math.abs(Math.sin(time * 2.4 + i * 0.8)) * 28;
      ctx.fillStyle = i > 5 ? "#ef4444" : "#22d3ee";
      ctx.fillRect(20 + i * 58, 240 - h, 42, h);
    }
    teleTex.needsUpdate = true;
  }

// ========== ピットガレージ強化用プロシージャルテクスチャ ==========
  function makeFloorTileTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#111927";
    ctx.fillRect(0, 0, 256, 256);

    const step = 64;
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? "#141e30" : "#0f1726";
        ctx.fillRect(x * step + 2, y * step + 2, step - 4, step - 4);
      }
    }
    ctx.strokeStyle = "rgba(148,163,184,0.16)";
    ctx.lineWidth = 2;
    for (let i = 0; i <= 256; i += step) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
    }
    for (let i = 0; i < 600; i++) {
      ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.018)" : "rgba(0,0,0,0.06)";
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(16, 16);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeHazardLineTexture() {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 32;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#eab308";
    ctx.fillRect(0, 0, 128, 32);
    ctx.fillStyle = "#111827";
    for (let x = -32; x < 160; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 16, 0);
      ctx.lineTo(x + 4, 32);
      ctx.lineTo(x - 12, 32);
      ctx.closePath();
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.repeat.set(10, 1);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeGarageBannerTexture() {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 128;
    const ctx = c.getContext("2d");
    const bg = ctx.createLinearGradient(0, 0, 1024, 0);
    bg.addColorStop(0, "#0b1220");
    bg.addColorStop(0.5, "#111c33");
    bg.addColorStop(1, "#0b1220");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1024, 128);

    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(0, 0, 1024, 8);
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(0, 120, 1024, 8);
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i === 0 ? "#ef4444" : i === 1 ? "#f8fafc" : "#38bdf8";
      ctx.beginPath();
      ctx.moveTo(46 + i * 26, 118);
      ctx.lineTo(66 + i * 26, 10);
      ctx.lineTo(84 + i * 26, 10);
      ctx.lineTo(64 + i * 26, 118);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 48px sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillText("MINATO RACING", 150, 62);
    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 24px monospace";
    ctx.textAlign = "right";
    ctx.fillText("BAY 01  //  RACE ENGINEERING", 982, 64);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeSetupBoardTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 384;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#f1f5f9";
    ctx.fillRect(0, 0, 512, 384);

    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, 512, 46);
    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 22px monospace";
    ctx.fillText("SETUP & STRATEGY MEMO", 18, 30);

    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(75, 110);
    ctx.lineTo(220, 110);
    ctx.quadraticCurveTo(265, 110, 260, 155);
    ctx.quadraticCurveTo(250, 210, 180, 210);
    ctx.quadraticCurveTo(130, 180, 95, 220);
    ctx.quadraticCurveTo(50, 220, 55, 145);
    ctx.closePath();
    ctx.stroke();

    ctx.fillStyle = "#ef4444";
    [[252, 130], [190, 208], [62, 135]].forEach(([x, y]) => {
      ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
    });

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 18px monospace";
    ctx.fillText("TIRE PLAN", 300, 96);
    ctx.fillStyle = "#334155";
    ctx.font = "16px monospace";
    ctx.fillText("START : SOFT / MED", 300, 128);
    ctx.fillText("RAIN  : INTER", 300, 156);
    ctx.fillText("HEAVY : FULL WET", 300, 184);
    ctx.fillStyle = "#0284c7";
    ctx.fillText("TEMP  : TRACK 28C", 300, 228);
    ctx.fillText("WIND  : 2.4 m/s E", 300, 256);

    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(24, 285); ctx.lineTo(488, 285); ctx.stroke();
    ctx.fillStyle = "#ef4444";
    ctx.font = "bold 18px monospace";
    ctx.fillText("CHECK: PRESSURE / BRAKE BALANCE / RADIO", 28, 326);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makePitBoardTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 512;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#090d16";
    ctx.fillRect(0, 0, 256, 512);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 240, 496);

    const slots = [
      { y: 26, h: 136, bg: "#0f172a", fg: "#facc15", text: "BOX" },
      { y: 184, h: 144, bg: "#111827", fg: "#f8fafc", text: "P1" },
      { y: 350, h: 134, bg: "#0f172a", fg: "#4ade80", text: "+0.4" },
    ];
    slots.forEach((s) => {
      ctx.fillStyle = s.bg;
      ctx.fillRect(22, s.y, 212, s.h);
      ctx.fillStyle = s.fg;
      ctx.font = "bold 76px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(s.text, 128, s.y + s.h / 2 + 4);
    });

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const radarCanvas = document.createElement("canvas");
  radarCanvas.width = 384;
  radarCanvas.height = 256;
  const radarCtx = radarCanvas.getContext("2d");
  const radarTex = new THREE.CanvasTexture(radarCanvas);
  radarTex.colorSpace = THREE.SRGBColorSpace;

  function updateRadarScreen(time, isWetMode = false) {
    const ctx = radarCtx;
    ctx.fillStyle = "#040d1b";
    ctx.fillRect(0, 0, 384, 256);

    const cx = 192;
    const cy = 136;
    ctx.strokeStyle = "rgba(56,189,248,0.22)";
    ctx.lineWidth = 1.5;
    [36, 72, 108, 144].forEach((r) => {
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    });
    ctx.beginPath(); ctx.moveTo(20, cy); ctx.lineTo(364, cy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, 38); ctx.lineTo(cx, 238); ctx.stroke();

    const cloudCount = isWetMode ? 6 : 3;
    for (let i = 0; i < cloudCount; i++) {
      const px = ((i * 86 + time * (isWetMode ? 24 : 10)) % 360) + 12;
      const py = 74 + Math.sin(time * 0.4 + i * 1.9) * 52 + (i % 2) * 32;
      const rad = isWetMode ? 36 + (i % 3) * 14 : 22 + (i % 2) * 10;
      const g = ctx.createRadialGradient(px, py, 4, px, py, rad);
      if (isWetMode) {
        g.addColorStop(0, "rgba(250,204,21,0.75)");
        g.addColorStop(0.45, "rgba(56,189,248,0.58)");
        g.addColorStop(1, "rgba(14,165,233,0)");
      } else {
        g.addColorStop(0, "rgba(56,189,248,0.45)");
        g.addColorStop(1, "rgba(14,165,233,0)");
      }
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(px, py, rad, 0, Math.PI * 2); ctx.fill();
    }

    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 42, 24, -0.15, 0, Math.PI * 2);
    ctx.stroke();

    const ang = (time * 1.35) % (Math.PI * 2);
    ctx.strokeStyle = isWetMode ? "#38bdf8" : "#22d3ee";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(ang) * 116, cy + Math.sin(ang) * 116);
    ctx.stroke();

    ctx.fillStyle = isWetMode ? "#7dd3fc" : "#38bdf8";
    ctx.font = "bold 16px monospace";
    ctx.fillText(isWetMode ? "WX RADAR // RAIN ALERT" : "WX RADAR // CLEAR SKY", 14, 24);
    ctx.fillStyle = isWetMode ? "#facc15" : "#4ade80";
    ctx.font = "bold 14px monospace";
    ctx.fillText(isWetMode ? "PRECIP: 78%  TRACK: WET" : "PRECIP: 12%  TRACK: DRY", 14, 244);

    radarTex.needsUpdate = true;
  }

  const contactShadowTex = makeContactShadowTexture();
  const tireStripeColors = {
    soft:   0xef4444,
    medium: 0xeab308,
    hard:   0xf1f5f9,
    inter:  0x22c55e,
    wet:    0x3b82f6,
  };

  // ---------- フォーミュラカー生成（ノーズは +Z 向き） ----------
  function buildFormulaCar(primaryHex, accentHex, opts = {}) {
    const isPlayer = Boolean(opts.isPlayer);
    const root = new THREE.Group();

    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: primaryHex,
      metalness: 0.42,
      roughness: 0.22,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: accentHex,
      metalness: 0.35,
      roughness: 0.28,
    });
    const carbonMat = new THREE.MeshStandardMaterial({
      color: 0x161b26,
      metalness: 0.25,
      roughness: 0.55,
    });
    const metalMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.85,
      roughness: 0.2,
    });
    const tireMat = new THREE.MeshStandardMaterial({
      color: 0x14161a,
      roughness: 0.86,
      metalness: 0.05,
    });
    const stripeMat = new THREE.MeshBasicMaterial({ color: tireStripeColors.medium });
    const glowCyanMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.8,
      roughness: 0.2,
    });
    const glowHotMat = new THREE.MeshStandardMaterial({
      color: 0xff6b35,
      emissive: 0xff4d00,
      emissiveIntensity: 2.0,
      roughness: 0.2,
    });

    // 接触影（浮いて見えないように）
    const sh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.8, 5.9),
      new THREE.MeshBasicMaterial({ map: contactShadowTex, transparent: true, depthWrite: false })
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.02;
    root.add(sh);

    // 車体ベースグループ（コーナーでわずかにロール）
    const bodyGroup = new THREE.Group();
    bodyGroup.position.y = 0.28;
    root.add(bodyGroup);

    // カーボンフロア板
    const floor = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.07, 3.6), carbonMat);
    floor.position.set(0, -0.02, -0.25);
    floor.castShadow = isPlayer;
    floor.receiveShadow = true;
    bodyGroup.add(floor);

    // モノコック中央ボディ
    const tub = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.42, 2.25), bodyMat);
    tub.position.set(0, 0.22, 0.12);
    tub.castShadow = isPlayer;
    bodyGroup.add(tub);

    // ノーズコーン（+Zへ細く伸びる）
    const nose = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.36, 1.85, 8), bodyMat);
    nose.rotation.x = Math.PI / 2;
    nose.scale.set(1.15, 1, 0.56);
    nose.position.set(0, 0.14, 1.65);
    nose.castShadow = isPlayer;
    bodyGroup.add(nose);

    const noseTip = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.4), accentMat);
    noseTip.position.set(0, 0.08, 2.48);
    bodyGroup.add(noseTip);

    // サイドポッド（左右）
    [-1, 1].forEach((side) => {
      const pod = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.36, 1.8), bodyMat);
      pod.position.set(side * 0.56, 0.18, -0.35);
      pod.rotation.y = side * -0.06;
      pod.castShadow = isPlayer;
      bodyGroup.add(pod);

      // 吸気口（ダーク）
      const inlet = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.2, 0.08), carbonMat);
      inlet.position.set(side * 0.56, 0.22, 0.55);
      bodyGroup.add(inlet);

      // サイドアクセントライン
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.07, 1.45), accentMat);
      line.position.set(side * 0.79, 0.24, -0.35);
      bodyGroup.add(line);
    });

    // エンジンカバー＆シャークフィン
    const engineCover = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.48, 1.55), bodyMat);
    engineCover.position.set(0, 0.36, -0.95);
    engineCover.castShadow = isPlayer;
    bodyGroup.add(engineCover);

    const sharkFin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.36, 1.3), accentMat);
    sharkFin.position.set(0, 0.56, -1.25);
    bodyGroup.add(sharkFin);

    // エアボックス吸気口（ドライバー頭上）
    const airbox = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.52), bodyMat);
    airbox.position.set(0, 0.58, -0.35);
    bodyGroup.add(airbox);
    const airHole = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.08), carbonMat);
    airHole.position.set(0, 0.59, -0.08);
    bodyGroup.add(airHole);

    // コクピット・ドライバーヘルメット・バイザー
    const cockpitPit = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.72), carbonMat);
    cockpitPit.position.set(0, 0.41, 0.18);
    bodyGroup.add(cockpitPit);

    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 14, 12),
      new THREE.MeshPhysicalMaterial({
        color: isPlayer ? 0xf8fafc : accentHex,
        metalness: 0.3,
        roughness: 0.15,
        clearcoat: 1,
      })
    );
    helmet.position.set(0, 0.52, 0.12);
    bodyGroup.add(helmet);

    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.07, 0.12),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, metalness: 0.9, roughness: 0.1 })
    );
    visor.position.set(0, 0.54, 0.24);
    bodyGroup.add(visor);

    // Halo（安全アーチ）
    const haloCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.24, 0.46, -0.06),
      new THREE.Vector3(-0.22, 0.58, 0.28),
      new THREE.Vector3(0, 0.62, 0.44),
      new THREE.Vector3(0.22, 0.58, 0.28),
      new THREE.Vector3(0.24, 0.46, -0.06),
    ]);
    const halo = new THREE.Mesh(new THREE.TubeGeometry(haloCurve, 18, 0.032, 8, false), carbonMat);
    bodyGroup.add(halo);
    const haloPost = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.07), carbonMat);
    haloPost.position.set(0, 0.5, 0.44);
    haloPost.rotation.x = -0.35;
    bodyGroup.add(haloPost);

    // 基本フロントウイング
    const fwGroup = new THREE.Group();
    const fwBase = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.06, 0.44), carbonMat);
    fwBase.position.set(0, 0.02, 2.38);
    const fwFlap = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.06, 0.24), accentMat);
    fwFlap.position.set(0, 0.09, 2.26);
    fwFlap.rotation.x = 0.28;
    fwGroup.add(fwBase, fwFlap);
    [-0.97, 0.97].forEach((x) => {
      const ep = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.48), bodyMat);
      ep.position.set(x, 0.1, 2.35);
      fwGroup.add(ep);
    });
    bodyGroup.add(fwGroup);

    // 基本リアウイング
    const rwGroup = new THREE.Group();
    const rwPillar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.55, 0.26), carbonMat);
    rwPillar.position.set(0, 0.36, -2.05);
    const rwMain = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.07, 0.38), bodyMat);
    rwMain.position.set(0, 0.68, -2.14);
    rwMain.rotation.x = 0.18;
    const rwTop = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.06, 0.24), accentMat);
    rwTop.position.set(0, 0.84, -2.24);
    rwTop.rotation.x = 0.35;
    rwGroup.add(rwPillar, rwMain, rwTop);
    [-0.6, 0.6].forEach((x) => {
      const ep = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.52, 0.56), accentMat);
      ep.position.set(x, 0.64, -2.18);
      rwGroup.add(ep);
    });
    bodyGroup.add(rwGroup);

    // サスペンションアーム（前後左右）
    const addArm = (x, y, z, len, rotY) => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(len, 0.035, 0.065), carbonMat);
      arm.position.set(x, y, z);
      arm.rotation.y = rotY;
      bodyGroup.add(arm);
    };
    [-1, 1].forEach((s) => {
      addArm(s * 0.54, 0.14, 1.48, 0.72, s * -0.18);
      addArm(s * 0.54, 0.03, 1.38, 0.72, s * -0.05);
      addArm(s * 0.56, 0.18, -1.48, 0.68, s * 0.16);
      addArm(s * 0.56, 0.04, -1.36, 0.68, s * 0.04);
    });

    // リアレインライト（雨の日に点滅！）
    const rainLightMat = new THREE.MeshStandardMaterial({
      color: 0xff2222,
      emissive: 0xff0000,
      emissiveIntensity: 0.4,
    });
    const rainLight = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.2, 0.08), rainLightMat);
    rainLight.position.set(0, 0.18, -2.28);
    bodyGroup.add(rainLight);

    // エキゾーストブースト炎（プッシュ / FLアタック用）
    const flameMat = new THREE.MeshBasicMaterial({
      color: 0xff7b00,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.45, 10), flameMat);
    flame.rotation.x = -Math.PI / 2;
    flame.position.set(0, 0.28, -2.95);
    bodyGroup.add(flame);

    // ========== 開発ツリーで見た目が増えるアップグレードパーツ ==========
    const upgrades = {
      aero1: new THREE.Group(),
      aero2: new THREE.Group(),
      aero3: new THREE.Group(),
      pwr:   new THREE.Group(),
      rel:   new THREE.Group(),
    };

    // aero_1: 大型フロントウイング翼端板＋カナード＋青いリップ
    const fwGlow = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.04, 0.07), glowCyanMat);
    fwGlow.position.set(0, 0.15, 2.26);
    upgrades.aero1.add(fwGlow);
    [-1.08, 1.08].forEach((x) => {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.56), accentMat);
      blade.position.set(x, 0.16, 2.38);
      const dive = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.32), glowCyanMat);
      dive.position.set(x * 0.96, 0.26, 2.35);
      dive.rotation.z = x > 0 ? 0.35 : -0.35;
      upgrades.aero1.add(blade, dive);
    });

    // aero_2: 強化リアウイング＆サイドカナード
    const rwEdge = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.045, 0.12), glowCyanMat);
    rwEdge.position.set(0, 0.93, -2.28);
    upgrades.aero2.add(rwEdge);
    [-0.68, 0.68].forEach((x) => {
      const wingExt = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.62, 0.66), bodyMat);
      wingExt.position.set(x, 0.72, -2.22);
      const barge = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.28, 0.48), accentMat);
      barge.position.set(x * 1.15, 0.18, 0.66);
      upgrades.aero2.add(wingExt, barge);
    });

    // aero_3: レインダウンフォース（発光フロアエッジ＆強化ディフューザー）
    [-0.84, 0.84].forEach((x) => {
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 3.2), glowCyanMat);
      skirt.position.set(x, -0.02, -0.25);
      upgrades.aero3.add(skirt);
    });
    for (let i = -2; i <= 2; i++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.2, 0.5), glowCyanMat);
      fin.position.set(i * 0.24, 0.06, -2.05);
      upgrades.aero3.add(fin);
    }

    // pwr_1〜3: 大型インテーク＆光るツインエキゾースト
    const megaIntake = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.2, 0.75), glowHotMat);
    megaIntake.position.set(0, 0.78, -0.58);
    upgrades.pwr.add(megaIntake);
    [-0.18, 0.18].forEach((x) => {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.42, 10), metalMat);
      pipe.rotation.x = Math.PI / 2;
      pipe.position.set(x, 0.3, -2.14);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.018, 8, 12), glowHotMat);
      ring.position.set(x, 0.3, -2.35);
      upgrades.pwr.add(pipe, ring);
    });

    // rel_1〜3: サイド冷却ルーバー＆グリーンLEDステータス
    const greenGlow = new THREE.MeshStandardMaterial({
      color: 0x4ade80,
      emissive: 0x22c55e,
      emissiveIntensity: 1.7,
    });
    [-0.81, 0.81].forEach((x) => {
      for (let i = 0; i < 4; i++) {
        const louver = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.18), greenGlow);
        louver.position.set(x, 0.35, -0.25 - i * 0.26);
        upgrades.rel.add(louver);
      }
    });

    Object.values(upgrades).forEach((g) => {
      g.visible = false;
      bodyGroup.add(g);
    });

    // 4本のタイヤ（外径と幅を前後で変える）
    const wheels = [];
    const wheelPositions = [
      { x: -0.92, y: 0.36, z: 1.44, r: 0.35, w: 0.34, front: true },
      { x:  0.92, y: 0.36, z: 1.44, r: 0.35, w: 0.34, front: true },
      { x: -0.96, y: 0.39, z: -1.42, r: 0.38, w: 0.44, front: false },
      { x:  0.96, y: 0.39, z: -1.42, r: 0.38, w: 0.44, front: false },
    ];
    wheelPositions.forEach((wp) => {
      const steerPivot = new THREE.Group();
      steerPivot.position.set(wp.x, wp.y, wp.z);

      const spinGroup = new THREE.Group();
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(wp.r, wp.r, wp.w, 20), tireMat);
      tire.rotation.z = Math.PI / 2;
      tire.castShadow = isPlayer;
      spinGroup.add(tire);

      const rim = new THREE.Mesh(new THREE.CylinderGeometry(wp.r * 0.56, wp.r * 0.56, wp.w + 0.02, 12), metalMat);
      rim.rotation.z = Math.PI / 2;
      spinGroup.add(rim);

      const stripe = new THREE.Mesh(new THREE.TorusGeometry(wp.r * 0.78, 0.024, 6, 22), stripeMat);
      stripe.rotation.y = Math.PI / 2;
      stripe.position.x = wp.x > 0 ? wp.w / 2 + 0.008 : -wp.w / 2 - 0.008;
      spinGroup.add(stripe);

      steerPivot.add(spinGroup);
      root.add(steerPivot);
      wheels.push({ steerPivot, spinGroup, front: wp.front });
    });

    return {
      root,
      bodyGroup,
      wheels,
      stripeMat,
      rainLightMat,
      flame,
      flameMat,
      upgrades,
      setTireCompound(key) {
        stripeMat.color.setHex(tireStripeColors[key] || 0xeab308);
      },
      applyUpgrades(unlockedSet) {
        upgrades.aero1.visible = unlockedSet.has("aero_1");
        upgrades.aero2.visible = unlockedSet.has("aero_2");
        upgrades.aero3.visible = unlockedSet.has("aero_3");
        upgrades.pwr.visible = unlockedSet.has("pwr_1") || unlockedSet.has("pwr_2") || unlockedSet.has("pwr_3");
        upgrades.rel.visible = unlockedSet.has("rel_1") || unlockedSet.has("rel_2") || unlockedSet.has("rel_3");
      },
    };
  }

  // セーフティカー（回転灯つきスポーツクーペ風）
  function buildSafetyCar() {
    const g = new THREE.Group();
    const silverMat = new THREE.MeshPhysicalMaterial({ color: 0xdbeafe, metalness: 0.72, roughness: 0.2, clearcoat: 1 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });

    const base = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.55, 4.4), silverMat);
    base.position.y = 0.45;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.48, 2.0), darkMat);
    cabin.position.set(0, 0.88, -0.2);

    const lightBarMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xf59e0b,
      emissiveIntensity: 2.2,
    });
    const lightBar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 0.28), lightBarMat);
    lightBar.position.set(0, 1.18, -0.1);

    const tailL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.12, 0.08), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    tailL.position.set(-0.6, 0.55, -2.22);
    const tailR = tailL.clone();
    tailR.position.x = 0.6;

    [
      [-0.95, 0.34, 1.3], [0.95, 0.34, 1.3],
      [-0.95, 0.34, -1.3], [0.95, 0.34, -1.3],
    ].forEach(([x, y, z]) => {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.26, 16), darkMat);
      w.rotation.z = Math.PI / 2;
      w.position.set(x, y, z);
      g.add(w);
    });

    g.add(base, cabin, lightBar, tailL, tailR);
    g.visible = false;
    return { root: g, lightBarMat };
  }

  // ---------- シーン①：3D ガレージ / ショールーム / 開発ツリー / 表彰台 ----------
  const garageScene = new THREE.Scene();
  garageScene.background = new THREE.Color(0x070d18);
  garageScene.fog = new THREE.FogExp2(0x070d18, 0.026);

  const gHemi = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.9);
  const gKeyLight = new THREE.SpotLight(0xffffff, 80, 40, Math.PI / 3.4, 0.55, 1.4);
  gKeyLight.position.set(0, 11, 5);
  gKeyLight.castShadow = true;
  gKeyLight.shadow.mapSize.set(1024, 1024);

  const gRimLeft = new THREE.PointLight(0x38bdf8, 18, 22);
  gRimLeft.position.set(-6.5, 3.6, -2.5);
  const gRimRight = new THREE.PointLight(0xef4444, 16, 22);
  gRimRight.position.set(6.5, 3.2, -2);
  const gMorningLight = new THREE.DirectionalLight(0xfb923c, 0);
  gMorningLight.position.set(-10, 8, -12);
  garageScene.add(gHemi, gKeyLight, gRimLeft, gRimRight, gMorningLight);

  // 床＆グリッド＆ターンテーブル
  const gFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 60),
    new THREE.MeshStandardMaterial({
      map: makeFloorTileTexture(),
      roughness: 0.34,
      metalness: 0.48,
    })
  );
  gFloor.rotation.x = -Math.PI / 2;
  gFloor.receiveShadow = true;
  garageScene.add(gFloor);

  const simGrid = new THREE.GridHelper(34, 34, 0x0ea5e9, 0x1e3a5f);
  simGrid.position.y = 0.015;
  simGrid.material.transparent = true;
  simGrid.material.opacity = 0.25;
  garageScene.add(simGrid);

  // ピットボックスの黄黒ハザードライン（ターンテーブル周辺）
  const hazardMat = new THREE.MeshBasicMaterial({ map: makeHazardLineTexture() });
  [
    [0, -4.35, 8.9, 0.22, 0],
    [0,  4.35, 8.9, 0.22, 0],
    [-4.35, 0, 8.9, 0.22, Math.PI / 2],
    [ 4.35, 0, 8.9, 0.22, Math.PI / 2],
  ].forEach(([x, z, w, d, ry]) => {
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(w, d), hazardMat);
    strip.rotation.x = -Math.PI / 2;
    strip.rotation.z = ry;
    strip.position.set(x, 0.012, z);
    garageScene.add(strip);
  });

  const turntable = new THREE.Group();
  const ttDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(3.8, 4.0, 0.14, 48),
    new THREE.MeshStandardMaterial({ map: makeTurnTableTexture(), roughness: 0.22, metalness: 0.55 })
  );
  ttDisc.position.y = 0.07;
  ttDisc.receiveShadow = true;
  turntable.add(ttDisc);

  const ttRingMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 });
  const ttRing = new THREE.Mesh(new THREE.TorusGeometry(3.96, 0.04, 10, 72), ttRingMat);
  ttRing.rotation.x = Math.PI / 2;
  ttRing.position.y = 0.12;
  turntable.add(ttRing);
  garageScene.add(turntable);

  // 開発ツリーの Set → kart_model.js の setUpgrades(flags) 形式へ変換
  function toKartUpgradeFlags(unlockedSet) {
    const s = unlockedSet instanceof Set ? unlockedSet : new Set();
    return {
      aero1: s.has("aero_1"),
      aero2: s.has("aero_2"),
      aero3: s.has("aero_3"),
      pwr:   s.has("pwr_1") || s.has("pwr_2") || s.has("pwr_3"),
      rel:   s.has("rel_1") || s.has("rel_2") || s.has("rel_3"),
    };
  }

  let kartMissingWarned = false;

  // カート（kart_model.js）とフォーミュラカーの切替ラッパー
  function buildHybridVehicle(primaryHex, accentHex, opts = {}) {
    const root = new THREE.Group();
    const formula = buildFormulaCar(primaryHex, accentHex, opts);

    const hasKart =
      window.KartModel && typeof window.KartModel.createJuniorKart === "function";
    if (!hasKart && !kartMissingWarned) {
      kartMissingWarned = true;
      console.warn("kart_model.js が読み込まれていません。フォーミュラで代替します。");
    }

    const kart = hasKart
      ? window.KartModel.createJuniorKart(THREE, primaryHex, accentHex, {
          isPlayer: Boolean(opts.isPlayer),
          hasDriver: opts.hasDriver !== false,
          number: opts.number,
          driverHelmetColor: opts.driverHelmetColor,
          driverStripeColor: opts.driverStripeColor,
          driverVisorColor: opts.driverVisorColor,
          compound: opts.compound || "medium",
          compoundColors: tireStripeColors,
          contactShadowTex,
        })
      : null;

    root.add(formula.root);
    if (kart) {
      kart.root.visible = false;
      root.add(kart.root);
    }

    let activeType = "formula";
    let activeModel = formula;
    let lastTire = opts.compound || "medium";
    let lastUpgrades = new Set();

    return {
      root,
      formula,
      kart,
      get bodyGroup() { return activeModel.bodyGroup; },
      get wheels() { return activeModel.wheels; },
      get rainLightMat() { return activeModel.rainLightMat; },
      get flame() { return activeModel.flame; },
      get flameMat() { return activeModel.flameMat; },
      get driverHead() { return kart && activeType === "kart" ? kart.driverHead : null; },
      getActiveType() { return activeType; },
      setDriverVisible(visible) {
        if (kart) kart.setDriverVisible(visible);
      },
      setVehicleType(type) {
        const next = type === "kart" && kart ? "kart" : "formula";
        if (next === activeType) return false;
        if (activeModel && activeModel.flameMat) activeModel.flameMat.opacity = 0;
        activeType = next;
        formula.root.visible = next === "formula";
        if (kart) kart.root.visible = next === "kart";
        activeModel = next === "kart" ? kart : formula;
        activeModel.setTireCompound(lastTire);
        if (next === "kart") {
          kart.setUpgrades(toKartUpgradeFlags(lastUpgrades));
        } else {
          formula.applyUpgrades(lastUpgrades);
        }
        return true;
      },
      setTireCompound(key) {
        lastTire = key;
        formula.setTireCompound(key);
        if (kart) kart.setTireCompound(key);
      },
      applyUpgrades(unlockedSet) {
        lastUpgrades = unlockedSet instanceof Set ? unlockedSet : new Set();
        formula.applyUpgrades(lastUpgrades);
        if (kart) kart.setUpgrades(toKartUpgradeFlags(lastUpgrades));
      },
    };
  }

  // プレイヤーのヒーロー3Dマシン（カート時は無人表示: hasDriver: false）
  const heroCar = buildHybridVehicle(0xe11d48, 0xf8fafc, {
    isPlayer: true,
    hasDriver: false,
    number: "01",
  });
  heroCar.root.position.y = 0.14;
  turntable.add(heroCar.root);

  // 開発ツリーのパーツ強調ホログラムリング
  const focusRingMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
  });
  const focusRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.04, 10, 32), focusRingMat);
  focusRing.rotation.x = Math.PI / 2;
  turntable.add(focusRing);

  // 共通マテリアル＆LED点滅リスト
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.62, roughness: 0.38 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.55, roughness: 0.45 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.88, roughness: 0.18 });
  const redPaintMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, metalness: 0.4, roughness: 0.32 });
  const rubberMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.88, metalness: 0.04 });
  const stripMat = new THREE.MeshBasicMaterial({ color: 0xbae6fd });
  const pitLedMats = [];
  function makeLedMat(hex) {
    const m = new THREE.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: 1.4 });
    pitLedMats.push(m);
    return m;
  }

  // ガレージの柱・壁面ライト・天井トラス
  [-6.8, 6.8].forEach((x) => {
    [-6, -1.5, 3].forEach((z) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.45, 7.2, 0.45), pillarMat);
      p.position.set(x, 3.6, z);
      garageScene.add(p);
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(0.58, 0.55, 0.58),
        new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.6 })
      );
      base.position.set(x, 0.275, z);
      garageScene.add(base);
    });
    const wallLight = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 12), stripMat);
    wallLight.position.set(x > 0 ? x - 0.25 : x + 0.25, 5.2, -1.5);
    garageScene.add(wallLight);
  });

  // 天井トラス＆ソフトボックス照明バー
  for (let i = -2; i <= 2; i++) {
    const z = i * 2.2 - 0.5;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.1, 0.26), stripMat);
    bar.position.set(0, 6.2, z);
    garageScene.add(bar);

    const truss = new THREE.Mesh(new THREE.BoxGeometry(14.0, 0.18, 0.2), darkMetalMat);
    truss.position.set(0, 6.42, z);
    garageScene.add(truss);
  }

  // 奥のガレージ壁パネル（FrontSideで外側へドラッグしても視界が詰まらない）
  const backWall = new THREE.Mesh(
    new THREE.PlaneGeometry(16.8, 7.2),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.65, metalness: 0.3, side: THREE.FrontSide })
  );
  backWall.position.set(0, 3.6, -8.8);
  garageScene.add(backWall);

  // 奥壁のパネルリブ＆チームカラーライン
  for (let x = -7.2; x <= 7.2; x += 2.4) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.12, 7.0, 0.12), pillarMat);
    rib.position.set(x, 3.5, -8.72);
    garageScene.add(rib);
  }
  const backStripeCyan = new THREE.Mesh(new THREE.BoxGeometry(16.2, 0.1, 0.06), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  backStripeCyan.position.set(0, 1.38, -8.74);
  const backStripeRed = new THREE.Mesh(new THREE.BoxGeometry(16.2, 0.08, 0.06), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
  backStripeRed.position.set(0, 1.26, -8.74);
  garageScene.add(backStripeCyan, backStripeRed);

  // チームバナー（MINATO RACING // BAY 01）
  const bannerTex = makeGarageBannerTexture();
  const pitHeaderBanner = new THREE.Group();
  pitHeaderBanner.position.set(0, 5.45, -8.62);
  const bannerFrame = new THREE.Mesh(new THREE.BoxGeometry(13.8, 1.06, 0.14), darkMetalMat);
  const bannerFace = new THREE.Mesh(
    new THREE.PlaneGeometry(13.6, 0.96),
    new THREE.MeshStandardMaterial({
      map: bannerTex,
      emissive: 0xffffff,
      emissiveMap: bannerTex,
      emissiveIntensity: 0.25,
      roughness: 0.4,
      metalness: 0.2,
    })
  );
  bannerFace.position.z = 0.075;
  pitHeaderBanner.add(bannerFrame, bannerFace);
  garageScene.add(pitHeaderBanner);

  // 奥のライブテレメトリ壁面スクリーン（左寄り）
  const teleGroup = new THREE.Group();
  teleGroup.position.set(-3.4, 2.95, -7.8);
  teleGroup.rotation.y = 0.16;
  const teleFrame = new THREE.Mesh(new THREE.BoxGeometry(6.45, 3.25, 0.18), pillarMat);
  const teleScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(6.2, 3.0),
    new THREE.MeshBasicMaterial({ map: teleTex })
  );
  teleScreen.position.z = 0.1;
  teleGroup.add(teleFrame, teleScreen);
  garageScene.add(teleGroup);

  // 奥の気象レーダースクリーン（右寄り）
  const radarGroup = new THREE.Group();
  radarGroup.position.set(3.0, 2.95, -7.8);
  radarGroup.rotation.y = -0.16;
  const radarFrame = new THREE.Mesh(new THREE.BoxGeometry(4.65, 2.95, 0.18), pillarMat);
  const radarScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 2.7),
    new THREE.MeshBasicMaterial({ map: radarTex })
  );
  radarScreen.position.z = 0.1;
  radarGroup.add(radarFrame, radarScreen);
  garageScene.add(radarGroup);

  // 壁面へのスクリーン固定ステー
  [-5.2, -1.6, 1.5, 4.4].forEach((x) => {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 1.15), darkMetalMat);
    strut.position.set(x, 3.55, -8.35);
    garageScene.add(strut);
    const strutLow = strut.clone();
    strutLow.position.y = 2.35;
    garageScene.add(strutLow);
  });

  // 中央奥：ヘルメット＆グローブ棚 ＋ 立て掛けピットサインボード（BOX / P1 / +0.4）
  const helmetStand = new THREE.Group();
  helmetStand.position.set(0, 0, -7.65);
  const standBase = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.05, 0.65), pillarMat);
  standBase.position.y = 0.525;
  const standTop = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.06, 0.72), darkMetalMat);
  standTop.position.y = 1.08;
  helmetStand.add(standBase, standTop);

  [
    { x: -0.42, col: 0xf8fafc, visor: 0x0ea5e9 },
    { x:  0.18, col: 0xe11d48, visor: 0x111827 },
  ].forEach((h) => {
    const shell = new THREE.Mesh(
      new THREE.SphereGeometry(0.21, 16, 14),
      new THREE.MeshPhysicalMaterial({ color: h.col, metalness: 0.3, roughness: 0.16, clearcoat: 1 })
    );
    shell.position.set(h.x, 1.31, 0.0);
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.09, 0.15),
      new THREE.MeshStandardMaterial({ color: h.visor, metalness: 0.9, roughness: 0.1 })
    );
    visor.position.set(h.x, 1.33, 0.16);
    helmetStand.add(shell, visor);
  });

  const boardTex = makePitBoardTexture();
  const pitBoardGroup = new THREE.Group();
  pitBoardGroup.position.set(0.76, 1.56, -0.08);
  pitBoardGroup.rotation.z = -0.08;
  pitBoardGroup.rotation.x = -0.1;
  const pitBoardFrame = new THREE.Mesh(new THREE.BoxGeometry(0.66, 1.28, 0.05), darkMetalMat);
  const pitBoardFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.60, 1.22),
    new THREE.MeshStandardMaterial({
      map: boardTex,
      emissive: 0xffffff,
      emissiveMap: boardTex,
      emissiveIntensity: 0.22,
      roughness: 0.4,
    })
  );
  pitBoardFace.position.z = 0.028;
  pitBoardGroup.add(pitBoardFrame, pitBoardFace);
  const boardPole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.75, 8), chromeMat);
  boardPole.position.set(0.56, 0.88, -0.12);
  helmetStand.add(pitBoardGroup, boardPole);
  garageScene.add(helmetStand);

  // 右奥：2段スチール製スペアタイヤラック＋タイヤウォーマーLED
  const rackGroup = new THREE.Group();
  rackGroup.position.set(5.55, 0, -5.55);
  rackGroup.rotation.y = -0.45;
  [[-0.95, -0.42], [0.95, -0.42], [-0.95, 0.42], [0.95, 0.42]].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.25, 0.08), darkMetalMat);
    post.position.set(px, 1.125, pz);
    rackGroup.add(post);
  });
  [0.14, 1.14, 2.18].forEach((py) => {
    const railF = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.06, 0.06), pillarMat);
    railF.position.set(0, py, 0.42);
    const railB = railF.clone();
    railB.position.z = -0.42;
    rackGroup.add(railF, railB);
  });
  const rackRows = [
    { y: 0.56, cols: [0xef4444, 0xef4444, 0xeab308, 0xeab308], warmer: false },
    { y: 1.56, cols: [0xf1f5f9, 0x22c55e, 0x3b82f6, 0x3b82f6], warmer: true },
  ];
  rackRows.forEach((row) => {
    row.cols.forEach((col, i) => {
      const tx = -0.66 + i * 0.44;
      const tMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.41, 0.41, 0.34, 18),
        rubberMat
      );
      tMesh.rotation.z = Math.PI / 2;
      tMesh.position.set(tx, row.y, 0);
      rackGroup.add(tMesh);

      const band = new THREE.Mesh(
        new THREE.TorusGeometry(0.412, 0.02, 6, 20),
        new THREE.MeshBasicMaterial({ color: col })
      );
      band.rotation.y = Math.PI / 2;
      band.position.set(tx + 0.11, row.y, 0);
      rackGroup.add(band);

      if (row.warmer) {
        const led = new THREE.Mesh(
          new THREE.BoxGeometry(0.06, 0.05, 0.05),
          makeLedMat(col === 0x3b82f6 ? 0x38bdf8 : 0xf97316)
        );
        led.position.set(tx, row.y + 0.42, 0.38);
        rackGroup.add(led);
      }
    });
  });
  const warmerCtrl = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.2, 0.34), darkMetalMat);
  warmerCtrl.position.set(0, 2.31, 0);
  const warmerDisp = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.09, 0.02), makeLedMat(0x22c55e));
  warmerDisp.position.set(-0.06, 2.32, 0.18);
  rackGroup.add(warmerCtrl, warmerDisp);
  garageScene.add(rackGroup);

  // 右サイド：6段引き出し式ロールキャブ（工具キャビネット＋天板小物）
  const cabinet = new THREE.Group();
  cabinet.position.set(5.65, 0, -2.15);
  cabinet.rotation.y = 0.35;
  const cabBody = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.24, 2.25), redPaintMat);
  cabBody.position.y = 0.72;
  cabBody.castShadow = true;
  cabinet.add(cabBody);
  const cabTop = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.06, 2.32), darkMetalMat);
  cabTop.position.y = 1.36;
  cabinet.add(cabTop);
  [[-0.36, -0.94], [0.36, -0.94], [-0.36, 0.94], [0.36, 0.94]].forEach(([cx, cz]) => {
    const caster = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 12), rubberMat);
    caster.rotation.z = Math.PI / 2;
    caster.position.set(cx, 0.08, cz);
    cabinet.add(caster);
  });
  for (let i = 0; i < 6; i++) {
    const dy = 0.28 + i * 0.175;
    const face = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 0.145, 2.08),
      new THREE.MeshStandardMaterial({ color: 0x991b1b, metalness: 0.45, roughness: 0.35 })
    );
    face.position.set(-0.48, dy, 0);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.025, 1.7), chromeMat);
    handle.position.set(-0.505, dy + 0.04, 0);
    cabinet.add(face, handle);
  }
  const wrenchCase = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.11, 0.56), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 }));
  wrenchCase.position.set(0.08, 1.44, -0.58);
  cabinet.add(wrenchCase);
  [0x38bdf8, 0xfacc15, 0xf8fafc].forEach((col, i) => {
    const can = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 0.22, 12),
      new THREE.MeshStandardMaterial({ color: col, metalness: 0.35, roughness: 0.28 })
    );
    can.position.set(0.16, 1.5, 0.55 + i * 0.13);
    cabinet.add(can);
  });
  const gunBody = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.1), darkMetalMat);
  gunBody.position.set(-0.18, 1.46, 0.1);
  const gunGrip = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.16, 0.07), new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.5 }));
  gunGrip.position.set(-0.14, 1.4, 0.1);
  cabinet.add(gunBody, gunGrip);
  garageScene.add(cabinet);

  // 右奥寄り：エアコンプレッサー
  const compressor = new THREE.Group();
  compressor.position.set(6.1, 0, -3.9);
  const tank = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.92, 16),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.45, roughness: 0.35 })
  );
  tank.rotation.x = Math.PI / 2;
  tank.position.y = 0.38;
  const compHead = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.36), darkMetalMat);
  compHead.position.set(0, 0.72, 0);
  compressor.add(tank, compHead);
  garageScene.add(compressor);

  // 右手前：クイックリフトジャッキ＋ジャッキスタンド（ウマ）2脚
  const jackGroup = new THREE.Group();
  jackGroup.position.set(4.95, 0, 0.85);
  jackGroup.rotation.y = -0.35;
  const jBase = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.06, 0.52), chromeMat);
  jBase.position.y = 0.09;
  const jHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.25, 10), redPaintMat);
  jHandle.rotation.z = -0.9;
  jHandle.position.set(0.42, 0.46, 0);
  jackGroup.add(jBase, jHandle);
  [-0.55, 0.55].forEach((oz) => {
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.16, 0.42, 4),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.4, roughness: 0.4 })
    );
    leg.position.set(-0.2, 0.21, oz);
    const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.18), darkMetalMat);
    saddle.position.set(-0.2, 0.44, oz);
    jackGroup.add(leg, saddle);
  });
  garageScene.add(jackGroup);

  // 右手前端：赤い消火器
  const extGroup = new THREE.Group();
  extGroup.position.set(5.95, 0, 2.35);
  const extBody = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.62, 14), redPaintMat);
  extBody.position.y = 0.31;
  const extNozzle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.16), darkMetalMat);
  extNozzle.position.set(0, 0.66, 0.04);
  extGroup.add(extBody, extNozzle);
  garageScene.add(extGroup);

  // 左サイド：エンジニア用ピットウォール・ワークステーション（デュアルモニター）
  const engDesk = new THREE.Group();
  engDesk.position.set(-5.65, 0, -1.25);
  engDesk.rotation.y = Math.PI / 2;
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 1.05), darkMetalMat);
  deskTop.position.y = 0.86;
  engDesk.add(deskTop);
  [[-1.18, -0.44], [1.18, -0.44], [-1.18, 0.44], [1.18, 0.44]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.86, 0.07), pillarMat);
    leg.position.set(lx, 0.43, lz);
    engDesk.add(leg);
  });
  const deskPanel = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.56, 0.06), pillarMat);
  deskPanel.position.set(0, 1.18, -0.48);
  const monL = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.54, 0.04), darkMetalMat);
  monL.position.set(-0.56, 1.24, -0.34);
  monL.rotation.y = 0.15;
  const monLDisp = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.48), new THREE.MeshBasicMaterial({ map: teleTex }));
  monLDisp.position.z = 0.025;
  monL.add(monLDisp);
  const monR = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.54, 0.04), darkMetalMat);
  monR.position.set(0.56, 1.24, -0.34);
  monR.rotation.y = -0.15;
  const monRDisp = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.48), new THREE.MeshBasicMaterial({ map: radarTex }));
  monRDisp.position.z = 0.025;
  monR.add(monRDisp);
  const kb = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.025, 0.18), pillarMat);
  kb.position.set(-0.42, 0.91, 0.14);
  const laptop = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.025, 0.28), chromeMat);
  laptop.position.set(0.48, 0.91, 0.18);
  engDesk.add(deskPanel, monL, monR, kb, laptop);
  garageScene.add(engDesk);

  // エンジニア用キャスターチェア2脚
  [-1.78, -0.62].forEach((cz, idx) => {
    const chair = new THREE.Group();
    chair.position.set(-4.72, 0, cz);
    chair.rotation.y = idx === 0 ? -1.25 : -1.85;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.07, 0.44), darkMetalMat);
    seat.position.y = 0.5;
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.46, 0.06), pillarMat);
    back.position.set(0, 0.74, -0.2);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.42, 8), chromeMat);
    stem.position.y = 0.25;
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.04, 5), darkMetalMat);
    foot.position.y = 0.04;
    chair.add(seat, back, stem, foot);
    garageScene.add(chair);
  });

  // 左手前：作戦用ホワイトボード（イーゼル型）
  const boardGroup = new THREE.Group();
  boardGroup.position.set(-5.45, 0, 2.1);
  boardGroup.rotation.y = 1.05;
  const setupTex = makeSetupBoardTexture();
  const wbFrame = new THREE.Mesh(new THREE.BoxGeometry(1.56, 1.18, 0.06), chromeMat);
  wbFrame.position.y = 1.38;
  const wbFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.46, 1.08),
    new THREE.MeshStandardMaterial({
      map: setupTex,
      emissive: 0xffffff,
      emissiveMap: setupTex,
      emissiveIntensity: 0.14,
      roughness: 0.5,
    })
  );
  wbFace.position.set(0, 1.38, 0.035);
  [-0.7, 0.7].forEach((bx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.9, 0.06), darkMetalMat);
    leg.position.set(bx, 0.95, 0);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.56), darkMetalMat);
    foot.position.set(bx, 0.03, 0);
    boardGroup.add(leg, foot);
  });
  boardGroup.add(wbFrame, wbFace);
  garageScene.add(boardGroup);

  // 左サイド：スペアパーツ＆ツール移動カート
  const partsCart = new THREE.Group();
  partsCart.position.set(-5.65, 0, -3.95);
  partsCart.rotation.y = 0.18;
  [0.18, 0.86].forEach((sy) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.05, 1.48), pillarMat);
    shelf.position.y = sy;
    partsCart.add(shelf);
  });
  [[-0.39, -0.7], [0.39, -0.7], [-0.39, 0.7], [0.39, 0.7]].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.9, 0.05), chromeMat);
    post.position.set(px, 0.45, pz);
    partsCart.add(post);
  });
  const box1 = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.34, 0.58), new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.45 }));
  box1.position.set(0, 1.06, -0.34);
  const box2 = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.28, 0.52), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 }));
  box2.position.set(0, 1.03, 0.36);
  const box3 = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.36, 0.88), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55 }));
  box3.position.set(0, 0.38, 0);
  partsCart.add(box1, box2, box3);
  garageScene.add(partsCart);

  // 左奥：オイル・クーラント・燃料缶ラック
  const fuelRack = new THREE.Group();
  fuelRack.position.set(-5.75, 0, -5.9);
  fuelRack.rotation.y = 0.45;
  const fShelf = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.08, 0.68), darkMetalMat);
  fShelf.position.y = 0.08;
  fuelRack.add(fShelf);
  [0xef4444, 0xeab308, 0x06b6d4].forEach((col, i) => {
    const jug = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.52, 0.34),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.42 })
    );
    jug.position.set(-0.44 + i * 0.44, 0.38, 0);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 10), darkMetalMat);
    cap.position.set(-0.44 + i * 0.44, 0.68, 0.06);
    fuelRack.add(jug, cap);
  });
  garageScene.add(fuelRack);

  // 左側床：電源ケーブルリール＆床配線プロテクター
  const reelGroup = new THREE.Group();
  reelGroup.position.set(-5.8, 0, 0.7);
  const reelDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.22, 16),
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 })
  );
  reelDrum.rotation.z = Math.PI / 2;
  reelDrum.position.y = 0.28;
  reelGroup.add(reelDrum);
  garageScene.add(reelGroup);

  const cableCover = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.035, 6.2),
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.75 })
  );
  cableCover.position.set(-4.65, 0.02, -4.4);
  const cableCoverRight = cableCover.clone();
  cableCoverRight.position.set(4.65, 0.02, -4.0);
  garageScene.add(cableCover, cableCoverRight);

  // 頭上のオーバーヘッド・エアブーム＆垂れ下がるエアホース
  [-1, 1].forEach((side) => {
    const boomArm = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 0.12), darkMetalMat);
    boomArm.position.set(side * 5.75, 4.9, -1.5);
    garageScene.add(boomArm);

    const hoseCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 4.95, 4.88, -1.5),
      new THREE.Vector3(side * 5.15, 3.6, -1.55),
      new THREE.Vector3(side * 5.35, 2.55, -1.4),
      new THREE.Vector3(side * 5.55, 1.55, -1.5),
    ]);
    const hose = new THREE.Mesh(
      new THREE.TubeGeometry(hoseCurve, 18, 0.032, 8, false),
      new THREE.MeshStandardMaterial({ color: side > 0 ? 0x0ea5e9 : 0xeab308, roughness: 0.5 })
    );
    garageScene.add(hose);
  });

  // ボリューム風スポット光筋コーン
  const beam = new THREE.Mesh(
    new THREE.ConeGeometry(4.6, 7.6, 28, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.05,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  beam.position.set(0, 3.8, 0);
  garageScene.add(beam);

  // ガレージ浮遊ダスト / 紙吹雪パーティクル
  const dustCount = 220;
  const dustPos = new Float32Array(dustCount * 3);
  const dustVel = new Float32Array(dustCount * 3);
  const dustCol = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 16;
    dustPos[i * 3 + 1] = Math.random() * 6.5;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 16;
    dustVel[i * 3] = (Math.random() - 0.5) * 0.015;
    dustVel[i * 3 + 1] = 0.008 + Math.random() * 0.018;
    dustVel[i * 3 + 2] = (Math.random() - 0.5) * 0.015;
    const c = new THREE.Color().setHSL(0.54 + Math.random() * 0.1, 0.85, 0.72);
    dustCol[i * 3] = c.r; dustCol[i * 3 + 1] = c.g; dustCol[i * 3 + 2] = c.b;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  dustGeo.setAttribute("color", new THREE.BufferAttribute(dustCol, 3));
  const dustMat = new THREE.PointsMaterial({
    size: 0.12,
    vertexColors: true,
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  garageScene.add(dustPoints);

  // 開発ツリー解放フラッシュ用スパーク
  const sparkCount = 90;
  const sparkPos = new Float32Array(sparkCount * 3);
  const sparkVel = new Array(sparkCount).fill(null).map(() => new THREE.Vector3());
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
  const sparkMat = new THREE.PointsMaterial({
    color: 0x38bdf8,
    size: 0.22,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const sparkPoints = new THREE.Points(sparkGeo, sparkMat);
  garageScene.add(sparkPoints);
  let sparkLife = 0;

  function triggerUpgradeBurst(colorHex = 0x38bdf8) {
    sparkMat.color.setHex(colorHex);
    sparkLife = 1.0;
    for (let i = 0; i < sparkCount; i++) {
      sparkPos[i * 3] = (Math.random() - 0.5) * 2.0;
      sparkPos[i * 3 + 1] = 0.6 + Math.random() * 0.6;
      sparkPos[i * 3 + 2] = (Math.random() - 0.5) * 3.8;
      sparkVel[i].set(
        (Math.random() - 0.5) * 6.5,
        1.5 + Math.random() * 4.5,
        (Math.random() - 0.5) * 6.5
      );
    }
    sparkGeo.attributes.position.needsUpdate = true;
  }

  // ---------- シーン②：4コース対応3Dサーキット ----------
  const raceScene = new THREE.Scene();
  const rHemi = new THREE.HemisphereLight(0xcbd5e1, 0x1e293b, 0.95);
  const rSun = new THREE.DirectionalLight(0xffffff, 1.5);
  rSun.position.set(60, 110, 40);
  rSun.castShadow = true;
  rSun.shadow.mapSize.set(1024, 1024);
  raceScene.add(rHemi, rSun);

  const trackGroup = new THREE.Group();
  const carsGroup = new THREE.Group();
  raceScene.add(trackGroup, carsGroup);

  // 3D 雨粒パーティクル（カメラ周辺に常時追従）
  const rainCount = 900;
  const rainPositions = new Float32Array(rainCount * 6);
  const rainDrops = [];
  for (let i = 0; i < rainCount; i++) {
    rainDrops.push({
      x: (Math.random() - 0.5) * 70,
      y: Math.random() * 28,
      z: (Math.random() - 0.5) * 70,
      spd: 28 + Math.random() * 14,
    });
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPositions, 3));
  const rainMat = new THREE.LineBasicMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0,
  });
  const rainLines = new THREE.LineSegments(rainGeo, rainMat);
  raceScene.add(rainLines);

  // パープル FL 衝撃波リング
  const flRingMat = new THREE.MeshBasicMaterial({
    color: 0xc084fc,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const flRing = new THREE.Mesh(new THREE.RingGeometry(1.6, 2.5, 32), flRingMat);
  flRing.rotation.x = -Math.PI / 2;
  raceScene.add(flRing);
  let flRingLife = 0;
  let lastSeenFlTime = Infinity;

  // 4カテゴリのコース定義（非交差・高低差あり）
  const TRACK_THEMES = [
    {
      name: "港湾ショート",
      sky: 0x3b6ea5,
      fog: 0x4b7cb0,
      ground: 0x1a3f5c,
      env: "harbor",
      width: 14,
      points: [
        [0, 0, -52], [44, 0, -50], [66, 0.5, -24], [58, 1.2, 16],
        [34, 0.6, 32], [14, 0, 18], [-12, 0, 38], [-52, 0.8, 42],
        [-68, 0.4, 10], [-56, 0, -28], [-28, 0, -50],
      ],
    },
    {
      name: "山麓テクニカル",
      sky: 0x5c9ce6,
      fog: 0x7cb0ec,
      ground: 0x2d4d2f,
      env: "mountain",
      width: 14.5,
      points: [
        [0, 0, -68], [52, 0.5, -66], [84, 3.0, -34], [76, 5.2, 14],
        [44, 2.8, 42], [18, 0.8, 28], [-8, 1.4, 58], [-54, 4.0, 52],
        [-84, 3.2, 12], [-72, 1.2, -32], [-42, 0.2, -62],
      ],
    },
    {
      name: "モンテ市街地ナイト",
      sky: 0x090e1e,
      fog: 0x0f172a,
      ground: 0x111827,
      env: "city",
      width: 13.5,
      points: [
        [0, 0, -62], [62, 0, -62], [86, 0, -36], [76, 0, -2],
        [46, 0, 6], [54, 0, 44], [20, 0, 62], [-28, 0, 56],
        [-68, 0, 34], [-78, 0, -8], [-52, 0, -44], [-32, 0, -60],
      ],
    },
    {
      name: "ワールドGPスタジアム",
      sky: 0x1d1b3f,
      fog: 0x262152,
      ground: 0x182330,
      env: "stadium",
      width: 15.5,
      points: [
        [0, 0, -78], [72, 0.4, -76], [108, 2.2, -34], [92, 4.0, 22],
        [52, 1.8, 56], [8, 0.5, 42], [-22, 1.5, 72], [-74, 2.8, 58],
        [-102, 1.6, 8], [-86, 0.4, -44], [-48, 0, -74],
      ],
    },
  ];

  // リボンメッシュ作成（アスファルト / 縁石 / バリア共通）
  function buildRibbon(curve, segments, leftOff, rightOff, yOff, mat) {
    const pos = [];
    const uv = [];
    const idx = [];
    const r = new THREE.Vector3();
    for (let i = 0; i <= segments; i++) {
      const u = (i % segments) / segments;
      const p = curve.getPointAt(u);
      const t = curve.getTangentAt(u).normalize();
      r.crossVectors(t, UP).normalize();

      const pL = p.clone().addScaledVector(r, leftOff);
      const pR = p.clone().addScaledVector(r, rightOff);
      pos.push(pL.x, pL.y + yOff, pL.z, pR.x, pR.y + yOff, pR.z);
      uv.push(0, i / segments, 1, i / segments);

      if (i < segments) {
        const a = i * 2, b = i * 2 + 1, c = (i + 1) * 2, d = (i + 1) * 2 + 1;
        idx.push(a, c, b, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = true;
    return mesh;
  }

  let builtTierIndex = -1;
  let activeTrack = null;
  let asphaltMat = null;
  let startLightsMat = [];

  function buildTrackForTier(tierIndex) {
    const tIdx = Math.max(0, Math.min(TRACK_THEMES.length - 1, tierIndex));
    if (builtTierIndex === tIdx && activeTrack) return;
    builtTierIndex = tIdx;

    while (trackGroup.children.length > 0) {
      trackGroup.remove(trackGroup.children[0]);
    }
    startLightsMat = [];

    const theme = TRACK_THEMES[tIdx];
    raceScene.background = new THREE.Color(theme.sky);
    raceScene.fog = new THREE.FogExp2(theme.fog, theme.env === "city" ? 0.0055 : 0.0038);

    const curve = new THREE.CatmullRomCurve3(
      theme.points.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
      true,
      "catmullrom",
      0.5
    );
    const half = theme.width / 2;
    const segments = 240;

    // 地面
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(520, 520),
      new THREE.MeshStandardMaterial({ color: theme.ground, roughness: 0.92 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.35;
    ground.receiveShadow = true;
    trackGroup.add(ground);

    // アスファルト路面
    asphaltMat = new THREE.MeshStandardMaterial({
      map: makeAsphaltTexture(),
      roughness: 0.72,
      metalness: 0.08,
      side: THREE.DoubleSide,
    });
    trackGroup.add(buildRibbon(curve, segments, -half, half, 0.02, asphaltMat));

    // 左右縁石（赤白 or ネオンカラー）
    const kerbMat = new THREE.MeshStandardMaterial({
      map: makeKerbTexture(theme.env === "city" ? "#06b6d4" : "#dc2626", "#f8fafc"),
      roughness: 0.65,
      side: THREE.DoubleSide,
    });
    trackGroup.add(buildRibbon(curve, segments, -half - 1.15, -half + 0.05, 0.05, kerbMat));
    trackGroup.add(buildRibbon(curve, segments, half - 0.05, half + 1.15, 0.05, kerbMat));

    // 外側ガードレール
    const railMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6, roughness: 0.4, side: THREE.DoubleSide });
    [-half - 4.2, half + 4.2].forEach((off) => {
      const pos = [];
      const idx = [];
      const rVec = new THREE.Vector3();
      for (let i = 0; i <= segments; i++) {
        const u = (i % segments) / segments;
        const p = curve.getPointAt(u);
        const t = curve.getTangentAt(u).normalize();
        rVec.crossVectors(t, UP).normalize();
        const pt = p.clone().addScaledVector(rVec, off);
        pos.push(pt.x, pt.y, pt.z, pt.x, pt.y + 1.05, pt.z);
        if (i < segments) {
          const a = i * 2, b = i * 2 + 1, c = (i + 1) * 2, d = (i + 1) * 2 + 1;
          idx.push(a, c, b, b, c, d);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      trackGroup.add(new THREE.Mesh(g, railMat));
    });

    // チェッカーライン＆スタートガントリ
    const startP = curve.getPointAt(0);
    const startT = curve.getTangentAt(0).normalize();
    const startR = new THREE.Vector3().crossVectors(startT, UP).normalize();
    const gantry = new THREE.Group();
    gantry.position.copy(startP);
    gantry.lookAt(startP.clone().add(startT));

    const finishStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(theme.width, 2.4),
      new THREE.MeshBasicMaterial({ map: makeCheckerTexture(), side: THREE.DoubleSide })
    );
    finishStrip.rotation.x = -Math.PI / 2;
    finishStrip.position.y = 0.06;
    gantry.add(finishStrip);

    const gMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.65, roughness: 0.35 });
    [-half - 1.8, half + 1.8].forEach((x) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.9, 8.8, 1.2), gMat);
      col.position.set(x, 4.4, 0);
      gantry.add(col);
    });
    const beamTop = new THREE.Mesh(new THREE.BoxGeometry(theme.width + 4.5, 1.4, 1.4), gMat);
    beamTop.position.set(0, 8.2, 0);
    gantry.add(beamTop);

    // 5連スタートシグナル灯
    for (let i = -2; i <= 2; i++) {
      const lm = new THREE.MeshBasicMaterial({ color: 0xef4444 });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), lm);
      bulb.position.set(i * 1.4, 7.6, 0.78);
      gantry.add(bulb);
      startLightsMat.push(lm);
    }
    trackGroup.add(gantry);

    // コース上のサンプル点（木やビルが絶対にコースへはみ出さないようチェック用）
    const samples = [];
    for (let i = 0; i < 100; i++) samples.push(curve.getPointAt(i / 100));
    const isSafeSpot = (v, minDist) => {
      for (let i = 0; i < samples.length; i++) {
        const dx = v.x - samples[i].x;
        const dz = v.z - samples[i].z;
        if (dx * dx + dz * dz < minDist * minDist) return false;
      }
      return true;
    };

    // グランドスタンドをホームストレート横に配置
    const standPos = startP.clone().addScaledVector(startR, half + 14);
    const stand = new THREE.Group();
    stand.position.copy(standPos);
    stand.lookAt(startP);
    const standBase = new THREE.Mesh(
      new THREE.BoxGeometry(28, 5.5, 8),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65 })
    );
    standBase.position.y = 2.75;
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(30, 0.6, 11),
      new THREE.MeshStandardMaterial({ color: theme.env === "stadium" ? 0x38bdf8 : 0xe2e8f0, metalness: 0.3 })
    );
    roof.position.set(0, 8.2, 1.2);
    stand.add(standBase, roof);
    trackGroup.add(stand);

    // 周囲オブジェクト（テーマごとに雰囲気を変更）
    const winTex = makeBuildingWindowTexture(theme.env === "city" ? "#38bdf8" : "#c084fc");
    for (let i = 0; i < 72; i++) {
      const u = i / 72;
      const p = curve.getPointAt(u);
      const t = curve.getTangentAt(u).normalize();
      const rVec = new THREE.Vector3().crossVectors(t, UP).normalize();
      const side = i % 2 === 0 ? 1 : -1;
      const dist = half + 14 + Math.random() * 30;
      const spot = p.clone().addScaledVector(rVec, side * dist);
      if (!isSafeSpot(spot, half + 10)) continue;

      if (theme.env === "city" || (theme.env === "stadium" && i % 3 === 0)) {
        const h = 14 + Math.random() * 34;
        const w = 7 + Math.random() * 9;
        const b = new THREE.Mesh(
          new THREE.BoxGeometry(w, h, w),
          new THREE.MeshStandardMaterial({
            map: winTex,
            emissive: 0x1e3a8a,
            emissiveIntensity: theme.env === "city" ? 0.45 : 0.2,
            roughness: 0.5,
          })
        );
        b.position.set(spot.x, h / 2 - 0.3, spot.z);
        trackGroup.add(b);
      } else if (theme.env === "harbor" && i % 3 === 0) {
        const contColor = [0xef4444, 0x0ea5e9, 0xf59e0b, 0x10b981][i % 4];
        const cont = new THREE.Mesh(
          new THREE.BoxGeometry(8, 3.2, 3.2),
          new THREE.MeshStandardMaterial({ color: contColor, roughness: 0.65 })
        );
        cont.position.set(spot.x, 1.3, spot.z);
        cont.rotation.y = Math.random() * Math.PI;
        trackGroup.add(cont);
      } else {
        // 木
        const trunk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.35, 0.5, 2.8, 7),
          new THREE.MeshStandardMaterial({ color: 0x5c3d2e, roughness: 0.9 })
        );
        trunk.position.set(spot.x, spot.y + 1.1, spot.z);
        const crown = new THREE.Mesh(
          new THREE.ConeGeometry(2.6 + Math.random() * 1.4, 7.2 + Math.random() * 3, 7),
          new THREE.MeshStandardMaterial({ color: theme.env === "mountain" ? 0x166534 : 0x155e75, roughness: 0.85 })
        );
        crown.position.set(spot.x, spot.y + 5.6, spot.z);
        trackGroup.add(trunk, crown);
      }

      // 照明タワーを等間隔に配置
      if (i % 9 === 0) {
        const lp = p.clone().addScaledVector(rVec, -side * (half + 6.5));
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 13, 6), gMat);
        pole.position.set(lp.x, lp.y + 6.5, lp.z);
        const lampColor = theme.env === "stadium" ? 0x7dd3fc : 0xfef3c7;
        const head = new THREE.Mesh(
          new THREE.BoxGeometry(2.2, 0.6, 0.9),
          new THREE.MeshBasicMaterial({ color: lampColor })
        );
        head.position.set(lp.x, lp.y + 13, lp.z);
        head.lookAt(p);
        trackGroup.add(pole, head);
      }
    }

    // ナイト＆スタジアム用アクセントアーチ
    if (theme.env === "stadium" || theme.env === "city") {
      [0.25, 0.5, 0.75].forEach((u, k) => {
        const p = curve.getPointAt(u);
        const t = curve.getTangentAt(u).normalize();
        const arch = new THREE.Mesh(
          new THREE.TorusGeometry(half + 1.8, 0.25, 8, 28, Math.PI),
          new THREE.MeshBasicMaterial({ color: k % 2 === 0 ? 0x38bdf8 : 0xc084fc })
        );
        arch.position.copy(p);
        arch.lookAt(p.clone().add(t));
        trackGroup.add(arch);
      });
    }

    activeTrack = { curve, theme, half };
  }

  // レース用12台＋セーフティカー
  const AI_PALETTES = [
    [0xcbd5e1, 0x06b6d4], [0xf97316, 0x0f172a], [0x2563eb, 0xec4899], [0x059669, 0x111827],
    [0xfacc15, 0x1e3a8a], [0x0ea5e9, 0xf8fafc], [0x64748b, 0xef4444], [0xa855f7, 0xf8fafc],
    [0x22c55e, 0xe2e8f0], [0xeab308, 0x09090b],
  ];
  const raceCarPool = new Map();
  const safetyCar = buildSafetyCar();
  carsGroup.add(safetyCar.root);

  function getOrCreateRaceCar(carData, idx) {
    if (raceCarPool.has(carData.id)) return raceCarPool.get(carData.id);
    let primary = 0x94a3b8;
    let accent = 0xffffff;
    if (carData.isPlayer) {
      primary = 0xe11d48;
      accent = 0xf8fafc;
    } else if (carData.isRival) {
      primary = 0xf97316;
      accent = 0x111827;
    } else {
      [primary, accent] = AI_PALETTES[idx % AI_PALETTES.length];
    }
    let raceNumber = "12";
    if (carData.isPlayer) {
      raceNumber = "01";
    } else if (carData.isRival) {
      raceNumber = "02";
    } else if (typeof carData.id === "string" && carData.id.startsWith("ai_")) {
      const aiIdx = Number(carData.id.slice(3));
      raceNumber = Number.isFinite(aiIdx) ? String(aiIdx + 3).padStart(2, "0") : String(idx + 1).padStart(2, "0");
    } else if (carData.grid) {
      raceNumber = String(carData.grid).padStart(2, "0");
    } else {
      raceNumber = String(idx + 1).padStart(2, "0");
    }

    const obj = buildHybridVehicle(primary, accent, {
      isPlayer: Boolean(carData.isPlayer),
      hasDriver: true,
      number: raceNumber,
    });
    obj.setVehicleType(activeVehicleType);
    if (carData.isPlayer) obj.applyUpgrades(getUnlockedSet());
    obj.visualGap = (carData.grid || idx + 1) * 0.008;
    obj.laneOffset = ((idx % 2 === 0 ? -1 : 1) * 2.2);
    carsGroup.add(obj.root);
    raceCarPool.set(carData.id, obj);
    return obj;
  }

  // ---------- 状態＆カメラ操作 ----------
  let activeMode = "garage"; // "garage" | "tech" | "race" | "result"
  let garageCamPreset = "hero"; // "hero" | "front" | "cockpit" | "rear" | "auto"
  let raceCamPreset = "chase";  // "chase" | "tcam" | "heli" | "auto"
  let cinemaMode = false;
  let weatherTint = "dry";

  // 手動オービット角
  let orbitYaw = 0.65;
  let orbitPitch = 0.3;
  let orbitDist = 9.2;
  let isDragging = false;
  let lastPtrX = 0;
  let lastPtrY = 0;
  let dragCooldown = 0;

  // 開発ツリー時のカメラターゲット
  let focusPreset = null;
  const currentCamPos = new THREE.Vector3(6, 3.2, 7.5);
  const currentLookAt = new THREE.Vector3(0, 0.7, 0);
  const desiredCamPos = new THREE.Vector3(6, 3.2, 7.5);
  const desiredLookAt = new THREE.Vector3(0, 0.7, 0);

  let visualLeaderU = 0;
  let activeWeather = "dry";

  const GARAGE_PRESETS = {
    hero:    { pos: [6.4, 3.1, 6.8],  look: [0, 0.65, 0] },
    front:   { pos: [2.2, 1.45, 5.4], look: [0, 0.45, 1.6] },
    cockpit: { pos: [0.35, 1.45, -0.5], look: [0, 0.52, 4.2] },
    rear:    { pos: [-3.8, 1.9, -5.8], look: [0, 0.55, -0.8] },
  };

  const PART_FOCUS = {
    aero_1: { pos: [2.8, 1.35, 4.6],  look: [0, 0.25, 2.25], ring: [0, 0.3, 2.25], color: 0x38bdf8 },
    aero_2: { pos: [-3.2, 1.9, -4.6], look: [0, 0.68, -2.0], ring: [0, 0.75, -2.0], color: 0x38bdf8 },
    aero_3: { pos: [4.2, 1.15, 0.2],  look: [0, 0.2, -0.4],  ring: [0, 0.15, -0.4], color: 0x06b6d4 },
    pwr_1:  { pos: [3.2, 2.0, -2.6],  look: [0, 0.62, -0.9], ring: [0, 0.62, -0.9], color: 0xef4444 },
    pwr_2:  { pos: [-3.4, 1.8, -3.4], look: [0, 0.55, -1.3], ring: [0, 0.55, -1.3], color: 0xef4444 },
    pwr_3:  { pos: [0.4, 1.65, -4.8], look: [0, 0.45, -2.1], ring: [0, 0.45, -2.1], color: 0xf97316 },
    rel_1:  { pos: [3.6, 1.75, 0.9],  look: [0, 0.42, -0.3], ring: [0, 0.42, -0.3], color: 0x22c55e },
    rel_2:  { pos: [-3.2, 2.0, 1.1],  look: [0, 0.5, 0.2],   ring: [0, 0.5, 0.2],   color: 0x22c55e },
    rel_3:  { pos: [3.9, 1.1, 2.4],   look: [0, 0.35, 1.4],  ring: [0, 0.35, 1.4],  color: 0x22c55e },
    spd:    { pos: [1.9, 1.9, 2.8],   look: [0, 0.6, 0.2],   ring: [0, 0.6, 0.2],   color: 0xa855f7 },
    wet:    { pos: [-3.9, 1.35, 2.6], look: [0, 0.35, 0.8],  ring: [0, 0.35, 0.8],  color: 0x06b6d4 },
    apex:   { pos: [5.4, 3.0, 5.2],   look: [0, 0.65, 0],    ring: [0, 0.5, 0],     color: 0xeab308 },
  };

  let vehicleOverride = "auto"; // "auto" | "kart" | "formula"
  let activeVehicleType = "kart";
  let lastRaceVehicleType = "kart";
  let vehicleInitialized = false;
  let switchBounce = 0;
  let activeFocusId = null;
  let lastResultBurstAt = 0;

  const KART_GARAGE_PRESETS = {
    hero:    { pos: [4.2, 2.0, 4.4],     look: [0, 0.38, 0] },
    front:   { pos: [1.5, 1.0, 3.2],     look: [0, 0.35, 0.75] },
    cockpit: { pos: [0.22, 1.15, -0.75], look: [0, 0.42, 0.6] },
    rear:    { pos: [-2.6, 1.35, -3.6],  look: [0, 0.35, -0.5] },
  };

  const KART_PART_FOCUS = {
    aero_1: { pos: [2.0, 0.95, 3.0],   look: [0, 0.2, 1.15],    ring: [0, 0.18, 1.22],    color: 0x38bdf8 },
    aero_2: { pos: [-2.4, 1.35, -3.2], look: [0, 0.37, -1.0],   ring: [0, 0.37, -1.21],   color: 0x38bdf8 },
    aero_3: { pos: [3.0, 0.9, 0.2],    look: [0, 0.2, 0.1],     ring: [0, 0.16, 0.12],    color: 0x06b6d4 },
    pwr_1:  { pos: [2.3, 1.25, -1.4],  look: [0.3, 0.38, -0.3], ring: [0.34, 0.45, -0.28],color: 0xef4444 },
    pwr_2:  { pos: [2.3, 1.25, -1.4],  look: [0.3, 0.38, -0.3], ring: [0.34, 0.45, -0.28],color: 0xef4444 },
    pwr_3:  { pos: [1.3, 1.15, -3.0],  look: [0.25, 0.4, -1.15],ring: [0.28, 0.42, -1.23],color: 0xf97316 },
    rel_1:  { pos: [2.8, 1.15, 0.8],   look: [0.4, 0.32, 0.0],  ring: [0.735, 0.34, -0.06],color: 0x22c55e },
    rel_2:  { pos: [-2.8, 1.15, 0.8],  look: [-0.4, 0.32, 0.0], ring: [-0.735, 0.34, -0.06],color: 0x22c55e },
    rel_3:  { pos: [2.5, 0.9, 1.8],    look: [0, 0.25, 0.78],   ring: [0, 0.24, 0.78],    color: 0x22c55e },
    spd:    { pos: [1.3, 1.35, 1.8],   look: [0, 0.5, 0.28],    ring: [0, 0.58, 0.28],    color: 0xa855f7 },
    wet:    { pos: [-2.6, 0.95, 1.8],  look: [0, 0.25, 0.45],   ring: [0, 0.25, 0.45],    color: 0x06b6d4 },
    apex:   { pos: [3.8, 1.9, 3.8],    look: [0, 0.38, 0],      ring: [0, 0.38, 0],       color: 0xeab308 },
  };

  function resolveFocusPreset(id) {
    if (!id) return null;
    const table = activeVehicleType === "kart" ? KART_PART_FOCUS : PART_FOCUS;
    return (
      table[id] ||
      (id.startsWith("spd") ? table.spd :
       id.startsWith("wet") ? table.wet :
       id.includes("apex") ? table.apex : table.aero_1)
    );
  }

  function getTargetVehicleType() {
    if (vehicleOverride !== "auto") return vehicleOverride;
    // 昇格直後のリザルト画面だけは直前に走った車種を維持
    if (activeMode === "result") return lastRaceVehicleType;
    if (window.Game && typeof window.Game.getVehicleType === "function") {
      return window.Game.getVehicleType() === "kart" ? "kart" : "formula";
    }
    const c = window.Game && typeof window.Game.getCareer === "function"
      ? window.Game.getCareer()
      : null;
    if (!c) return "kart"; // タイトル・プロローグはジュニアカート
    return c.tierIndex === 0 ? "kart" : "formula";
  }

  function refreshHudVehicleButtons() {
    if (!hud) return;
    hud.querySelectorAll("[data-vehicle-btn]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.vehicleBtn === vehicleOverride);
    });
  }

  function syncAllVehicles(allowEffect = true) {
    const nextType = getTargetVehicleType();
    const changed = !vehicleInitialized || nextType !== activeVehicleType;
    activeVehicleType = nextType;
    if (activeMode === "race") lastRaceVehicleType = nextType;

    heroCar.setVehicleType(nextType);
    raceCarPool.forEach((carObj) => carObj.setVehicleType(nextType));

    if (changed) {
      if (activeFocusId) focusPreset = resolveFocusPreset(activeFocusId);
      if (window.BGM && typeof window.BGM.setVehicleType === "function") {
        window.BGM.setVehicleType(nextType);
      }
      if (vehicleInitialized && allowEffect) {
        switchBounce = 1.0;
        triggerUpgradeBurst(nextType === "kart" ? 0xf59e0b : 0x38bdf8);
        if (window.BGM && typeof window.BGM.playStinger === "function") {
          window.BGM.playStinger(nextType === "kart" ? "switch_kart" : "switch_formula");
        }
      }
      vehicleInitialized = true;
      refreshHudVehicleButtons();
    }
  }

  function getUnlockedSet() {
    if (window.TechTree && typeof window.TechTree.getUnlocked === "function") {
      return new Set(window.TechTree.getUnlocked());
    }
    return new Set();
  }

  function syncCarUpgrades() {
    const unlocked = getUnlockedSet();
    heroCar.applyUpgrades(unlocked);
    const pCar = raceCarPool.get("player");
    if (pCar) pCar.applyUpgrades(unlocked);
  }

  // ---------- 画面下のコンパクト3Dカメラ操作バー ----------
  const hud = document.createElement("div");
  hud.className = "w3d-hud";
  document.body.appendChild(hud);
  let lastHudMode = "";

  function appendVehicleButtons() {
    const sep = document.createElement("span");
    sep.className = "w3d-hud-sep";
    hud.appendChild(sep);

    [
      ["auto", "連動", ""],
      ["kart", "カート", "is-kart"],
      ["formula", "フォーミュラ", "is-formula"],
    ].forEach(([mode, text, extraClass]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.vehicleBtn = mode;
      b.className = "w3d-hud-btn" + (extraClass ? " " + extraClass : "") + (vehicleOverride === mode ? " is-active" : "");
      b.textContent = text;
      b.addEventListener("click", () => {
        vehicleOverride = mode;
        syncAllVehicles(true);
        refreshHudVehicleButtons();
      });
      hud.appendChild(b);
    });
  }

  function rebuildHud() {
    if (activeMode === "race") {
      if (lastHudMode === "race") return;
      lastHudMode = "race";
      hud.innerHTML = "";
      const lbl = document.createElement("span");
      lbl.className = "w3d-hud-label";
      lbl.textContent = "3D CAMERA";
      hud.appendChild(lbl);

      [
        ["chase", "TV追尾"],
        ["tcam", "Tカム車載"],
        ["heli", "ヘリコプター"],
        ["auto", "シネマ自動"],
      ].forEach(([key, text]) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "w3d-hud-btn" + (raceCamPreset === key ? " is-active" : "");
        b.textContent = text;
        b.addEventListener("click", () => {
          raceCamPreset = key;
          hud.querySelectorAll(".w3d-hud-btn:not(.is-cinema):not([data-vehicle-btn])").forEach((el) => el.classList.remove("is-active"));
          b.classList.add("is-active");
        });
        hud.appendChild(b);
      });

      const cinBtn = document.createElement("button");
      cinBtn.type = "button";
      cinBtn.className = "w3d-hud-btn is-cinema" + (cinemaMode ? " is-active" : "");
      cinBtn.textContent = cinemaMode ? "UIを戻す" : "3D観戦（UIたたむ）";
      cinBtn.addEventListener("click", () => {
        cinemaMode = !cinemaMode;
        document.body.classList.toggle("w3d-cinema", cinemaMode);
        cinBtn.classList.toggle("is-active", cinemaMode);
        cinBtn.textContent = cinemaMode ? "UIを戻す" : "3D観戦（UIたたむ）";
      });
      hud.appendChild(cinBtn);
      appendVehicleButtons();
      hud.hidden = false;
    } else if (activeMode === "garage" || activeMode === "result") {
      if (lastHudMode === "garage") return;
      lastHudMode = "garage";
      hud.innerHTML = "";
      const lbl = document.createElement("span");
      lbl.className = "w3d-hud-label";
      lbl.textContent = "3D VIEW";
      hud.appendChild(lbl);

      [
        ["hero", "全体"],
        ["front", "フロント"],
        ["cockpit", "コクピット"],
        ["rear", "リア"],
        ["auto", "自動回転"],
      ].forEach(([key, text]) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "w3d-hud-btn" + (garageCamPreset === key ? " is-active" : "");
        b.textContent = text;
        b.addEventListener("click", () => {
          garageCamPreset = key;
          dragCooldown = 0;
          hud.querySelectorAll(".w3d-hud-btn:not([data-vehicle-btn])").forEach((el) => el.classList.remove("is-active"));
          b.classList.add("is-active");
        });
        hud.appendChild(b);
      });

      appendVehicleButtons();

      const hint = document.createElement("span");
      hint.className = "w3d-hud-hint";
      hint.textContent = "余白ドラッグで回転";
      hud.appendChild(hint);
      hud.hidden = false;
    } else {
      lastHudMode = "hidden";
      hud.hidden = true;
    }
  }

  // ---------- ドラッグ回転 & ホイールズーム ----------
  window.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button, input, select, textarea, a, .gm-card, .vn-box, .vn-choice-card, .vn-choice-btn, .tt-node, .tt-detail, .jargon-dock, .jargon-modal, .w3d-hud, .bgm-dock")) {
      return;
    }
    isDragging = true;
    lastPtrX = e.clientX;
    lastPtrY = e.clientY;
  });

  window.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    const dx = e.clientX - lastPtrX;
    const dy = e.clientY - lastPtrY;
    lastPtrX = e.clientX;
    lastPtrY = e.clientY;
    orbitYaw -= dx * 0.0065;
    orbitPitch = Math.max(0.08, Math.min(1.15, orbitPitch + dy * 0.005));
    dragCooldown = 4.0;
  });

  window.addEventListener("pointerup", () => { isDragging = false; });
  window.addEventListener("pointercancel", () => { isDragging = false; });

  window.addEventListener(
    "wheel",
    (e) => {
      if (activeMode !== "garage" && activeMode !== "result") return;
      if (e.target.closest(".jargon-modal, .vn-log-modal, .tt-stage, .gm-standings, .gm-log-list, .bgm-dock")) return;
      const minDist = activeVehicleType === "kart" ? 3.2 : 4.5;
      orbitDist = Math.max(minDist, Math.min(14.5, orbitDist + e.deltaY * 0.0045));
      dragCooldown = 3.0;
    },
    { passive: true }
  );

  // ---------- 開発ツリー操作との自動連動 ----------
  document.addEventListener("click", (e) => {
    const nodeBtn = e.target.closest(".tt-node[data-node-id]");
    if (!nodeBtn) return;
    activeFocusId = nodeBtn.dataset.nodeId;
    focusPreset = resolveFocusPreset(activeFocusId);
  });

  window.addEventListener("techtreechange", () => {
    syncCarUpgrades();
    triggerUpgradeBurst(0x38bdf8);
  });

  // 画面リサイズ
  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // 現在の表示画面を自動検出（他JSの変更不要）
  function detectScreenMode() {
    const sr = document.getElementById("screen-race");
    const st = document.getElementById("screen-tech");
    const sres = document.getElementById("screen-result");
    const sp = document.getElementById("screen-prologue");
    if (sr && !sr.hidden && window.Game && window.Game.getRace()) return "race";
    if (st && !st.hidden) return "tech";
    if (sres && !sres.hidden) return "result";
    if (sp && !sp.hidden) return "prologue";
    return "garage";
  }

  function detectPrologueMood() {
    const ov = document.getElementById("vn-mood-overlay");
    if (!ov || ov.hidden) return null;
    if (ov.classList.contains("mood-rain")) return "rain";
    if (ov.classList.contains("mood-sim")) return "sim";
    if (ov.classList.contains("mood-morning")) return "morning";
    return "garage";
  }

  // ---------- 外部API（prologue.js / game.js 互換） ----------
  window.Garage3D = {
    setWeatherTint(mode) {
      weatherTint = mode === "wet" ? "wet" : "dry";
    },
    setCamera(preset) {
      if (GARAGE_PRESETS[preset] || KART_GARAGE_PRESETS[preset] || preset === "auto") garageCamPreset = preset;
    },
    setRaceCamera(preset) {
      if (["chase", "tcam", "heli", "auto"].includes(preset)) raceCamPreset = preset;
    },
    setVehicleOverride(mode) {
      if (["auto", "kart", "formula"].includes(mode)) {
        vehicleOverride = mode;
        syncAllVehicles(true);
        refreshHudVehicleButtons();
      }
    },
    getVehicleOverride() {
      return vehicleOverride;
    },
    getActiveVehicle() {
      return activeVehicleType;
    },
    burst(hex) {
      triggerUpgradeBurst(hex || 0x38bdf8);
    },
  };

  // ---------- メインループ ----------
  syncCarUpgrades();
  syncAllVehicles(false);
  let lastTs = performance.now();
  let lastTeleDraw = 0;

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    const t = now * 0.001;

    const detected = detectScreenMode();
    const prevMode = activeMode;
    activeMode = detected === "prologue" ? "garage" : detected;

    if (prevMode !== activeMode) {
      if (activeMode !== "race" && cinemaMode) {
        cinemaMode = false;
        document.body.classList.remove("w3d-cinema");
      }
      if (activeMode === "tech") {
        activeFocusId = "aero_1";
        focusPreset = resolveFocusPreset("aero_1");
      }
      if (activeMode === "result") {
        const res = window.Game && typeof window.Game.getResult === "function"
          ? window.Game.getResult()
          : null;
        if (!res || res.rank === 1 || res.isGrandChampion) {
          lastResultBurstAt = now;
          triggerUpgradeBurst(0xfacc15);
        }
      }
      syncCarUpgrades();
    }
    syncAllVehicles(true);

    document.body.classList.toggle("w3d-scene-garage", activeMode === "garage");
    document.body.classList.toggle("w3d-scene-tech", activeMode === "tech");
    document.body.classList.toggle("w3d-scene-race", activeMode === "race");
    document.body.classList.toggle("w3d-scene-result", activeMode === "result");

    // HUDの出し分け（プロローグ中は画面スッキリさせるため非表示）
    if (detected === "prologue") {
      hud.hidden = true;
      lastHudMode = "hidden";
    } else {
      rebuildHud();
    }

    // ---------- A. 3Dレース描画 ----------
    if (activeMode === "race" && window.Game && window.Game.getRace()) {
      const race = window.Game.getRace();
      const career = window.Game.getCareer();
      buildTrackForTier(career ? career.tierIndex : 0);

      activeWeather = race.currentWeather || "dry";
      const isRain = activeWeather !== "dry";
      const rainStrength = activeWeather === "heavy" ? 1 : activeWeather === "wet" ? 0.65 : activeWeather === "damp" ? 0.3 : 0;

      // 路面濡れツヤ＆ライト色
      if (asphaltMat) {
        asphaltMat.roughness = isRain ? 0.25 : 0.72;
        asphaltMat.metalness = isRain ? 0.35 : 0.08;
      }
      rHemi.intensity = isRain ? 0.68 : 0.98;
      rSun.intensity = isRain ? 0.75 : 1.55;

      // スタートシグナル
      startLightsMat.forEach((m) => {
        m.color.setHex(race.started ? 0x22c55e : 0xef4444);
      });

      // 走行速度（スタート前はゆっくりグリッド演出／SC中は減速）
      const speedFactor = !race.started ? 0.0 : race.safetyCarLaps > 0 ? 0.022 : 0.056;
      visualLeaderU = (visualLeaderU + speedFactor * dt) % 1;

      const sorted = [...race.cars].sort((a, b) => a.totalTime - b.totalTime);
      const leadTime = sorted[0]?.totalTime || 0;
      let playerCarObj = null;
      let playerPos = new THREE.Vector3();
      let playerTan = new THREE.Vector3(0, 0, 1);

      sorted.forEach((cData, idx) => {
        const obj = getOrCreateRaceCar(cData, idx);
        obj.setTireCompound(cData.tire || "medium");
        obj.rainLightMat.emissiveIntensity = isRain ? (Math.sin(t * 14 + idx) > 0 ? 2.6 : 0.35) : 0.1;

        // ギャップをトラック周長へマッピングして滑らかに補間
        const rawGap = Math.max(0, cData.totalTime - leadTime);
        const targetGapU = race.started
          ? Math.min(0.42, rawGap * 0.0068)
          : idx * 0.0055;
        obj.visualGap += (targetGapU - obj.visualGap) * Math.min(1, dt * 3.2);

        const carU = ((visualLeaderU - obj.visualGap) % 1 + 1) % 1;
        const nextU = (carU + 0.012) % 1;

        const p = activeTrack.curve.getPointAt(carU);
        const tan = activeTrack.curve.getTangentAt(carU).normalize();
        const nextTan = activeTrack.curve.getTangentAt(nextU).normalize();
        const right = new THREE.Vector3().crossVectors(tan, UP).normalize();

        // レーンの滑らかな左右ずらし（バトル感）
        const targetLane = race.started
          ? Math.sin(t * 0.7 + idx * 2.1) * 2.6 + (idx % 3 - 1) * 1.4
          : (idx % 2 === 0 ? -2.2 : 2.2);
        obj.laneOffset += (targetLane - obj.laneOffset) * Math.min(1, dt * 1.8);

        const worldPos = p.clone().addScaledVector(right, obj.laneOffset);
        worldPos.y += 0.04;
        obj.root.position.copy(worldPos);
        obj.root.lookAt(worldPos.clone().add(tan));

        // コーナー曲率でロール＆ハンドル切れ
        const turnSign = new THREE.Vector3().crossVectors(tan, nextTan).y;
        obj.bodyGroup.rotation.z = Math.max(-0.08, Math.min(0.08, -turnSign * 0.55));
        const wheelSpin = race.started ? dt * 26 : 0;
        obj.wheels.forEach((w) => {
          w.spinGroup.rotation.x += wheelSpin;
          if (w.front) w.steerPivot.rotation.y = Math.max(-0.28, Math.min(0.28, turnSign * 1.6));
        });
        if (obj.driverHead) {
          obj.driverHead.rotation.y = Math.max(-0.28, Math.min(0.28, turnSign * 1.2));
        }

        // プレイヤーのブースト炎演出
        if (cData.isPlayer) {
          playerCarObj = obj;
          playerPos.copy(worldPos);
          playerTan.copy(tan);
          if (race.started && (race.paceMode === "push" || race.paceMode === "fl")) {
            obj.flameMat.color.setHex(race.paceMode === "fl" ? 0xc084fc : 0xff7b00);
            obj.flameMat.opacity = 0.65 + Math.random() * 0.3;
            obj.flame.scale.set(1, 0.8 + Math.random() * 0.6, 1);
          } else {
            obj.flameMat.opacity = 0;
          }
        } else {
          obj.flameMat.opacity = 0;
        }
      });

      // セーフティカー演出
      if (race.safetyCarLaps > 0) {
        safetyCar.root.visible = true;
        const scU = (visualLeaderU + 0.025) % 1;
        const scP = activeTrack.curve.getPointAt(scU);
        const scT = activeTrack.curve.getTangentAt(scU).normalize();
        safetyCar.root.position.copy(scP);
        safetyCar.root.lookAt(scP.clone().add(scT));
        safetyCar.lightBarMat.emissiveIntensity = Math.sin(t * 16) > 0 ? 3.2 : 0.4;
      } else {
        safetyCar.root.visible = false;
      }

      // プレイヤーが FL を更新したら紫衝撃波を発動
      if (race.fastestLap && race.fastestLap.holderId === "player" && race.fastestLap.time < lastSeenFlTime) {
        lastSeenFlTime = race.fastestLap.time;
        flRingLife = 1.0;
      }
      if (!race.started) lastSeenFlTime = Infinity;

      if (flRingLife > 0 && playerCarObj) {
        flRingLife = Math.max(0, flRingLife - dt * 1.1);
        const sc = 1 + (1 - flRingLife) * 6;
        flRing.position.set(playerPos.x, playerPos.y + 0.14, playerPos.z);
        flRing.scale.set(sc, sc, 1);
        flRingMat.opacity = flRingLife * 0.85;
      } else {
        flRingMat.opacity = 0;
      }

      // カメラ演出
      const modeNow =
        raceCamPreset === "auto"
          ? ["chase", "heli", "tcam"][Math.floor(t / 7) % 3]
          : raceCamPreset;

      const isKartNow = activeVehicleType === "kart";
      const rightP = new THREE.Vector3().crossVectors(playerTan, UP).normalize();
      if (!race.started) {
        desiredCamPos.copy(playerPos)
          .addScaledVector(playerTan, isKartNow ? 5.2 : 7.5)
          .addScaledVector(rightP, isKartNow ? 3.2 : 4.5)
          .add(new THREE.Vector3(0, isKartNow ? 1.9 : 2.8, 0));
        desiredLookAt.copy(playerPos).add(new THREE.Vector3(0, isKartNow ? 0.5 : 0.8, 0));
      } else if (modeNow === "tcam") {
        desiredCamPos.copy(playerPos)
          .addScaledVector(playerTan, isKartNow ? -0.18 : -0.1)
          .add(new THREE.Vector3(0, isKartNow ? 1.15 : 1.32, 0));
        desiredLookAt.copy(playerPos)
          .addScaledVector(playerTan, 18)
          .add(new THREE.Vector3(0, isKartNow ? 0.35 : 0.45, 0));
      } else if (modeNow === "heli") {
        desiredCamPos.copy(playerPos).add(new THREE.Vector3(Math.cos(t * 0.35) * 28, 22, Math.sin(t * 0.35) * 28));
        desiredLookAt.copy(playerPos);
      } else {
        // TV追尾カメラ（ズーム時は少し近くドラマチックに！）
        const distBack = isKartNow ? (race.zoomMode ? 4.6 : 6.0) : (race.zoomMode ? 6.2 : 8.4);
        const height = isKartNow ? (race.zoomMode ? 1.7 : 2.2) : (race.zoomMode ? 2.4 : 3.2);
        desiredCamPos.copy(playerPos)
          .addScaledVector(playerTan, -distBack)
          .addScaledVector(rightP, Math.sin(t * 0.4) * 1.1)
          .add(new THREE.Vector3(0, height, 0));
        desiredLookAt.copy(playerPos)
          .addScaledVector(playerTan, isKartNow ? 6.0 : 8.5)
          .add(new THREE.Vector3(0, isKartNow ? 0.5 : 0.8, 0));
      }

      const targetFov = modeNow === "tcam" ? 64 : race.paceMode === "fl" ? 60 : 50;
      camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 4);
      camera.updateProjectionMatrix();

      // 3D雨粒ストリーク
      if (isRain) {
        rainMat.opacity = 0.28 + rainStrength * 0.4;
        const rArr = rainGeo.attributes.position.array;
        for (let i = 0; i < rainCount; i++) {
          const d = rainDrops[i];
          d.y -= d.spd * dt;
          if (d.y < -2) {
            d.y = 24;
            d.x = (Math.random() - 0.5) * 70;
            d.z = (Math.random() - 0.5) * 70;
          }
          const wx = playerPos.x + d.x;
          const wy = playerPos.y + d.y;
          const wz = playerPos.z + d.z;
          rArr[i * 6] = wx;
          rArr[i * 6 + 1] = wy;
          rArr[i * 6 + 2] = wz;
          rArr[i * 6 + 3] = wx - 0.25;
          rArr[i * 6 + 4] = wy - 1.35;
          rArr[i * 6 + 5] = wz;
        }
        rainGeo.attributes.position.needsUpdate = true;
      } else {
        rainMat.opacity = 0;
      }

      currentCamPos.lerp(desiredCamPos, Math.min(1, dt * (modeNow === "tcam" ? 12 : 4.8)));
      currentLookAt.lerp(desiredLookAt, Math.min(1, dt * (modeNow === "tcam" ? 14 : 6.0)));
      camera.position.copy(currentCamPos);
      camera.lookAt(currentLookAt);

      renderer.render(raceScene, camera);
      return;
    }

   const mood = detectPrologueMood() || (activeMode === "tech" ? "sim" : weatherTint === "wet" ? "rain" : "garage");

    if (now - lastTeleDraw > 85) {
      updateTelemetryScreen(t);
      updateRadarScreen(t, mood === "rain");
      lastTeleDraw = now;
    }

    pitLedMats.forEach((m, idx) => {
      m.emissiveIntensity = 0.8 + Math.max(0, Math.sin(t * 3.5 + idx * 1.1)) * 1.4;
    });
    
    // 雰囲気別のライティング演出
    if (mood === "rain") {
      garageScene.background.setHex(0x051120);
      garageScene.fog.color.setHex(0x051120);
      gRimLeft.color.setHex(0x06b6d4);
      gRimRight.color.setHex(0x2563eb);
      gMorningLight.intensity = 0;
      ttRingMat.color.setHex(0x38bdf8);
      beam.material.color.setHex(0x0ea5e9);
      simGrid.material.opacity = 0.22;
      heroCar.rainLightMat.emissiveIntensity = Math.sin(t * 10) > 0 ? 2.4 : 0.3;
    } else if (mood === "sim") {
      garageScene.background.setHex(0x040b1f);
      garageScene.fog.color.setHex(0x040b1f);
      gRimLeft.color.setHex(0x38bdf8);
      gRimRight.color.setHex(0x6366f1);
      gMorningLight.intensity = 0;
      ttRingMat.color.setHex(0x38bdf8);
      beam.material.color.setHex(0x3b82f6);
      simGrid.material.opacity = 0.65;
      heroCar.rainLightMat.emissiveIntensity = 0.2;
    } else if (mood === "morning") {
      garageScene.background.setHex(0x1f1720);
      garageScene.fog.color.setHex(0x261a1e);
      gRimLeft.color.setHex(0xfb923c);
      gRimRight.color.setHex(0xfde047);
      gMorningLight.intensity = 2.0;
      ttRingMat.color.setHex(0xfbbf24);
      beam.material.color.setHex(0xfb923c);
      simGrid.material.opacity = 0.16;
      heroCar.rainLightMat.emissiveIntensity = 0.1;
    } else {
      garageScene.background.setHex(0x070d18);
      garageScene.fog.color.setHex(0x070d18);
      gRimLeft.color.setHex(0x38bdf8);
      gRimRight.color.setHex(0xef4444);
      gMorningLight.intensity = 0;
      ttRingMat.color.setHex(activeMode === "result" ? 0xfacc15 : 0x38bdf8);
      beam.material.color.setHex(activeMode === "result" ? 0xfacc15 : 0x38bdf8);
      simGrid.material.opacity = 0.28;
      heroCar.rainLightMat.emissiveIntensity = 0.25;
    }

    // 車種切替時のポップ演出
    if (switchBounce > 0) {
      switchBounce = Math.max(0, switchBounce - dt * 3.8);
      const sc = 1 + Math.sin((1 - switchBounce) * Math.PI) * 0.08;
      heroCar.root.scale.set(sc, sc, sc);
    } else if (heroCar.root.scale.x !== 1) {
      heroCar.root.scale.set(1, 1, 1);
    }

    // 優勝・グランドチャンピオン時はリザルト画面で定期的に祝砲バースト
    if (activeMode === "result" && window.Game && typeof window.Game.getResult === "function") {
      const res = window.Game.getResult();
      if (res && (res.rank === 1 || res.isGrandChampion) && now - lastResultBurstAt > 3200) {
        lastResultBurstAt = now;
        triggerUpgradeBurst(res.isGrandChampion ? 0xfacc15 : 0x38bdf8);
      }
    }

    // ターンテーブル回転
    if (activeMode === "tech") {
      turntable.rotation.y += (0 - turntable.rotation.y) * Math.min(1, dt * 3);
    } else if (garageCamPreset === "auto" || activeMode === "result") {
      turntable.rotation.y += dt * (activeMode === "result" ? 0.42 : 0.26);
    } else {
      turntable.rotation.y += dt * 0.08;
    }

    // 浮遊ダスト／リザルト紙吹雪
    const dArr = dustGeo.attributes.position.array;
    for (let i = 0; i < dustCount; i++) {
      dArr[i * 3] += dustVel[i * 3];
      dArr[i * 3 + 1] += activeMode === "result" ? -0.025 : dustVel[i * 3 + 1];
      dArr[i * 3 + 2] += dustVel[i * 3 + 2];
      if (dArr[i * 3 + 1] > 6.5) dArr[i * 3 + 1] = 0.2;
      if (dArr[i * 3 + 1] < 0.1) dArr[i * 3 + 1] = 6.2;
    }
    dustGeo.attributes.position.needsUpdate = true;
    dustMat.size = activeMode === "result" ? 0.24 : 0.12;
    dustMat.opacity = activeMode === "result" ? 0.9 : 0.5;

    // 開発ツリー解放スパーク更新
    if (sparkLife > 0) {
      sparkLife = Math.max(0, sparkLife - dt * 1.15);
      sparkMat.opacity = sparkLife;
      const sArr = sparkGeo.attributes.position.array;
      for (let i = 0; i < sparkCount; i++) {
        sparkVel[i].y -= 9.5 * dt;
        sArr[i * 3] += sparkVel[i].x * dt;
        sArr[i * 3 + 1] = Math.max(0.05, sArr[i * 3 + 1] + sparkVel[i].y * dt);
        sArr[i * 3 + 2] += sparkVel[i].z * dt;
      }
      sparkGeo.attributes.position.needsUpdate = true;
    } else {
      sparkMat.opacity = 0;
    }

    // パーツ強調リング（開発ツリー中）
    if (activeMode === "tech" && focusPreset) {
      focusRing.position.set(focusPreset.ring[0], focusPreset.ring[1], focusPreset.ring[2]);
      focusRingMat.color.setHex(focusPreset.color);
      focusRingMat.opacity = 0.55 + Math.sin(t * 6) * 0.3;
      const baseScale = activeVehicleType === "kart" ? 0.6 : 1.0;
      const rs = (0.85 + Math.sin(t * 5) * 0.14) * baseScale;
      focusRing.scale.set(rs, rs, 1);
    } else {
      focusRingMat.opacity = 0;
    }

    // カメラ位置計算
    if (dragCooldown > 0) dragCooldown = Math.max(0, dragCooldown - dt);
    if (activeMode === "tech" && focusPreset) {
      desiredCamPos.set(focusPreset.pos[0], focusPreset.pos[1], focusPreset.pos[2]);
      desiredLookAt.set(focusPreset.look[0], focusPreset.look[1], focusPreset.look[2]);
    } else if (isDragging || dragCooldown > 0) {
      const rCos = Math.cos(orbitPitch) * orbitDist;
      desiredCamPos.set(Math.sin(orbitYaw) * rCos, Math.sin(orbitPitch) * orbitDist + 0.5, Math.cos(orbitYaw) * rCos);
      desiredLookAt.set(0, activeVehicleType === "kart" ? 0.38 : 0.62, 0);
    } else if (garageCamPreset === "auto" || activeMode === "result") {
      const autoR = activeVehicleType === "kart" ? 5.2 : 7.8;
      const autoH = activeVehicleType === "kart" ? 1.95 : 2.7;
      const lookY = activeVehicleType === "kart" ? 0.38 : 0.65;
      desiredCamPos.set(Math.sin(t * 0.25) * autoR, autoH + Math.sin(t * 0.4) * 0.32, Math.cos(t * 0.25) * autoR);
      desiredLookAt.set(0, lookY, 0);
    } else {
      const presetTable = activeVehicleType === "kart" ? KART_GARAGE_PRESETS : GARAGE_PRESETS;
      const p = presetTable[garageCamPreset] || presetTable.hero;
      desiredCamPos.set(p.pos[0] + Math.sin(t * 0.35) * 0.25, p.pos[1] + Math.cos(t * 0.4) * 0.1, p.pos[2]);
      desiredLookAt.set(p.look[0], p.look[1], p.look[2]);
    }

    camera.fov += (48 - camera.fov) * Math.min(1, dt * 4);
    camera.updateProjectionMatrix();

    currentCamPos.lerp(desiredCamPos, Math.min(1, dt * 4.2));
    currentLookAt.lerp(desiredLookAt, Math.min(1, dt * 5.0));
    camera.position.copy(currentCamPos);
    camera.lookAt(currentLookAt);

    renderer.render(garageScene, camera);
  }

  requestAnimationFrame(animate);
})();