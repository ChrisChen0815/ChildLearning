/**
 * 音效、多風格童話 BGM 與無障礙雙語語音合成系統 (Web Audio API + Web Speech API)
 * 升級功能：
 * 1. 3 種不同氛圍的童謠 BGM（水晶八音盒、旋轉木馬圓舞曲、歡快木爵士遊樂場）
 * 2. 獨立音量控制（主音量、BGM 音量、音效音量、一鍵靜音）
 * 3. 懸停與焦點自動語音導航輔助（Assistive Read-Aloud with Debouncing）
 * 4. 金幣拾取、幸運轉盤、碰碰車衝撞、遊樂設施呼嘯、動物叫聲等專屬音效
 */

class SoundSystem {
  constructor() {
    this.audioCtx = null;
    this.isMuted = false;
    this.assistVoiceEnabled = true;

    // 音量設定
    this.masterGain = 1.0;
    this.bgmGain = 0.5;
    this.sfxGain = 0.8;

    // BGM 控制
    this.currentBgmStyle = 'crystal'; // 'crystal' | 'carousel' | 'jazz' | 'none'
    this.isBgmPlaying = false;
    this.bgmTimer = null;
    this.bgmStep = 0;

    // 語音朗讀合成 (Web Speech API)
    this.speechSynth = window.speechSynthesis || null;
    this.speechRate = 0.88;
    this.speechPitch = 1.15;
    this.lastAssistText = '';
    this.assistTimer = null;
  }

  init() {
    if (!this.audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        this.audioCtx = new AudioContext();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  // 播放超柔和暖心卡林巴琴音符 (Warm Kalimba / Music Box with Cascaded Lowpass Filter)
  playSoftKalimba(freq, duration = 0.8, gainFactor = 0.08) {
    if (this.isMuted) return;
    this.init();
    if (!this.audioCtx) return;

    try {
      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const filter = this.audioCtx.createBiquadFilter();
      const gain = this.audioCtx.createGain();

      // 正弦波加上微量泛音，並以低通濾波器消除刺耳高頻
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(700, now);
      filter.Q.setValueAtTime(1.2, now);

      const targetGain = Math.max(0.0001, gainFactor * this.masterGain * this.bgmGain);
      gain.gain.setValueAtTime(0.0001, now);
      // 漸入 0.03 秒消除卡嗒爆音
      gain.gain.linearRampToValueAtTime(targetGain, now + 0.03);
      // 柔和自然長衰減
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.05);
    } catch (e) {
      console.warn('Audio play error:', e);
    }
  }

  // 播放單個合成音符 (升級帶有低通濾波柔化處理)
  playTone(freq, type = 'sine', duration = 0.2, gainFactor = 0.15) {
    if (this.isMuted) return;
    this.init();
    if (!this.audioCtx) return;

    try {
      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const filter = this.audioCtx.createBiquadFilter();
      const gain = this.audioCtx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1200, now);

      const finalGain = gainFactor * this.masterGain * this.sfxGain;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(Math.max(0.001, finalGain), now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start(now);
      osc.stop(now + duration);
    } catch (e) {
      console.warn('Audio play error:', e);
    }
  }

  // 1. 泡泡點擊聲
  playPop() {
    if (this.isMuted) return;
    this.init();
    if (!this.audioCtx) return;
    const now = this.audioCtx.currentTime;
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(450, now);
    osc.frequency.exponentialRampToValueAtTime(900, now + 0.08);

    const v = 0.2 * this.masterGain * this.sfxGain;
    gain.gain.setValueAtTime(v, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(this.audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  // 2. 金幣拾取清脆聲 🪙
  playCoin() {
    if (this.isMuted) return;
    this.playTone(987.77, 'sine', 0.12, 0.2); // B5
    setTimeout(() => {
      this.playTone(1318.51, 'triangle', 0.25, 0.25); // E6
    }, 70);
  }

  // 3. 轉盤指針滴答聲
  playWheelTick() {
    if (this.isMuted) return;
    this.playTone(800 + Math.random() * 200, 'triangle', 0.04, 0.12);
  }

  // 4. 碰碰車衝撞 Q 彈聲 🚗
  playBump() {
    if (this.isMuted) return;
    this.init();
    if (!this.audioCtx) return;
    const now = this.audioCtx.currentTime;
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.linearRampToValueAtTime(80, now + 0.18);

    const v = 0.25 * this.masterGain * this.sfxGain;
    gain.gain.setValueAtTime(v, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc.connect(gain);
    gain.connect(this.audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  // 5. 雲霄飛車/海盜船呼嘯風聲 🎢
  playWoosh() {
    if (this.isMuted) return;
    this.init();
    if (!this.audioCtx) return;
    const now = this.audioCtx.currentTime;
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(500, now + 0.25);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.6);

    const v = 0.18 * this.masterGain * this.sfxGain;
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(v, now + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

    osc.connect(gain);
    gain.connect(this.audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.7);
  }

  // 6. 答對時的歡樂和弦
  playSuccess() {
    if (this.isMuted) return;
    const chords = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    chords.forEach((freq, idx) => {
      setTimeout(() => {
        this.playTone(freq, 'triangle', 0.35, 0.22);
      }, idx * 85);
    });
  }

  // 7. 收集星星閃耀聲
  playStar() {
    if (this.isMuted) return;
    const notes = [659.25, 830.61, 987.77, 1318.51];
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        this.playTone(freq, 'sine', 0.25, 0.18);
      }, idx * 60);
    });
  }

  // 8. ⛵ 輪船/小船啟航汽笛聲
  playShipHorn() {
    if (this.isMuted) return;
    this.playTone(261.63, 'sawtooth', 0.5, 0.22); // C4
    setTimeout(() => {
      this.playTone(329.63, 'sawtooth', 0.6, 0.2); // E4
    }, 120);
  }

  // 9. 🌊 航海波浪與水花拍打聲
  playWaterWaves() {
    if (this.isMuted) return;
    this.init();
    if (!this.audioCtx) return;
    const now = this.audioCtx.currentTime;
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.35);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.9);

    const v = 0.18 * this.masterGain * this.sfxGain;
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(v, now + 0.35);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.95);

    osc.connect(gain);
    gain.connect(this.audioCtx.destination);
    osc.start(now);
    osc.stop(now + 1.0);
  }

