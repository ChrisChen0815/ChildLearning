/**
 * 學習激勵、每日簽到轉盤、金幣經濟與咕嘎換裝系統 (Reward, Economy & Wardrobe)
 * 專為大班幼童設計：
 * - 金幣經濟系統 (Coins 🪙)
 * - 每日登入簽到抽獎轉盤 (Daily Lucky Wheel)
 * - 咕嘎衣櫥 (Guga's Closet)：購買更換企鵝裝色彩與趣味頭飾
 * - 勳章與趣味動態貼紙收集
 */

class RewardSystem {
  constructor() {
    this.storageKey = 'wonderkids_guga_adventure_v3';

    // 1. 企鵝布偶裝配色 (6款)
    this.suitsCatalog = {
      suit_default: {
        id: 'suit_default', name: '經典企鵝裝', price: 0, emoji: '🐧',
        color: 0x1b1e26, bellyColor: 0xfcfcfc, metalness: 0.05, roughness: 0.68, sparkles: false,
        desc: '消光深炭黑布料搭配雪白肚皮',
        voice: '最經典的黑色企鵝裝！'
      },
      suit_pink: {
        id: 'suit_pink', name: '草莓粉企鵝裝', price: 80, emoji: '🍓',
        color: 0xff8fab, bellyColor: 0xfff8ef, metalness: 0.04, roughness: 0.65, sparkles: false,
        desc: '馬卡龍粉紅主色搭配奶油白肚皮',
        voice: '粉粉嫩嫩的草莓企鵝裝！'
      },
      suit_sky: {
        id: 'suit_sky', name: '晴空藍企鵝裝', price: 80, emoji: '☁️',
        color: 0x4fc3f7, bellyColor: 0xf5fbff, metalness: 0.04, roughness: 0.64, sparkles: false,
        desc: '清爽天藍色布料搭配雲朵白肚皮',
        voice: '像天空一樣藍的企鵝裝！'
      },
      suit_mint: {
        id: 'suit_mint', name: '薄荷綠企鵝裝', price: 100, emoji: '🌿',
        color: 0x55d8b2, bellyColor: 0xfaf6ec, metalness: 0.04, roughness: 0.65, sparkles: false,
        desc: '柔和薄荷綠搭配淺米白肚皮',
        voice: '清涼可愛的薄荷綠企鵝裝！'
      },
      suit_lavender: {
        id: 'suit_lavender', name: '星空紫企鵝裝', price: 150, emoji: '🌌',
        color: 0x9b82f3, bellyColor: 0xfbf8ff, metalness: 0.12, roughness: 0.55, sparkles: true,
        desc: '夢幻薰衣草紫，表面帶微亮星星點綴',
        voice: '閃閃發亮的星空紫企鵝裝！'
      },
      suit_gold: {
        id: 'suit_gold', name: '黃金榮譽企鵝裝', price: 300, emoji: '🏆',
        color: 0xe6c15a, bellyColor: 0xfff9e2, metalness: 0.45, roughness: 0.28, sparkles: true,
        desc: '帶有溫潤金屬光澤的香檳金',
        voice: '哇！超級閃亮的黃金企鵝裝！'
      }
    };

    // 2. 可愛頭飾與帽子 (6款，掛載於 headGroup)
    this.headCatalog = {
      head_clip: {
        id: 'head_clip', name: '銀色小髮夾', price: 0, emoji: '📎',
        desc: '右側瀏海銀色金屬髮夾',
        voice: '咕嘎最喜歡的銀色髮夾！'
      },
      head_sunflower: {
        id: 'head_sunflower', name: '微笑向日葵', price: 60, emoji: '🌻',
        desc: '黃色花瓣與咖啡色花蕊，走路會微幅搖晃',
        voice: '戴上太陽一樣的向日葵！'
      },
      head_ribbon: {
        id: 'head_ribbon', name: '魔法大蝴蝶結', price: 90, emoji: '🎀',
        desc: '紅色立體圓潤緞帶蝴蝶結',
        voice: '可愛的紅色大蝴蝶結！'
      },
      head_dino: {
        id: 'head_dino', name: '小恐龍頭角', price: 120, emoji: '🦕',
        desc: '兩隻圓潤翠綠色小恐龍角，呼應叢林冒險',
        voice: '變身可愛的小小恐龍！'
      },
      head_goggles: {
        id: 'head_goggles', name: '探險護目鏡', price: 150, emoji: '🥽',
        desc: '橘色鏡框配透明藍色鏡片，戴在兜帽額頭上',
        voice: '戴上護目鏡準備去冒險！'
      },
      head_crown: {
        id: 'head_crown', name: '閃耀小皇冠', price: 220, emoji: '👑',
        desc: '金色五角小皇冠，頂端鑲嵌發光紅寶石',
        voice: '戴上皇冠變成學習小國王！'
      }
    };

    // 3. 科技項圈與背部配件 (5款，掛載於 collarGroup 或背後)
    this.backCatalog = {
      acc_collar: {
        id: 'acc_collar', name: '經典科技項圈', price: 0, emoji: '⚙️',
        desc: '銀色金屬頸環、大扣環與背後紅燈控制盒',
        voice: '帥氣的科技感項圈！'
      },
      acc_heart: {
        id: 'acc_heart', name: '愛心發光頸環', price: 120, emoji: '💖',
        desc: '正面扣環替換為發光粉紅愛心微光',
        voice: '會發光的愛心項圈喔！'
      },
      acc_backpack: {
        id: 'acc_backpack', name: '探險小書包', price: 160, emoji: '🎒',
        desc: '橘黃色圓潤雙肩背包，背在企鵝尾巴上方',
        voice: '背上小書包一起去上學！'
      },
      acc_wings: {
        id: 'acc_wings', name: '彩虹小翅膀', price: 250, emoji: '🦋',
        desc: '背後兩片透明漸層發光小翅膀，跳躍時會拍動',
        voice: '長出彩虹小翅膀飛高高！'
      },
      acc_halo: {
        id: 'acc_halo', name: '星光幸運環', price: 280, emoji: '🌟',
        desc: '頭頂後方緩慢旋轉的 5 顆金色迷你星星圈',
        voice: '好運氣的小星星一直跟著你！'
      }
    };

    // 相容舊名稱別名
    this.accessoriesCatalog = this.headCatalog;

    // 4. 四大遊樂設施雙軌制票價 (單次體驗券 + VIP 永久暢遊鎖，同島原地搭乘)
    this.ridesCatalog = {
      ferris: {
        id: 'ferris', name: '🎡 夢幻摩天輪', singlePrice: 20, vipPrice: 150, duration: 40,
        desc: '搭上彩色圓潤水平座艙緩緩升空，伴隨音樂盒圓舞曲俯瞰整座遊樂園與蔚藍星海！'
      },
      coaster: {
        id: 'coaster', name: '🎢 雲霄飛車', singlePrice: 30, vipPrice: 250, duration: 35,
        desc: '咕嘎跳進黃色領航車頭，體驗爬坡蓄力、極速俯衝與第一／第三人稱視角切換！'
      },
      bumper: {
        id: 'bumper', name: '🚗 碰碰車競技場', singlePrice: 30, vipPrice: 250, duration: 60,
        desc: '60 秒零挫折自由駕駛，撞擊 3 台 AI 萌寵車彈開噴星星、撿取場內閃亮金幣！'
      },
      pirate: {
        id: 'pirate', name: '🏴‍☠️ 海盜船', singlePrice: 25, vipPrice: 200, duration: 40,
        desc: '在西側海岸跟著節奏大手掌幫忙推一把，把海盜船安全推到 55° 高空飛起來！'
      }
    };

    this.state = {
      stars: 0,
      coins: 120, // 開局贈送 120 金幣迎賓禮包，讓小朋友能立刻體驗遊樂設施或衣櫥
      lastCheckInDate: '',
      equippedSuit: 'suit_default',
      equippedHead: 'head_clip',
      equippedBack: 'acc_collar',
      equippedAccessory: 'head_clip',
      ownedSuits: ['suit_default'],
      ownedHeads: ['head_clip'],
      ownedBacks: ['acc_collar'],
      ownedAccessories: ['head_clip'],
      vipRides: [],
      coasterRides: 0,
      completedLessons: {
        zhuyin: 0,
        english: 0,
        math: 0,
        science: 0
      },
      unlockedBadges: [],
      unlockedStickers: ['🐧', '🍎']
    };

    this.allBadges = [
      { id: 'zhuyin_star', title: '注音小博士', icon: '🔤', desc: '認識注音符號與練習發音！', req: { type: 'zhuyin', count: 3 } },
      { id: 'english_star', title: '英語冒險王', icon: '✏️', desc: '完成英文字母筆順臨摹！', req: { type: 'english', count: 3 } },
      { id: 'math_star', title: '數學神算子', icon: '🔢', desc: '完成趣味數數與加減法挑戰！', req: { type: 'math', count: 3 } },
      { id: 'science_star', title: '小小科學家', icon: '🔬', desc: '探索四季天候與植物成長！', req: { type: 'science', count: 3 } },
      { id: 'brave_explorer', title: '勇敢探險家', icon: '🎢', desc: '搭乘雲霄飛車安全回到月台！', req: { type: 'coaster', count: 1 } },
      { id: 'super_hero', title: '全能榮譽學士', icon: '👑', desc: '收集超過 15 顆金色星星！', req: { type: 'stars', count: 15 } }
    ];

    this.allStickers = [
      { id: 's1', emoji: '🐧', name: '咕嘎小企鵝' },
      { id: 's2', emoji: '🍎', name: '香甜紅蘋果' },
      { id: 's3', emoji: '🚀', name: '星際飛船' },
      { id: 's4', emoji: '🌻', name: '向日葵花' },
      { id: 's5', emoji: '🌈', name: '幸運七色彩虹' },
      { id: 's6', emoji: '🎈', name: '歡樂熱氣球' },
      { id: 's7', emoji: '🦕', name: '友善小雷龍' },
      { id: 's8', emoji: '🍦', name: '草莓冰淇淋' },
      { id: 's9', emoji: '🐬', name: '海豚跳跳' },
      { id: 's10', emoji: '🦁', name: '草原獅子王' }
    ];

    this.load();
  }

