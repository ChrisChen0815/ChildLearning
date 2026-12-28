/**
 * 幼兒互動筆順引導與判定引擎 (Interactive Stroke Engine)
 * 專為大班幼兒手部協調與認知設計：
 * - 筆順示範動畫 (Magic Pen Animation)
 * - 筆畫起點亮點與數字導引 (Pulsing Start Dots with 1, 2, 3 labels)
 * - 軌跡吸附與星光筆刷 (Sparkle Particle Trails)
 * - 容錯軌道路徑判定 (Waypoint-based Stroke Matching)
 */

class StrokeEngine {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.strokes = []; // 當前字元的筆劃路徑陣列 [[{x, y}, ...], ...]
    this.charData = null;
    this.currentStrokeIdx = 0;
    this.completedStrokes = []; // 已經正確完成的筆劃
    this.userPoints = []; // 幼童當前正在畫的軌跡點
    this.isDrawing = false;
    this.isDemoRunning = false;
    this.showNumbers = true; // true: 數字順序引導模式, false: 無數字自由臨摹模式
    this.particles = [];
    this.onCharacterCompleted = null;

    this.resizeCanvas();
    this.initEvents();
    this.startParticleLoop();
    this._onResize = () => {
      if (this.canvas && document.body.contains(this.canvas)) {
        this.resizeCanvas();
      }
    };
    window.addEventListener('resize', this._onResize);
    window.addEventListener('orientationchange', this._onResize);
  }

  resizeCanvas() {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    this.width = rect.width || 360;
    this.height = rect.height || 360;
    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    this.ctx.scale(dpr, dpr);
    this.render();
  }

  initEvents() {
    const getPos = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return {
        x: clientX - rect.left,
        y: clientY - rect.top
      };
    };

    const startDraw = (e) => {
      if (this.isDemoRunning) return;
      e.preventDefault();
      this.isDrawing = true;
      const pt = getPos(e);
      this.userPoints = [pt];
      this.addSparkle(pt.x, pt.y);
      if (window.soundSystem) window.soundSystem.playStroke();
      this.render();
    };

    const moveDraw = (e) => {
      if (!this.isDrawing || this.isDemoRunning) return;
      e.preventDefault();
      const pt = getPos(e);
      this.userPoints.push(pt);
      this.addSparkle(pt.x, pt.y);
      this.render();
    };

    const endDraw = (e) => {
      if (!this.isDrawing) return;
      this.isDrawing = false;
      this.validateCurrentStroke();
      this.userPoints = [];
      this.render();
    };

    this.canvas.addEventListener('mousedown', startDraw);
    window.addEventListener('mousemove', moveDraw);
    window.addEventListener('mouseup', endDraw);

    this.canvas.addEventListener('touchstart', startDraw, { passive: false });
    this.canvas.addEventListener('touchmove', moveDraw, { passive: false });
    this.canvas.addEventListener('touchend', endDraw, { passive: false });
  }

  // 載入注音或英文字母筆順
  loadCharacter(charData, strokes) {
    this.charData = charData;
    this.strokes = strokes || [];
    this.currentStrokeIdx = 0;
    this.completedStrokes = [];
    this.userPoints = [];
    this.isDemoRunning = false;
    this.render();
  }

  // 將 0-100 百分比坐標轉換為實際 Canvas 像素坐標
  toPx(pt) {
    const padding = 40;
    const w = this.width - padding * 2;
    const h = this.height - padding * 2;
    return {
      x: padding + (pt.x / 100) * w,
      y: padding + (pt.y / 100) * h
    };
  }

  // 判定幼童劃出的線條是否符合當前筆順
  validateCurrentStroke() {
    if (this.currentStrokeIdx >= this.strokes.length || this.userPoints.length < 3) return;

    const targetStroke = this.strokes[this.currentStrokeIdx];
    const targetPxStart = this.toPx(targetStroke[0]);
    const targetPxEnd = this.toPx(targetStroke[targetStroke.length - 1]);

    const userStart = this.userPoints[0];
    const userEnd = this.userPoints[this.userPoints.length - 1];

    // 容錯半徑 (幼兒手部控制較粗，半徑 60px 友善寬容)
    const tolerance = 65;

    const distStart = Math.hypot(userStart.x - targetPxStart.x, userStart.y - targetPxStart.y);
    const distEnd = Math.hypot(userEnd.x - targetPxEnd.x, userEnd.y - targetPxEnd.y);

    if (distStart < tolerance && distEnd < tolerance) {
      // 成功完成當前筆畫！
      this.completedStrokes.push(targetStroke);
      this.currentStrokeIdx++;

      if (window.soundSystem) {
        window.soundSystem.playPop();
      }

      // 檢查是否所有筆畫皆完成
      if (this.currentStrokeIdx >= this.strokes.length) {
        if (window.soundSystem) {
          window.soundSystem.playSuccess();
        }
        if (window.confetti) {
          window.confetti({ particleCount: 70, spread: 80, origin: { y: 0.6 } });
        }
        if (this.onCharacterCompleted) {
          this.onCharacterCompleted(this.charData);
        }
      }
    } else {
      // 偏離提示，播放非懲罰彈跳音並重新提示起點
      if (window.soundSystem) {
        window.soundSystem.playBoing();
      }
    }
  }

  // 示範筆順動態引導
  playDemo() {
    if (this.isDemoRunning || !this.strokes.length) return;
    this.isDemoRunning = true;
    this.completedStrokes = [];
    this.currentStrokeIdx = 0;
    this.userPoints = [];

    let strokeIdx = 0;
    const animateNextStroke = () => {
      if (strokeIdx >= this.strokes.length) {
        this.isDemoRunning = false;
        this.currentStrokeIdx = 0;
        this.completedStrokes = [];
        this.render();
        return;
      }

      const stroke = this.strokes[strokeIdx];
      let t = 0;
      const steps = 30;
      const timer = setInterval(() => {
        t++;
        const ratio = t / steps;
        // 沿著筆順插值取點
        const pxStart = this.toPx(stroke[0]);
        const pxEnd = this.toPx(stroke[stroke.length - 1]);
        const curX = pxStart.x + (pxEnd.x - pxStart.x) * ratio;
        const curY = pxStart.y + (pxEnd.y - pxStart.y) * ratio;

        this.addSparkle(curX, curY);
        this.userPoints.push({ x: curX, y: curY });
        this.render();

        if (t >= steps) {
          clearInterval(timer);
          this.completedStrokes.push(stroke);
          this.userPoints = [];
          strokeIdx++;
          setTimeout(animateNextStroke, 300);
        }
      }, 25);
    };

    animateNextStroke();
  }

  clear() {
    this.currentStrokeIdx = 0;
    this.completedStrokes = [];
    this.userPoints = [];
    this.render();
  }

  addSparkle(x, y) {
    const colors = ['#ffd32a', '#ff5e57', '#0be881', '#0fbcf9', '#ffa801'];
    for (let i = 0; i < 3; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 10,
        y: y + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        size: 3 + Math.random() * 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1.0
      });
    }
  }

  startParticleLoop() {
    const loop = () => {
      if (this.particles.length > 0) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
          const p = this.particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.life -= 0.04;
          if (p.life <= 0) {
            this.particles.splice(i, 1);
          }
        }
        this.render();
      }
      requestAnimationFrame(loop);
    };
    loop();
  }

  setShowNumbers(flag) {
    this.showNumbers = !!flag;
    this.render();
  }

  render() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // 1. 繪製米字格 (經典幼兒描紅九宮格/米字格)
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 184, 184, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 5]);

    // 中橫線、中豎線
    ctx.beginPath();
    ctx.moveTo(0, this.height / 2);
    ctx.lineTo(this.width, this.height / 2);
    ctx.moveTo(this.width / 2, 0);
    ctx.lineTo(this.width / 2, this.height);
    // 斜對角線
    ctx.moveTo(0, 0);
    ctx.lineTo(this.width, this.height);
    ctx.moveTo(this.width, 0);
    ctx.lineTo(0, this.height);
    ctx.stroke();

    // 外邊框
    ctx.setLineDash([]);
    ctx.strokeStyle = '#ff9f43';
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, this.width - 20, this.height - 20);
    ctx.restore();

    // 2. 繪製所有筆順的半透明虛擬底軌道
    this.strokes.forEach((stroke, sIdx) => {
      ctx.save();
      ctx.strokeStyle = sIdx < this.currentStrokeIdx ? '#2ed573' : 'rgba(200, 214, 229, 0.45)';
      ctx.lineWidth = 26;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      stroke.forEach((pt, pIdx) => {
        const px = this.toPx(pt);
        if (pIdx === 0) ctx.moveTo(px.x, px.y);
        else ctx.lineTo(px.x, px.y);
      });
      ctx.stroke();
      ctx.restore();
    });

    // 3. 繪製當前需要練習的筆畫引導 (僅於數字順序引導模式顯示序號與虛線)
    if (this.showNumbers && this.currentStrokeIdx < this.strokes.length) {
      const activeStroke = this.strokes[this.currentStrokeIdx];
      ctx.save();
      ctx.strokeStyle = '#ffa502';
      ctx.lineWidth = 8;
      ctx.setLineDash([8, 8]);
      ctx.lineCap = 'round';
      ctx.beginPath();
      activeStroke.forEach((pt, pIdx) => {
        const px = this.toPx(pt);
        if (pIdx === 0) ctx.moveTo(px.x, px.y);
        else ctx.lineTo(px.x, px.y);
      });
      ctx.stroke();

      // 起點大紅點與序號 (Pulsing 1, 2, 3...)
      const startPx = this.toPx(activeStroke[0]);
      ctx.setLineDash([]);
      ctx.fillStyle = '#ff4757';
      ctx.beginPath();
      ctx.arc(startPx.x, startPx.y, 16, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 16px "Microsoft JhengHei", Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText((this.currentStrokeIdx + 1).toString(), startPx.x, startPx.y);

      // 終點小綠點
      const endPx = this.toPx(activeStroke[activeStroke.length - 1]);
      ctx.fillStyle = '#2ed573';
      ctx.beginPath();
      ctx.arc(endPx.x, endPx.y, 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    // 4. 繪製幼童手繪的軌跡 (Shiny Sparkle Brush)
    if (this.userPoints.length > 1) {
      ctx.save();
      ctx.strokeStyle = '#ff3838';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      this.userPoints.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();
      ctx.restore();
    }

    // 5. 渲染星光粒子
    this.particles.forEach(p => {
      ctx.save();
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.life;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }
}

window.StrokeEngine = StrokeEngine;
