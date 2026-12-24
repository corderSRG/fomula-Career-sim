// ========== ストーリー編集ファイル（プロローグ＋レース前ノベル） ==========
// セリフ内の {player} は、入力したドライバー名に自動で置き換わります。
// 発言者の色や表示は role で決まります：
//   "narration" = ナレーション（名前なし）
//   "player"    = 主人公
//   "partner"   = 水野 ケン（担当エンジニア）
//   "rival"     = 高橋 レン（ライバル）
// mood（背景の雰囲気色）： "garage" / "rain" / "sim" / "morning"
// origin（任意）： "kart" または "sim" を付けると該当ルート時だけ再生されます

const STORY_DATA = {
  // 基本設定（文字の速さ・未入力時のデフォルト名など）
  config: {
    typeSpeedMs: 28,          // 小さいほど文字表示が速くなる（0で一括表示）
    defaultPlayerName: "ハヤト",
    startScene: "intro",      // 最初に再生するシーン名
  },

  // ルート別の初期ボーナス（後で game.js につなぐときにそのまま使われます）
  originProfiles: {
    kart: {
      id: "kart",
      label: "無名のカート出身",
      bonuses: { racecraft: 4, wetSkill: 4, consistency: 2 },
      homeLine: "「あの雨の日の走りを忘れんな。ここは泥くさく這い上がってきたお前の舞台だ！」",
    },
    sim: {
      id: "sim",
      label: "シミュレーター出身",
      bonuses: { pace: 4, tireMgmt: 4, consistency: 2, rd: 10 },
      homeLine: "「何万周も積み上げたデータは嘘をつかない。画面の外でも、お前は速いぞ！」",
    },
  },

  // 発言者の見た目設定（画像ができたら portrait: "img/ken.png" のように入れることも可能）
  speakers: {
    narration: { label: "", color: "#94a3b8", portrait: null },
    player:    { label: "{player}", color: "#ef4444", portrait: null },
    partner:   { label: "水野 ケン", color: "#38bdf8", portrait: null },
    rival:     { label: "高橋 レン", color: "#f97316", portrait: null },
  },

  // レース前ノベルの紐付け表（#btn-go-race 押下時に自動再生されます）
  raceStories: {
    ch1_r1: {
      badge: "CH1 / RACE 1",
      title: "潮風と、最初のグリッド",
      startScene: "ch1_r1_open",
    },
    ch1_r2: {
      badge: "CH1 / RACE 2",
      title: "レーダーの隙間に落ちる影",
      startScene: "ch1_r2_open",
    },
    ch1_r3: {
      badge: "CH1 / RACE 3",
      title: "計器が沈黙しても",
      startScene: "ch1_r3_open",
    },
  },

  // ========== シーン一覧 ==========
  scenes: {
    // --- 共通導入（ルート選択） ---
    intro: [
      {
        role: "narration",
        mood: "garage",
        text: "夜明け前のピットガレージ。オイルとゴムの匂いが、静かな空間に満ちている。",
      },
      {
        role: "narration",
        mood: "garage",
        text: "ライトに照らされた一台のフォーミュラカー。今日から、このシートが君の戦場になる。",
      },
      {
        role: "partner",
        mood: "garage",
        text: "……おっ、早いな {player}。眠れなかったか？ 俺もだよ。",
      },
      {
        role: "partner",
        mood: "garage",
        text: "改めて、担当エンジニアの水野 ケンだ。これから一緒に頂点を見に行く相棒ってやつだな。",
      },
      {
        role: "partner",
        mood: "garage",
        text: "契約書にサインする前に、ひとつだけ聞かせてくれ。……君は、どんな道からここに辿り着いたんだ？",
        choices: [
          {
            label: "無名のカート出身",
            sub: "泥と雨の地方サーキットから、腕ひとつで這い上がってきた。",
            tags: ["バトル力 +4", "雨適性 +4", "安定感 +2"],
            origin: "kart",
            card: true,
            next: "kart_main",
          },
          {
            label: "シミュレーター出身",
            sub: "モニターの前で何万周も走り込み、実車のシートを掴み取った。",
            tags: ["純速さ +4", "タイヤ管理 +4", "R&D +10"],
            origin: "sim",
            card: true,
            next: "sim_main",
          },
        ],
      },
    ],

    // --- ルート①：無名のカート出身 ---
    kart_main: [
      {
        role: "narration",
        mood: "rain",
        text: "目を閉じると、まだ耳の奥に残っているのは小さな2ストエンジンの甲高い音と、雨粒がヘルメットのバイザーを叩く音。",
      },
      {
        role: "narration",
        mood: "rain",
        text: "大きなスポンサーも、新品タイヤもない。中古のフレームを何度も自分で磨き直して、地方のサーキットに通い続けた。",
      },
      {
        role: "partner",
        mood: "rain",
        text: "……覚えてるよ。土砂降りの最終戦、他の全員が引き揚げていく中で、最後までタイムを縮めてた奴がいた。",
      },
      {
        role: "partner",
        mood: "rain",
        text: "擦り切れたタイヤで、誰より深い水たまりを突っ切っていったんだ。あの時、正直鳥肌が立ったよ。",
      },
      {
        role: "partner",
        mood: "rain",
        text: "なぁ {player}。あの雨の日、一番夢中になっていたのは何だったんだ？",
        choices: [
          {
            label: "「滑るマシンを手なずける瞬間が、最高に楽しかった」",
            bonus: { wetSkill: 2 },
            next: "kart_after_wet",
          },
          {
            label: "「どんな条件でも、前のマシンには絶対に負けたくなかった」",
            bonus: { racecraft: 2 },
            next: "kart_after_fight",
          },
        ],
      },
    ],

    kart_after_wet: [
      {
        role: "partner",
        mood: "rain",
        text: "ははっ、最高だな！ 雨を味方にできるドライバーは、それだけでどんな逆境もひっくり返せる。",
      },
      {
        role: "partner",
        mood: "garage",
        text: "その泥くさい感覚は、どんな高級データにも負けない武器だ。自信を持っていけ。",
        goto: "kart_rival",
      },
    ],

    kart_after_fight: [
      {
        role: "partner",
        mood: "rain",
        text: "いい目をしてるな。その勝ち気な踏み込み、俺は大好きだぞ。",
      },
      {
        role: "partner",
        mood: "garage",
        text: "条件が悪くても心を折らない奴は強い。今日からミナト・レーシングのエース候補だ！",
        goto: "kart_rival",
      },
    ],

    kart_rival: [
      {
        role: "rival",
        mood: "garage",
        text: "へぇ……お前か。あの雨の地方戦から上がってきた無名ってのは。",
      },
      {
        role: "narration",
        mood: "garage",
        text: "隣のピットから現れた少年が、ヘルメットを小脇に抱えてニヤリと笑う。",
      },
      {
        role: "rival",
        mood: "garage",
        text: "俺は高橋 レン。運だけでここまで来たなら、すぐ俺の背中が見えなくなるぜ？ ……まぁ、試してみろよ。",
        goto: "epilogue",
      },
    ],

    // --- ルート②：シミュレーター出身 ---
    sim_main: [
      {
        role: "narration",
        mood: "sim",
        text: "思い出すのは、深夜の自室を青く照らしていた3枚のモニターと、擦り切れるまで握り込んだハンドルコントローラー。",
      },
      {
        role: "narration",
        mood: "sim",
        text: "実車のシート代なんてなかった。それでも世界中の猛者と毎晩のように走り込み、ブレーキの1メートル、タイヤの小さな悲鳴を体に刻んだ。",
      },
      {
        role: "partner",
        mood: "sim",
        text: "俺が最初に君を見つけたのは、オンラインランキングのリプレイだったんだ。最初はバグかと思ったよ。",
      },
      {
        role: "partner",
        mood: "sim",
        text: "どの周を見ても、ブレーキの抜き方とラインの精度が異次元だった。だから極秘テストに呼んだんだ。",
      },
      {
        role: "partner",
        mood: "sim",
        text: "で、いざ本物のマシンのシートに座った時……どう感じた？",
        choices: [
          {
            label: "「全身を押すGとエンジンの鼓動に、鳥肌が立った」",
            bonus: { pace: 2 },
            next: "sim_after_pace",
          },
          {
            label: "「ずっと頭の中で走ってきたコースと、同じ景色だった」",
            bonus: { tireMgmt: 2 },
            next: "sim_after_calm",
          },
        ],
      },
    ],

    sim_after_pace: [
      {
        role: "partner",
        mood: "sim",
        text: "だよな！ その衝撃を恐れるどころか、3周目にはもうタイムを更新してた。とんでもない適応力だ。",
      },
      {
        role: "partner",
        mood: "garage",
        text: "画面の向こうだろうと、君が積み上げた何万キロは紛れもなく本物だよ。胸を張っていい。",
        goto: "sim_rival",
      },
    ],

    sim_after_calm: [
      {
        role: "partner",
        mood: "sim",
        text: "……やっぱりただ者じゃないな。実車でも一切取り乱さず、タイヤを完璧に残してた。",
      },
      {
        role: "partner",
        mood: "garage",
        text: "その冷静さと分析力があれば、これからどんな難しいマシンだって手足みたいに動かせるはずだ。",
        goto: "sim_rival",
      },
    ],

    sim_rival: [
      {
        role: "rival",
        mood: "garage",
        text: "おっ、噂のシミュレーター出身さんのお出ましか。",
      },
      {
        role: "narration",
        mood: "garage",
        text: "隣のピットから声をかけてきた少年が、挑発するように肩をすくめる。",
      },
      {
        role: "rival",
        mood: "garage",
        text: "俺は高橋 レン。画面の中と本物のアスファルト、同じに考えたら火傷するぜ？ ……ま、速いなら大歓迎だけどな！",
        goto: "epilogue",
      },
    ],

    // --- 共通エピローグ（終了 → ホーム画面へ） ---
    epilogue: [
      {
        role: "narration",
        mood: "morning",
        text: "シャッターの隙間から、淡い朝の光がガレージの床へ差し込んでくる。",
      },
      {
        role: "partner",
        mood: "morning",
        text: "よし、あいつにも良い刺激をもらったな。ここには、君の走りを本気で信じるチームがついてる。",
      },
      {
        role: "partner",
        mood: "morning",
        text: "さあ、グローブをはめろ {player}。今日から、世界一への物語を始めよう！",
        end: true,
      },
    ],

    // ========================================================
    // ========== 第1章：JK（ジュニアカート）レース前ノベル ==========
    // ========================================================

    // ---------- 第1戦：港湾ショートトラック ----------
    ch1_r1_open: [
      {
        role: "narration",
        mood: "morning",
        text: "海沿いのピットレーンに、金属とゴムの焼ける匂いが漂っていた。画面や練習走行じゃない。今日から、本物の公式戦が始まる。",
      },
      {
        role: "partner",
        mood: "morning",
        text: "おはよう、{player}。……いい顔してるな。少しだけ、手が震えてるけど。",
      },
      {
        role: "narration",
        mood: "morning",
        origin: "kart",
        text: "慣れたはずのステアリングが、公式戦の車検シールを貼られた瞬間、やけに重く感じた。",
      },
      {
        role: "partner",
        mood: "morning",
        origin: "kart",
        text: "地元の遊び走りとは空気が違うだろ？ でも、お前が握ってきた時間は嘘をつかない。",
      },
      {
        role: "narration",
        mood: "morning",
        origin: "sim",
        text: "モニターの向こうにはなかった、潮風の湿り気と、胸の奥まで響くモーターの低い唸り。",
      },
      {
        role: "partner",
        mood: "morning",
        origin: "sim",
        text: "頭の中のコースと、目の前のアスファルトがまだ少しズレてるか？ 大丈夫、1周走ればすぐ繋がる。",
      },
      {
        role: "partner",
        mood: "morning",
        text: "ほら、見ろ。もう向こうのグリッドに並んでる連中が、今日の相手だ。",
      },
      {
        role: "rival",
        mood: "garage",
        text: "……おっ、噂の新人か。ミナト・レーシングの。",
      },
      {
        role: "narration",
        mood: "garage",
        text: "オレンジの模様が入ったヘルメットの少年が、肩を回しながらこちらへ歩いてきた。地元のジュニア戦では知らぬ者がいない存在――アステラ・レーシングの高橋 レンだ。",
      },
      {
        role: "rival",
        mood: "garage",
        text: "デビュー戦は派手にやれよ。ただし、スタートで俺の前を塞ぐな。後ろから風圧食らって慌てるなよ？",
        choices: [
          {
            label: "「いい勝負をしよう。学ぶつもりでいくよ」",
            effects: { respect: 6, confidence: 2 },
            next: "ch1_r1_respect",
          },
          {
            label: "「塞ぐどころか、前に出てやるよ」",
            effects: { tension: 8, confidence: 4 },
            next: "ch1_r1_tension",
          },
          {
            label: "……（黙ってバイザーを下げる準備をする）",
            effects: { respect: 2, tension: 4, focus: 3 },
            next: "ch1_r1_silent",
          },
        ],
      },
    ],

    ch1_r1_respect: [
      {
        role: "rival",
        mood: "garage",
        text: "へっ、素直だな。ならまず、俺の背中が小さくなる前に追いついてみせろ。",
        goto: "ch1_r1_end",
      },
    ],

    ch1_r1_tension: [
      {
        role: "rival",
        mood: "garage",
        text: "……ハハッ、言ってくれるじゃん！ 気に入った。スタートの1コーナーで答え合わせだな！",
        goto: "ch1_r1_end",
      },
    ],

    ch1_r1_silent: [
      {
        role: "rival",
        mood: "garage",
        text: "無口なタイプか。ま、コースの上じゃ口より走りが全部しゃべるもんな。",
        goto: "ch1_r1_end",
      },
    ],

    ch1_r1_end: [
      {
        role: "partner",
        mood: "garage",
        text: "いい度胸だ。高度気象レーダーは今日は快晴――雨の心配はない。まずは自分のリズムで走ってこい。条件はいい。自分の走りを信じよう。",
      },
      {
        role: "narration",
        mood: "morning",
        text: "スターティンググリッドに赤いシグナルが灯る。潮風がヘルメットを叩き、やがて光が一斉に消えた――。",
        end: true,
      },
    ],

    // ---------- 第2戦：夕暮れの山麓サーキット ----------
    ch1_r2_open: [
      {
        role: "narration",
        mood: "sim",
        text: "第2戦の舞台は、夕暮れに染まる山あいのテクニカルコース。ピットの大型モニターには、近未来の高度気象レーダーが青い等高線を描き出していた。",
      },
      {
        role: "partner",
        mood: "morning",
        text: "見てくれ。このレーダーによれば、雲がコースにかかるのはレース終了後……降水確率は低い。ただ、山の天気は気まぐれだ。風の匂いが変わったらすぐ無線で教えてくれ。",
      },
      {
        role: "player",
        mood: "morning",
        origin: "kart",
        text: "（……空気がちょっと冷たい気がする。昔、雨の日の前に感じた匂いに似てる。）",
      },
      {
        role: "player",
        mood: "sim",
        origin: "sim",
        text: "（レーダーの画面端、小さなノイズが1フレームだけちらついた……計算外の雲が来たら、どう走る？）",
      },
      {
        role: "narration",
        mood: "morning",
        text: "そこへ、タイヤウォーマーを抱えたクルーの向こうから高橋 レンが声をかけてきた。",
      },
      {
        role: "rival",
        mood: "garage",
        text: "よぉ、ルーキー。山麓はブレーキが命だぜ。もし一粒でも降ってきたら――ここ、見た目の倍は滑るからな。ビビって踏めなくなったら、俺が外からぶち抜く。",
        choices: [
          {
            label: "「雨が来たら、その時はその時で楽しんでみるよ」",
            effects: { confidence: 5, respect: 3 },
            next: "ch1_r2_enjoy",
          },
          {
            label: "「念のため、雨用タイヤの交換イメージを確認させて」",
            effects: { confidence: 2, rainPrep: true },
            next: "ch1_r2_prep",
          },
          {
            label: "「滑るなら、先にレンより前で逃げるまでだ」",
            effects: { tension: 6, respect: 2 },
            next: "ch1_r2_bold",
          },
        ],
      },
    ],

    ch1_r2_enjoy: [
      {
        role: "partner",
        mood: "morning",
        text: "ハハ、頼もしいな！ 緊張しすぎるより、そのほうがタイヤの声をよく聞ける。",
        goto: "ch1_r2_end",
      },
    ],

    ch1_r2_prep: [
      {
        role: "partner",
        mood: "morning",
        text: "いい着眼点だ。インターミディエイトはいつでもすぐ出せるように準備しておくぞ。",
        goto: "ch1_r2_end",
      },
    ],

    ch1_r2_bold: [
      {
        role: "rival",
        mood: "garage",
        text: "上等だ！ その強気、夕方の冷えた路面まで持つか見ものだな！",
        goto: "ch1_r2_end",
      },
    ],

    ch1_r2_end: [
      {
        role: "partner",
        mood: "morning",
        text: "山に日が傾いてきた。路面温度も下がり始める。焦らず、でも迷わず――行こう、第2戦スタートだ！",
        end: true,
      },
    ],

    // ---------- 第3戦：雨の地方選手権・最終戦 ----------
    ch1_r3_open: [
      {
        role: "narration",
        mood: "rain",
        text: "第1章の最終戦――勝った側が、次の舞台『F4アカデミー』への切符をつかみ取る大一番。スタート直前の空は薄い雲に覆われ、ピットの軒先にポツリ、ポツリと重い水滴が落ち始めていた。",
      },
      {
        role: "partner",
        mood: "rain",
        text: "……言っておくことがある。さっきから雷雲のノイズで、無線とテレメトリが断続的に乱れてる。もしレース中にデータが飛んだら、俺から細かい指示は出せなくなるかもしれない。",
      },
      {
        role: "narration",
        mood: "rain",
        text: "ピットに一瞬だけ、静かな緊張が落ちる。これまで水野の声とモニターの数字を支えに走ってきただけに、胸の鼓動が速くなった。",
      },
      {
        role: "partner",
        mood: "rain",
        text: "すまん、整備が完璧じゃなくて……。でもな、{player}。第1戦で風を知って、第2戦で雨のラインを見つけたのは、計器じゃない。お前自身だ。",
      },
      {
        role: "player",
        mood: "rain",
        origin: "kart",
        text: "大丈夫。画面が消えても、お尻とハンドルに伝わる感覚は消えないから。",
      },
      {
        role: "partner",
        mood: "rain",
        origin: "kart",
        text: "……そうだったな。お前の武器は、その全身のセンサーだ！",
      },
      {
        role: "player",
        mood: "rain",
        origin: "sim",
        text: "データは全部、頭の中にもう入ってる。あとは本物の雨の中で試すだけだよ。",
      },
      {
        role: "partner",
        mood: "rain",
        origin: "sim",
        text: "かっこいいこと言うな……！ 仮想空間で磨いた精度、ここで全部解放してこい！",
      },
      {
        role: "narration",
        mood: "rain",
        text: "出走前のゲート前で、高橋 レンが自分のマシンの横に立ち、まっすぐこちらを見据えていた。",
      },
      {
        role: "rival",
        mood: "rain",
        text: "おい、{player}。今日は言い訳なしだ。この雨、俺はずっと待ってた。……アカデミーへ行くのは、俺だ。",
        choices: [
          {
            label: "「ありがとう、レン。お前がいたから、ここまで来られた」",
            effects: { respect: 10, confidence: 4 },
            next: "ch1_r3_respect",
          },
          {
            label: "「最終コーナーで並んで、どっちが速いか決めよう！」",
            effects: { tension: 10, confidence: 5 },
            next: "ch1_r3_tension",
          },
          {
            label: "「ケン、俺の走りを信じて送り出してくれ」",
            effects: { respect: 4, tension: 4, confidence: 6 },
            next: "ch1_r3_trust",
          },
        ],
      },
    ],

    ch1_r3_respect: [
      {
        role: "rival",
        mood: "rain",
        text: "……っ、変なこと言うなよ。そんなこと言われたら、余計に負けたくなくなるだろ！",
        goto: "ch1_r3_end",
      },
    ],

    ch1_r3_tension: [
      {
        role: "rival",
        mood: "rain",
        text: "ハハッ、最高だ！ 一瞬でもブレーキが早いほうの負けだぞ！",
        goto: "ch1_r3_end",
      },
    ],

    ch1_r3_trust: [
      {
        role: "partner",
        mood: "rain",
        text: "ああ、当たり前だ！ 雨は俺たちの味方だ――ここからはお前の時間だ。",
        goto: "ch1_r3_end",
      },
    ],

    ch1_r3_end: [
      {
        role: "narration",
        mood: "rain",
        text: "ピットの上を走る風が、一気に冷たくなる。ジュニアカートのすべてを懸けた、15周のチェッカーまでの戦いが始まった――。",
        end: true,
      },
    ],
  },
};