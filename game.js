// ========== フォーミュラキャリア統合エンジン（game.js） ==========
// ★ コース・ライバル・タイヤ性能を変えたいときは、この CAREER_DATA を編集してください

const CAREER_DATA = {
  pointsTable: [25, 18, 15, 12, 10, 8, 6, 4, 2, 1, 0, 0],

  // タイヤ設定（lapDelta：1周あたりのタイム差。マイナスほど速い！）
  tires: {
    soft:   { label: "ソフト",     color: "#ef4444", wear: 8.5,  delta: { dry: -1.25, damp: 2.6,  wet: 5.8,  heavy: 8.8 } },
    medium: { label: "ミディアム", color: "#eab308", wear: 5.6,  delta: { dry: -0.55, damp: 2.3,  wet: 5.6,  heavy: 8.6 } },
    hard:   { label: "ハード",     color: "#e2e8f0", wear: 3.6,  delta: { dry:  0.0,  damp: 2.8,  wet: 6.2,  heavy: 9.0 } },
    inter:  { label: "インター",   color: "#22c55e", wear: 5.2,  delta: { dry:  2.2,  damp: -1.35, wet: -0.35, heavy: 2.7 } },
    wet:    { label: "ウェット",   color: "#3b82f6", wear: 4.5,  delta: { dry:  5.0,  damp: 0.7,  wet: -1.1, heavy: -1.9 } },
  },

  // 天候設定（intensity：雨粒Canvasの濃さ）
  weather: {
    dry:   { label: "ドライ",   icon: "☀", intensity: 0,    gripLoss: 0 },
    damp:  { label: "霧雨",     icon: "🌦", intensity: 0.32, gripLoss: 1.8 },
    wet:   { label: "本降り",   icon: "🌧", intensity: 0.68, gripLoss: 3.8 },
    heavy: { label: "豪雨",     icon: "⛈", intensity: 1.0,  gripLoss: 6.2 },
  },

  // ライバル一覧（リスペクト vs 因縁 の2軸を個別に記録）
  rivals: {
    ren: {
      id: "ren",
      name: "高橋 レン",
      team: "アステラ・レーシング",
      color: "#f97316",
      baseSkillOffset: 4,
      intro: "同じスタートラインのライバルだ。フロントローは俺がもらうぜ！",
      respectReply: "「……認めるよ、今日はお前の走りが一枚上手だった。次は負けねえからな！」",
      tensionReply: "「ハッ、燃えてきたぜ。次のレース、コーナーひとつだって譲らねえ！」",
    },
    elena: {
      id: "elena",
      name: "エレナ・ヴァイス",
      team: "ノヴァ・アカデミー",
      color: "#06b6d4",
      baseSkillOffset: 5,
      intro: "データと精密さで勝負するタイプ。ミスをしたら一気に抜き去るわ。",
      respectReply: "「素晴らしいペースマネジメントね。あなたとの走りは勉強になるわ。」",
      tensionReply: "「次は私のラインを塞げるかしら？ 予選から本気でいくわよ。」",
    },
    marco: {
      id: "marco",
      name: "マルコ・デ・ルカ",
      team: "ロッソ・コルサ",
      color: "#ef4444",
      baseSkillOffset: 6,
      intro: "プロの舞台は甘くない。勝負どころで踏み切れる奴だけが生き残る。",
      respectReply: "「見事な度胸だ！ お前のような選手と戦えるからレースはやめられない。」",
      tensionReply: "「面白くなってきたな。次のストレートで本当の速さを見せてやる。」",
    },
    champion: {
      id: "champion",
      name: "レオン・ヴァンデ",
      team: "アペックスGP",
      color: "#eab308",
      baseSkillOffset: 7,
      intro: "王座を望むなら、完璧な速さだけでなく嵐の中でも微笑んでみせろ。",
      respectReply: "「……なるほど、時代が動く音がするな。最高の戦いをありがとう。」",
      tensionReply: "「いい目だ。だが王者の椅子は、そんな簡単には明け渡さないぞ。」",
    },
  },

  // 4つのキャリアカテゴリ（各3戦＝全12戦）
  tiers: [
    {
      name: "ジュニアカート",
      rivalId: "ren",
      aiBase: 35,
      tierBoost: { pace: 0, engine: 0, chassis: 0, quali: 0 },
      races: [
        { name: "港湾ショートトラック", laps: 20, baseLapSec: 52.0, rainMode: "clear",   desc: "追い抜きしやすい開幕戦。まずはソフトとミディアムを使いこなそう。" },
        { name: "夕暮れの山麓サーキット", laps: 20, baseLapSec: 55.0, rainMode: "shower",  desc: "途中で霧雨の予報あり。インターへの切り替えタイミングがカギ。" },
        { name: "雨の地方選手権・最終戦", laps: 25, baseLapSec: 58.0, rainMode: "changing", desc: "霧雨から本降りへ移る昇格決定戦！ 得意な雨の走りで勝負しよう。" },
      ],
    },
    {
      name: "F4アカデミー",
      rivalId: "elena",
      aiBase: 49,
      tierBoost: { pace: 10, engine: 10, chassis: 10, quali: 8 },
      races: [
        { name: "富士裾野テクニカル", laps: 25, baseLapSec: 78.0, rainMode: "clear",     desc: "カーブが多くコーナリング性能が効く。フロントウイング強化が光る舞台。" },
        { name: "北海ハイスピード",   laps: 25, baseLapSec: 74.0, rainMode: "wet_start", desc: "濡れた路面から乾いていく展開。ドライタイヤへ戻す瞬間が熱い！" },
        { name: "アカデミー王座決定戦", laps: 30, baseLapSec: 82.0, rainMode: "shower",   desc: "エレナとの一騎打ち。予選アタックでフロントローを奪いに行こう。" },
      ],
    },
    {
      name: "フォーミュラプロ",
      rivalId: "marco",
      aiBase: 63,
      tierBoost: { pace: 22, engine: 22, chassis: 22, quali: 18 },
      races: [
        { name: "モンテ・コスタ市街地", laps: 30, baseLapSec: 86.0, rainMode: "clear",     desc: "壁が迫る難コース。安定感とセーフティカー時の戦略が勝敗を分ける。" },
        { name: "シルバーレイクGP",     laps: 30, baseLapSec: 84.0, rainMode: "changing",  desc: "天候がめまぐるしく変化。超高速ピットクルーと雨グリップが武器。" },
        { name: "アルプス最終決戦",     laps: 35, baseLapSec: 88.0, rainMode: "heavy_late", desc: "終盤に豪雨が迫る大一番。FLアタックとステイアウト判断が試される！" },
      ],
    },
    {
      name: "ワールドグランプリ",
      rivalId: "champion",
      aiBase: 76,
      tierBoost: { pace: 34, engine: 34, chassis: 34, quali: 30 },
      races: [
        { name: "トワイライト湾岸GP", laps: 30, baseLapSec: 90.0, rainMode: "clear",     desc: "世界中のファンが見守るナイトレース。純速さとタイヤ管理の総合戦。" },
        { name: "スコール・シンガGP", laps: 35, baseLapSec: 94.0, rainMode: "changing",  desc: "熱帯の豪雨と乾きかけ路面が交差する、屈指のサバイバルレース。" },
        { name: "グランドフィナーレ", laps: 35, baseLapSec: 91.0, rainMode: "heavy_late", desc: "すべての技術と絆が試される世界一決定戦。チェッカーをトップで駆け抜けろ！" },
      ],
    },
  ],

  aiNames: [
    "佐藤 カイト", "ルカ・ベルティ", "ノア・シュミット", "ダニエル・リム",
    "リアム・カーター", "鈴木 ミナ", "カルロス・ベガ", "テオ・ローラン",
    "アレックス・ハン", "フェリックス・マイヤー",
  ],
};

