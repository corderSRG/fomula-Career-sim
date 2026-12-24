// ========== ファイルパス参照型 シーン別 BGM マネージャー（bgm.js） ==========
// ★ BGM_CONFIG.tracks に音声ファイルパスを書くだけで再生できます
//    例: "audio/title.mp3"（mp3 / ogg / wav / m4a 対応）
(() => {
  const STORAGE_KEY = "race_game_bgm_settings_v1";

  const BGM_CONFIG = {
    defaultVolume: 0.42,  // 初期音量（0.0〜1.0）
    fadeMs: 700,          // シーン切替時のクロスフェード時間（ミリ秒）
    pauseOnHidden: false, // true にするとタブが裏のときに一時停止
    showWidget: true,     // 左下に音量＆ミュートUIを表示するか

    // 各シーンのファイルパス（"" または null で無音／フェードアウト）
    // 個別音量やループを変えたい場合は { src: "audio/race.mp3", volume: 0.6, loop: true } も可
    tracks: {
      title: "file:///home/chronos/u-daa82d24143a047ad5b776b0504ce91c7aab7c8c/MyFiles/%E6%96%B0%E3%81%97%E3%81%84%E3%83%95%E3%82%A9%E3%83%AB%E3%83%80/%E3%81%99%E3%81%94%E3%81%84%E3%83%95%E3%83%AA%E3%83%BCBGM/BGM/323_long_BPM90.mp3",       // タイトル画面
      prologue: "file:///media/fuse/drivefs-578c3015deb8f7308d0ac545bbc0be42/root/233_BPM163.mp3",    // プロローグ／ノベル画面
      home: "file:///media/fuse/drivefs-578c3015deb8f7308d0ac545bbc0be42/root/maou_bgm_cyber41.mp3",        // ホーム／ピットガレージ画面
      tech: "file:///home/chronos/u-daa82d24143a047ad5b776b0504ce91c7aab7c8c/MyFiles/%E6%96%B0%E3%81%97%E3%81%84%E3%83%95%E3%82%A9%E3%83%AB%E3%83%80/%E3%81%99%E3%81%94%E3%81%84%E3%83%95%E3%83%AA%E3%83%BCBGM/BGM/251_long_BPM150.mp3",        // 開発ツリー画面
      race: "file:///home/chronos/u-daa82d24143a047ad5b776b0504ce91c7aab7c8c/MyFiles/%E6%96%B0%E3%81%97%E3%81%84%E3%83%95%E3%82%A9%E3%83%AB%E3%83%80/%E3%81%99%E3%81%94%E3%81%84%E3%83%95%E3%83%AA%E3%83%BCBGM/BGM/tikara%20ga%20minagiru.mp3",        // レース画面（基本）
      race_rain: "file:///media/archive/PeriTune_Sanctilia.zip/PeriTune_Sanctilia.mp3",   // 雨天レース（空欄なら race を使用）
      result: "file:///media/fuse/drivefs-578c3015deb8f7308d0ac545bbc0be42/root/126_BPM142.mp3",      // リザルト画面
      result_win: "file:///home/chronos/u-daa82d24143a047ad5b776b0504ce91c7aab7c8c/MyFiles/%E6%96%B0%E3%81%97%E3%81%84%E3%83%95%E3%82%A9%E3%83%AB%E3%83%80/%E3%81%99%E3%81%94%E3%81%84%E3%83%95%E3%83%AA%E3%83%BCBGM/BGM/443_long_BPM120%20(1).mp3",  // 優勝時（空欄なら result を使用）
    },

    // DOMの画面要素IDに合わせて書き換えてください（手動切替だけでも動作します）
    screenSelectors: {
      race: "#screen-race",
      tech: "#screen-tech",
      result: "#screen-result",
      prologue: "#screen-prologue",
      home: "#screen-home",
      title: "#screen-title",
    },
    priority: ["race", "tech", "result", "prologue", "home", "title"],
  };

  let settings = { volume: BGM_CONFIG.defaultVolume, muted: false };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (saved) {
      if (typeof saved.volume === "number") settings.volume = Math.max(0, Math.min(1, saved.volume));
      if (typeof saved.muted === "boolean") settings.muted = saved.muted;
    }
  } catch {}

  function saveSettings() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)); } catch {}
  }

  // デュアル HTML5 Audio デッキ（クロスフェード用）
  const deckA = new Audio();
  const deckB = new Audio();
  [deckA, deckB].forEach((a) => {
    a.preload = "auto";
    a.loop = true;
    a.volume = 0;
  });

  let activeDeck = deckA;
  let currentSrc = "";
  let currentTrackVol = 1.0;
  let currentSceneKey = "";
  let manualSceneKey = null;
  let customOverride = null;
  let unlocked = false;
  let fadeRaf = null;
  let updateWidget = () => {};
  const warnedPaths = new Set();

  function normalizeEntry(entry) {
    if (!entry) return null;
    if (typeof entry === "string") {
      const s = entry.trim();
      return s ? { src: s, volume: 1.0, loop: true } : null;
    }
    if (typeof entry === "object" && entry.src && String(entry.src).trim()) {
      return {
        src: String(entry.src).trim(),
        volume: typeof entry.volume === "number" ? Math.max(0, Math.min(1, entry.volume)) : 1.0,
        loop: entry.loop !== false,
      };
    }
    return null;
  }

  function resolveEntry(candidates) {
    for (const key of candidates) {
      const found = normalizeEntry(BGM_CONFIG.tracks[key]);
      if (found) return { key, ...found };
    }
    return null;
  }

  function isVisible(el) {
    if (!el || el.hidden) return false;
    const style = window.getComputedStyle(el);
    return style.display !== "none" && style.visibility !== "hidden";
  }

  function detectSceneCandidates() {
    if (manualSceneKey) return [manualSceneKey];
    for (const key of BGM_CONFIG.priority) {
      const sel = BGM_CONFIG.screenSelectors[key];
      if (!sel) continue;
      if (isVisible(document.querySelector(sel))) return [key];
    }
    return ["title"];
  }

  function effectiveVol(trackVol = currentTrackVol) {
    return settings.muted ? 0 : Math.max(0, Math.min(1, settings.volume * trackVol));
  }

  function crossfadeTo(nextDeck, outDeck, targetVol, ms) {
    if (fadeRaf) cancelAnimationFrame(fadeRaf);
    const start = performance.now();
    const startOut = outDeck ? outDeck.volume : 0;
    const startIn = nextDeck ? nextDeck.volume : 0;
    const dur = Math.max(60, ms);

    function step(now) {
      const p = Math.min(1, (now - start) / dur);
      const ease = p * p * (3 - 2 * p);
      if (outDeck) outDeck.volume = Math.max(0, startOut * (1 - ease));
      if (nextDeck) nextDeck.volume = Math.max(0, startIn + (targetVol - startIn) * ease);

      if (p < 1) {
        fadeRaf = requestAnimationFrame(step);
      } else {
        fadeRaf = null;
        if (outDeck) {
          outDeck.pause();
          outDeck.volume = 0;
        }
      }
    }
    fadeRaf = requestAnimationFrame(step);
  }

  function applyTarget(target) {
    if (!target) {
      if (currentSrc) {
        currentSrc = "";
        currentSceneKey = "";
        crossfadeTo(null, activeDeck, 0, BGM_CONFIG.fadeMs);
      }
      return;
    }

    // 同じファイルパスなら途中から継続（途切れ防止）
    if (target.src === currentSrc) {
      currentTrackVol = target.volume;
      currentSceneKey = target.key || "custom";
      activeDeck.loop = target.loop;
      if (!fadeRaf) activeDeck.volume = effectiveVol(currentTrackVol);
      if (unlocked && activeDeck.paused && !settings.muted && !(BGM_CONFIG.pauseOnHidden && document.hidden)) {
        activeDeck.play().catch(() => {});
      }
      return;
    }

    currentSrc = target.src;
    currentTrackVol = target.volume;
    currentSceneKey = target.key || "custom";

    const outDeck = activeDeck;
    const inDeck = activeDeck === deckA ? deckB : deckA;
    activeDeck = inDeck;

    inDeck.loop = target.loop;
    inDeck.src = target.src;
    inDeck.currentTime = 0;
    inDeck.volume = 0;

    if (!unlocked || (BGM_CONFIG.pauseOnHidden && document.hidden)) return;

    const p = inDeck.play();
    if (p && typeof p.then === "function") {
      p.then(() => {
        crossfadeTo(inDeck, outDeck, effectiveVol(currentTrackVol), BGM_CONFIG.fadeMs);
      }).catch((err) => {
        if (!warnedPaths.has(target.src)) {
          warnedPaths.add(target.src);
          console.warn(`[BGM] 再生できませんでした: "${target.src}"`, err && err.message ? err.message : err);
        }
        crossfadeTo(null, outDeck, 0, Math.min(350, BGM_CONFIG.fadeMs));
      });
    } else {
      crossfadeTo(inDeck, outDeck, effectiveVol(currentTrackVol), BGM_CONFIG.fadeMs);
    }
  }

  function syncScene() {
    if (customOverride) {
      applyTarget({ key: "custom", ...customOverride });
      return;
    }
    applyTarget(resolveEntry(detectSceneCandidates()));
  }

  // ブラウザの自動再生ブロック解除（最初の操作で開始）
  function unlock() {
    if (unlocked) return;
    unlocked = true;
    currentSrc = "";
    syncScene();
  }
  ["pointerdown", "keydown", "touchstart"].forEach((ev) => {
    window.addEventListener(ev, unlock, { passive: true });
  });

  document.addEventListener("visibilitychange", () => {
    if (!BGM_CONFIG.pauseOnHidden) return;
    if (document.hidden) {
      deckA.pause();
      deckB.pause();
    } else if (unlocked && currentSrc && !settings.muted) {
      activeDeck.play().catch(() => {});
    }
  });

  setInterval(syncScene, 350);

  // 左下コンパクトUI（ミュート＆音量スライダー）
  if (BGM_CONFIG.showWidget) {
    const style = document.createElement("style");
    style.textContent = `
      .bgm-widget {
        position: fixed;
        left: 14px;
        bottom: 14px;
        z-index: 950;
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 6px 10px;
        border-radius: 999px;
        background: rgba(9, 15, 29, 0.78);
        border: 1px solid rgba(56, 189, 248, 0.35);
        backdrop-filter: blur(8px);
        color: #e2e8f0;
        font-size: 12px;
        font-family: system-ui, sans-serif;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.35);
      }
      .bgm-widget button {
        border: none;
        background: transparent;
        color: #e2e8f0;
        cursor: pointer;
        font-size: 12px;
        font-weight: 700;
        padding: 2px 4px;
      }
      .bgm-widget button:hover { color: #38bdf8; }
      .bgm-widget input[type="range"] {
        width: 68px;
        accent-color: #38bdf8;
        cursor: pointer;
      }
    `;
    document.head.appendChild(style);

    const widget = document.createElement("div");
    widget.className = "bgm-widget";
    const muteBtn = document.createElement("button");
    muteBtn.type = "button";
    const volSlider = document.createElement("input");
    volSlider.type = "range";
    volSlider.min = "0";
    volSlider.max = "100";

    updateWidget = () => {
      muteBtn.textContent = settings.muted || settings.volume <= 0 ? "🔇 BGM OFF" : "🔊 BGM";
      muteBtn.title = settings.muted ? "ミュート解除" : "ミュート";
      volSlider.value = String(Math.round(settings.volume * 100));
    };

    muteBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      unlocked = true;
      settings.muted = !settings.muted;
      saveSettings();
      updateWidget();
      if (!fadeRaf) activeDeck.volume = effectiveVol(currentTrackVol);
      if (!settings.muted && currentSrc && activeDeck.paused) {
        activeDeck.play().catch(() => {});
      }
    });

    volSlider.addEventListener("input", () => {
      unlocked = true;
      settings.volume = Math.max(0, Math.min(1, Number(volSlider.value) / 100));
      if (settings.volume > 0 && settings.muted) settings.muted = false;
      saveSettings();
      updateWidget();
      if (!fadeRaf) activeDeck.volume = effectiveVol(currentTrackVol);
    });

    widget.append(muteBtn, volSlider);
    const mount = () => document.body.appendChild(widget);
    if (document.body) mount();
    else document.addEventListener("DOMContentLoaded", mount);
    updateWidget();
  }

  // 外部API（イベント別の手動切替用）
  window.BGM = {
    setScene(key) {
      manualSceneKey = key || null;
      customOverride = null;
      syncScene();
    },
    clearScene() {
      manualSceneKey = null;
      syncScene();
    },
    playCustom(src, opts = {}) {
      const n = normalizeEntry(typeof opts === "object" ? { src, ...opts } : src);
      if (!n) return;
      customOverride = n;
      syncScene();
    },
    clearCustom() {
      customOverride = null;
      syncScene();
    },
    setConfig(partialTracks) {
      if (partialTracks && typeof partialTracks === "object") {
        Object.assign(BGM_CONFIG.tracks, partialTracks);
        syncScene();
      }
    },
    setMuted(flag) {
      settings.muted = Boolean(flag);
      saveSettings();
      updateWidget();
      if (!fadeRaf) activeDeck.volume = effectiveVol(currentTrackVol);
      if (!settings.muted && currentSrc && activeDeck.paused) {
        activeDeck.play().catch(() => {});
      }
    },
    setVolume(v) {
      settings.volume = Math.max(0, Math.min(1, Number(v)));
      saveSettings();
      updateWidget();
      if (!fadeRaf) activeDeck.volume = effectiveVol(currentTrackVol);
    },
    stop() {
      customOverride = null;
      applyTarget(null);
    },
    getState() {
      return { sceneKey: currentSceneKey, src: currentSrc, volume: settings.volume, muted: settings.muted, unlocked };
    },
  };
})();