  load() {
    try {
      const data = localStorage.getItem(this.storageKey);
      if (data) {
        this.state = Object.assign(this.state, JSON.parse(data));
      }
    } catch (e) {
      console.warn('Failed to load progress from localStorage', e);
    }
  }

  save() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.state));
    } catch (e) {
      console.warn('Failed to save progress to localStorage', e);
    }
  }

  // 增加金幣
  addCoins(amount = 10, triggerSound = true) {
    this.state.coins += amount;
    if (triggerSound && window.soundSystem) {
      window.soundSystem.playCoin();
    }
    this.save();
    this.updateUI();
  }

  // 扣除金幣
  spendCoins(amount) {
    if (this.state.coins >= amount) {
      this.state.coins -= amount;
      this.save();
      this.updateUI();
      return true;
    }
    return false;
  }

  // 增加星星
  addStars(count = 1) {
    this.state.stars += count;
    if (window.soundSystem) window.soundSystem.playStar();
    this.checkBadges();
    this.checkStickers();
    this.save();
    this.updateUI();
  }

  // 記錄科目完成次數 (同時獲得星星與 50 金幣獎勵)
  recordSubjectComplete(subject, bonusCoins = 50) {
    if (this.state.completedLessons[subject] !== undefined) {
      this.state.completedLessons[subject]++;
    }
    this.addStars(1);
    this.addCoins(bonusCoins, true);
  }

  // 檢查今日是否已簽到
  canCheckInToday() {
    const today = new Date().toISOString().slice(0, 10);
    return this.state.lastCheckInDate !== today;
  }

  // 執行簽到領獎
  claimDailyReward(rewardAmount = 30) {
    const today = new Date().toISOString().slice(0, 10);
    this.state.lastCheckInDate = today;
    this.addCoins(rewardAmount, true);
    this.save();
  }

  // 通用衣櫥查詢 / 購買 / 穿戴 (suit | head | back)
  getCatalog(category) {
    if (category === 'suit') return this.suitsCatalog;
    if (category === 'head') return this.headCatalog;
    if (category === 'back') return this.backCatalog;
    return {};
  }

  isItemOwned(category, itemId) {
    if (category === 'suit') return this.state.ownedSuits.includes(itemId);
    if (category === 'head') return this.state.ownedHeads.includes(itemId);
    if (category === 'back') return this.state.ownedBacks.includes(itemId);
    return false;
  }

  buyAndEquipItem(category, itemId) {
    const catalog = this.getCatalog(category);
    const item = catalog[itemId];
    if (!item) return { ok: false, reason: 'not_found' };

    if (!this.isItemOwned(category, itemId)) {
      if (!this.spendCoins(item.price)) {
        return { ok: false, reason: 'insufficient_coins', need: item.price };
      }
      if (category === 'suit') this.state.ownedSuits.push(itemId);
      else if (category === 'head') this.state.ownedHeads.push(itemId);
      else if (category === 'back') this.state.ownedBacks.push(itemId);
    }

    if (category === 'suit') this.state.equippedSuit = itemId;
    else if (category === 'head') {
      this.state.equippedHead = itemId;
      this.state.equippedAccessory = itemId;
    } else if (category === 'back') this.state.equippedBack = itemId;

    this.save();
    this.syncGugaAppearance();
    return { ok: true, item };
  }

  syncGugaAppearance() {
    if (window.scene3D && window.scene3D.guga) {
      window.scene3D.guga.updateAppearance(
        this.state.equippedSuit,
        this.state.equippedHead,
        this.state.equippedBack
      );
    }
  }

  // 雙軌制遊樂設施 VIP 暢遊鎖
  isRideVip(rideId) {
    return Array.isArray(this.state.vipRides) && this.state.vipRides.includes(rideId);
  }

  unlockVipRide(rideId) {
    const ride = this.ridesCatalog[rideId];
    if (!ride) return false;
    if (this.isRideVip(rideId)) return true;
    if (this.spendCoins(ride.vipPrice)) {
      if (!Array.isArray(this.state.vipRides)) this.state.vipRides = [];
      this.state.vipRides.push(rideId);
      this.save();
      return true;
    }
    return false;
  }

  recordCoasterComplete() {
    this.state.coasterRides = (this.state.coasterRides || 0) + 1;
    this.checkBadges();
    this.save();
  }

  // 相容舊 API
  buySuit(suitId) { return this.buyAndEquipItem('suit', suitId).ok; }
  equipSuit(suitId) { return this.buyAndEquipItem('suit', suitId).ok; }
  buyAccessory(accId) { return this.buyAndEquipItem('head', accId).ok; }
  equipAccessory(accId) { return this.buyAndEquipItem('head', accId).ok; }

  checkBadges() {
    this.allBadges.forEach(b => {
      if (!this.state.unlockedBadges.includes(b.id)) {
        let earned = false;
        if (b.req.type === 'stars' && this.state.stars >= b.req.count) {
          earned = true;
        } else if (b.req.type === 'coaster' && (this.state.coasterRides || 0) >= b.req.count) {
          earned = true;
        } else if (this.state.completedLessons[b.req.type] >= b.req.count) {
          earned = true;
        }

        if (earned) {
          this.state.unlockedBadges.push(b.id);
          this.showBadgePopup(b);
        }
      }
    });
  }

  checkStickers() {
    const totalStickersToUnlock = Math.min(this.allStickers.length, 2 + Math.floor(this.state.stars / 2));
    for (let i = 0; i < totalStickersToUnlock; i++) {
      const item = this.allStickers[i];
      if (!this.state.unlockedStickers.includes(item.emoji)) {
        this.state.unlockedStickers.push(item.emoji);
      }
    }
  }

  showBadgePopup(badge) {
    if (window.soundSystem) {
      window.soundSystem.playSuccess();
      window.soundSystem.speak(`恭喜獲得榮譽勳章：${badge.title}！太了不起了！`);
    }
    if (window.confetti) {
      window.confetti({ particleCount: 100, spread: 100, origin: { y: 0.5 } });
    }

    const popup = document.createElement('div');
    popup.className = 'badge-congrats-modal';
    popup.innerHTML = `
      <div class="badge-congrats-card">
        <div class="badge-icon-huge">${badge.icon}</div>
        <h2>🎖️ 恭喜獲得榮譽勳章！</h2>
        <h3>${badge.title}</h3>
        <p>${badge.desc}</p>
        <button class="kid-btn kid-btn-primary" id="btn-close-badge">好棒喔！收下勳章 ✨</button>
      </div>
    `;
    document.body.appendChild(popup);
    document.getElementById('btn-close-badge').onclick = () => {
      popup.remove();
    };
  }

  updateUI() {
    const starEl = document.getElementById('top-star-count');
    if (starEl) starEl.innerText = this.state.stars;

    const coinEl = document.getElementById('top-coin-count');
    if (coinEl) coinEl.innerText = this.state.coins;
  }

  reset() {
    this.state = {
      stars: 0,
      coins: 120,
      lastCheckInDate: '',
      equippedSuit: 'suit_default',
      equippedHead: 'head_clip',
      equippedBack: 'acc_collar',
      equippedAccessory: 'head_clip',
      ownedSuits: ['suit_default'],
      ownedHeads: ['head_clip'],
      ownedBacks: ['acc_collar'],
      ownedAccessories: ['head_clip'],
      vipRides: [],
      coasterRides: 0,
      completedLessons: { zhuyin: 0, english: 0, math: 0, science: 0 },
      unlockedBadges: [],
      unlockedStickers: ['🐧', '🍎']
    };
    this.save();
    this.updateUI();
    this.syncGugaAppearance();
  }
}

