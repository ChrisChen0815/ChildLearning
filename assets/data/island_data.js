/**
 * 奇幻星際幼幼學園 3D - 群島世界觀與島嶼註冊資料庫 (Island Registry)
 * 規範各大獨立島嶼：坐標位置、主題色系、3D地標、專屬碼頭與子學習項目
 * 具備高度擴展性，後續新增學科大島只需在此擴充配置！
 */

window.ISLANDS_DATA = {
  // 1. 咕嘎樹屋小島 (起點家園)
  home: {
    id: 'home',
    name: '🏡 咕嘎樹屋小島',
    shortName: '咕嘎的家',
    category: 'home',
    pos: { x: 0, z: 0 },
    radius: 13,
    color: 0x7bed9f,
    dirtColor: 0xc8d6e5,
    themeDesc: '咕嘎最愛的溫馨童話樹屋，有更衣室、簽到轉盤與榮譽獎盃樹洞。',
    dockPos: { x: 0, z: 12 },
    dockAngle: 0,
    subItems: [
      { id: 'closet', name: '👗 咕嘎衣櫥', desc: '換穿企鵝新衣與趣味頭飾' },
      { id: 'wheel', name: '🎁 每日轉盤', desc: '簽到抽取金幣大獎' },
      { id: 'trophy', name: '🏆 榮譽樹屋', desc: '查看收集的勳章與貼紙' }
    ]
  },

  // 2. 國語注音王國大島
  zhuyin: {
    id: 'zhuyin',
    name: '🔤 國語注音王國島',
    shortName: '注音王國',
    category: 'subject',
    pos: { x: -38, z: -25 },
    radius: 17,
    color: 0xff7675,
    dirtColor: 0xd63031,
    themeDesc: '注音符號積木群島，有符號探索村、筆順習字壇與魔法拼音火車！',
    dockPos: { x: -38, z: -10 },
    dockAngle: Math.PI,
    subItems: [
      { id: 'listen', name: '🎈 聽音找朋友', desc: '點氣球聽口訣與生活聯想圖', subTab: 'listen' },
      { id: 'train', name: '🚂 魔法拼音火車', desc: '自由組合聲母、韻母與聲調煙囪', subTab: 'train' },
      { id: 'tones', name: '🎢 聲調雲霄飛車', desc: '沿高低軌道體驗五種聲調變化', subTab: 'tones' },
      { id: 'twins', name: '👯 雙胞胎比一比', desc: '生活詞彙動畫分辨易混淆注音', subTab: 'twins' }
    ]
  },

  // 3. 英語星光學院大島
  english: {
    id: 'english',
    name: '✏️ 英語星光學院島',
    shortName: '英語學院',
    category: 'subject',
    pos: { x: 38, z: -25 },
    radius: 17,
    color: 0x2ed573,
    dirtColor: 0x10ac84,
    themeDesc: '發光的 26 字母星座台、魔法筆順書房與 Phonics 捉迷藏！',
    dockPos: { x: 38, z: -10 },
    dockAngle: Math.PI,
    subItems: [
      { id: 'twins', name: '👯 大小寫找雙胞胎', desc: '大寫配小寫，特別引導 b/d 與 p/q', subTab: 'twins' },
      { id: 'phonics', name: '🎁 Phonics 魔法盒', desc: '聽自然發音口訣找出開頭同音寶物', subTab: 'phonics' },
      { id: 'train', name: '🚂 字母小火車接龍', desc: '觀察車廂順序幫空位找字母夥伴', subTab: 'train' },
      { id: 'tracing', name: '✍️ 雙模式筆順畫板', desc: '數字順序引導與無數字自由臨摹', subTab: 'tracing' }
    ]
  },

  // 4. 數學探險農場大島
  math: {
    id: 'math',
    name: '🔢 數學探險農場島',
    shortName: '數學農場',
    category: 'subject',
    pos: { x: -38, z: 32 },
    radius: 17,
    color: 0xffa502,
    dirtColor: 0xe67e22,
    themeDesc: '金黃果園與風車磨坊，學習數數摘果實、天秤加減法與 3D 幾何！',
    dockPos: { x: -38, z: 17 },
    dockAngle: 0,
    subItems: [
      { id: 'harvest', name: '🍎 快樂採收比一比', desc: '邊摘果實邊唱數，比較誰多誰少', subTab: 'harvest' },
      { id: 'balance', name: '⚖️ 魔法平衡天平', desc: '動手體驗數字合成與分解平衡', subTab: 'balance' },
      { id: 'clock', name: '⏰ 咕嘎的一天', desc: '撥動時鐘認整點半點與動物排隊', subTab: 'clock' },
      { id: 'shapes', name: '🎲 立體積木與規律', desc: '3D 滾動堆高實驗與規律接龍', subTab: 'shapes' }
    ]
  },

  // 5. 自然奇妙星球大島 (3D 奇幻動物園大島 - zoo.glb)
  science: {
    id: 'science',
    name: '🦁 自然奇妙動物園島',
    shortName: '自然動物園',
    category: 'subject',
    pos: { x: 52, z: 42 },
    radius: 32,
    color: 0x1e90ff,
    dirtColor: 0x0984e3,
    themeDesc: '超人氣 3D 動物園大島！有猛瑪象草原、斑馬館、生態池塘與四季天候探索！',
    dockPos: { x: 52, z: 12 },
    dockAngle: 0,
    subItems: [
      { id: 'animals', name: '🐾 動物好朋友互動館', desc: '聽叫聲、送回3D棲地、餵食互動', subTab: 'animals' },
      { id: 'lifecycle', name: '🦋 生命成長時光機', desc: '見證植物發芽開花與蝴蝶變身', subTab: 'lifecycle' },
      { id: 'seasons', name: '🌦️ 四季天氣穿搭秀', desc: '切換四季天氣幫咕嘎搭配衣服', subTab: 'seasons' },
      { id: 'scientist', name: '🔬 小小生活科學家', desc: '浮與沉小水池與環保分類投籃', subTab: 'scientist' }
    ]
  },

  // 6. 奇幻星光遊樂園大島 (巨型環島雲霄飛車 + 四座設施同島實景呈現、原地搭乘互動)
  park: {
    id: 'park',
    name: '🎡 奇幻星光遊樂園島',
    shortName: '星光遊樂園',
    category: 'amusement',
    pos: { x: 0, z: -96 },
    radius: 49,
    color: 0xa55eea,
    dirtColor: 0x8854d0,
    themeDesc: '超大型星光遊樂園島！巨型 360° 迴旋雲霄飛車、夢幻摩天輪、碰碰車與海盜船同島實景原地搭乘！',
    dockPos: { x: 0, z: -50 },
    dockAngle: Math.PI,
    subItems: [
      { id: 'ferris', name: '🎡 夢幻摩天輪', desc: '北側高空彩色水平座艙・俯瞰整座群島與星海', rideId: 'ferris' },
      { id: 'coaster', name: '🎢 雲霄飛車', desc: '東側巨型 360° 迴旋軌道俯衝・支援第一／第三人稱視角', rideId: 'coaster' },
      { id: 'bumper', name: '🚗 碰碰車競技場', desc: '南側霓虹圓盤・操控撞擊 AI 萌寵車撿金幣', rideId: 'bumper' },
      { id: 'pirate', name: '🏴‍☠️ 海盜船', desc: '西側靠海大型鐘擺・節奏推一把盪上高空', rideId: 'pirate' }
    ]
  }
};
