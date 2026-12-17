/**
 * 🔬 自然奇妙星球模組 (零壓力引導式互動探索版)
 * 四大多元玩法：
 * A. 動物好朋友互動館 (animals) — 聽叫聲配對、送回棲地家園、餵食草食/肉食
 * B. 生命成長時光機 (lifecycle) — 植物成長五階段 + 蝴蝶變身四階段
 * C. 四季天氣穿搭秀 (seasons) — 切換四季晴雨雪 3D 特效 + 幫咕嘎穿搭衣服配件
 * D. 小小生活科學家 (scientist) — 浮與沉小水池實驗 + 環保分類小幫手
 */

class ScienceModule {
  constructor(app) {
    this.app = app;
    this.currentSubTab = 'animals';
    this.tabs = [
      { id: 'animals', label: '🐾 動物好朋友' },
      { id: 'lifecycle', label: '🦋 生命成長機' },
      { id: 'seasons', label: '🌦️ 四季穿搭秀' },
      { id: 'scientist', label: '🔬 生活科學家' }
    ];
    this.animalPlayMode = 'habitat'; // 'sound' | 'habitat' | 'feed'
    this.lifecycleType = 'plant';    // 'plant' | 'butterfly'
    this.lifecycleStage = 0;
    this.seasonIdx = 0;
    this.scientistSubMode = 'sinkfloat'; // 'sinkfloat' | 'recycle'
  }

  render(container) {
    this.container = container;
    if (!this.tabs.some(t => t.id === this.currentSubTab)) {
      this.currentSubTab = 'animals';
    }

    if (this.currentSubTab !== 'seasons' && window.scene3D) {
      window.scene3D.setWeatherEffect('none');
    }

    const le = window.learningEngine;
    container.innerHTML = `
      <div class="subject-module-wrapper science-theme">
        ${le.renderHeaderHTML('science', '🔬 自然奇妙星球', this.tabs, this.currentSubTab)}
        <div id="science-stage-body" class="learning-stage-body"></div>
      </div>
    `;

    this.bindHeaderEvents();
    this.renderCurrentMode();
  }

  bindHeaderEvents() {
    const le = window.learningEngine;
    document.getElementById('btn-back-to-hub').onclick = () => {
      if (window.soundSystem) window.soundSystem.playPop();
      if (window.scene3D) window.scene3D.setWeatherEffect('none');
      this.app.navigateTo('hub');
    };

    document.querySelectorAll('.diff-pill-btn').forEach(btn => {
      btn.onclick = () => {
        le.setLevel(btn.dataset.level);
        this.render(this.container);
      };
    });

    document.querySelectorAll('.sub-tab-btn[data-subtab]').forEach(btn => {
      btn.onclick = () => {
        if (window.soundSystem) window.soundSystem.playPop();
        this.currentSubTab = btn.dataset.subtab;
        this.render(this.container);
      };
    });

    const rndBtn = document.getElementById('btn-random-mode');
    if (rndBtn) {
      rndBtn.onclick = () => {
        if (window.soundSystem) window.soundSystem.playPop();
        const others = this.tabs.filter(t => t.id !== this.currentSubTab);
        this.currentSubTab = le.pickRandom(others).id;
        this.render(this.container);
      };
    }
  }

  renderCurrentMode() {
    const body = document.getElementById('science-stage-body');
    if (!body) return;
    if (this.currentSubTab === 'animals') this.renderAnimalsMode(body);
    else if (this.currentSubTab === 'lifecycle') this.renderLifecycleMode(body);
    else if (this.currentSubTab === 'seasons') this.renderSeasonsMode(body);
    else if (this.currentSubTab === 'scientist') this.renderScientistMode(body);
  }

