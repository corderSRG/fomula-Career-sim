// ========== ジュニアカート 3Dモデル生成モジュール（kart_model.js） ==========
// 座標系: ノーズは +Z 向き / タイヤ底面は正確に y = 0 / 単位はメートル
(() => {
  const DEFAULT_COMPOUND_COLORS = {
    soft: 0xef4444,
    medium: 0xeab308,
    hard: 0xf8fafc,
    inter: 0x22c55e,
    wet: 0x3b82f6,
  };

  function makeNumberPlateTexture(numText, bgHex = "#f8fafc", fgHex = "#0f172a") {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d");
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = fgHex;
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, 112, 112);
    ctx.fillStyle = fgHex;
    ctx.font = "bold 74px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(numText), 64, 68);
    const tex = new THREE.CanvasTexture(c);
    if ("SRGBColorSpace" in THREE) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeDefaultContactShadowTexture() {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(64, 64, 12, 64, 64, 60);
    g.addColorStop(0, "rgba(0, 0, 0, 0.52)");
    g.addColorStop(0.65, "rgba(0, 0, 0, 0.2)");
    g.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }

  /**
   * ジュニアカートモデルを生成
   * @param {object} THREE - Three.js 名前空間
   * @param {number} primaryHex - メインカラー（例: 0xe11d48）
   * @param {number} accentHex - アクセントカラー（例: 0xf8fafc）
   * @param {object} [opts]
   * @param {boolean} [opts.isPlayer=false]
   * @param {boolean} [opts.hasDriver=true] - ホーム画面は false（無人）、走行中は true
   * @param {string}  [opts.number="01"] - ゼッケン番号
   * @param {number}  [opts.driverHelmetColor]
   * @param {number}  [opts.driverStripeColor]
   * @param {number}  [opts.driverVisorColor]
   * @param {string}  [opts.compound="medium"]
   * @param {object}  [opts.contactShadowTex]
   */
  function createJuniorKart(THREE, primaryHex, accentHex, opts = {}) {
    const isPlayer = Boolean(opts.isPlayer);
    const hasDriver = opts.hasDriver !== false;
    const numberText = opts.number || (isPlayer ? "01" : "12");
    const helmetHex = opts.driverHelmetColor !== undefined
      ? opts.driverHelmetColor
      : (isPlayer ? 0xf8fafc : accentHex);
    const stripeHex = opts.driverStripeColor !== undefined
      ? opts.driverStripeColor
      : (isPlayer ? 0xe11d48 : 0xf8fafc);
    const visorHex = opts.driverVisorColor !== undefined
      ? opts.driverVisorColor
      : (isPlayer ? 0x0ea5e9 : 0x111827);
    const compoundMap = opts.compoundColors || DEFAULT_COMPOUND_COLORS;
    const initCompound = opts.compound || "medium";

    const root = new THREE.Group();
    const bodyGroup = new THREE.Group();
    root.add(bodyGroup);

    // マテリアル
    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: primaryHex,
      metalness: 0.35,
      roughness: 0.24,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14,
    });
    const accentMat = new THREE.MeshStandardMaterial({ color: accentHex, metalness: 0.3, roughness: 0.32 });
    const frameMat = new THREE.MeshStandardMaterial({ color: isPlayer ? 0xdc2626 : 0x334155, metalness: 0.72, roughness: 0.28 });
    const carbonMat = new THREE.MeshStandardMaterial({ color: 0x161b26, metalness: 0.25, roughness: 0.58 });
    const metalMat = new THREE.MeshStandardMaterial({ color: 0xb8c4d4, metalness: 0.86, roughness: 0.2 });
    const bumperMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.78, metalness: 0.1 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x14161a, roughness: 0.86, metalness: 0.05 });
    const stripeMat = new THREE.MeshBasicMaterial({ color: compoundMap[initCompound] || 0xeab308 });
    const glowCyanMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.8, roughness: 0.2 });
    const glowHotMat = new THREE.MeshStandardMaterial({ color: 0xff6b35, emissive: 0xff4d00, emissiveIntensity: 2.0, roughness: 0.2 });

    // 接触影
    const shadowTex = opts.contactShadowTex || makeDefaultContactShadowTexture();
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(2.05, 3.05),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.015;
    root.add(shadow);

    // ヘルパー: 2点間パイプ
    const addTube = (parent, p1, p2, r = 0.024, mat = frameMat) => {
      const curve = new THREE.LineCurve3(new THREE.Vector3(...p1), new THREE.Vector3(...p2));
      const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 1, r, 8, false), mat);
      mesh.castShadow = isPlayer;
      parent.add(mesh);
    };

    // --- 鋼管フレーム＆フロアパン ---
    [-1, 1].forEach((s) => {
      addTube(bodyGroup, [s * 0.28, 0.15, -0.82], [s * 0.28, 0.15, 0.86], 0.026);
      addTube(bodyGroup, [s * 0.42, 0.15, -0.50], [s * 0.42, 0.15, 0.48], 0.022);
      addTube(bodyGroup, [s * 0.28, 0.15, -0.46], [s * 0.42, 0.15, -0.46], 0.02);
      addTube(bodyGroup, [s * 0.28, 0.15,  0.42], [s * 0.42, 0.15,  0.42], 0.02);
      addTube(bodyGroup, [s * 0.28, 0.15,  0.78], [s * 0.50, 0.21,  0.78], 0.024, metalMat);
      addTube(bodyGroup, [s * 0.28, 0.15,  0.64], [s * 0.48, 0.21,  0.78], 0.018, metalMat);
    });
    addTube(bodyGroup, [-0.28, 0.15,  0.86], [0.28, 0.15,  0.86], 0.026);
    addTube(bodyGroup, [-0.28, 0.15,  0.50], [0.28, 0.15,  0.50], 0.024);
    addTube(bodyGroup, [-0.28, 0.15, -0.48], [0.28, 0.15, -0.48], 0.024);
    addTube(bodyGroup, [-0.28, 0.15, -0.82], [0.28, 0.15, -0.82], 0.026);

    const floorPan = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.025, 1.38), carbonMat);
    floorPan.position.set(0, 0.135, 0.18);
    floorPan.receiveShadow = true;
    floorPan.castShadow = isPlayer;
    bodyGroup.add(floorPan);

    // --- フロント＆リアバンパー ---
    const fBumperCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.56, 0.20, 0.96),
      new THREE.Vector3(-0.52, 0.20, 1.18),
      new THREE.Vector3(0, 0.21, 1.24),
      new THREE.Vector3(0.52, 0.20, 1.18),
      new THREE.Vector3(0.56, 0.20, 0.96),
    ]);
    const fBumper = new THREE.Mesh(new THREE.TubeGeometry(fBumperCurve, 22, 0.048, 10, false), bumperMat);
    fBumper.castShadow = isPlayer;
    bodyGroup.add(fBumper);

    const rBumper = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.19, 0.12), bumperMat);
    rBumper.position.set(0, 0.25, -1.16);
    rBumper.castShadow = isPlayer;
    bodyGroup.add(rBumper);
    [-0.74, 0.74].forEach((x) => {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.16, 0.28), bumperMat);
      cap.position.set(x, 0.25, -1.04);
      bodyGroup.add(cap);
    });
    const fTrim = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.045, 0.05), bodyMat);
    fTrim.position.set(0, 0.25, 1.22);
    const rTrim = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.05, 0.03), accentMat);
    rTrim.position.set(0, 0.26, -1.225);
    bodyGroup.add(fTrim, rTrim);

    // --- フロントカウル（ナッソーパネル）＋ゼッケンプレート ---
    const frontNose = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.56), bodyMat);
    frontNose.position.set(0, 0.24, 0.94);
    frontNose.rotation.x = 0.2;
    frontNose.castShadow = isPlayer;
    bodyGroup.add(frontNose);

    const nassau = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.34, 0.44), bodyMat);
    nassau.position.set(0, 0.46, 0.56);
    nassau.rotation.x = -0.62;
    nassau.castShadow = isPlayer;
    bodyGroup.add(nassau);

    const numPlate = new THREE.Mesh(
      new THREE.PlaneGeometry(0.28, 0.28),
      new THREE.MeshBasicMaterial({
        map: makeNumberPlateTexture(numberText, isPlayer ? "#f8fafc" : "#0f172a", isPlayer ? "#0f172a" : "#facc15"),
      })
    );
    numPlate.position.set(0, 0.54, 0.67);
    numPlate.rotation.x = -0.62;
    bodyGroup.add(numPlate);

    const hoopCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.22, 0.16, 0.44),
      new THREE.Vector3(-0.18, 0.56, 0.42),
      new THREE.Vector3(0, 0.62, 0.40),
      new THREE.Vector3(0.18, 0.56, 0.42),
      new THREE.Vector3(0.22, 0.16, 0.44),
    ]);
    bodyGroup.add(new THREE.Mesh(new THREE.TubeGeometry(hoopCurve, 16, 0.02, 8, false), frameMat));

    // --- サイドポッド（左右） ---
    [-1, 1].forEach((s) => {
      const pod = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.21, 0.82), bodyMat);
      pod.position.set(s * 0.605, 0.26, 0.03);
      pod.castShadow = isPlayer;
      pod.receiveShadow = true;
      bodyGroup.add(pod);

      const podStripe = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.075, 0.68), accentMat);
      podStripe.position.set(s * 0.722, 0.28, 0.03);
      bodyGroup.add(podStripe);

      const podInlet = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.12, 0.05), carbonMat);
      podInlet.position.set(s * 0.605, 0.26, 0.44);
      bodyGroup.add(podInlet);
    });

    // --- バケットシート（ホーム無人表示で見える造形） ---
    const seatMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.48, metalness: 0.18 });
    const padMat = new THREE.MeshStandardMaterial({ color: isPlayer ? 0x991b1b : 0x0f172a, roughness: 0.82 });
    const seatBase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.06, 0.38), seatMat);
    seatBase.position.set(0, 0.19, -0.14);
    const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.06), seatMat);
    seatBack.position.set(0, 0.38, -0.35);
    seatBack.rotation.x = -0.28;
    const seatPad = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.03, 0.32), padMat);
    seatPad.position.set(0, 0.225, -0.13);
    bodyGroup.add(seatBase, seatBack, seatPad);
    [-1, 1].forEach((s) => {
      const bolster = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 0.36), seatMat);
      bolster.position.set(s * 0.18, 0.30, -0.16);
      bolster.rotation.z = s * -0.12;
      bodyGroup.add(bolster);
    });

    // --- ステアリング・ラップタイマー・ペダル ---
    addTube(bodyGroup, [0, 0.20, 0.72], [0, 0.56, 0.28], 0.018, metalMat);
    const wheelGroup = new THREE.Group();
    wheelGroup.position.set(0, 0.58, 0.28);
    wheelGroup.rotation.x = -0.52;
    const steerRim = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.018, 8, 20), carbonMat);
    const steerTopMark = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.04, 0.04), accentMat);
    steerTopMark.position.y = 0.125;
    const steerSpoke = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.015), metalMat);
    const lapDash = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.065, 0.025),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x0284c7, emissiveIntensity: 0.45 })
    );
    lapDash.position.set(0, 0.045, 0.015);
    wheelGroup.add(steerRim, steerTopMark, steerSpoke, lapDash);
    bodyGroup.add(wheelGroup);

    [-0.12, 0.12].forEach((px) => {
      const pedal = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.13, 0.02), metalMat);
      pedal.position.set(px, 0.25, 0.76);
      pedal.rotation.x = -0.35;
      bodyGroup.add(pedal);
    });

    // --- リア車軸・ブレーキ・チェーンガード ---
    const rearAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 1.38, 12), metalMat);
    rearAxle.rotation.z = Math.PI / 2;
    rearAxle.position.set(0, 0.24, -0.78);
    const brakeDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.022, 18), metalMat);
    brakeDisc.rotation.z = Math.PI / 2;
    brakeDisc.position.set(-0.22, 0.24, -0.78);
    const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.08), frameMat);
    caliper.position.set(-0.22, 0.30, -0.70);
    const chainGuard = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.14, 0.50), carbonMat);
    chainGuard.position.set(0.32, 0.26, -0.58);
    bodyGroup.add(rearAxle, brakeDisc, caliper, chainGuard);

    // --- サイドエンジン＆チャンバー排気管（シート・ポッド・タイヤと非干渉） ---
    const engineGroup = new THREE.Group();
    engineGroup.position.set(0.34, 0.23, -0.28);
    const crankcase = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.14, 0.26), metalMat);
    crankcase.position.y = 0.06;
    const cylinder = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.19, 0.18), carbonMat);
    cylinder.position.y = 0.20;
    for (let i = 0; i < 4; i++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.014, 0.20), metalMat);
      fin.position.y = 0.14 + i * 0.042;
      engineGroup.add(fin);
    }
    const airbox = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.18, 12), bumperMat);
    airbox.rotation.x = Math.PI / 2;
    airbox.position.set(0.05, 0.14, 0.22);
    engineGroup.add(crankcase, cylinder, airbox);
    bodyGroup.add(engineGroup);

    const exhaustCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.34, 0.40, -0.37),
      new THREE.Vector3(0.38, 0.46, -0.60),
      new THREE.Vector3(0.34, 0.45, -0.84),
      new THREE.Vector3(0.28, 0.42, -1.06),
    ]);
    bodyGroup.add(new THREE.Mesh(new THREE.TubeGeometry(exhaustCurve, 18, 0.048, 10, false), carbonMat));
    const mufflerTip = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.18, 12), metalMat);
    mufflerTip.rotation.x = Math.PI / 2;
    mufflerTip.position.set(0.28, 0.42, -1.14);
    bodyGroup.add(mufflerTip);

    // レインライト＆ブースト炎
    const rainLightMat = new THREE.MeshStandardMaterial({ color: 0xff2222, emissive: 0xff0000, emissiveIntensity: 0.4 });
    const rainLight = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.06), rainLightMat);
    rainLight.position.set(0, 0.34, -1.21);
    bodyGroup.add(rainLight);

    const flameMat = new THREE.MeshBasicMaterial({
      color: 0xff7b00,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.85, 10), flameMat);
    flame.rotation.x = -Math.PI / 2;
    flame.position.set(0.28, 0.42, -1.62);
    bodyGroup.add(flame);

    // --- ヘルメット姿ドライバー（ホームは非表示、レース時は搭乗） ---
    const driverGroup = new THREE.Group();
    const suitMat = new THREE.MeshStandardMaterial({ color: primaryHex, roughness: 0.58, metalness: 0.12 });
    const suitAccentMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.52 });
    const gloveMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.72 });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.36, 0.21), suitMat);
    torso.position.set(0, 0.45, -0.14);
    torso.rotation.x = -0.18;
    torso.castShadow = isPlayer;
    const chestStripe = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.32, 0.22), suitAccentMat);
    chestStripe.position.set(0, 0.46, -0.135);
    chestStripe.rotation.x = -0.18;
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.032, 8, 16), gloveMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 0.64, -0.16);
    driverGroup.add(torso, chestStripe, collar);

    [-1, 1].forEach((s) => {
      addTube(driverGroup, [s * 0.09, 0.28, -0.05], [s * 0.115, 0.33, 0.34], 0.068, suitMat);
      addTube(driverGroup, [s * 0.115, 0.33, 0.34], [s * 0.115, 0.23, 0.70], 0.054, suitMat);
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.11, 0.16), gloveMat);
      boot.position.set(s * 0.115, 0.24, 0.71);
      driverGroup.add(boot);

      addTube(driverGroup, [s * 0.165, 0.59, -0.12], [s * 0.19, 0.49, 0.09], 0.05, suitMat);
      addTube(driverGroup, [s * 0.19, 0.49, 0.09], [s * 0.125, 0.58, 0.28], 0.044, suitMat);
      const glove = new THREE.Mesh(new THREE.SphereGeometry(0.046, 10, 8), gloveMat);
      glove.position.set(s * 0.125, 0.58, 0.28);
      driverGroup.add(glove);
    });

    const driverHead = new THREE.Group();
    driverHead.position.set(0, 0.79, -0.18);
    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.148, 16, 14),
      new THREE.MeshPhysicalMaterial({ color: helmetHex, metalness: 0.28, roughness: 0.14, clearcoat: 1.0 })
    );
    helmet.castShadow = isPlayer;
    const hStripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.052, 0.29, 0.305),
      new THREE.MeshStandardMaterial({ color: stripeHex, roughness: 0.25 })
    );
    hStripe.position.set(0, 0.02, -0.01);
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.20, 0.072, 0.11),
      new THREE.MeshStandardMaterial({ color: visorHex, metalness: 0.9, roughness: 0.1 })
    );
    visor.position.set(0, 0.015, 0.115);
    driverHead.add(helmet, hStripe, visor);
    driverGroup.add(driverHead);

    driverGroup.visible = hasDriver;
    bodyGroup.add(driverGroup);

    // --- アップグレードパーツ（開発ツリー等と連動して表示切替） ---
    const upgrades = {
      aero1: new THREE.Group(),
      aero2: new THREE.Group(),
      aero3: new THREE.Group(),
      pwr:   new THREE.Group(),
      rel:   new THREE.Group(),
    };
    const kSplit = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.03, 0.16), glowCyanMat);
    kSplit.position.set(0, 0.15, 1.24);
    upgrades.aero1.add(kSplit);
    [-0.58, 0.58].forEach((x) => {
      const dive = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.09, 0.22), accentMat);
      dive.position.set(x, 0.21, 1.12);
      upgrades.aero1.add(dive);
    });
    [-0.73, 0.73].forEach((x) => {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.14, 0.65), glowCyanMat);
      fin.position.set(x, 0.38, 0.02);
      upgrades.aero2.add(fin);
    });
    const rLip = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.04, 0.10), glowCyanMat);
    rLip.position.set(0, 0.37, -1.21);
    upgrades.aero2.add(rLip);
    [-0.44, 0.44].forEach((x) => {
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 1.22), glowCyanMat);
      skirt.position.set(x, 0.125, 0.12);
      upgrades.aero3.add(skirt);
    });
    const pwrRing = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.015, 8, 12), glowHotMat);
    pwrRing.position.set(0.28, 0.42, -1.23);
    const pwrHead = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.20), glowHotMat);
    pwrHead.position.set(0.34, 0.54, -0.28);
    upgrades.pwr.add(pwrRing, pwrHead);
    const greenGlow = new THREE.MeshStandardMaterial({ color: 0x4ade80, emissive: 0x22c55e, emissiveIntensity: 1.7 });
    [-0.735, 0.735].forEach((x) => {
      for (let i = 0; i < 3; i++) {
        const louver = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.14), greenGlow);
        louver.position.set(x, 0.34, 0.16 - i * 0.22);
        upgrades.rel.add(louver);
      }
    });
    Object.values(upgrades).forEach((g) => {
      g.visible = false;
      bodyGroup.add(g);
    });

    // --- 4輪ワイドカートタイヤ（底面 y = 0） ---
    const wheels = [];
    const wheelSpecs = [
      { x: -0.64, y: 0.21, z:  0.78, r: 0.21, w: 0.21, front: true },
      { x:  0.64, y: 0.21, z:  0.78, r: 0.21, w: 0.21, front: true },
      { x: -0.68, y: 0.24, z: -0.78, r: 0.24, w: 0.30, front: false },
      { x:  0.68, y: 0.24, z: -0.78, r: 0.24, w: 0.30, front: false },
    ];
    wheelSpecs.forEach((wp) => {
      const steerPivot = new THREE.Group();
      steerPivot.position.set(wp.x, wp.y, wp.z);
      const spinGroup = new THREE.Group();

      const tire = new THREE.Mesh(new THREE.CylinderGeometry(wp.r, wp.r, wp.w, 20), tireMat);
      tire.rotation.z = Math.PI / 2;
      tire.castShadow = isPlayer;
      spinGroup.add(tire);

      const rim = new THREE.Mesh(new THREE.CylinderGeometry(wp.r * 0.56, wp.r * 0.56, wp.w + 0.018, 12), metalMat);
      rim.rotation.z = Math.PI / 2;
      spinGroup.add(rim);

      const stripe = new THREE.Mesh(new THREE.TorusGeometry(wp.r * 0.78, 0.016, 6, 20), stripeMat);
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
      driverGroup,
      driverHead,
      setDriverVisible(visible) {
        driverGroup.visible = Boolean(visible);
      },
      setTireCompound(key) {
        stripeMat.color.setHex(compoundMap[key] || 0xeab308);
      },
      setUpgrades(flags = {}) {
        Object.keys(upgrades).forEach((k) => {
          if (k in flags) upgrades[k].visible = Boolean(flags[k]);
        });
      },
    };
  }

  window.KartModel = { createJuniorKart };
})();