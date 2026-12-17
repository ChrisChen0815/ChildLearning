/**
 * 🔢 數學探險農場模組 (零壓力引導式互動探索版)
 * 四大多元玩法：
 * A. 快樂採收與比一比 (harvest) — 邊點果實邊唱數 1~20，比較左右籃子多寡
 * B. 魔法平衡天平 (balance) — 動手放蘋果體驗合成（加法）與分解平衡
 * C. 咕嘎的一天 (clock) — 撥動時鐘認整點／半點 + 動物排隊序數互動
 * D. 立體積木工坊與規律接龍 (shapes) — 3D 滾動/堆高實驗 + ABAB/AAB/ABC 規律
 */

class MathModule {
  constructor(app) {
    this.app = app;
    this.currentSubTab = 'harvest';
    this.tabs = [
      { id: 'harvest', label: '🍎 快樂採收比一比' },
      { id: 'balance', label: '⚖️ 魔法平衡天平' },
      { id: 'clock', label: '⏰ 咕嘎的一天' },
      { id: 'shapes', label: '🎲 立體積木與規律' }
    ];
    this.clockSubMode = 'clock'; // 'clock' | 'queue'
    this.shapesSubMode = '3d';   // '3d' | 'pattern'
    this.selectedShapeIdx = 0;
  }

  render(container) {
    this.container = container;
    if (!this.tabs.some(t => t.id === this.currentSubTab)) {
      this.currentSubTab = 'harvest';
    }

    if (this.currentSubTab !== 'shapes' && window.scene3D) {
      window.scene3D.clearSubject3DView();
    }

    const le = window.learningEngine;
    container.innerHTML = `
      <div class="subject-module-wrapper math-theme">
        ${le.renderHeaderHTML('math', '🔢 數學探險農場', this.tabs, this.currentSubTab)}
        <div id="math-stage-body" class="learning-stage-body"></div>
      </div>
    `;

    this.bindHeaderEvents();
    this.renderCurrentMode();
  }

