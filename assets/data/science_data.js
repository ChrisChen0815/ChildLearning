/**
 * 自然奇妙星球教材資料庫 (零壓力引導式探索版)
 * 涵蓋：
 * 1. 動物好朋友互動館 (聽叫聲、送回 3D 棲地家園、餵食草食/肉食/雜食)
 * 2. 生命成長時光機 (植物五階段成長 + 蝴蝶完全變態四階段)
 * 3. 四季天氣穿搭秀 (春夏秋冬與晴/雨/雪特效 + 咕嘎穿搭配件互動)
 * 4. 小小生活科學家 (浮與沉小水池實驗 + 環保分類小幫手)
 */

window.SCIENCE_DATA = {
  // 1. 棲地家園定義
  habitats: [
    { id: 'polar', name: '極地冰原', emoji: '❄️', bg: 'linear-gradient(135deg, #dff9fb, #c7ecee)', desc: '白雪皚皚、冰涼涼的南北極冰雪世界！' },
    { id: 'ocean', name: '蔚藍海洋', emoji: '🌊', bg: 'linear-gradient(135deg, #74b9ff, #0984e3)', desc: '寬廣深藍、波光粼粼的大海家園！' },
    { id: 'savanna', name: '黃金草原', emoji: '🌾', bg: 'linear-gradient(135deg, #ffeaa7, #fdcb6e)', desc: '陽光溫暖、一眼望不盡的大草原！' },
    { id: 'forest', name: '翠綠森林', emoji: '🌲', bg: 'linear-gradient(135deg, #a8e6cf, #55efc4)', desc: '大樹林立、竹林青翠的涼爽森林！' }
  ],

  // 2. 動物好朋友資料庫
  animals: [
    {
      id: 'penguin', name: '企鵝', emoji: '🐧', habitat: 'polar',
      dietType: '肉食／愛吃魚', foodId: 'fish', foodName: '新鮮小魚', foodEmoji: '🐟',
      soundType: 'penguin', soundText: '嘎嘎嘎！我是穿著黑西裝的游泳高手！',
      clue: '我住在冷冷的南極冰原，最喜歡跳進冰海抓魚吃！'
    },
    {
      id: 'polarbear', name: '北極熊', emoji: '🐻‍❄️', habitat: 'polar',
      dietType: '肉食動物', foodId: 'fish', foodName: '新鮮小魚', foodEmoji: '🐟',
      soundType: 'lion', soundText: '吼嗚～！我有厚厚的白毛保暖喔！',
      clue: '我住在白雪覆蓋的北極，毛茸茸的都不怕冷！'
    },
    {
      id: 'elephant', name: '大象', emoji: '🐘', habitat: 'savanna',
      dietType: '草食動物', foodId: 'banana', foodName: '香甜水果嫩草', foodEmoji: '🍌',
      soundType: 'elephant', soundText: '叭——嗚！我會用長鼻子噴水洗澡！',
      clue: '我住在寬闊的大草原，最喜歡用長鼻子捲嫩草和香蕉吃！'
    },
    {
      id: 'lion', name: '獅子', emoji: '🦁', habitat: 'savanna',
      dietType: '肉食動物', foodId: 'meat', foodName: '美味肉排', foodEmoji: '🥩',
      soundType: 'lion', soundText: '吼——！我是威風凜凜的草原之王！',
      clue: '我有帥氣的金色鬃毛，住在黃金大草原上！'
    },
    {
      id: 'giraffe', name: '長頸鹿', emoji: '🦒', habitat: 'savanna',
      dietType: '草食動物', foodId: 'leaf', foodName: '高樹嫩葉', foodEmoji: '🌿',
      soundType: 'bird', soundText: '哼嗯～我的脖子好長，可以吃到最高處的葉子！',
      clue: '我是草原上最高的動物，最愛吃大樹頂端的嫩綠樹葉！'
    },
    {
      id: 'dolphin', name: '海豚', emoji: '🐬', habitat: 'ocean',
      dietType: '肉食／愛吃魚', foodId: 'fish', foodName: '新鮮小魚', foodEmoji: '🐟',
      soundType: 'penguin', soundText: '吱吱咿～！我最喜歡在海浪上跳躍轉圈圈！',
      clue: '我住在深藍大海裡，非常聰明又愛和朋友玩水！'
    },
    {
      id: 'panda', name: '大熊貓', emoji: '🐼', habitat: 'forest',
      dietType: '草食動物', foodId: 'bamboo', foodName: '脆脆竹子', foodEmoji: '🎋',
      soundType: 'bird', soundText: '唔嗯～我戴著大大的黑眼圈，最愛咬竹子！',
      clue: '我住在翠綠的森林竹林裡，每天開心地啃著脆竹子！'
    }
  ],

  foods: [
    { id: 'fish', name: '新鮮小魚', emoji: '🐟', type: '肉食／魚類' },
    { id: 'meat', name: '美味肉排', emoji: '🥩', type: '肉食' },
    { id: 'leaf', name: '嫩綠樹葉', emoji: '🌿', type: '草食' },
    { id: 'banana', name: '香甜香蕉', emoji: '🍌', type: '草食／蔬果' },
    { id: 'bamboo', name: '青翠竹子', emoji: '🎋', type: '草食' }
  ],

  // 3. 生命成長時光機 (植物 & 蝴蝶)
  lifeCycles: {
    plant: {
      title: '🌱 蘋果樹成長時光機',
      actionBtn: '💧 澆水 ＋ ☀️ 曬太陽',
      stages: [
        { name: '1. 小種子', emoji: '🌰', desc: '一顆圓滾滾的小種子睡在鬆軟的泥土裡，幫它澆澆水叫醒它吧！' },
        { name: '2. 冒出嫩芽', emoji: '🌱', desc: '哇！種子喝飽水，探出頭長出兩片嫩綠的小芽芽囉！' },
        { name: '3. 長出枝葉', emoji: '🌿', desc: '曬了溫暖的陽光，小芽越長越高，長出好多茂盛的葉子！' },
        { name: '4. 綻放花朵', emoji: '🌸', desc: '好漂亮！枝頭開滿了粉白花朵，吸引小蜜蜂來採花蜜！' },
        { name: '5. 結出紅蘋果', emoji: '🍎', desc: '大豐收！花朵謝了以後，結出又香又甜的紅蘋果囉！' }
      ]
    },
    butterfly: {
      title: '🦋 蝴蝶變身時光機',
      actionBtn: '🍃 餵食嫩葉 ＋ ✨ 陪伴長大',
      stages: [
        { name: '1. 蝴蝶卵', emoji: '🥚', desc: '葉子背面藏著一顆像小珍珠一樣的蝴蝶卵，輕輕守護它吧！' },
        { name: '2. 毛毛蟲', emoji: '🐛', desc: '卡滋卡滋！小小毛毛蟲孵出來了，正大口吃著嫩葉努力長大！' },
        { name: '3. 變成蛹', emoji: '🫛', desc: '吃飽飽的毛毛蟲把自己包進安全的小睡袋裡，安靜地變身中！' },
        { name: '4. 美麗蝴蝶', emoji: '🦋', desc: '哇！翅膀展開了！毛毛蟲破蛹而出，變成在花叢飛舞的美麗蝴蝶！' }
      ]
    }
  },

  // 4. 四季天氣與穿搭秀
  seasons: [
    {
      id: 'spring', name: '春天・粉櫻微風', weather: '溫和微涼', emoji: '🌸',
      particleType: 'sakura',
      voiceText: '春天到了，櫻花飄落微風涼涼的，幫咕嘎選一件舒服的薄外套吧！',
      bestItems: ['jacket', 'cap'],
      hint: '春天微風吹起來有點涼涼的，穿「薄外套」或戴「遮陽帽」最舒服喔！'
    },
    {
      id: 'summer', name: '夏天・熱情太陽', weather: '晴朗炎熱', emoji: '☀️',
      particleType: 'sunshine',
      voiceText: '夏天太陽公公好耀眼！幫咕嘎戴上太陽眼鏡或遮陽帽防曬吧！',
      bestItems: ['sunglasses', 'cap'],
      hint: '夏天太陽好大好熱喔，戴「太陽眼鏡」或「遮陽帽」才能保護眼睛喔！'
    },
    {
      id: 'rainy', name: '午後・滴滴答答雨天', weather: '下大雨', emoji: '🌧️',
      particleType: 'rainy',
      voiceText: '滴滴答答下雨囉！出門前趕快幫咕嘎準備雨傘或雨衣才不會淋濕！',
      bestItems: ['umbrella', 'raincoat'],
      hint: '外面正在下大雨，記得撐「小雨傘」或穿「防雨衣」才不會感冒喔！'
    },
    {
      id: 'winter', name: '冬天・銀白雪花', weather: '下雪好冷', emoji: '❄️',
      particleType: 'snow',
      voiceText: '下雪囉好冷呀！快幫咕嘎圍上暖呼呼的圍巾和毛帽保暖吧！',
      bestItems: ['scarf', 'beanie'],
      hint: '冬天正在下雪冷颼颼的，圍上「暖暖圍巾」或戴「保暖毛帽」最暖和！'
    }
  ],

  outfits: [
    { id: 'sunglasses', name: '太陽眼鏡', emoji: '🕶️' },
    { id: 'cap', name: '遮陽帽', emoji: '👒' },
    { id: 'umbrella', name: '小雨傘', emoji: '☂️' },
    { id: 'raincoat', name: '黃色雨衣', emoji: '🧥' },
    { id: 'scarf', name: '暖暖圍巾', emoji: '🧣' },
    { id: 'beanie', name: '保暖毛帽', emoji: '🧶' },
    { id: 'jacket', name: '舒適薄外套', emoji: '🦺' }
  ],

  // 5. 小小生活科學家：浮與沉小水池
  sinkFloatItems: [
    { id: 'wood', name: '小木塊', emoji: '🪵', floats: true, reason: '木頭裡面有很多微小空氣孔，比水輕，所以會浮在水面上喔！' },
    { id: 'stone', name: '小石頭', emoji: '🪨', floats: false, reason: '石頭結實又重，比同樣大小的水還重，所以會咚一下沉到水底！' },
    { id: 'leaf', name: '綠樹葉', emoji: '🍃', floats: true, reason: '樹葉薄薄輕輕的，可以像小船一樣安穩地浮在水面上！' },
    { id: 'coin', name: '金屬硬幣', emoji: '🪙', floats: false, reason: '硬幣是重重的金屬做的，放進水裡會慢慢沉到池底喔！' },
    { id: 'duck', name: '橡皮小鴨', emoji: '🦆', floats: true, reason: '橡皮小鴨肚子裡面裝滿了空氣，最喜歡浮在水面上陪你洗澡！' },
    { id: 'nail', name: '小鐵釘', emoji: '🔩', floats: false, reason: '鐵釘雖然小小根，但鐵非常重，一下就沉到水底囉！' },
    { id: 'sponge', name: '黃海綿', emoji: '🧽', floats: true, reason: '乾海綿充滿了空氣小洞洞，會輕飄飄地浮在水面上！' }
  ],

  // 6. 小小生活科學家：環保分類小幫手
  recycleBins: [
    { id: 'recycle', name: '資源回收', emoji: '♻️', color: '#1e90ff', desc: '塑膠瓶、紙類、鐵鋁罐、玻璃瓶' },
    { id: 'compost', name: '廚餘回收', emoji: '🥬', color: '#2ed573', desc: '果皮、菜葉、吃不完的食物' },
    { id: 'trash', name: '一般垃圾', emoji: '🗑️', color: '#747d8c', desc: '用過的衛生紙、無法回收的雜物' }
  ],

  recycleItems: [
    { name: '寶特瓶', emoji: '🧴', bin: 'recycle', tip: '喝完洗乾淨的寶特瓶可以回收再做成新衣服或文具喔！' },
    { name: '香蕉皮', emoji: '🍌', bin: 'compost', tip: '果皮屬於廚餘，可以變成大樹最愛的營養堆肥喔！' },
    { name: '舊報紙', emoji: '📰', bin: 'recycle', tip: '紙類可以放進資源回收，保護森林裡的大樹！' },
    { name: '鋁罐飲料', emoji: '🥫', bin: 'recycle', tip: '空鋁罐壓扁後放進資源回收，可以重新熔化再利用！' },
    { name: '蘋果核', emoji: '🍎', bin: 'compost', tip: '吃完剩下的蘋果核是廚餘，投進綠色廚餘桶吧！' },
    { name: '用過的衛生紙', emoji: '🧻', bin: 'trash', tip: '擦過手或鼻涕的衛生紙不能回收，要丟進一般垃圾桶喔！' },
    { name: '空玻璃瓶', emoji: '🍾', bin: 'recycle', tip: '空玻璃瓶小心放進資源回收桶，可以再次做成美麗玻璃！' },
    { name: '吃剩的飯菜', emoji: '🍚', bin: 'compost', tip: '沒吃完的飯菜要投進廚餘回收桶，不要浪費食物喔！' }
  ]
};