  // ==========================================
  // 玩法 A：🐾 動物好朋友互動館 (聽叫聲 / 送回棲地 / 餵食互動)
  // ==========================================
  renderAnimalsMode(body) {
    const le = window.learningEngine;
    const animals = window.SCIENCE_DATA.animals || [];
    const habitats = window.SCIENCE_DATA.habitats || [];
    const foods = window.SCIENCE_DATA.foods || [];
    const target = le.pickRandom(animals);

    body.innerHTML = `
      <div class="mini-mode-switcher">
        <button class="kid-btn kid-btn-mini ${this.animalPlayMode === 'sound' ? 'active-pill' : ''}" data-amode="sound">🔊 聽叫聲配對</button>
        <button class="kid-btn kid-btn-mini ${this.animalPlayMode === 'habitat' ? 'active-pill' : ''}" data-amode="habitat">🌍 送回棲地家園</button>
        <button class="kid-btn kid-btn-mini ${this.animalPlayMode === 'feed' ? 'active-pill' : ''}" data-amode="feed">🍎 餵牠吃食物</button>
      </div>
      <div id="animal-play-stage"></div>
    `;

    body.querySelectorAll('[data-amode]').forEach(btn => {
      btn.onclick = () => {
        if (window.soundSystem) window.soundSystem.playPop();
        this.animalPlayMode = btn.dataset.amode;
        this.renderCurrentMode();
      };
    });

    const stage = document.getElementById('animal-play-stage');

    if (this.animalPlayMode === 'sound') {
      const choices = le.shuffle([target, ...le.shuffle(animals.filter(a => a.id !== target.id)).slice(0, 3)]);
      stage.innerHTML = `
        ${le.renderCoachHTML(`仔細聽聽看是哪隻動物好朋友在叫呢？點點看牠的卡片！`, '🔊 再聽一次叫聲')}
        <div class="sound-clue-box">
          <div class="sound-clue-quote">「${target.soundText}」</div>
          <div class="sound-clue-sub">💡 小線索：${target.clue}</div>
        </div>
        <div class="animal-choices-grid">
          ${choices.map(a => `
            <button class="animal-choice-card" data-aid="${a.id}">
              <div class="animal-card-emoji">${a.emoji}</div>
              <div class="animal-card-name">${a.name}</div>
            </button>
          `).join('')}
        </div>
      `;

      const playClue = () => {
        if (window.soundSystem) {
          if (window.soundSystem.playAnimalSound) window.soundSystem.playAnimalSound(target.soundType);
          setTimeout(() => window.soundSystem.speak(`${target.soundText} ${target.clue}`), 450);
        }
      };
      document.getElementById('btn-coach-demo').onclick = playClue;
      setTimeout(playClue, 250);

      stage.querySelectorAll('.animal-choice-card').forEach(card => {
        card.onclick = () => {
          if (card.dataset.aid === target.id) {
            card.classList.add('pop-celebrate');
            le.completeTask('science', `答對了！就是可愛的${target.name}（${target.dietType}）！`, () => this.render(this.container));
          } else {
            const targetEl = stage.querySelector(`.animal-choice-card[data-aid="${target.id}"]`);
            le.gentleHint(`再聽聽看小線索喔：${target.clue}`, targetEl);
          }
        };
      });

    } else if (this.animalPlayMode === 'habitat') {
      const targetHab = habitats.find(h => h.id === target.habitat);
      stage.innerHTML = `
        ${le.renderCoachHTML(`小動物迷路囉！請幫<strong>${target.emoji} ${target.name}</strong>找到溫暖的家園吧！`, '🎬 咕嘎提示家園')}
        <div class="animal-spotlight-card">
          <div class="spotlight-emoji">${target.emoji}</div>
          <div class="spotlight-info">
            <h3>${target.name}</h3>
            <p>${target.clue}</p>
          </div>
        </div>
        <div class="habitat-grid">
          ${habitats.map(h => `
            <button class="habitat-home-card" data-hid="${h.id}" style="background: ${h.bg};">
              <div class="hab-emoji">${h.emoji}</div>
              <div class="hab-name">${h.name}</div>
              <div class="hab-desc">${h.desc}</div>
            </button>
          `).join('')}
        </div>
      `;

      document.getElementById('btn-coach-demo').onclick = () => {
        const targetEl = stage.querySelector(`.habitat-home-card[data-hid="${target.habitat}"]`);
        le.gentleHint(`${target.name}喜歡住在${targetHab.name}喔！${targetHab.desc}`, targetEl);
      };

      stage.querySelectorAll('.habitat-home-card').forEach(card => {
        card.onclick = () => {
          if (card.dataset.hid === target.habitat) {
            card.classList.add('pop-celebrate');
            le.completeTask('science', `太棒了！你安全把${target.name}送回${targetHab.name}囉！`, () => this.render(this.container));
          } else {
            const targetEl = stage.querySelector(`.habitat-home-card[data-hid="${target.habitat}"]`);
            le.gentleHint(`這裡不是${target.name}的家喔！想想看：${target.clue}`, targetEl);
          }
        };
      });

    } else {
      // 餵食互動 (認識草食/肉食)
      const foodOptions = le.shuffle([
        foods.find(f => f.id === target.foodId),
        ...le.shuffle(foods.filter(f => f.id !== target.foodId)).slice(0, 3)
      ].filter(Boolean));

      stage.innerHTML = `
        ${le.renderCoachHTML(`${target.emoji} ${target.name}肚子咕嚕咕嚕叫了！牠是<strong>「${target.dietType}」</strong>，請餵牠吃最愛的食物吧！`, '🎬 咕嘎介紹食性')}
        <div class="animal-spotlight-card">
          <div class="spotlight-emoji">${target.emoji}</div>
          <div class="spotlight-info">
            <h3>${target.name}（${target.dietType}）</h3>
            <p>請點選下方食物餵給${target.name}吃！</p>
          </div>
        </div>
        <div class="food-choices-row">
          ${foodOptions.map(f => `
            <button class="food-tray-card" data-fid="${f.id}">
              <div class="food-emoji">${f.emoji}</div>
              <div class="food-name">${f.name}</div>
              <div class="food-type-tag">${f.type}</div>
            </button>
          `).join('')}
        </div>
      `;

      document.getElementById('btn-coach-demo').onclick = () => {
        const targetEl = stage.querySelector(`.food-tray-card[data-fid="${target.foodId}"]`);
        le.gentleHint(`${target.name}是${target.dietType}，最愛吃${target.foodName}喔！`, targetEl);
      };

      stage.querySelectorAll('.food-tray-card').forEach(card => {
        card.onclick = () => {
          if (card.dataset.fid === target.foodId) {
            card.classList.add('pop-celebrate');
            le.completeTask('science', `啊姆啊姆！${target.name}吃到最愛的${target.foodName}，好開心喔！`, () => this.render(this.container));
          } else {
            const targetEl = stage.querySelector(`.food-tray-card[data-fid="${target.foodId}"]`);
            le.gentleHint(`${target.name}搖搖頭說不習慣吃這個喔！牠是${target.dietType}，試著餵牠${target.foodName}吧！`, targetEl);
          }
        };
      });
    }
  }

