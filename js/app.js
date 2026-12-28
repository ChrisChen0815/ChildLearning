/**
 * 奇幻星際幼幼學園 3D (WonderKids 3D Adventure) - 主應用核心控管
 * 遵循 spec_island_world.md 設計規範：
 * 1. 主角咕嘎 (Guga) 角色系統與無障礙操作
 * 2. 碧藍星海與群島航海系統 (Nautical Compass Map & Penguin Boat Sailing)
 * 3. 咕嘎獨立樹屋小島 (樹屋、更衣室、簽到轉盤、榮譽架)
 * 4. 各大獨立學科島嶼 (注音、英語、數學、自然) 與子項目探索
 * 5. 獨立星光遊樂園大島 (雲霄飛車、旋轉木馬、海盜船、碰碰車)
 * 6. 無障礙懸停焦點朗讀與多風格 BGM / 音量控制
 */

class App {
  constructor() {
    this.currentView = 'hub';
    this.currentIsland = 'home';

    this.modules = {
      zhuyin: new ZhuyinModule(this),
      english: new EnglishModule(this),
      math: new MathModule(this),
      science: new ScienceModule(this)
    };

    this.init();
  }

  init() {
    // 1. 初始化 3D 樂園場景
    if (window.Scene3D) {
      window.scene3D = new Scene3D('canvas3d-container');

      // 地標點擊傳送
      window.scene3D.onPortalClick = (portalId) => {
        if (portalId === this.currentIsland) {
          if (portalId === 'home') {
            if (window.scene3D.guga) window.scene3D.guga.cheer();
          } else if (portalId === 'park') {
            const card = document.getElementById('island-floating-card');
            if (card) card.classList.remove('collapsed');
          } else {
            this.navigateTo(portalId);
          }
        } else {
          this.sailToIsland(portalId);
        }
      };

      // 遊樂園島走近或點擊設施：彈出底部輕量半透明登車氣泡（不開全螢幕彈窗）
      window.scene3D.onNearRide = (rideId) => {
        if (rideId) {
          this.showRideBoardingBubble(rideId, 'near');
        } else if (this.activeBubbleSource === 'near') {
          this.hideRideBoardingBubble();
        }
      };

      window.scene3D.onRidePrompt = (rideId) => {
        if (window.soundSystem) window.soundSystem.playPop();
        this.showRideBoardingBubble(rideId, 'click');
      };

      // 靠近碼頭回呼
      window.scene3D.onNearDock = (isNear) => {
        const dockPrompt = document.getElementById('dock-prompt');
        if (dockPrompt) {
          if (isNear) dockPrompt.classList.remove('hidden');
          else dockPrompt.classList.add('hidden');
        }
      };
    }

    // 2. 初始化成就系統 UI 與同步咕嘎 3D 換裝外觀
    if (window.rewardSystem) {
      window.rewardSystem.updateUI();
      window.rewardSystem.syncGugaAppearance();
    }

    // 3. 綁定頂部導航與功能按鈕
    this.bindHeaderEvents();
    this.bindHubPortalButtons();

    // 4. 綁定碼頭與航行 HUD 按鈕
    this.bindSailingEvents();

    // 5. 無障礙焦點與懸停自動語音輔助
    this.initAccessibilityAssistant();

    // 6. 咕嘎伴學小精靈點擊互動與觸控散步虛擬搖桿
    this.initCompanionWidget();
    this.initMobileJoystick();

    // 7. 初始更新島嶼活動面板 (起始於咕嘎的家)
    this.updateIslandPanel('home');

    // 8. 每日首次登入檢查：自動彈出幸運轉盤
    setTimeout(() => {
      if (window.rewardSystem && window.rewardSystem.canCheckInToday()) {
        this.openDailyWheelModal();
      } else {
        if (window.soundSystem) {
          window.soundSystem.speak('咕嘎！歡迎來到奇幻學習樂園！走到小木舟碼頭或點擊航海圖，一起搭小船出海冒險吧！');
        }
      }
    }, 900);
  }

