// ========== 作者情報・モデル紹介モーダル（credits.js） ==========
// 使い方：
//   1. index.html の </body> の直前に <script src="credits.js"></script> を1行追加
//   2. 下の AUTHOR_INFO を書き換えるだけで作者情報を自由に更新できます
//      ※ 公開する場合は、本名・住所・電話番号・メールアドレス・学校名などの個人情報は載せず、
//         ニックネーム（ハンドルネーム）などにしておくと安心です。
(() => {
  // ===== ここを編集すると「作者情報」の内容が変わります =====
  const AUTHOR_INFO = {
    name: "ここにお名前（ハンドルネーム）を入力",
    role: "企画・制作 / シナリオ・調整",
    version: "v1.0",
    updated: "2026-12-23",
    comment: "ジュニアカートから世界最高峰まで駆け上がるストーリー型レーシングシミュレーターです。クレジット内容は credits.js の先頭にある AUTHOR_INFO から自由に書き換えられます。",
    // 公開したいSNSやリポジトリがあれば追加できます（例：{ label: "GitHub", url: "https://github.com/..." }）
    // ※ url は https:// または http:// で始まるものだけボタン表示されます
    links: [],
  };
  // ========================================================

  const GEMINI_HELIUM_INFO = {
    modelName: "Gemini Helium",
    pickerLabel: "Helium",
    released: "2026年12月",
    overview:
      "Google が提供する高速な日常使い向け Gemini モデルです。従来の Gemini Hydrogen（2026年11月に Gemini 3.8 Flash / 3.6 Flash の後継として登場）に代わり、Everyday help（日常のサポート）枠として展開されました。",
    lineup:
      "現行の Gemini モデルラインナップは番号なしの名前で展開されており、Gemini Helium・Gemini Neon・Gemini Argon・Gemini Carbon で構成されています。",
    platforms:
      "Web・モバイル（Android / iOS）・Chrome・macOS デスクトップで利用できます。Free プラン、Google AI Plus、Google AI Pro、Google AI Ultra の各プランに対応しています。",
    modes: [
      {
        title: "Chat モード",
        desc: "対話での質問応答、アイデア出し、文章作成、コーディング支援、マルチモーダル生成などに向いています。",
      },
      {
        title: "Task モード（Gemini Spark 駆動）",
        desc: "計画・調査や、対応する Google Workspace・ブラウザツールとの連携など、複数ステップの作業を自律的に進めます（Chat / Task の切替や Helium・Argon の選択は対象の Google AI Pro / Ultra プランで利用可能、Carbon は Google AI Ultra）。",
      },
    ],
    roleInGame:
      "この作品では、3Dモデル（kart_model.js）とワールド（world3d.js）の連携調整、カメラやUIの改良、コード作成・エラー確認のサポートに活用しました。",
  };

  function injectStyles() {
    if (document.getElementById("credits-styles")) return;
    const style = document.createElement("style");
    style.id = "credits-styles";
    style.textContent = `
      .cr-trigger-wrap {
        margin-top: 14px;
        padding-top: 12px;
        border-top: 1px solid rgba(148, 163, 184, 0.22);
        display: flex;
        justify-content: center;
      }
      .cr-trigger-btn {
        width: 100%;
        padding: 9px 14px;
        border-radius: 10px;
        border: 1px solid rgba(56, 189, 248, 0.35);
        background: rgba(15, 23, 42, 0.55);
        color: #bae6fd;
        font-size: 0.88rem;
        font-weight: 600;
        letter-spacing: 0.02em;
        cursor: pointer;
        transition: background 0.18s ease, border-color 0.18s ease, transform 0.14s ease, color 0.18s ease;
      }
      .cr-trigger-btn:hover {
        background: rgba(14, 165, 233, 0.2);
        border-color: rgba(56, 189, 248, 0.78);
        color: #ffffff;
        transform: translateY(-1px);
      }
      .cr-trigger-btn:active {
        transform: translateY(0);
      }
      .cr-trigger-btn:focus-visible,
      .cr-close-btn:focus-visible,
      .cr-action-btn:focus-visible,
      .cr-link-btn:focus-visible {
        outline: 2px solid #38bdf8;
        outline-offset: 2px;
      }

      .cr-modal {
        position: fixed;
        inset: 0;
        z-index: 9500;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        box-sizing: border-box;
        background: rgba(2, 6, 23, 0.76);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
      }
      .cr-modal[hidden] {
        display: none !important;
      }

      .cr-panel {
        width: min(640px, 100%);
        max-height: min(86vh, 780px);
        display: flex;
        flex-direction: column;
        border-radius: 16px;
        border: 1px solid rgba(56, 189, 248, 0.32);
        background: linear-gradient(160deg, rgba(15, 23, 42, 0.96), rgba(9, 13, 24, 0.98));
        box-shadow: 0 24px 64px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(255, 255, 255, 0.04) inset;
        color: #e2e8f0;
        overflow: hidden;
        animation: crFadeUp 0.2s ease-out;
        box-sizing: border-box;
      }
      @keyframes crFadeUp {
        from { opacity: 0; transform: translateY(10px) scale(0.98); }
        to   { opacity: 1; transform: translateY(0) scale(1); }
      }

      .cr-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 16px 20px;
        border-bottom: 1px solid rgba(148, 163, 184, 0.18);
        background: rgba(15, 23, 42, 0.85);
      }
      .cr-title-group {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .cr-eyebrow {
        margin: 0;
        font-size: 0.7rem;
        font-weight: 700;
        letter-spacing: 0.14em;
        color: #38bdf8;
      }
      .cr-heading {
        margin: 0;
        font-size: 1.15rem;
        font-weight: 800;
        color: #f8fafc;
      }
      .cr-close-btn {
        width: 34px;
        height: 34px;
        border-radius: 9px;
        border: 1px solid rgba(148, 163, 184, 0.3);
        background: rgba(30, 41, 59, 0.7);
        color: #e2e8f0;
        font-size: 1.25rem;
        line-height: 1;
        cursor: pointer;
        flex-shrink: 0;
        transition: background 0.15s ease, border-color 0.15s ease;
      }
      .cr-close-btn:hover {
        background: rgba(239, 68, 68, 0.25);
        border-color: rgba(248, 113, 113, 0.7);
        color: #ffffff;
      }

      .cr-body {
        padding: 18px 20px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }
      .cr-body::-webkit-scrollbar {
        width: 8px;
      }
      .cr-body::-webkit-scrollbar-thumb {
        background: rgba(100, 116, 139, 0.45);
        border-radius: 999px;
      }

      .cr-section {
        border-radius: 12px;
        border: 1px solid rgba(148, 163, 184, 0.18);
        background: rgba(30, 41, 59, 0.48);
        padding: 14px 16px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .cr-section-accent {
        border-color: rgba(56, 189, 248, 0.3);
        background: linear-gradient(145deg, rgba(14, 165, 233, 0.11), rgba(30, 41, 59, 0.56));
      }
      .cr-section-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
      .cr-section-title {
        margin: 0;
        font-size: 0.96rem;
        font-weight: 700;
        color: #f8fafc;
      }
      .cr-badge {
        display: inline-block;
        padding: 3px 9px;
        border-radius: 999px;
        font-size: 0.72rem;
        font-weight: 700;
        letter-spacing: 0.04em;
        background: rgba(56, 189, 248, 0.18);
        border: 1px solid rgba(56, 189, 248, 0.45);
        color: #7dd3fc;
      }
      .cr-badge-amber {
        background: rgba(245, 158, 11, 0.16);
        border-color: rgba(251, 191, 36, 0.45);
        color: #fde68a;
      }

      .cr-kv {
        display: grid;
        grid-template-columns: 112px 1fr;
        gap: 6px 12px;
        margin: 0;
        font-size: 0.87rem;
        line-height: 1.55;
      }
      .cr-kv dt {
        color: #94a3b8;
        font-weight: 600;
      }
      .cr-kv dd {
        margin: 0;
        color: #f1f5f9;
        word-break: break-word;
      }

      .cr-text {
        margin: 0;
        font-size: 0.87rem;
        line-height: 1.65;
        color: #cbd5e1;
      }
      .cr-note {
        margin: 0;
        padding: 9px 11px;
        border-radius: 8px;
        border-left: 3px solid #38bdf8;
        background: rgba(15, 23, 42, 0.55);
        font-size: 0.83rem;
        line-height: 1.6;
        color: #dbeafe;
      }

      .cr-mode-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }
      .cr-mode-card {
        padding: 10px 12px;
        border-radius: 10px;
        border: 1px solid rgba(148, 163, 184, 0.2);
        background: rgba(15, 23, 42, 0.56);
      }
      .cr-mode-card strong {
        display: block;
        margin-bottom: 4px;
        font-size: 0.84rem;
        color: #7dd3fc;
      }
      .cr-mode-card p {
        margin: 0;
        font-size: 0.8rem;
        line-height: 1.55;
        color: #cbd5e1;
      }

      .cr-link-list {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .cr-link-btn {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 6px 12px;
        border-radius: 8px;
        border: 1px solid rgba(56, 189, 248, 0.45);
        background: rgba(14, 165, 233, 0.14);
        color: #bae6fd;
        font-size: 0.82rem;
        font-weight: 600;
        text-decoration: none;
        transition: background 0.15s ease, color 0.15s ease;
      }
      .cr-link-btn:hover {
        background: rgba(14, 165, 233, 0.28);
        color: #ffffff;
      }

      .cr-footer {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        padding: 12px 20px;
        border-top: 1px solid rgba(148, 163, 184, 0.18);
        background: rgba(15, 23, 42, 0.85);
      }
      .cr-action-btn {
        padding: 8px 18px;
        border-radius: 9px;
        border: 1px solid rgba(148, 163, 184, 0.35);
        background: rgba(51, 65, 85, 0.85);
        color: #f8fafc;
        font-size: 0.88rem;
        font-weight: 700;
        cursor: pointer;
        transition: background 0.15s ease, border-color 0.15s ease;
      }
      .cr-action-btn:hover {
        background: rgba(71, 85, 105, 0.95);
        border-color: rgba(148, 163, 184, 0.65);
      }

      @media (max-width: 560px) {
        .cr-modal { padding: 12px; }
        .cr-panel { max-height: 90vh; }
        .cr-header, .cr-body, .cr-footer { padding-left: 14px; padding-right: 14px; }
        .cr-kv { grid-template-columns: 1fr; gap: 2px; }
        .cr-kv dd { margin-bottom: 6px; }
        .cr-mode-grid { grid-template-columns: 1fr; }
      }
    `;
    document.head.appendChild(style);
  }

  function makeEl(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function isSafeHttpUrl(raw) {
    if (typeof raw !== "string") return false;
    try {
      const u = new URL(raw);
      return u.protocol === "https:" || u.protocol === "http:";
    } catch {
      return false;
    }
  }

  function buildModal() {
    let existing = document.getElementById("credits-modal");
    if (existing) return existing;

    const modal = makeEl("div", "cr-modal");
    modal.id = "credits-modal";
    modal.hidden = true;
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "cr-modal-heading");

    const panel = makeEl("div", "cr-panel");

    // ヘッダー
    const header = makeEl("div", "cr-header");
    const titleGroup = makeEl("div", "cr-title-group");
    titleGroup.appendChild(makeEl("p", "cr-eyebrow", "CREDITS & AI MODEL"));
    const heading = makeEl("h2", "cr-heading", "作者情報・Gemini Helium について");
    heading.id = "cr-modal-heading";
    titleGroup.appendChild(heading);

    const closeIconBtn = makeEl("button", "cr-close-btn", "×");
    closeIconBtn.type = "button";
    closeIconBtn.setAttribute("aria-label", "閉じる");
    header.append(titleGroup, closeIconBtn);

    // 本体
    const body = makeEl("div", "cr-body");

    // セクション1：作者情報
    const authorSec = makeEl("section", "cr-section");
    const authorHead = makeEl("div", "cr-section-head");
    authorHead.appendChild(makeEl("h3", "cr-section-title", "作者情報"));
    if (AUTHOR_INFO.version) {
      authorHead.appendChild(makeEl("span", "cr-badge cr-badge-amber", AUTHOR_INFO.version));
    }
    authorSec.appendChild(authorHead);

    const authorDl = makeEl("dl", "cr-kv");
    [
      ["作者", AUTHOR_INFO.name || "未設定"],
      ["担当", AUTHOR_INFO.role || "企画・制作"],
      ["更新日", AUTHOR_INFO.updated || "-"],
    ].forEach(([k, v]) => {
      authorDl.append(makeEl("dt", "", k), makeEl("dd", "", v));
    });
    authorSec.appendChild(authorDl);

    if (AUTHOR_INFO.comment) {
      authorSec.appendChild(makeEl("p", "cr-text", AUTHOR_INFO.comment));
    }

    const safeLinks = Array.isArray(AUTHOR_INFO.links)
      ? AUTHOR_INFO.links.filter((l) => l && l.label && isSafeHttpUrl(l.url))
      : [];
    if (safeLinks.length > 0) {
      const linkWrap = makeEl("div", "cr-link-list");
      safeLinks.forEach((l) => {
        const a = makeEl("a", "cr-link-btn", l.label);
        a.href = l.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        linkWrap.appendChild(a);
      });
      authorSec.appendChild(linkWrap);
    }

    // セクション2：Gemini Helium について
    const aiSec = makeEl("section", "cr-section cr-section-accent");
    const aiHead = makeEl("div", "cr-section-head");
    aiHead.appendChild(makeEl("h3", "cr-section-title", "制作サポート AI：Gemini Helium"));
    aiHead.appendChild(makeEl("span", "cr-badge", GEMINI_HELIUM_INFO.released + " 展開"));
    aiSec.appendChild(aiHead);

    aiSec.appendChild(makeEl("p", "cr-text", GEMINI_HELIUM_INFO.overview));

    const aiDl = makeEl("dl", "cr-kv");
    [
      ["モデル表示名", GEMINI_HELIUM_INFO.pickerLabel],
      ["ラインナップ", GEMINI_HELIUM_INFO.lineup],
      ["対応環境", GEMINI_HELIUM_INFO.platforms],
    ].forEach(([k, v]) => {
      aiDl.append(makeEl("dt", "", k), makeEl("dd", "", v));
    });
    aiSec.appendChild(aiDl);

    const modeGrid = makeEl("div", "cr-mode-grid");
    GEMINI_HELIUM_INFO.modes.forEach((m) => {
      const card = makeEl("div", "cr-mode-card");
      card.append(makeEl("strong", "", m.title), makeEl("p", "", m.desc));
      modeGrid.appendChild(card);
    });
    aiSec.appendChild(modeGrid);

    aiSec.appendChild(makeEl("p", "cr-note", GEMINI_HELIUM_INFO.roleInGame));

    body.append(authorSec, aiSec);

    // フッター
    const footer = makeEl("div", "cr-footer");
    const closeBtn = makeEl("button", "cr-action-btn", "閉じる");
    closeBtn.type = "button";
    footer.appendChild(closeBtn);

    panel.append(header, body, footer);
    modal.appendChild(panel);
    document.body.appendChild(modal);

    // world3d.js のカメラドラッグ・ホイールズームが裏で動かないようイベント伝播を止める
    ["pointerdown", "pointermove", "wheel"].forEach((evt) => {
      modal.addEventListener(evt, (e) => {
        e.stopPropagation();
      }, { passive: true });
    });

    function closeModal() {
      modal.hidden = true;
      const trigger = document.getElementById("btn-credits");
      if (trigger) trigger.focus();
    }

    closeIconBtn.addEventListener("click", closeModal);
    closeBtn.addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (modal.hidden) return;
      if (e.key === "Escape") {
        e.preventDefault();
        closeModal();
      } else {
        // 開いている間は裏のキー操作（Enter進行など）へ流さない
        e.stopPropagation();
      }
    }, true);

    modal._close = closeModal;
    modal._open = () => {
      modal.hidden = false;
      closeBtn.focus();
    };
    return modal;
  }

  function init() {
    const screenTitle = document.getElementById("screen-title");
    if (!screenTitle) return;

    injectStyles();
    const modal = buildModal();

    if (!document.getElementById("btn-credits")) {
      const wrap = makeEl("div", "cr-trigger-wrap");
      const btn = makeEl("button", "cr-trigger-btn", "作者情報・モデル紹介");
      btn.id = "btn-credits";
      btn.type = "button";
      btn.setAttribute("aria-haspopup", "dialog");
      btn.setAttribute("aria-controls", "credits-modal");
      btn.addEventListener("click", () => modal._open());
      wrap.appendChild(btn);

      const titleCard = screenTitle.querySelector(".title-card");
      if (titleCard) {
        titleCard.appendChild(wrap);
      } else {
        screenTitle.appendChild(wrap);
      }
    }

    // タイトル画面から別画面へ遷移したらモーダルを自動で閉じる
    const obs = new MutationObserver(() => {
      if (screenTitle.hidden && !modal.hidden) {
        modal._close();
      }
    });
    obs.observe(screenTitle, { attributes: true, attributeFilter: ["hidden"] });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