  // ==========================================
  // 玩法 B：🦋 生命成長時光機 (植物 & 蝴蝶完整成長演變)
  // ==========================================
  renderLifecycleMode(body) {
    const le = window.learningEngine;
    const cycle = window.SCIENCE_DATA.lifeCycles[this.lifecycleType];
    const stages = cycle.stages;
    const curStage = stages[this.lifecycleStage] || stages[0];
    const isFinal = this.lifecycleStage === stages.length - 1;

    body.innerHTML = `
      <div class="mini-mode-switcher">
        <button class="kid-btn kid-btn-mini ${this.lifecycleType === 'plant' ? 'active-pill' : ''}" id="btn-lc-plant">🌱 植物成長記</button>
        <button class="kid-btn kid-btn-mini ${this.lifecycleType === 'butterfly' ? 'active-pill' : ''}" id="btn-lc-butterfly">🦋 蝴蝶變身記</button>
      </div>

      ${le.renderCoachHTML(curStage.desc, '🔊 聽咕嘎說故事')}

      <div class="lifecycle-stage-card">
        <div class="lifecycle-timeline">
          ${stages.map((st, idx) => `
            <div class="lc-step-pill ${idx <= this.lifecycleStage ? 'reached' : ''} ${idx === this.lifecycleStage ? 'current' : ''}">
              <span>${st.emoji}</span>
              <small>${st.name}</small>
            </div>
          `).join('')}
        </div>

        <div class="lifecycle-hero-display">
          <div class="lc-big-emoji">${curStage.emoji}</div>
          <h3 class="lc-stage-title">${curStage.name}</h3>
        </div>

        <div class="lifecycle-actions">
          ${!isFinal
            ? `<button class="kid-btn kid-btn-primary" id="btn-lc-grow">${cycle.actionBtn} ➡️ 長大下一步！</button>`
            : `<button class="kid-btn kid-btn-action" id="btn-lc-restart">✨ 成長大成功！再種／養一次</button>`
          }
        </div>
      </div>
    `;

    document.getElementById('btn-lc-plant').onclick = () => {
      this.lifecycleType = 'plant';
      this.lifecycleStage = 0;
      this.renderCurrentMode();
    };
    document.getElementById('btn-lc-butterfly').onclick = () => {
      this.lifecycleType = 'butterfly';
      this.lifecycleStage = 0;
      this.renderCurrentMode();
    };
    document.getElementById('btn-coach-demo').onclick = () => {
      if (window.soundSystem) window.soundSystem.speak(curStage.desc);
    };

    const growBtn = document.getElementById('btn-lc-grow');
    if (growBtn) {
      growBtn.onclick = () => {
        if (window.soundSystem) window.soundSystem.playPop();
        if (window.scene3D && this.lifecycleType === 'plant') {
          window.scene3D.setWeatherEffect('water');
          setTimeout(() => window.scene3D.setWeatherEffect('none'), 1400);
        }
        this.lifecycleStage++;
        const nextStage = stages[this.lifecycleStage];
        if (this.lifecycleStage === stages.length - 1) {
          le.completeTask('science', `哇！${nextStage.desc}`, () => this.renderCurrentMode());
        } else {
          if (window.soundSystem) window.soundSystem.speak(nextStage.desc);
          this.renderCurrentMode();
        }
      };
    }

    const restartBtn = document.getElementById('btn-lc-restart');
    if (restartBtn) {
      restartBtn.onclick = () => {
        this.lifecycleStage = 0;
        this.renderCurrentMode();
      };
    }
  }