  bindHeaderEvents() {
    // 🏡 回咕嘎樹屋小島
    const homeBtn = document.getElementById('btn-nav-home');
    if (homeBtn) {
      homeBtn.onclick = () => {
        if (window.soundSystem) window.soundSystem.playPop();
        if (window.scene3D && window.scene3D.currentMode === 'park_riding') {
          window.scene3D.exitRide();
          document.getElementById('ride-hud-overlay').classList.add('hidden');
        }
        this.hideRideBoardingBubble();
        if (this.currentIsland !== 'home') {
          this.sailToIsland('home');
        } else {
          this.navigateTo('hub');
          if (window.scene3D && window.scene3D.guga) window.scene3D.guga.cheer();
        }
      };
    }

    // ⛵ 航海羅盤圖按鈕
    const mapBtn = document.getElementById('btn-nav-map');
    if (mapBtn) {
      mapBtn.onclick = () => {
        if (window.soundSystem) window.soundSystem.playPop();
        this.openNauticalMapModal();
      };
    }

    // 🎡 遊樂園島同島實景漫遊（不開全螢幕彈出視窗！）
    const parkBtn = document.getElementById('btn-nav-park');
    if (parkBtn) {
      parkBtn.onclick = () => {
        if (window.soundSystem) window.soundSystem.playPop();
        if (this.currentIsland !== 'park') {
          this.sailToIsland('park');
        } else {
          if (window.scene3D && window.scene3D.currentMode === 'park_riding') {
            window.scene3D.exitRide();
            document.getElementById('ride-hud-overlay').classList.add('hidden');
          }
          this.navigateTo('hub');
          const card = document.getElementById('island-floating-card');
          const toggleBtn = document.getElementById('btn-toggle-island-card');
          if (card) card.classList.remove('collapsed');
          if (toggleBtn) toggleBtn.innerText = '▴';
          if (window.soundSystem) {
            window.soundSystem.speak('咕嘎！走到設施旁邊或直接點一下摩天輪、雲霄飛車、碰碰車、海盜船，就能原地搭上去玩喔！');
          }
        }
      };
    }

    // 👗 咕嘎衣櫥
    const closetBtn = document.getElementById('btn-nav-closet');
    if (closetBtn) {
      closetBtn.onclick = () => {
        if (window.soundSystem) window.soundSystem.playPop();
        this.openClosetModal();
      };
    }

    // 🎁 每日簽到轉盤
    const wheelBtn = document.getElementById('btn-nav-wheel');
    if (wheelBtn) {
      wheelBtn.onclick = () => {
        if (window.soundSystem) window.soundSystem.playPop();
        this.openDailyWheelModal();
      };
    }

    // 🎵 音效與音樂控制面板
    const audioBtn = document.getElementById('btn-nav-audio');
    if (audioBtn) {
      audioBtn.onclick = () => {
        if (window.soundSystem) window.soundSystem.playPop();
        this.openAudioSettingsModal();
      };
    }

    // 🏆 榮譽樹屋
    const trophyBtn = document.getElementById('btn-nav-trophy');
    if (trophyBtn) {
      trophyBtn.onclick = () => {
        if (window.soundSystem) window.soundSystem.playPop();
        this.navigateTo('trophy');
      };
    }

    // 📖 課綱指引
    const guideBtn = document.getElementById('btn-nav-guide');
    if (guideBtn) {
      guideBtn.onclick = () => {
        if (window.soundSystem) window.soundSystem.playPop();
        this.navigateTo('guide');
      };
    }

    // 全螢幕切換
    const fsBtn = document.getElementById('btn-nav-fullscreen');
    if (fsBtn) {
      fsBtn.onclick = () => {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(() => {});
          fsBtn.innerText = '🗗 視窗';
        } else {
          document.exitFullscreen().catch(() => {});
          fsBtn.innerText = '⛶ 全螢幕';
        }
      };
    }
  }

  bindHubPortalButtons() {
    document.querySelectorAll('.hub-quick-portal-btn').forEach(btn => {
      btn.onclick = () => {
        const portal = btn.getAttribute('data-portal');
        if (window.soundSystem) window.soundSystem.playPop();
        if (this.currentIsland !== portal) {
          this.sailToIsland(portal);
        } else {
          this.navigateTo(portal);
        }
      };
    });
  }

  bindSailingEvents() {
    // 碼頭搭船提示按鈕
    const dockSailBtn = document.getElementById('btn-dock-sail');
    if (dockSailBtn) {
      dockSailBtn.onclick = () => {
        if (window.soundSystem) window.soundSystem.playPop();
        this.openNauticalMapModal();
      };
    }

    // 航行中立即靠岸按鈕
    const skipSailingBtn = document.getElementById('btn-skip-sailing');
    if (skipSailingBtn) {
      skipSailingBtn.onclick = () => {
        if (window.soundSystem) window.soundSystem.playPop();
        if (window.scene3D) window.scene3D.skipSailing();
      };
    }

    // 左上角島嶼活動抽屜收合/展開 (點擊整個頭像膠囊或箭頭皆可平滑展開/收合)
    const toggleCardBtn = document.getElementById('btn-toggle-island-card');
    const cardHeader = document.getElementById('island-floating-header');
    const toggleDrawer = (e) => {
      if (e) e.stopPropagation();
      if (window.soundSystem) window.soundSystem.playPop();
      const card = document.getElementById('island-floating-card');
      if (card) {
        card.classList.toggle('collapsed');
        if (toggleCardBtn) {
          toggleCardBtn.innerText = card.classList.contains('collapsed') ? '▾' : '▴';
        }
      }
    };
    if (cardHeader) cardHeader.onclick = toggleDrawer;
    if (toggleCardBtn) toggleCardBtn.onclick = toggleDrawer;
  }

  initCompanionWidget() {
    const companionWidget = document.getElementById('guga-companion-widget');
    if (companionWidget) {
      const cheers = [
        '咕嘎！加油喔！你是最棒的小朋友！',
        '咕嘎！按鍵盤 WASD 可以讓我在島上搖晃漫遊喔！',
        '咕嘎！走到碼頭小船邊，我們可以搭船去別的島嶼探險喔！',
        '咕嘎好喜歡跟你一起開心地在星海冒險！',
        '咕嘎！完成小測驗可以換漂亮的企鵝新衣服喔！'
      ];
      companionWidget.onclick = () => {
        if (window.soundSystem) {
          window.soundSystem.playPop();
          const speech = cheers[Math.floor(Math.random() * cheers.length)];
          window.soundSystem.speak(speech);
          const bubble = document.getElementById('guga-bubble-msg');
          if (bubble) bubble.innerText = speech;
        }
        if (window.scene3D && window.scene3D.guga) {
          window.scene3D.guga.cheer();
        }
      };
    }
  }

  // 綁定平板／手機左下角半透明散步虛擬搖桿 (拖曳控制咕嘎於島上漫遊)
  initMobileJoystick() {
    const pad = document.getElementById('mobile-joystick-pad');
    const knob = document.getElementById('mobile-joystick-knob');
    if (!pad || !knob) return;

    let dragging = false;
    const updateStick = (clientX, clientY) => {
      const rect = pad.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxR = rect.width * 0.36;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      if (window.scene3D && window.scene3D.setTouchMove) {
        window.scene3D.setTouchMove(dx / maxR, dy / maxR);
      }
    };
    const resetStick = () => {
      dragging = false;
      knob.style.transform = 'translate(0px, 0px)';
      if (window.scene3D && window.scene3D.setTouchMove) {
        window.scene3D.setTouchMove(0, 0);
      }
    };

    pad.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      dragging = true;
      if (pad.setPointerCapture) pad.setPointerCapture(e.pointerId);
      updateStick(e.clientX, e.clientY);
    });
    pad.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      e.preventDefault();
      e.stopPropagation();
      updateStick(e.clientX, e.clientY);
    });
    pad.addEventListener('pointerup', resetStick);
    pad.addEventListener('pointercancel', resetStick);
    pad.addEventListener('lostpointercapture', resetStick);
  }

  // 無障礙輔助說明 (Accessibility Assistant)
  initAccessibilityAssistant() {
    document.addEventListener('mouseover', (e) => {
      const target = e.target.closest('button, .hub-quick-portal-btn, .symbol-card, .letter-card-mini, .animal-nav-card, .island-subitem-chip');
      if (target && window.soundSystem) {
        const title = target.getAttribute('title') || target.innerText.slice(0, 18);
        window.soundSystem.speakAssist(title);
      }
    });

    document.addEventListener('focusin', (e) => {
      const target = e.target.closest('button, input, select');
      if (target && window.soundSystem) {
        const title = target.getAttribute('title') || target.innerText.slice(0, 18);
        window.soundSystem.speakAssist(title);
      }
    });
  }

  // ==========================================
  // ⛵ 搭小船航向島嶼 (Sail to Island)
  // ==========================================
  sailToIsland(targetIslandId) {
    if (this.currentIsland === targetIslandId) {
      const currentData = window.ISLANDS_DATA[targetIslandId];
      if (window.soundSystem) window.soundSystem.speak(`咕嘎！我們已經在${currentData ? currentData.shortName : ''}囉！`);
      return;
    }

    const targetData = window.ISLANDS_DATA[targetIslandId];
    if (!targetData) return;

    // 關閉目前正在檢視的畫面，回到 3D 星海
    const subjectOverlay = document.getElementById('subject-overlay');
    const hubOverlay = document.getElementById('hub-overlay');
    if (subjectOverlay) subjectOverlay.classList.add('hidden');
    if (hubOverlay) hubOverlay.classList.remove('hidden');

    // 隱藏碼頭與設施登車氣泡提示
    const dockPrompt = document.getElementById('dock-prompt');
    if (dockPrompt) dockPrompt.classList.add('hidden');
    this.hideRideBoardingBubble();
    const rideHud = document.getElementById('ride-hud-overlay');
    if (rideHud) rideHud.classList.add('hidden');

    // 顯示航海 HUD
    const sailingHud = document.getElementById('sailing-hud');
    const targetNameEl = document.getElementById('sailing-target-name');
    if (targetNameEl) targetNameEl.innerText = `正在航向：${targetData.name}...`;
    if (sailingHud) sailingHud.classList.remove('hidden');

    // 呼叫 3D 引擎小船航行動畫
    window.scene3D.sailTo(targetIslandId, (landed) => {
      if (sailingHud) sailingHud.classList.add('hidden');
      this.currentIsland = targetIslandId;
      document.getElementById('current-subject-title').innerText = landed.name;
      this.updateIslandPanel(targetIslandId);
    });
  }

  // 更新目前島嶼活動探索面板 (左側懸浮精巧卡片)
  updateIslandPanel(islandId) {
    const island = window.ISLANDS_DATA[islandId] || window.ISLANDS_DATA.home;
    const titleEl = document.getElementById('floating-island-title') || document.getElementById('panel-island-title');
    const listEl = document.getElementById('island-subitems-list');
    const bannerTitle = document.getElementById('banner-welcome-title');
    const bannerDesc = document.getElementById('banner-welcome-desc');

    if (titleEl) titleEl.innerText = `${island.name} 活動`;
    if (bannerTitle) bannerTitle.innerText = `咕嘎！歡迎來到${island.name}！`;
    if (bannerDesc) bannerDesc.innerText = `${island.themeDesc} 按 WASD 漫遊，點擊碼頭小船或 ⛵ 航海圖 出海！`;

    if (listEl && island.subItems) {
      listEl.innerHTML = island.subItems.map(item => `
        <button class="floating-subitem-chip" data-id="${item.id}" data-island="${island.id}" title="${item.desc}">
          ${item.name}
        </button>
      `).join('');

      listEl.querySelectorAll('.floating-subitem-chip').forEach(btn => {
        btn.onclick = () => {
          if (window.soundSystem) window.soundSystem.playPop();
          const itemId = btn.getAttribute('data-id');
          const islId = btn.getAttribute('data-island');
          this.handleSubItemClick(islId, itemId);
        };
      });
    }
  }

  // 處理點擊島嶼上的子項目活動
  handleSubItemClick(islandId, itemId) {
    if (islandId === 'home') {
      if (itemId === 'closet') this.openClosetModal();
      else if (itemId === 'wheel') this.openDailyWheelModal();
      else if (itemId === 'trophy') this.navigateTo('trophy');
    } else if (islandId === 'park') {
      // 點擊左上角遊樂園設施清單：在畫面底部彈出輕量半透明登車氣泡確認扣款／VIP 狀態
      this.showRideBoardingBubble(itemId, 'menu');
    } else {
      // 學科大島：尋找對應的 subTab
      const island = window.ISLANDS_DATA[islandId];
      if (island && island.subItems) {
        const sub = island.subItems.find(s => s.id === itemId);
        if (sub && sub.subTab) {
          if (this.modules[islandId]) {
            this.modules[islandId].currentSubTab = sub.subTab;
          }
          this.navigateTo(islandId);
        }
      }
    }
  }

  // ==========================================
  // 🧭 航海羅盤地圖彈窗 (Nautical Compass Map)
  // ==========================================
  openNauticalMapModal() {
    const modal = document.createElement('div');
    modal.className = 'custom-app-modal nautical-map-modal';

    const islands = window.ISLANDS_DATA || {};
    const currentId = this.currentIsland;

    modal.innerHTML = `
      <div class="modal-card-box">
        <div class="nautical-header-banner">
          <div class="nautical-header-title">
            <span class="nautical-compass-icon">🧭</span>
            <div>
              <h2>星海航海羅盤圖 (Nautical Compass Chart)</h2>
              <p>點選目標島嶼，搭乘小企鵝木舟出海探險各大領域！</p>
            </div>
          </div>
          <button class="modal-close-btn" id="btn-close-nautical">✕</button>
        </div>

        <div class="nautical-chart-grid">
          ${Object.values(islands).map(isl => {
            const isCurrent = (isl.id === currentId);
            return `
              <div class="nautical-island-card theme-${isl.id} ${isCurrent ? 'is-current' : ''}">
                ${isCurrent ? '<span class="island-current-badge">📍 當前所在</span>' : ''}
                <div class="island-card-top">
                  <h3 class="island-card-title">${isl.name}</h3>
                  <p class="island-card-desc">${isl.themeDesc}</p>
                  <div class="island-subtopics-tags">
                    ${isl.subItems.map(s => `<span class="island-subtopic-tag">${s.name}</span>`).join('')}
                  </div>
                </div>
                <button class="kid-btn island-sail-action-btn ${isCurrent ? 'kid-btn-secondary' : 'kid-btn-primary'}"
                        data-target="${isl.id}" ${isCurrent ? 'disabled' : ''}>
                  ${isCurrent ? '✓ 正在此島' : '⛵ 搭船啟航'}
                </button>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    document.getElementById('btn-close-nautical').onclick = () => modal.remove();

    modal.querySelectorAll('.island-sail-action-btn:not([disabled])').forEach(btn => {
      btn.onclick = () => {
        const target = btn.getAttribute('data-target');
        if (window.soundSystem) window.soundSystem.playPop();
        modal.remove();
        this.sailToIsland(target);
      };
    });
  }

  navigateTo(viewId) {
    this.currentView = viewId;
    const overlay = document.getElementById('subject-overlay');
    const hubOverlay = document.getElementById('hub-overlay');
    const contentBox = document.getElementById('subject-content-box');

    if (viewId === 'hub') {
      overlay.classList.add('hidden');
      hubOverlay.classList.remove('hidden');
      if (window.scene3D) {
        window.scene3D.currentMode = 'hub';
        window.scene3D.focusOnIsland(this.currentIsland);
      }
      const island = window.ISLANDS_DATA[this.currentIsland] || window.ISLANDS_DATA.home;
      document.getElementById('current-subject-title').innerText = island.name;
      this.updateIslandPanel(this.currentIsland);
    } else {
      hubOverlay.classList.add('hidden');
      overlay.classList.remove('hidden');

      if (this.modules[viewId]) {
        const titles = {
          zhuyin: '🔤 國語注音王國',
          english: '✏️ 英語星光學院',
          math: '🔢 數學探險農場',
          science: '🔬 自然奇妙星球'
        };
        document.getElementById('current-subject-title').innerText = titles[viewId] || '';
        this.modules[viewId].render(contentBox);
      } else if (viewId === 'trophy') {
        document.getElementById('current-subject-title').innerText = '🏆 我的榮譽樹屋與貼紙簿';
        this.renderTrophyRoom(contentBox);
      } else if (viewId === 'guide') {
        document.getElementById('current-subject-title').innerText = '📖 幼兒大班課綱教學指引';
        this.renderTeacherGuide(contentBox);
      }
    }
  }

  // ==========================================
  // 👗 咕嘎的 360 度試衣轉盤更衣室 (Guga's 360° Closet)
  // ==========================================
  openClosetModal() {
    const old = document.getElementById('closet-360-drawer');
    if (old) old.remove();

    const rewardSys = window.rewardSystem;
    const state = rewardSys.state;

    // 隱藏主島浮動覆蓋層，啟動 3D 聚光燈舞台讓幼兒 360° 旋轉觀察咕嘎
    const hubOverlay = document.getElementById('hub-overlay');
    if (hubOverlay) hubOverlay.classList.add('hidden');
    if (window.scene3D && window.scene3D.enterClosetStage) {
      window.scene3D.enterClosetStage();
    }

    let activeCat = 'suit'; // 'suit' | 'head' | 'back'
    const previewState = {
      suit: state.equippedSuit || 'suit_default',
      head: state.equippedHead || 'head_clip',
      back: state.equippedBack || 'acc_collar'
    };

    const drawer = document.createElement('div');
    drawer.id = 'closet-360-drawer';
    drawer.className = 'closet-360-overlay';

    const renderDrawer = () => {
      const catMap = {
        suit: { label: '🐧 企鵝裝', catalog: rewardSys.suitsCatalog },
        head: { label: '👑 頭飾帽子', catalog: rewardSys.headCatalog },
        back: { label: '🎒 項圈背飾', catalog: rewardSys.backCatalog }
      };
      const items = Object.values(catMap[activeCat].catalog);
      const selectedId = previewState[activeCat];
      const selectedItem = catMap[activeCat].catalog[selectedId];
      const isOwned = rewardSys.isItemOwned(activeCat, selectedId);
      const isCurrentlyEquipped = (
        (activeCat === 'suit' && state.equippedSuit === selectedId) ||
        (activeCat === 'head' && state.equippedHead === selectedId) ||
        (activeCat === 'back' && state.equippedBack === selectedId)
      );

      drawer.innerHTML = `
        <div class="closet-stage-hint">🔄 用滑鼠或手指左右拖曳畫面，360° 旋轉看咕嘎正面、背面尾巴與小書包！</div>

        <aside class="closet-side-panel">
          <div class="closet-panel-header">
            <div>
              <h2>👗 咕嘎的 360° 衣櫥</h2>
              <div class="wallet-badge">目前金幣：🪙 <span id="closet-coins">${state.coins}</span></div>
            </div>
            <button class="modal-close-btn" id="btn-close-closet" title="離開更衣室">✕</button>
          </div>

          <div class="closet-cat-tabs">
            ${Object.entries(catMap).map(([cid, info]) => `
              <button class="closet-cat-btn ${activeCat === cid ? 'active' : ''}" data-cat="${cid}">
                ${info.label}
              </button>
            `).join('')}
          </div>

          <div class="closet-items-grid">
            ${items.map(it => {
              const owned = rewardSys.isItemOwned(activeCat, it.id);
              const isSelected = selectedId === it.id;
              const colorDot = it.color !== undefined
                ? `<span class="closet-swatch" style="background:#${it.color.toString(16).padStart(6, '0')};"></span>`
                : `<span class="closet-item-emoji">${it.emoji || '✨'}</span>`;
              return `
                <button class="closet-item-tile ${isSelected ? 'previewing' : ''} ${owned ? 'owned' : 'locked'}"
                        data-id="${it.id}" data-name="${it.name}">
                  ${colorDot}
                  <div class="closet-tile-name">${it.name}</div>
                  <div class="closet-tile-price">${owned ? '✅ 已擁有' : `🪙 ${it.price}`}</div>
                </button>
              `;
            }).join('')}
          </div>

          <div class="closet-preview-footer">
            <div class="preview-item-desc">
              <strong>${selectedItem ? selectedItem.name : ''}</strong>：${selectedItem ? selectedItem.desc : ''}
            </div>
            <button class="kid-btn closet-confirm-gold-btn" id="btn-confirm-wardrobe">
              ${isCurrentlyEquipped
                ? '✨ 目前正在穿著中！'
                : (isOwned
                  ? `✨ 換上「${selectedItem.name}」`
                  : `🪙 花 ${selectedItem.price} 金幣換上新衣服！`)}
            </button>
          </div>
        </aside>
      `;

      drawer.querySelector('#btn-close-closet').onclick = () => {
        rewardSys.syncGugaAppearance();
        if (window.scene3D && window.scene3D.exitClosetStage) window.scene3D.exitClosetStage();
        if (hubOverlay) hubOverlay.classList.remove('hidden');
        drawer.remove();
      };

      drawer.querySelectorAll('.closet-cat-btn').forEach(btn => {
        btn.onclick = () => {
          if (window.soundSystem) window.soundSystem.playPop();
          activeCat = btn.dataset.cat;
          renderDrawer();
        };
      });

      drawer.querySelectorAll('.closet-item-tile').forEach(tile => {
        tile.onmouseenter = () => {
          if (window.soundSystem && window.soundSystem.speakAssist) {
            window.soundSystem.speakAssist(tile.dataset.name);
          }
        };
        tile.onclick = () => {
          if (window.soundSystem) window.soundSystem.playPop();
          previewState[activeCat] = tile.dataset.id;
          if (window.scene3D && window.scene3D.guga) {
            window.scene3D.guga.updateAppearance(previewState.suit, previewState.head, previewState.back);
          }
          renderDrawer();
        };
      });

      const confirmBtn = drawer.querySelector('#btn-confirm-wardrobe');
      confirmBtn.onclick = () => {
        const res = rewardSys.buyAndEquipItem(activeCat, selectedId);
        if (res.ok) {
          if (window.soundSystem) {
            window.soundSystem.playSuccess();
            if (res.item && res.item.voice) window.soundSystem.speak(res.item.voice);
          }
          if (window.confetti) window.confetti({ particleCount: 75, spread: 70, origin: { x: 0.35, y: 0.6 } });
          if (window.scene3D && window.scene3D.guga) {
            window.scene3D.guga.cheer();
            window.scene3D.spawnBurstParticles(
              window.scene3D.guga.group.position.clone().add(new THREE.Vector3(0, 1.8, 0)),
              0xffd32a, 16
            );
          }
          renderDrawer();
        } else {
          if (window.soundSystem) {
            window.soundSystem.playBoing();
            window.soundSystem.speak('金幣還差一點點喔！去學習小島玩一輪探索就能賺到好多金幣囉！');
          }
          confirmBtn.innerText = `🪙 需要 ${selectedItem.price} 金幣（快去學習賺金幣吧！）`;
        }
      };
    };

    document.body.appendChild(drawer);
    renderDrawer();
  }

  // ==========================================
  // 🎁 每日簽到抽獎轉盤 (Daily Lucky Wheel)
  // ==========================================
  openDailyWheelModal() {
    const modal = document.createElement('div');
    modal.className = 'custom-app-modal';
    const canClaim = window.rewardSystem.canCheckInToday();

    modal.innerHTML = `
      <div class="modal-card-box wheel-modal-card">
        <div class="modal-card-header">
          <h2>🎁 咕嘎每日簽到幸運大轉盤</h2>
          <button class="modal-close-btn" id="btn-close-wheel">✕</button>
        </div>

        <div style="display: flex; align-items: center; justify-content: center; gap: 15px; margin: 10px 0;">
          <img src="assets/img/guga_front.png" alt="咕嘎" style="width: 85px; height: auto; filter: drop-shadow(0 4px 8px rgba(0,0,0,0.2));">
          <p class="wheel-desc" style="margin: 0; text-align: left;">每天登入都有一次免費旋轉機會，領取咕嘎為你準備的金幣與禮物喔！</p>
        </div>

        <div class="wheel-canvas-container">
          <div class="wheel-pointer-pin">🔻</div>
          <div class="lucky-wheel-disc" id="lucky-wheel-disc">
            <div class="wheel-slice s1">🪙 30</div>
            <div class="wheel-slice s2">🪙 40</div>
            <div class="wheel-slice s3">🪙 50</div>
            <div class="wheel-slice s4">🪙 80</div>
          </div>
        </div>

        <div class="wheel-actions-row">
          <button class="kid-btn kid-btn-action" id="btn-spin-wheel" ${!canClaim ? 'disabled' : ''}>
            ${canClaim ? '🎯 轉動幸運大轉盤！' : '明天再來簽到喔 ✨'}
          </button>
        </div>
        <div class="wheel-win-display" id="wheel-win-msg"></div>
      </div>
    `;

    document.body.appendChild(modal);
    document.getElementById('btn-close-wheel').onclick = () => modal.remove();

    const spinBtn = document.getElementById('btn-spin-wheel');
    const disc = document.getElementById('lucky-wheel-disc');

    if (spinBtn && canClaim) {
      spinBtn.onclick = () => {
        spinBtn.disabled = true;
        const randomDeg = 1800 + Math.floor(Math.random() * 360);
        disc.style.transition = 'transform 3.5s cubic-bezier(0.15, 0.9, 0.3, 1.0)';
        disc.style.transform = `rotate(${randomDeg}deg)`;

        let tickInterval = setInterval(() => {
          if (window.soundSystem) window.soundSystem.playWheelTick();
        }, 120);

        setTimeout(() => {
          clearInterval(tickInterval);
          const prizeCoins = [30, 40, 50, 80][Math.floor(Math.random() * 4)];
          window.rewardSystem.claimDailyReward(prizeCoins);

          if (window.soundSystem) {
            window.soundSystem.playSuccess();
            window.soundSystem.speak(`太棒了！今天抽到了 ${prizeCoins} 枚金幣！`);
          }
          if (window.confetti) {
            window.confetti({ particleCount: 90, spread: 80 });
          }

          document.getElementById('wheel-win-msg').innerHTML = `🎉 恭喜獲得每日簽到大獎：🪙 ${prizeCoins} 金幣！`;
        }, 3600);
      };
    }
  }

  // ==========================================
  // 🎡 遊樂園島底部輕量半透明登車氣泡 & 原地沉浸搭乘 HUD (徹底取消另外彈出視窗)
  // ==========================================
  hideRideBoardingBubble() {
    const bubble = document.getElementById('ride-boarding-bubble');
    if (bubble) {
      bubble.classList.add('hidden');
      bubble.innerHTML = '';
    }
    this.activeBubbleRideId = null;
    this.activeBubbleSource = null;
  }

  showRideBoardingBubble(rideId, source = 'click') {
    const rewardSys = window.rewardSystem;
    const ride = rewardSys && rewardSys.ridesCatalog && rewardSys.ridesCatalog[rideId];
    if (!ride) return;
    if (window.scene3D && window.scene3D.currentMode === 'park_riding') return;

    const bubble = document.getElementById('ride-boarding-bubble');
    if (!bubble) return;

    this.activeBubbleRideId = rideId;
    this.activeBubbleSource = source;
    const isVip = rewardSys.isRideVip(rideId);
    const coins = rewardSys.state.coins;

    bubble.innerHTML = `
      <div class="boarding-bubble-inner">
        <div class="boarding-bubble-info">
          <div class="boarding-bubble-title-row">
            <span class="boarding-ride-name">${ride.name}</span>
            <span class="boarding-duration-tag">⏱️ ${ride.duration} 秒</span>
            <span class="boarding-wallet-tag">🪙 ${coins}</span>
          </div>
          <p class="boarding-ride-desc">${ride.desc}</p>
        </div>
        <div class="boarding-bubble-actions">
          ${isVip
            ? `<button class="kid-btn kid-btn-success boarding-action-btn" id="btn-bubble-vip-board">
                 👑 VIP 免費立即搭乘！
               </button>`
            : `
               <button class="kid-btn kid-btn-primary boarding-action-btn" id="btn-bubble-single-board">
                 🎟️ 單次搭乘 (🪙 ${ride.singlePrice})
               </button>
               <button class="kid-btn kid-btn-warning boarding-action-btn" id="btn-bubble-vip-unlock">
                 👑 VIP 暢遊 (🪙 ${ride.vipPrice})
               </button>
              `
          }
          <button class="boarding-close-x" id="btn-bubble-dismiss" title="稍後再搭">✕</button>
        </div>
      </div>
    `;
    bubble.classList.remove('hidden');

    const dismissBtn = document.getElementById('btn-bubble-dismiss');
    if (dismissBtn) {
      dismissBtn.onclick = () => {
        if (window.soundSystem) window.soundSystem.playPop();
        this.hideRideBoardingBubble();
      };
    }

    const vipBoardBtn = document.getElementById('btn-bubble-vip-board');
    if (vipBoardBtn) {
      vipBoardBtn.onclick = () => {
        if (window.soundSystem) window.soundSystem.playPop();
        this.hideRideBoardingBubble();
        this.startRideExperience(rideId);
      };
    }

    const singleBtn = document.getElementById('btn-bubble-single-board');
    if (singleBtn) {
      singleBtn.onclick = () => {
        if (rewardSys.spendCoins(ride.singlePrice)) {
          if (window.soundSystem) window.soundSystem.playCoin();
          this.hideRideBoardingBubble();
          this.startRideExperience(rideId);
        } else {
          if (window.soundSystem) {
            window.soundSystem.playBoing();
            window.soundSystem.speak('金幣還差一點點喔！去學習小島完成探索就能賺到好多金幣囉！');
          }
          singleBtn.innerText = `🪙 需 ${ride.singlePrice} 金幣（去學習賺金幣！）`;
        }
      };
    }

    const vipUnlockBtn = document.getElementById('btn-bubble-vip-unlock');
    if (vipUnlockBtn) {
      vipUnlockBtn.onclick = () => {
        if (rewardSys.unlockVipRide(rideId)) {
          if (window.soundSystem) {
            window.soundSystem.playSuccess();
            window.soundSystem.speak(`恭喜解鎖${ride.name} VIP 永久暢遊！以後隨時都能免費玩囉！`);
          }
          if (window.confetti) window.confetti({ particleCount: 70, spread: 65, origin: { y: 0.78 } });
          this.hideRideBoardingBubble();
          this.startRideExperience(rideId);
        } else {
          if (window.soundSystem) {
            window.soundSystem.playBoing();
            window.soundSystem.speak('VIP 金幣還差一點點喔，可以先買單次體驗券玩玩看！');
          }
        }
      };
    }
  }

  // 相容舊呼叫：若外部呼叫 openWonderParkModal，改為航向遊樂園島或顯示輕量氣泡（絕不開獨立大彈窗）
  openWonderParkModal(defaultRideId = 'ferris') {
    if (this.currentIsland !== 'park') {
      this.sailToIsland('park');
    } else {
      this.showRideBoardingBubble(defaultRideId, 'menu');
    }
  }

  // 原地進入遊樂設施搭乘模式 (僅保留極簡半透明懸浮按鈕，背景即時呈現全島 4 座設施與外圍海洋)
  startRideExperience(rideId) {
    if (!window.scene3D) return;

    this.hideRideBoardingBubble();
    document.getElementById('subject-overlay').classList.add('hidden');
    document.getElementById('hub-overlay').classList.add('hidden');
    const dockPrompt = document.getElementById('dock-prompt');
    if (dockPrompt) dockPrompt.classList.add('hidden');

    window.scene3D.launchRide(rideId);

    const hud = document.getElementById('ride-hud-overlay');
    hud.classList.remove('hidden');

    const rideNames = {
      ferris: '🎡 夢幻摩天輪',
      coaster: '🎢 雲霄飛車',
      pirate: '🏴‍☠️ 海盜船',
      bumper: '🚗 碰碰車競技場'
    };
    document.getElementById('ride-current-name').innerText = rideNames[rideId] || '';

    const camBtn = document.getElementById('btn-ride-cam-switch');
    if (camBtn) {
      camBtn.style.display = 'inline-flex';
      camBtn.innerText = '🎥 切換視角 (V)';
    }

    // 清除舊的專屬互動控制列與虛擬方向盤並建立極簡半透明控制列
    const oldCtrl = document.getElementById('ride-interactive-dock');
    if (oldCtrl) oldCtrl.remove();
    const oldWheel = document.getElementById('virtual-wheel-pad');
    if (oldWheel) oldWheel.remove();

    const dock = document.createElement('div');
    dock.id = 'ride-interactive-dock';
    dock.className = 'ride-interactive-dock';

    if (rideId === 'ferris') {
      dock.innerHTML = `
        <div class="ride-stat-pill">⏱️ <span id="ride-timer-sec">40</span> 秒</div>
        <button class="kid-btn ride-translucent-action-btn" id="btn-ride-sparkle">✨ 開心揮手撒星星 (Space)</button>
      `;
    } else if (rideId === 'coaster') {
      dock.innerHTML = `
        <div class="ride-stat-pill">⏱️ <span id="ride-timer-sec">35</span> 秒</div>
        <div class="ride-stat-pill">🎥 按 <strong>V</strong> 切換第一／第三人稱視角</div>
      `;
    } else if (rideId === 'pirate') {
      dock.innerHTML = `
        <div class="ride-stat-pill">⏱️ <span id="ride-timer-sec">40</span> 秒 ｜ 擺幅 <span id="pirate-angle-deg">16</span>°</div>
        <button class="kid-btn ride-translucent-action-btn hand-pulse-btn" id="btn-ride-push">🖐️ 推一把 (Space)</button>
      `;
    } else if (rideId === 'bumper') {
      dock.innerHTML = `
        <div class="ride-stat-pill">⏱️ <span id="ride-timer-sec">60</span> 秒</div>
        <div class="ride-stat-pill">⭐ 碰碰 <span id="bumper-hits-cnt">0</span> 次</div>
        <div class="ride-stat-pill">🪙 金幣 <span id="bumper-coins-cnt">0</span> 枚</div>
      `;
      const wheelEl = document.createElement('div');
      wheelEl.id = 'virtual-wheel-pad';
      wheelEl.className = 'virtual-wheel-pad';
      wheelEl.title = '按住拖曳控制碰碰車方向（亦支援 WASD / 方向鍵）';
      wheelEl.innerHTML = '<div class="virtual-wheel-knob" id="virtual-wheel-knob">🚗</div>';
      hud.appendChild(wheelEl);
    }
    hud.appendChild(dock);

    const sparkleBtn = document.getElementById('btn-ride-sparkle');
    if (sparkleBtn) sparkleBtn.onclick = () => window.scene3D.triggerRideAction();
    const pushBtn = document.getElementById('btn-ride-push');
    if (pushBtn) pushBtn.onclick = () => window.scene3D.triggerRideAction();

    // 綁定碰碰車左下角半透明虛擬方向盤 (支援滑鼠與觸控)
    const wheelPad = document.getElementById('virtual-wheel-pad');
    const wheelKnob = document.getElementById('virtual-wheel-knob');
    if (wheelPad && wheelKnob) {
      let dragging = false;
      const updateStick = (clientX, clientY) => {
        const rect = wheelPad.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const maxR = rect.width * 0.36;
        let dx = clientX - cx;
        let dy = clientY - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > maxR) {
          dx = (dx / dist) * maxR;
          dy = (dy / dist) * maxR;
        }
        wheelKnob.style.transform = `translate(${dx}px, ${dy}px)`;
        window.scene3D.setVirtualSteering(dx / maxR, dy / maxR);
      };
      const resetStick = () => {
        dragging = false;
        wheelKnob.style.transform = 'translate(0px, 0px)';
        window.scene3D.setVirtualSteering(0, 0);
      };
      wheelPad.onpointerdown = (e) => { dragging = true; wheelPad.setPointerCapture(e.pointerId); updateStick(e.clientX, e.clientY); };
      wheelPad.onpointermove = (e) => { if (dragging) updateStick(e.clientX, e.clientY); };
      wheelPad.onpointerup = resetStick;
      wheelPad.onpointercancel = resetStick;
    }

    // 即時更新 HUD 狀態
    window.scene3D.onRideStatusUpdate = (info) => {
      const tEl = document.getElementById('ride-timer-sec');
      if (tEl) tEl.innerText = info.remaining;
      const aEl = document.getElementById('pirate-angle-deg');
      if (aEl) aEl.innerText = info.pirateDeg;
      const hEl = document.getElementById('bumper-hits-cnt');
      if (hEl) hEl.innerText = info.bumperHits;
      const cEl = document.getElementById('bumper-coins-cnt');
      if (cEl) cEl.innerText = info.bumperCoins;
    };

    // 體驗時間結束：原地走下設施回到旁邊草地，鏡頭平滑拉回，僅顯示輕量喝采提示（不彈全螢幕視窗！）
    window.scene3D.onRideComplete = (result) => {
      if (window.confetti) window.confetti({ particleCount: 80, spread: 75, origin: { y: 0.65 } });
      let msg = '太好玩了！咕嘎回到遊樂園草地上囉！';
      if (result.rideId === 'ferris') {
        if (window.soundSystem) window.soundSystem.playSuccess();
        msg = '🎡 摩天輪高空之旅完成！從上面看整座星海好漂亮喔！';
      } else if (result.rideId === 'coaster') {
        if (window.soundSystem && window.soundSystem.playStar) window.soundSystem.playStar();
        if (window.rewardSystem) window.rewardSystem.recordCoasterComplete();
        msg = '🎢 雲霄飛車安全進站！獲得「勇敢探險家」榮譽進度！';
      } else if (result.rideId === 'pirate') {
        if (window.soundSystem) window.soundSystem.playSuccess();
        msg = '🏴‍☠️ 海盜船平安停靠！你是超棒的航海小船長！';
      } else if (result.rideId === 'bumper') {
        if (window.soundSystem) window.soundSystem.playSuccess();
        if (window.rewardSystem && result.bumperCoins > 0) {
          window.rewardSystem.addCoins(result.bumperCoins, false);
        }
        msg = `🚗 碰碰車結束囉！總共快樂碰碰 ${result.bumperHits} 次，還撿到 ${result.bumperCoins} 枚金幣！`;
      }
      if (window.soundSystem) window.soundSystem.speak(msg);

      window.scene3D.exitRide();
      hud.classList.add('hidden');
      document.getElementById('hub-overlay').classList.remove('hidden');

      const bubble = document.getElementById('guga-bubble-msg');
      if (bubble) bubble.innerText = msg;
    };
  }

  // ==========================================
  // 🔊 音樂、音效與無障礙語音控制面板
  // ==========================================
  openAudioSettingsModal() {
    const modal = document.createElement('div');
    modal.className = 'custom-app-modal';
    const snd = window.soundSystem;

    modal.innerHTML = `
      <div class="modal-card-box audio-modal-card">
        <div class="modal-card-header">
          <h2>🎛️ 音樂、音效與無障礙語音面板</h2>
          <button class="modal-close-btn" id="btn-close-audio">✕</button>
        </div>

        <div class="audio-control-rows">
          <div class="audio-row">
            <span class="ctrl-label">🎵 背景音樂風格：</span>
            <div class="bgm-styles-row">
              <button class="kid-btn kid-btn-sm ${snd.currentBgmStyle === 'crystal' ? 'kid-btn-primary' : 'kid-btn-nav'} btn-bgm-style" data-style="crystal">💎 水晶八音盒</button>
              <button class="kid-btn kid-btn-sm ${snd.currentBgmStyle === 'carousel' ? 'kid-btn-primary' : 'kid-btn-nav'} btn-bgm-style" data-style="carousel">🎠 旋轉木馬圓舞曲</button>
              <button class="kid-btn kid-btn-sm ${snd.currentBgmStyle === 'jazz' ? 'kid-btn-primary' : 'kid-btn-nav'} btn-bgm-style" data-style="jazz">🎷 歡快木爵士</button>
            </div>
          </div>

          <div class="audio-row">
            <span class="ctrl-label">🔊 背景音樂開關：</span>
            <button class="kid-btn kid-btn-sm ${snd.isBgmPlaying ? 'kid-btn-success' : 'kid-btn-warning'}" id="btn-modal-toggle-bgm">
              ${snd.isBgmPlaying ? '音樂播放中 🎶' : '音樂已暫停 ⏸️'}
            </button>
          </div>

          <div class="audio-row">
            <span class="ctrl-label">🗣️ 懸停/焦點自動語音導讀：</span>
            <button class="kid-btn kid-btn-sm ${snd.assistVoiceEnabled ? 'kid-btn-success' : 'kid-btn-secondary'}" id="btn-toggle-assist-voice">
              ${snd.assistVoiceEnabled ? '✅ 已啟用自動朗讀' : '❌ 已關閉自動朗讀'}
            </button>
          </div>

          <div class="audio-row">
            <span class="ctrl-label">🔇 一鍵全靜音：</span>
            <button class="kid-btn kid-btn-sm ${snd.isMuted ? 'kid-btn-warning' : 'kid-btn-nav'}" id="btn-toggle-mute">
              ${snd.isMuted ? '🔇 目前已靜音' : '🔊 正常有聲'}
            </button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    document.getElementById('btn-close-audio').onclick = () => modal.remove();

    modal.querySelectorAll('.btn-bgm-style').forEach(b => {
      b.onclick = () => {
        const style = b.getAttribute('data-style');
        snd.switchBgmStyle(style);
        modal.remove();
        this.openAudioSettingsModal();
      };
    });

    document.getElementById('btn-modal-toggle-bgm').onclick = () => {
      snd.toggleBgm();
      modal.remove();
      this.openAudioSettingsModal();
    };

    document.getElementById('btn-toggle-assist-voice').onclick = () => {
      snd.assistVoiceEnabled = !snd.assistVoiceEnabled;
      modal.remove();
      this.openAudioSettingsModal();
    };

    document.getElementById('btn-toggle-mute').onclick = () => {
      snd.isMuted = !snd.isMuted;
      modal.remove();
      this.openAudioSettingsModal();
    };
  }

  // 榮譽樹屋
  renderTrophyRoom(container) {
    const state = window.rewardSystem.state;
    container.innerHTML = `
      <div class="trophy-room-view">
        <div class="trophy-header-banner">
          <h2>🌟 榮譽殿堂 (已收集 ${state.stars} 顆金色星星 ｜ 🪙 ${state.coins} 金幣)</h2>
          <p>完成注音、英語、數學、自然學習挑戰，即可解鎖閃閃發亮的勳章與趣味貼紙！</p>
        </div>

        <div class="trophy-sections-grid">
          <div class="trophy-card-block">
            <h3>🎖️ 我的榮譽勳章牆</h3>
            <div class="badges-wall-flex">
              ${window.rewardSystem.allBadges.map(b => {
                const isEarned = state.unlockedBadges.includes(b.id);
                return `
                  <div class="badge-item ${isEarned ? 'unlocked' : 'locked'}">
                    <div class="badge-emoji-box">${b.icon}</div>
                    <div class="badge-item-title">${b.title}</div>
                    <div class="badge-item-desc">${b.desc}</div>
                    <span class="badge-status-tag">${isEarned ? '✅ 已榮獲' : '🔒 待挑戰'}</span>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <div class="trophy-card-block">
            <h3>🎨 趣味收集貼紙簿</h3>
            <div class="stickers-book-grid">
              ${window.rewardSystem.allStickers.map(st => {
                const isOwned = state.unlockedStickers.includes(st.emoji);
                return `
                  <div class="sticker-slot ${isOwned ? 'owned' : 'missing'}">
                    <span class="st-emoji">${isOwned ? st.emoji : '❓'}</span>
                    <span class="st-name">${isOwned ? st.name : '未獲得'}</span>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // 課綱指引
  renderTeacherGuide(container) {
    container.innerHTML = `
      <div class="guide-view-container">
        <div class="guide-paper-card">
          <h2>📚 幼稚園大班 (5~6歲幼小銜接) 課程與群島世界觀規範</h2>
          <p class="guide-subtitle">主角：咕嘎 (Guga) 企鵝布偶裝小精靈 ｜ 國立編譯館與教育部教保課程標準設計</p>
          <hr style="border: none; border-top: 2px dashed #ff9f43; margin: 20px 0;" />

          <div class="guide-subject-section">
            <h3>🏝️ 1. 群島世界觀與搭小船航海系統</h3>
            <ul>
              <li><strong>咕嘎樹屋小島：</strong>家園基地，包含雙層童話樹屋、更衣室、簽到轉盤與榮譽樹洞。</li>
              <li><strong>四大領域大島：</strong>國語注音王國島、英語星光學院島、數學探險農場島、自然奇妙星球島。</li>
              <li><strong>搭乘小船航行：</strong>點擊碼頭或航海羅盤圖，搭乘小企鵝木舟在星海破浪航行，支援立即靠岸。</li>
            </ul>
          </div>

          <div class="guide-subject-section">
            <h3>🎮 2. 操作與無障礙支援</h3>
            <ul>
              <li><strong>鍵盤操作：</strong>支援 WASD / 方向鍵控制咕嘎在各島嶼漫遊走動、Space 跳躍與互動。</li>
              <li><strong>懸停朗讀：</strong>所有按鈕、題目和卡片均有語音導讀，適合不識字幼兒獨立探訪。</li>
              <li><strong>金幣經濟：</strong>答對小測驗獎勵金幣，可用於換裝企鵝布偶裝與搭乘 3D 遊樂設施。</li>
            </ul>
          </div>

          <div class="guide-admin-actions">
            <button class="kid-btn kid-btn-warning" id="btn-reset-data">⚠️ 重置所有學習紀錄與金幣</button>
            <button class="kid-btn kid-btn-primary" id="btn-back-from-guide">🏠 回到主島</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('btn-back-from-guide').onclick = () => this.navigateTo('hub');
    document.getElementById('btn-reset-data').onclick = () => {
      if (confirm('確定要清空所有星星、金幣與紀錄重新開始嗎？')) {
        window.rewardSystem.reset();
        alert('進度已重置完成！');
        location.reload();
      }
    };
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.app = new App();

  // 設施 HUD 原地離開與第一/第三人稱視角切換綁定
  const exitRideBtn = document.getElementById('btn-exit-ride');
  if (exitRideBtn) {
    exitRideBtn.onclick = () => {
      if (window.soundSystem) window.soundSystem.playPop();
      if (window.scene3D) window.scene3D.exitRide();
      document.getElementById('ride-hud-overlay').classList.add('hidden');
      document.getElementById('hub-overlay').classList.remove('hidden');
    };
  }

  const camSwitchBtn = document.getElementById('btn-ride-cam-switch');
  if (camSwitchBtn) {
    camSwitchBtn.onclick = () => {
      if (window.soundSystem) window.soundSystem.playPop();
      if (window.scene3D) {
        const mode = window.scene3D.toggleRideCameraMode();
        camSwitchBtn.innerText = (mode === 'first') ? '🎥 切換第三人稱視角 (V)' : '🎥 切換第一人稱視角 (V)';
      }
    };
  }
});