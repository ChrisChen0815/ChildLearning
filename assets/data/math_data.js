/**
 * 數學探險農場教材資料庫 (零壓力引導式探索版)
 * 涵蓋：
 * 1. 快樂採收與比一比 (1~10 基礎 / 1~20 進階唱數與多寡比較)
 * 2. 魔法平衡天平 (數字合成加法與分解體驗)
 * 3. 咕嘎的一天 (整點與半點時鐘操作 + 動物排隊序數)
 * 4. 立體積木工坊 (3D 滾動與堆高特性實驗) 與 規律接龍 (ABAB / AAB / ABC / AABB)
 */

window.MATH_DATA = {
  // 1. 採收水果素材池
  harvestFruits: [
    { name: '紅蘋果', emoji: '🍎', color: '#ff6b81' },
    { name: '香甜橘子', emoji: '🍊', color: '#ffa502' },
    { name: '黃金梨子', emoji: '🍐', color: '#7bed9f' },
    { name: '粉紅水蜜桃', emoji: '🍑', color: '#ff9ff3' },
    { name: '多汁草莓', emoji: '🍓', color: '#ff4757' },
    { name: '紫葡萄', emoji: '🍇', color: '#a55eea' }
  ],

  // 2. 咕嘎的一天（時鐘整點與半點情境）
  clockRoutines: [
    { hour: 7, minute: 0, level: 'basic', title: '起床刷牙洗臉', emoji: '🪥', desc: '早安！長針指著 12、短針指著 7，是早上 7 點整喔！' },
    { hour: 8, minute: 0, level: 'basic', title: '背書包去上學', emoji: '🎒', desc: '早上 8 點整，咕嘎開開心心背著小書包去幼稚園！' },
    { hour: 12, minute: 0, level: 'basic', title: '享用美味午餐', emoji: '🍱', desc: '中午 12 點整，兩根指針一起指著最上面的 12，吃飯時間到！' },
    { hour: 3, minute: 0, level: 'basic', title: '下午點心時間', emoji: '🧁', desc: '下午 3 點整，咕嘎最期待的點心與水果時間！' },
    { hour: 6, minute: 0, level: 'basic', title: '和家人吃晚餐', emoji: '🍛', desc: '傍晚 6 點整，短針指著 6、長針指著 12，全家一起吃晚餐！' },
    { hour: 9, minute: 0, level: 'basic', title: '晚安睡覺覺', emoji: '🌙', desc: '晚上 9 點整，蓋好小被被早睡早起長高高！' },
    // 進階半點挑戰
    { hour: 7, minute: 30, level: 'advanced', title: '吃營養早餐', emoji: '🥞', desc: '7 點半囉！長針走到最下面的 6，短針在 7 和 8 的中間喔！' },
    { hour: 10, minute: 30, level: 'advanced', title: '戶外溜滑梯', emoji: '🛝', desc: '10 點半是大班小朋友最愛的戶外遊戲時間！' },
    { hour: 1, minute: 30, level: 'advanced', title: '午睡起床伸懶腰', emoji: '🧸', desc: '下午 1 點半，睡飽精神好，長針指著 6、短針在 1 和 2 中間！' },
    { hour: 4, minute: 30, level: 'advanced', title: '放學回家囉', emoji: '🚌', desc: '下午 4 點半，跟老師同學揮揮手說再見！' },
    { hour: 8, minute: 30, level: 'advanced', title: '聽睡前故事', emoji: '📖', desc: '晚上 8 點半，咕嘎最愛聽繪本故事準備睡覺！' }
  ],

  // 3. 動物排隊小夥伴
  queueAnimals: [
    { name: '企鵝', emoji: '🐧' },
    { name: '小熊', emoji: '🐻' },
    { name: '白兔', emoji: '🐰' },
    { name: '獅子', emoji: '🦁' },
    { name: '大象', emoji: '🐘' },
    { name: '小狐狸', emoji: '🦊' },
    { name: '無尾熊', emoji: '🐨' },
    { name: '長頸鹿', emoji: '🦒' }
  ],

  // 4. 3D 立體積木工坊資料庫
  shapes3D: [
    {
      id: 'cube',
      name: '正方體',
      enName: 'Cube',
      geometryType: 'BoxGeometry',
      color: 0xff6b81,
      canRoll: false,
      canStack: true,
      rollText: '正方體有 6 個平平的面和尖尖的角，推它不會滾來滾去，會穩穩停住！',
      stackText: '因為上下都是平平的面，正方體最擅長疊高高蓋城堡囉！',
      examples: ['骰子 🎲', '禮物盒 🎁', '方塊積木 🧱']
    },
    {
      id: 'sphere',
      name: '球體',
      enName: 'Sphere',
      geometryType: 'SphereGeometry',
      color: 0x1e90ff,
      canRoll: true,
      canStack: false,
      rollText: '球體全身圓滾滾的沒有角，往任何方向輕輕一推都會快樂地滾動！',
      stackText: '因為球體表面都是彎彎的，把兩顆球疊在一起會咕嚕滑下來喔！',
      examples: ['足球 ⚽', '籃球 🏀', '地球儀 🌍']
    },
    {
      id: 'cylinder',
      name: '圓柱體',
      enName: 'Cylinder',
      geometryType: 'CylinderGeometry',
      color: 0x2ed573,
      canRoll: true,
      canStack: true,
      rollText: '圓柱體躺下來的時候側面圓圓的，可以像滾輪一樣向前滾動喔！',
      stackText: '圓柱體站起來時上下都是平平的圓形，可以穩穩地疊高高！',
      examples: ['飲料罐 🥫', '小鼓 🥁', '水杯 🥤']
    },
    {
      id: 'cone',
      name: '圓錐體',
      enName: 'Cone',
      geometryType: 'ConeGeometry',
      color: 0xffa502,
      canRoll: true,
      canStack: false,
      rollText: '圓錐體躺下來推它，會繞著尖尖的頂點轉圈圈滾動喔！',
      stackText: '因為頭頂尖尖的像生日帽，沒辦法在尖頂上面再疊其他積木喔！',
      examples: ['生日派對帽 🎉', '甜筒冰淇淋 🍦', '交通錐 🚧']
    }
  ],

  // 5. 規律接龍素材庫
  patternPools: {
    basic: [
      { rule: 'ABAB', label: '兩個輪流 (ABAB)', items: ['🍎', '🍌'] },
      { rule: 'ABAB', label: '兩個輪流 (ABAB)', items: ['⭐', '🌙'] },
      { rule: 'ABAB', label: '兩個輪流 (ABAB)', items: ['🐶', '🐱'] },
      { rule: 'ABAB', label: '兩個輪流 (ABAB)', items: ['🚗', '🚌'] }
    ],
    advanced: [
      { rule: 'AAB', label: '兩同換一 (AAB)', items: ['🍓', '🍇'] },
      { rule: 'ABC', label: '三個循環 (ABC)', items: ['🔴', '🟡', '🔵'] },
      { rule: 'ABC', label: '三個循環 (ABC)', items: ['🐧', '🐻', '🐰'] },
      { rule: 'AABB', label: '雙雙輪流 (AABB)', items: ['🌸', '🍀'] }
    ]
  }
};