  // ==========================================
  // 玩法 C：🌦️ 四季天氣穿搭秀 (3D 天氣特效 + 咕嘎穿搭互動)
  // ==========================================
  renderSeasonsMode(body) {
    const le = window.learningEngine;
    const seasons = window.SCIENCE_DATA.seasons || [];
    const outfits = window.SCIENCE_DATA.outfits || [];
    const cur = seasons[this.seasonIdx] || seasons[0];

    if (window.scene3D) {
      window.scene3D.setWeatherEffect(cur.particleType);
    }

    body.innerHTML = `
      ${le.renderCoachHTML(cur.voiceText, '🎬 咕嘎穿搭小提示')}

      <div class="seasons-wardrobe-stage">
        <div class="season-tabs-row">
          ${seasons.map((s, idx) => `
            <button class="kid-btn kid-btn-nav ${idx === this.seasonIdx ? 'active-pill' : ''}" data-sidx="${idx}">
              ${s.emoji} ${s.name}
            </button>
          `).join('')}
        </div>

        <div class="guga-dressup-preview">
          <img src="assets/img/guga_front.png" alt="咕嘎穿搭" class="dressup-guga-img">
          <div class="dressup-weather-badge">${cur.emoji} 目前天氣：${cur.weather}</div>
          <div class="dressup-worn-slot" id="worn-accessory-slot">❓ 幫咕嘎挑一件合適配件</div>
        </div>

        <div class="outfit-picker-grid">
          ${outfits.map(o => `
            <button class="outfit-item-btn" data-oid="${o.id}">
              <span class="outfit-emoji">${o.emoji}</span>
              <span class="outfit-name">${o.name}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;

    document.getElementById('btn-coach-demo').onclick = () => {
      const targetEl = body.querySelector(`.outfit-item-btn[data-oid="${cur.bestItems[0]}"]`);
      le.gentleHint(cur.hint, targetEl);
    };

    body.querySelectorAll('[data-sidx]').forEach(btn => {
      btn.onclick = () => {
        if (window.soundSystem) window.soundSystem.playPop();
        this.seasonIdx = Number(btn.dataset.sidx);
        this.renderCurrentMode();
      };
    });

    body.querySelectorAll('.outfit-item-btn').forEach(btn => {
      btn.onclick = () => {
        const oid = btn.dataset.oid;
        const item = outfits.find(o => o.id === oid);
        const wornSlot = document.getElementById('worn-accessory-slot');
        if (wornSlot) wornSlot.innerHTML = `✨ 咕嘎戴上了：${item.emoji} ${item.name}`;

        if (cur.bestItems.includes(oid)) {
          btn.classList.add('pop-celebrate');
          le.completeTask(
            'science',
            `好適合喔！${cur.name}搭配${item.name}最棒了！`,
            () => {
              this.seasonIdx = (this.seasonIdx + 1) % seasons.length;
              this.renderCurrentMode();
            }
          );
        } else {
          const targetEl = body.querySelector(`.outfit-item-btn[data-oid="${cur.bestItems[0]}"]`);
          le.gentleHint(`哈哈，${cur.weather}穿戴${item.name}好像有點奇怪喔！${cur.hint}`, targetEl);
        }
      };
    });
  }