window.rewardSystem = new RewardSystem();

// ==========================================
// 🌱 零壓力引導式互動學習引擎 (LearningEngine)
// 實踐「示範 → 探索 → 引導 → 鼓勵」四步驟循環、雙階段難度切換與 5 任務探索獎勵
// ==========================================
class LearningEngine {
  constructor() {
    this.level = 'basic'; // 'basic' (★ 基礎探索) | 'advanced' (★★ 進階挑戰)
    this.progress = { zhuyin: 0, english: 0, math: 0, science: 0 };
    this.roundGoal = 5;
  }

  setLevel(lvl) {
    this.level = (lvl === 'advanced') ? 'advanced' : 'basic';
    if (window.soundSystem) {
      window.soundSystem.playPop();
      window.soundSystem.speak(
        this.level === 'basic'
          ? '已切換為基礎探索模式，一起輕鬆玩中學吧！'
          : '已切換為進階挑戰模式，準備好幼小銜接大冒險囉！'
      );
    }
  }

  isAdvanced() {
    return this.level === 'advanced';
  }

  shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  // 渲染統一的零壓力學習頂部工具列 (雙階段切換 + 5星探索進度 + 4玩法分頁 + 隨機變換)
  renderHeaderHTML(subjectId, title, tabs, activeTab) {
    const prog = this.progress[subjectId] || 0;
    const starsHtml = Array.from({ length: this.roundGoal }, (_, i) =>
      `<span class="explore-star ${i < prog ? 'filled' : ''}">${i < prog ? '⭐' : '☆'}</span>`
    ).join('');

    return `
      <div class="learning-top-bar">
        <div class="learning-top-row">
          <button class="kid-btn kid-btn-back" id="btn-back-to-hub">⬅️ 回島嶼</button>
          <h2 class="learning-subject-title">${title}</h2>

          <div class="difficulty-toggle-group" role="group" aria-label="難度模式切換">
            <button class="diff-pill-btn ${this.level === 'basic' ? 'active' : ''}" data-level="basic" title="適合剛升大班，基礎探索">
              ★ 基礎探索
            </button>
            <button class="diff-pill-btn ${this.level === 'advanced' ? 'active' : ''}" data-level="advanced" title="適合幼小銜接，進階挑戰">
              ★★ 進階挑戰
            </button>
          </div>
        </div>

        <div class="learning-progress-strip">
          <span class="progress-label">🎯 探索任務進度（滿 5 顆領 🪙 30 金幣）：</span>
          <div class="progress-stars-box">${starsHtml}</div>
          <span class="progress-count-badge">${prog} / ${this.roundGoal}</span>
        </div>

        <div class="subject-tabs-row">
          ${tabs.map(t => `
            <button class="sub-tab-btn ${activeTab === t.id ? 'active' : ''}" data-subtab="${t.id}">
              ${t.label}
            </button>
          `).join('')}
          <button class="sub-tab-btn sub-tab-random" id="btn-random-mode" title="隨機變換互動玩法與題目">
            🎲 隨機換玩法
          </button>
        </div>
      </div>
    `;
  }

