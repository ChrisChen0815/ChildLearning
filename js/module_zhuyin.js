/**
 * 🔤 國語注音王國模組 (零壓力引導式互動探索版)
 * 四大多元玩法：
 * A. 聽音找朋友 (listen)
 * B. 魔法拼音火車 (train)
 * C. 聲調雲霄飛車 (tones)
 * D. 雙胞胎比一比 (twins)
 */

class ZhuyinModule {
  constructor(app) {
    this.app = app;
    this.currentSubTab = 'listen';
    this.tabs = [
      { id: 'listen', label: '🎈 聽音找朋友' },
      { id: 'train', label: '🚂 魔法拼音火車' },
      { id: 'tones', label: '🎢 聲調雲霄飛車' },
      { id: 'twins', label: '👯 雙胞胎比一比' }
    ];
    this.listenTarget = null;
    this.listenChoices = [];
    this.trainPuzzle = null;
    this.trainMissing = 'initial';
    this.toneTarget = null;
    this.twinPair = null;
    this.twinTargetSide = 'a';
  }

  render(container) {
    this.container = container;
    if (!this.tabs.some(t => t.id === this.currentSubTab)) {
      this.currentSubTab = 'listen';
    }

    const le = window.learningEngine;
    container.innerHTML = `
      <div class="subject-module-wrapper zhuyin-theme">
        ${le.renderHeaderHTML('zhuyin', '🔤 國語注音王國', this.tabs, this.currentSubTab)}
        <div id="zhuyin-stage-body" class="learning-stage-body"></div>
      </div>
    `;

    this.bindHeaderEvents();
    this.renderCurrentMode();
  }