  // ==========================================
  // 玩法 D：🔬 小小生活科學家 (浮與沉小水池 + 環保分類小幫手)
  // ==========================================
  renderScientistMode(body) {
    const isRecycle = this.scientistSubMode === 'recycle';

    body.innerHTML = `
      <div class="mini-mode-switcher">
        <button class="kid-btn kid-btn-mini ${!isRecycle ? 'active-pill' : ''}" id="btn-sci-sink">🌊 浮與沉小水池</button>
        <button class="kid-btn kid-btn-mini ${isRecycle ? 'active-pill' : ''}" id="btn-sci-recycle">♻️ 環保分類小幫手</button>
      </div>
      <div id="scientist-inner-stage"></div>
    `;

    document.getElementById('btn-sci-sink').onclick = () => {
      this.scientistSubMode = 'sinkfloat';
      this.renderCurrentMode();
    };
    document.getElementById('btn-sci-recycle').onclick = () => {
      this.scientistSubMode = 'recycle';
      this.renderCurrentMode();
    };

    const inner = document.getElementById('scientist-inner-stage');
    if (isRecycle) this.renderRecycleGame(inner);
    else this.renderSinkFloatLab(inner);
  }

  renderSinkFloatLab(inner) {
    const le = window.learningEngine;
    const item = le.pickRandom(window.SCIENCE_DATA.sinkFloatItems || []);

    inner.innerHTML = `
      ${le.renderCoachHTML(
        `科學實驗時間！把<strong>「${item.emoji} ${item.name}」</strong>放進水池裡，你猜它會<strong>浮在水面上</strong>還是<strong>沉到水底</strong>呢？`,
        '🎬 咕嘎猜猜看'
      )}

      <div class="water-tank-stage">
        <div class="water-tank-glass">
          <div class="water-surface-wave"></div>
          <div class="water-test-object" id="water-test-obj">${item.emoji}</div>
          <div class="water-tank-label" id="water-tank-result">👆 先猜猜看，再看它落入水中的變化！</div>
        </div>

        <div class="sink-float-btns">
          <button class="kid-btn kid-btn-primary" id="btn-guess-float">🎈 會浮在水面上！</button>
          <button class="kid-btn kid-btn-action" id="btn-guess-sink">⚓ 會沉到水底下去！</button>
        </div>
      </div>
    `;

    document.getElementById('btn-coach-demo').onclick = () => {
      const targetBtn = document.getElementById(item.floats ? 'btn-guess-float' : 'btn-guess-sink');
      le.gentleHint(`想想看${item.name}拿在手上輕輕的還是重重的呢？點點看發亮的按鈕做實驗吧！`, targetBtn);
    };

    const runExperiment = (guessedFloat) => {
      const obj = document.getElementById('water-test-obj');
      const res = document.getElementById('water-tank-result');
      if (obj) {
        obj.classList.remove('anim-float', 'anim-sink');
        void obj.offsetWidth;
        obj.classList.add(item.floats ? 'anim-float' : 'anim-sink');
      }
      if (window.soundSystem && window.soundSystem.playWaterWaves) {
        window.soundSystem.playWaterWaves();
      }
      if (res) {
        res.innerHTML = `<strong>${item.floats ? '🎈 浮起來囉！' : '⚓ 咚！沉到水底了！'}</strong> ${item.reason}`;
      }

      if (guessedFloat === item.floats) {
        le.completeTask('science', `小小科學家猜對了！${item.reason}`, () => this.render(this.container));
      } else {
        le.updateCoachText(`🔍 實驗結果出來囉！${item.reason} 再點一次正確答案記起來吧！`);
        if (window.soundSystem) window.soundSystem.speak(`哇！實驗結果出來囉！${item.reason}`);
      }
    };

    document.getElementById('btn-guess-float').onclick = () => runExperiment(true);
    document.getElementById('btn-guess-sink').onclick = () => runExperiment(false);
  }

