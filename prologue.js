// ========== ノベルゲーム風再生エンジン（プロローグ＋レース前ノベル自動接続版） ==========
(() => {
  const screenTitle = document.getElementById("screen-title");
  const screenHome = document.getElementById("screen-home");
  const screenRace = document.getElementById("screen-race");
  const screenPrologue = document.getElementById("screen-prologue");
  const moodOverlay = document.getElementById("vn-mood-overlay");

  const btnStart = document.getElementById("btn-start");
  const nameInput = document.getElementById("input-player-name");

  const vnBadge = screenPrologue ? screenPrologue.querySelector(".vn-topbar .badge") : null;
  const vnBox = document.getElementById("vn-box");
  const vnSpeaker = document.getElementById("vn-speaker");
  const vnPortrait = document.getElementById("vn-portrait");
  const vnText = document.getElementById("vn-text");
  const vnJargonBar = document.getElementById("vn-jargon-bar");
  const vnNextMark = document.getElementById("vn-next-mark");
  const vnChoices = document.getElementById("vn-choices");

  const btnSkip = document.getElementById("btn-vn-skip");
  const btnLog = document.getElementById("btn-vn-log");
  const logModal = document.getElementById("vn-log-modal");
  const logList = document.getElementById("vn-log-list");
  const btnLogClose = document.getElementById("btn-vn-log-close");

  if (!screenPrologue || typeof STORY_DATA === "undefined") return;

  const STORAGE_ORIGIN_KEY = "fcs_player_origin_v1";
  const STORAGE_PLAYED_KEY = "fcs_played_race_stories_v1";

  let bypassGoRace = false;

  const state = {
    mode: "prologue", // "prologue" | "scene"
    raceKey: null,
    onComplete: null,
    playerName: STORY_DATA.config.defaultPlayerName || "ハヤト",
    sceneId: null,
    index: 0,
    origin: null,
    bonuses: {},
    effects: {},
    history: [],
    isTyping: false,
    fullText: "",
    timerId: null,
    awaitingChoice: false,
    active: false,
  };

  // --- 保存・復元ヘルパー（file:// 環境の例外対策込み） ---
  function saveOriginInfo(info) {
    try {
      localStorage.setItem(
        STORAGE_ORIGIN_KEY,
        JSON.stringify({ playerName: info.playerName, origin: info.origin })
      );
    } catch (_) {}
  }

  function loadOriginInfo() {
    try {
      const raw = localStorage.getItem(STORAGE_ORIGIN_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function getPlayedRaceStories() {
    try {
      const raw = localStorage.getItem(STORAGE_PLAYED_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function markRaceStoryPlayed(raceKey) {
    if (!raceKey) return;
    const list = getPlayedRaceStories();
    if (!list.includes(raceKey)) {
      list.push(raceKey);
      try {
        localStorage.setItem(STORAGE_PLAYED_KEY, JSON.stringify(list));
      } catch (_) {}
    }
  }

  function resetPlayedRaceStories() {
    try {
      localStorage.removeItem(STORAGE_PLAYED_KEY);
    } catch (_) {}
  }

  function resolvePlayerName(preferred) {
    const saved = loadOriginInfo();
    const candidates = [
      preferred,
      window.PLAYER_ORIGIN && window.PLAYER_ORIGIN.playerName,
      saved && saved.playerName,
      nameInput && nameInput.value,
      STORY_DATA.config.defaultPlayerName,
      "ハヤト",
    ];
    for (const c of candidates) {
      const clean = String(c || "").trim();
      if (clean) return clean;
    }
    return "ハヤト";
  }

  function resolveOrigin(preferred) {
    const saved = loadOriginInfo();
    return (
      preferred ||
      (window.PLAYER_ORIGIN && window.PLAYER_ORIGIN.origin) ||
      (saved && saved.origin) ||
      "kart"
    );
  }

  // レーススタートボタン判定（game.js が動的生成したIDなしボタンにも対応）
  function isGoRaceButton(btn) {
    if (!btn) return false;
    if (btn.id === "btn-go-race") return true;
    const text = (btn.textContent || "").replace(/\s+/g, "");
    return /予選[＆&]決勝スタート|レースへ向かう/.test(text);
  }

  function findGoRaceButton() {
    if (!screenHome) return null;
    return (
      [...screenHome.querySelectorAll("button")].find(
        (b) => b.offsetParent !== null && isGoRaceButton(b)
      ) || null
    );
  }

  // ホーム画面の表示（＋任意の game.js フック）から次に再生するレース前ノベルを特定
  function resolveNextRaceKey() {
    if (typeof window.getCurrentRaceStoryKey === "function") {
      const customKey = window.getCurrentRaceStoryKey();
      if (customKey) return customKey;
    }

    const played = getPlayedRaceStories();
    const raceNameEl = document.getElementById("next-race-name");
    const raceText = (raceNameEl ? raceNameEl.textContent : "").trim();

    // 1. 第1章の固有サーキット名で直接判定（動的DOMで #home-chapter が消えても確実）
    if (/港湾ショートトラック|港湾/.test(raceText)) {
      return played.includes("ch1_r1") ? null : "ch1_r1";
    }
    if (/山麓サーキット|山麓/.test(raceText)) {
      return played.includes("ch1_r2") ? null : "ch1_r2";
    }
    if (/地方選手権/.test(raceText)) {
      return played.includes("ch1_r3") ? null : "ch1_r3";
    }

    // 2. #home-chapter / #home-season またはホーム内の見出し・バッジから章を判定
    const chapterEl = document.getElementById("home-chapter");
    const seasonEl = document.getElementById("home-season");
    const headerParts = [
      chapterEl ? chapterEl.textContent : "",
      seasonEl ? seasonEl.textContent : "",
    ];
    if (!headerParts.some((t) => t.trim()) && screenHome) {
      screenHome
        .querySelectorAll("h1, h2, h3, .badge, .home-chapter, .home-season")
        .forEach((el) => headerParts.push(el.textContent || ""));
    }
    const chapterText = headerParts.join(" ");

    // 第2章以降（F4 / FP / WGP）は対象外 → 通常どおりレースへ
    if (/第\s*[2-9]\s*章|CH\s*[2-9]|Season\s*[2-9]|F4|FP|フォーミュラプロ|WGP|ワールド/i.test(chapterText)) {
      return null;
    }
    if (!/第\s*1\s*章|CH\s*1|Season\s*1|JK|ジュニア・?カート|カート/i.test(chapterText)) {
      return null;
    }

    if (/第\s*1\s*戦|R1\b|RACE\s*1/i.test(raceText)) {
      return played.includes("ch1_r1") ? null : "ch1_r1";
    }
    if (/第\s*2\s*戦|R2\b|RACE\s*2/i.test(raceText)) {
      return played.includes("ch1_r2") ? null : "ch1_r2";
    }
    if (/第\s*3\s*戦|R3\b|RACE\s*3|最終戦/i.test(raceText)) {
      return played.includes("ch1_r3") ? null : "ch1_r3";
    }

    for (const key of ["ch1_r1", "ch1_r2", "ch1_r3"]) {
      if (!played.includes(key)) return key;
    }
    return null;
  }

  function formatText(str) {
    return String(str || "").split("{player}").join(state.playerName);
  }

  function applyMood(mood) {
    if (moodOverlay) {
      moodOverlay.className = "vn-mood-overlay mood-" + (mood || "garage");
      moodOverlay.hidden = false;
    }
    if (window.Garage3D && typeof window.Garage3D.setWeatherTint === "function") {
      window.Garage3D.setWeatherTint(mood === "rain" ? "wet" : "dry");
    }
  }

  function clearTypingTimer() {
    if (state.timerId !== null) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function addBonus(bonusObj) {
    if (!bonusObj) return;
    Object.entries(bonusObj).forEach(([key, val]) => {
      state.bonuses[key] = (state.bonuses[key] || 0) + val;
    });
  }

  function addEffects(effectsObj) {
    if (!effectsObj) return;
    Object.entries(effectsObj).forEach(([key, val]) => {
      if (typeof val === "number") {
        state.effects[key] = (state.effects[key] || 0) + val;
      } else {
        state.effects[key] = val;
      }
    });
  }

  function pushLog(speakerLabel, text, color) {
    state.history.push({ speakerLabel, text, color });
  }

  // セリフ下の「この文のかんたん用語メモ」を更新
  function updateJargonBar(text) {
    if (!vnJargonBar || !window.EasyJargon) return;
    if (!window.EasyJargon.isEnabled()) {
      vnJargonBar.hidden = true;
      vnJargonBar.innerHTML = "";
      return;
    }

    const terms = window.EasyJargon.findTerms(text);
    if (terms.length === 0) {
      vnJargonBar.hidden = true;
      vnJargonBar.innerHTML = "";
      return;
    }

    vnJargonBar.innerHTML = "";
    const label = document.createElement("span");
    label.className = "vn-jargon-label";
    label.textContent = "用語メモ";
    vnJargonBar.appendChild(label);

    terms.forEach((item) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "vn-jargon-chip";
      chip.textContent = `${item.term}＝${item.short}`;
      chip.addEventListener("click", (e) => {
        e.stopPropagation();
        window.EasyJargon.showTooltip(item, chip);
      });
      vnJargonBar.appendChild(chip);
    });

    vnJargonBar.hidden = false;
  }

  function renderChoices(choices) {
    vnChoices.innerHTML = "";
    const hasCards = choices.some((c) => c.card);
    vnChoices.classList.toggle("is-card-grid", hasCards);

    choices.forEach((choice) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = choice.card ? "vn-choice-card" : "vn-choice-btn";

      const title = document.createElement("strong");
      title.className = "vn-choice-label";
      title.textContent = formatText(choice.label);
      btn.appendChild(title);

      if (choice.sub) {
        const sub = document.createElement("span");
        sub.className = "vn-choice-sub";
        sub.textContent = formatText(choice.sub);
        btn.appendChild(sub);
      }

      if (Array.isArray(choice.tags) && choice.tags.length > 0) {
        const tagsWrap = document.createElement("div");
        tagsWrap.className = "vn-choice-tags";
        choice.tags.forEach((t) => {
          const tag = document.createElement("span");
          tag.className = "badge badge-sm badge-cyan";
          tag.textContent = t;
          tagsWrap.appendChild(tag);
        });
        btn.appendChild(tagsWrap);
      }

      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (choice.origin) {
          state.origin = choice.origin;
          const profile = STORY_DATA.originProfiles[choice.origin];
          if (profile) addBonus(profile.bonuses);
        }
        addBonus(choice.bonus);
        addEffects(choice.effects);
        pushLog("選択", formatText(choice.label), "#f59e0b");

        vnChoices.hidden = true;
        vnChoices.innerHTML = "";
        state.awaitingChoice = false;
        showStep(choice.next, 0);
      });

      vnChoices.appendChild(btn);
    });

    vnChoices.hidden = false;
    vnNextMark.hidden = true;
    state.awaitingChoice = true;
  }

  function finishTyping(step) {
    clearTypingTimer();
    state.isTyping = false;
    vnText.textContent = state.fullText;

    if (window.EasyJargon) {
      window.EasyJargon.decorateElement(vnText);
      updateJargonBar(state.fullText);
    }

    if (step && Array.isArray(step.choices) && step.choices.length > 0) {
      renderChoices(step.choices);
    } else {
      vnNextMark.hidden = false;
    }
  }

  function showStep(sceneId, idx) {
    const scene = STORY_DATA.scenes[sceneId];
    let stepIdx = idx;

    // origin 指定がある行は、現在の出身ルートと一致しない場合スキップ
    while (
      scene &&
      scene[stepIdx] &&
      scene[stepIdx].origin &&
      scene[stepIdx].origin !== state.origin
    ) {
      stepIdx += 1;
    }

    if (!scene || !scene[stepIdx]) {
      finishStory();
      return;
    }

    state.sceneId = sceneId;
    state.index = stepIdx;
    state.awaitingChoice = false;
    vnChoices.hidden = true;
    vnNextMark.hidden = true;
    if (vnJargonBar) {
      vnJargonBar.hidden = true;
      vnJargonBar.innerHTML = "";
    }

    const step = scene[stepIdx];
    const speakerInfo =
      STORY_DATA.speakers[step.role] || STORY_DATA.speakers.narration;
    const speakerLabel = formatText(speakerInfo.label);

    applyMood(step.mood);

    if (speakerLabel) {
      vnSpeaker.textContent = speakerLabel;
      vnSpeaker.style.backgroundColor = speakerInfo.color;
      vnSpeaker.hidden = false;
    } else {
      vnSpeaker.hidden = true;
    }

    if (step.role === "narration") {
      vnPortrait.hidden = true;
    } else if (speakerInfo.portrait) {
      vnPortrait.hidden = false;
      vnPortrait.innerHTML = "";
      const img = document.createElement("img");
      img.src = speakerInfo.portrait;
      img.alt = speakerLabel;
      vnPortrait.appendChild(img);
    } else {
      vnPortrait.hidden = false;
      vnPortrait.innerHTML = "";
      const badge = document.createElement("div");
      badge.className = "vn-avatar-badge";
      badge.style.borderColor = speakerInfo.color;
      badge.style.color = speakerInfo.color;
      badge.textContent = speakerLabel.slice(0, 1);
      vnPortrait.appendChild(badge);
    }

    state.fullText = formatText(step.text);
    pushLog(speakerLabel || "—", state.fullText, speakerInfo.color);

    vnText.classList.remove("vn-text-enter");
    void vnText.offsetWidth;
    vnText.classList.add("vn-text-enter");

    clearTypingTimer();
    vnText.textContent = "";

    const speed = STORY_DATA.config.typeSpeedMs;
    if (speed <= 0) {
      finishTyping(step);
      return;
    }

    state.isTyping = true;
    let pos = 0;
    const chars = Array.from(state.fullText);
    state.timerId = setInterval(() => {
      pos += 1;
      vnText.textContent = chars.slice(0, pos).join("");
      if (pos >= chars.length) {
        finishTyping(step);
      }
    }, speed);
  }

  function advance() {
    if (!state.active || !logModal.hidden) return;
    if (window.EasyJargon && window.EasyJargon.isOverlayOpen()) return;

    const scene = STORY_DATA.scenes[state.sceneId];
    const step = scene ? scene[state.index] : null;
    if (!step) return;

    if (state.isTyping) {
      finishTyping(step);
      return;
    }
    if (state.awaitingChoice) return;

    if (step.end) {
      finishStory();
    } else if (step.goto) {
      showStep(step.goto, 0);
    } else {
      showStep(state.sceneId, state.index + 1);
    }
  }

  function finishStory() {
    clearTypingTimer();
    const mode = state.mode;
    const raceKey = state.raceKey;
    const cb = state.onComplete;

    state.active = false;
    state.onComplete = null;
    if (logModal) logModal.hidden = true;
    if (vnJargonBar) vnJargonBar.hidden = true;
    screenPrologue.hidden = true;
    if (moodOverlay) moodOverlay.hidden = true;
    if (window.Garage3D && typeof window.Garage3D.setWeatherTint === "function") {
      window.Garage3D.setWeatherTint("dry");
    }

    if (mode === "scene") {
      const sceneResult = {
        raceKey,
        sceneId: state.sceneId,
        playerName: state.playerName,
        origin: state.origin || resolveOrigin(),
        bonuses: { ...state.bonuses },
        effects: { ...state.effects },
      };
      window.LAST_RACE_STORY_RESULT = sceneResult;
      console.log("レース前ノベル完了:", sceneResult);

      if (typeof window.onRaceStoryComplete === "function") {
        window.onRaceStoryComplete(sceneResult);
      }
      if (typeof cb === "function") {
        cb(sceneResult);
      }
      if (window.EasyJargon) window.EasyJargon.decorateAll();
      return;
    }

    // --- 通常のオープニングプロローグ完了処理 ---
    const chosenOrigin = state.origin || "kart";
    const profile = STORY_DATA.originProfiles[chosenOrigin];

    const result = {
      playerName: state.playerName,
      origin: chosenOrigin,
      originLabel: profile ? profile.label : chosenOrigin,
      bonuses: { ...state.bonuses },
    };

    window.PLAYER_ORIGIN = result;
    saveOriginInfo(result);
    console.log("プロローグ完了:", result);

    if (typeof window.onPrologueComplete === "function") {
      window.onPrologueComplete(result);
    } else if (screenHome) {
      screenHome.hidden = false;
      const partnerLine = document.getElementById("home-partner-line");
      if (partnerLine && profile && profile.homeLine) {
        partnerLine.textContent = profile.homeLine;
        if (window.EasyJargon) window.EasyJargon.decorateElement(partnerLine);
      }
    }
    if (window.EasyJargon) window.EasyJargon.decorateAll();
  }

  function playScene(sceneId, options = {}) {
    if (!STORY_DATA.scenes[sceneId]) return false;
    clearTypingTimer();

    state.mode = options.mode || "scene";
    state.raceKey = options.raceKey || null;
    state.onComplete = typeof options.onComplete === "function" ? options.onComplete : null;
    state.playerName = resolvePlayerName(options.playerName);
    state.origin = state.mode === "prologue" ? null : resolveOrigin(options.origin);
    state.bonuses = {};
    state.effects = {};
    state.history = [];
    state.isTyping = false;
    state.awaitingChoice = false;
    state.active = true;

    if (vnBadge) vnBadge.textContent = options.badge || (state.mode === "prologue" ? "PROLOGUE" : "PRE-RACE");
    if (logModal) logModal.hidden = true;
    if (vnChoices) {
      vnChoices.hidden = true;
      vnChoices.innerHTML = "";
    }
    if (vnNextMark) vnNextMark.hidden = true;

    if (screenTitle) screenTitle.hidden = true;
    if (screenHome) screenHome.hidden = true;
    if (screenRace) screenRace.hidden = true;
    screenPrologue.hidden = false;

    showStep(sceneId, 0);
    return true;
  }

  function startPrologue(playerName) {
    resetPlayedRaceStories();
    playScene(STORY_DATA.config.startScene || "intro", {
      mode: "prologue",
      badge: "PROLOGUE",
      playerName,
    });
  }

  function playRaceStory(raceKey, onComplete) {
    const meta = STORY_DATA.raceStories && STORY_DATA.raceStories[raceKey];
    if (!meta || !STORY_DATA.scenes[meta.startScene]) {
      if (typeof onComplete === "function") onComplete(null);
      return false;
    }
    return playScene(meta.startScene, {
      mode: "scene",
      raceKey,
      badge: meta.badge || "PRE-RACE",
      onComplete,
    });
  }

  function openLog() {
    if (!logList) return;
    logList.innerHTML = "";
    state.history.forEach((entry) => {
      const row = document.createElement("div");
      row.className = "vn-log-row";

      const sp = document.createElement("span");
      sp.className = "vn-log-speaker";
      sp.style.color = entry.color;
      sp.textContent = entry.speakerLabel;

      const tx = document.createElement("p");
      tx.textContent = entry.text;
      if (window.EasyJargon) window.EasyJargon.decorateElement(tx);

      row.append(sp, tx);
      logList.appendChild(row);
    });
    logModal.hidden = false;
  }

  // 会話中に翻訳スイッチを切り替えた時もすぐ反映
  window.addEventListener("easyjargonchange", () => {
    if (!state.active || state.isTyping || !window.EasyJargon) return;
    window.EasyJargon.decorateElement(vnText);
    updateJargonBar(state.fullText);
  });

  // イベント登録（用語チップや用語ハイライトを押しても会話は進めない）
  vnBox.addEventListener("click", (e) => {
    if (e.target.closest(".jargon-term, .vn-jargon-chip, .vn-jargon-bar")) return;
    advance();
  });

  document.addEventListener("keydown", (e) => {
    if (!state.active || !logModal.hidden) return;
    if (window.EasyJargon && window.EasyJargon.isOverlayOpen()) return;
    if (e.target && (e.target.tagName === "BUTTON" || e.target.classList.contains("jargon-term"))) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      advance();
    }
  });

  if (btnSkip) {
    btnSkip.addEventListener("click", () => {
      if (!state.active) return;
      if (state.mode === "prologue" && !state.origin && STORY_DATA.scenes.intro) {
        const idx = STORY_DATA.scenes.intro.findIndex((s) => s.choices);
        if (idx >= 0) {
          showStep("intro", idx);
          return;
        }
      }
      finishStory();
    });
  }

  if (btnLog) btnLog.addEventListener("click", openLog);
  if (btnLogClose) {
    btnLogClose.addEventListener("click", () => {
      logModal.hidden = true;
    });
  }

  if (btnStart) {
    btnStart.addEventListener("click", () => {
      startPrologue(nameInput ? nameInput.value : "");
    });
  }

// ホーム画面の「予選＆決勝スタート！」クリックを先に受け取り、ノベル → レース開始処理へ自動遷移
  document.addEventListener(
    "click",
    (e) => {
      const btn =
        e.target && typeof e.target.closest === "function"
          ? e.target.closest("#screen-home button")
          : null;
      if (!isGoRaceButton(btn)) return;

      if (bypassGoRace) {
        bypassGoRace = false;
        return; // game.js 本来のクリック処理（レース開始＆画面切替）を実行
      }
      if (state.active) {
        e.preventDefault();
        e.stopPropagation();
        if (typeof e.stopImmediatePropagation === "function") {
          e.stopImmediatePropagation();
        }
        return;
      }

      const raceKey = resolveNextRaceKey();
      const storyMeta =
        raceKey && STORY_DATA.raceStories ? STORY_DATA.raceStories[raceKey] : null;
      if (!storyMeta || !STORY_DATA.scenes[storyMeta.startScene]) {
        return; // 再生対象がない場合はそのまま通常のレース画面へ
      }

      e.preventDefault();
      e.stopPropagation();
      if (typeof e.stopImmediatePropagation === "function") {
        e.stopImmediatePropagation();
      }

      playRaceStory(raceKey, () => {
        markRaceStoryPlayed(raceKey);
        const freshBtn = (btn && btn.isConnected ? btn : null) || findGoRaceButton();
        if (!freshBtn) {
          if (screenHome) screenHome.hidden = false;
          return;
        }
        bypassGoRace = true;
        freshBtn.click();
        bypassGoRace = false;
      });
    },
    true
  );

  window.Prologue = {
    start: startPrologue,
    playScene,
    playRaceStory,
    resetRaceStories: resetPlayedRaceStories,
  };
})();
