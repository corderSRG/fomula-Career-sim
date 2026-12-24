// ========== 専門用語かんたん翻訳データ ＆ エンジン ==========
// ★ 初心者向けに解説したい言葉は、この JARGON_DATA に足せば自動で反映されます
const JARGON_DATA = [
  // --- 基本・スタート・順位 ---
  { term: "ポールポジション", short: "1番手", cat: "基本", simple: "予選1位で獲得する、決勝の一番前のスタート位置。", tip: "前を走る車に邪魔されず、最初から優勝を狙える最高のポジション。" },
  { term: "フロントロー", short: "最前列", cat: "基本", simple: "スタート位置の1列目（1番手と2番手）のこと。", tip: "レンが言っている「フロントローは俺がもらう」は、最前列の取り合いのこと。" },
  { term: "グリッド", short: "スタート位置", cat: "基本", simple: "レースが始まる前に全車が並ぶマス目のこと。", tip: "予選が速いほど前のグリッドに並べるので有利になる。" },
  { term: "ルーキー", short: "1年目の新人", cat: "基本", simple: "そのカテゴリに上がったばかりの初年度ドライバー。", tip: "総合順位が真ん中でも「ルーキー内順位」が高ければ大健闘！" },
  { term: "オーバーテイク", short: "追い抜き", cat: "基本", simple: "コース上で前のマシンを抜き去ること。", tip: "ゲームでは「バトル力」が高いほど成功しやすくなる。" },
  { term: "ファステストラップ", short: "最速の1周", cat: "基本", simple: "そのレース中、全員の中で一番速かった1周の記録。", tip: "更新すると紫（パープル）表示になり、ボーナスポイントやR&Dがもらえる。" },
  { term: "FLアタック", short: "最速1周ねらい", cat: "基本", simple: "タイヤと体力を使ってでも、最速の1周を狙いにいく作戦。", tip: "終盤やフレッシュなタイヤのときに狙うと決まりやすい。" },
  { term: "FL", short: "最速1周", cat: "基本", simple: "ファステストラップ（Fastest Lap）の略称。", tip: "タイム欄が紫色ならあなたが最速ホルダーの合図！" },
  { term: "パープル", short: "全体最速", cat: "基本", simple: "そのレースで参加者全員の中で一番速い記録が出た時の色。", tip: "緑は「自己ベスト」、紫は「全体ベスト」と覚えておくと観戦も楽しい。" },
  { term: "タイム", short: "記録時間", cat: "基本", simple: "コースを1周するのにかかった時間（例：1分24秒）。", tip: "数字が小さいほど速い！" },
  { term: "リプレイ", short: "走りの再生", cat: "基本", simple: "過去の走行データを映像や記録でもう一度見直すこと。", tip: "シミュレーター界では他人の速い走り方を研究するのにも使う。" },
  { term: "コンディション", short: "体力・集中", cat: "基本", simple: "ドライバー自身の元気さ・集中力の残り具合。", tip: "無理にプッシュし続けると減って、終盤のペースや安定感に影響する。" },

  // --- タイヤ・天候 ---
  { term: "タイヤ管理", short: "長持ちさせる腕", cat: "タイヤ・天候", simple: "タイヤを減らさず、最後まで速いペースで走り切る技術。", tip: "ここが高いと、終盤に他のマシンをどんどん追い抜ける。" },
  { term: "ウェットライン", short: "雨で滑らない道", cat: "タイヤ・天候", simple: "雨の日に普段とは違う、グリップの効きやすい走行ルート。", tip: "普段のラインはゴムが乗っていて雨だとツルツル滑りやすい。" },
  { term: "スリップ", short: "タイヤが滑る", cat: "タイヤ・天候", simple: "タイヤが地面を掴めず、車が横や前に流れてしまう現象。", tip: "路面とタイヤの種類が合っていないと警告が出てタイムが大きく落ちる。" },
  { term: "ドライ", short: "乾いた路面", cat: "タイヤ・天候", simple: "雨が降っていない晴れ・曇りの乾いたコース状態。", tip: "ソフト・ミディアム・ハードの溝なしタイヤが速い。" },
  { term: "インター", short: "小雨用タイヤ", cat: "タイヤ・天候", simple: "インターミディエイトの略。湿った路面・小雨〜乾きかけ用。", tip: "「霧雨」や「乾きかけ」で絶大な強さを発揮する万能タイヤ。" },
  { term: "ウェット", short: "大雨用タイヤ", cat: "タイヤ・天候", simple: "深い溝で水を弾き飛ばす、豪雨・水たまり用のタイヤ。", tip: "雨量が強いときに履かないと、滑って一気に順位を落としてしまう。" },
  { term: "ソフト", short: "速い・減りやすい", cat: "タイヤ・天候", simple: "一番柔らかくて速いけど、摩耗するのも早いタイヤ（赤）。", tip: "短距離の追い上げや、最速1周（FL）を狙うときに向いている。" },
  { term: "ミディアム", short: "標準バランス", cat: "タイヤ・天候", simple: "速さと持ちのバランスが良い、使いやすいタイヤ（黄）。", tip: "迷ったらまずコレを選んでおけば大外れしにくい。" },
  { term: "ハード", short: "長持ちタイヤ", cat: "タイヤ・天候", simple: "一番硬くて減りにくいけど、一発の速さは控えめなタイヤ（白）。", tip: "ピット回数を減らして粘る作戦で活躍する。" },

  // --- マシン・走り方 ---
  { term: "フォーミュラカー", short: "レース専用車", cat: "マシン・走り", simple: "タイヤがむき出しで1人乗りの、速さだけを追求した競技専用車。", tip: "屋根がないぶん軽量で、空気の力を使って猛スピードでカーブを曲がれる。" },
  { term: "フロントウイング", short: "前の羽", cat: "マシン・走り", simple: "マシンの先頭に付いている羽。風を受け止めて前輪を地面に押す。", tip: "ここを開発するとカーブを曲がる力（コーナリング）が上がる。" },
  { term: "ダウンフォース", short: "地面に押す力", cat: "マシン・走り", simple: "飛行機の逆の仕組みで、風を使って車を路面に吸い付かせる力。", tip: "雨の日にこれがあると滑りにくくなり、大きな武器になる。" },
  { term: "コーナリング", short: "曲がる速さ", cat: "マシン・走り", simple: "カーブを減速しすぎずに滑らかに駆け抜ける性能・技術。", tip: "カーブが多いコースではエンジンパワー以上に大事になる。" },
  { term: "2スト", short: "カート用エンジン", cat: "マシン・走り", simple: "軽くて高回転で甲高い音が鳴る、本格カートでよく使われるエンジン。", tip: "パワーの立ち上がりが鋭く、運転の楽しさと難しさが詰まっている。" },
  { term: "シミュレーター", short: "仮想マシン練習", cat: "マシン・走り", simple: "PCや専用ハンドルで実車そっくりの走りを体験・練習するシステム。", tip: "今の時代はシミュレーター出身から本物のプロになる選手も増えている。" },
  { term: "ライン", short: "走るコース取り", cat: "マシン・走り", simple: "カーブのどこを通って曲がるかという走行ルートのこと。", tip: "1メートル違うだけでタイムやタイヤの持ちが大きく変わる。" },
  { term: "バイザー", short: "ヘルメットの窓", cat: "マシン・走り", simple: "ヘルメットの目の部分を覆う透明や色付きのシールド。", tip: "雨粒がここに叩きつけられ、視界が真っ白になる中で走ることもある。" },
  { term: "G", short: "体にかかる力", cat: "マシン・走り", simple: "加速・ブレーキ・カーブで体をシートや横に強く押さえつける力。", tip: "フォーミュラカーでは体重の数倍のGがかかり、首や体力をすごく使う。" },

  // --- チーム・戦略 ---
  { term: "ピットガレージ", short: "整備部屋", cat: "チーム・戦略", simple: "コース脇にあるチーム専用の作業部屋。マシン整備や作戦会議をする場所。", tip: "物語の舞台になる、チームみんなのホームグラウンド。" },
  { term: "ピットイン", short: "ピットで整備", cat: "チーム・戦略", simple: "レース中にコース脇の専用エリアに入り、タイヤ交換などをすること。", tip: "少し時間をロスするけど、新しいタイヤや雨用タイヤで一気に速くなる。" },
  { term: "ピット", short: "整備エリア", cat: "チーム・戦略", simple: "タイヤ交換やマシン調整を行う、コース横の作業エリア。", tip: "隣のピットにライバルチームが並んでいることも多い。" },
  { term: "ステイアウト", short: "交換せず走る", cat: "チーム・戦略", simple: "ピットに入らず、今のタイヤのままコースを走り続ける判断。", tip: "雨がすぐ止みそうな時や、もう少し粘って順位を守りたい時に使う。" },
  { term: "セーブ", short: "温存走行", cat: "チーム・戦略", simple: "少しペースを落として、タイヤと体力を長持ちさせる指示。", tip: "無理せず走って終盤に逆転するための大事な我慢。" },
  { term: "プッシュ", short: "全力攻め", cat: "チーム・戦略", simple: "リスクを取って全力で前を追い上げたり逃げたりする指示。", tip: "速い代わりにタイヤと体力の消費が増えるので使いどころがカギ。" },
  { term: "エンジニア", short: "作戦の相棒", cat: "チーム・戦略", simple: "データ分析やマシン調整、レース中の無線指示を担当するスタッフ。", tip: "水野 ケンはあなたの一番の味方。無線で的確に励ましてくれる。" },
  { term: "スポンサー", short: "支援企業", cat: "チーム・戦略", simple: "マシンにロゴを貼る代わりに、レース活動の資金を支援してくれる企業。", tip: "実力や評判が上がると、強いチームや大きな支援が集まってくる。" },
  { term: "シート代", short: "乗る費用", cat: "チーム・戦略", simple: "下位カテゴリでレーシングカーに乗るために必要な活動資金のこと。", tip: "カート出身などは資金集めが大変で、結果で実力を証明する必要がある。" },
  { term: "シート", short: "運転席の枠", cat: "チーム・戦略", simple: "チームが持つ「そのマシンを運転できる選手枠」のこと。", tip: "「シートを掴む」＝プロ契約や出場枠を勝ち取る、という意味。" },
  { term: "エース", short: "チームの中心", cat: "チーム・戦略", simple: "そのチームで一番結果を出していて、戦略も優先される主役ドライバー。", tip: "活躍を続ければチームからエースとして期待されるようになる。" },
  { term: "R&D", short: "開発ポイント", cat: "チーム・戦略", simple: "Research & Development（研究開発）の略。マシンや自分を強化する通貨。", tip: "レース完走やファステストラップ獲得でも貯まり、開発ツリーで使える。" },
  { term: "テレメトリ", short: "走行データ", cat: "チーム・戦略", simple: "車から送られてくる速度・ブレーキ・タイヤ温度などのリアルタイムデータ。", tip: "3Dガレージ左のモニターにも波形が映っているのがコレ！" },
  { term: "セーフティカー", short: "先導する安全車", cat: "チーム・戦略", simple: "事故や豪雨のとき、全車をゆっくり先導して安全を確保する市販車。", tip: "差が一気に縮まるので、レース展開をひっくり返す大チャンスになる。" },
  { term: "アンダーカット", short: "早めピット戦略", cat: "チーム・戦略", simple: "前を走るライバルより1周早くタイヤを替えて、新品の速さで逆転する作戦。", tip: "成功するとコースに出た瞬間に前に出られてすごく気持ちいい！" },
  // --- 開発ツリー登場用語：パワー系 ---
  { term: "オーバーテイクブースト", short: "一時的な加速強化", cat: "マシン・走り", simple: "追い抜きの勝負どころで、短い間だけエンジンの出力をぐっと引き上げる仕組み。", tip: "直線やカーブの出口で使うと、一気に前のマシンへ並びかけやすい。" },
  { term: "ブースト", short: "一時加速", cat: "マシン・走り", simple: "出力や速度を一時的に引き上げること。", tip: "ずっと使い続けるのではなく、ここぞという場面で切るのがコツ。" },
  { term: "吸気", short: "空気の吸い込み", cat: "マシン・走り", simple: "エンジンが燃料を燃やすために外の空気を取り込む仕組み。", tip: "空気をスムーズにたくさん吸えるほど、エンジンは力強くなる。" },
  { term: "ギア比", short: "変速のバランス", cat: "マシン・走り", simple: "スピード重視にするか、加速重視にするかを決める歯車の組み合わせ。", tip: "直線の多いコースは最高速寄り、カーブだらけのコースは加速寄りにする。" },
  { term: "最高速", short: "トップスピード", cat: "マシン・走り", simple: "長い直線でマシンが出せる一番速い速度のこと。", tip: "ここが伸びると、直線で前のマシンに追い付きやすくなる。" },
  { term: "直線", short: "まっすぐな区間", cat: "マシン・走り", simple: "カーブがないストレート区間。エンジン性能の差がいちばん表れる場所。", tip: "アクセル全開で駆け抜け、追い抜き（オーバーテイク）の最大チャンスになる。" },
  { term: "チューニング", short: "性能の調整", cat: "マシン・走り", simple: "エンジンや足回りなどのパーツを調整して、走りを良くすること。", tip: "同じマシンでも、セッティングや調整ひとつでタイムが大きく変わる。" },

  // --- 開発ツリー登場用語：シャシー・空力・信頼性 ---
  { term: "シャシー", short: "車体の土台", cat: "マシン・走り", simple: "エンジンやタイヤ以外の、骨組みやボディ全体のこと。", tip: "シャシーが良いとカーブで安定して、ドライバーが思いどおりに動かせる。" },
  { term: "空力パッケージ", short: "風を使う部品一式", cat: "マシン・走り", simple: "前後ウイングやフロアなど、空気の流れを整えるパーツをまとめたもの。", tip: "改良版を投入すると、カーブの速さや安定感がガラッと変わることもある。" },
  { term: "空力", short: "空気の力の活用", cat: "マシン・走り", simple: "走る風を使って車体を地面に押し付けたり、抵抗を減らしたりする技術。", tip: "フォーミュラカーは「横を走る飛行機」と呼ばれるほど空力が大事。" },
  { term: "フロア", short: "マシンの底面", cat: "マシン・走り", simple: "車体のいちばん下に付いている平らな板の部分。", tip: "ここを通る空気の流れを整えると、強い力で地面に吸い付く。" },
  { term: "気流", short: "空気の流れ", cat: "マシン・走り", simple: "走るマシンの周りや下を通り抜けていく風の流れのこと。", tip: "乱れずにスムーズに流れるほど、速く安定して曲がれる。" },
  { term: "レインダウンフォース", short: "雨用の押し付け力", cat: "タイヤ・天候", simple: "雨で滑りやすい路面でも、風の力で車体を地面に強く押し付ける性能。", tip: "水たまりや濡れたカーブでの安心感が一気に上がる。" },
  { term: "雨グリップ", short: "濡れた路面の食いつき", cat: "タイヤ・天候", simple: "雨や湿ったコースで、タイヤがどれだけ滑りにくく地面を掴めるかの値。", tip: "ここが高いと、雨のレースがライバルに差をつける大チャンスになる。" },
  { term: "グリップ", short: "タイヤの食いつき", cat: "タイヤ・天候", simple: "タイヤがアスファルトをしっかりと掴んで、滑らずに走れる力。", tip: "グリップが高いほど、速く曲がれてブレーキもギリギリまで我慢できる。" },
  { term: "冷却システム", short: "冷やす仕組み", cat: "マシン・走り", simple: "熱くなったエンジンや電子機器に風や液体を当てて冷やす装置。", tip: "夏のレースや全力走行（プッシュ）でもパワーが落ちにくくなる。" },
  { term: "熱だれ", short: "熱での性能低下", cat: "マシン・走り", simple: "エンジンやタイヤが熱くなりすぎて、スピードや効き目が落ちてしまうこと。", tip: "冷却を強化したり、少しセーブして走ったりすると防ぎやすい。" },
  { term: "電子制御", short: "コンピューター補助", cat: "マシン・走り", simple: "ブレーキや出力のバランスを車載コンピューターが細かく整える技術。", tip: "操作ミスやタイヤの滑りすぎを抑えて、安定したラップを刻みやすくなる。" },
  { term: "ブレーキ", short: "減速の装置・操作", cat: "マシン・走り", simple: "カーブに入る前に車体のスピードを落とす仕組みや操作のこと。", tip: "強く踏んでから少しずつ緩める「抜き方」が速さの秘訣。" },
  { term: "信頼性", short: "壊れにくさ", cat: "チーム・戦略", simple: "長いレース中、マシンが故障やトラブルを起こさずに走り切れる強さ。", tip: "どんなに速くてもゴールできなければ0点なので、地味に超重要！" },
  { term: "トラブル", short: "故障や不具合", cat: "チーム・戦略", simple: "エンジン不調や部品の破損など、走りに支障が出るアクシデント。", tip: "信頼性を上げておくと発生確率を抑えられる。" },
  { term: "ピットクルー", short: "整備チーム", cat: "チーム・戦略", simple: "ピットインしたときにタイヤ交換や調整を一瞬でこなす職人たち。", tip: "息が合ったクルーは、たった2〜3秒ほどでタイヤ4本を交換してしまう。" },

  // --- 開発ツリー登場用語：予選・スキル系 ---
  { term: "予選アタック", short: "順位決めの全力1周", cat: "基本", simple: "スタート位置（グリッド）を決めるため、限界の速さで1周を走り切ること。", tip: "タイヤが新品で一番食いつくタイミングを狙って全力を出す。" },
  { term: "予選", short: "スタート順決め", cat: "基本", simple: "決勝レースの並び順（グリッド）を決めるためにタイムを競うセッション。", tip: "前のほうからスタートできると、序盤の混乱を避けて有利に戦える。" },
  { term: "新品タイヤ", short: "おろしたてタイヤ", cat: "タイヤ・天候", simple: "まだほとんど走っていない、溝や表面が最高の食いつきを持つタイヤ。", tip: "最初の数周がもっとも速く、予選アタックや最速1周（FL）狙いにぴったり。" },
  { term: "セクター", short: "コースの分割区間", cat: "基本", simple: "1周のコースを3つなどに区切った計測エリアのこと。", tip: "すべてのセクターで全体最速（パープル）が並ぶと鳥肌ものの1周！" },
  { term: "パープルタイム", short: "全体最速の記録", cat: "基本", simple: "そのレースの参加者全員の中で一番速い区間記録・周回タイムのこと。", tip: "計測画面が紫色に光るから「パープル」と呼ばれる。" },
  { term: "ライン取り", short: "カーブの通し方", cat: "マシン・走り", simple: "カーブの入口・真ん中・出口のどこを通るかというコースの選び方。", tip: "雨の日は乾いた日とは違うライン取りを選ぶのが鉄則。" },

  // --- 今後マシン開発・レース展開でよく出る関連用語 ---
  { term: "リアウイング", short: "後ろの羽", cat: "マシン・走り", simple: "マシンの一番後ろに付いている大きな羽。後輪を地面に押し付けて安定させる。", tip: "大きくするとカーブが速くなり、小さく寝かせると直線の最高速が伸びる。" },
  { term: "サイドポッド", short: "横の空気取り入れ口", cat: "マシン・走り", simple: "ドライバーの左右に張り出しているボディ部分。エンジンを冷やす空気を取り込む。", tip: "見た目がいちばんチームごとの個性が出る空力パーツ。" },
  { term: "ディフューザー", short: "床下の排気・吸引部", cat: "マシン・走り", simple: "マシン後ろの底面にある部品。フロア下の空気を一気に抜いて地面へ吸い付く力を生む。", tip: "見た目は地味だけど、現代フォーミュラカーの速さを支える要のひとつ。" },
  { term: "サスペンション", short: "衝撃を吸収する足回り", cat: "マシン・走り", simple: "タイヤと車体をつなぐバネや腕の仕組み。段差の衝撃を抑えてタイヤを地面に押さえつける。", tip: "3Dガレージでタイヤと車体をつないでいる細い棒もこの仲間！" },
  { term: "Halo", short: "頭を守る保護枠", cat: "マシン・走り", simple: "コクピットの上を覆う頑丈なアーチ状の安全フレーム（ヘイロー）。", tip: "飛来物やクラッシュからドライバーの頭を守るために欠かせない装備。" },
  { term: "ヘイロー", short: "頭を守る保護枠", cat: "マシン・走り", simple: "コクピットの上を覆う頑丈な安全フレーム。英語では Halo と書く。", tip: "運転の邪魔になりにくく、何トンもの衝撃に耐えられる強さを持つ。" },
  { term: "パワーユニット", short: "エンジン等の動力一式", cat: "マシン・走り", simple: "ガソリンエンジンと電気モーターなどを組み合わせた、今のフォーミュラカーの心臓部。", tip: "「PU」と略されることもある。力強さと効率の両方が大事。" },
  { term: "スリップストリーム", short: "前の車の風よけ加速", cat: "マシン・走り", simple: "前のマシンのすぐ後ろに入って空気抵抗を減らし、一気に速度を伸ばすテクニック。", tip: "直線で後ろについてから横に飛び出すと、オーバーテイクが決まりやすい。" },
  { term: "オーバーステア", short: "お尻が滑って曲がりすぎ", cat: "マシン・走り", simple: "カーブでハンドルを切った以上に後ろが滑って、車体が内側へ向きすぎる現象。", tip: "少し扱いにくいけど、うまくコントロールすると鋭く曲がれることもある。" },
  { term: "アンダーステア", short: "前が滑って曲がりにくい", cat: "マシン・走り", simple: "カーブでハンドルを切っているのに、前輪が滑って外へふくらんでしまう現象。", tip: "フロントウイングの強化やブレーキの調整で改善できる。" },
  { term: "ロックアップ", short: "タイヤが止まって滑る", cat: "タイヤ・天候", simple: "ブレーキを強く踏みすぎてタイヤの回転が止まり、白い煙を出して滑ること。", tip: "タイヤの一部分だけ平らに削れてしまい、その後の走りに響く。" },
  { term: "デグラデーション", short: "タイヤの劣化・たれ", cat: "タイヤ・天候", simple: "走るうちにタイヤが摩耗・過熱して、タイムがだんだん落ちてくる現象。", tip: "略して「デグ」とも呼ぶ。タイヤ管理が高いと進行を遅らせられる。" },
  { term: "リタイア", short: "途中棄権", cat: "基本", simple: "故障やアクシデントなどで、ゴールする前にレースを終えてしまうこと。", tip: "信頼性（壊れにくさ）や安定感を鍛えると防げる。" },
  { term: "エンジンブロー", short: "エンジンの故障", cat: "チーム・戦略", simple: "エンジンが限界を超えて壊れ、白い煙を出して止まってしまうトラブル。", tip: "冷却システムや信頼性の開発が進むと安心して攻められる。" },
  { term: "ピットウォール", short: "コース脇の司令塔", cat: "チーム・戦略", simple: "コースとピットの間に並んだ、エンジニアや監督が作戦会議をする指令席。", tip: "ずらっと並んだモニターで天候やライバルのラップを監視している。" },
  { term: "レギュレーション", short: "大会のルール規定", cat: "チーム・戦略", simple: "マシンの大きさ・重さ・タイヤの使い方などを定めた公式ルールのこと。", tip: "ルールが変わると強いチームの勢力図が一気にひっくり返ることもある。" },
  { term: "コンストラクターズ", short: "チーム対抗の順位", cat: "チーム・戦略", simple: "ドライバー個人ではなく、チーム同士で獲得ポイントを競うランキング。", tip: "チーム全体の賞金や来季の開発力にも直結する大事な争い。" },
];

