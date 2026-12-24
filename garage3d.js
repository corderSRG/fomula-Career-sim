// ========== 3Dガレージ背景（Three.js r160） ==========
// 自由に色や雰囲気を変えたいときは、まずこの CONFIG を調整してください
const GARAGE_CONFIG = {
  carColor: "#e11d48",      // マシンのメインカラー
  accentColor: "#38bdf8",   // ライン・LEDアクセントカラー
  wingColor: "#111827",     // ウイング・フロア・Haloの色
  tireRingColor: "#ef4444", // タイヤサイドウォールの色（ソフト=赤）
  exposure: 1.18,           // 全体の明るさ（1.0〜1.5）
  autoPanSpeed: 0.22,       // カメラがゆっくり動く速さ
  mouseParallax: 0.75,      // マウス移動でカメラが動く幅（0で無効）
};

(() => {
  const canvas = document.getElementById("garage-canvas");
  if (!canvas || typeof THREE === "undefined") {
    console.warn("3Dガレージ: canvas要素 または Three.js が見つかりません。");
    return;
  }

  // ---------- レンダラー ----------
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = GARAGE_CONFIG.exposure;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  // ---------- シーン＆フォグ ----------
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#070b14");
  scene.fog = new THREE.FogExp2("#070b14", 0.042);

  // ---------- カメラ ----------
  const camera = new THREE.PerspectiveCamera(
    42,
    window.innerWidth / window.innerHeight,
    0.1,
    60
  );
  const baseLookAt = new THREE.Vector3(0, 0.58, -0.35);

  // ---------- 簡易環境マップ（車体や床にLEDの光沢を映すため） ----------
  function createStudioEnvironment() {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color("#0f172a");

    const topMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const cyanMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const redMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });

    const stripGeo = new THREE.PlaneGeometry(8, 1.4);
    [-3, 0, 3].forEach((z) => {
      const strip = new THREE.Mesh(stripGeo, topMat);
      strip.position.set(0, 5, z);
      strip.rotation.x = Math.PI / 2;
      envScene.add(strip);
    });

    const sideStripGeo = new THREE.PlaneGeometry(10, 0.8);
    const left = new THREE.Mesh(sideStripGeo, cyanMat);
    left.position.set(-7, 2.2, 0);
    left.rotation.y = Math.PI / 2;
    envScene.add(left);

    const right = new THREE.Mesh(sideStripGeo, redMat);
    right.position.set(7, 2.2, 0);
    right.rotation.y = -Math.PI / 2;
    envScene.add(right);

    const envTex = pmrem.fromScene(envScene, 0.04).texture;
    pmrem.dispose();
    return envTex;
  }
  scene.environment = createStudioEnvironment();

  // ---------- 補助関数：2点をパイプで確実に繋ぐ ----------
  function addStrut(parent, p1, p2, radius, material) {
    const start = new THREE.Vector3(...p1);
    const end = new THREE.Vector3(...p2);
    const dir = new THREE.Vector3().subVectors(end, start);
    const len = dir.length();
    const geo = new THREE.CylinderGeometry(radius, radius, len, 8);
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.copy(start).addScaledVector(dir, 0.5);
    mesh.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.normalize()
    );
    parent.add(mesh);
    return mesh;
  }

  // ---------- テクスチャ生成（外部画像不要） ----------
  function createFloorTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");

    ctx.fillStyle = "#171f2e";
    ctx.fillRect(0, 0, 512, 512);

    // タイル目地
    ctx.strokeStyle = "#263246";
    ctx.lineWidth = 4;
    for (let i = 0; i <= 512; i += 128) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }

    // 細かなザラつき
    for (let i = 0; i < 1800; i++) {
      ctx.fillStyle =
        Math.random() > 0.5
          ? "rgba(255,255,255,0.025)"
          : "rgba(0,0,0,0.04)";
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 3, 3);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(7, 7);
    return tex;
  }

  function createPitMarkTexture(accent) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 1024;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 512, 1024);

    ctx.strokeStyle = "rgba(241, 245, 249, 0.55)";
    ctx.lineWidth = 10;
    ctx.strokeRect(46, 56, 420, 912);

    ctx.strokeStyle = accent;
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(46, 170);
    ctx.lineTo(466, 170);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(46, 854);
    ctx.lineTo(466, 854);
    ctx.stroke();

    // コーナーL字ガイド
    ctx.strokeStyle = "rgba(239, 68, 68, 0.85)";
    ctx.lineWidth = 12;
    ctx.strokeRect(72, 235, 368, 554);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createShadowTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 512;
    const ctx = c.getContext("2d");
    const grad = ctx.createRadialGradient(128, 256, 20, 128, 256, 210);
    grad.addColorStop(0, "rgba(0, 0, 0, 0.85)");
    grad.addColorStop(0.55, "rgba(0, 0, 0, 0.45)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 512);
    return new THREE.CanvasTexture(c);
  }

  function createMonitorTexture(accent) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 320;
    const ctx = c.getContext("2d");

    ctx.fillStyle = "#081224";
    ctx.fillRect(0, 0, 512, 320);

    // 枠線とグリッド
    ctx.strokeStyle = "rgba(56, 189, 248, 0.25)";
    ctx.lineWidth = 2;
    for (let y = 40; y < 300; y += 40) {
      ctx.beginPath();
      ctx.moveTo(20, y);
      ctx.lineTo(492, y);
      ctx.stroke();
    }

    // 波形グラフ
    ctx.strokeStyle = accent;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(24, 210);
    for (let x = 24; x <= 488; x += 18) {
      const y = 160 + Math.sin(x * 0.045) * 45 + Math.cos(x * 0.09) * 20;
      ctx.lineTo(x, y);
    }
    ctx.stroke();

    // 下段バー
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#38bdf8" : "#ef4444";
      const h = 25 + ((i * 29) % 55);
      ctx.fillRect(34 + i * 74, 290 - h, 46, h);
    }

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText("TELEMETRY LIVE", 26, 36);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // ---------- ライティング ----------
  const hemi = new THREE.HemisphereLight("#dbeafe", "#1e293b", 0.95);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight("#f8fafc", 1.35);
  keyLight.position.set(4.5, 7.5, 5.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 22;
  keyLight.shadow.camera.left = -6;
  keyLight.shadow.camera.right = 6;
  keyLight.shadow.camera.top = 6;
  keyLight.shadow.camera.bottom = -6;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const overheadSpot = new THREE.SpotLight("#e0f2fe", 26, 18, 0.72, 0.65, 1.4);
  overheadSpot.position.set(0, 4.4, 0.8);
  overheadSpot.target.position.set(0, 0, 0.1);
  scene.add(overheadSpot, overheadSpot.target);

  const accentLightL = new THREE.PointLight(GARAGE_CONFIG.accentColor, 14, 12, 1.5);
  accentLightL.position.set(-4.6, 1.8, -1.0);
  scene.add(accentLightL);

  const accentLightR = new THREE.PointLight(GARAGE_CONFIG.carColor, 16, 12, 1.5);
  accentLightR.position.set(4.6, 1.8, -0.5);
  scene.add(accentLightR);

  // ---------- ガレージ空間 ----------
  const garage = new THREE.Group();
  scene.add(garage);

  const wallMat = new THREE.MeshStandardMaterial({
    color: "#111827",
    roughness: 0.78,
    metalness: 0.22,
  });
  const pillarMat = new THREE.MeshStandardMaterial({
    color: "#1e293b",
    roughness: 0.55,
    metalness: 0.5,
  });

  // 床
  const floorMat = new THREE.MeshStandardMaterial({
    map: createFloorTexture(),
    roughness: 0.24,
    metalness: 0.35,
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 18), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  garage.add(floor);

  // ピットボックス枠線
  const pitMark = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 6.2),
    new THREE.MeshBasicMaterial({
      map: createPitMarkTexture(GARAGE_CONFIG.accentColor),
      transparent: true,
      depthWrite: false,
    })
  );
  pitMark.rotation.x = -Math.PI / 2;
  pitMark.position.set(0, 0.004, 0.2);
  pitMark.rotation.z = 0.38;
  garage.add(pitMark);

  // 壁（奥・左・右）
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(16, 5.2), wallMat);
  backWall.position.set(0, 2.6, -5.8);
  backWall.receiveShadow = true;
  garage.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(16, 5.2), wallMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-6.4, 2.6, 1.0);
  leftWall.receiveShadow = true;
  garage.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(16, 5.2), wallMat);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(6.4, 2.6, 1.0);
  rightWall.receiveShadow = true;
  garage.add(rightWall);

  // シャッター模様（奥の壁）
  const shutterGeo = new THREE.BoxGeometry(5.6, 0.14, 0.12);
  for (let y = 0.35; y < 3.4; y += 0.28) {
    const slat = new THREE.Mesh(shutterGeo, pillarMat);
    slat.position.set(0, y, -5.72);
    garage.add(slat);
  }

  // 天井とLEDライトパネル
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 18),
    new THREE.MeshStandardMaterial({ color: "#0b1120", roughness: 0.9 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = 4.65;
  garage.add(ceiling);

  const ledPanelMat = new THREE.MeshBasicMaterial({ color: "#f8fafc" });
  const ledFrameMat = new THREE.MeshStandardMaterial({ color: "#334155", metalness: 0.6 });
  [-3.2, -1.1, 1.1, 3.2].forEach((z) => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.08, 0.32), ledFrameMat);
    frame.position.set(0, 4.58, z);
    garage.add(frame);

    const panel = new THREE.Mesh(new THREE.PlaneGeometry(5.9, 0.2), ledPanelMat);
    panel.rotation.x = Math.PI / 2;
    panel.position.set(0, 4.53, z);
    garage.add(panel);
  });

  // 構造柱＆縦LEDアクセントライン
  const accentStripMatL = new THREE.MeshBasicMaterial({ color: GARAGE_CONFIG.accentColor });
  const accentStripMatR = new THREE.MeshBasicMaterial({ color: GARAGE_CONFIG.carColor });
  [-4.2, -1.4, 1.4, 4.2].forEach((z) => {
    const pL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.8, 0.32), pillarMat);
    pL.position.set(-6.25, 2.4, z);
    garage.add(pL);

    const pR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.8, 0.32), pillarMat);
    pR.position.set(6.25, 2.4, z);
    garage.add(pR);
  });

  [-3.4, 3.4].forEach((x, idx) => {
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 3.8, 0.08),
      idx === 0 ? accentStripMatL : accentStripMatR
    );
    bar.position.set(x, 2.0, -5.66);
    garage.add(bar);
  });

  // 壁沿いアクセントストライプ
  const stripeL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 14), accentStripMatL);
  stripeL.position.set(-6.34, 1.15, 0.8);
  garage.add(stripeL);

  const stripeR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 14), accentStripMatR);
  stripeR.position.set(6.34, 1.15, 0.8);
  garage.add(stripeR);

  // ---------- ガレージ小物（タイヤラック・ツールワゴン・モニター） ----------
  const rubberMat = new THREE.MeshStandardMaterial({
    color: "#14181f",
    roughness: 0.88,
    metalness: 0.05,
  });

  function addTireStack(x, z, count, ringHex) {
    const ringMat = new THREE.MeshBasicMaterial({ color: ringHex });
    for (let i = 0; i < count; i++) {
      const tire = new THREE.Mesh(
        new THREE.CylinderGeometry(0.34, 0.34, 0.28, 22),
        rubberMat
      );
      tire.position.set(x, 0.15 + i * 0.29, z);
      tire.castShadow = true;
      tire.receiveShadow = true;
      garage.add(tire);

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.24, 0.015, 6, 20),
        ringMat
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.set(x, 0.29 + i * 0.29, z);
      garage.add(ring);
    }
  }
  addTireStack(-4.8, -3.9, 4, "#ef4444"); // ソフト
  addTireStack(-4.0, -4.4, 3, "#facc15"); // ミディアム
  addTireStack(4.6, -3.8, 4, "#38bdf8");  // インター/レイン

  // 赤いツールワゴン
  const toolbox = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.95, 0.65),
    new THREE.MeshStandardMaterial({ color: "#b91c1c", roughness: 0.35, metalness: 0.45 })
  );
  toolbox.position.set(4.5, 0.48, -2.0);
  toolbox.rotation.y = -0.35;
  toolbox.castShadow = true;
  garage.add(toolbox);

  const drawerMat = new THREE.MeshStandardMaterial({ color: "#cbd5e1", metalness: 0.85, roughness: 0.25 });
  for (let i = 0; i < 4; i++) {
    const handle = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.03, 0.04), drawerMat);
    handle.position.set(0, -0.28 + i * 0.18, 0.33);
    toolbox.add(handle);
  }

  // テレメトリモニタースタンド（左側）
  const standGroup = new THREE.Group();
  standGroup.position.set(-3.4, 0, -1.6);
  standGroup.rotation.y = 0.62;
  const standPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.35, 10), pillarMat);
  standPole.position.y = 0.68;
  standGroup.add(standPole);

  const standBase = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.05, 0.5), pillarMat);
  standBase.position.y = 0.025;
  standGroup.add(standBase);

  const screenFrame = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.9, 0.06), pillarMat);
  screenFrame.position.set(0, 1.55, 0);
  standGroup.add(screenFrame);

  const screenFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.32, 0.8),
    new THREE.MeshBasicMaterial({ map: createMonitorTexture(GARAGE_CONFIG.accentColor) })
  );
  screenFace.position.set(0, 1.55, 0.035);
  standGroup.add(screenFace);
  garage.add(standGroup);

  // ---------- 主役：フォーミュラカー（プロシージャル生成） ----------
  const carGroup = new THREE.Group();
  const bodyPaintMat = new THREE.MeshStandardMaterial({
    color: GARAGE_CONFIG.carColor,
    roughness: 0.2,
    metalness: 0.62,
  });
  const carAccentMat = new THREE.MeshStandardMaterial({
    color: GARAGE_CONFIG.accentColor,
    roughness: 0.28,
    metalness: 0.55,
  });
  const carbonMat = new THREE.MeshStandardMaterial({
    color: GARAGE_CONFIG.wingColor,
    roughness: 0.42,
    metalness: 0.4,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: "#334155",
    roughness: 0.28,
    metalness: 0.82,
  });
  const tireRingMat = new THREE.MeshBasicMaterial({ color: GARAGE_CONFIG.tireRingColor });

  function createWheel(radius, width, x, z) {
    const g = new THREE.Group();
    g.position.set(x, radius, z);

    const tire = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, width, 28),
      rubberMat
    );
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    tire.receiveShadow = true;
    g.add(tire);

    const sideSign = x > 0 ? 1 : -1;
    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.6, radius * 0.6, width * 0.96, 18),
      rimMat
    );
    rim.rotation.z = Math.PI / 2;
    g.add(rim);

    const stripe = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.72, 0.017, 8, 28),
      tireRingMat
    );
    stripe.rotation.y = Math.PI / 2;
    stripe.position.x = sideSign * (width * 0.5 + 0.004);
    g.add(stripe);

    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, width * 1.06, 12),
      carAccentMat
    );
    hub.rotation.z = Math.PI / 2;
    g.add(hub);

    return g;
  }

  // フロア・アンダーボディ
  const underfloor = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.06, 3.45), carbonMat);
  underfloor.position.set(0, 0.1, -0.05);
  underfloor.castShadow = true;
  carGroup.add(underfloor);

  // モノコック中央
  const monocoque = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.36, 1.5), bodyPaintMat);
  monocoque.position.set(0, 0.31, 0.32);
  monocoque.castShadow = true;
  carGroup.add(monocoque);

  // ノーズコーン（前を細く・平たく）
  const nose = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.27, 1.48, 8),
    bodyPaintMat
  );
  nose.rotation.x = Math.PI / 2;
  nose.scale.set(1.06, 1, 0.44);
  nose.position.set(0, 0.27, 1.72);
  nose.castShadow = true;
  carGroup.add(nose);

  const noseAccent = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 1.35), carAccentMat);
  noseAccent.position.set(0, 0.38, 1.6);
  carGroup.add(noseAccent);

  // コクピット（黒）
  const cockpit = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.72), carbonMat);
  cockpit.position.set(0, 0.49, 0.1);
  carGroup.add(cockpit);

  // Halo（ヘイロー）
  const haloHoop = new THREE.Mesh(
    new THREE.TorusGeometry(0.24, 0.022, 10, 26, Math.PI),
    carbonMat
  );
  haloHoop.rotation.x = Math.PI / 2;
  haloHoop.scale.set(1, 1.4, 1);
  haloHoop.position.set(0, 0.7, 0.06);
  carGroup.add(haloHoop);
  addStrut(carGroup, [0, 0.47, 0.58], [0, 0.7, 0.4], 0.022, carbonMat);

  // エアボックス & エンジンカウル & シャークフィン
  const airbox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.65), bodyPaintMat);
  airbox.position.set(0, 0.68, -0.35);
  airbox.castShadow = true;
  carGroup.add(airbox);

  const tCam = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.03, 0.08), carAccentMat);
  tCam.position.set(0, 0.9, -0.22);
  carGroup.add(tCam);

  const engineCover = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.36, 1.15), bodyPaintMat);
  engineCover.position.set(0, 0.4, -0.82);
  engineCover.castShadow = true;
  carGroup.add(engineCover);

  const sharkFin = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.32, 1.0), carAccentMat);
  sharkFin.position.set(0, 0.7, -0.96);
  carGroup.add(sharkFin);

  // 左右サイドポッド & インテーク
  [-1, 1].forEach((side) => {
    const pod = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.28, 1.45), bodyPaintMat);
    pod.position.set(side * 0.48, 0.27, -0.18);
    pod.castShadow = true;
    carGroup.add(pod);

    const intake = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.08), carbonMat);
    intake.position.set(side * 0.48, 0.3, 0.55);
    carGroup.add(intake);

    const sideLine = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.04, 1.25), carAccentMat);
    sideLine.position.set(side * 0.48, 0.34, -0.2);
    carGroup.add(sideLine);
  });

  // フロントウイング
  const fWingMain = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.03, 0.42), carbonMat);
  fWingMain.position.set(0, 0.14, 2.38);
  fWingMain.castShadow = true;
  carGroup.add(fWingMain);

  const fWingFlap = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.025, 0.24), bodyPaintMat);
  fWingFlap.position.set(0, 0.2, 2.26);
  fWingFlap.rotation.x = 0.32;
  carGroup.add(fWingFlap);

  [-0.97, 0.97].forEach((x) => {
    const endplate = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.22, 0.48), carAccentMat);
    endplate.position.set(x, 0.22, 2.34);
    carGroup.add(endplate);
  });

  // リアウイング
  const rWingMain = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.04, 0.34), carbonMat);
  rWingMain.position.set(0, 0.88, -1.66);
  rWingMain.rotation.x = 0.18;
  rWingMain.castShadow = true;
  carGroup.add(rWingMain);

  const rWingFlap = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.035, 0.2), bodyPaintMat);
  rWingFlap.position.set(0, 0.98, -1.78);
  rWingFlap.rotation.x = 0.4;
  carGroup.add(rWingFlap);

  [-0.54, 0.54].forEach((x) => {
    const endplate = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.62, 0.5), carAccentMat);
    endplate.position.set(x, 0.72, -1.66);
    carGroup.add(endplate);
  });
  addStrut(carGroup, [-0.14, 0.4, -1.3], [-0.14, 0.86, -1.62], 0.02, carbonMat);
  addStrut(carGroup, [0.14, 0.4, -1.3], [0.14, 0.86, -1.62], 0.02, carbonMat);

  // タイヤ4本
  carGroup.add(createWheel(0.34, 0.32, -0.88, 1.42));
  carGroup.add(createWheel(0.34, 0.32, 0.88, 1.42));
  carGroup.add(createWheel(0.36, 0.42, -0.92, -1.35));
  carGroup.add(createWheel(0.36, 0.42, 0.92, -1.35));

  // サスペンションアーム（前後）
  [-1, 1].forEach((s) => {
    addStrut(carGroup, [s * 0.18, 0.28, 1.62], [s * 0.74, 0.34, 1.42], 0.018, carbonMat);
    addStrut(carGroup, [s * 0.24, 0.28, 1.15], [s * 0.74, 0.34, 1.42], 0.018, carbonMat);
    addStrut(carGroup, [s * 0.2, 0.32, -1.05], [s * 0.74, 0.36, -1.35], 0.02, carbonMat);
    addStrut(carGroup, [s * 0.2, 0.26, -1.42], [s * 0.74, 0.36, -1.35], 0.02, carbonMat);
  });

  // 床に落ちるソフトシャドウ（接地感アップ）
  const aoShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.7, 5.4),
    new THREE.MeshBasicMaterial({
      map: createShadowTexture(),
      transparent: true,
      depthWrite: false,
    })
  );
  aoShadow.rotation.x = -Math.PI / 2;
  aoShadow.position.set(0, 0.008, 0.15);
  carGroup.add(aoShadow);

  // マシンの配置と向き（斜め前がカメラ側を向くカッコいい角度）
  carGroup.position.set(0, 0, 0.2);
  carGroup.rotation.y = 0.38;
  scene.add(carGroup);

  // ---------- マウス視差 ----------
  const pointer = { x: 0, y: 0, smoothX: 0, smoothY: 0 };
  window.addEventListener("pointermove", (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  });

  // ---------- リサイズ対応 ----------
  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // ---------- 将来 game.js から色や天候を変えられるフック ----------
  window.Garage3D = {
    setCarColors(mainHex, accentHex) {
      if (mainHex) {
        bodyPaintMat.color.set(mainHex);
        accentLightR.color.set(mainHex);
        accentStripMatR.color.set(mainHex);
      }
      if (accentHex) {
        carAccentMat.color.set(accentHex);
        accentLightL.color.set(accentHex);
        accentStripMatL.color.set(accentHex);
      }
    },
    setTireColor(hex) {
      tireRingMat.color.set(hex);
    },
    setWeatherTint(weather) {
      if (weather === "wet" || weather === "heavy") {
        scene.background.set("#050d18");
        scene.fog.color.set("#050d18");
        overheadSpot.color.set("#93c5fd");
      } else {
        scene.background.set("#070b14");
        scene.fog.color.set("#070b14");
        overheadSpot.color.set("#e0f2fe");
      }
    },
  };

  // ---------- アニメーションループ ----------
  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    pointer.smoothX += (pointer.x - pointer.smoothX) * 0.04;
    pointer.smoothY += (pointer.y - pointer.smoothY) * 0.04;

    camera.position.x =
      2.35 +
      Math.sin(t * GARAGE_CONFIG.autoPanSpeed) * 1.15 +
      pointer.smoothX * GARAGE_CONFIG.mouseParallax;
    camera.position.y =
      1.72 +
      Math.sin(t * GARAGE_CONFIG.autoPanSpeed * 0.7) * 0.14 -
      pointer.smoothY * 0.25;
    camera.position.z =
      5.55 + Math.cos(t * GARAGE_CONFIG.autoPanSpeed * 0.6) * 0.35;

    camera.lookAt(baseLookAt);
    renderer.render(scene, camera);
  }
  animate();
})();