  // 渲染咕嘎「示範 → 探索 → 引導」親切導師列
  renderCoachHTML(message, demoLabel = '🎬 咕嘎先示範') {
    return `
      <div class="guga-coach-bar">
        <img src="assets/img/guga_head.png" alt="咕嘎老師" class="coach-avatar-img">
        <div class="coach-speech-box" id="coach-speech-text">${message}</div>
        <button class="kid-btn kid-btn-demo" id="btn-coach-demo">${demoLabel}</button>
      </div>
    `;
  }

  updateCoachText(msg) {
    const el = document.getElementById('coach-speech-text');
    if (el) el.innerHTML = msg;
  }

  // 零壓力溫和引導：不扣分、不打紅叉，輕柔音效 + 語音說明 + 正確目標微微發光提示
  gentleHint(message, correctElements = []) {
    if (window.soundSystem) {
      if (window.soundSystem.playSoftKalimba) {
        window.soundSystem.playSoftKalimba(392, 0.45, 0.10);
      } else {
        window.soundSystem.playPop();
      }
      window.soundSystem.speak(message);
    }
    this.updateCoachText(`💡 ${message}`);

    const els = Array.isArray(correctElements) ? correctElements : [correctElements];
    els.forEach((el) => {
      if (!el) return;
      el.classList.remove('glow-hint-pulse');
      void el.offsetWidth;
      el.classList.add('glow-hint-pulse');
    });
  }