  // 8. 溫和卡通彈跳聲
  playBoing() {
    if (this.isMuted) return;
    this.init();
    if (!this.audioCtx) return;
    const now = this.audioCtx.currentTime;
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.linearRampToValueAtTime(140, now + 0.18);

    const v = 0.18 * this.masterGain * this.sfxGain;
    gain.gain.setValueAtTime(v, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc.connect(gain);
    gain.connect(this.audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  // 9. 筆順星光筆刷聲
  playStroke() {
    if (this.isMuted) return;
    const freq = 600 + Math.random() * 300;
    this.playTone(freq, 'sine', 0.08, 0.08);
  }

  // 10. 動物趣味叫聲合成 (企鵝、獅子、大象、北極熊)
  playAnimalSound(type) {
    if (this.isMuted) return;
    this.init();
    if (!this.audioCtx) return;
    const now = this.audioCtx.currentTime;

    if (type === 'penguin') {
      // 企鵝嘎嘎叫 (兩聲急促上揚)
      this.playTone(550, 'sawtooth', 0.12, 0.15);
      setTimeout(() => this.playTone(680, 'sawtooth', 0.15, 0.18), 120);
    } else if (type === 'lion') {
      // 獅子低沉怒吼
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(80, now + 0.5);
      gain.gain.setValueAtTime(0.25 * this.masterGain * this.sfxGain, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.55);
    } else if (type === 'elephant') {
      // 大象長鳴 (高亢滑音)
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(350, now);
      osc.frequency.linearRampToValueAtTime(650, now + 0.25);
      osc.frequency.linearRampToValueAtTime(450, now + 0.55);
      gain.gain.setValueAtTime(0.2 * this.masterGain * this.sfxGain, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.6);
    } else if (type === 'bear') {
      // 北極熊溫和低吼
      this.playTone(110, 'sawtooth', 0.35, 0.2);
    }
  }

  // 11. 多風格童話 BGM 循環引擎
  switchBgmStyle(style = 'crystal') {
    this.currentBgmStyle = style;
    if (this.isBgmPlaying) {
      this.startBgmLoop();
    }
  }

  toggleBgm() {
    this.init();
    this.isBgmPlaying = !this.isBgmPlaying;
    if (this.isBgmPlaying) {
      this.startBgmLoop();
      return true;
    } else {
      this.stopBgmLoop();
      return false;
    }
  }

  startBgmLoop() {
    if (this.bgmTimer) clearInterval(this.bgmTimer);
    this.bgmStep = 0;

    let melody = [];
    let intervalMs = 600; // 慢節奏 50 BPM，溫潤舒緩

    if (this.currentBgmStyle === 'crystal') {
      // 暖心卡林巴琴 / 水晶八音盒：超柔和搖籃曲 (C - Em - F - G 療癒和弦分解)
      melody = [
        261.63, 329.63, 392.00, 523.25,  // C4, E4, G4, C5
        440.00, 349.23, 392.00, 0,       // A4, F4, G4, 停頓
        329.63, 261.63, 293.66, 392.00,  // E4, C4, D4, G4
        261.63, 0, 0, 0                  // C4, 呼吸
      ];
      intervalMs = 580;
    } else if (this.currentBgmStyle === 'carousel') {
      // 旋轉木馬圓舞曲：溫和八音盒慢板 3/4 拍
      melody = [
        392.00, 493.88, 523.25, 0,
        493.88, 440.00, 392.00, 0,
        329.63, 392.00, 440.00, 0
      ];
      intervalMs = 480;
    } else if (this.currentBgmStyle === 'jazz') {
      // 碰碰車與遊樂場：溫暖木質低音與柔和跳音
      melody = [
        261.63, 0, 329.63, 0, 392.00, 0, 440.00, 0,
        392.00, 0, 329.63, 0, 293.66, 0, 261.63, 0
      ];
      intervalMs = 420;
    }

    this.bgmTimer = setInterval(() => {
      if (!this.isBgmPlaying || this.isMuted) return;
      const note = melody[this.bgmStep % melody.length];
      if (note > 0) {
        // 主旋律音符（卡林巴琴柔和音色）
        this.playSoftKalimba(note, 0.9, 0.045);

        // 偶數拍加入極柔和的低音大提琴/基音伴奏
        if (this.bgmStep % 4 === 0) {
          this.playSoftKalimba(note * 0.5, 1.4, 0.025);
        }
      }
      this.bgmStep++;
    }, intervalMs);
  }

  stopBgmLoop() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  // 12. 無障礙懸停與焦點語音輔助 (Debounced Assistive Speech)
  speakAssist(text, lang = 'zh-TW') {
    if (!this.assistVoiceEnabled || this.isMuted || !text) return;
    if (text === this.lastAssistText) return;

    if (this.assistTimer) clearTimeout(this.assistTimer);
    this.assistTimer = setTimeout(() => {
      this.lastAssistText = text;
      this.speak(text, lang);
    }, 280);
  }

  // 13. 語音朗讀合成
  speak(text, lang = 'zh-TW', onEnd = null) {
    if (!this.speechSynth || this.isMuted) return;
    try {
      this.speechSynth.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = this.speechRate;
      utterance.pitch = this.speechPitch;

      const voices = this.speechSynth.getVoices();
      if (voices && voices.length > 0) {
        if (lang.startsWith('zh')) {
          const twVoice = voices.find(v =>
            v.lang.replace('_', '-').toLowerCase().includes('zh-tw') ||
            v.name.includes('Taiwan') || v.name.includes('Yating') ||
            v.name.includes('Hanhan') || v.name.includes('Mei-Jia')
          );
          if (twVoice) utterance.voice = twVoice;
        } else if (lang.startsWith('en')) {
          const enVoice = voices.find(v =>
            (v.lang.toLowerCase().includes('en-us') || v.lang.toLowerCase().includes('en')) &&
            (v.name.includes('Natural') || v.name.includes('Zira') || v.name.includes('Samantha'))
          );
          if (enVoice) utterance.voice = enVoice;
        }
      }

      if (onEnd) utterance.onend = onEnd;
      this.speechSynth.speak(utterance);
    } catch (e) {
      console.warn('Speech synthesis error:', e);
    }
  }
}

window.soundSystem = new SoundSystem();
