/**
 * ✏️ 英語星光學院模組 (零壓力引導式互動探索版)
 * 四大多元玩法：
 * A. 大小寫找雙胞胎 (twins) — 含 b/d, p/q 鏡像字母視覺引導
 * B. Phonics 自然發音魔法盒 (phonics)
 * C. 字母小火車接龍 (train)
 * D. 雙模式 3D 筆順畫板 (tracing) — 數字順序引導 / 無數字自由臨摹
 */

class EnglishModule {
  constructor(app) {
    this.app = app;
    this.currentSubTab = 'twins';
    this.tabs = [
      { id: 'twins', label: '👯 大小寫找雙胞胎' },
      { id: 'phonics', label: '🎁 Phonics 魔法盒' },
      { id: 'train', label: '🚂 字母小火車接龍' },
      { id: 'tracing', label: '✍️ 雙模式筆順畫板' }
    ];
    this.selectedLetterIdx = 0;
    this.isLowerCase = false;
    this.showStrokeNumbers = true;
    this.strokeEngine = null;
  }

  render(container) {
    this.container = container;
    if (!this.tabs.some(t => t.id === this.currentSubTab)) {
      this.currentSubTab = 'twins';
    }

    const le = window.learningEngine;
    container.innerHTML = `
      <div class="subject-module-wrapper english-theme">
        ${le.renderHeaderHTML('english', '✏️ 英語星光學院', this.tabs, this.currentSubTab)}
        <div id="english-stage-body" class="learning-stage-body"></div>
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
    const body = document.getElementById('english-stage-body');
    if (!body) return;
    if (this.currentSubTab === 'twins') this.renderTwinsMode(body);
    else if (this.currentSubTab === 'phonics') this.renderPhonicsMode(body);
    else if (this.currentSubTab === 'train') this.renderTrainMode(body);
    else if (this.currentSubTab === 'tracing') this.renderTracingMode(body);
  }

  // ==========================================
  // 玩法 A：👯 大小寫找雙胞胎 (含 b/d, p/q 鏡像特別引導)
  // ==========================================
  renderTwinsMode(body) {
    const le = window.learningEngine;
    const letters = window.ENGLISH_DATA.letters || [];
    const mirrorGroups = window.ENGLISH_DATA.mirrorTwinGroups || [];
    const mirrorGuides = window.ENGLISH_DATA.mirrorGuides || {};

    // 進階模式提高 b/d, p/q, m/w, n/u 鏡像字母出現機率；且隨機反向（找大寫或找小寫）
    const useMirror = le.isAdvanced() ? (Math.random() < 0.65) : (Math.random() < 0.35);
    const reverseDir = le.isAdvanced() && Math.random() < 0.45; // true: 給小寫找大寫

    let targetLetter = null;
    let choiceChars = [];
    let correctChar = '';
    let promptChar = '';

    if (useMirror && mirrorGroups.length > 0) {
      const grp = le.pickRandom(mirrorGroups);
      targetLetter = letters.find(l => l.upper === grp.target) || letters[0];
      if (reverseDir) {
        promptChar = targetLetter.lower;
        correctChar = targetLetter.upper;
        choiceChars = le.shuffle([targetLetter.upper, ...grp.distractors.map(d => d.toUpperCase())]);
      } else {
        promptChar = targetLetter.upper;
        correctChar = targetLetter.lower;
        choiceChars = le.shuffle([targetLetter.lower, ...grp.distractors]);
      }
    } else {
      const sample = le.shuffle(letters).slice(0, 4);
      targetLetter = sample[0];
      if (reverseDir) {
        promptChar = targetLetter.lower;
        correctChar = targetLetter.upper;
        choiceChars = le.shuffle(sample.map(s => s.upper));
      } else {
        promptChar = targetLetter.upper;
        correctChar = targetLetter.lower;
        choiceChars = le.shuffle(sample.map(s => s.lower));
      }
    }

    const mirrorTip = mirrorGuides[targetLetter.lower] || `仔細看看字母 ${targetLetter.upper} 和 ${targetLetter.lower} 的形狀喔！`;
    const dirLabel = reverseDir ? '大寫哥哥' : '小寫弟弟';

    body.innerHTML = `
      ${le.renderCoachHTML(
        `幫字母<strong>「${promptChar}」</strong>（${targetLetter.emoji} ${targetLetter.word}）找到它的<strong>${dirLabel}</strong>雙胞胎吧！`,
        '🎬 咕嘎小口訣示範'
      )}

      <div class="eng-twins-stage">
        <div class="eng-target-card">
          <div class="eng-big-letter">${promptChar}</div>
          <div class="eng-target-meta">${targetLetter.emoji} ${targetLetter.word} (${targetLetter.meaning})</div>
          <div class="eng-mirror-tip-box">👀 視覺小口訣：${mirrorTip}</div>
        </div>

        <div class="eng-choices-row">
          ${choiceChars.map(ch => `
            <button class="eng-letter-bubble" data-char="${ch}">${ch}</button>
          `).join('')}
        </div>
      </div>
    `;

    const speakDemo = () => {
      if (window.soundSystem) {
        window.soundSystem.speak(`這是字母 ${targetLetter.name}，${targetLetter.meaning}。${mirrorTip}`);
      }
    };
    document.getElementById('btn-coach-demo').onclick = () => {
      speakDemo();
      const targetBtn = body.querySelector(`.eng-letter-bubble[data-char="${correctChar}"]`);
      if (targetBtn) {
        targetBtn.classList.remove('glow-hint-pulse');
        void targetBtn.offsetWidth;
        targetBtn.classList.add('glow-hint-pulse');
      }
    };
    setTimeout(speakDemo, 250);

    body.querySelectorAll('.eng-letter-bubble').forEach(btn => {
      btn.onclick = () => {
        if (btn.dataset.char === correctChar) {
          btn.classList.add('pop-celebrate');
          le.completeTask(
            'english',
            `太棒了！大寫 ${targetLetter.upper} 和小寫 ${targetLetter.lower} 團圓囉！`,
            () => this.render(this.container)
          );
        } else {
          const targetBtn = body.querySelector(`.eng-letter-bubble[data-char="${correctChar}"]`);
          le.gentleHint(
            `差一點點喔！${mirrorTip} 看看發亮的那個字母吧！`,
            targetBtn
          );
        }
      };
    });
  }

  // ==========================================
  // 玩法 B：🎁 Phonics 自然發音魔法盒
  // ==========================================
  renderPhonicsMode(body) {
    const le = window.learningEngine;
    const letters = window.ENGLISH_DATA.letters || [];
    const choiceCount = le.isAdvanced() ? 4 : 3;
    const picked = le.shuffle(letters).slice(0, choiceCount);
    const target = picked[0];
    const shuffledOptions = le.shuffle(picked);

    body.innerHTML = `
      ${le.renderCoachHTML(
        `點點閃亮的<strong>Phonics 魔法盒</strong>聽發音口訣，再從下面的寶物中找出開頭發音一樣的寶貝！`,
        '🎬 聽自然發音示範'
      )}

      <div class="phonics-magic-stage">
        <button class="phonics-magic-box" id="btn-phonics-box">
          <div class="magic-box-badge">✨ 點我聽發音 ✨</div>
          <div class="magic-box-letter">${target.upper} ${target.lower}</div>
          <div class="magic-box-sound">${target.phonics}</div>
          <div class="magic-box-chant">"${target.soundPrompt}"</div>
        </button>

        <div class="phonics-treasure-grid">
          ${shuffledOptions.map(item => `
            <button class="treasure-item-card" data-upper="${item.upper}">
              <div class="treasure-emoji">${item.emoji}</div>
              <div class="treasure-word">${item.word}</div>
              <div class="treasure-meaning">${item.meaning}</div>
            </button>
          `).join('')}
        </div>
      </div>
    `;

    const speakPhonics = () => {
      if (window.soundSystem) {
        window.soundSystem.speak(target.soundPrompt, 'en-US');
      }
    };
    document.getElementById('btn-phonics-box').onclick = () => {
      if (window.soundSystem) window.soundSystem.playPop();
      speakPhonics();
    };
    document.getElementById('btn-coach-demo').onclick = () => {
      speakPhonics();
      const targetBtn = body.querySelector(`.treasure-item-card[data-upper="${target.upper}"]`);
      if (targetBtn) {
        targetBtn.classList.remove('glow-hint-pulse');
        void targetBtn.offsetWidth;
        targetBtn.classList.add('glow-hint-pulse');
      }
    };
    setTimeout(speakPhonics, 300);

    body.querySelectorAll('.treasure-item-card').forEach(card => {
      card.onclick = () => {
        if (card.dataset.upper === target.upper) {
          card.classList.add('pop-celebrate');
          le.completeTask(
            'english',
            `Awesome! ${target.upper} is for ${target.word}（${target.meaning}）！你找到寶物囉！`,
            () => this.render(this.container)
          );
        } else {
          const pickedObj = shuffledOptions.find(o => o.upper === card.dataset.upper);
          const targetBtn = body.querySelector(`.treasure-item-card[data-upper="${target.upper}"]`);
          le.gentleHint(
            `${pickedObj ? pickedObj.word : ''} 是 ${card.dataset.upper} 開頭喔！我們要找 ${target.upper} 發音的 ${target.meaning}，看看發亮的卡片！`,
            targetBtn
          );
        }
      };
    });
  }

  // ==========================================
  // 玩法 C：🚂 字母小火車接龍 (F - [?] - H)
  // ==========================================
  renderTrainMode(body) {
    const le = window.learningEngine;
    const letters = window.ENGLISH_DATA.letters || [];
    const maxStart = letters.length - 4;
    const startIdx = Math.floor(Math.random() * maxStart);
    const seq = letters.slice(startIdx, startIdx + 4);
    const missingPos = le.isAdvanced() ? (1 + Math.floor(Math.random() * 2)) : 1; // index 1 or 2
    const answerLetter = seq[missingPos];
    const useLower = le.isAdvanced() && Math.random() < 0.5;
    const fmt = (l) => useLower ? l.lower : l.upper;

    const distractors = le.shuffle(letters.filter(l => l.upper !== answerLetter.upper)).slice(0, 3);
    const options = le.shuffle([answerLetter, ...distractors]);

    body.innerHTML = `
      ${le.renderCoachHTML(
        `字母小火車少了一節車廂！一起唸唸看車廂順序，幫空位放上正確的字母夥伴吧！`,
        '🎬 咕嘎唸字母順序'
      )}

      <div class="magic-train-stage">
        <div class="train-cars-track">
          <div class="train-engine-head">🚂</div>
          ${seq.map((l, idx) => `
            <div class="train-slot-car ${idx === missingPos ? 'is-missing' : 'is-filled'}">
              <span class="slot-tag">第 ${idx + 1} 節</span>
              <span class="slot-val" id="${idx === missingPos ? 'eng-train-missing-val' : ''}">
                ${idx === missingPos ? '？' : fmt(l)}
              </span>
            </div>
          `).join('')}
        </div>

        <div class="train-options-dock">
          <p class="dock-hint">👆 點擊或拖曳正確的字母夥伴上車：</p>
          <div class="train-option-buttons">
            ${options.map(opt => `
              <button class="kid-option-tile" draggable="true" data-char="${fmt(opt)}">${fmt(opt)}</button>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    const speakSeq = () => {
      if (window.soundSystem) {
        const prev = fmt(seq[missingPos - 1]);
        const next = fmt(seq[missingPos + 1]);
        window.soundSystem.speak(`一起唸唸看：${prev}、什麼、${next}？中間缺少哪一個字母呢？`);
      }
    };
    document.getElementById('btn-coach-demo').onclick = () => {
      speakSeq();
      const targetBtn = body.querySelector(`.kid-option-tile[data-char="${fmt(answerLetter)}"]`);
      if (targetBtn) {
        targetBtn.classList.remove('glow-hint-pulse');
        void targetBtn.offsetWidth;
        targetBtn.classList.add('glow-hint-pulse');
      }
    };
    setTimeout(speakSeq, 250);

    const handlePick = (ch) => {
      if (ch === fmt(answerLetter)) {
        const slot = document.getElementById('eng-train-missing-val');
        if (slot) slot.innerText = ch;
        le.completeTask(
          'english',
          `太厲害了！${seq.map(fmt).join('、')}，字母小火車順利出發囉！`,
          () => this.render(this.container)
        );
      } else {
        const targetBtn = body.querySelector(`.kid-option-tile[data-char="${fmt(answerLetter)}"]`);
        le.gentleHint(
          `再數數看英文字母歌喔！在 ${fmt(seq[missingPos - 1])} 後面的是 ${fmt(answerLetter)} 喔！`,
          targetBtn
        );
      }
    };

    body.querySelectorAll('.kid-option-tile').forEach(btn => {
      btn.onclick = () => handlePick(btn.dataset.char);
      btn.ondragstart = (e) => e.dataTransfer.setData('text/plain', btn.dataset.char);
    });
    const missingSlot = body.querySelector('.train-slot-car.is-missing');
    if (missingSlot) {
      missingSlot.ondragover = (e) => e.preventDefault();
      missingSlot.ondrop = (e) => {
        e.preventDefault();
        const ch = e.dataTransfer.getData('text/plain');
        if (ch) handlePick(ch);
      };
    }
  }

  // ==========================================
  // 玩法 D：✍️ 雙模式 3D 筆順畫板 (數字順序引導 / 無數字自由臨摹)
  // ==========================================
  renderTracingMode(body) {
    const le = window.learningEngine;
    const letters = window.ENGLISH_DATA.letters || [];
    const cur = letters[this.selectedLetterIdx] || letters[0];

    body.innerHTML = `
      ${le.renderCoachHTML(
        `歡迎來到魔法筆順畫板！先點「🪄 魔法筆示範」看怎麼寫 <strong>${this.isLowerCase ? cur.lower : cur.upper}</strong>，也能切換「數字引導」或「無數字自由臨摹」喔！`,
        '🪄 魔法筆示範'
      )}

      <div class="tracing-layout-grid">
        <div class="tracing-sidebar-letters">
          <div class="tracing-mode-switches">
            <button class="kid-btn kid-btn-mini ${!this.isLowerCase ? 'active-pill' : ''}" id="btn-case-upper">大寫 ABC</button>
            <button class="kid-btn kid-btn-mini ${this.isLowerCase ? 'active-pill' : ''}" id="btn-case-lower">小寫 abc</button>
          </div>
          <div class="tracing-mode-switches">
            <button class="kid-btn kid-btn-mini ${this.showStrokeNumbers ? 'active-pill' : ''}" id="btn-guide-num">🔢 數字順序引導</button>
            <button class="kid-btn kid-btn-mini ${!this.showStrokeNumbers ? 'active-pill' : ''}" id="btn-guide-free">✨ 無數字自由臨摹</button>
          </div>
          <div class="alphabet-mini-grid">
            ${letters.map((l, i) => `
              <button class="mini-alpha-btn ${i === this.selectedLetterIdx ? 'active' : ''}" data-idx="${i}">
                ${this.isLowerCase ? l.lower : l.upper}
              </button>
            `).join('')}
          </div>
        </div>

        <div class="tracing-canvas-stage">
          <div class="tracing-char-header">
            <span class="tracing-big-badge">${this.isLowerCase ? cur.lower : cur.upper}</span>
            <span>${cur.emoji} ${cur.word}（${cur.meaning}）• ${cur.phonics}</span>
          </div>
          <canvas id="english-stroke-canvas" width="340" height="340" class="stroke-practice-canvas"></canvas>
          <div class="tracing-bottom-actions">
            <button class="kid-btn kid-btn-warning" id="btn-clear-stroke">🧹 重寫一次</button>
            <button class="kid-btn kid-btn-primary" id="btn-next-letter">➡️ 下一個字母</button>
          </div>
        </div>
      </div>
    `;

    // 初始化筆順引擎
    const strokes = (this.isLowerCase && cur.lowerStrokes) ? cur.lowerStrokes : cur.strokes;
    this.strokeEngine = new StrokeEngine('english-stroke-canvas');
    this.strokeEngine.setShowNumbers(this.showStrokeNumbers);
    this.strokeEngine.loadCharacter(cur, strokes);
    this.strokeEngine.onCharacterCompleted = () => {
      le.completeTask(
        'english',
        `寫得好工整喔！你完成字母 ${this.isLowerCase ? cur.lower : cur.upper} 的魔法筆順了！`,
        () => {
          this.selectedLetterIdx = (this.selectedLetterIdx + 1) % letters.length;
          this.render(this.container);
        }
      );
    };

    document.getElementById('btn-coach-demo').onclick = () => {
      if (this.strokeEngine) this.strokeEngine.playDemo();
      if (window.soundSystem) window.soundSystem.speak(cur.soundPrompt, 'en-US');
    };
    document.getElementById('btn-clear-stroke').onclick = () => {
      if (this.strokeEngine) this.strokeEngine.clear();
    };
    document.getElementById('btn-next-letter').onclick = () => {
      this.selectedLetterIdx = (this.selectedLetterIdx + 1) % letters.length;
      this.renderCurrentMode();
    };
    document.getElementById('btn-case-upper').onclick = () => {
      this.isLowerCase = false;
      this.renderCurrentMode();
    };
    document.getElementById('btn-case-lower').onclick = () => {
      this.isLowerCase = true;
      this.renderCurrentMode();
    };
    document.getElementById('btn-guide-num').onclick = () => {
      this.showStrokeNumbers = true;
      if (this.strokeEngine) this.strokeEngine.setShowNumbers(true);
      this.renderCurrentMode();
    };
    document.getElementById('btn-guide-free').onclick = () => {
      this.showStrokeNumbers = false;
      if (this.strokeEngine) this.strokeEngine.setShowNumbers(false);
      this.renderCurrentMode();
    };
    body.querySelectorAll('.mini-alpha-btn').forEach(btn => {
      btn.onclick = () => {
        this.selectedLetterIdx = Number(btn.dataset.idx);
        this.renderCurrentMode();
      };
    });
  }
}

window.EnglishModule = EnglishModule;