(() => {
  const SAVE_KEY = "formula_career_save_v1";

  // ========== ユーティリティ ==========
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const rand = (min, max) => min + Math.random() * (max - min);
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const fmtLap = (sec) => {
    const m = Math.floor(sec / 60);
    const s = (sec - m * 60).toFixed(2).padStart(5, "0");
    return `${m}:${s}`;
  };
  const fmtGap = (sec) => (sec <= 0.01 ? "LEAD" : `+${sec.toFixed(1)}s`);
  const decorate = (node) => {
    if (node && window.EasyJargon && typeof window.EasyJargon.decorateElement === "function") {
      window.EasyJargon.decorateElement(node);
    }
  };
  const getTechBonuses = () =>
    window.TechTree && typeof window.TechTree.getBonuses === "function"
      ? window.TechTree.getBonuses()
      : {};
  const getRd = () =>
    window.TechTree && typeof window.TechTree.getRd === "function"
      ? window.TechTree.getRd()
      : 0;
  const addRd = (amount) => {
    if (window.TechTree && typeof window.TechTree.addRd === "function") {
      window.TechTree.addRd(amount);
    }
  };

  // ========== 画面要素の取得（無ければ自動生成） ==========
  function ensureScreen(id) {
    let s = document.getElementById(id);
    if (!s) {
      s = document.createElement("section");
      s.id = id;
      s.className = "screen";
      s.hidden = true;
      const app = document.getElementById("app") || document.body;
      app.appendChild(s);
    }
    return s;
  }

  const screenTitle = document.getElementById("screen-title");
  const screenHome = ensureScreen("screen-home");
  const screenRace = ensureScreen("screen-race");
  const screenResult = ensureScreen("screen-result");

  function hideAllScreens() {
    document.querySelectorAll("section.screen").forEach((s) => {
      s.hidden = true;
    });
  }

  function showScreen(target) {
    hideAllScreens();
    if (target) target.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ========== 雨粒 Canvas アニメーション ==========
  const RainFX = (() => {
    let canvas = document.getElementById("rain-canvas");
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.id = "rain-canvas";
      document.body.appendChild(canvas);
    }
    const ctx = canvas.getContext("2d");
    let intensity = 0;
    let drops = [];
    let rafId = null;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    function syncDrops() {
      const target = Math.floor(intensity * 150);
      while (drops.length < target) {
        drops.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          len: rand(12, 28),
          spd: rand(10, 19),
        });
      }
      if (drops.length > target) drops.length = target;
    }

    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (intensity <= 0.01) {
        rafId = null;
        return;
      }
      syncDrops();
      ctx.strokeStyle = `rgba(186, 230, 253, ${0.18 + intensity * 0.34})`;
      ctx.lineWidth = intensity > 0.8 ? 1.6 : 1.1;
      ctx.beginPath();
      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.len * 0.28, d.y + d.len);
        d.x -= d.spd * 0.28;
        d.y += d.spd;
        if (d.y > canvas.height + 20 || d.x < -20) {
          d.y = -rand(10, 80);
          d.x = rand(0, canvas.width + 120);
        }
      }
      ctx.stroke();
      rafId = requestAnimationFrame(tick);
    }

    return {
      setWeather(wKey) {
        const w = CAREER_DATA.weather[wKey] || CAREER_DATA.weather.dry;
        intensity = w.intensity;
        if (window.Garage3D && typeof window.Garage3D.setWeatherTint === "function") {
          window.Garage3D.setWeatherTint(intensity > 0 ? "wet" : "dry");
        }
        if (intensity > 0 && rafId === null) {
          rafId = requestAnimationFrame(tick);
        } else if (intensity <= 0 && rafId === null) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
      },
    };
  })();

  // FL（パープル）バナー
  let flBannerEl = null;
  let flTimer = null;
  function showFlBanner(text) {
    if (!flBannerEl) {
      flBannerEl = el("div", "gm-fl-banner");
      flBannerEl.hidden = true;
      document.body.appendChild(flBannerEl);
    }
    flBannerEl.textContent = text;
    flBannerEl.hidden = false;
    if (flTimer) clearTimeout(flTimer);
    flTimer = setTimeout(() => {
      flBannerEl.hidden = true;
    }, 2800);
  }

  // ========== セーブ＆キャリア状態 ==========
  let career = loadCareer();
  let activeRace = null;
  let activeResult = null;

  function loadCareer() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return null;
  }

  function saveCareer() {
    if (!career) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(career));
    } catch {}
  }

  function createCareerFromOrigin(originResult) {
    const rivalsState = {};
    Object.keys(CAREER_DATA.rivals).forEach((id) => {
      rivalsState[id] = { respect: 32, tension: 35 };
    });

    const profileLine =
      typeof STORY_DATA !== "undefined" &&
      STORY_DATA.originProfiles &&
      STORY_DATA.originProfiles[originResult.origin]
        ? STORY_DATA.originProfiles[originResult.origin].homeLine
        : "「準備はいいか？ まずは1周ずつ自信を積み上げていこう！」";

    return {
      playerName: originResult.playerName || "ハヤト",
      origin: originResult.origin || "kart",
      originLabel: originResult.originLabel || "無名のカート出身",
      originBonuses: { ...(originResult.bonuses || {}) },
      baseStats: {
        pace: 34,
        racecraft: 32,
        wetSkill: 30,
        tireMgmt: 32,
        consistency: 34,
        quali: 32,
        engine: 32,
        chassis: 32,
        reliability: 38,
      },
      confidence: 70,
      tierIndex: 0,
      raceIndex: 0,
      seasonPoints: 0,
      careerPoints: 0,
      careerWins: 0,
      careerPodiums: 0,
      careerFL: 0,
      careerRaces: 0,
      careerCleared: false,
      lastPartnerLine: profileLine,
      history: [],
      rivals: rivalsState,
    };
  }

  function getCurrentTier() {
    return CAREER_DATA.tiers[clamp(career.tierIndex, 0, CAREER_DATA.tiers.length - 1)];
  }

  function getCurrentRaceDef() {
    const tier = getCurrentTier();
    return tier.races[clamp(career.raceIndex, 0, tier.races.length - 1)];
  }

  function getCurrentRival() {
    const tier = getCurrentTier();
    const def = CAREER_DATA.rivals[tier.rivalId] || CAREER_DATA.rivals.ren;
    const rel = career.rivals[def.id] || { respect: 30, tension: 30 };
    return { def, rel };
  }

  function getRivalRelationLabel(rel) {
    if (rel.respect >= 65 && rel.tension >= 60) return "宿命の好敵手";
    if (rel.respect >= 65) return "認め合う好敵手";
    if (rel.tension >= 65) return "火花散る因縁";
    if (rel.respect >= 45 || rel.tension >= 45) return "意識し合う相手";
    return "初対面のライバル";
  }

  // プロローグ・開発ツリー・自信度・カテゴリ補正をすべて合算
  function getEffectiveStats() {
    const tier = getCurrentTier();
    const tb = tier.tierBoost || {};
    const ob = career.originBonuses || {};
    const tc = getTechBonuses();
    const confBonus = Math.round((career.confidence - 50) * 0.08);

    const b = career.baseStats;
    return {
      pace:        b.pace        + (ob.pace || 0)        + (tc.pace || 0)        + (tb.pace || 0) + confBonus,
      racecraft:   b.racecraft   + (ob.racecraft || 0)   + (tc.overtake || 0)    + (tb.pace || 0) * 0.4,
      wetSkill:    b.wetSkill    + (ob.wetSkill || 0)    + (tc.wetSkill || 0)    + Math.round((tb.pace || 0) * 0.3),
      tireMgmt:    b.tireMgmt    + (ob.tireMgmt || 0)    + Math.round((tb.chassis || 0) * 0.3),
      consistency: b.consistency + (ob.consistency || 0) + (tc.consistency || 0) + Math.round((tb.chassis || 0) * 0.2),
      quali:       b.quali       + (ob.pace || 0)        + (tc.quali || 0)       + (tb.quali || 0) + Math.max(0, confBonus),
      engine:      b.engine      + (tc.engine || 0)      + (tb.engine || 0),
      chassis:     b.chassis     + (tc.chassis || 0)     + (tb.chassis || 0),
      reliability: b.reliability + (tc.reliability || 0) + Math.round((tb.engine || 0) * 0.3),
      rainGrip:    (tc.rainGrip || 0),
      pitTime:     (tc.pitTime || 0),
      flCost:      (tc.flCost || 0),
      rivalBoost:  (tc.rivalBoost || 0),
      overtake:    (tc.overtake || 0),
    };
  }

  // ========== タイトル画面に「つづきから」ボタンを追加 ==========
  function refreshTitleContinueButton() {
    if (!screenTitle) return;
    let btn = document.getElementById("btn-continue-career");
    if (!career) {
      if (btn) btn.remove();
      return;
    }
    const tier = getCurrentTier();
    const raceNo = career.raceIndex + 1;
    const label = career.careerCleared
      ? `つづきから（${career.playerName}・王者クリア済）`
      : `つづきから（${career.playerName}・${tier.name} 第${raceNo}戦）`;

    if (!btn) {
      btn = el("button", "gm-btn gm-btn-cyan gm-btn-continue");
      btn.id = "btn-continue-career";
      btn.type = "button";
      const startBtn = document.getElementById("btn-start");
      if (startBtn && startBtn.parentElement) {
        startBtn.parentElement.appendChild(btn);
      } else {
        screenTitle.appendChild(btn);
      }
      btn.addEventListener("click", () => {
        if (!career) return;
        renderHome();
        showScreen(screenHome);
      });
    }
    btn.textContent = label;
  }

  // ========== プロローグ完了フック ==========
  window.onPrologueComplete = (result) => {
    const hadOldSave = Boolean(career);
    career = createCareerFromOrigin(result);

    // 2周目以降の新規キャリアなら開発ツリーも初期化して新鮮にスタート
    if (hadOldSave && window.TechTree && typeof window.TechTree.reset === "function") {
      window.TechTree.reset();
    }
    // シミュレーター出身ボーナスなどの初期 R&D を付与
    const bonusRd = result.bonuses && result.bonuses.rd ? result.bonuses.rd : 0;
    if (bonusRd > 0) addRd(bonusRd);

    saveCareer();
    refreshTitleContinueButton();
    renderHome();
    showScreen(screenHome);
  };

  // ========== ホーム画面 ==========
  function renderHome() {
    if (!career) return;
    RainFX.setWeather("dry");

    const tier = getCurrentTier();
    const raceDef = getCurrentRaceDef();
    const { def: rivalDef, rel: rivalRel } = getCurrentRival();
    const eff = getEffectiveStats();
    const rd = getRd();

    screenHome.innerHTML = "";

    // トップバー
    const top = el("div", "gm-topbar");
    const topL = el("div", "gm-topbar-left");
    topL.append(
      el("span", "gm-tier-badge", career.careerCleared ? "WORLD CHAMPION" : tier.name),
      el("strong", "", `${career.playerName}`),
      el("span", "gm-chip", career.originLabel)
    );
    const topR = el("div", "gm-topbar-right");
    const rdPill = el("span", "gm-rd-pill", `R&D: ${rd} pt`);
    rdPill.id = "home-rd-pill";
    const btnTitle = el("button", "gm-btn gm-btn-sm", "タイトル");
    btnTitle.type = "button";
    btnTitle.addEventListener("click", () => {
      refreshTitleContinueButton();
      showScreen(screenTitle);
    });
    topR.append(rdPill, btnTitle);
    top.append(topL, topR);
    screenHome.appendChild(top);

    // パートナー（水野ケン）の一言
    const partnerBox = el("div", "gm-partner-box");
    const pAv = el("div", "gm-partner-avatar", "水");
    const pBody = el("div");
    pBody.append(el("div", "gm-partner-name", "担当エンジニア・水野 ケン"));
    const pLine = el("p", "gm-partner-line", career.lastPartnerLine);
    pLine.id = "home-partner-line";
    decorate(pLine);
    pBody.append(pLine);
    partnerBox.append(pAv, pBody);
    screenHome.appendChild(partnerBox);

    // KPI 4枚
    const kpis = el("div", "gm-kpis");
    const makeKpi = (label, value, cls) => {
      const box = el("div", `gm-kpi ${cls || ""}`);
      const sp = el("span", "", label);
      decorate(sp);
      box.append(sp, el("strong", "", value));
      return box;
    };
    kpis.append(
      makeKpi("自信・勢い（コンディション連動）", `${Math.round(career.confidence)}`, "is-cyan"),
      makeKpi("今期のポイント", `${career.seasonPoints} pt`, "is-accent"),
      makeKpi("優勝 / 表彰台", `${career.careerWins}勝 / ${career.careerPodiums}回`, ""),
      makeKpi("ファステストラップ", `${career.careerFL}回`, "is-purple")
    );
    screenHome.appendChild(kpis);

    // メイン2カラム：次のレース + ライバル関係
    const row1 = el("div", "gm-grid-2");

    const nextCard = el("div", "gm-card");
    const nextTitle = el("h2", "gm-card-title", `第${career.raceIndex + 1}戦 / 全${tier.races.length}戦`);
    const nextChip = el("span", "gm-chip is-cyan", raceDef.rainMode === "clear" ? "☀ 晴れ予報" : "🌧 雨の気配あり");
    nextTitle.appendChild(nextChip);
    const raceNameEl = el("div", "gm-next-race-title", raceDef.name);
    raceNameEl.id = "next-race-name";
    decorate(raceNameEl);
    const raceDesc = el("p", "gm-meta", `${raceDef.laps}周 / ${raceDef.desc}`);
    decorate(raceDesc);

    const actions = el("div", "gm-actions-row");
    actions.style.marginTop = "14px";
    const btnRace = el("button", "gm-btn gm-btn-primary gm-btn-lg", career.careerCleared ? "エキシビションに出走" : "予選＆決勝スタート！");
    btnRace.type = "button";
    btnRace.addEventListener("click", startRace);
    const btnTech = el("button", "gm-btn gm-btn-cyan", `開発ツリー（${rd} pt）`);
    btnTech.id = "btn-open-tech";
    btnTech.type = "button";
    btnTech.addEventListener("click", () => {
      if (window.TechTree && typeof window.TechTree.open === "function") {
        window.TechTree.open(screenHome);
      }
    });
    actions.append(btnRace, btnTech);
    nextCard.append(nextTitle, raceNameEl, raceDesc, actions);

    // ライバル2軸カード
    const rivalCard = el("div", "gm-card");
    const rHead = el("h2", "gm-card-title", "注目ライバル");
    rHead.appendChild(el("span", "gm-chip is-gold", getRivalRelationLabel(rivalRel)));
    const rName = el("div", "gm-next-race-title", rivalDef.name);
    rName.style.color = rivalDef.color;
    const rTeam = el("div", "gm-meta", `${rivalDef.team} / ${rivalDef.intro}`);
    decorate(rTeam);

    const makeBar = (label, val, fillCls) => {
      const wrap = el("div", "gm-stat-row");
      wrap.append(el("span", "", label));
      const tr = el("div", "gm-bar-track");
      const fl = el("div", `gm-bar-fill ${fillCls}`);
      fl.style.width = `${clamp(val, 0, 100)}%`;
      tr.appendChild(fl);
      wrap.append(tr, el("span", "gm-stat-val", String(Math.round(val))));
      return wrap;
    };
    const barsWrap = el("div");
    barsWrap.style.marginTop = "12px";
    barsWrap.append(
      makeBar("リスペクト", rivalRel.respect, "gm-bar-cyan"),
      makeBar("因縁・緊張感", rivalRel.tension, "gm-bar-red")
    );
    const rNote = el("p", "gm-meta", "※リスペクトは安定感、因縁は直接対決の燃え上がり（追い抜き力）につながります。");
    decorate(rNote);
    rivalCard.append(rHead, rName, rTeam, barsWrap, rNote);

    row1.append(nextCard, rivalCard);
    screenHome.appendChild(row1);

    // 能力値サマリー＆過去リザルト
    const row2 = el("div", "gm-grid-2");

    const statCard = el("div", "gm-card");
    const statTitle = el("h2", "gm-card-title", "ドライバー ＆ マシン総合力（開発反映）");
    statCard.append(
      statTitle,
      makeBar("純速さ",       eff.pace,        "gm-bar-purple"),
      makeBar("エンジン",     eff.engine,      "gm-bar-red"),
      makeBar("コーナリング", eff.chassis,     "gm-bar-cyan"),
      makeBar("雨適性",       eff.wetSkill + eff.rainGrip, "gm-bar-green"),
      makeBar("予選アタック", eff.quali,       "gm-bar-amber"),
      makeBar("信頼性",       eff.reliability, "gm-bar-green")
    );
    row2.appendChild(statCard);

    const histCard = el("div", "gm-card");
    histCard.appendChild(el("h2", "gm-card-title", "キャリア戦績"));
    if (career.history.length === 0) {
      histCard.appendChild(el("p", "gm-meta", "まだレース記録はありません。最初の1戦で名前を刻もう！"));
    } else {
      const list = el("div", "gm-history-list");
      career.history.slice(-8).reverse().forEach((h) => {
        const cls = h.rank === 1 ? "is-gold" : h.rank <= 3 ? "is-green" : h.fl ? "is-purple" : "";
        list.appendChild(el("span", `gm-chip ${cls}`, `${h.race}: P${h.rank}${h.fl ? " ★FL" : ""}`));
      });
      histCard.appendChild(list);
    }
    const resetWrap = el("div");
    resetWrap.style.marginTop = "16px";
    const btnReset = el("button", "gm-btn gm-btn-sm gm-btn-danger", "キャリアを最初からやり直す");
    btnReset.type = "button";
    btnReset.addEventListener("click", () => {
      if (!window.confirm("キャリア記録と開発ツリーをリセットしてタイトルへ戻りますか？")) return;
      localStorage.removeItem(SAVE_KEY);
      career = null;
      if (window.TechTree && typeof window.TechTree.reset === "function") {
        window.TechTree.reset();
      }
      refreshTitleContinueButton();
      showScreen(screenTitle);
    });
    resetWrap.appendChild(btnReset);
    histCard.appendChild(resetWrap);
    row2.appendChild(histCard);

    screenHome.appendChild(row2);
  }

  // ========== レース準備＆天候タイムライン生成 ==========
  function buildWeatherTimeline(totalLaps, mode) {
    const line = [];
    for (let lap = 1; lap <= totalLaps; lap++) {
      const p = lap / totalLaps;
      let w = "dry";
      if (mode === "shower") {
        if (p >= 0.4 && p < 0.7) w = "damp";
        else if (p >= 0.7 && p < 0.85) w = "wet";
      } else if (mode === "changing") {
        if (p < 0.25) w = "dry";
        else if (p < 0.45) w = "damp";
        else if (p < 0.8) w = "wet";
        else w = "damp";
      } else if (mode === "wet_start") {
        if (p < 0.35) w = "wet";
        else if (p < 0.65) w = "damp";
        else w = "dry";
      } else if (mode === "heavy_late") {
        if (p < 0.35) w = "dry";
        else if (p < 0.55) w = "damp";
        else if (p < 0.72) w = "wet";
        else w = "heavy";
      }
      line.push(w);
    }
    return line;
  }

  function suggestTire(wKey) {
    if (wKey === "heavy") return "wet";
    if (wKey === "wet") return "wet";
    if (wKey === "damp") return "inter";
    return "medium";
  }

  function startRace() {
    if (!career) return;
    const tier = getCurrentTier();
    const raceDef = getCurrentRaceDef();
    const { def: rivalDef, rel: rivalRel } = getCurrentRival();
    const eff = getEffectiveStats();
    const weatherTimeline = buildWeatherTimeline(raceDef.laps, raceDef.rainMode);
    const startWeather = weatherTimeline[0];
    const startTire = suggestTire(startWeather);

    // 12台のグリッド（自分 + ライバル + AI 10台）
    const cars = [];
    cars.push({
      id: "player",
      name: career.playerName,
      isPlayer: true,
      isRival: false,
      isRookie: career.tierIndex < 2 || career.careerRaces < 5,
      skill: (eff.pace * 0.4 + eff.engine * 0.2 + eff.chassis * 0.25 + eff.quali * 0.15),
      qualiScore: eff.quali * 0.6 + eff.engine * 0.2 + eff.chassis * 0.2 + rand(-5, 6),
      tire: startTire,
      tireLife: 100,
      condition: 100,
      totalTime: 0,
      bestLap: Infinity,
      lastLap: 0,
      wetAdapt: eff.wetSkill + eff.rainGrip * 0.7,
    });

    const rivalSkill = tier.aiBase + rivalDef.baseSkillOffset;
    cars.push({
      id: "rival",
      name: rivalDef.name,
      isPlayer: false,
      isRival: true,
      isRookie: career.tierIndex === 0,
      skill: rivalSkill,
      qualiScore: rivalSkill + rand(-3, 5),
      tire: startTire,
      tireLife: 100,
      condition: 100,
      totalTime: 0,
      bestLap: Infinity,
      lastLap: 0,
      wetAdapt: rivalSkill * 0.75,
    });

    const shuffled = [...CAREER_DATA.aiNames].sort(() => Math.random() - 0.5);
    shuffled.forEach((name, idx) => {
      const sk = tier.aiBase + rand(-8, 4.5);
      cars.push({
        id: `ai_${idx}`,
        name,
        isPlayer: false,
        isRival: false,
        isRookie: idx < 3,
        skill: sk,
        qualiScore: sk + rand(-5, 5),
        tire: startTire,
        tireLife: 100,
        condition: 100,
        totalTime: 0,
        bestLap: Infinity,
        lastLap: 0,
        wetAdapt: sk * 0.65,
      });
    });

    // 予選順位の決定
    cars.sort((a, b) => b.qualiScore - a.qualiScore);
    cars.forEach((c, idx) => {
      c.grid = idx + 1;
      c.totalTime = idx * 0.35; // スタート時のわずかな隊列差
    });

    const playerCar = cars.find((c) => c.isPlayer);
    const rivalCar = cars.find((c) => c.isRival);

    activeRace = {
      tier,
      raceDef,
      rivalDef,
      rivalRel,
      eff,
      totalLaps: raceDef.laps,
      lap: 0,
      weatherTimeline,
      currentWeather: startWeather,
      cars,
      playerCar,
      rivalCar,
      qualGrid: playerCar.grid,
      fastestLap: { time: Infinity, holderId: null, holderName: "—" },
      safetyCarLaps: 0,
      paceMode: "normal",
      pitQueued: false,
      pitTire: startTire,
      zoomMode: false,
      zoomReason: "",
      started: false,
      finished: false,
      overtakes: 0,
      pitStops: 0,
      hadMismatch: false,
      flTaken: false,
      troubleCount: 0,
      rainLaps: 0,
      prevPlayerRank: playerCar.grid,
      prevRivalAhead: rivalCar.grid < playerCar.grid,
      log: [],
    };

    const qText =
      playerCar.grid === 1
        ? `素晴らしい走りだ！ 見事ポールポジション獲得！`
        : playerCar.grid === 2
        ? `ナイスアタック！ フロントロー（2番手）を確保した！`
        : `予選 ${playerCar.grid}番手グリッド。スタートから前を狙っていこう！`;
    addRaceLog(0, "good", "予選結果", qText);

    RainFX.setWeather(startWeather);
    renderRace();
    showScreen(screenRace);
  }

  function addRaceLog(lap, kind, title, text) {
    if (!activeRace) return;
    activeRace.log.unshift({ lap, kind, title, text });
    if (activeRace.log.length > 36) activeRace.log.length = 36;
  }

  function getSortedCars() {
    return [...activeRace.cars].sort((a, b) => a.totalTime - b.totalTime);
  }

  // ========== 1周分のシミュレーション ==========
  function simulateOneLap() {
    const r = activeRace;
    r.lap += 1;
    const prevWeather = r.currentWeather;
    r.currentWeather = r.weatherTimeline[Math.min(r.lap - 1, r.totalLaps - 1)] || "dry";
    const wInfo = CAREER_DATA.weather[r.currentWeather];
    const weatherChanged = r.lap > 1 && prevWeather !== r.currentWeather;

    if (r.currentWeather !== "dry") r.rainLaps += 1;
    RainFX.setWeather(r.currentWeather);

    let zoomTrigger = "";
    if (weatherChanged) {
      zoomTrigger = `天候変化！ ${CAREER_DATA.weather[prevWeather].label} → ${wInfo.label}`;
      addRaceLog(r.lap, "rain", "天候変化", `路面が${wInfo.label}に変わった！ タイヤ判断のチャンスだ。`);
    }

    // 中盤にたまに出るセーフティカー演出（1回だけ）
    if (
      r.safetyCarLaps === 0 &&
      r.lap >= Math.floor(r.totalLaps * 0.35) &&
      r.lap <= Math.floor(r.totalLaps * 0.72) &&
      Math.random() < (r.currentWeather === "heavy" ? 0.14 : 0.05)
    ) {
      r.safetyCarLaps = 2;
      zoomTrigger = "セーフティカー出動！ ピットインの大チャンス";
      addRaceLog(r.lap, "sc", "セーフティカー", "コース上で停車車両あり。セーフティカー先導で隊列が縮まるぞ！");
    }

    const isSC = r.safetyCarLaps > 0;
    const preSorted = getSortedCars();
    const prevRanks = new Map();
    preSorted.forEach((c, i) => prevRanks.set(c.id, i + 1));

    // 全車 1周計算
    r.cars.forEach((car) => {
      const tireSpec = CAREER_DATA.tires[car.tire] || CAREER_DATA.tires.medium;
      let tireDelta = tireSpec.delta[r.currentWeather];
      const wearDrop = tireSpec.wear * (isSC ? 0.3 : 1);

      let paceDelta = 0;
      let extraWear = 0;
      let condDrop = isSC ? 0.2 : 1.0;

      if (car.isPlayer) {
        // プレイヤーのピット実行
        if (r.pitQueued) {
          const baseLoss = isSC ? 9.5 : 19.0;
          const pitLoss = Math.max(8.0, baseLoss - r.eff.pitTime);
          car.totalTime += pitLoss;
          car.tire = r.pitTire;
          car.tireLife = 100;
          car.condition = clamp(car.condition + 4, 15, 100);
          r.pitQueued = false;
          r.pitStops += 1;
          addRaceLog(
            r.lap,
            "good",
            "ピットイン完了",
            `${CAREER_DATA.tires[car.tire].label}へ交換！ ロス ${pitLoss.toFixed(1)}秒でコース復帰。`
          );
          if (r.rivalCar.tire !== suggestTire(r.currentWeather)) {
            addRaceLog(r.lap, "good", "アンダーカット好機", "ライバルより先に適正タイヤを入れた！ 一気に差を縮めよう！");
          }
          // 交換後のタイヤ性能を使う
          tireDelta = CAREER_DATA.tires[car.tire].delta[r.currentWeather];
        }

        if (tireDelta > 2.0) r.hadMismatch = true;

        // ペースモード反映
        if (r.paceMode === "push") {
          paceDelta = -0.68;
          extraWear = 2.6;
          condDrop = 2.1;
        } else if (r.paceMode === "save") {
          paceDelta = 0.55;
          extraWear = -2.2;
          condDrop = 0.3;
        } else if (r.paceMode === "fl") {
          const red = clamp((r.eff.flCost || 0) / 100, 0, 0.55);
          paceDelta = -1.45;
          extraWear = 5.2 * (1 - red);
          condDrop = 4.6 * (1 - red);
        }

        // ライバル接近ボーナス
        const gapToRival = Math.abs(car.totalTime - r.rivalCar.totalTime);
        const tensionBoost = r.rivalRel.tension >= 60 ? 0.25 : 0.08;
        if (gapToRival <= 2.2) {
          paceDelta -= (r.eff.rivalBoost * 0.04 + tensionBoost);
        }

        // 低信頼性時の小さなトラブル（理不尽なリタイアにはせず立て直し可能に）
        const relRisk = clamp((60 - r.eff.reliability) * 0.0012, 0.002, 0.035);
        if (!isSC && r.troubleCount === 0 && r.lap > 3 && Math.random() < relRisk) {
          r.troubleCount += 1;
          car.totalTime += 2.6;
          zoomTrigger = zoomTrigger || "マシンに小さな違和感発生！";
          addRaceLog(r.lap, "warn", "軽微なトラブル", "わずかな熱だれでタイムロス。信頼性の開発で抑えられるぞ！");
        }

        car.condition = clamp(car.condition - condDrop, 18, 100);
        car.tireLife = clamp(car.tireLife - Math.max(1.2, wearDrop + extraWear), 5, 100);

        // FLアタックは1周限定で標準へ戻す（連続で体力溶かし防止）
        if (r.paceMode === "fl") r.paceMode = "normal";
      } else {
        // AIのピット判断（適正タイヤに0〜1周遅れで切り替えるのでアンダーカットが楽しい！）
        const idealTire = suggestTire(r.currentWeather);
        const mismatch = tireSpec.delta[r.currentWeather] > 2.0;
        const needPit = car.tireLife < 22 || (mismatch && Math.random() < 0.65);
        if (needPit && r.lap < r.totalLaps - 1) {
          car.totalTime += isSC ? 10.5 : 20.5;
          car.tire = idealTire;
          car.tireLife = 100;
        } else {
          car.tireLife = clamp(car.tireLife - wearDrop * rand(0.9, 1.12), 8, 100);
        }
      }

      // タイヤ消耗ペナルティ
      const wearPenalty = car.tireLife < 30 ? (30 - car.tireLife) * 0.11 : 0;
      const condPenalty = car.isPlayer && car.condition < 45 ? (45 - car.condition) * 0.03 : 0;

      // 雨のスキル補正（ドライ時は通常の速さ、雨時は wetAdapt が強く効く）
      const wetFactor = wInfo.intensity;
      const effSkill = car.skill * (1 - wetFactor * 0.35) + car.wetAdapt * (wetFactor * 0.55);
      const skillOffset = (effSkill - 45) * 0.065;
      const noiseRange = car.isPlayer ? Math.max(0.22, 0.72 - r.eff.consistency * 0.008) : 0.62;

      let lapTime =
        r.raceDef.baseLapSec +
        wInfo.gripLoss +
        tireDelta +
        wearPenalty +
        condPenalty +
        paceDelta -
        skillOffset +
        rand(-noiseRange, noiseRange);

      if (isSC) {
        lapTime = r.raceDef.baseLapSec + 18 + rand(-0.4, 0.4);
      }
      lapTime = Math.max(r.raceDef.baseLapSec * 0.84, lapTime);

      car.lastLap = lapTime;
      car.totalTime += lapTime;

      // ファステストラップ判定
      if (!isSC && lapTime < car.bestLap) car.bestLap = lapTime;
      if (!isSC && lapTime < r.fastestLap.time) {
        const wasPlayer = r.fastestLap.holderId === "player";
        r.fastestLap = {
          time: lapTime,
          holderId: car.id,
          holderName: car.name,
        };
        if (car.isPlayer) {
          r.flTaken = true;
          career.confidence = clamp(career.confidence + 3, 20, 100);
          addRaceLog(r.lap, "fl", "パープル！（FL更新）", `全体最速の1周を記録！（${fmtLap(lapTime)}）`);
          showFlBanner(`★ ファステストラップ更新！ ${fmtLap(lapTime)}`);
          zoomTrigger = zoomTrigger || "パープル・ファステストラップ更新！";
        } else if (wasPlayer) {
          addRaceLog(r.lap, "warn", "FL塗り替え", `${car.name}が最速タイムを更新（${fmtLap(lapTime)}）`);
        }
      }
    });

    // セーフティカー時は車間を圧縮
    if (isSC) {
      const sorted = getSortedCars();
      const leadTime = sorted[0].totalTime;
      sorted.forEach((c, idx) => {
        c.totalTime = leadTime + idx * 0.55;
      });
      r.safetyCarLaps -= 1;
      if (r.safetyCarLaps === 0) {
        addRaceLog(r.lap, "sc", "レース再開", "セーフティカーが退避！ 再スタートの一瞬を狙え！");
        zoomTrigger = "リスタート！ 一気に順位を上げるチャンス";
      }
    }

    // 順位変動・オーバーテイク・ライバル対決チェック
    const postSorted = getSortedCars();
    const newRank = postSorted.findIndex((c) => c.isPlayer) + 1;
    const rivalRank = postSorted.findIndex((c) => c.isRival) + 1;

    if (newRank < r.prevPlayerRank) {
      const gained = r.prevPlayerRank - newRank;
      r.overtakes += gained;
      if (gained >= 2) {
        addRaceLog(r.lap, "good", "怒涛の追い上げ", `一気に${gained}台をオーバーテイク！（現在 P${newRank}）`);
      }
    }

    const rivalAheadNow = rivalRank < newRank;
    if (r.prevRivalAhead && !rivalAheadNow) {
      addRaceLog(r.lap, "good", "ライバル撃破！", `${r.rivalDef.name}をオーバーテイクして前に出た！`);
      career.confidence = clamp(career.confidence + 2, 20, 100);
      zoomTrigger = zoomTrigger || `${r.rivalDef.name}とのバトルを制した！`;
    } else if (Math.abs(r.playerCar.totalTime - r.rivalCar.totalTime) <= 1.5 && r.lap < r.totalLaps) {
      zoomTrigger = zoomTrigger || `${r.rivalDef.name}とテール・トゥ・ノーズ！`;
    }

    r.prevPlayerRank = newRank;
    r.prevRivalAhead = rivalAheadNow;

    // タイヤ警告・終盤チェック
    const ideal = suggestTire(r.currentWeather);
    const mismatchNow = CAREER_DATA.tires[r.playerCar.tire].delta[r.currentWeather] > 2.0;
    if (mismatchNow) {
      zoomTrigger = zoomTrigger || `スリップ注意！ ${CAREER_DATA.tires[ideal].label}へのピットイン推奨`;
    } else if (r.playerCar.tireLife < 26) {
      zoomTrigger = zoomTrigger || `タイヤ限界間近（残 ${Math.round(r.playerCar.tireLife)}%）`;
    } else if (r.totalLaps - r.lap <= 2 && r.lap < r.totalLaps) {
      zoomTrigger = zoomTrigger || `ファイナルラップ目前！（残り ${r.totalLaps - r.lap} 周）`;
    }

    if (zoomTrigger && r.lap < r.totalLaps) {
      r.zoomMode = true;
      r.zoomReason = zoomTrigger;
    }

    return Boolean(zoomTrigger);
  }

  function advanceLaps(requestedCount) {
    if (!activeRace || activeRace.finished) return;
    if (!activeRace.started) activeRace.started = true;

    const count = activeRace.pitQueued ? 1 : requestedCount;
    for (let i = 0; i < count; i++) {
      if (activeRace.lap >= activeRace.totalLaps) break;
      const shouldZoom = simulateOneLap();
      if (activeRace.lap >= activeRace.totalLaps) {
        finishRace();
        return;
      }
      if (shouldZoom && count > 1) break;
    }
    renderRace();
  }

  // ========== レース画面の描画 ==========
  function renderRace() {
    const r = activeRace;
    if (!r) return;
    const sorted = getSortedCars();
    const playerRank = sorted.findIndex((c) => c.isPlayer) + 1;
    const rivalRank = sorted.findIndex((c) => c.isRival) + 1;
    const leadTime = sorted[0].totalTime;
    const pTire = CAREER_DATA.tires[r.playerCar.tire];
    const wInfo = CAREER_DATA.weather[r.currentWeather];
    const mismatch = pTire.delta[r.currentWeather] > 2.0;
    const idealTire = suggestTire(r.currentWeather);

    screenRace.innerHTML = "";

    // ヘッダー
    const top = el("div", "gm-topbar");
    const topL = el("div", "gm-topbar-left");
    topL.append(
      el("span", "gm-tier-badge", r.tier.name),
      el("strong", "", r.raceDef.name),
      el("span", "gm-chip is-cyan", `${wInfo.icon} ${wInfo.label}`)
    );
    const topR = el("div", "gm-topbar-right");
    topR.append(
      el("span", "gm-chip", r.zoomMode ? "🔍 1周ズーム中" : "⏩ 5周ブロック進行"),
      el("span", "gm-chip is-purple", `FL: ${r.fastestLap.time < Infinity ? `${r.fastestLap.holderName} ${fmtLap(r.fastestLap.time)}` : "—"}`)
    );
    top.append(topL, topR);
    screenRace.appendChild(top);

    // スタート前（予選グリッド＋スタートタイヤ選び）
    if (!r.started) {
      const preCard = el("div", "gm-card gm-pre-start-box");
      const banner = el("div", "gm-grid-banner");
      const gTitle = el("strong", "", `予選終了！ あなたは ${r.qualGrid}番手グリッド（ライバル ${r.rivalDef.name}：${r.rivalCar.grid}番手）`);
      gTitle.style.fontSize = "1.05rem";
      decorate(gTitle);
      banner.appendChild(gTitle);
      const wLine = el("p", "gm-meta", `スタート路面：${wInfo.icon} ${wInfo.label}（おすすめタイヤ：${CAREER_DATA.tires[idealTire].label}）`);
      decorate(wLine);
      banner.appendChild(wLine);
      preCard.appendChild(banner);

      const tireLabel = el("div", "gm-meta", "スタートで履くタイヤを選んでください：");
      const tireRow = el("div", "gm-seg-row");
      Object.entries(CAREER_DATA.tires).forEach(([tKey, tSpec]) => {
        const b = el("button", `gm-seg-btn ${r.playerCar.tire === tKey ? "is-active" : ""}`);
        b.type = "button";
        const dot = el("span", "gm-tire-dot");
        dot.style.backgroundColor = tSpec.color;
        b.append(dot, document.createTextNode(tSpec.label));
        b.addEventListener("click", () => {
          r.playerCar.tire = tKey;
          r.pitTire = tKey;
          renderRace();
        });
        tireRow.appendChild(b);
      });
      preCard.append(tireLabel, tireRow);

      const act = el("div", "gm-actions-row");
      const goBtn = el("button", "gm-btn gm-btn-primary gm-btn-lg", "シグナルブラックアウト！（レース開始）");
      goBtn.type = "button";
      goBtn.addEventListener("click", () => {
        r.started = true;
        addRaceLog(1, "good", "スタート！", `${r.raceDef.name}、${r.totalLaps}周の決戦がスタートした！`);
        advanceLaps(1);
      });
      const backBtn = el("button", "gm-btn", "ホームに戻る");
      backBtn.type = "button";
      backBtn.addEventListener("click", () => {
        activeRace = null;
        renderHome();
        showScreen(screenHome);
      });
      act.append(goBtn, backBtn);
      preCard.appendChild(act);
      screenRace.appendChild(preCard);
      return;
    }

    // 上部ステータス5枚
    const status = el("div", "gm-race-status");
    const makeStat = (label, val, cls) => {
      const box = el("div", `gm-kpi ${cls || ""}`);
      const sp = el("span", "", label);
      decorate(sp);
      box.append(sp, el("strong", "", val));
      return box;
    };
    const gapToRival = r.playerCar.totalTime - r.rivalCar.totalTime;
    status.append(
      makeStat("周回", `${r.lap} / ${r.totalLaps}周`, "is-cyan"),
      makeStat("現在順位", `P${playerRank} / 12`, playerRank <= 3 ? "is-accent" : ""),
      makeStat(`ライバル差（${r.rivalDef.name}）`, gapToRival <= 0 ? `前 ${Math.abs(gapToRival).toFixed(1)}s` : `後 +${gapToRival.toFixed(1)}s`, gapToRival <= 0 ? "is-cyan" : ""),
      makeStat(`タイヤ（${pTire.label}）`, `${Math.round(r.playerCar.tireLife)}%`, r.playerCar.tireLife < 30 ? "is-accent" : ""),
      makeStat("体力・集中", `${Math.round(r.playerCar.condition)}%`, "")
    );
    screenRace.appendChild(status);

    // ズーム通知バナー
    if (r.zoomMode || r.safetyCarLaps > 0) {
      const zb = el("div", `gm-zoom-banner ${r.safetyCarLaps > 0 ? "is-sc" : ""}`);
      const msg = el("span", "", r.safetyCarLaps > 0 ? `🚨 セーフティカー出動中（残り ${r.safetyCarLaps}周）` : `⚡ ${r.zoomReason}`);
      decorate(msg);
      zb.appendChild(msg);
      if (r.zoomMode) {
        const calmBtn = el("button", "gm-btn gm-btn-sm", "5周刻みに戻す");
        calmBtn.type = "button";
        calmBtn.addEventListener("click", () => {
          r.zoomMode = false;
          r.zoomReason = "";
          renderRace();
        });
        zb.appendChild(calmBtn);
      }
      screenRace.appendChild(zb);
    }

    // メイン2カラム（左：作戦・進行・雨レーダー、右：順位表）
    const main = el("div", "gm-grid-race");

    // --- 左パネル ---
    const leftCard = el("div", "gm-card");
    leftCard.appendChild(el("h2", "gm-card-title", "作戦パネル ＆ 雨レーダー"));

    // 天候レーダー（今から10周先）
    const radarWrap = el("div", "gm-radar-wrap");
    radarWrap.appendChild(el("div", "gm-meta", "今後の天候レーダー（現在〜10周先）："));
    const strip = el("div", "gm-radar-strip");
    for (let offset = 0; offset < 10; offset++) {
      const lapIdx = r.lap + offset;
      const cell = el("div", "gm-radar-cell");
      if (lapIdx > r.totalLaps) {
        cell.textContent = "GOAL";
        cell.style.opacity = "0.35";
      } else {
        const wk = r.weatherTimeline[Math.max(0, lapIdx - 1)] || "dry";
        const wi = CAREER_DATA.weather[wk];
        cell.classList.add(`gm-w-${wk}`);
        if (offset === 0) cell.classList.add("is-now");
        cell.append(el("span", "", wi.icon), el("span", "", `L${lapIdx}`));
      }
      strip.appendChild(cell);
    }
    radarWrap.appendChild(strip);
    leftCard.appendChild(radarWrap);

    if (mismatch || r.playerCar.tireLife < 26) {
      const warn = el(
        "div",
        "gm-warn-box",
        mismatch
          ? `⚠ スリップ注意！ 今の路面は「${wInfo.label}」です。「${CAREER_DATA.tires[idealTire].label}」へのピットインがおすすめ！`
          : `⚠ タイヤ消耗警告！ まもなくタイムが落ちます。ピットインを検討しよう！`
      );
      decorate(warn);
      leftCard.appendChild(warn);
    }

    // ペースモード選択
    const pLabel = el("div", "gm-meta", "走行ペース：");
    pLabel.style.marginTop = "12px";
    const paceRow = el("div", "gm-seg-row");
    const modes = [
      { key: "push", label: "プッシュ（攻め）" },
      { key: "normal", label: "標準ペース" },
      { key: "save", label: "セーブ（温存）" },
      { key: "fl", label: "FLアタック（1周最速）", cls: "is-fl" },
    ];
    modes.forEach((m) => {
      const b = el("button", `gm-seg-btn ${m.cls || ""} ${r.paceMode === m.key ? "is-active" : ""}`, m.label);
      b.type = "button";
      b.addEventListener("click", () => {
        r.paceMode = m.key;
        renderRace();
      });
      paceRow.appendChild(b);
    });
    leftCard.append(pLabel, paceRow);

    // ピット予約
    const pitLabel = el("div", "gm-meta", "次のピット交換タイヤ：");
    const pitTireRow = el("div", "gm-seg-row");
    Object.entries(CAREER_DATA.tires).forEach(([tKey, tSpec]) => {
      const b = el("button", `gm-seg-btn ${r.pitTire === tKey ? "is-active" : ""}`);
      b.type = "button";
      const dot = el("span", "gm-tire-dot");
      dot.style.backgroundColor = tSpec.color;
      b.append(dot, document.createTextNode(tSpec.label));
      b.addEventListener("click", () => {
        r.pitTire = tKey;
        renderRace();
      });
      pitTireRow.appendChild(b);
    });
    leftCard.append(pitLabel, pitTireRow);

    // 進行ボタン
    const actRow = el("div", "gm-actions-row");
    const mainBtn = el(
      "button",
      `gm-btn ${r.paceMode === "fl" ? "gm-btn-purple" : "gm-btn-primary"} gm-btn-lg`,
      r.pitQueued
        ? `ピットイン実行（${CAREER_DATA.tires[r.pitTire].label}へ）`
        : r.zoomMode || r.paceMode === "fl"
        ? "1周進める（ズーム）"
        : `5周進める`
    );
    mainBtn.type = "button";
    mainBtn.addEventListener("click", () => advanceLaps(r.zoomMode || r.paceMode === "fl" ? 1 : 5));

    const altBtn = el("button", "gm-btn", "1周だけ進める");
    altBtn.type = "button";
    altBtn.addEventListener("click", () => advanceLaps(1));

    const pitBtn = el(
      "button",
      `gm-btn ${r.pitQueued ? "gm-btn-cyan" : ""}`,
      r.pitQueued ? "✓ ピット予約中（取消）" : "この周ピットイン"
    );
    pitBtn.type = "button";
    pitBtn.addEventListener("click", () => {
      r.pitQueued = !r.pitQueued;
      renderRace();
    });

    actRow.append(mainBtn, r.zoomMode || r.pitQueued ? el("span") : altBtn, pitBtn);
    leftCard.appendChild(actRow);

    // --- 右パネル（順位ボード） ---
    const rightCard = el("div", "gm-card");
    rightCard.appendChild(el("h2", "gm-card-title", "リアルタイム順位"));
    const stand = el("div", "gm-standings");
    sorted.forEach((c, idx) => {
      const row = el("div", `gm-stand-row ${c.isPlayer ? "is-player" : c.isRival ? "is-rival" : ""}`);
      const nameTxt = `${c.name}${c.id === r.fastestLap.holderId ? " ★" : ""}${c.isRookie ? " (R)" : ""}`;
      const tireDot = el("span", "gm-tire-dot");
      tireDot.style.backgroundColor = CAREER_DATA.tires[c.tire].color;
      const tireCell = el("span", "", `${Math.round(c.tireLife)}%`);
      tireCell.prepend(tireDot);
      row.append(
        el("span", "gm-stand-pos", `P${idx + 1}`),
        el("span", "", nameTxt),
        tireCell,
        el("span", "gm-stand-gap", fmtGap(c.totalTime - leadTime))
      );
      stand.appendChild(row);
    });
    rightCard.appendChild(stand);

    main.append(leftCard, rightCard);
    screenRace.appendChild(main);

    // 実況・無線ログ
    const logCard = el("div", "gm-card");
    logCard.appendChild(el("h2", "gm-card-title", "チーム無線・実況ログ"));
    const logList = el("div", "gm-log-list");
    r.log.forEach((entry) => {
      const item = el("div", `gm-log-item log-item kind-${entry.kind}`);
      item.appendChild(el("div", "gm-log-head", `L${entry.lap} / ${entry.title}`));
      const tx = el("div", "", entry.text);
      decorate(tx);
      item.appendChild(tx);
      logList.appendChild(item);
    });
    logCard.appendChild(logList);
    screenRace.appendChild(logCard);
  }

  // ========== レース終了・ポジティブ報酬・ライバル選択 ==========
  function finishRace() {
    const r = activeRace;
    r.finished = true;
    const sorted = getSortedCars();
    const rank = sorted.findIndex((c) => c.isPlayer) + 1;
    const rivalRank = sorted.findIndex((c) => c.isRival) + 1;
    const rookies = sorted.filter((c) => c.isRookie);
    const rookieRank = r.playerCar.isRookie ? rookies.findIndex((c) => c.isPlayer) + 1 : null;
    const gain = r.qualGrid - rank;
    const gotFL = r.fastestLap.holderId === "player";
    const beatRival = rank < rivalRank;
    const pts = CAREER_DATA.pointsTable[rank - 1] || 0;

    // 特別アワード（ポジティブ評価！）
    const awards = [];
    if (rank === 1 && r.qualGrid === 1) awards.push({ label: "ポール・トゥ・ウィン", rd: 15, cls: "is-gold" });
    if (rank === 1) awards.push({ label: "優勝", rd: 12, cls: "is-gold" });
    else if (rank <= 3) awards.push({ label: "表彰台フィニッシュ", rd: 8, cls: "is-green" });
    if (gotFL) awards.push({ label: "ファステストラップ（パープル）", rd: 15, cls: "is-purple" });
    if (r.overtakes >= 4) awards.push({ label: `オーバーテイク王（+${r.overtakes}台）`, rd: 10, cls: "is-cyan" });
    if (r.rainLaps >= 5 && rank <= 5) awards.push({ label: "雨のマスター", rd: 10, cls: "is-cyan" });
    if (rookieRank === 1) awards.push({ label: "ルーキー最上位", rd: 8, cls: "is-green" });
    if (beatRival) awards.push({ label: `${r.rivalDef.name}に勝利`, rd: 8, cls: "is-gold" });
    if (r.troubleCount === 0 && !r.hadMismatch) awards.push({ label: "クリーン作戦", rd: 6, cls: "is-green" });

    // R&D 計算
    const baseRd = 18 + Math.max(0, 12 - rank) * 2;
    const awardRd = awards.reduce((sum, a) => sum + a.rd, 0);
    const totalRd = baseRd + awardRd;
    addRd(totalRd);

    // 自信・勢いの更新（ポジティブ寄り）
    const confDelta = rank === 1 ? 10 : rank <= 3 ? 6 : rank <= 6 ? 3 : gain >= 2 ? 2 : -2;
    career.confidence = clamp(career.confidence + confDelta, 40, 100);

    // 戦績更新
    career.careerRaces += 1;
    career.seasonPoints += pts;
    career.careerPoints += pts;
    if (rank === 1) career.careerWins += 1;
    if (rank <= 3) career.careerPodiums += 1;
    if (gotFL) career.careerFL += 1;
    career.history.push({ race: r.raceDef.name, rank, fl: gotFL, pts });

    // パートナーの一言
    career.lastPartnerLine =
      rank === 1
        ? `「やったな ${career.playerName}！！ 完璧な優勝だ。この勢いで次もいこう！」`
        : rank <= 3
        ? `「見事な表彰台だ！ 今日のデータを見ても、お前は確実に速くなってるぞ。」`
        : gotFL
        ? `「ファステストラップ最高だったぞ！ 全体最速を出せる速さは本物だ！」`
        : `「いい粘りだった！ 今日の経験が次の逆転劇につながる。開発ツリーも見てみようぜ。」`;

    // 昇格チェック
    let promotedTier = null;
    let isGrandChampion = false;
    if (!career.careerCleared) {
      const currentTier = getCurrentTier();
      if (career.raceIndex < currentTier.races.length - 1) {
        career.raceIndex += 1;
      } else if (career.tierIndex < CAREER_DATA.tiers.length - 1) {
        career.tierIndex += 1;
        career.raceIndex = 0;
        career.seasonPoints = 0;
        promotedTier = getCurrentTier().name;
      } else {
        career.careerCleared = true;
        isGrandChampion = true;
      }
    }

    saveCareer();
    refreshTitleContinueButton();

    // リザルト表示用データを保持
    activeResult = {
      raceName: r.raceDef.name,
      tierName: r.tier.name,
      rank,
      qualGrid: r.qualGrid,
      gain,
      rookieRank,
      rookieTotal: rookies.length,
      gotFL,
      flTime: r.playerCar.bestLap,
      pts,
      baseRd,
      awardRd,
      totalRd,
      awards,
      beatRival,
      rivalDef: r.rivalDef,
      promotedTier,
      isGrandChampion,
      rivalChoicePicked: null,
      rivalReply: "",
    };

    RainFX.setWeather("dry");
    renderResult();
    showScreen(screenResult);
  }

  function applyRivalChoice(kind) {
    if (!activeResult || activeResult.rivalChoicePicked) return;
    const rel = career.rivals[activeResult.rivalDef.id];
    if (kind === "respect") {
      rel.respect = clamp(rel.respect + 12, 0, 100);
      rel.tension = clamp(rel.tension + 2, 0, 100);
      activeResult.rivalReply = activeResult.rivalDef.respectReply;
    } else {
      rel.tension = clamp(rel.tension + 14, 0, 100);
      rel.respect = clamp(rel.respect + 4, 0, 100);
      career.confidence = clamp(career.confidence + 3, 40, 100);
      activeResult.rivalReply = activeResult.rivalDef.tensionReply;
    }
    activeResult.rivalChoicePicked = kind;
    saveCareer();
    renderResult();
  }

  function renderResult() {
    const res = activeResult;
    if (!res) return;
    const rel = career.rivals[res.rivalDef.id];
    screenResult.innerHTML = "";

    const top = el("div", "gm-topbar");
    top.append(
      el("strong", "", `RESULT / ${res.raceName}`),
      el("span", "gm-rd-pill", `現在のR&D: ${getRd()} pt`)
    );
    screenResult.appendChild(top);

    if (res.isGrandChampion) {
      screenResult.appendChild(
        el("div", "gm-promote-box", `🏆 ワールドグランプリ完全制覇！ ${career.playerName}、世界の頂点に到達おめでとう！`)
      );
    } else if (res.promotedTier) {
      screenResult.appendChild(
        el("div", "gm-promote-box", `🎉 ステップアップ達成！ 次の舞台「${res.promotedTier}」へ昇格しました！`)
      );
    }

    // ヒーロー順位枠
    const hero = el("div", "gm-result-hero");
    hero.append(
      el("div", "gm-meta", res.tierName),
      el("div", "gm-result-rank", `P${res.rank} / 12`)
    );
    const summaryLine = el(
      "p",
      "gm-meta",
      `予選 P${res.qualGrid} → 決勝 P${res.rank}（${res.gain > 0 ? `+${res.gain}台アップ！` : res.gain === 0 ? "ポジション維持" : `${res.gain}台`}） / 獲得 +${res.pts} pt`
    );
    summaryLine.id = "result-line";
    decorate(summaryLine);
    hero.appendChild(summaryLine);

    if (res.rookieRank) {
      hero.appendChild(
        el("div", "gm-chip is-green", `★ ルーキー内 ${res.rookieRank}位 / ${res.rookieTotal}人中`)
      );
    }
    if (res.awards.length > 0) {
      const aw = el("div", "gm-awards-row");
      res.awards.forEach((a) => aw.appendChild(el("span", `gm-chip ${a.cls}`, `${a.label} (+${a.rd} R&D)`)));
      hero.appendChild(aw);
    }
    screenResult.appendChild(hero);

    // R&D ＆ ライバル反応
    const grid = el("div", "gm-grid-2");

    const rdCard = el("div", "gm-card");
    rdCard.append(
      el("h2", "gm-card-title", "獲得 R&D ポイント"),
      el("p", "gm-next-race-title", `+${res.totalRd} R&D pt`),
      el("p", "gm-meta", `基本＆順位報酬：+${res.baseRd} pt / アワード報酬：+${res.awardRd} pt`)
    );
    if (res.flTime < Infinity) {
      rdCard.appendChild(el("p", "gm-meta", `自己ベストラップ：${fmtLap(res.flTime)}${res.gotFL ? "（全体最速パープル！）" : ""}`));
    }
    grid.appendChild(rdCard);

    const rvCard = el("div", "gm-card");
    const rvHead = el("h2", "gm-card-title", `${res.rivalDef.name} とのやり取り`);
    rvHead.appendChild(el("span", "gm-chip is-gold", getRivalRelationLabel(rel)));
    rvCard.appendChild(rvHead);
    rvCard.appendChild(
      el("p", "gm-meta", `現在の関係：リスペクト ${Math.round(rel.respect)} / 因縁 ${Math.round(rel.tension)}`)
    );

    const choices = el("div", "gm-choice-box");
    const c1 = el("button", `gm-rival-choice ${res.rivalChoicePicked === "respect" ? "is-selected" : ""}`);
    c1.type = "button";
    c1.disabled = Boolean(res.rivalChoicePicked);
    c1.append(el("strong", "", "「良い走りだった。次も勝負しよう」"), el("div", "gm-meta", "リスペクト +12 / 因縁 +2"));
    c1.addEventListener("click", () => applyRivalChoice("respect"));

    const c2 = el("button", `gm-rival-choice ${res.rivalChoicePicked === "tension" ? "is-selected" : ""}`);
    c2.type = "button";
    c2.disabled = Boolean(res.rivalChoicePicked);
    c2.append(el("strong", "", "「次はもっと差をつけて勝つ！」"), el("div", "gm-meta", "因縁 +14 / 自信 +3"));
    c2.addEventListener("click", () => applyRivalChoice("tension"));

    choices.append(c1, c2);
    rvCard.appendChild(choices);
    if (res.rivalReply) {
      const rep = el("p", "gm-partner-line", `${res.rivalDef.name}：${res.rivalReply}`);
      rep.style.marginTop = "10px";
      decorate(rep);
      rvCard.appendChild(rep);
    }
    grid.appendChild(rvCard);
    screenResult.appendChild(grid);

    // 次のアクションボタン
    const foot = el("div", "gm-actions-row");
    const bHome = el("button", "gm-btn gm-btn-primary gm-btn-lg", "ホームへ戻る");
    bHome.type = "button";
    bHome.addEventListener("click", () => {
      renderHome();
      showScreen(screenHome);
    });
    const bTech = el("button", "gm-btn gm-btn-cyan", `開発ツリーで強化（${getRd()} pt）`);
    bTech.type = "button";
    bTech.addEventListener("click", () => {
      if (window.TechTree && typeof window.TechTree.open === "function") {
        window.TechTree.open(screenResult);
      }
    });
    foot.append(bHome, bTech);
    screenResult.appendChild(foot);
  }

  // ========== 他モジュールとのリアルタイム同期 ==========
  window.addEventListener("techtreechange", () => {
    if (!screenHome.hidden && career) renderHome();
    if (!screenResult.hidden && activeResult) renderResult();
  });

  window.addEventListener("easyjargonchange", () => {
    if (!screenHome.hidden && career) renderHome();
    if (!screenRace.hidden && activeRace) renderRace();
    if (!screenResult.hidden && activeResult) renderResult();
  });

  // 起動時にセーブがあればタイトルに「つづきから」を表示
  refreshTitleContinueButton();

  // デバッグ・外部確認用
  window.Game = {
    getCareer: () => career,
    getRace: () => activeRace,
    goHome: () => {
      if (!career) return;
      renderHome();
      showScreen(screenHome);
    },
  };
})();