  bindHeaderEvents() {
    const le = window.learningEngine;
    document.getElementById('btn-back-to-hub').onclick = () => {
      if (window.soundSystem) window.soundSystem.playPop();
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
    const body = document.getElementById('zhuyin-stage-body');
    if (!body) return;
    if (this.currentSubTab === 'listen') this.renderListenMode(body);
    else if (this.currentSubTab === 'train') this.renderTrainMode(body);
    else if (this.currentSubTab === 'tones') this.renderTonesMode(body);
    else if (this.currentSubTab === 'twins') this.renderTwinsMode(body);
  }

  // ==========================================
  // 玩法 A：🎈 聽音找朋友 (先聽口訣聯想，再找對應氣球)
  // ==========================================
  renderListenMode(body) {
    const le = window.learningEngine;
    const allSyms = window.ZHUYIN_DATA.symbols || [];
    const pool = le.isAdvanced() ? allSyms : allSyms.slice(0, 21);
    const choiceCount = le.isAdvanced() ? 5 : 4;

    this.listenChoices = le.shuffle(pool).slice(0, choiceCount);
    this.listenTarget = le.pickRandom(this.listenChoices);
    const sampleWord = this.listenTarget.words[0] || { name: '', emoji: '✨' };
    const colors = ['#ff6b81', '#ffa502', '#2ed573', '#1e90ff', '#a55eea'];

    body.innerHTML = `
      ${le.renderCoachHTML(
        `點點彩色氣球先聽聽看它們的聲音！然後幫咕嘎找出<strong>「${this.listenTarget.char}」</strong>（${sampleWord.emoji} ${sampleWord.name}）的氣球朋友吧！`,
        '🎬 咕嘎先唸一次'
      )}
      <div class="listen-prompt-card">
        <div class="prompt-emoji-big">${sampleWord.emoji}</div>
        <div class="prompt-info-col">
          <div class="prompt-word-title">${sampleWord.name}</div>
          <div class="prompt-rhyme-text">${this.listenTarget.rhyme}</div>
        </div>
        <button class="kid-btn kid-btn-action" id="btn-replay-listen">🔊 再聽一次</button>
      </div>

      <div class="balloon-playground" id="zhuyin-balloons-box">
        ${this.listenChoices.map((sym, idx) => {
          const w = sym.words[0] || { emoji: '🎈', name: '' };
          return `
            <button class="zhuyin-balloon-card" data-char="${sym.char}" style="--b-color: ${colors[idx % colors.length]};">
              <div class="balloon-bubble">
                <span class="balloon-symbol">${sym.char}</span>
                <span class="balloon-mini-pic">${w.emoji}</span>
              </div>
              <div class="balloon-string"></div>
            </button>
          `;
        }).join('')}
      </div>
    `;

    const speakDemo = () => {
      if (window.soundSystem) {
        window.soundSystem.speak(`${this.listenTarget.rhyme} 請幫咕嘎找出「${this.listenTarget.char}」的氣球朋友喔！`);
      }
    };

    document.getElementById('btn-coach-demo').onclick = () => {
      speakDemo();
      const targetEl = body.querySelector(`.zhuyin-balloon-card[data-char="${this.listenTarget.char}"]`);
      if (targetEl) {
        targetEl.classList.remove('glow-hint-pulse');
        void targetEl.offsetWidth;
        targetEl.classList.add('glow-hint-pulse');
      }
    };
    document.getElementById('btn-replay-listen').onclick = speakDemo;
    setTimeout(speakDemo, 250);

    body.querySelectorAll('.zhuyin-balloon-card').forEach(card => {
      card.onclick = () => {
        const pickedChar = card.dataset.char;
        const pickedObj = this.listenChoices.find(s => s.char === pickedChar);
        if (pickedChar === this.listenTarget.char) {
          card.classList.add('pop-celebrate');
          le.completeTask(
            'zhuyin',
            `答對囉！${this.listenTarget.rhyme} 你找到 ${this.listenTarget.char} 朋友了！`,
            () => this.render(this.container)
          );
        } else {
          const pw = pickedObj && pickedObj.words[0] ? pickedObj.words[0].name : '';
          const targetEl = body.querySelector(`.zhuyin-balloon-card[data-char="${this.listenTarget.char}"]`);
          le.gentleHint(
            `這個氣球是「${pickedChar}」（${pw}）喔！再聽聽看，我們要找「${this.listenTarget.rhyme}」，看看發亮的氣球在哪裡？`,
            targetEl
          );
        }
      };
    });
  }

  // ==========================================
  // 玩法 B：🚂 魔法拼音火車 (聲母 + 韻母 + 聲調煙囪)
  // ==========================================
  renderTrainMode(body) {
    const le = window.learningEngine;
    const quizzes = window.ZHUYIN_DATA.blendingQuizzes || [];
    this.trainPuzzle = le.pickRandom(quizzes);
    const p = this.trainPuzzle;
    const toneDisplay = p.tone || '—';

    // 動態決定這次要請孩子拼哪一個位置 (基礎：聲母或韻母；進階：含聲調煙囪)
    const missingPool = le.isAdvanced() ? ['initial', 'final', 'tone'] : ['initial', 'final'];
    this.trainMissing = le.pickRandom(missingPool);

    let options = [];
    let correctVal = '';
    let slotHint = '';
    if (this.trainMissing === 'initial') {
      options = le.shuffle(p.initialOptions);
      correctVal = p.initial;
      slotHint = '聲母車廂';
    } else if (this.trainMissing === 'final') {
      options = le.shuffle(p.finalOptions);
      correctVal = p.final;
      slotHint = '韻母車廂';
    } else {
      options = le.shuffle(p.toneOptions);
      correctVal = toneDisplay;
      slotHint = '聲調煙囪';
    }

    body.innerHTML = `
      ${le.renderCoachHTML(
        `魔法拼音火車出發囉！幫咕嘎把正確的<strong>「${slotHint}」</strong>放進發光的車廂裡，拼出<strong>「${p.targetWord} ${p.targetEmoji}」</strong>！`,
        '🎬 咕嘎示範拼讀'
      )}

      <div class="magic-train-stage">
        <div class="train-target-preview" id="train-magic-result">
          <span class="train-big-emoji">${p.targetEmoji}</span>
          <span class="train-word-label">${p.targetWord}（${p.pinyinFull}）</span>
        </div>

        <div class="train-cars-track">
          <div class="train-engine-head">🚂</div>

          <div class="train-slot-car ${this.trainMissing === 'initial' ? 'is-missing' : 'is-filled'}" data-slot="initial">
            <span class="slot-tag">聲母車廂</span>
            <span class="slot-val" id="slot-val-initial">${this.trainMissing === 'initial' ? '？' : p.initial}</span>
          </div>

          <div class="train-connector">➕</div>

          <div class="train-slot-car ${this.trainMissing === 'final' ? 'is-missing' : 'is-filled'}" data-slot="final">
            <span class="slot-tag">韻母車廂</span>
            <span class="slot-val" id="slot-val-final">${this.trainMissing === 'final' ? '？' : p.final}</span>
          </div>

          <div class="train-connector">💨</div>

          <div class="train-slot-car tone-chimney ${this.trainMissing === 'tone' ? 'is-missing' : 'is-filled'}" data-slot="tone">
            <span class="slot-tag">聲調煙囪</span>
            <span class="slot-val" id="slot-val-tone">${this.trainMissing === 'tone' ? '？' : toneDisplay}</span>
          </div>
        </div>

        <div class="train-options-dock">
          <p class="dock-hint">👆 點擊或拖曳正確的積木放進空位：</p>
          <div class="train-option-buttons">
            ${options.map(opt => `
              <button class="kid-option-tile" draggable="true" data-val="${opt}">${opt}</button>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    const speakDemo = () => {
      if (window.soundSystem) {
        window.soundSystem.speak(`聽聽看：${p.initial}、${p.final}，拼起來是${p.targetWord}！請幫火車裝上正確的${slotHint}吧！`);
      }
    };
    document.getElementById('btn-coach-demo').onclick = () => {
      speakDemo();
      const targetBtn = body.querySelector(`.kid-option-tile[data-val="${correctVal}"]`);
      if (targetBtn) {
        targetBtn.classList.remove('glow-hint-pulse');
        void targetBtn.offsetWidth;
        targetBtn.classList.add('glow-hint-pulse');
      }
    };
    setTimeout(speakDemo, 250);

    const handleChoice = (val) => {
      if (val === correctVal) {
        const slotEl = document.getElementById(`slot-val-${this.trainMissing}`);
        if (slotEl) slotEl.innerText = val;
        const preview = document.getElementById('train-magic-result');
        if (preview) preview.classList.add('magic-pop-active');

        le.completeTask(
          'zhuyin',
          `嗚嗚～魔法火車拼出「${p.targetWord} ${p.pinyinFull}」囉！太厲害了！`,
          () => this.render(this.container)
        );
      } else {
        const targetBtn = body.querySelector(`.kid-option-tile[data-val="${correctVal}"]`);
        le.gentleHint(
          `再試試看喔！「${p.targetWord}」需要的是「${correctVal}」，看看發亮的積木點點看！`,
          targetBtn
        );
      }
    };

    // 支援點擊與拖曳雙操作
    body.querySelectorAll('.kid-option-tile').forEach(btn => {
      btn.onclick = () => handleChoice(btn.dataset.val);
      btn.ondragstart = (e) => e.dataTransfer.setData('text/plain', btn.dataset.val);
    });

    const missingSlot = body.querySelector('.train-slot-car.is-missing');
    if (missingSlot) {
      missingSlot.ondragover = (e) => e.preventDefault();
      missingSlot.ondrop = (e) => {
        e.preventDefault();
        const dropped = e.dataTransfer.getData('text/plain');
        if (dropped) handleChoice(dropped);
      };
    }
  }

  // ==========================================
  // 玩法 C：🎢 聲調雲霄飛車 (沿視覺高低軌道體驗 5 聲調)
  // ==========================================
  renderTonesMode(body) {
    const le = window.learningEngine;
    const coasters = window.ZHUYIN_DATA.toneCoasters || [];
    const pool = le.isAdvanced() ? coasters : coasters.slice(0, 4);
    this.toneTarget = le.pickRandom(pool);
    const targetEx = le.pickRandom(this.toneTarget.examples);

    body.innerHTML = `
      ${le.renderCoachHTML(
        `點擊軌道上的小車體驗五種聲調的高低起伏！再幫咕嘎選出<strong>「${targetEx.word}（${targetEx.pinyin}）」</strong>的聲調軌道吧！`,
        '🎬 咕嘎示範聲調'
      )}

      <div class="tone-target-banner">
        <span class="tone-ex-emoji">${targetEx.emoji}</span>
        <div class="tone-ex-info">
          <div class="tone-ex-word">${targetEx.word}</div>
          <div class="tone-ex-sub">聽聽看這是哪一種雲霄飛車軌道？</div>
        </div>
        <button class="kid-btn kid-btn-action" id="btn-hear-tone-ex">🔊 聽聲音</button>
      </div>

      <div class="tone-coaster-grid">
        ${pool.map(c => `
          <div class="tone-coaster-card" data-tone-id="${c.id}" style="--t-color: ${c.color};">
            <div class="tone-card-top">
              <span class="tone-mark-badge">${c.mark}</span>
              <span class="tone-name-label">${c.displayMark}</span>
            </div>
            <svg viewBox="0 0 300 140" class="tone-track-svg">
              <path d="${c.svgPath}" fill="none" stroke="${c.color}" stroke-width="12" stroke-linecap="round"/>
              <circle cx="150" cy="70" r="14" fill="#ffffff" stroke="${c.color}" stroke-width="5" class="coaster-dot"/>
            </svg>
            <div class="tone-tip-mini">${c.tip}</div>
            <div class="tone-card-actions">
              <button class="kid-btn kid-btn-mini btn-preview-tone" data-tone-id="${c.id}">🎢 試乘聽音</button>
              <button class="kid-btn kid-btn-primary btn-pick-tone" data-tone-id="${c.id}">✅ 選這個！</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;

    const speakTarget = () => {
      if (window.soundSystem) {
        window.soundSystem.speak(`${targetEx.word}，${this.toneTarget.tip}`);
      }
    };
    document.getElementById('btn-hear-tone-ex').onclick = speakTarget;
    document.getElementById('btn-coach-demo').onclick = () => {
      speakTarget();
      const targetCard = body.querySelector(`.tone-coaster-card[data-tone-id="${this.toneTarget.id}"]`);
      if (targetCard) {
        targetCard.classList.remove('glow-hint-pulse');
        void targetCard.offsetWidth;
        targetCard.classList.add('glow-hint-pulse');
      }
    };
    setTimeout(speakTarget, 250);

    // 試乘按鈕 (純探索，零壓力)
    body.querySelectorAll('.btn-preview-tone').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const c = pool.find(item => item.id === Number(btn.dataset.toneId));
        if (c && window.soundSystem) {
          window.soundSystem.playPop();
          window.soundSystem.speak(`${c.displayMark}：${c.tip}`);
        }
      };
    });

    // 選擇答案按鈕
    body.querySelectorAll('.btn-pick-tone').forEach(btn => {
      btn.onclick = () => {
        const pickedId = Number(btn.dataset.toneId);
        if (pickedId === this.toneTarget.id) {
          le.completeTask(
            'zhuyin',
            `太棒了！「${targetEx.word}」就是${this.toneTarget.displayMark}，雲霄飛車滑得好順暢！`,
            () => this.render(this.container)
          );
        } else {
          const targetCard = body.querySelector(`.tone-coaster-card[data-tone-id="${this.toneTarget.id}"]`);
          le.gentleHint(
            `再仔細聽聽看喔！${this.toneTarget.tip}`,
            targetCard
          );
        }
      };
    });
  }

  // ==========================================
  // 玩法 D：👯 雙胞胎比一比 (易混淆注音生活詞彙對比)
  // ==========================================
  renderTwinsMode(body) {
    const le = window.learningEngine;
    const allPairs = window.ZHUYIN_DATA.confusablePairs || [];
    const pool = le.isAdvanced() ? allPairs : allPairs.filter(p => p.level === 'basic');
    this.twinPair = le.pickRandom(pool.length ? pool : allPairs);
    this.twinTargetSide = Math.random() < 0.5 ? 'a' : 'b';
    const targetItem = this.twinPair[this.twinTargetSide];

    body.innerHTML = `
      ${le.renderCoachHTML(
        `這兩個注音長得好像雙胞胎！先點兩張卡片聽聽差別，再幫咕嘎找出<strong>「${targetItem.word} ${targetItem.emoji}」</strong>的注音喔！`,
        '🎬 咕嘎比一比示範'
      )}

      <div class="twins-stage">
        <div class="twins-question-pill">
          <span class="twins-q-emoji">${targetItem.emoji}</span>
          <span>請問<strong>「${targetItem.word}」</strong>是哪一個注音朋友？</span>
        </div>

        <div class="twins-compare-row">
          ${['a', 'b'].map(side => {
            const item = this.twinPair[side];
            return `
              <div class="twin-card" data-side="${side}">
                <div class="twin-big-char">${item.char}</div>
                <div class="twin-word-row">${item.emoji} ${item.word}</div>
                <div class="twin-mouth-tip">👄 ${item.tip}</div>
                <div class="twin-card-btns">
                  <button class="kid-btn kid-btn-mini btn-hear-twin" data-side="${side}">🔊 聽發音</button>
                  <button class="kid-btn kid-btn-primary btn-pick-twin" data-side="${side}">✨ 是這個！</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    const speakDemo = () => {
      const a = this.twinPair.a, b = this.twinPair.b;
      if (window.soundSystem) {
        window.soundSystem.speak(`${a.char}是${a.word}，${a.tip} ${b.char}是${b.word}，${b.tip} 請找出${targetItem.word}的注音吧！`);
      }
    };
    document.getElementById('btn-coach-demo').onclick = () => {
      speakDemo();
      const targetCard = body.querySelector(`.twin-card[data-side="${this.twinTargetSide}"]`);
      if (targetCard) {
        targetCard.classList.remove('glow-hint-pulse');
        void targetCard.offsetWidth;
        targetCard.classList.add('glow-hint-pulse');
      }
    };
    setTimeout(speakDemo, 250);

    body.querySelectorAll('.btn-hear-twin').forEach(btn => {
      btn.onclick = () => {
        const item = this.twinPair[btn.dataset.side];
        if (window.soundSystem) {
          window.soundSystem.playPop();
          window.soundSystem.speak(`${item.char}，${item.word}。${item.tip}`);
        }
      };
    });

    body.querySelectorAll('.btn-pick-twin').forEach(btn => {
      btn.onclick = () => {
        if (btn.dataset.side === this.twinTargetSide) {
          le.completeTask(
            'zhuyin',
            `你好棒喔！分得超清楚，「${targetItem.word}」就是「${targetItem.char}」！`,
            () => this.render(this.container)
          );
        } else {
          const targetCard = body.querySelector(`.twin-card[data-side="${this.twinTargetSide}"]`);
          le.gentleHint(
            `再聽聽看喔！${targetItem.word} 的口訣是：${targetItem.tip}`,
            targetCard
          );
        }
      };
    });
  }
}

window.ZhuyinModule = ZhuyinModule;
