// ========== 開発ツリー 描画・解放・セーブエンジン ==========
(() => {
  const STORAGE_KEY = "formula_career_tech_v1";

  const screenTech = document.getElementById("screen-tech");
  const screenHome = document.getElementById("screen-home");
  const btnOpenTech = document.getElementById("btn-open-tech");
  const btnBackTech = document.getElementById("btn-tech-back");
  const techRdEl = document.getElementById("tech-rd");
  const homeRdEl = document.getElementById("home-rd");
  const machineContainer = document.getElementById("tech-machine");
  const driverContainer = document.getElementById("tech-driver");

  if (!screenTech || !machineContainer || !driverContainer || typeof TECH_DATA === "undefined") {
    return;
  }

  // 全ノードを ID で引けるマップにする
  const nodeMap = new Map();
  Object.entries(TECH_DATA.trees).forEach(([treeKey, nodes]) => {
    nodes.forEach((node) => nodeMap.set(node.id, { ...node, treeKey }));
  });

  // セーブ読み込み
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.rd === "number" && Array.isArray(parsed.unlocked)) {
          return {
            rd: parsed.rd,
            unlocked: new Set(parsed.unlocked.filter((id) => nodeMap.has(id))),
          };
        }
      }
    } catch {}
    return {
      rd: TECH_DATA.config.initialRd || 0,
      unlocked: new Set(),
    };
  }

  const state = loadState();
  let selectedId = TECH_DATA.trees.machine[0]?.id || null;
  let lastUnlockedId = null;
  let returnScreen = screenHome;
  let toastTimer = null;

  const boards = {};
  let summaryBar = null;
  let bonusListEl = null;
  let detailEl = null;

  function saveState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          rd: state.rd,
          unlocked: Array.from(state.unlocked),
        })
      );
    } catch {}
  }

  function getStatus(node) {
    if (state.unlocked.has(node.id)) return "unlocked";
    const reqsMet = (node.req || []).every((id) => state.unlocked.has(id));
    if (!reqsMet) return "locked";
    return state.rd >= node.cost ? "available" : "short";
  }

  function getBranchColor(branchKey) {
    return TECH_DATA.branches[branchKey]?.color || "#38bdf8";
  }

  function getBranchLabel(branchKey) {
    return TECH_DATA.branches[branchKey]?.label || branchKey;
  }

  // 現在の解放済み効果をすべて合算して返す（将来の game.js でもそのまま利用可）
  function getBonuses() {
    const totals = {};
    state.unlocked.forEach((id) => {
      const node = nodeMap.get(id);
      if (!node || !node.effect) return;
      Object.entries(node.effect).forEach(([key, val]) => {
        totals[key] = (totals[key] || 0) + val;
      });
    });
    return totals;
  }

  function showToast(text) {
    let el = document.getElementById("tt-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "tt-toast";
      el.className = "tt-toast";
      document.body.appendChild(el);
    }
    el.textContent = text;
    el.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 2200);
  }

  function updateRdDisplays() {
    if (techRdEl) techRdEl.textContent = String(state.rd);
    if (homeRdEl) homeRdEl.textContent = String(state.rd);
  }

  // 上部サマリーバー＆詳細インスペクターを #screen-tech 内に作成
  function ensureChrome() {
    const grid = screenTech.querySelector(".grid-2");
    if (!summaryBar && grid) {
      summaryBar = document.createElement("div");
      summaryBar.className = "tt-summary-bar";

      bonusListEl = document.createElement("div");
      bonusListEl.className = "tt-bonus-list";
      summaryBar.appendChild(bonusListEl);

      if (TECH_DATA.config.showDebugTools) {
        const tools = document.createElement("div");
        tools.className = "tt-debug-btns";

        const btnAdd = document.createElement("button");
        btnAdd.type = "button";
        btnAdd.className = "tt-mini-btn";
        btnAdd.textContent = "+50 R&D（テスト）";
        btnAdd.addEventListener("click", () => {
          addRd(50);
          showToast("テスト用 R&D +50 pt を追加しました");
        });

        const btnReset = document.createElement("button");
        btnReset.type = "button";
        btnReset.className = "tt-mini-btn is-danger";
        btnReset.textContent = "リセット";
        btnReset.addEventListener("click", () => {
          if (!window.confirm("開発ツリーを初期状態に戻しますか？")) return;
          resetTree();
          showToast("開発ツリーをリセットしました");
        });

        tools.append(btnAdd, btnReset);
        summaryBar.appendChild(tools);
      }

      grid.parentElement.insertBefore(summaryBar, grid);
    }

    if (!detailEl) {
      detailEl = document.createElement("div");
      detailEl.className = "tt-detail";
      screenTech.appendChild(detailEl);
    }
  }

  function renderSummary() {
    if (!bonusListEl) return;
    bonusListEl.innerHTML = "";

    const label = document.createElement("span");
    label.className = "tt-summary-label";
    label.textContent = "現在の合計強化";
    bonusListEl.appendChild(label);

    const totals = getBonuses();
    const entries = Object.entries(totals);
    if (entries.length === 0) {
      const empty = document.createElement("span");
      empty.className = "tt-bonus-empty";
      empty.textContent = "まだ解放されていません（下の光っている枠をクリック）";
      bonusListEl.appendChild(empty);
      return;
    }

    entries.forEach(([key, val]) => {
      const meta = TECH_DATA.effectMeta[key] || { label: key, unit: "" };
      const chip = document.createElement("span");
      chip.className = "tt-bonus-chip";
      const prefix = key === "pitTime" || key === "flCost" ? "-" : "+";
      chip.textContent = `${meta.label} ${prefix}${val}${meta.unit}`;
      bonusListEl.appendChild(chip);
    });
  }

  function renderTree(treeKey, container) {
    const nodes = TECH_DATA.trees[treeKey] || [];
    const maxCol = Math.max(...nodes.map((n) => n.col), 0);
    const maxRow = Math.max(...nodes.map((n) => n.row + (n.rowSpan || 1) - 1), 0);

    container.innerHTML = "";
    const stage = document.createElement("div");
    stage.className = "tt-stage";

    const board = document.createElement("div");
    board.className = `tt-board tt-cols-${maxCol + 1}`;

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.classList.add("tt-svg");

    const grid = document.createElement("div");
    grid.className = "tt-grid";
    grid.style.gridTemplateColumns = `repeat(${maxCol + 1}, minmax(175px, 1fr))`;
    grid.style.gridTemplateRows = `repeat(${maxRow + 1}, auto)`;

    const nodeEls = new Map();

    nodes.forEach((node) => {
      const status = getStatus(node);
      const color = getBranchColor(node.branch);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `tt-node is-${status}`;
      btn.dataset.nodeId = node.id;
      btn.style.setProperty("--node-color", color);
      btn.style.gridColumn = String(node.col + 1);
      btn.style.gridRow = node.rowSpan
        ? `${node.row + 1} / span ${node.rowSpan}`
        : String(node.row + 1);

      if (node.branch === "apex") btn.classList.add("is-apex");
      if (node.id === selectedId) btn.classList.add("is-selected");
      if (node.id === lastUnlockedId) btn.classList.add("just-unlocked");

      const top = document.createElement("div");
      top.className = "tt-node-top";

      const branchTag = document.createElement("span");
      branchTag.className = "tt-branch-tag";
      branchTag.textContent = getBranchLabel(node.branch);

      const stateBadge = document.createElement("span");
      stateBadge.className = `tt-state-badge tt-state-${status}`;
      stateBadge.textContent =
        status === "unlocked" ? "完了" :
        status === "available" ? "開発OK" :
        status === "short" ? "pt不足" : "ロック";

      top.append(branchTag, stateBadge);

      const name = document.createElement("div");
      name.className = "tt-node-name";
      name.textContent = node.name;

      const effect = document.createElement("div");
      effect.className = "tt-node-effect";
      effect.textContent = node.effectLabel;

      const cost = document.createElement("div");
      cost.className = "tt-node-cost";
      cost.textContent = status === "unlocked" ? "解放済み" : `${node.cost} R&D pt`;

      btn.append(top, name, effect, cost);
      btn.addEventListener("click", () => {
        selectedId = node.id;
        renderAll();
      });

      grid.appendChild(btn);
      nodeEls.set(node.id, btn);
    });

    board.append(svg, grid);
    stage.appendChild(board);
    container.appendChild(stage);

    boards[treeKey] = { board, svg, nodes, nodeEls };
  }

  function drawLinesForTree(entry) {
    if (!entry) return;
    const { board, svg, nodes, nodeEls } = entry;
    const boardRect = board.getBoundingClientRect();
    if (boardRect.width === 0 || boardRect.height === 0) return;

    svg.setAttribute("viewBox", `0 0 ${boardRect.width} ${boardRect.height}`);
    svg.setAttribute("width", String(boardRect.width));
    svg.setAttribute("height", String(boardRect.height));
    svg.innerHTML = "";

    nodes.forEach((node) => {
      const targetEl = nodeEls.get(node.id);
      if (!targetEl || !node.req) return;

      const tRect = targetEl.getBoundingClientRect();
      const x2 = tRect.left - boardRect.left;
      const y2 = tRect.top - boardRect.top + tRect.height / 2;

      node.req.forEach((reqId) => {
        const srcEl = nodeEls.get(reqId);
        if (!srcEl) return;

        const sRect = srcEl.getBoundingClientRect();
        const x1 = sRect.right - boardRect.left;
        const y1 = sRect.top - boardRect.top + sRect.height / 2;
        const cx = (x1 + x2) / 2;

        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", `M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`);
        path.classList.add("tt-edge");
        path.style.setProperty("--edge-color", getBranchColor(node.branch));

        if (state.unlocked.has(reqId) && state.unlocked.has(node.id)) {
          path.classList.add("tt-edge-unlocked");
        } else if (state.unlocked.has(reqId)) {
          path.classList.add("tt-edge-ready");
        } else {
          path.classList.add("tt-edge-locked");
        }

        svg.appendChild(path);
      });
    });
  }

  function drawAllLines() {
    if (screenTech.hidden) return;
    drawLinesForTree(boards.machine);
    drawLinesForTree(boards.driver);
  }

  function renderDetail() {
    if (!detailEl) return;
    const node = nodeMap.get(selectedId);
    detailEl.innerHTML = "";

    if (!node) {
      detailEl.textContent = "ツリー上の項目を選択してください。";
      return;
    }

    const status = getStatus(node);
    const info = document.createElement("div");
    info.className = "tt-detail-info";

    const branchTag = document.createElement("span");
    branchTag.className = "tt-branch-tag";
    branchTag.style.color = getBranchColor(node.branch);
    branchTag.textContent =
      `${node.treeKey === "machine" ? "マシン開発" : "ドライバースキル"} / ${getBranchLabel(node.branch)}`;

    const title = document.createElement("h3");
    title.className = "tt-detail-title";
    title.textContent = node.name;

    const eff = document.createElement("span");
    eff.className = "tt-detail-effect";
    eff.textContent = node.effectLabel;

    const desc = document.createElement("p");
    desc.className = "tt-detail-desc";
    desc.textContent = node.desc;
    if (window.EasyJargon) window.EasyJargon.decorateElement(desc);

    const reqLine = document.createElement("div");
    reqLine.className = "tt-detail-req";
    if (!node.req || node.req.length === 0) {
      reqLine.textContent = "前提条件：なし（最初から開発できます）";
    } else {
      const reqNames = node.req.map((id) => {
        const r = nodeMap.get(id);
        const mark = state.unlocked.has(id) ? "✓" : "・";
        return `${mark}${r ? r.name : id}`;
      });
      reqLine.textContent = `前提条件：${reqNames.join(" / ")}`;
    }

    info.append(branchTag, title, eff, desc, reqLine);

    const action = document.createElement("div");
    action.className = "tt-detail-action";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tt-unlock-btn";

    const note = document.createElement("span");
    note.className = "tt-action-note";

    if (status === "unlocked") {
      btn.textContent = "開発済み ✓";
      btn.disabled = true;
      note.textContent = "この強化はすでに適用されています";
    } else if (status === "available") {
      btn.textContent = `開発する（-${node.cost} pt）`;
      btn.addEventListener("click", () => unlockNode(node.id));
      note.textContent = `開発後の残り：${state.rd - node.cost} R&D pt`;
    } else if (status === "short") {
      btn.textContent = `R&D 不足（${node.cost} pt）`;
      btn.disabled = true;
      note.textContent = `あと ${node.cost - state.rd} pt 必要です`;
    } else {
      btn.textContent = "前提が未解放";
      btn.disabled = true;
      note.textContent = "線がつながった前の項目から解放しよう";
    }

    action.append(btn, note);
    detailEl.append(info, action);
  }

  function renderAll() {
    ensureChrome();
    updateRdDisplays();
    renderSummary();
    renderTree("machine", machineContainer);
    renderTree("driver", driverContainer);
    renderDetail();
    requestAnimationFrame(drawAllLines);
  }

  function notifyChange() {
    window.dispatchEvent(
      new CustomEvent("techtreechange", {
        detail: {
          rd: state.rd,
          unlocked: Array.from(state.unlocked),
          bonuses: getBonuses(),
        },
      })
    );
  }

  function unlockNode(nodeId) {
    const node = nodeMap.get(nodeId);
    if (!node || getStatus(node) !== "available") return;

    state.rd -= node.cost;
    state.unlocked.add(nodeId);
    lastUnlockedId = nodeId;
    saveState();
    renderAll();
    showToast(`開発完了：「${node.name}」（${node.effectLabel}）`);
    notifyChange();

    setTimeout(() => {
      if (lastUnlockedId === nodeId) lastUnlockedId = null;
    }, 650);
  }

  function addRd(amount) {
    state.rd = Math.max(0, state.rd + amount);
    saveState();
    renderAll();
    notifyChange();
  }

  function resetTree() {
    state.rd = TECH_DATA.config.initialRd || 0;
    state.unlocked.clear();
    lastUnlockedId = null;
    saveState();
    renderAll();
    notifyChange();
  }

  function openTechScreen(fromScreen) {
    if (fromScreen) returnScreen = fromScreen;
    document.querySelectorAll("section.screen").forEach((s) => {
      s.hidden = true;
    });
    screenTech.hidden = false;
    renderAll();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function closeTechScreen() {
    screenTech.hidden = true;
    if (returnScreen) returnScreen.hidden = false;
    else if (screenHome) screenHome.hidden = false;
  }

  // ボタン連携
  if (btnOpenTech) {
    btnOpenTech.addEventListener("click", () => openTechScreen(screenHome));
  }
  if (btnBackTech) {
    btnBackTech.addEventListener("click", closeTechScreen);
  }

  window.addEventListener("resize", () => requestAnimationFrame(drawAllLines));
  window.addEventListener("easyjargonchange", () => {
    if (!screenTech.hidden) renderDetail();
  });

  // 初期反映（プロローグの「シミュレーター出身」ボーナス R&D も自動で受け取れるようフック）
  updateRdDisplays();
  if (!screenTech.hidden) {
    renderAll();
  }

  // 外部（将来の game.js など）から使える公開API
  window.TechTree = {
    open: openTechScreen,
    close: closeTechScreen,
    getRd: () => state.rd,
    addRd,
    reset: resetTree,
    has: (id) => state.unlocked.has(id),
    getUnlocked: () => Array.from(state.unlocked),
    getBonuses,
  };
})();