  bindHeaderEvents() {
    const le = window.learningEngine;
    document.getElementById('btn-back-to-hub').onclick = () => {
      if (window.soundSystem) window.soundSystem.playPop();
      if (window.scene3D) window.scene3D.clearSubject3DView();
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
    const body = document.getElementById('math-stage-body');
    if (!body) return;
    if (this.currentSubTab === 'harvest') this.renderHarvestMode(body);
    else if (this.currentSubTab === 'balance') this.renderBalanceMode(body);
    else if (this.currentSubTab === 'clock') this.renderClockAndQueueMode(body);
    else if (this.currentSubTab === 'shapes') this.renderShapesAndPatternsMode(body);
  }

  // ==========================================
  // 玩法 A：🍎 快樂採收與比一比 (唱數 1~10 / 1~20 + 比較籃子多寡)
  // ==========================================
  renderHarvestMode(body) {
    const le = window.learningEngine;
    const fruits = window.MATH_DATA.harvestFruits || [];
    const fruit = le.pickRandom(fruits);
    const maxCount = le.isAdvanced() ? 16 : 9;
    const minCount = le.isAdvanced() ? 8 : 3;
    const targetHarvest = minCount + Math.floor(Math.random() * (maxCount - minCount + 1));
    const friendBasketCount = Math.max(1, targetHarvest + (Math.random() < 0.5 ? 2 : -2));
    let picked = 0;

    const askMore = Math.random() < 0.5;
    const correctSide = askMore
      ? (targetHarvest > friendBasketCount ? 'left' : 'right')
      : (targetHarvest < friendBasketCount ? 'left' : 'right');

    body.innerHTML = `
      ${le.renderCoachHTML(
        `點點果樹上的<strong>${fruit.emoji} ${fruit.name}</strong>，大聲一起數到 <strong>${targetHarvest}</strong> 顆放進籃子，再來跟咕嘎比一比誰的比較多！`,
        '🎬 咕嘎示範唱數'
      )}

      <div class="harvest-playground">
        <div class="harvest-tree-canopy" id="harvest-tree-area">
          ${Array.from({ length: targetHarvest }, (_, i) => `
            <button class="tree-fruit-btn" data-idx="${i}" title="點我採收">${fruit.emoji}</button>
          `).join('')}
        </div>

        <div class="baskets-compare-row">
          <div class="harvest-basket-card" id="basket-left">
            <div class="basket-title">🧺 你的果籃</div>
            <div class="basket-items" id="left-basket-items"></div>
            <div class="basket-count-big" id="left-basket-num">0 顆</div>
          </div>

          <div class="harvest-basket-card" id="basket-right">
            <div class="basket-title">🐧 咕嘎的果籃</div>
            <div class="basket-items">${fruit.emoji.repeat(friendBasketCount)}</div>
            <div class="basket-count-big">${friendBasketCount} 顆</div>
          </div>
        </div>

        <div class="compare-question-bar hidden" id="harvest-compare-bar">
          <h3>🤔 採收完成！觀察左右兩個果籃，請問哪一邊<strong>「${askMore ? '比較多' : '比較少'}」</strong>呢？</h3>
          <div class="compare-btn-row">
            <button class="kid-btn kid-btn-primary" data-side="left">🧺 我的果籃（${targetHarvest} 顆）</button>
            <button class="kid-btn kid-btn-action" data-side="right">🐧 咕嘎的果籃（${friendBasketCount} 顆）</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('btn-coach-demo').onclick = () => {
      if (window.soundSystem) {
        window.soundSystem.speak(`用小手點點果樹上的${fruit.name}，每點一顆就大聲數 1、2、3，全部採完再比一比誰多誰少喔！`);
      }
      const nextFruit = body.querySelector('.tree-fruit-btn:not(.picked)');
      if (nextFruit) {
        nextFruit.classList.remove('glow-hint-pulse');
        void nextFruit.offsetWidth;
        nextFruit.classList.add('glow-hint-pulse');
      }
    };

    body.querySelectorAll('.tree-fruit-btn').forEach(btn => {
      btn.onclick = () => {
        if (btn.classList.contains('picked')) return;
        btn.classList.add('picked');
        picked++;
        if (window.soundSystem) {
          window.soundSystem.playPop();
          window.soundSystem.speak(`${picked}`);
        }
        document.getElementById('left-basket-items').innerText = fruit.emoji.repeat(picked);
        document.getElementById('left-basket-num').innerText = `${picked} 顆`;

        if (picked === targetHarvest) {
          const bar = document.getElementById('harvest-compare-bar');
          if (bar) bar.classList.remove('hidden');
          const msg = `採收完成！你有 ${targetHarvest} 顆，咕嘎有 ${friendBasketCount} 顆，哪一邊${askMore ? '比較多' : '比較少'}呢？`;
          le.updateCoachText(msg);
          if (window.soundSystem) window.soundSystem.speak(msg);
        }
      };
    });

    body.querySelectorAll('#harvest-compare-bar button').forEach(btn => {
      btn.onclick = () => {
        if (btn.dataset.side === correctSide) {
          le.completeTask(
            'math',
            `答對了！${targetHarvest} 顆和 ${friendBasketCount} 顆比一比，你觀察得真仔細！`,
            () => this.render(this.container)
          );
        } else {
          const targetBtn = body.querySelector(`#harvest-compare-bar button[data-side="${correctSide}"]`);
          le.gentleHint(
            `再數數看兩個果籃喔！${targetHarvest} 和 ${friendBasketCount}，哪一邊的果實排得${askMore ? '比較滿、比較多' : '比較空、比較少'}呢？`,
            targetBtn
          );
        }
      };
    });
  }

  // ==========================================
  // 玩法 B：⚖️ 魔法平衡天平 (動手放蘋果體驗合成加法與分解)
  // ==========================================
  renderBalanceMode(body) {
    const le = window.learningEngine;
    const isAdv = le.isAdvanced();
    // 基礎：合成 (A + B = ?)，進階：分解與進階合成 (Total = PartA + ?)
    const isDecompose = isAdv || Math.random() < 0.45;
    const total = isAdv ? (7 + Math.floor(Math.random() * 9)) : (4 + Math.floor(Math.random() * 6));
    const partA = 1 + Math.floor(Math.random() * (total - 2));
    const partB = total - partA;

    let rightAdded = 0;

    const renderScale = () => {
      const leftWeight = total;
      const rightWeight = isDecompose ? (partA + rightAdded) : rightAdded;
      const diff = rightWeight - leftWeight;
      const tiltDeg = Math.max(-16, Math.min(16, diff * 3.5));

      const beam = document.getElementById('balance-beam');
      if (beam) beam.style.transform = `rotate(${tiltDeg}deg)`;

      const rightApplesEl = document.getElementById('pan-right-apples');
      if (rightApplesEl) {
        const fixedStr = isDecompose ? `<span class="fixed-group">${'🍏'.repeat(partA)}</span>` : '';
        const addedStr = `<span class="added-group">${'🍎'.repeat(rightAdded)}</span>`;
        rightApplesEl.innerHTML = fixedStr + addedStr || '<span style="opacity:0.4;">空盤子</span>';
      }

      const rightNumEl = document.getElementById('pan-right-num');
      if (rightNumEl) {
        rightNumEl.innerText = isDecompose ? `${partA} + ${rightAdded} = ${rightWeight}` : `${rightWeight}`;
      }

      const statusEl = document.getElementById('balance-status-pill');
      if (statusEl) {
        if (diff === 0) {
          statusEl.innerHTML = '✨ 天平水平平衡囉！兩邊一樣重！';
          statusEl.className = 'balance-status-pill balanced';
        } else if (diff < 0) {
          statusEl.innerHTML = `⬅️ 左邊比較重（右邊還少 ${Math.abs(diff)} 顆蘋果喔！）`;
          statusEl.className = 'balance-status-pill';
        } else {
          statusEl.innerHTML = `➡️ 右邊太重囉（多放了 ${diff} 顆，試著拿掉一點吧！）`;
          statusEl.className = 'balance-status-pill';
        }
      }

      if (diff === 0) {
        const eqText = isDecompose
          ? `${total} 可以分成 ${partA} 和 ${partB}！`
          : `${partA} 加 ${partB} 等於 ${total}！`;
        le.completeTask(
          'math',
          `太棒了！天平完全平衡囉！${eqText}`,
          () => this.render(this.container)
        );
      }
    };

    const goalFormula = isDecompose
      ? `左邊有 <strong>${total} 顆蘋果</strong>，右邊已經有 <strong>${partA} 顆青蘋果</strong>，再放幾顆紅蘋果會讓天平平衡？（${total} = ${partA} + ?）`
      : `左邊有 <strong>${partA} + ${partB}（共 ${total} 顆）</strong>，幫右邊盤子放上剛好的紅蘋果讓天平水平吧！`;

    body.innerHTML = `
      ${le.renderCoachHTML(goalFormula, '🎬 咕嘎教你看天平')}

      <div class="balance-stage-card">
        <div class="balance-status-pill" id="balance-status-pill">⬅️ 試著按「➕ 放一顆蘋果」讓天平變平吧！</div>

        <div class="balance-visual-box">
          <div class="balance-beam" id="balance-beam">
            <div class="balance-pan pan-left">
              <div class="pan-apples">${'🍎'.repeat(total)}</div>
              <div class="pan-weight-tag">左邊：${total}</div>
            </div>
            <div class="balance-pan pan-right">
              <div class="pan-apples" id="pan-right-apples"></div>
              <div class="pan-weight-tag" id="pan-right-num">0</div>
            </div>
          </div>
          <div class="balance-fulcrum">▲</div>
        </div>

        <div class="balance-controls-row">
          <button class="kid-btn kid-btn-primary" id="btn-add-apple">➕ 放一顆紅蘋果 🍎</button>
          <button class="kid-btn kid-btn-warning" id="btn-sub-apple">➖ 拿掉一顆蘋果</button>
        </div>
      </div>
    `;

    document.getElementById('btn-coach-demo').onclick = () => {
      const hint = isDecompose
        ? `左邊有 ${total} 顆，右邊已經有 ${partA} 顆，從 ${partA} 往上數到 ${total}，還需要 ${partB} 顆喔！`
        : `數數看左邊總共有 ${total} 顆蘋果，右邊也放 ${total} 顆就會一樣重喔！`;
      le.gentleHint(hint, document.getElementById('btn-add-apple'));
    };

    document.getElementById('btn-add-apple').onclick = () => {
      if (rightAdded < 20) {
        rightAdded++;
        if (window.soundSystem) window.soundSystem.playPop();
        renderScale();
      }
    };
    document.getElementById('btn-sub-apple').onclick = () => {
      if (rightAdded > 0) {
        rightAdded--;
        if (window.soundSystem) window.soundSystem.playPop();
        renderScale();
      }
    };

    renderScale();
  }

  // ==========================================
  // 玩法 C：⏰ 咕嘎的一天 (時鐘整點半點 + 動物排隊序數)
  // ==========================================
  renderClockAndQueueMode(body) {
    const le = window.learningEngine;
    const isQueue = this.clockSubMode === 'queue';

    body.innerHTML = `
      <div class="mini-mode-switcher">
        <button class="kid-btn kid-btn-mini ${!isQueue ? 'active-pill' : ''}" id="btn-sub-clock">⏰ 可愛時鐘撥撥看</button>
        <button class="kid-btn kid-btn-mini ${isQueue ? 'active-pill' : ''}" id="btn-sub-queue">🐧 動物排隊第幾個</button>
      </div>
      <div id="clock-queue-inner"></div>
    `;

    document.getElementById('btn-sub-clock').onclick = () => {
      this.clockSubMode = 'clock';
      this.renderCurrentMode();
    };
    document.getElementById('btn-sub-queue').onclick = () => {
      this.clockSubMode = 'queue';
      this.renderCurrentMode();
    };

    const inner = document.getElementById('clock-queue-inner');
    if (isQueue) this.renderAnimalQueue(inner);
    else this.renderInteractiveClock(inner);
  }

  renderInteractiveClock(inner) {
    const le = window.learningEngine;
    const routines = window.MATH_DATA.clockRoutines || [];
    const pool = le.isAdvanced() ? routines : routines.filter(r => r.level === 'basic');
    const target = le.pickRandom(pool);

    let curHour = ((target.hour + 3) % 12) || 12;
    let curMin = le.isAdvanced() ? (target.minute === 30 ? 0 : 30) : 0;

    const updateHands = () => {
      const hourDeg = (curHour % 12) * 30 + (curMin === 30 ? 15 : 0);
      const minDeg = curMin * 6;
      const hHand = document.getElementById('clock-hour-hand');
      const mHand = document.getElementById('clock-min-hand');
      if (hHand) hHand.setAttribute('transform', `rotate(${hourDeg} 110 110)`);
      if (mHand) mHand.setAttribute('transform', `rotate(${minDeg} 110 110)`);
      const label = document.getElementById('clock-digital-readout');
      if (label) label.innerText = `${curHour} 點 ${curMin === 30 ? '半 (30分)' : '整 (00分)'}`;
    };

    const targetTimeStr = `${target.hour} 點${target.minute === 30 ? '半' : '整'}`;

    inner.innerHTML = `
      ${le.renderCoachHTML(
        `現在是咕嘎<strong>「${target.emoji} ${target.title}」</strong>的時間！幫咕嘎把時鐘撥到<strong>「${targetTimeStr}」</strong>吧！`,
        '🎬 咕嘎教你看指針'
      )}

      <div class="clock-playground">
        <div class="clock-routine-card">
          <div class="routine-big-emoji">${target.emoji}</div>
          <div class="routine-title">${target.title}</div>
          <div class="routine-target-time">目標時間：${targetTimeStr}</div>
        </div>

        <div class="clock-dial-box">
          <svg viewBox="0 0 220 220" class="cute-clock-svg">
            <circle cx="110" cy="110" r="102" fill="#fffdf5" stroke="#ffa502" stroke-width="8"/>
            ${Array.from({ length: 12 }, (_, i) => {
              const num = i + 1;
              const a = (num * 30 - 90) * Math.PI / 180;
              const x = 110 + Math.cos(a) * 80;
              const y = 110 + Math.sin(a) * 80 + 6;
              return `<text x="${x}" y="${y}" text-anchor="middle" font-size="18" font-weight="800" fill="#2f3542">${num}</text>`;
            }).join('')}
            <line id="clock-min-hand" x1="110" y1="110" x2="110" y2="38" stroke="#1e90ff" stroke-width="6" stroke-linecap="round"/>
            <line id="clock-hour-hand" x1="110" y1="110" x2="110" y2="58" stroke="#ff4757" stroke-width="9" stroke-linecap="round"/>
            <circle cx="110" cy="110" r="9" fill="#2f3542"/>
          </svg>
          <div class="clock-digital-readout" id="clock-digital-readout"></div>
        </div>

        <div class="clock-btn-panel">
          <button class="kid-btn kid-btn-nav" id="btn-hour-plus">🔴 短針（時針）往前轉一格</button>
          <button class="kid-btn kid-btn-nav" id="btn-min-toggle">🔵 長針（分針）切換整點／半點</button>
          <button class="kid-btn kid-btn-primary" id="btn-check-clock">✅ 撥好了！給咕嘎看</button>
        </div>
      </div>
    `;

    updateHands();

    document.getElementById('btn-coach-demo').onclick = () => {
      if (window.soundSystem) window.soundSystem.speak(target.desc);
      le.updateCoachText(`💡 ${target.desc}`);
    };

    document.getElementById('btn-hour-plus').onclick = () => {
      curHour = (curHour % 12) + 1;
      if (window.soundSystem) window.soundSystem.playPop();
      updateHands();
    };
    document.getElementById('btn-min-toggle').onclick = () => {
      curMin = curMin === 0 ? 30 : 0;
      if (window.soundSystem) window.soundSystem.playPop();
      updateHands();
    };
    document.getElementById('btn-check-clock').onclick = () => {
      if (curHour === target.hour && curMin === target.minute) {
        le.completeTask(
          'math',
          `叮咚叮咚！${targetTimeStr} 到了！${target.desc}`,
          () => this.render(this.container)
        );
      } else {
        le.gentleHint(
          `再調一下指針喔！${target.desc}`,
          curHour !== target.hour ? document.getElementById('btn-hour-plus') : document.getElementById('btn-min-toggle')
        );
      }
    };
  }

  renderAnimalQueue(inner) {
    const le = window.learningEngine;
    const count = le.isAdvanced() ? 6 : 5;
    const line = le.shuffle(window.MATH_DATA.queueAnimals || []).slice(0, count);
    const fromRight = le.isAdvanced() && Math.random() < 0.5;
    const ordinal = 1 + Math.floor(Math.random() * count);
    const targetIdx = fromRight ? (count - ordinal) : (ordinal - 1);
    const targetAnimal = line[targetIdx];
    const dirText = fromRight ? '右邊 ➡️ 往左數' : '左邊 ⬅️ 往右數';

    inner.innerHTML = `
      ${le.renderCoachHTML(
        `小動物們排隊買票囉！請從<strong>「${dirText}」第 ${ordinal} 隻</strong>是誰？點點看那隻小動物！`,
        '🎬 咕嘎一起數排隊'
      )}

      <div class="animal-queue-stage">
        <div class="queue-direction-bar">
          <span class="dir-marker ${!fromRight ? 'active' : ''}">⬅️ 左邊起點</span>
          <span class="dir-question">找從${fromRight ? '右邊' : '左邊'}數來第 <strong>${ordinal}</strong> 隻！</span>
          <span class="dir-marker ${fromRight ? 'active' : ''}">右邊起點 ➡️</span>
        </div>

        <div class="animal-queue-row">
          ${line.map((a, i) => `
            <button class="queue-animal-card" data-idx="${i}">
              <div class="q-animal-emoji">${a.emoji}</div>
              <div class="q-animal-name">${a.name}</div>
            </button>
          `).join('')}
        </div>
      </div>
    `;

    const speakDemo = () => {
      if (window.soundSystem) {
        window.soundSystem.speak(`我們一起從${fromRight ? '右邊' : '左邊'}數：第 1、第 2，找出第 ${ordinal} 隻小動物點點看吧！`);
      }
    };
    document.getElementById('btn-coach-demo').onclick = () => {
      speakDemo();
      const el = inner.querySelector(`.queue-animal-card[data-idx="${targetIdx}"]`);
      if (el) {
        el.classList.remove('glow-hint-pulse');
        void el.offsetWidth;
        el.classList.add('glow-hint-pulse');
      }
    };
    setTimeout(speakDemo, 250);

    inner.querySelectorAll('.queue-animal-card').forEach(btn => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.idx);
        if (idx === targetIdx) {
          btn.classList.add('pop-celebrate');
          le.completeTask(
            'math',
            `答對了！從${fromRight ? '右邊' : '左邊'}數來第 ${ordinal} 隻就是可愛的${targetAnimal.name}！`,
            () => this.render(this.container)
          );
        } else {
          const el = inner.querySelector(`.queue-animal-card[data-idx="${targetIdx}"]`);
          le.gentleHint(
            `慢慢數喔！從${fromRight ? '最右邊' : '最左邊'}開始數 1 到 ${ordinal}，發光的那隻就是${targetAnimal.name}喔！`,
            el
          );
        }
      };
    });
  }

  // ==========================================
  // 玩法 D：🎲 立體積木工坊與規律接龍
  // ==========================================
  renderShapesAndPatternsMode(body) {
    const isPattern = this.shapesSubMode === 'pattern';

    body.innerHTML = `
      <div class="mini-mode-switcher">
        <button class="kid-btn kid-btn-mini ${!isPattern ? 'active-pill' : ''}" id="btn-sub-3d">🎲 3D 立體積木實驗室</button>
        <button class="kid-btn kid-btn-mini ${isPattern ? 'active-pill' : ''}" id="btn-sub-pattern">🧩 可愛物品規律接龍</button>
      </div>
      <div id="shapes-pattern-inner"></div>
    `;

    document.getElementById('btn-sub-3d').onclick = () => {
      this.shapesSubMode = '3d';
      this.renderCurrentMode();
    };
    document.getElementById('btn-sub-pattern').onclick = () => {
      this.shapesSubMode = 'pattern';
      if (window.scene3D) window.scene3D.clearSubject3DView();
      this.renderCurrentMode();
    };

    const inner = document.getElementById('shapes-pattern-inner');
    if (isPattern) this.renderPatternGame(inner);
    else this.render3DShapeLab(inner);
  }

  render3DShapeLab(inner) {
    const le = window.learningEngine;
    const shapes = window.MATH_DATA.shapes3D || [];
    const cur = shapes[this.selectedShapeIdx] || shapes[0];

    if (window.scene3D) {
      window.scene3D.show3DShape(cur.geometryType, cur.color);
    }

    inner.innerHTML = `
      ${le.renderCoachHTML(
        `拖曳畫面可以 360° 旋轉觀察<strong>「${cur.name}」</strong>！試著點下面的「滾動實驗」與「堆高實驗」看看會發生什麼事！`,
        '🔊 聽積木小知識'
      )}

      <div class="shape-lab-panel">
        <div class="shape-selector-row">
          ${shapes.map((s, idx) => `
            <button class="kid-btn kid-btn-nav ${idx === this.selectedShapeIdx ? 'active-pill' : ''}" data-sidx="${idx}">
              ${s.name}
            </button>
          `).join('')}
        </div>

        <div class="shape-experiment-box">
          <div class="shape-examples-row">生活中像它：${cur.examples.join('　')}</div>
          <div class="shape-test-btns">
            <button class="kid-btn kid-btn-primary" id="btn-test-roll">🎳 推推看：會不會滾動？</button>
            <button class="kid-btn kid-btn-action" id="btn-test-stack">🧱 疊疊看：能不能堆高高？</button>
          </div>
          <div class="shape-result-card" id="shape-exp-result">
            👆 點擊上方實驗按鈕，和咕嘎一起發現「${cur.name}」的秘密！
          </div>
        </div>
      </div>
    `;

    document.getElementById('btn-coach-demo').onclick = () => {
      if (window.soundSystem) window.soundSystem.speak(`這是${cur.name}，生活中的${cur.examples.join('和')}都長得像它喔！`);
    };

    inner.querySelectorAll('[data-sidx]').forEach(btn => {
      btn.onclick = () => {
        this.selectedShapeIdx = Number(btn.dataset.sidx);
        this.renderCurrentMode();
      };
    });

    document.getElementById('btn-test-roll').onclick = () => {
      const resEl = document.getElementById('shape-exp-result');
      resEl.innerHTML = `<strong>${cur.canRoll ? '🎳 會滾動喔！' : '🛑 不會滾動，很穩固！'}</strong><br>${cur.rollText}`;
      le.completeTask('math', cur.rollText, null);
    };

    document.getElementById('btn-test-stack').onclick = () => {
      const resEl = document.getElementById('shape-exp-result');
      resEl.innerHTML = `<strong>${cur.canStack ? '🧱 可以穩穩堆高高！' : '⚠️ 沒辦法直接往上疊喔！'}</strong><br>${cur.stackText}`;
      le.completeTask('math', cur.stackText, null);
    };
  }

  renderPatternGame(inner) {
    const le = window.learningEngine;
    const pool = le.isAdvanced() ? window.MATH_DATA.patternPools.advanced : window.MATH_DATA.patternPools.basic;
    const chosen = le.pickRandom(pool);

    // 展開規律序列
    let seq = [];
    const items = chosen.items;
    if (chosen.rule === 'ABAB') seq = [items[0], items[1], items[0], items[1], items[0], '?'];
    else if (chosen.rule === 'AAB') seq = [items[0], items[0], items[1], items[0], items[0], '?'];
    else if (chosen.rule === 'ABC') seq = [items[0], items[1], items[2], items[0], items[1], '?'];
    else seq = [items[0], items[0], items[1], items[1], items[0], '?'];

    const answer = chosen.rule === 'ABAB' ? items[1]
      : chosen.rule === 'AAB' ? items[1]
      : chosen.rule === 'ABC' ? items[2]
      : items[0];

    const extraDistractors = ['🌟', '🎈', '🍀', '🧁'].filter(e => !items.includes(e));
    const options = le.shuffle([...items, extraDistractors[0]]);

    inner.innerHTML = `
      ${le.renderCoachHTML(
        `觀察排隊的小可愛們（<strong>${chosen.label}</strong>），猜猜看下一個問號「？」應該輪到誰排隊呢？`,
        '🎬 咕嘎唸規律節奏'
      )}

      <div class="pattern-train-stage">
        <div class="pattern-seq-row">
          ${seq.map(item => `
            <div class="pattern-slot ${item === '?' ? 'is-missing' : ''}" id="${item === '?' ? 'pattern-answer-slot' : ''}">
              ${item}
            </div>
          `).join('')}
        </div>

        <div class="train-options-dock">
          <p class="dock-hint">👆 選出下一個排隊的好朋友：</p>
          <div class="train-option-buttons">
            ${options.map(opt => `
              <button class="kid-option-tile" data-item="${opt}">${opt}</button>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    document.getElementById('btn-coach-demo').onclick = () => {
      const targetBtn = inner.querySelector(`.kid-option-tile[data-item="${answer}"]`);
      le.gentleHint(`跟著節奏唸唸看，規律是${chosen.label}，下一個輪到發亮的那位好朋友喔！`, targetBtn);
    };

    inner.querySelectorAll('.kid-option-tile').forEach(btn => {
      btn.onclick = () => {
        if (btn.dataset.item === answer) {
          const slot = document.getElementById('pattern-answer-slot');
          if (slot) slot.innerText = answer;
          le.completeTask(
            'math',
            `答對囉！你發現了${chosen.label}的神奇排隊規律！`,
            () => this.render(this.container)
          );
        } else {
          const targetBtn = inner.querySelector(`.kid-option-tile[data-item="${answer}"]`);
          le.gentleHint(`再照著前面的順序唸一次看看，看看發亮的圖案對不對喔！`, targetBtn);
        }
      };
    });
  }
}

window.MathModule = MathModule;
