// ========== 開発ツリー編集ファイル ==========
// ノードを増やすときは { ... }, をコピペし、id が他と被らないようにします。
// col（横位置）：0 から右に向かって増える（段階）
// row（縦位置）：0 から下に向かって増える（系統）
// req：先に解放しておく必要があるノードの id（空配列 [] なら最初から解放可能）

const TECH_DATA = {
  config: {
    initialRd: 45,          // スタート時に持っている R&D ポイント
    showDebugTools: true,   // 開発中の「+50 R&D」「リセット」ボタンを出すか
  },

  // ブランチ（系統）ごとの色と表示名
  branches: {
    power: { label: "パワー系", color: "#ef4444" },
    aero:  { label: "シャシー・空力", color: "#38bdf8" },
    rel:   { label: "信頼性・ピット", color: "#22c55e" },
    speed: { label: "速さルート", color: "#a855f7" },
    wet:   { label: "雨・勝負ルート", color: "#06b6d4" },
    apex:  { label: "最終合流", color: "#eab308" },
  },

  // effect のキーと表示名の対応（合計ボーナス欄で使われます）
  effectMeta: {
    engine:      { label: "エンジン", unit: "" },
    chassis:     { label: "コーナリング", unit: "" },
    reliability: { label: "信頼性", unit: "" },
    rainGrip:    { label: "雨グリップ", unit: "" },
    pitTime:     { label: "ピット短縮", unit: "秒" },
    overtake:    { label: "追い抜き", unit: "" },
    pace:        { label: "純速さ", unit: "" },
    consistency: { label: "安定感", unit: "" },
    wetSkill:    { label: "雨適性", unit: "" },
    quali:       { label: "予選アタック", unit: "" },
    flCost:      { label: "FL消耗軽減", unit: "%" },
    rivalBoost:  { label: "ライバル戦", unit: "" },
  },

  // 2つのツリー定義
  trees: {
    // ① マシン開発ツリー（3列 × 3行）
    machine: [
      // --- パワー系 (row: 0) ---
      {
        id: "pwr_1",
        branch: "power",
        col: 0,
        row: 0,
        name: "エンジン吸気改善",
        cost: 25,
        req: [],
        effect: { engine: 3 },
        effectLabel: "エンジン +3",
        desc: "空気の取り込みを整え、直線での伸びを少し上げる基礎チューニング。",
      },
      {
        id: "pwr_2",
        branch: "power",
        col: 1,
        row: 0,
        name: "高速ギア比",
        cost: 45,
        req: ["pwr_1"],
        effect: { engine: 4, quali: 2 },
        effectLabel: "エンジン +4 / 予選 +2",
        desc: "最高速と立ち上がりのバランスを最適化。予選タイムも底上げされる。",
      },
      {
        id: "pwr_3",
        branch: "power",
        col: 2,
        row: 0,
        name: "オーバーテイクブースト",
        cost: 75,
        req: ["pwr_2"],
        effect: { engine: 5, overtake: 5 },
        effectLabel: "エンジン +5 / 追い抜き +5",
        desc: "勝負どころで一時的に出力を押し上げる制御。オーバーテイクの切り札。",
      },

      // --- シャシー・空力系 (row: 1) ---
      {
        id: "aero_1",
        branch: "aero",
        col: 0,
        row: 1,
        name: "フロントウイング改良",
        cost: 25,
        req: [],
        effect: { chassis: 4 },
        effectLabel: "コーナリング +4",
        desc: "前の羽を見直し、カーブの入り口でマシンが素直に向きを変えるようにする。",
      },
      {
        id: "aero_2",
        branch: "aero",
        col: 1,
        row: 1,
        name: "コーナリング安定",
        cost: 45,
        req: ["aero_1"],
        effect: { chassis: 4, consistency: 2 },
        effectLabel: "コーナリング +4 / 安定 +2",
        desc: "フロア下を通る気流を整え、高速カーブでのふらつきを抑える。",
      },
      {
        id: "aero_3",
        branch: "aero",
        col: 2,
        row: 1,
        name: "レインダウンフォース",
        cost: 70,
        req: ["aero_2"],
        effect: { rainGrip: 6, chassis: 3 },
        effectLabel: "雨グリップ +6 / コーナリング +3",
        desc: "雨天でも風で車体を強く路面に押し付け、スリップを大幅に抑える空力パッケージ。",
      },

      // --- 信頼性・ピット系 (row: 2) ---
      {
        id: "rel_1",
        branch: "rel",
        col: 0,
        row: 2,
        name: "冷却システム強化",
        cost: 20,
        req: [],
        effect: { reliability: 5 },
        effectLabel: "信頼性 +5",
        desc: "エンジン周りの熱だれを防ぎ、夏のレースや全力プッシュでも壊れにくくする。",
      },
      {
        id: "rel_2",
        branch: "rel",
        col: 1,
        row: 2,
        name: "ミス防止制御",
        cost: 45,
        req: ["rel_1"],
        effect: { reliability: 5, consistency: 3 },
        effectLabel: "信頼性 +5 / 安定 +3",
        desc: "ブレーキと電子制御を調整し、トラブルと操作ミスを同時に減らす。",
      },
      {
        id: "rel_3",
        branch: "rel",
        col: 2,
        row: 2,
        name: "超高速ピットクルー",
        cost: 70,
        req: ["rel_2"],
        effect: { pitTime: 1.5, reliability: 3 },
        effectLabel: "ピット -1.5秒 / 信頼性 +3",
        desc: "タイヤ交換の手順を徹底訓練し、アンダーカットや雨の急な交換が劇的に決まる。",
      },
    ],

    // ② ドライバースキルツリー（4列 × 2行 ＋ 合流ノード）
    driver: [
      // --- 速さルート (row: 0) ---
      {
        id: "spd_1",
        branch: "speed",
        col: 0,
        row: 0,
        name: "予選アタック強化",
        cost: 25,
        req: [],
        effect: { quali: 4, pace: 2 },
        effectLabel: "予選 +4 / 純速さ +2",
        desc: "新品タイヤの一番おいしい1周に集中力を合わせ、フロントロー争いに食い込む。",
      },
      {
        id: "spd_2",
        branch: "speed",
        col: 1,
        row: 0,
        name: "FLアタック解禁",
        cost: 50,
        req: ["spd_1"],
        effect: { pace: 3, flCost: 25 },
        effectLabel: "純速さ +3 / FL消耗 -25%",
        desc: "ファステストラップ狙いの限界アタックでも、体力とタイヤを余計に削らずに走れる。",
      },
      {
        id: "spd_3",
        branch: "speed",
        col: 2,
        row: 0,
        name: "パープル・ゾーン",
        cost: 75,
        req: ["spd_2"],
        effect: { pace: 5, quali: 4, flCost: 15 },
        effectLabel: "純速さ +5 / 予選 +4",
        desc: "極限の集中状態で全セクターをまとめ上げ、パープルタイムを連発する感覚。",
      },

      // --- 雨・勝負ルート (row: 1) ---
      {
        id: "wet_1",
        branch: "wet",
        col: 0,
        row: 1,
        name: "ウェットライン習得",
        cost: 25,
        req: [],
        effect: { wetSkill: 5 },
        effectLabel: "雨適性 +5",
        desc: "雨の日に滑りにくい専用のライン取りを身につけ、周囲が慎重な間に差を詰める。",
      },
      {
        id: "wet_2",
        branch: "wet",
        col: 1,
        row: 1,
        name: "逆境ファイター",
        cost: 50,
        req: ["wet_1"],
        effect: { rivalBoost: 4, overtake: 3 },
        effectLabel: "ライバル戦 +4 / 追い抜き +3",
        desc: "因縁のライバルと並んだときほど燃えるメンタル。接戦のオーバーテイク成功率が上がる。",
      },
      {
        id: "wet_3",
        branch: "wet",
        col: 2,
        row: 1,
        name: "雨の魔術師",
        cost: 75,
        req: ["wet_2"],
        effect: { wetSkill: 7, rainGrip: 4, consistency: 3 },
        effectLabel: "雨適性 +7 / 雨グリップ +4",
        desc: "豪雨と水しぶきの中でマシンと対話し、ドライ並みの精度でコースを攻略する。",
      },

      // --- 最終合流ノード (col: 3, 2行の中央) ---
      {
        id: "drv_apex",
        branch: "apex",
        col: 3,
        row: 0,
        rowSpan: 2,
        name: "王者の領域",
        cost: 120,
        req: ["spd_3", "wet_3"],
        effect: { pace: 5, wetSkill: 5, rivalBoost: 5, consistency: 4 },
        effectLabel: "全主要スキル大幅UP",
        desc: "速さと適応力、勝負強さがひとつに結晶した到達点。どんな天候・相手でも主導権を握れる。",
      },
    ],
  },
};