  // 完成 1 個互動探索任務 (累計滿 5 個觸發彩帶大慶祝與金幣獎勵)
  completeTask(subjectId, praiseText, onDone) {
    this.progress[subjectId] = (this.progress[subjectId] || 0) + 1;
    const prog = this.progress[subjectId];

    if (window.rewardSystem) {
      window.rewardSystem.addCoins(5, false);
    }
    if (window.scene3D && window.scene3D.guga) {
      window.scene3D.guga.cheer();
    }
    this.updateCoachText(`🌟 ${praiseText}`);

    if (prog >= this.roundGoal) {
      // 滿 5 個互動任務：盛大慶祝並發放 30 金幣！
      this.progress[subjectId] = 0;
      if (window.rewardSystem) {
        window.rewardSystem.recordSubjectComplete(subjectId, 30);
      }
      if (window.soundSystem) {
        window.soundSystem.playSuccess();
        window.soundSystem.speak(`太棒了！${praiseText} 你完成了五個探索任務，獲得三十枚金幣，可以去遊樂園玩囉！`);
      }
      if (window.confetti) {
        window.confetti({ particleCount: 95, spread: 80, origin: { y: 0.6 } });
      }
      this.showRoundCelebration(praiseText, onDone);
    } else {
      if (window.soundSystem) {
        window.soundSystem.playStar ? window.soundSystem.playStar() : window.soundSystem.playSuccess();
        window.soundSystem.speak(praiseText);
      }
      if (window.confetti) {
        window.confetti({ particleCount: 28, spread: 50, origin: { y: 0.7 } });
      }
      if (onDone) setTimeout(onDone, 1250);
    }
  }