  renderRecycleGame(inner) {
    const le = window.learningEngine;
    const bins = window.SCIENCE_DATA.recycleBins || [];
    const item = le.pickRandom(window.SCIENCE_DATA.recycleItems || []);
    const targetBin = bins.find(b => b.id === item.bin);

    inner.innerHTML = `
      ${le.renderCoachHTML(
        `環保小尖兵出動！請問<strong>「${item.emoji} ${item.name}」</strong>應該投進哪一個分類桶裡呢？`,
        '🎬 咕嘎教你分類'
      )}

      <div class="recycle-stage">
        <div class="recycle-item-card">
          <div class="recycle-big-emoji">${item.emoji}</div>
          <div class="recycle-item-name">${item.name}</div>
        </div>

        <div class="recycle-bins-row">
          ${bins.map(b => `
            <button class="recycle-bin-card" data-bid="${b.id}" style="border-color: ${b.color};">
              <div class="bin-emoji">${b.emoji}</div>
              <div class="bin-name" style="color: ${b.color};">${b.name}</div>
              <div class="bin-desc">${b.desc}</div>
            </button>
          `).join('')}
        </div>
      </div>
    `;

    document.getElementById('btn-coach-demo').onclick = () => {
      const targetEl = inner.querySelector(`.recycle-bin-card[data-bid="${item.bin}"]`);
      le.gentleHint(`${item.name}要放進${targetBin.name}喔！${item.tip}`, targetEl);
    };

    inner.querySelectorAll('.recycle-bin-card').forEach(btn => {
      btn.onclick = () => {
        if (btn.dataset.bid === item.bin) {
          btn.classList.add('pop-celebrate');
          le.completeTask('science', `投籃成功！${item.tip}`, () => this.render(this.container));
        } else {
          const targetEl = inner.querySelector(`.recycle-bin-card[data-bid="${item.bin}"]`);
          le.gentleHint(`差一點點喔！${item.tip}`, targetEl);
        }
      };
    });
  }
}

window.ScienceModule = ScienceModule;
