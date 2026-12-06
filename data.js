/* ==========================================================================
   疲れにくい身体をつくる食材ガイド＆食材別GI値大辞典 (Fatigue & GI Atlas)
   栄養学データセット（120品目 GI/GL値・疲労タイプ診断・8大栄養素・クイズ）
   --------------------------------------------------------------------------
   GI値基準：国際基準（ブドウ糖＝100）。University of Sydney International Tables
   of Glycemic Index and Glycemic Load Values (Atkinson et al., 2021) および
   文部科学省「日本食品標準成分表（八訂）」の1食あたり利用可能炭水化物量に基づき算出。
   ※糖質をほぼ含まない肉・魚・卵・油脂・無糖茶類は GI=0（糖質ほぼ0・直接上昇なし）として表記。
   ========================================================================== */

(function () {
  "use strict";

  const FOOD_CATEGORIES = [
    { id: "all", label: "すべて" },
    { id: "grain", label: "穀物・米・パン" },
    { id: "noodle", label: "麺類" },
    { id: "potato", label: "いも類・根菜" },
    { id: "veg", label: "野菜・きのこ・海藻" },
    { id: "soy", label: "豆類・大豆製品" },
    { id: "protein", label: "肉・魚介・卵" },
    { id: "dairy", label: "乳製品" },
    { id: "fruit", label: "果物" },
    { id: "nut", label: "ナッツ・種子・油脂" },
    { id: "sweet", label: "甘味・間食・飲料" }
  ];

  /* 120品目の食材データ
     buckets: 'b1' (ビタミンB群), 'protein' (たんぱく質/イミダゾール),
              'mineral' (鉄/マグネシウム), 'antiox' (クエン酸/抗酸化), 'omega' (オメガ3/良質脂質) */
  const RAW_FOODS = [
    // ── 1. 穀物・米・パン (18品目) ──
    {
      id: "genmai",
      name: "玄米ごはん",
      kana: "げんまいごはん",
      category: "grain",
      gi: 55,
      serving: "150g（茶碗1杯）",
      carbs: 51,
      fatigueScore: 5,
      nutrients: ["ビタミンB1", "マグネシウム", "食物繊維"],
      buckets: ["b1", "mineral"],
      advice: "糠層にビタミンB1とマグネシウムが豊富。よく噛むことで食後血糖値の上昇がさらに緩やかになり、午後の眠気を防ぎます。"
    },
    {
      id: "mochimugi-rice",
      name: "もち麦ごはん（白米と半々）",
      kana: "もちむぎごはん おおむぎ",
      category: "grain",
      gi: 52,
      serving: "150g（茶碗1杯）",
      carbs: 48,
      fatigueScore: 5,
      nutrients: ["β-グルカン", "食物繊維", "マグネシウム"],
      buckets: ["mineral", "b1"],
      advice: "水溶性食物繊維「β-グルカン」が糖の吸収を抑え、次の食事の血糖値まで穏やかにするセカンドミール効果も期待できます。"
    },
    {
      id: "zakkoku-rice",
      name: "十六雑穀米（白米ベース）",
      kana: "じゅうろくざっこくまい ざっこく",
      category: "grain",
      gi: 58,
      serving: "150g（茶碗1杯）",
      carbs: 50,
      fatigueScore: 4,
      nutrients: ["ビタミンB1", "鉄", "ポリフェノール"],
      buckets: ["b1", "mineral"],
      advice: "白米に混ぜて炊くだけで手軽にGI値を下げ、ミネラル・B群を底上げできます。玄米が苦手な方の第一歩に最適。"
    },
    {
      id: "white-rice",
      name: "白米（あたたかいご飯）",
      kana: "はくまい しろいごはん うるちまい",
      category: "grain",
      gi: 77,
      serving: "150g（茶碗1杯）",
      carbs: 53,
      fatigueScore: 2,
      nutrients: ["炭水化物", "即効エネルギー"],
      buckets: [],
      advice: "日本種の温かい白米は高GI・高GL。単体食べを避け、野菜・海藻・たんぱく質を先に食べると血糖値スパイクを抑えられます。",
      swapTo: "mochimugi-rice"
    },
    {
      id: "cold-rice",
      name: "冷やご飯・おにぎり（白米）",
      kana: "ひやごはん おにぎり れじすたんとすたーち",
      category: "grain",
      gi: 68,
      serving: "120g（おにぎり1個）",
      carbs: 43,
      fatigueScore: 3,
      nutrients: ["レジスタントスターチ", "炭水化物"],
      buckets: [],
      advice: "炊いたご飯を冷ますとでんぷんの一部が難消化性のレジスタントスターチに変化し、温かい白米よりGI値が下がります。",
      swapTo: "mochimugi-rice"
    },
    {
      id: "okayu",
      name: "白がゆ（おかゆ）",
      kana: "しろがゆ おかゆ ぞうすい",
      category: "grain",
      gi: 78,
      serving: "250g（1膳）",
      carbs: 37,
      fatigueScore: 2,
      nutrients: ["消化吸収が速い糖質", "水分"],
      buckets: [],
      advice: "水分が多くGL値は白米よりやや低めですが、糊化が進み吸収が速いため、卵や梅干し・鮭を加えて食べると安定します。",
      swapTo: "oatmeal"
    },
    {
      id: "mochi",
      name: "切り餅（もち米）",
      kana: "きりもち おもち もちごめ",
      category: "grain",
      gi: 85,
      serving: "100g（2個）",
      carbs: 50,
      fatigueScore: 2,
      nutrients: ["アミロペクチン", "即効エネルギー"],
      buckets: [],
      advice: "アミロペクチン100%で非常に高GI。運動直前のエネルギー補給には向きますが、日常食では大根おろし・納豆・海苔と合わせて。",
      swapTo: "genmai"
    },
    {
      id: "sekihan",
      name: "赤飯",
      kana: "せきはん おこわ",
      category: "grain",
      gi: 77,
      serving: "150g（1膳）",
      carbs: 54,
      fatigueScore: 2,
      nutrients: ["炭水化物", "小豆ポリフェノール"],
      buckets: [],
      advice: "小豆の食物繊維が入るものの、もち米主体のため高GI・高GL。海藻汁や焼き魚などの副菜を先に食べましょう。",
      swapTo: "zakkoku-rice"
    },
    {
      id: "oatmeal",
      name: "オートミール（ロールドオーツ）",
      kana: "おーとみーる えんばく おーつむぎ",
      category: "grain",
      gi: 55,
      serving: "40g（乾・1食）",
      carbs: 24,
      fatigueScore: 5,
      nutrients: ["β-グルカン", "鉄", "ビタミンB1", "マグネシウム"],
      buckets: ["b1", "mineral"],
      advice: "1食30〜40gで満足感が高くGL値も低め。朝のエネルギー切れを防ぎ、鉄・マグネシウムも同時に補える優秀な主食です。"
    },
    {
      id: "steelcut-oats",
      name: "スティールカットオーツ",
      kana: "すてぃーるかっとおーつ おーとみーる",
      category: "grain",
      gi: 52,
      serving: "40g（乾・1食）",
      carbs: 24,
      fatigueScore: 5,
      nutrients: ["β-グルカン", "食物繊維", "鉄"],
      buckets: ["b1", "mineral"],
      advice: "オーツ麦を割っただけの未加工粒。ロールドオーツより消化がゆっくりで、さらに血糖値が安定しやすいのが特徴です。"
    },
    {
      id: "rye-bread",
      name: "ライ麦パン（全粒・サワー種）",
      kana: "らいむぎぱん さわーどー",
      category: "grain",
      gi: 50,
      serving: "60g（1〜2枚）",
      carbs: 27,
      fatigueScore: 5,
      nutrients: ["食物繊維", "ビタミンB群", "有機酸"],
      buckets: ["b1", "mineral"],
      advice: "天然酵母（サワー種）の有機酸と豊富な食物繊維によりパン類でトップクラスの低GI。卵やチーズを乗せると理想的な朝食に。"
    },
    {
      id: "whole-wheat-bread",
      name: "全粒粉パン（100%）",
      kana: "ぜんりゅうふんぱん ぶらうんぶれっど",
      category: "grain",
      gi: 54,
      serving: "60g（6枚切1枚）",
      carbs: 25,
      fatigueScore: 4,
      nutrients: ["食物繊維", "ビタミンB1", "鉄"],
      buckets: ["b1", "mineral"],
      advice: "ふすま・胚芽ごと挽いたパン。商品によって小麦粉比率が異なるため、原材料欄の先頭に「小麦全粒粉」があるものを選びましょう。"
    },
    {
      id: "white-bread",
      name: "食パン（白パン）",
      kana: "しょくぱん しろぱん とーすと",
      category: "grain",
      gi: 75,
      serving: "60g（6枚切1枚）",
      carbs: 27,
      fatigueScore: 2,
      nutrients: ["炭水化物"],
      buckets: [],
      advice: "精製小麦で高GI。ジャムだけの朝食は血糖値スパイクの原因に。ゆで卵・アボカド・オリーブオイルを添えると上昇を抑えられます。",
      swapTo: "rye-bread"
    },
    {
      id: "baguette",
      name: "フランスパン（バゲット）",
      kana: "ふらんすぱん ばげっと",
      category: "grain",
      gi: 85,
      serving: "60g（2切れ）",
      carbs: 33,
      fatigueScore: 1,
      nutrients: ["炭水化物"],
      buckets: [],
      advice: "脂質が少なく焼き色と気泡で消化が速いため、実は食パン以上の高GI。オリーブオイルやスープ、たんぱく質と合わせて。",
      swapTo: "rye-bread"
    },
    {
      id: "bagel",
      name: "ベーグル（プレーン）",
      kana: "べーぐる",
      category: "grain",
      gi: 72,
      serving: "90g（1個）",
      carbs: 45,
      fatigueScore: 2,
      nutrients: ["炭水化物", "低脂質"],
      buckets: [],
      advice: "低脂質でヘルシーな印象ですが、密度が高く糖質量・GL値とも大きめ。スモークサーモンやクリームチーズを挟むと血糖が安定します。",
      swapTo: "whole-wheat-bread"
    },
    {
      id: "croissant",
      name: "クロワッサン",
      kana: "くろわっさん",
      category: "grain",
      gi: 67,
      serving: "50g（1個）",
      carbs: 21,
      fatigueScore: 2,
      nutrients: ["炭水化物", "脂質"],
      buckets: [],
      advice: "バターの脂質で食パンよりGIはわずかに下がりますが、飽和脂肪酸が多くビタミンB群が不足しがち。サラダとたんぱく質を補いましょう。",
      swapTo: "whole-wheat-bread"
    },
    {
      id: "sweet-bun",
      name: "菓子パン（あんぱん・メロンパン）",
      kana: "かしぱん あんぱん めろんぱん くりーむぱん",
      category: "grain",
      gi: 82,
      serving: "100g（1個）",
      carbs: 55,
      fatigueScore: 1,
      nutrients: ["精製糖質", "脂質"],
      buckets: [],
      advice: "高GIかつ高GLで「食後の強烈な眠気・だるさ」を招く代表格。ビタミンB1も大量消費するため、平日の昼食単体食べは避けたい食品です。",
      swapTo: "whole-wheat-bread"
    },
    {
      id: "cornflakes",
      name: "コーンフレーク（加糖シリアル）",
      kana: "こーんふれーく しりある",
      category: "grain",
      gi: 81,
      serving: "40g（1食）",
      carbs: 34,
      fatigueScore: 1,
      nutrients: ["精製糖質", "強化ビタミン"],
      buckets: [],
      advice: "加工度が高く吸収が速いため高GI。朝のエネルギーを持続させたいならオートミールや無糖ヨーグルト＋ナッツへの置き換えが効果的です。",
      swapTo: "oatmeal"
    },

    // ── 2. 麺類 (10品目) ──
    {
      id: "juwari-soba",
      name: "十割そば（ゆで）",
      kana: "じゅうわりそば そば にほんそば",
      category: "noodle",
      gi: 54,
      serving: "180g（1人前）",
      carbs: 43,
      fatigueScore: 5,
      nutrients: ["ルチン", "ビタミンB1", "マグネシウム", "食物繊維"],
      buckets: ["b1", "mineral", "antiox"],
      advice: "そば粉100%で低GI。毛細血管を守り血流を促すポリフェノール「ルチン」とB1が豊富で、ランチでも午後に眠くなりにくい麺です。"
    },
    {
      id: "nihachi-soba",
      name: "二八そば（ゆで）",
      kana: "にはちそば そば",
      category: "noodle",
      gi: 59,
      serving: "180g（1人前）",
      carbs: 45,
      fatigueScore: 4,
      nutrients: ["ルチン", "ビタミンB1", "食物繊維"],
      buckets: ["b1", "antiox"],
      advice: "小麦粉2割の中GI。温玉やわかめ・鶏肉（鴨南蛮・鶏そば）をトッピングすると、食後血糖値がさらに安定し疲労回復力もアップします。"
    },
    {
      id: "whole-pasta",
      name: "全粒粉パスタ（アルデンテ）",
      kana: "ぜんりゅうふんぱすた すぱげってぃ",
      category: "noodle",
      gi: 48,
      serving: "200g（乾80g相当）",
      carbs: 50,
      fatigueScore: 5,
      nutrients: ["食物繊維", "ビタミンB群", "マグネシウム"],
      buckets: ["b1", "mineral"],
      advice: "デュラムセモリナの緻密な構造＋全粒粉の食物繊維で非常に低いGI。魚介やオリーブオイル、にんにくと合わせると最強の抗疲労食に。"
    },
    {
      id: "spaghetti",
      name: "スパゲッティ（アルデンテ）",
      kana: "すぱげってぃ ぱすた",
      category: "noodle",
      gi: 50,
      serving: "200g（乾80g相当）",
      carbs: 55,
      fatigueScore: 4,
      nutrients: ["持続型エネルギー", "たんぱく質"],
      buckets: [],
      advice: "実はアルデンテに茹でたパスタは低GI！ただし茹で過ぎるとGIが上昇し、大盛りはGLが高くなるため、乾麺70〜80g＋具だくさんがコツ。"
    },
    {
      id: "udon",
      name: "うどん（ゆで）",
      kana: "うどん かけうどん さぬきうどん",
      category: "noodle",
      gi: 75,
      serving: "230g（1玉）",
      carbs: 48,
      fatigueScore: 2,
      nutrients: ["消化のよい糖質"],
      buckets: [],
      advice: "精製小麦で噛む回数も減りやすく高GI。胃腸が弱った時は重宝しますが、日常の疲れ対策ではわかめ・卵・豚肉・ねぎをたっぷり足しましょう。",
      swapTo: "juwari-soba"
    },
    {
      id: "somen",
      name: "そうめん（ゆで）",
      kana: "そうめん ひやむぎ",
      category: "noodle",
      gi: 73,
      serving: "200g（乾75g相当）",
      carbs: 50,
      fatigueScore: 2,
      nutrients: ["即効糖質"],
      buckets: [],
      advice: "夏バテ時にそうめんだけ食べるとビタミンB1不足＋血糖値スパイクでかえってだるさが増します。蒸し鶏・オクラ・梅肉・ごまを添えて。",
      swapTo: "juwari-soba"
    },
    {
      id: "ramen-noodle",
      name: "中華麺（ラーメン）",
      kana: "ちゅうかめん らーめん",
      category: "noodle",
      gi: 61,
      serving: "210g（1玉）",
      carbs: 56,
      fatigueScore: 2,
      nutrients: ["炭水化物"],
      buckets: [],
      advice: "かんすいの働きでうどんよりGIは中程度ですが、チャーハンや白米のセットはGLが跳ね上がり強い眠気の原因に。味玉・野菜増しがおすすめ。",
      swapTo: "juwari-soba"
    },
    {
      id: "yakisoba",
      name: "焼きそば（蒸し中華麺）",
      kana: "やきそば むしちゅうかめん",
      category: "noodle",
      gi: 62,
      serving: "150g（1玉）",
      carbs: 46,
      fatigueScore: 3,
      nutrients: ["炭水化物"],
      buckets: [],
      advice: "豚肉（ビタミンB1）とキャベツ・もやしを麺と同量以上入れて作れば、中GIながら栄養バランスを整えやすくなります。",
      swapTo: "whole-pasta"
    },
    {
      id: "harusame",
      name: "緑豆春雨（ゆで）",
      kana: "りょくとうはるさめ はるさめ",
      category: "noodle",
      gi: 32,
      serving: "100g（ゆで）",
      carbs: 21,
      fatigueScore: 4,
      nutrients: ["低GI炭水化物"],
      buckets: [],
      advice: "緑豆でんぷん由来の春雨は驚くほど低GI（じゃがいも由来の国産春雨はやや高め）。スープの具にして満足感を高めるのに便利です。"
    },
    {
      id: "bifun",
      name: "ビーフン（米麺・ゆで）",
      kana: "びーふん ふぉー こめめん",
      category: "noodle",
      gi: 61,
      serving: "180g（ゆで）",
      carbs: 44,
      fatigueScore: 3,
      nutrients: ["グルテンフリー糖質"],
      buckets: [],
      advice: "インディカ米（高アミロース米）を使うため白米より低めの中GI。野菜やエビ・豚肉をたっぷり混ぜて食べるとさらに穏やかになります。"
    },

    // ── 3. いも類・根菜 (10品目) ──
    {
      id: "sweet-potato-steamed",
      name: "さつまいも（蒸し・茹で）",
      kana: "さつまいも むしいも ふかしいも",
      category: "potato",
      gi: 54,
      serving: "100g（中1/2本）",
      carbs: 29,
      fatigueScore: 5,
      nutrients: ["食物繊維", "ビタミンC", "ビタミンB6", "カリウム"],
      buckets: ["antiox", "b1"],
      advice: "蒸して皮ごと食べると低GI！熱に強いビタミンCも摂れ、冷やすとレジスタントスターチが増えてさらに血糖値が上がりにくくなります。"
    },
    {
      id: "yakiimo",
      name: "焼き芋（じっくり加熱）",
      kana: "やきいも やきさつまいも",
      category: "potato",
      gi: 78,
      serving: "120g（中1/2本）",
      carbs: 42,
      fatigueScore: 3,
      nutrients: ["食物繊維", "ビタミンC", "麦芽糖"],
      buckets: ["antiox"],
      advice: "同じさつまいもでも低温で長時間焼くと酵素で麦芽糖が増え、高GIに変化します！一度冷蔵庫で冷やす（冷やし焼き芋）と急上昇を抑えられます。",
      swapTo: "sweet-potato-steamed"
    },
    {
      id: "potato-boiled",
      name: "じゃがいも（茹で・皮むき）",
      kana: "じゃがいも ばれいしょ ゆでじゃが",
      category: "potato",
      gi: 78,
      serving: "120g（中1個）",
      carbs: 20,
      fatigueScore: 3,
      nutrients: ["ビタミンC", "カリウム"],
      buckets: ["antiox"],
      advice: "熱々の茹でじゃがいもは高GIですが、冷蔵庫で冷やしたポテトサラダ（酢入り）にするとGIが大きく下がります。",
      swapTo: "sweet-potato-steamed"
    },
    {
      id: "mashed-potato",
      name: "マッシュポテト",
      kana: "まっしゅぽてと",
      category: "potato",
      gi: 87,
      serving: "120g",
      carbs: 19,
      fatigueScore: 2,
      nutrients: ["ビタミンC", "カリウム"],
      buckets: [],
      advice: "細胞壁が細かく潰されているため消化吸収が非常に速く高GI。付け合わせにする際は量を控えめにし、肉やサラダと一緒に食べましょう。",
      swapTo: "sweet-potato-steamed"
    },
    {
      id: "french-fries",
      name: "フライドポテト",
      kana: "ふらいどぽてと ぽてとふらい",
      category: "potato",
      gi: 75,
      serving: "100g（Mサイズ目安）",
      carbs: 32,
      fatigueScore: 1,
      nutrients: ["炭水化物", "酸化脂質"],
      buckets: [],
      advice: "高GI・高GLに加え高温揚げ油の酸化脂質が胃腸と細胞の疲労につながります。間食やサイドメニューなら素焼きナッツや枝豆がおすすめです。",
      swapTo: "edamame"
    },
    {
      id: "satoimo",
      name: "里芋（ゆで）",
      kana: "さといも さといものにも",
      category: "potato",
      gi: 64,
      serving: "100g（中2〜3個）",
      carbs: 11,
      fatigueScore: 4,
      nutrients: ["カリウム", "水溶性食物繊維"],
      buckets: ["mineral"],
      advice: "中GIですが100gあたりの糖質が少なく低GL。独特のぬめり（ガラクタン）が胃腸をいたわり、むくみ・だるさ軽減に役立ちます。"
    },
    {
      id: "nagaimo",
      name: "長芋・山芋（生・とろろ）",
      kana: "ながいも やまいも とろろ",
      category: "potato",
      gi: 55,
      serving: "80g",
      carbs: 10,
      fatigueScore: 5,
      nutrients: ["消化酵素アミラーゼ", "ビタミンB1", "カリウム"],
      buckets: ["b1", "mineral"],
      advice: "生で食べられる低GI・超低GL食材。消化を助ける酵素が胃腸の疲労を和らげ、麦ごはんやそばにかけると滋養強壮メニューになります。"
    },
    {
      id: "konnyaku",
      name: "こんにゃく・しらたき",
      kana: "こんにゃく しらたき いとこんにゃく",
      category: "potato",
      gi: 15,
      serving: "100g",
      carbs: 0.2,
      fatigueScore: 4,
      nutrients: ["グルコマンナン", "カルシウム"],
      buckets: ["mineral"],
      advice: "糖質ほぼゼロでGL=0。水溶性食物繊維グルコマンナンが糖の吸収を緩やかにし、ご飯や麺のかさ増しにも優秀です。"
    },
    {
      id: "carrot",
      name: "にんじん（ゆで）",
      kana: "にんじん きゃろっと",
      category: "potato",
      gi: 47,
      serving: "60g（1/3本）",
      carbs: 4,
      fatigueScore: 4,
      nutrients: ["β-カロテン", "抗酸化作用"],
      buckets: ["antiox"],
      advice: "古い書籍で「高GI」と誤解されがちですが、国際改訂データでは低GI（約39〜47）かつGLわずか2！安心して毎日食べてよい抗酸化野菜です。"
    },
    {
      id: "gobo",
      name: "ごぼう（ゆで・きんぴら）",
      kana: "ごぼう きんぴらごぼう",
      category: "potato",
      gi: 45,
      serving: "60g",
      carbs: 6,
      fatigueScore: 5,
      nutrients: ["イヌリン", "食物繊維", "ポリフェノール"],
      buckets: ["antiox", "mineral"],
      advice: "腸内細菌の良質なエサとなる水溶性食物繊維「イヌリン」が豊富。噛みごたえがあり早食いによる血糖急上昇も防ぎます。"
    },

    // ── 4. 野菜・きのこ・海藻 (18品目) ──
    {
      id: "broccoli",
      name: "ブロッコリー",
      kana: "ぶろっこりー",
      category: "veg",
      gi: 25,
      serving: "80g（3〜4房）",
      carbs: 1.5,
      fatigueScore: 5,
      nutrients: ["ビタミンC", "スルフォラファン", "葉酸", "たんぱく質"],
      buckets: ["antiox", "b1", "protein"],
      advice: "レモン以上のビタミンCと強力な抗酸化成分スルフォラファンを含有。茹でるより蒸す／電子レンジ調理にすると栄養流出を防げます。"
    },
    {
      id: "spinach",
      name: "ほうれん草",
      kana: "ほうれんそう ほーれんそう",
      category: "veg",
      gi: 15,
      serving: "80g（1/3束）",
      carbs: 0.4,
      fatigueScore: 5,
      nutrients: ["鉄", "葉酸", "マグネシウム", "β-カロテン"],
      buckets: ["mineral", "antiox", "b1"],
      advice: "鉄・葉酸・マグネシウムが豊富で貧血性疲労やストレス疲れの強い味方。ごま和えや卵炒めにすると吸収率と満足感がさらにアップ。"
    },
    {
      id: "komatsuna",
      name: "小松菜",
      kana: "こまつな",
      category: "veg",
      gi: 20,
      serving: "80g（1/3束）",
      carbs: 0.5,
      fatigueScore: 5,
      nutrients: ["鉄", "カルシウム", "ビタミンC"],
      buckets: ["mineral", "antiox"],
      advice: "ほうれん草よりアクが少なく下茹で不要。鉄とカルシウムが非常に豊富で、油揚げや豚肉とさっと炒めると効率よく疲労ケアができます。"
    },
    {
      id: "tomato",
      name: "トマト・ミニトマト",
      kana: "とまと みにとまと",
      category: "veg",
      gi: 30,
      serving: "150g（中1個）",
      carbs: 5.5,
      fatigueScore: 5,
      nutrients: ["リコピン", "クエン酸", "ビタミンC", "GABA"],
      buckets: ["antiox"],
      advice: "強力な抗酸化物質リコピンに加え、疲労回復のクエン酸やリラックス成分GABAも含有。オリーブオイルと一緒に摂ると吸収率が大幅に上昇します。"
    },
    {
      id: "red-paprika",
      name: "赤パプリカ・ピーマン",
      kana: "あかぱぷりか ぴーまん",
      category: "veg",
      gi: 26,
      serving: "70g（1/2個）",
      carbs: 3.7,
      fatigueScore: 5,
      nutrients: ["ビタミンC", "ビタミンE", "β-カロテン"],
      buckets: ["antiox"],
      advice: "抗酸化ビタミンA・C・E（ビタミンACE）が勢ぞろい。ストレスで大量消費されるビタミンCを効率よく補給でき、非ヘム鉄の吸収も助けます。"
    },
    {
      id: "onion",
      name: "玉ねぎ",
      kana: "たまねぎ しんたまねぎ",
      category: "veg",
      gi: 30,
      serving: "100g（中1/2個）",
      carbs: 7.2,
      fatigueScore: 5,
      nutrients: ["硫化アリル（アリシン）", "ケルセチン"],
      buckets: ["b1", "antiox"],
      advice: "辛味成分アリシンが豚肉などのビタミンB1と結合して「アリチアミン」に変化し、体内に長くとどまって疲労回復効果を持続させます。"
    },
    {
      id: "garlic-leek",
      name: "にんにく・長ねぎ・にら",
      kana: "にんにく ながねぎ にら",
      category: "veg",
      gi: 28,
      serving: "30g（薬味・具材）",
      carbs: 3.5,
      fatigueScore: 5,
      nutrients: ["アリシン", "ビタミンB6"],
      buckets: ["b1", "antiox"],
      advice: "豚肉・うなぎ・玄米のビタミンB1を最大限に活かす名脇役。切って少し空気に触れさせてから加熱するとアリシンが効率よく働きます。"
    },
    {
      id: "cabbage",
      name: "キャベツ",
      kana: "きゃべつ",
      category: "veg",
      gi: 26,
      serving: "100g（葉2枚）",
      carbs: 3.4,
      fatigueScore: 4,
      nutrients: ["ビタミンC", "ビタミンU（キャベジン）", "食物繊維"],
      buckets: ["antiox"],
      advice: "胃粘膜を守るビタミンUを含み、食べ過ぎやストレスによる胃腸疲れをケア。食前の千切りキャベツはベジファーストの王道です。"
    },
    {
      id: "kabocha",
      name: "かぼちゃ（西洋・煮）",
      kana: "かぼちゃ ぱんぷきん",
      category: "veg",
      gi: 65,
      serving: "80g（2〜3切れ）",
      carbs: 14,
      fatigueScore: 4,
      nutrients: ["ビタミンE", "β-カロテン", "ビタミンC"],
      buckets: ["antiox"],
      advice: "野菜の中では中GIですが1食のGLは9と低め。抗酸化ビタミンACEが豊富で冷え・血流改善にも役立つため、主食を少し減らして取り入れるのがコツ。"
    },
    {
      id: "corn",
      name: "とうもろこし（ゆで）",
      kana: "とうもろこし すいーとこーん",
      category: "veg",
      gi: 55,
      serving: "100g（1/2本）",
      carbs: 14,
      fatigueScore: 3,
      nutrients: ["ビタミンB1", "食物繊維", "炭水化物"],
      buckets: ["b1"],
      advice: "低GIの上限（55）でGLも8と穏やか。皮の食物繊維とビタミンB1を含みますが、糖質を含むためサラダに大量に盛る際は主食量と調整を。"
    },
    {
      id: "renkon",
      name: "れんこん",
      kana: "れんこん はす",
      category: "veg",
      gi: 38,
      serving: "70g",
      carbs: 9.5,
      fatigueScore: 4,
      nutrients: ["ビタミンC", "タンニン", "食物繊維"],
      buckets: ["antiox"],
      advice: "でんぷんに守られたビタミンCは加熱しても壊れにくく、シャキシャキ食感で自然と咀嚼回数が増えて血糖値の急上昇を防ぎます。"
    },
    {
      id: "asparagus",
      name: "アスパラガス",
      kana: "あすぱらがす",
      category: "veg",
      gi: 25,
      serving: "60g（3本）",
      carbs: 1.3,
      fatigueScore: 5,
      nutrients: ["アスパラギン酸", "葉酸", "ルチン"],
      buckets: ["b1", "antiox"],
      advice: "栄養ドリンクにも配合されるアミノ酸「アスパラギン酸」の語源となった食材。エネルギー代謝とアンモニア排出を助け、疲れを軽くします。"
    },
    {
      id: "okra",
      name: "オクラ・モロヘイヤ",
      kana: "おくら もろへいや ねばねばやさい",
      category: "veg",
      gi: 28,
      serving: "50g（5本）",
      carbs: 1.2,
      fatigueScore: 5,
      nutrients: ["水溶性食物繊維ペクチン", "マグネシウム", "β-カロテン"],
      buckets: ["mineral", "antiox"],
      advice: "ねばねば成分（水溶性食物繊維）が糖の吸収スピードを物理的にブロック。納豆やそばに混ぜるだけで血糖コントロール力が跳ね上がります。"
    },
    {
      id: "daikon",
      name: "大根（生・おろし）",
      kana: "だいこん だいこんおろし",
      category: "veg",
      gi: 26,
      serving: "100g",
      carbs: 2.7,
      fatigueScore: 4,
      nutrients: ["消化酵素ジアスターゼ", "ビタミンC", "イソチオシアネート"],
      buckets: ["antiox"],
      advice: "生の大根おろしにはでんぷん・脂質・たんぱく質の消化酵素が含まれ、焼き魚や揚げ物による胃腸の疲労を和らげてくれます。"
    },
    {
      id: "maitake",
      name: "まいたけ・しめじ・えのき",
      kana: "まいたけ しめじ えのき しいたけ きのこ",
      category: "veg",
      gi: 26,
      serving: "70g（1/2パック）",
      carbs: 1.5,
      fatigueScore: 5,
      nutrients: ["ビタミンB群", "ビタミンD", "β-グルカン"],
      buckets: ["b1", "mineral"],
      advice: "超低GI・低カロリーながらビタミンB1/B2/ナイアシンと食物繊維が豊富。特にまいたけは食後血糖値の上昇抑制作用でも注目されています。"
    },
    {
      id: "wakame",
      name: "わかめ（生・戻し）",
      kana: "わかめ かいそう",
      category: "veg",
      gi: 15,
      serving: "40g（汁物1杯分）",
      carbs: 0.4,
      fatigueScore: 5,
      nutrients: ["マグネシウム", "アルギン酸", "カルシウム"],
      buckets: ["mineral"],
      advice: "水溶性食物繊維アルギン酸が糖の吸収を抑え、マグネシウムが細胞のエネルギー（ATP）産生を支えます。毎食の味噌汁に入れるのが最強習慣。"
    },
    {
      id: "mozuku-mekabu",
      name: "めかぶ・もずく酢",
      kana: "めかぶ もずくず もずく かいそう",
      category: "veg",
      gi: 15,
      serving: "60g（1パック）",
      carbs: 1.8,
      fatigueScore: 5,
      nutrients: ["フコイダン", "酢酸", "マグネシウム"],
      buckets: ["mineral", "antiox"],
      advice: "海藻の水溶性食物繊維（フコイダン）×お酢（酢酸）のダブル効果！食事の一番最初に食べるだけで食後の血糖値スパイク対策になります。"
    },
    {
      id: "hijiki",
      name: "ひじき（煮物）",
      kana: "ひじき ひじきに",
      category: "veg",
      gi: 19,
      serving: "50g（小鉢1杯）",
      carbs: 2.5,
      fatigueScore: 4,
      nutrients: ["マグネシウム", "カルシウム", "食物繊維", "鉄"],
      buckets: ["mineral"],
      advice: "現代人に不足しがちなマグネシウム・食物繊維の宝庫。大豆やにんじん、枝豆と一緒に煮ると植物性たんぱく質も同時に摂れます。"
    },

    // ── 5. 豆類・大豆製品 (11品目) ──
    {
      id: "natto",
      name: "納豆",
      kana: "なっとう ひきわりなっとう",
      category: "soy",
      gi: 33,
      serving: "45g（1パック）",
      carbs: 2.4,
      fatigueScore: 5,
      nutrients: ["たんぱく質", "ビタミンB2", "鉄", "マグネシウム", "ナットウキナーゼ"],
      buckets: ["protein", "b1", "mineral"],
      advice: "超低GI・GLわずか1の万能抗疲労食。粘り成分がご飯の糖吸収を穏やかにし、鉄・マグネシウム・ビタミンB群・発酵の力を一挙に摂れます。"
    },
    {
      id: "momen-tofu",
      name: "木綿豆腐",
      kana: "もめんどうふ とうふ",
      category: "soy",
      gi: 32,
      serving: "150g（1/2丁）",
      carbs: 1.5,
      fatigueScore: 5,
      nutrients: ["たんぱく質", "マグネシウム", "鉄", "カルシウム"],
      buckets: ["protein", "mineral"],
      advice: "絹ごしよりたんぱく質・鉄・マグネシウムが約1.3倍多く、消化に優しいのが魅力。にがり（塩化マグネシウム）由来のミネラルも豊富です。"
    },
    {
      id: "kinu-tofu",
      name: "絹ごし豆腐",
      kana: "きぬごしどうふ とうふ",
      category: "soy",
      gi: 32,
      serving: "150g（1/2丁）",
      carbs: 2.5,
      fatigueScore: 4,
      nutrients: ["たんぱく質", "ビタミンB1", "カリウム"],
      buckets: ["protein", "b1"],
      advice: "口当たりが良く、食欲が落ちた疲労時でも無理なく良質たんぱく質とビタミンB群を補給できます。ねぎ・生姜・かつお節を添えて。"
    },
    {
      id: "atsuage",
      name: "厚揚げ（生揚げ）",
      kana: "あつあげ なまあげ",
      category: "soy",
      gi: 34,
      serving: "100g（1/2枚）",
      carbs: 0.7,
      fatigueScore: 5,
      nutrients: ["たんぱく質", "鉄", "カルシウム", "マグネシウム"],
      buckets: ["protein", "mineral"],
      advice: "木綿豆腐より水分が少なく栄養が凝縮。食べ応えがあり血糖値も上げないため、主食を減らしても満足感をキープできます。"
    },
    {
      id: "koya-tofu",
      name: "高野豆腐（凍り豆腐）",
      kana: "こうやどうふ こおりどうふ",
      category: "soy",
      gi: 30,
      serving: "20g（乾1枚）",
      carbs: 0.8,
      fatigueScore: 5,
      nutrients: ["たんぱく質", "鉄", "マグネシウム", "レジスタントプロテイン"],
      buckets: ["protein", "mineral"],
      advice: "乾物1枚にたんぱく質約10g・鉄・マグネシウムが凝縮された隠れスーパーフード。常備でき、味噌汁や煮物に入れるだけで栄養密度が跳ね上がります。"
    },
    {
      id: "edamame",
      name: "枝豆（ゆで）",
      kana: "えだまめ",
      category: "soy",
      gi: 30,
      serving: "80g（可食部）",
      carbs: 3.6,
      fatigueScore: 5,
      nutrients: ["ビタミンB1", "メチオニン", "たんぱく質", "鉄", "葉酸"],
      buckets: ["b1", "protein", "mineral"],
      advice: "大豆の栄養＋緑黄色野菜のビタミンCを併せ持つ優秀食材。ビタミンB1とメチオニンがアルコールや糖の代謝を助け、おやつにも最適。"
    },
    {
      id: "soymilk-plain",
      name: "無調整豆乳",
      kana: "むちょうせいとうにゅう とうにゅう",
      category: "soy",
      gi: 34,
      serving: "200ml（1杯）",
      carbs: 5.8,
      fatigueScore: 5,
      nutrients: ["たんぱく質", "鉄", "マグネシウム", "イソフラボン"],
      buckets: ["protein", "mineral"],
      advice: "砂糖不使用の無調整タイプは超低GI。朝食前や午後の間食に1杯飲むだけで血糖値の急上昇を和らげ、夕方のエネルギー切れを防ぎます。"
    },
    {
      id: "boiled-soybean",
      name: "大豆水煮・蒸し大豆",
      kana: "だいずみず煮 むしだいず だいず",
      category: "soy",
      gi: 20,
      serving: "60g",
      carbs: 4.0,
      fatigueScore: 5,
      nutrients: ["たんぱく質", "ビタミンB1", "マグネシウム", "食物繊維"],
      buckets: ["protein", "b1", "mineral"],
      advice: "GI値20の超低GI食材。蒸し大豆なら水溶性ビタミンも逃げにくく、サラダやスープに散らすだけで「疲れない体」の土台を支えます。"
    },
    {
      id: "lentils",
      name: "レンズ豆（ゆで）",
      kana: "れんずまめ ひらまめ",
      category: "soy",
      gi: 32,
      serving: "80g（ゆで）",
      carbs: 11,
      fatigueScore: 5,
      nutrients: ["鉄", "葉酸", "たんぱく質", "食物繊維"],
      buckets: ["protein", "mineral", "b1"],
      advice: "水戻し不要ですぐ煮える低GI豆。鉄・葉酸・食物繊維が非常に多く、スープやカレーに加えると満腹感と持続エネルギーが得られます。"
    },
    {
      id: "chickpeas",
      name: "ひよこ豆（ゆで・フムス）",
      kana: "ひよこまめ がるばんぞ ふむす",
      category: "soy",
      gi: 28,
      serving: "80g（ゆで）",
      carbs: 15,
      fatigueScore: 5,
      nutrients: ["ビタミンB6", "葉酸", "マグネシウム", "食物繊維"],
      buckets: ["b1", "mineral", "protein"],
      advice: "GI値28と非常に低く、炭水化物を含みながら血糖値がほとんど跳ねない優秀な食材。ごまペーストと合わせたフムスもおすすめです。"
    },
    {
      id: "okara",
      name: "おから（生・パウダー）",
      kana: "おから おからぱうだー",
      category: "soy",
      gi: 35,
      serving: "60g（生）",
      carbs: 1.4,
      fatigueScore: 4,
      nutrients: ["不溶性食物繊維", "たんぱく質", "カルシウム"],
      buckets: ["protein", "mineral"],
      advice: "糖質が少なく食物繊維が豊富。ヨーグルトや味噌汁におからパウダーを大さじ1加えるだけで、食事全体の血糖上昇スピードを緩やかにできます。"
    },

    // ── 6. 肉・魚介・卵 (16品目) ──
    {
      id: "chicken-breast",
      name: "鶏むね肉（皮なし）",
      kana: "とりむねにく とりにく ささみ さらだちきん",
      category: "protein",
      gi: 0,
      zeroCarb: true,
      serving: "100g",
      carbs: 0.1,
      fatigueScore: 5,
      nutrients: ["イミダゾールジペプチド", "良質たんぱく質", "ビタミンB6", "ナイアシン"],
      buckets: ["protein", "b1", "antiox"],
      advice: "抗疲労成分「イミダゾールジペプチド」の王様！1日約100gを2週間ほど継続摂取することで、脳と筋肉の酸化ストレス軽減が多数報告されています。"
    },
    {
      id: "chicken-sasami",
      name: "鶏ささみ",
      kana: "とりささみ ささみ",
      category: "protein",
      gi: 0,
      zeroCarb: true,
      serving: "80g（2本）",
      carbs: 0.1,
      fatigueScore: 5,
      nutrients: ["高たんぱく・低脂質", "イミダゾールジペプチド", "ナイアシン"],
      buckets: ["protein", "b1"],
      advice: "消化負担が少なく夜遅い食事でも胃もたれしにくい高たんぱく食材。梅肉やしそと合わせるとクエン酸も補えて疲労回復効果が倍増します。"
    },
    {
      id: "pork-fillet",
      name: "豚ヒレ肉・豚もも赤身",
      kana: "ぶたひれにく ぶたももにく ぶたにく",
      category: "protein",
      gi: 0,
      zeroCarb: true,
      serving: "100g",
      carbs: 0.2,
      fatigueScore: 5,
      nutrients: ["ビタミンB1（トップクラス）", "たんぱく質", "ナイアシン"],
      buckets: ["b1", "protein"],
      advice: "糖質をエネルギーに変える「ビタミンB1」含有量は食品中トップクラス（牛肉の約10倍）。玉ねぎ・にんにく・ねぎのアリシンと一緒に食べると最強です。"
    },
    {
      id: "pork-liver",
      name: "豚レバー・鶏レバー",
      kana: "ぶたればー とりればー ればー",
      category: "protein",
      gi: 10,
      serving: "60g",
      carbs: 1.5,
      fatigueScore: 5,
      nutrients: ["ヘム鉄", "ビタミンB1/B2/B12", "葉酸", "ビタミンA"],
      buckets: ["mineral", "b1", "protein"],
      advice: "吸収率の高いヘム鉄とビタミンB群の塊。隠れ貧血による慢性的なだるさ・朝起きられない悩みに絶大な効果を発揮します（妊婦さんは過剰摂取に注意）。"
    },
    {
      id: "beef-lean",
      name: "牛赤身肉（もも・ヒレ）",
      kana: "ぎゅうあかみにく ぎゅうももにく びーふ",
      category: "protein",
      gi: 0,
      zeroCarb: true,
      serving: "100g",
      carbs: 0.3,
      fatigueScore: 5,
      nutrients: ["ヘム鉄", "亜鉛", "L-カルニチン", "ビタミンB12"],
      buckets: ["mineral", "protein", "b1"],
      advice: "ヘム鉄・亜鉛・脂質燃焼を助けるL-カルニチンが豊富。脂身の少ない赤身を選べば消化負担を抑えつつ、持久力と血行をサポートできます。"
    },
    {
      id: "saba",
      name: "サバ（塩焼き・水煮缶）",
      kana: "さば まさば さばかん あおざかな",
      category: "protein",
      gi: 0,
      zeroCarb: true,
      serving: "100g（1切れ・缶1/2）",
      carbs: 0.2,
      fatigueScore: 5,
      nutrients: ["オメガ3（EPA/DHA）", "ビタミンB12", "ビタミンD", "コエンザイムQ10"],
      buckets: ["omega", "protein", "b1"],
      advice: "EPA/DHAが血流と脳の疲労をケアし、エネルギー産生を助けるコエンザイムQ10やB群も豊富。水煮缶なら汁ごと使えて手軽さ最強です。"
    },
    {
      id: "salmon",
      name: "鮭（サーモン・紅鮭）",
      kana: "さけ しゃけ さーもん べにざけ",
      category: "protein",
      gi: 0,
      zeroCarb: true,
      serving: "100g（1切れ）",
      carbs: 0.1,
      fatigueScore: 5,
      nutrients: ["アスタキサンチン", "EPA/DHA", "イミダゾールジペプチド", "ビタミンD"],
      buckets: ["antiox", "omega", "protein"],
      advice: "赤い色素「アスタキサンチン」はビタミンEの数百倍とも言われる強力な抗酸化力。眼精疲労やデスクワークの脳疲労対策にも大人気です。"
    },
    {
      id: "katsuo",
      name: "カツオ（たたき・刺身）",
      kana: "かつお かつおのたたき",
      category: "protein",
      gi: 0,
      zeroCarb: true,
      serving: "100g（5〜6切れ）",
      carbs: 0.1,
      fatigueScore: 5,
      nutrients: ["イミダゾールジペプチド", "ヘム鉄", "ビタミンB12", "ビタミンB6"],
      buckets: ["protein", "mineral", "b1"],
      advice: "回遊魚ならではの豊富なイミダゾールジペプチド（アンセリン）とヘム鉄を兼備！にんにく・ねぎ・しょうがを添えたタタキは理想的な抗疲労料理です。"
    },
    {
      id: "tuna-lean",
      name: "マグロ赤身（刺身）",
      kana: "まぐろあかみ まぐろ てっか",
      category: "protein",
      gi: 0,
      zeroCarb: true,
      serving: "100g（5〜6切れ）",
      carbs: 0.1,
      fatigueScore: 5,
      nutrients: ["高たんぱく・低脂質", "イミダゾールジペプチド", "セレン", "鉄"],
      buckets: ["protein", "mineral", "antiox"],
      advice: "脂質が極めて低く消化に優れ、イミダゾールジペプチド・鉄・ビタミンB6が豊富。アボカドや山芋（山かけ）と合わせると栄養バランス抜群です。"
    },
    {
      id: "iwashi",
      name: "イワシ（マイワシ・丸干し）",
      kana: "いわし まいわし さーでぃん",
      category: "protein",
      gi: 0,
      zeroCarb: true,
      serving: "80g（2尾）",
      carbs: 0.2,
      fatigueScore: 5,
      nutrients: ["EPA/DHA", "コエンザイムQ10", "鉄", "カルシウム"],
      buckets: ["omega", "mineral", "protein"],
      advice: "青魚の中でもコエンザイムQ10とオメガ3脂肪酸が非常に豊富。小骨ごと食べられる梅煮やオイルサーディンならミネラル補給も万全です。"
    },
    {
      id: "unagi",
      name: "うなぎの蒲焼き",
      kana: "うなぎ うなぎのかばやき",
      category: "protein",
      gi: 18,
      serving: "100g（1串）",
      carbs: 3.1,
      fatigueScore: 5,
      nutrients: ["ビタミンB1", "ビタミンA", "ビタミンE", "亜鉛", "EPA/DHA"],
      buckets: ["b1", "omega", "antiox", "protein"],
      advice: "古来より夏バテ防止の象徴。うなぎ自体は低糖質ですが、タレと白米の組み合わせは高GLになるため、山椒＋吸い物＋おひたしとバランス良く。"
    },
    {
      id: "egg",
      name: "鶏卵（ゆで卵・温泉卵）",
      kana: "たまご けいらん ゆでたまご おんせんたまご",
      category: "protein",
      gi: 0,
      zeroCarb: true,
      serving: "60g（Mサイズ1個）",
      carbs: 0.2,
      fatigueScore: 5,
      nutrients: ["完全アミノ酸バランス", "ビタミンB2/B12", "鉄", "コリン"],
      buckets: ["protein", "b1", "mineral"],
      advice: "ビタミンCと食物繊維以外のほぼ全栄養素を含む完全栄養食。朝食に1〜2個プラスするだけで午前中の血糖値が安定し、集中力が持続します。"
    },
    {
      id: "asari",
      name: "あさり・しじみ",
      kana: "あさり しじみ かい",
      category: "protein",
      gi: 10,
      serving: "60g（むき身・味噌汁1杯）",
      carbs: 1.5,
      fatigueScore: 5,
      nutrients: ["ビタミンB12", "ヘム鉄", "タウリン", "オルニチン"],
      buckets: ["mineral", "b1", "protein"],
      advice: "肝臓の解毒・代謝を助けるタウリン・オルニチンと、造血に必要な鉄・ビタミンB12が極めて豊富。二日酔いや慢性的な倦怠感に最適です。"
    },
    {
      id: "tako-ika",
      name: "タコ・イカ",
      kana: "たこ いか だこ",
      category: "protein",
      gi: 0,
      zeroCarb: true,
      serving: "80g",
      carbs: 0.2,
      fatigueScore: 5,
      nutrients: ["タウリン", "高たんぱく・低脂質", "亜鉛", "ビタミンE"],
      buckets: ["protein", "mineral"],
      advice: "栄養ドリンクでおなじみの「タウリン」がトップクラス！肝機能や心肺機能の働きを支え、噛みごたえがあるため満腹中枢も刺激してくれます。"
    },
    {
      id: "oyster",
      name: "牡蠣（かき）",
      kana: "かき おいすたー",
      category: "protein",
      gi: 12,
      serving: "80g（4〜5粒）",
      carbs: 3.7,
      fatigueScore: 5,
      nutrients: ["亜鉛（食品中トップ）", "タウリン", "ヘム鉄", "グリコーゲン"],
      buckets: ["mineral", "protein", "b1"],
      advice: "「海のミルク」と呼ばれる疲労回復の切り札。免疫・ホルモンバランス・代謝に不可欠な亜鉛とタウリンを効率よく補えます。"
    },
    {
      id: "ham-sausage",
      name: "ウインナー・ベーコン（加工肉）",
      kana: "ういんなー そーせーじ べーこん はむ",
      category: "protein",
      gi: 15,
      serving: "60g（3本）",
      carbs: 1.8,
      fatigueScore: 2,
      nutrients: ["たんぱく質", "飽和脂肪酸", "塩分"],
      buckets: ["protein"],
      advice: "低GIですが塩分・飽和脂肪酸が多くビタミン・ミネラル密度は生肉に劣ります。毎日多食するより、鶏むね・豚赤身・魚・卵を主軸にしましょう。",
      swapTo: "chicken-breast"
    },

    // ── 7. 乳製品 (6品目) ──
    {
      id: "greek-yogurt",
      name: "ギリシャヨーグルト（無糖）",
      kana: "ぎりしゃよーぐると ぷろていんよーぐると",
      category: "dairy",
      gi: 24,
      serving: "100g（1カップ）",
      carbs: 3.5,
      fatigueScore: 5,
      nutrients: ["高たんぱく", "カルシウム", "トリプトファン", "乳酸菌"],
      buckets: ["protein", "mineral"],
      advice: "水切り製法で通常の約2〜3倍のたんぱく質を含有。超低GIで腹持ち抜群、腸内環境を整えつつ午後の小腹を満たす最強の間食です。"
    },
    {
      id: "plain-yogurt",
      name: "プレーンヨーグルト（無糖）",
      kana: "ぷれーんよーぐると よーぐると",
      category: "dairy",
      gi: 27,
      serving: "120g",
      carbs: 5.8,
      fatigueScore: 5,
      nutrients: ["乳酸菌", "カルシウム", "ビタミンB2", "たんぱく質"],
      buckets: ["protein", "b1", "mineral"],
      advice: "乳酸菌が腸の免疫・栄養吸収をサポート。食前に少し食べたり、きな粉・ブルーベリー・くるみをトッピングすると血糖安定効果がアップします。"
    },
    {
      id: "milk",
      name: "普通牛乳",
      kana: "ぎゅうにゅう みるく",
      category: "dairy",
      gi: 31,
      serving: "200ml（コップ1杯）",
      carbs: 9.6,
      fatigueScore: 4,
      nutrients: ["カルシウム", "たんぱく質", "トリプトファン", "ビタミンB2"],
      buckets: ["protein", "mineral", "b1"],
      advice: "低GIで、睡眠ホルモン「メラトニン」の材料となるトリプトファンを含有。就寝前のホットミルクは心身のクールダウンにも効果的です。"
    },
    {
      id: "lowfat-milk",
      name: "低脂肪牛乳",
      kana: "ていしぼうぎゅうにゅう ていしぼうにゅう",
      category: "dairy",
      gi: 32,
      serving: "200ml（コップ1杯）",
      carbs: 10.2,
      fatigueScore: 4,
      nutrients: ["たんぱく質", "カルシウム", "ビタミンB2"],
      buckets: ["protein", "mineral"],
      advice: "脂質を抑えつつたんぱく質とカルシウムを補給可能。GI値は普通牛乳とほぼ変わらず低GIです。"
    },
    {
      id: "cheese",
      name: "プロセス・ナチュラルチーズ",
      kana: "ちーず かもんべーる べびーちーず",
      category: "dairy",
      gi: 20,
      serving: "30g（2ピース）",
      carbs: 0.4,
      fatigueScore: 4,
      nutrients: ["たんぱく質", "カルシウム", "ビタミンB2"],
      buckets: ["protein", "mineral", "b1"],
      advice: "糖質ほぼゼロでGL=0。仕事中の小腹対策に甘いお菓子の代わりとして食べると、血糖値スパイクを防いで夕方の集中力を保てます。"
    },
    {
      id: "cottage-cheese",
      name: "カッテージチーズ",
      kana: "かってーじちーず",
      category: "dairy",
      gi: 20,
      serving: "50g",
      carbs: 1.0,
      fatigueScore: 5,
      nutrients: ["高たんぱく・低脂質", "カルシウム", "トリプトファン"],
      buckets: ["protein", "mineral"],
      advice: "チーズ類で圧倒的に低脂質・高たんぱく。サラダや全粒粉パンに添えるだけで良質なたんぱく質を手軽に上乗せできます。"
    },

    // ── 8. 果物 (15品目) ──
    {
      id: "kiwi",
      name: "キウイフルーツ（グリーン・ゴールド）",
      kana: "きうい きういふるーつ",
      category: "fruit",
      gi: 50,
      serving: "100g（1個）",
      carbs: 11,
      fatigueScore: 5,
      nutrients: ["ビタミンC", "クエン酸", "食物繊維", "アクチニジン"],
      buckets: ["antiox"],
      advice: "1個で1日分のビタミンCに迫る抗酸化力＋疲労回復のクエン酸＋たんぱく質分解酵素アクチニジンを含有。食後のデザートに最強の低GIフルーツです。"
    },
    {
      id: "lemon",
      name: "レモン（生絞り）",
      kana: "れもん れもんかじゅう",
      category: "fruit",
      gi: 20,
      serving: "30g（果汁大さじ2）",
      carbs: 2.5,
      fatigueScore: 5,
      nutrients: ["クエン酸（トップクラス）", "ビタミンC", "エリオシトリン"],
      buckets: ["antiox"],
      advice: "豊富なクエン酸がTCA回路（エネルギー代謝）を回し、さらに食前・食中のレモン果汁には食後血糖値の上昇を和らげる働きも確認されています。"
    },
    {
      id: "grapefruit",
      name: "グレープフルーツ",
      kana: "ぐれーぷふるーつ",
      category: "fruit",
      gi: 25,
      serving: "150g（1/2個）",
      carbs: 13.5,
      fatigueScore: 5,
      nutrients: ["クエン酸", "ビタミンC", "ナリンギン"],
      buckets: ["antiox"],
      advice: "果物中トップクラスの低GI（25）かつクエン酸たっぷり。朝の目覚めや運動後の疲労ケアに最適です（※一部の降圧薬等と相互作用があるため服薬中は注意）。"
    },
    {
      id: "apple",
      name: "りんご（皮付き）",
      kana: "りんこ りんご あっぷる",
      category: "fruit",
      gi: 36,
      serving: "150g（1/2個）",
      carbs: 20,
      fatigueScore: 5,
      nutrients: ["ペクチン", "りんごポリフェノール", "クエン酸・リンゴ酸"],
      buckets: ["antiox"],
      advice: "皮ごと食べることで水溶性食物繊維ペクチンと抗酸化ポリフェノールを丸ごと摂取可能。GI36・GL7で間食にも安心です。"
    },
    {
      id: "strawberry",
      name: "いちご",
      kana: "いちご すとろべりー",
      category: "fruit",
      gi: 41,
      serving: "100g（6〜7粒）",
      carbs: 7.1,
      fatigueScore: 5,
      nutrients: ["ビタミンC", "葉酸", "アントシアニン"],
      buckets: ["antiox", "b1"],
      advice: "低GIかつGLわずか3。ストレスや紫外線で増える活性酸素を除去するビタミンCが豊富で、洗うだけで手軽に食べられるのも強みです。"
    },
    {
      id: "blueberry",
      name: "ブルーベリー（生・冷凍）",
      kana: "ぶるーべりー べりー",
      category: "fruit",
      gi: 53,
      serving: "70g（ひと握り）",
      carbs: 6.7,
      fatigueScore: 5,
      nutrients: ["アントシアニン", "ビタミンE", "食物繊維"],
      buckets: ["antiox"],
      advice: "PC・スマホ作業による眼精疲労と脳の酸化ストレスをケアするアントシアニンが豊富。冷凍品も栄養価が落ちにくく、ヨーグルトに最適です。"
    },
    {
      id: "mikan",
      name: "みかん・オレンジ",
      kana: "みかん うんしゅうみかん おれんじ",
      category: "fruit",
      gi: 43,
      serving: "100g（中1個）",
      carbs: 11,
      fatigueScore: 5,
      nutrients: ["ビタミンC", "クエン酸", "β-クリプトキサンチン", "ヘスペリジン"],
      buckets: ["antiox"],
      advice: "白い筋（アルベド）に含まれるヘスペリジンが末梢血流を改善し冷え・肩こり疲労をケア。ジュースではなく丸ごと食べるのが低GIの鍵です。"
    },
    {
      id: "banana",
      name: "バナナ（適熟・やや青め）",
      kana: "ばなな",
      category: "fruit",
      gi: 51,
      serving: "100g（中1本）",
      carbs: 21,
      fatigueScore: 4,
      nutrients: ["ビタミンB6", "カリウム", "マグネシウム", "トリプトファン"],
      buckets: ["b1", "mineral"],
      advice: "適熟は低GI（51）で即効＆持続エネルギーを両立。運動前後に優秀ですが、黒く完熟するとGI60前後へ上がるため、無糖ヨーグルトやナッツと合わせると◎。"
    },
    {
      id: "peach",
      name: "桃（もも）",
      kana: "もも ぴーち",
      category: "fruit",
      gi: 42,
      serving: "150g（1/2〜1個）",
      carbs: 13.5,
      fatigueScore: 4,
      nutrients: ["カリウム", "ナイアシン", "ペクチン"],
      buckets: ["antiox", "mineral"],
      advice: "甘いのにGI42・GL6と意外に低め。ナイアシンとカリウムが夏のだるさ・むくみを優しくケアします。"
    },
    {
      id: "pear",
      name: "和梨・洋梨",
      kana: "なし わなし ようなし",
      category: "fruit",
      gi: 38,
      serving: "150g（1/2個）",
      carbs: 15.5,
      fatigueScore: 4,
      nutrients: ["アスパラギン酸", "ソルビトール", "カリウム"],
      buckets: ["antiox"],
      advice: "GI38の低GI果物。エネルギー代謝を助けるアスパラギン酸と豊富な水分を含み、運動後や夏のクールダウンにぴったりです。"
    },
    {
      id: "grape",
      name: "ぶどう（巨峰・シャインマスカット）",
      kana: "ぶどう きょほう しゃいんますかっと",
      category: "fruit",
      gi: 53,
      serving: "100g（10粒目安）",
      carbs: 15,
      fatigueScore: 4,
      nutrients: ["レスベラトロール", "ブドウ糖", "カリウム"],
      buckets: ["antiox"],
      advice: "皮のポリフェノール（レスベラトロール）が抗酸化に有効。食べ過ぎると糖質過多になりやすいため1回10粒ほどが目安です。"
    },
    {
      id: "pineapple",
      name: "パイナップル（生）",
      kana: "ぱいなっぷる ぱいん",
      category: "fruit",
      gi: 59,
      serving: "100g（2切れ）",
      carbs: 12.5,
      fatigueScore: 4,
      nutrients: ["クエン酸", "ビタミンB1", "ブロメライン"],
      buckets: ["antiox", "b1"],
      advice: "中GIながらGLは7と低め。たんぱく質分解酵素ブロメラインとクエン酸を含み、肉料理の後の胃腸ケアに役立ちます（缶詰シロップ漬けは高糖質のため注意）。"
    },
    {
      id: "melon",
      name: "メロン",
      kana: "めろん",
      category: "fruit",
      gi: 65,
      serving: "150g（1/8個）",
      carbs: 14.5,
      fatigueScore: 3,
      nutrients: ["カリウム", "β-カロテン", "GABA"],
      buckets: ["antiox"],
      advice: "中GIですが水分が多くGLは9。カリウムが豊富でむくみ対策に良い一方、空腹時に大量摂取するより食後の適量デザートに向きます。"
    },
    {
      id: "watermelon",
      name: "すいか",
      kana: "すいか",
      category: "fruit",
      gi: 76,
      serving: "150g（1切れ）",
      carbs: 11,
      fatigueScore: 3,
      nutrients: ["シトルリン", "リコピン", "水分・カリウム"],
      buckets: ["antiox"],
      advice: "GI76の高GIですが約90%が水分のため、1切れのGL値はわずか8（低GL）！血流を促すシトルリンも含み、適量なら恐れなくて大丈夫です。"
    },
    {
      id: "raisins",
      name: "レーズン（干しぶどう）",
      kana: "れーずん ほしぶどう どらいふるーつ",
      category: "fruit",
      gi: 64,
      serving: "30g（大さじ2）",
      carbs: 23,
      fatigueScore: 3,
      nutrients: ["鉄", "カリウム", "即効糖質"],
      buckets: ["mineral"],
      advice: "水分が抜けて糖質が凝縮しているため少量でGL15。長時間の登山・ランニング時の行動食には優秀ですが、デスクワーク中は素焼きナッツと混ぜて少量に。",
      swapTo: "blueberry"
    },

    // ── 9. ナッツ・種子・油脂 (9品目) ──
    {
      id: "almond",
      name: "素焼きアーモンド（無塩）",
      kana: "すやきあーもんど あーもんど なっつ",
      category: "nut",
      gi: 15,
      serving: "25g（約20粒）",
      carbs: 2.7,
      fatigueScore: 5,
      nutrients: ["ビタミンE", "マグネシウム", "ビタミンB2", "食物繊維"],
      buckets: ["mineral", "antiox", "b1", "omega"],
      advice: "血糖値をほぼ上げず、抗酸化ビタミンE・マグネシウム・B2を補える「疲れない人の定番間食」。1日20〜25粒を目安に。"
    },
    {
      id: "walnut",
      name: "くるみ（無塩・素焼き）",
      kana: "くるみ うぉーるなっつ なっつ",
      category: "nut",
      gi: 15,
      serving: "25g（約6〜7粒）",
      carbs: 1.1,
      fatigueScore: 5,
      nutrients: ["オメガ3（α-リノレン酸）", "メラトニン", "マグネシウム", "ポリフェノール"],
      buckets: ["omega", "mineral", "antiox"],
      advice: "ナッツ類で突出したオメガ3脂肪酸含有量！睡眠リズムを整えるメラトニンやポリフェノールも含み、脳疲労・ストレス対策に抜群です。"
    },
    {
      id: "peanuts",
      name: "素焼きピーナッツ（薄皮付き）",
      kana: "ぴーなっつ らっかせい",
      category: "nut",
      gi: 14,
      serving: "25g",
      carbs: 3.1,
      fatigueScore: 4,
      nutrients: ["ナイアシン", "ビタミンE", "レスベラトロール", "たんぱく質"],
      buckets: ["b1", "antiox", "protein"],
      advice: "GI14の超低GI。薄皮にポリフェノールが豊富なため無塩の薄皮付きがおすすめ。コスパ良く日常に取り入れられます。"
    },
    {
      id: "pistachio",
      name: "ピスタチオ（殻付き・素焼き）",
      kana: "ぴすたちお",
      category: "nut",
      gi: 18,
      serving: "25g（可食部）",
      carbs: 3.0,
      fatigueScore: 5,
      nutrients: ["ビタミンB6", "カリウム", "ルテイン", "食物繊維"],
      buckets: ["b1", "antiox", "mineral"],
      advice: "たんぱく質代謝と神経伝達物質合成を助けるビタミンB6が豊富。殻を剥きながら食べることで自然と食べるペースが落ち満足感が高まります。"
    },
    {
      id: "cashew",
      name: "カシューナッツ（素焼き）",
      kana: "かしゅーなっつ",
      category: "nut",
      gi: 25,
      serving: "25g",
      carbs: 5.0,
      fatigueScore: 5,
      nutrients: ["鉄", "亜鉛", "マグネシウム", "ビタミンB1"],
      buckets: ["mineral", "b1"],
      advice: "他のナッツよりわずかに糖質は多いものの依然として低GI（25）。特に鉄・亜鉛・ビタミンB1が豊富で、貧血気味の方のヘルシーおやつに最適です。"
    },
    {
      id: "avocado",
      name: "アボカド",
      kana: "あぼかど",
      category: "nut",
      gi: 15,
      serving: "70g（1/2個）",
      carbs: 0.6,
      fatigueScore: 5,
      nutrients: ["オレイン酸", "ビタミンE", "ビタミンB6", "葉酸", "マグネシウム"],
      buckets: ["omega", "antiox", "b1", "mineral"],
      advice: "「食べる美容液」と呼ばれる栄養密度の高さと超低GI。食パンやマグロ丼にアボカドを加えるだけで食後血糖の急上昇を穏やかにしてくれます。"
    },
    {
      id: "sesame",
      name: "すりごま（黒・白）",
      kana: "すりごま ごま くろごま しろごま",
      category: "nut",
      gi: 20,
      serving: "10g（大さじ1）",
      carbs: 0.6,
      fatigueScore: 5,
      nutrients: ["セサミン", "マグネシウム", "鉄", "カルシウム"],
      buckets: ["antiox", "mineral"],
      advice: "肝臓の活性酸素を抑えるゴマリグナン（セサミン）とミネラルが豊富。粒のままでは吸収されにくいため「すりごま」にしてかけるのがコツです。"
    },
    {
      id: "olive-oil",
      name: "エクストラバージンオリーブオイル",
      kana: "おりーぶおいる おりーぶゆ",
      category: "nut",
      gi: 0,
      zeroCarb: true,
      serving: "12g（大さじ1）",
      carbs: 0,
      fatigueScore: 5,
      nutrients: ["オレイン酸", "ポリフェノール", "ビタミンE"],
      buckets: ["omega", "antiox"],
      advice: "糖質ゼロ。パンやパスタ、サラダに良質なオリーブオイルを添えると胃の排出速度が緩やかになり、食後血糖値スパイクの抑制に役立ちます。"
    },
    {
      id: "egoma-oil",
      name: "えごま油・アマニ油（生用）",
      kana: "えごまあぶら あまにあぶら おめが3",
      category: "nut",
      gi: 0,
      zeroCarb: true,
      serving: "4g（小さじ1）",
      carbs: 0,
      fatigueScore: 5,
      nutrients: ["オメガ3脂肪酸（α-リノレン酸）"],
      buckets: ["omega"],
      advice: "魚を食べない日のオメガ3補給に小さじ1杯。熱に弱く酸化しやすいため炒め物には使わず、納豆・味噌汁・サラダに食べる直前にかけて摂取します。"
    },

    // ── 10. 甘味・間食・飲料 (17品目) ──
    {
      id: "dark-chocolate",
      name: "高カカオチョコレート（70%以上）",
      kana: "こうかかおちょこれーと だーくちょこ ちょこ",
      category: "sweet",
      gi: 23,
      serving: "20g（4枚目安）",
      carbs: 6.4,
      fatigueScore: 5,
      nutrients: ["カカオポリフェノール", "マグネシウム", "テオブロミン", "鉄"],
      buckets: ["antiox", "mineral"],
      advice: "甘いお菓子なのにGI23・GL1！カカオポリフェノールとマグネシウムが集中力とストレス耐性を支え、15時の眠気防止おやつとして優秀です。"
    },
    {
      id: "umeboshi",
      name: "梅干し（減塩・昔ながら）",
      kana: "うめぼし うめ",
      category: "sweet",
      gi: 18,
      serving: "15g（中1粒）",
      carbs: 1.5,
      fatigueScore: 5,
      nutrients: ["クエン酸", "リンゴ酸", "ムメフラール"],
      buckets: ["antiox"],
      advice: "クエン酸の含有量はレモン以上！エネルギー代謝を円滑にし、ご飯と一緒でも血糖上昇を和らげます（塩分には配慮し1日1〜2粒が目安）。"
    },
    {
      id: "kurozu",
      name: "黒酢・リンゴ酢（無糖・希釈）",
      kana: "くろず りんごす おす さくさん",
      category: "sweet",
      gi: 15,
      serving: "15ml（大さじ1）",
      carbs: 1.0,
      fatigueScore: 5,
      nutrients: ["酢酸", "クエン酸", "アミノ酸"],
      buckets: ["antiox"],
      advice: "食事と一緒に大さじ1の酢を摂ると食後血糖値の上昇が緩やかになることが多数の臨床試験で確認されています。炭酸水割やドレッシングに。"
    },
    {
      id: "green-tea",
      name: "無糖緑茶・抹茶",
      kana: "りょくちゃ まっちゃ おちゃ むとうちゃ",
      category: "sweet",
      gi: 0,
      zeroCarb: true,
      serving: "200ml（1杯）",
      carbs: 0,
      fatigueScore: 5,
      nutrients: ["カテキン", "L-テアニン", "ビタミンC"],
      buckets: ["antiox"],
      advice: "糖質ゼロ。カフェインとリラックスアミノ酸「L-テアニン」の相乗効果で、コーヒーよりも穏やかでブレにくい集中状態をつくれます。"
    },
    {
      id: "black-coffee",
      name: "ブラックコーヒー（無糖）",
      kana: "ぶらっくこーひー こーひー",
      category: "sweet",
      gi: 0,
      zeroCarb: true,
      serving: "200ml（1杯）",
      carbs: 0.7,
      fatigueScore: 4,
      nutrients: ["クロロゲン酸", "カフェイン"],
      buckets: ["antiox"],
      advice: "抗酸化物質クロロゲン酸が豊富。ただし疲労を隠すだけで回復させるわけではないため、1日2〜3杯まで＆就寝6時間前以降は控えて睡眠の質を守りましょう。"
    },
    {
      id: "milk-chocolate",
      name: "ミルクチョコレート",
      kana: "みるくちょこれーと ちょこ",
      category: "sweet",
      gi: 49,
      serving: "30g（板チョコ1/2枚）",
      carbs: 16,
      fatigueScore: 2,
      nutrients: ["砂糖", "ココアバター"],
      buckets: [],
      advice: "脂質が多いためGIは低〜中程度ですが砂糖量が多くGLは中程度。疲れた時に頼りたくなるなら、カカオ70%以上へシフトするとだるさが残りません。",
      swapTo: "dark-chocolate"
    },
    {
      id: "maple-syrup",
      name: "純粋メープルシロップ",
      kana: "めーぷるしろっぷ",
      category: "sweet",
      gi: 54,
      serving: "15g（大さじ1）",
      carbs: 10,
      fatigueScore: 3,
      nutrients: ["マンガン", "カリウム", "ポリフェノール"],
      buckets: ["mineral"],
      advice: "甘味料の中では低GI（54）でミネラルも含有。オートミールや無糖ヨーグルトの風味付けに少量使う分には白砂糖より穏やかです。"
    },
    {
      id: "honey",
      name: "純粋はちみつ",
      kana: "はちみつ はにー",
      category: "sweet",
      gi: 61,
      serving: "15g（大さじ1）",
      carbs: 12,
      fatigueScore: 3,
      nutrients: ["ブドウ糖・果糖", "微量酵素・ビタミン"],
      buckets: [],
      advice: "品種（アカシア等は低め）により幅がありますが平均GI61。運動前後の素早いエネルギー補給には便利ですが、普段使いは適量を守りましょう。",
      swapTo: "maple-syrup"
    },
    {
      id: "white-sugar",
      name: "上白糖（白砂糖）",
      kana: "じょうはくとう しろざとう さとう しょとう",
      category: "sweet",
      gi: 65,
      serving: "10g（大さじ1）",
      carbs: 9.9,
      fatigueScore: 1,
      nutrients: ["ショ糖（ビタミン・ミネラルなし）"],
      buckets: [],
      advice: "ショ糖はブドウ糖50%＋果糖50%のためGIは65（純ブドウ糖100より低い）ですが、代謝にビタミンB1を消費しやすく過剰摂取は疲労感の元になります。",
      swapTo: "maple-syrup"
    },
    {
      id: "glucose",
      name: "ブドウ糖（グルコース・ラムネ菓子）",
      kana: "ぶどうとう ぐるこーす らむね",
      category: "sweet",
      gi: 100,
      serving: "15g",
      carbs: 15,
      fatigueScore: 2,
      nutrients: ["純粋グルコース（基準値100）"],
      buckets: [],
      advice: "国際GI値の基準「100」。低血糖時や激しい運動中の緊急補給以外で日常的に食べると、血糖値スパイク→急降下で逆に眠気・集中切れを起こします。",
      swapTo: "almond"
    },
    {
      id: "senbei",
      name: "せんべい（うるち米・醤油）",
      kana: "せんべい おせんべい あられ",
      category: "sweet",
      gi: 82,
      serving: "30g（2枚）",
      carbs: 24,
      fatigueScore: 1,
      nutrients: ["精製米でんぷん"],
      buckets: [],
      advice: "低脂質でヘルシーに見えますが、うるち米を膨化焼成しているため非常に高GI・高GL！間食にするなら海苔巻き＋無糖茶、またはナッツへ置換を。",
      swapTo: "almond"
    },
    {
      id: "potato-chips",
      name: "ポテトチップス",
      kana: "ぽてとちっぷす ぽてち すなっくがし",
      category: "sweet",
      gi: 56,
      serving: "60g（1袋）",
      carbs: 32,
      fatigueScore: 1,
      nutrients: ["炭水化物", "酸化脂質", "塩分"],
      buckets: [],
      advice: "油が多いためGIは中程度（56）に見えますが、1袋のGLは18と高め。さらに酸化脂質と過剰塩分が細胞の疲労とむくみを招きます。",
      swapTo: "almond"
    },
    {
      id: "dorayaki",
      name: "どら焼き・大福（和菓子）",
      kana: "どらやき だいふく まんじゅう わがし",
      category: "sweet",
      gi: 76,
      serving: "80g（1個）",
      carbs: 48,
      fatigueScore: 1,
      nutrients: ["砂糖・小麦・あんこ"],
      buckets: [],
      advice: "脂質が少ないため血糖値の上昇スピードが非常に速く、1個でGL36超え！食べるなら運動前か、食後に半分を無糖緑茶と一緒に楽しみましょう。",
      swapTo: "dark-chocolate"
    },
    {
      id: "ice-cream",
      name: "アイスクリーム（バニラ）",
      kana: "あいすくりーむ あいす ばにらあいす",
      category: "sweet",
      gi: 61,
      serving: "100g（1カップ）",
      carbs: 23,
      fatigueScore: 2,
      nutrients: ["乳脂肪", "砂糖"],
      buckets: [],
      advice: "乳脂肪のおかげで和菓子や氷菓よりGIは中程度ですが、砂糖量が多く体を冷やして胃腸の血流を落とします。ギリシャヨーグルト＋冷凍ベリーが好代替。",
      swapTo: "greek-yogurt"
    },
    {
      id: "sports-drink",
      name: "スポーツドリンク",
      kana: "すぽーつどりんく あいそとにっく",
      category: "sweet",
      gi: 78,
      serving: "500ml（1本）",
      carbs: 30,
      fatigueScore: 2,
      nutrients: ["液糖", "電解質"],
      buckets: [],
      advice: "大量発汗する激しい運動や熱中症対策には有効ですが、デスクワーク中に水代わりに飲むと液体糖質が一気に吸収され血糖値スパイクを引き起こします。",
      swapTo: "green-tea"
    },
    {
      id: "cola-soda",
      name: "コーラ・加糖炭酸／缶コーヒー",
      kana: "こーら じゅーす かんこーひー たんさんいんりょう せいろよういんりょう",
      category: "sweet",
      gi: 63,
      serving: "350ml（1缶）",
      carbs: 39,
      fatigueScore: 1,
      nutrients: ["果糖ブドウ糖液糖"],
      buckets: [],
      advice: "1本でGL約25の液体糖質爆弾。飲んだ直後は一瞬元気が出た気がしても、1〜2時間後の急降下で強い倦怠感とイライラを招きます。",
      swapTo: "black-coffee"
    },
    {
      id: "amazake",
      name: "甘酒（米麹タイプ）",
      kana: "あまざけ こめこうじあまざけ",
      category: "sweet",
      gi: 74,
      serving: "150ml（コップ1杯）",
      carbs: 27,
      fatigueScore: 3,
      nutrients: ["ブドウ糖", "ビタミンB群", "アミノ酸"],
      buckets: ["b1"],
      advice: "「飲む点滴」と呼ばれる通りブドウ糖とB群が豊富ですが高GI。空腹時に一気飲みすると急上昇するため、無調整豆乳で割って少しずつ飲むのがおすすめです。",
      swapTo: "soymilk-plain"
    }
  ];

  // GL値を自動計算してオブジェクトを整える
  const FOODS_DATA = RAW_FOODS.map((f) => {
    const gl = f.zeroCarb ? 0 : Math.round((f.gi * f.carbs) / 100);
    const giLevel = f.gi <= 55 ? "low" : f.gi <= 69 ? "mid" : "high";
    const glLevel = gl <= 10 ? "low" : gl <= 19 ? "mid" : "high";
    return Object.assign({}, f, { gl, giLevel, glLevel });
  });

  // ── 疲労タイプ別・摂るべき食材診断 (6タイプ) ──
  const FATIGUE_PROFILES = [
    {
      id: "postmeal-sleepy",
      tab: "食後の眠気・だるさ",
      title: "食後に強い眠気・頭がぼんやりする（血糖値スパイク型）",
      mechanism:
        "空腹時に白米大盛り・麺類単体・菓子パンなど高GI/高GL食を摂ると血糖値が急上昇し、インスリンが過剰分泌されて1〜2時間後に血糖値が急降下（反応性低血糖）します。これが強い眠気・倦怠感・集中力低下の主因です。",
      priorityNutrients: ["水溶性食物繊維（β-グルカン・フコイダン）", "良質たんぱく質", "酢酸・クエン酸", "ビタミンB1"],
      timing: "食事の最初に海藻・野菜・たんぱく質を食べる「ベジ＆プロテインファースト」＋主食を低GIへ置換。",
      ngHabit: "空腹時の菓子パン・うどん単体・甘いカフェラテ・ジュースの一気飲み。丼もの早食い。",
      foodIds: ["mochimugi-rice", "juwari-soba", "mozuku-mekabu", "natto", "saba", "almond"]
    },
    {
      id: "afternoon-crash",
      tab: "夕方のガス欠・集中切れ",
      title: "15〜17時に急にガス欠・イライラ・甘いもの欲が出る",
      mechanism:
        "昼食の糖質偏重とたんぱく質・ビタミンB群不足により、エネルギーを持続供給できず夕方に枯渇します。ここで甘いお菓子を食べると再び血糖乱高下の悪循環に陥ります。",
      priorityNutrients: ["低GI持続型炭水化物", "ビタミンB1・B6", "マグネシウム", "カカオポリフェノール"],
      timing: "昼食で主食量を適正化し、15時前後に「低GI＋たんぱく質／良質脂質」の賢い補食（分食）を摂る。",
      ngHabit: "昼をパンやおにぎりだけで済ませる、15時に缶コーヒー＋チョコ菓子・せんべいでしのぐ。",
      foodIds: ["oatmeal", "greek-yogurt", "almond", "dark-chocolate", "edamame", "egg"]
    },
    {
      id: "morning-heavy",
      tab: "朝起きられない・慢性倦怠",
      title: "寝ても疲れが抜けない・朝から身体が重い（エネルギー代謝低下型）",
      mechanism:
        "細胞内のミトコンドリアでATP（エネルギー）をつくる「ビタミンB1・マグネシウム・コエンザイムQ10」の慢性不足、または夜の血糖乱れ・遅い夕食による睡眠の質低下が重なっています。",
      priorityNutrients: ["ビタミンB1 × アリシン", "イミダゾールジペプチド", "マグネシウム", "トリプトファン"],
      timing: "朝食でたんぱく質＋低GI主食を摂り体内時計をリセット（夜のメラトニン材料になる）。夕食は消化良く低GIに。",
      ngHabit: "朝食抜き、寝る直前の高糖質・脂っこい夜食、カフェインの夕方以降摂取。",
      foodIds: ["pork-fillet", "onion", "genmai", "iwashi", "egg", "momen-tofu"]
    },
    {
      id: "muscle-physical",
      tab: "肉体疲労・立ち仕事・運動後",
      title: "身体の重だるさ・筋肉の張り・立ち仕事や運動後の疲れ",
      mechanism:
        "筋肉活動によって発生する活性酸素（酸化ストレス）と筋繊維の微細損傷、さらにグリコーゲン消耗が重なります。抗酸化×筋修復×代謝回転の3本柱が回復を早めます。",
      priorityNutrients: ["イミダゾールジペプチド", "良質たんぱく質（BCAA）", "クエン酸", "ビタミンB1"],
      timing: "運動・作業後45〜60分以内に「たんぱく質＋適量の糖質＋クエン酸」をセットで補給すると回復がスムーズ。",
      ngHabit: "疲れたからと食事を抜く、糖質ゼロ極端制限、アルコールで水分・ビタミンB1を浪費する。",
      foodIds: ["chicken-breast", "katsuo", "pork-fillet", "lemon", "umeboshi", "sweet-potato-steamed"]
    },
    {
      id: "stress-brain",
      tab: "脳疲労・ストレス・眼精疲労",
      title: "デスクワークの脳疲労・ストレス・寝つきが悪い",
      mechanism:
        "長時間の情報処理や精神的ストレスは脳の活性酸素を増やし、副腎でビタミンCとマグネシウムを大量消費します。自律神経の緊張をほぐす栄養素が鍵になります。",
      priorityNutrients: ["アスタキサンチン・アントシアニン", "オメガ3（EPA/DHA）", "ビタミンC", "マグネシウム・L-テアニン"],
      timing: "日中は緑茶やくるみ・ブルーベリーで酸化ストレスを抑え、夕食に青魚・鮭・豆腐・海藻を取り入れる。",
      ngHabit: "エナジードリンクや過剰なコーヒーで無理やり覚醒させ続け、睡眠負債を悪化させる。",
      foodIds: ["salmon", "walnut", "blueberry", "broccoli", "green-tea", "wakame"]
    },
    {
      id: "anemia-cold",
      tab: "隠れ貧血・冷え・立ちくらみ",
      title: "息切れしやすい・手足の冷え・顔色が冴えない（酸素不足型）",
      mechanism:
        "鉄分（特に貯蔵鉄フェリチン）やビタミンB12・葉酸が不足すると、全身の細胞へ酸素を運ぶヘモグロビンが十分に働けず、酸欠状態から慢性的な疲れやすさ・冷えが生じます。",
      priorityNutrients: ["ヘム鉄（動物性）", "非ヘム鉄 × ビタミンC", "ビタミンB12・葉酸", "たんぱく質"],
      timing: "肉・魚のヘム鉄を中心に、小松菜や納豆の非ヘム鉄はレモン・キウイ・パプリカと一緒に摂る。",
      ngHabit: "食事中〜直後に濃い緑茶・コーヒーを大量に飲む（タンニンが非ヘム鉄の吸収を阻害しやすい）。",
      foodIds: ["pork-liver", "beef-lean", "asari", "katsuo", "komatsuna", "kiwi"]
    }
  ];

  // ── 8大・抗疲労栄養素ガイド ──
  const ANTI_FATIGUE_NUTRIENTS = [
    {
      num: "01",
      name: "ビタミンB1",
      subtitle: "糖質→エネルギー変換の着火剤",
      role: "ご飯やパンの糖質をATPエネルギーに変える必須補酵素。不足すると糖質が燃えず「だるさ・集中低下」に直結。水溶性で蓄積されないため毎日必要です。",
      foods: "豚ヒレ・豚もも、うなぎ、玄米、枝豆、オートミール、十割そば"
    },
    {
      num: "02",
      name: "イミダゾールジペプチド",
      subtitle: "脳と筋肉の酸化疲労を軽減",
      role: "渡り鳥の胸肉や回遊魚に豊富な抗疲労アミノ酸結合体。筋肉や脳に蓄積する活性酸素を抑え、1日約200mg（鶏むね肉100g目安）の継続摂取が注目されています。",
      foods: "鶏むね肉、鶏ささみ、カツオ、マグロ赤身、鮭"
    },
    {
      num: "03",
      name: "鉄分（ヘム鉄）＆ B12・葉酸",
      subtitle: "全身の細胞に酸素を届ける",
      role: "酸素運搬の要。健康診断で貧血と言われなくても貯蔵鉄が減る「隠れ貧血」は慢性疲労の大きな原因。動物性のヘム鉄は植物性の数倍吸収率が高いのが特徴です。",
      foods: "豚/鶏レバー、牛赤身、カツオ、あさり、小松菜、納豆、高野豆腐"
    },
    {
      num: "04",
      name: "クエン酸 ＆ 酢酸",
      subtitle: "エネルギー回路と血糖安定の鍵",
      role: "細胞内のエネルギー工場（TCA回路）の回転をスムーズにし、さらにミネラルの吸収を促進（キレート作用）。お酢の酢酸は食後血糖値の急上昇も穏やかにします。",
      foods: "レモン、梅干し、グレープフルーツ、キウイ、黒酢・リンゴ酢、トマト"
    },
    {
      num: "05",
      name: "マグネシウム",
      subtitle: "300以上の代謝酵素と神経弛緩",
      role: "体内でATPエネルギーを使うすべての場面に必須。ストレスで尿中排泄が増えやすく、不足するとまぶたの痙攣・こむら返り・イライラ・慢性疲労を招きます。",
      foods: "わかめ・ひじき、納豆・木綿豆腐、アーモンド、くるみ、玄米、ほうれん草"
    },
    {
      num: "06",
      name: "オメガ3脂肪酸（EPA / DHA）",
      subtitle: "慢性炎症を抑え、血流と脳を守る",
      role: "赤血球の柔軟性を高めて末梢血流を改善し、体内の微細な炎症や脳疲労をケア。青魚を食べられない日は、くるみやえごま油・アマニ油（非加熱）で補えます。",
      foods: "サバ、イワシ、鮭、くるみ、えごま油・アマニ油"
    },
    {
      num: "07",
      name: "良質たんぱく質 ＆ トリプトファン",
      subtitle: "身体の修復と睡眠ホルモンの原料",
      role: "筋肉・酵素・免疫細胞の材料であり、血糖値を上げずに満腹感を持続。朝にたんぱく質を摂るとトリプトファンが夜に睡眠ホルモン「メラトニン」へ変換されます。",
      foods: "卵、鶏むね肉、魚介類、ギリシャヨーグルト、納豆、高野豆腐"
    },
    {
      num: "08",
      name: "抗酸化ビタミンACE・ポリフェノール",
      subtitle: "疲労の根本原因「活性酸素」を除去",
      role: "呼吸・運動・ストレス・紫外線で発生する活性酸素は細胞をサビさせ疲労感を生みます。ビタミンA・C・Eに加え、アスタキサンチンやカテキンで多角的に防御します。",
      foods: "ブロッコリー、赤パプリカ、キウイ、アボカド、鮭、ブルーベリー、高カカオチョコ"
    }
  ];

  // ── 疲労回復を高める「最強の食べ合わせ」シナジー ──
  const SYNERGY_PAIRS = [
    {
      pair: "豚ヒレ・豚もも × 玉ねぎ・にんにく・長ねぎ",
      desc: "豚肉のビタミンB1と香味野菜のアリシンが結合して「アリチアミン」になり、吸収率と体内持続時間が大幅にアップ。"
    },
    {
      pair: "小松菜・納豆・ひじき × レモン・キウイ・赤パプリカ",
      desc: "吸収されにくい植物性（非ヘム）鉄にビタミンCとクエン酸を添えることで、鉄分の吸収効率がぐっと高まります。"
    },
    {
      pair: "サバ・イワシ・鮭 × 大根おろし・レモン",
      desc: "良質なEPA/DHAの酸化をビタミンCで守りつつ、大根おろしの消化酵素が胃腸の負担を軽くしてくれます。"
    },
    {
      pair: "もち麦玄米 × めかぶ・納豆・わかめ味噌汁",
      desc: "水溶性食物繊維（β-グルカン×フコイダン×アルギン酸）の三重ガードで食後血糖値カーブを理想的にフラット化。"
    },
    {
      pair: "鶏むね肉 × 梅干し・ブロッコリー",
      desc: "イミダゾールジペプチド×クエン酸×ビタミンCのトリプル抗疲労コンボ。高たんぱく・超低GIで夜食にも優秀です。"
    }
  ];

  // ── 低GI置き換えビフォーアフター比較 (8例) ──
  const SWAP_COMPARISONS = [
    {
      beforeName: "白米（温かいご飯 150g）",
      beforeGi: 77,
      beforeGl: 41,
      afterName: "もち麦ごはん（白米と半々）",
      afterGi: 52,
      afterGl: 25,
      deltaGi: -25,
      reason: "いつものお米に混ぜて炊くだけ。β-グルカンが血糖値スパイクを抑え、午後の眠気を大幅に軽減。"
    },
    {
      beforeName: "食パン（白パン）",
      beforeGi: 75,
      beforeGl: 20,
      afterName: "ライ麦全粒粉パン（サワー種）",
      afterGi: 50,
      afterGl: 14,
      deltaGi: -25,
      reason: "食物繊維と天然発酵の有機酸でGIが25低下。ゆで卵やアボカドを乗せれば午前中ずっと集中力が持続。"
    },
    {
      beforeName: "かけうどん（ゆで1玉）",
      beforeGi: 75,
      beforeGl: 36,
      afterName: "十割そば（ゆで1人前）",
      afterGi: 54,
      afterGl: 23,
      deltaGi: -21,
      reason: "麺類を選ぶならそばへ。ビタミンB1・ルチン・マグネシウムも同時に摂れて疲れにくいランチに。"
    },
    {
      beforeName: "焼き芋（アツアツ）",
      beforeGi: 78,
      beforeGl: 33,
      afterName: "蒸し・冷やし さつまいも",
      afterGi: 54,
      afterGl: 16,
      deltaGi: -24,
      reason: "同じ食材でも調理法と温度でGIが激変！蒸して冷やすとレジスタントスターチが増え腸活にも◎。"
    },
    {
      beforeName: "菓子パン（あんぱん等）",
      beforeGi: 82,
      beforeGl: 45,
      afterName: "オートミール＋無糖ヨーグルト",
      afterGi: 44,
      afterGl: 12,
      deltaGi: -38,
      reason: "朝の菓子パン単体は血糖ジェットコースターの元。オートミールに替えるだけでGL値が約1/4に減少。"
    },
    {
      beforeName: "せんべい（うるち米 2枚）",
      beforeGi: 82,
      beforeGl: 20,
      afterName: "素焼きアーモンド＋高カカオチョコ",
      afterGi: 19,
      afterGl: 2,
      deltaGi: -63,
      reason: "15時の間食を置き換えるだけでGL20→2へ激減！マグネシウム・ビタミンE・ポリフェノールも補給。"
    },
    {
      beforeName: "どら焼き・大福（1個）",
      beforeGi: 76,
      beforeGl: 36,
      afterName: "ギリシャヨーグルト＋ブルーベリー",
      afterGi: 35,
      afterGl: 4,
      deltaGi: -41,
      reason: "甘い満足感を得ながら高たんぱく＆アントシアニン補給。夕方のガス欠や眼精疲労対策にも最適。"
    },
    {
      beforeName: "加糖缶コーヒー・コーラ",
      beforeGi: 63,
      beforeGl: 25,
      afterName: "無調整豆乳 or 無糖緑茶",
      afterGi: 17,
      afterGl: 1,
      deltaGi: -46,
      reason: "液体糖質は最も急激に血糖値を揺さぶります。飲み物を無糖へ変えるだけで1日の疲労感が劇的に軽くなります。"
    }
  ];

  // ── 献立シミュレーター用プリセット (4種) ──
  const MEAL_PRESETS = [
    {
      id: "spike-lunch",
      label: "⚠️ 疲れやすい典型ランチ",
      desc: "ラーメン＋白米＋加糖炭酸（高GL・血糖値スパイク＆ビタミンB不足）",
      foodIds: ["ramen-noodle", "white-rice", "cola-soda"],
      modifiers: { vegFirst: false, vinegar: false, walk: false }
    },
    {
      id: "ideal-teishoku",
      label: "🐟 理想の低GI・抗疲労定食",
      desc: "もち麦ごはん＋サバ＋納豆＋ほうれん草＋わかめ＋キウイ",
      foodIds: ["mochimugi-rice", "saba", "natto", "spinach", "wakame", "kiwi"],
      modifiers: { vegFirst: true, vinegar: false, walk: false }
    },
    {
      id: "konbini-best",
      label: "🏪 平日コンビニ最強セット",
      desc: "冷やご飯おにぎり＋鶏むね肉＋めかぶ酢＋ゆで卵＋無糖緑茶",
      foodIds: ["cold-rice", "chicken-breast", "mozuku-mekabu", "egg", "green-tea"],
      modifiers: { vegFirst: true, vinegar: true, walk: false }
    },
    {
      id: "recovery-dinner",
      label: "💪 残業・運動後リカバリー食",
      desc: "十割そば＋豚ヒレ肉＋玉ねぎ＋ブロッコリー＋梅干し＋くるみ",
      foodIds: ["juwari-soba", "pork-fillet", "onion", "broccoli", "umeboshi", "walnut"],
      modifiers: { vegFirst: true, vinegar: false, walk: true }
    }
  ];

  // ── 栄養＆GI値マスター検定クイズ (20問プールから毎回10問出題) ──
  const QUIZ_QUESTIONS = [
    {
      q: "国際基準（ブドウ糖＝100）において「低GI食品」と定義されるGI値の範囲はどれ？",
      options: ["GI 55以下", "GI 65以下", "GI 70以下", "GI 40以下"],
      answer: 0,
      explain: "国際標準では GI 55以下を「低GI」、56〜69を「中GI」、70以上を「高GI」と分類します。"
    },
    {
      q: "鶏むね肉やカツオに豊富に含まれ、脳や筋肉の酸化ストレスによる疲労を軽減する成分は？",
      options: ["イミダゾールジペプチド", "グルコマンナン", "リコピン", "カテキン"],
      answer: 0,
      explain: "イミダゾールジペプチド（カルノシン・アンセリン）は渡り鳥の胸肉や回遊魚に多く、鶏むね肉100g程度で1日の目安量（約200mg）を補えます。"
    },
    {
      q: "豚肉の豊富な「ビタミンB1」の吸収率と体内持続時間を高める食べ合わせは？",
      options: ["玉ねぎ・にんにく（アリシン）", "白砂糖（ショ糖）", "コーヒー（タンニン）", "マーガリン"],
      answer: 0,
      explain: "玉ねぎ・にんにく・長ねぎに含まれるアリシンがビタミンB1と結合して「アリチアミン」になり、吸収効率と持続性が大幅に高まります。"
    },
    {
      q: "同じ「さつまいも」でも、GI値が大きく高くなる（高GIに近づく）調理法はどれ？",
      options: ["低温でじっくり時間をかけて焼く（焼き芋）", "皮ごと蒸す（蒸し芋）", "蒸したあとに冷蔵庫で冷やす", "軽く茹でてサラダにする"],
      answer: 0,
      explain: "じっくり焼くとアミラーゼ酵素がでんぷんを麦芽糖へ分解しGIが約78まで上がります。蒸し芋（約54）や冷やし芋にすると低GIを保てます。"
    },
    {
      q: "「すいか」はGI値76と高GIですが、普通に1切れ食べても血糖値が急上昇しにくい理由は？",
      options: ["水分が約90%で1食の糖質量が少なく、GL値（グリセミック負荷）が低いから", "すいかに大量の脂質が含まれるから", "すいかの糖質はすべて食物繊維だから", "冷やして食べるから"],
      answer: 0,
      explain: "GIは「糖質50gあたり」の比較値。すいか150gの糖質は約11gしかないためGL値はわずか8（低GL）となります。GIとGLの両方を見るのが大切です。"
    },
    {
      q: "次の麺類のうち、国際基準で最もGI値が低い（低GIに分類される）組み合わせは？",
      options: ["アルデンテのパスタ・十割そば", "かけうどん・そうめん", "もち米のおこわ・切り餅", "焼きそば・ラーメン大盛り"],
      answer: 0,
      explain: "デュラムセモリナのアルデンテパスタ（GI約50）や十割そば（GI約54）は低GI。うどん（約75）やそうめん（約73）より血糖値が安定します。"
    },
    {
      q: "食後の強い眠気やだるさを招く「血糖値スパイク」を和らげる食べ順として最も効果的なのは？",
      options: ["野菜・海藻・たんぱく質を食べてから主食を食べる", "まず白米だけを一気に食べ切る", "甘いジュースを食前に飲んでから食べる", "よく噛まずに5分で食べ終える"],
      answer: 0,
      explain: "食物繊維とたんぱく質を先に摂ることで胃排出速度が緩やかになり、インクレチン分泌も促され、食後の急激な血糖上昇を抑えられます。"
    },
    {
      q: "炊いた白米を「冷やご飯（おにぎり等）」にして食べると温かい白米よりGI値が下がる理由は？",
      options: ["でんぷんの一部が消化されにくいレジスタントスターチに変化するから", "冷めると糖質が蒸発して消えるから", "冷やすとビタミンB1が10倍に増えるから", "冷やすとたんぱく質に変わるから"],
      answer: 0,
      explain: "加熱したでんぷんが冷めると再結晶化してレジスタントスターチ（難消化性でんぷん）が増え、食物繊維に近い働きをしてGIが下がります。"
    },
    {
      q: "小松菜や納豆などに含まれる植物性の鉄分（非ヘム鉄）の吸収率を高める栄養素は？",
      options: ["ビタミンC・クエン酸", "タンニン（濃いお茶）", "カフェイン", "飽和脂肪酸"],
      answer: 0,
      explain: "非ヘム鉄はビタミンCやクエン酸と一緒に摂ると還元されて吸収率が上がります。逆に濃いお茶やコーヒーのタンニンは吸収を妨げやすい点に注意。"
    },
    {
      q: "300種類以上の代謝酵素を助け、細胞がエネルギー（ATP）を使う際に不可欠なミネラルは？",
      options: ["マグネシウム", "ナトリウム", "ヨウ素", "フッ素"],
      answer: 0,
      explain: "マグネシウムはATPの活性化や神経・筋肉のリラックスに不可欠。海藻・大豆製品・ナッツ・玄米などに多く含まれます。"
    },
    {
      q: "15時の間食で「血糖値スパイクを防ぎつつ、抗酸化作用やマグネシウムも補える」最適な組み合わせは？",
      options: ["素焼きアーモンド＋高カカオチョコ（70%以上）", "せんべい＋加糖缶コーヒー", "あんぱん＋スポーツドリンク", "どら焼き＋コーラ"],
      answer: 0,
      explain: "素焼きアーモンド（GI15）と高カカオチョコ（GI23）の組み合わせはGL値が極めて低く、夕方の眠気やエネルギー切れを防ぎます。"
    },
    {
      q: "次のうち、実際に国際GIデータベースで「低GI（GI55以下）」に分類されるパンは？",
      options: ["ライ麦全粒粉パン（サワー種）", "フランスパン（バゲット）", "白い食パン", "メロンパン"],
      answer: 0,
      explain: "サワー種発酵の有機酸と豊富な食物繊維を含む全粒ライ麦パンはGI約50の低GI。バゲットは実は約85と非常に高GIです。"
    },
    {
      q: "鮭（サーモン）の赤い身に含まれる強力な抗酸化色素で、眼精疲労や脳疲労ケアで注目される成分は？",
      options: ["アスタキサンチン", "アントシアニン", "ルチン", "セサミン"],
      answer: 0,
      explain: "アスタキサンチンは脂溶性の強力な抗酸化カロテノイドで、鮭はさらにEPA/DHAやイミダゾールジペプチドも併せ持つ優秀食材です。"
    },
    {
      q: "もち麦やオートミールに豊富に含まれ、次の食事の血糖値まで穏やかにする（セカンドミール効果）水溶性食物繊維は？",
      options: ["β-グルカン", "コラーゲン", "セルロース", "タウリン"],
      answer: 0,
      explain: "大麦（もち麦）やオーツ麦に含まれるβ-グルカンは腸内で粘性を持ち、糖の吸収速度を抑える働きが広く研究されています。"
    },
    {
      q: "食事に「お酢（大さじ1程度）」や「レモン果汁」を取り入れることで期待できる効果は？",
      options: ["食後血糖値の上昇を緩やかにし、エネルギー代謝もサポートする", "食事の糖質をすべてゼロに変える", "ビタミンB1を破壊して眠気を誘う", "たんぱく質の吸収を完全に止める"],
      answer: 0,
      explain: "酢酸やクエン酸は胃からの内容物排出を緩やかにし、食後血糖値スパイクの抑制やTCA回路のサポートに役立ちます。"
    },
    {
      q: "「にんじん」のGI値について、近年の国際GIデータベース（ブドウ糖＝100基準）に基づく正しい説明は？",
      options: ["茹でたにんじんは低GI（約47）かつ低GL（約2）で安心して食べてよい", "にんじんはブドウ糖より高いGI110なので絶対避けるべき", "にんじんは糖質が白米と同じくらい多い", "にんじんはGL値が30を超える高GL食材である"],
      answer: 0,
      explain: "1980年代の初期測定で高めに出た数値が一人歩きしましたが、現在の国際標準では茹でにんじんは低GI（約39〜47）・GLわずか2の安心な野菜です。"
    },
    {
      q: "肉・魚・卵などの「糖質をほぼ含まない食品」のGI値に関する科学的に正しい理解は？",
      options: ["糖質がほぼ0のため血糖値を直接上げず、実質GI・GLともに0に近い", "鶏肉や魚は白米より高いGI90以上になる", "たんぱく質はブドウ糖と同じ速さで血糖を跳ね上げる", "魚はすべて高GL食品である"],
      answer: 0,
      explain: "GIは本来「炭水化物50gを摂取した際の血糖上昇」を測る指標です。糖質ほぼ0の肉・魚・卵は単体で血糖値を直接上昇させません。"
    },
    {
      q: "「朝のたんぱく質摂取」が夜の快眠と翌日の疲れにくさにつながる理由は？",
      options: ["必須アミノ酸トリプトファンが日中にセロトニン、夜に睡眠ホルモン「メラトニン」へ変換されるから", "朝のたんぱく質がそのまま夜まで胃に残るから", "たんぱく質がカフェインに変化するから", "朝に肉を食べると体温が下がり続けるから"],
      answer: 0,
      explain: "卵・大豆・魚・乳製品などのトリプトファンは朝食で摂ると約14〜16時間後にメラトニン合成に使われ、深い睡眠と回復につながります。"
    },
    {
      q: "食後の血糖値スパイクを抑えるために、食後15分〜30分以内に行うと特に効果的な習慣は？",
      options: ["10〜15分ほどの軽いウォーキングや立ち仕事・家事", "すぐに横になって昼寝する", "激しい全力ダッシュを30分行う", "追加で甘いデザートをすぐ食べる"],
      answer: 0,
      explain: "食後の軽い運動は骨格筋での糖の取り込み（インスリン非依存経路）を促し、血糖値のピークを穏やかに抑える効果が高いことが知られています。"
    },
    {
      q: "「GL値（グリセミック負荷）」の正しい計算式はどれ？",
      options: ["GI値 × 1食あたりの利用可能糖質量(g) ÷ 100", "GI値 ＋ カロリー(kcal) × 10", "たんぱく質(g) ÷ GI値 × 100", "GI値 × 食材の水分量(%)"],
      answer: 0,
      explain: "GL値＝GI値 × 1食の糖質量(g) ÷ 100。GL10以下が低GL、11〜19が中GL、20以上が高GLとされ、実際の1食あたりの血糖への負荷を正確に把握できます。"
    }
  ];

  window.FATIGUE_GI_DATA = {
    FOOD_CATEGORIES,
    FOODS_DATA,
    FATIGUE_PROFILES,
    ANTI_FATIGUE_NUTRIENTS,
    SYNERGY_PAIRS,
    SWAP_COMPARISONS,
    MEAL_PRESETS,
    QUIZ_QUESTIONS
  };
})();