// 誤って部分一致させたくない普通の日本語（ここに書いた単語はそのままスキップ）
const JARGON_IGNORE = [
  "スタートライン",
  "オンラインランキング",
  "オンライン",
  "オフライン",
  "タイムライン",
  "セーブデータ",
  "ハードウェア",
  "ソフトウェア",
  "インターバル",
  "シートベルト",
  "ソフトシャドウ",
  "バックログ",
  "ドライヤー",
  "一直線",
  "直線的",
];

(() => {
  const STORAGE_KEY = "formula_career_easy_jargon_v1";
  const CATEGORIES = ["すべて", "基本", "タイヤ・天候", "マシン・走り", "チーム・戦略"];

  // 辞書マップと、長い単語から優先して探す一覧を作成
  const termMap = new Map();
  JARGON_DATA.forEach((item) => termMap.set(item.term, item));

  const tokens = [
    ...JARGON_IGNORE.map((text) => ({ text, ignore: true })),
    ...JARGON_DATA.map((item) => ({ text: item.term, ignore: false, item })),
  ].sort((a, b) => b.text.length - a.text.length);

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          enabled: Boolean(parsed.enabled),
          inline: parsed.inline !== false,
        };
      }
    } catch {}
    // 初回は初心者にもすぐ分かるよう ON でスタート（不要なら false に変更OK）
    return { enabled: true, inline: true };
  }

  function savePrefs() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {}
  }

  const prefs = loadPrefs();
  let currentCat = "すべて";
  let tooltipEl = null;
  let modalEl = null;
  let toggleBtn = null;
  let activeTermNode = null;

  function isAsciiWordChar(ch) {
    return Boolean(ch && /[A-Za-z0-9]/.test(ch));
  }

  // テキスト中の用語マッチ位置を安全に返す（英字単語の途中は拾わない）
  function findMatches(text) {
    const matches = [];
    if (!text) return matches;

    let i = 0;
    while (i < text.length) {
      let matched = null;
      for (let t = 0; t < tokens.length; t++) {
        const tok = tokens[t];
        if (!text.startsWith(tok.text, i)) continue;

        // 英数字だけの短い用語（G, FL など）は前後に英数字がある場合は除外
        if (/^[A-Za-z0-9]+$/.test(tok.text)) {
          const prev = i > 0 ? text[i - 1] : "";
          const next = i + tok.text.length < text.length ? text[i + tok.text.length] : "";
          if (isAsciiWordChar(prev) || isAsciiWordChar(next)) continue;
        }
        matched = tok;
        break;
      }

      if (matched) {
        if (!matched.ignore) {
          matches.push({
            start: i,
            end: i + matched.text.length,
            item: matched.item,
          });
        }
        i += matched.text.length;
      } else {
        i += 1;
      }
    }
    return matches;
  }

  function findTerms(text) {
    const seen = new Set();
    const list = [];
    findMatches(text).forEach((m) => {
      if (!seen.has(m.item.term)) {
        seen.add(m.item.term);
        list.push(m.item);
      }
    });
    return list;
  }

  function unwrapTerms(root) {
    if (!root) return;
    root.querySelectorAll(".jargon-term").forEach((span) => {
      span.replaceWith(document.createTextNode(span.textContent));
    });
    root.normalize();
  }

  function decorateElement(root) {
    if (!root) return;
    unwrapTerms(root);
    if (!prefs.enabled) return;

    const skipTags = new Set(["SCRIPT", "STYLE", "BUTTON", "INPUT", "TEXTAREA", "SELECT", "OPTION", "H1"]);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        const p = node.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        if (skipTags.has(p.tagName)) return NodeFilter.FILTER_REJECT;
        if (
          p.closest(
            ".jargon-term, .jargon-dock, .jargon-modal, .jargon-tooltip, .vn-jargon-bar, .no-jargon, .vn-speaker, .badge, button"
          )
        ) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    });

    const textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);

    textNodes.forEach((node) => {
      const text = node.nodeValue;
      const matches = findMatches(text);
      if (matches.length === 0) return;

      const frag = document.createDocumentFragment();
      let cursor = 0;

      matches.forEach((m) => {
        if (m.start > cursor) {
          frag.appendChild(document.createTextNode(text.slice(cursor, m.start)));
        }
        const span = document.createElement("span");
        span.className = "jargon-term";
        span.dataset.term = m.item.term;
        span.dataset.short = m.item.short;
        span.tabIndex = 0;
        span.setAttribute("role", "button");
        span.textContent = text.slice(m.start, m.end);

        span.addEventListener("mouseenter", () => showTooltip(m.item, span));
        span.addEventListener("mouseleave", hideTooltipLater);
        span.addEventListener("click", (e) => {
          e.stopPropagation();
          showTooltip(m.item, span);
        });
        span.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            e.stopPropagation();
            showTooltip(m.item, span);
          }
        });

        frag.appendChild(span);
        cursor = m.end;
      });

      if (cursor < text.length) {
        frag.appendChild(document.createTextNode(text.slice(cursor)));
      }
      node.replaceWith(frag);
    });
  }

  // 画面内の説明文・セリフ・ラベルを一括で装飾 / 解除
  const DECORATE_SELECTORS = [
    ".subtitle",
    ".meta",
    "#next-race-name",
    "#home-partner-line",
    "#result-line",
    ".log-item",
    ".tech-node p",
    ".kpi span",
    ".stat-row > span:first-child",
  ];

  function decorateStaticUI() {
    const app = document.getElementById("app");
    if (!app) return;
    DECORATE_SELECTORS.forEach((sel) => {
      app.querySelectorAll(sel).forEach((el) => {
        if (el.closest("#screen-prologue")) return;
        decorateElement(el);
      });
    });
  }

  // ---------- ツールチップ ----------
  let hideTimer = null;

  function ensureTooltip() {
    if (tooltipEl) return tooltipEl;
    tooltipEl = document.createElement("div");
    tooltipEl.className = "jargon-tooltip";
    tooltipEl.hidden = true;
    tooltipEl.innerHTML = `
      <div class="jargon-tt-head">
        <strong class="jargon-tt-term"></strong>
        <span class="jargon-tt-cat badge badge-sm badge-cyan"></span>
      </div>
      <div class="jargon-tt-short"></div>
      <p class="jargon-tt-simple"></p>
      <div class="jargon-tt-tip"></div>
    `;
    tooltipEl.addEventListener("mouseenter", () => {
      if (hideTimer) clearTimeout(hideTimer);
    });
    tooltipEl.addEventListener("mouseleave", hideTooltip);
    document.body.appendChild(tooltipEl);
    return tooltipEl;
  }

  function showTooltip(item, anchorEl) {
    if (!item) return;
    if (hideTimer) clearTimeout(hideTimer);
    const el = ensureTooltip();
    activeTermNode = anchorEl;

    el.querySelector(".jargon-tt-term").textContent = item.term;
    el.querySelector(".jargon-tt-cat").textContent = item.cat;
    el.querySelector(".jargon-tt-short").textContent = "かんたん訳：" + item.short;
    el.querySelector(".jargon-tt-simple").textContent = item.simple;
    el.querySelector(".jargon-tt-tip").textContent = "💡 " + item.tip;

    el.hidden = false;

    const rect = anchorEl.getBoundingClientRect();
    const ttRect = el.getBoundingClientRect();
    let left = rect.left + rect.width / 2 - ttRect.width / 2;
    let top = rect.top - ttRect.height - 10;

    if (left < 12) left = 12;
    if (left + ttRect.width > window.innerWidth - 12) {
      left = window.innerWidth - ttRect.width - 12;
    }
    if (top < 58) {
      top = Math.min(window.innerHeight - ttRect.height - 12, rect.bottom + 10);
    }

    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
  }

  function hideTooltipLater() {
    hideTimer = setTimeout(hideTooltip, 180);
  }

  function hideTooltip() {
    if (tooltipEl) tooltipEl.hidden = true;
    activeTermNode = null;
  }

  // ---------- 用語辞典モーダル ----------
  function ensureModal() {
    if (modalEl) return modalEl;
    modalEl = document.createElement("div");
    modalEl.className = "jargon-modal";
    modalEl.hidden = true;
    modalEl.innerHTML = `
      <div class="card jargon-modal-panel">
        <div class="jargon-modal-head">
          <div>
            <h2 class="card-title no-margin">初心者向け・専門用語かんたん辞典</h2>
            <p class="meta no-margin">わからないレース用語をいつでもチェックできます。</p>
          </div>
          <button type="button" class="btn btn-secondary btn-sm jargon-modal-close">閉じる</button>
        </div>

        <div class="jargon-modal-tools">
          <input type="text" class="jargon-search" placeholder="例：雨、タイヤ、グリッド...">
          <label class="jargon-inline-check">
            <input type="checkbox" class="jargon-inline-toggle">
            <span>文中に（かっこ訳）も出す</span>
          </label>
        </div>

        <div class="jargon-tabs"></div>
        <div class="jargon-grid"></div>
      </div>
    `;

    modalEl.addEventListener("click", (e) => {
      if (e.target === modalEl) closeModal();
    });
    modalEl.querySelector(".jargon-modal-close").addEventListener("click", closeModal);

    const searchInput = modalEl.querySelector(".jargon-search");
    searchInput.addEventListener("input", renderModalList);

    const inlineCheck = modalEl.querySelector(".jargon-inline-toggle");
    inlineCheck.checked = prefs.inline;
    inlineCheck.addEventListener("change", () => {
      prefs.inline = inlineCheck.checked;
      savePrefs();
      applyBodyClasses();
      notifyChange();
    });

    const tabsWrap = modalEl.querySelector(".jargon-tabs");
    CATEGORIES.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "jargon-tab" + (cat === currentCat ? " is-active" : "");
      btn.textContent = cat;
      btn.addEventListener("click", () => {
        currentCat = cat;
        tabsWrap.querySelectorAll(".jargon-tab").forEach((b) => {
          b.classList.toggle("is-active", b.textContent === cat);
        });
        renderModalList();
      });
      tabsWrap.appendChild(btn);
    });

    document.body.appendChild(modalEl);
    return modalEl;
  }

  function renderModalList() {
    if (!modalEl) return;
    const grid = modalEl.querySelector(".jargon-grid");
    const q = modalEl.querySelector(".jargon-search").value.trim().toLowerCase();
    grid.innerHTML = "";

    const filtered = JARGON_DATA.filter((item) => {
      const catOk = currentCat === "すべて" || item.cat === currentCat;
      if (!catOk) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        item.short.toLowerCase().includes(q) ||
        item.simple.toLowerCase().includes(q) ||
        item.tip.toLowerCase().includes(q)
      );
    });

    if (filtered.length === 0) {
      const empty = document.createElement("p");
      empty.className = "meta";
      empty.textContent = "見つかりませんでした。別の言葉で試してみてください。";
      grid.appendChild(empty);
      return;
    }

    filtered.forEach((item) => {
      const card = document.createElement("div");
      card.className = "jargon-card";
      card.innerHTML = `
        <div class="jargon-card-head">
          <strong></strong>
          <span class="badge badge-sm badge-cyan"></span>
        </div>
        <div class="jargon-card-short"></div>
        <p class="jargon-card-desc"></p>
        <div class="jargon-card-tip"></div>
      `;
      card.querySelector("strong").textContent = item.term;
      card.querySelector(".badge").textContent = item.cat;
      card.querySelector(".jargon-card-short").textContent = "＝ " + item.short;
      card.querySelector(".jargon-card-desc").textContent = item.simple;
      card.querySelector(".jargon-card-tip").textContent = "💡 " + item.tip;
      grid.appendChild(card);
    });
  }

  function openModal() {
    ensureModal();
    modalEl.querySelector(".jargon-inline-toggle").checked = prefs.inline;
    renderModalList();
    modalEl.hidden = false;
    hideTooltip();
  }

  function closeModal() {
    if (modalEl) modalEl.hidden = true;
  }

  // ---------- 画面上部の共通ブロードキャストバー ----------
  function mountDock() {
    if (document.getElementById("jargon-dock")) return;
    const dock = document.createElement("div");
    dock.id = "jargon-dock";
    dock.className = "jargon-dock";
    dock.innerHTML = `
      <div class="jargon-dock-left">
        <span class="dock-live-dot" aria-hidden="true"></span>
        <span class="dock-brand">RACE TELEMETRY</span>
      </div>
      <div class="jargon-dock-right">
        <button id="btn-jargon-toggle" type="button" class="jargon-toggle-btn" aria-pressed="false">
          <span class="jargon-toggle-dot"></span>
          <span class="jargon-toggle-label">用語かんたん翻訳: OFF</span>
        </button>
        <button id="btn-jargon-dict" type="button" class="jargon-dict-btn">📖 用語辞典</button>
      </div>
    `;
    document.body.appendChild(dock);

    toggleBtn = dock.querySelector("#btn-jargon-toggle");
    toggleBtn.addEventListener("click", () => {
      prefs.enabled = !prefs.enabled;
      savePrefs();
      applyBodyClasses();
      hideTooltip();
      decorateStaticUI();
      notifyChange();
    });

    dock.querySelector("#btn-jargon-dict").addEventListener("click", openModal);
    applyBodyClasses();
  }

  function applyBodyClasses() {
    document.body.classList.toggle("easy-jargon", prefs.enabled);
    document.body.classList.toggle("easy-inline-off", !prefs.inline);
    if (toggleBtn) {
      toggleBtn.classList.toggle("is-on", prefs.enabled);
      toggleBtn.setAttribute("aria-pressed", String(prefs.enabled));
      toggleBtn.querySelector(".jargon-toggle-label").textContent =
        prefs.enabled ? "用語かんたん翻訳: ON" : "用語かんたん翻訳: OFF";
    }
  }

  function notifyChange() {
    window.dispatchEvent(
      new CustomEvent("easyjargonchange", {
        detail: { enabled: prefs.enabled, inline: prefs.inline },
      })
    );
  }

  // 外側クリックや Esc キーで閉じる
  document.addEventListener("click", (e) => {
    if (
      tooltipEl &&
      !tooltipEl.hidden &&
      !e.target.closest(".jargon-term, .jargon-tooltip, .vn-jargon-chip")
    ) {
      hideTooltip();
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      hideTooltip();
      closeModal();
    }
  });

  // 公開API（prologue.js や将来の game.js から利用）
  window.EasyJargon = {
    isEnabled: () => prefs.enabled,
    isInline: () => prefs.inline,
    isOverlayOpen: () => Boolean(modalEl && !modalEl.hidden),
    findTerms,
    decorateElement,
    unwrapTerms,
    decorateAll: decorateStaticUI,
    showTooltip,
    openDictionary: openModal,
    closeDictionary: closeModal,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      mountDock();
      decorateStaticUI();
    });
  } else {
    mountDock();
    decorateStaticUI();
  }
})();