  showRoundCelebration(praiseText, onContinue) {
    const old = document.getElementById('round-celebration-toast');
    if (old) old.remove();

    const modal = document.createElement('div');
    modal.id = 'round-celebration-toast';
    modal.className = 'custom-app-modal';
    modal.innerHTML = `
      <div class="modal-card-box celebration-card">
        <img src="assets/img/guga_front.png" alt="咕嘎歡呼" style="width: 110px; margin: 0 auto 8px; display: block;">
        <h2>🎉 探索大成功！</h2>
        <p style="font-size: 1.15rem; color: #57606f; margin: 8px 0;">${praiseText}</p>
        <div class="celebration-reward-pill">🪙 +30 金幣　⭐ +1 星星</div>
        <p style="font-size: 0.95rem; color: #747d8c;">你已經收集了更多金幣，可以繼續探索或去遊樂園玩喔！</p>
        <div style="display: flex; gap: 12px; justify-content: center; margin-top: 16px;">
          <button class="kid-btn kid-btn-primary" id="btn-celeb-continue">✨ 繼續下一輪探索</button>
          <button class="kid-btn kid-btn-warning" id="btn-celeb-park">🎡 去遊樂園玩</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    document.getElementById('btn-celeb-continue').onclick = () => {
      modal.remove();
      if (onContinue) onContinue();
    };
    document.getElementById('btn-celeb-park').onclick = () => {
      modal.remove();
      if (window.app) {
        window.app.navigateTo('hub');
        window.app.sailToIsland('park');
      }
    };
  }
}

window.learningEngine = new LearningEngine();
