// 世界観・チーム・キャラクターのデータ
// 文字列は "" または '' で囲み、項目の末尾のカンマ(,)だけ消さないのがコツです

const GAME_DATA = {
  world: {
    title: "タイトル未定",
    era: "現代ベース", // 例: 現代 / 近未来 / 青春アカデミー
    tagline: "雨上がりのグリッドから、世界一へ。",
    chapterTitles: {
      1: "第1章：スタートラインの朝",
      2: "第2章：雨に消えたテールランプ",
      3: "第3章：因縁の決着",
      4: "最終章：世界一の景色",
    },
  },

  // プレ0イヤーの一番の味方（肯定感・励まし・解説役）
  partner: {
    id: "engineer_01",
    name: "水野 ケン",
    role: "担当エンジニア",
    color: "#38bdf8",
    personality: "冷静だけど、好走の時は誰より嬉しそうに褒めてくれる",
    lines: {
      raceStart: "条件はいい。自分の走りを信じよう。",
      overtake: "ナイスオーバーテイク！今の飛び込み、完璧だったぞ。",
      fastestLap: "ファステストラップ更新！パープルだ、最高の一周だ！",
      rainStart: "雨が来た。ここからはお前の時間だ。",
      goodFinish: "やりきったな。胸を張っていいレースだった。",
      badFinish: "悔しいな。でもデータにしっかり光るラップが残ってる。次はやり返せる。",
    },
  },

  // チーム一覧（増やす時は { ... }, のブロックごとコピペ）
  teams: [
    {
      id: "team_01",
      name: "ミナト・レーシング",
      tier: 1,              // 1=カート, 2=F4, 3=プロ, 4=最高峰
      color: "#2563eb",     // チームカラー（HTMLのUI色にも使える）
      engine: 54,           // パワー (0〜100)
      chassis: 56,          // コーナリング (0〜100)
      reliability: 75,      // 壊れにくさ (0〜100)
      motto: "小さくても、一番熱いガレージ。",
    },
  ],

// ★ チャプター全体のバランス調整ノブ（まずここをいじるだけで全体を調整可能）
balance: {
  // テスト後に「敵が強すぎたら -3」「歯ごたえを足すなら +3」のように1か所で調整
  rivalPowerOffset: 0,

  // 章ごとの「名前付きじゃないモブ勢」の強さ範囲と、最大グリッド台数
  chapters: {
    1: { gridSize: 10, fieldMin: 42, fieldMax: 49, playerTarget: 54 },
    2: { gridSize: 12, fieldMin: 52, fieldMax: 59, playerTarget: 63 },
    3: { gridSize: 14, fieldMin: 62, fieldMax: 69, playerTarget: 73 },
    4: { gridSize: 16, fieldMin: 72, fieldMax: 79, playerTarget: 83 },
  },
},

// ★ 章の進行で増えていくライバル定義
rivals: [
  // Ch.1 登場：そのまま Ch.4 まで一緒に昇格して育つ同期枠
  {
    id: "ren_takahashi",
    name: "高橋 レン",
    color: "#f97316",
    role: "local_rival",      // local_rival / specialist / ace / champion
    debutChapter: 1,
    leaveChapter: 4,          // 4 = 最終章までずっと残る（2にすればCh.2で退場）
    specialty: "スタートと一発の速さ",
    weakness: "終盤のタイヤ消耗と焦り",
    // debutChapter（Ch.1）時点の初期能力
    baseStats: {
      pace: 54,
      consistency: 48,
      racecraft: 52,
      tireMgmt: 45,
      wetSkill: 46,
    },
    // 章が1つ進むたびに足される成長量（例：Ch.2で pace 63, Ch.3で 72, Ch.4で 81）
    growthPerChapter: {
      pace: 9,
      consistency: 8,
      racecraft: 9,
      tireMgmt: 7,
      wetSkill: 7,
    },
    respect: 30,
    tension: 55,
    lines: {
      debut: "俺の背中、見失うなよ新人。",
      raceStart: "今日もフロントローは俺がもらう。",
      playerBeat: "……くそっ、次は絶対に抜き返す！",
      rain: "水しぶき上等だ、逃げずに勝負しろ！",
    },
  },

  // Ch.2 登場：雨と頭脳戦のスペシャリスト
  {
    id: "elena_weiss",
    name: "エレナ・ヴァイス",
    color: "#06b6d4",
    role: "specialist",
    debutChapter: 2,
    leaveChapter: 4,
    specialty: "雨天ペースとピット戦略",
    weakness: "強引なバトル・接触リスク",
    baseStats: {
      pace: 62,
      consistency: 66,
      racecraft: 58,
      tireMgmt: 64,
      wetSkill: 71,           // 雨だけは Ch.2 で飛び抜けて強い！
    },
    growthPerChapter: {
      pace: 10,
      consistency: 9,
      racecraft: 8,
      tireMgmt: 9,
      wetSkill: 7,
    },
    respect: 45,
    tension: 30,
    lines: {
      debut: "速いだけなら誰でも走れる。雨とタイヤを読めてこそよ。",
      raceStart: "予報を見た？ あなたの作戦、楽しみにしているわ。",
      playerBeat: "……見事な判断ね。私の計算を上回った。",
      rain: "さあ、ここからが本当のレースよ。",
    },
  },

  // Ch.3 登場：オーバーテイクの達人（中盤〜終盤の大きな壁）
  {
    id: "marco_deluca",
    name: "マルコ・デ・ルカ",
    color: "#ef4444",
    role: "ace",
    debutChapter: 3,
    leaveChapter: 4,
    specialty: "バトル力とタイヤ温存",
    weakness: "予選一発はややムラがある",
    baseStats: {
      pace: 75,
      consistency: 74,
      racecraft: 79,
      tireMgmt: 77,
      wetSkill: 70,
    },
    growthPerChapter: {
      pace: 10,
      consistency: 9,
      racecraft: 8,
      tireMgmt: 8,
      wetSkill: 8,
    },
    respect: 20,
    tension: 65,
    lines: {
      debut: "プロの世界へようこそ。ここは生半可な覚悟じゃ生き残れない。",
      raceStart: "後ろにミラーはいらない。抜くのは俺の役目だ。",
      playerBeat: "悪くない走りだ。……本気を出させる相手ができたな。",
      rain: "滑る路面こそ、ドライバーの腕が剥き出しになる。",
    },
  },

  // Ch.4 登場：最高峰の絶対王者（名前・性格は自由に書き換えOK）
  {
    id: "champion_final",
    name: "ヴィクター・クロノ", // 仮名：好きな名前に変えてください
    color: "#eab308",
    role: "champion",
    debutChapter: 4,
    leaveChapter: 4,
    specialty: "圧倒的な安定感と純速さ",
    weakness: "豪雨での乱戦は少し慎重になりすぎる",
    baseStats: {
      pace: 89,
      consistency: 88,
      racecraft: 86,
      tireMgmt: 85,
      wetSkill: 78,           // ここを突くと雨で逆転ドラマが作れる
    },
    growthPerChapter: {
      pace: 0,
      consistency: 0,
      racecraft: 0,
      tireMgmt: 0,
      wetSkill: 0,
    },
    respect: 50,
    tension: 50,
    lines: {
      debut: "ここまで来たことは認めよう。だが頂点は、そう簡単には渡さない。",
      raceStart: "完璧な一周を刻め。ミスひとつで届かなくなるぞ。",
      playerBeat: "……素晴らしい。お前が次の時代の主役だ。",
      rain: "リスクは計算通りだ。焦らず、確実にまとめる。",
    },
  },
],

};

// 動作確認用（後で game.js ができたら消してOK）
console.log("データ読み込み成功:", GAME_DATA.world.title, GAME_DATA.rivals);