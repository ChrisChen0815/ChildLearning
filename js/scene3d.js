/**
 * 奇幻星際幼幼學園 3D - 旗艦級繪本公仔 3D 美術與 PBR 渲染引擎 (Neon Rebuild v5.0)
 *
 * 全面升級特色：
 * 1. 【繪本級 PBR 渲染管線】：
 *    - WebGLRenderer (antialias, PCFSoftShadowMap, ACESFilmicToneMapping, sRGBEncoding)
 *    - 漸層童話天空穹頂 + 太陽微光 + 三點暖色光影 (HemisphereLight + 2048px DirectionalLight + RimLight)
 *    - 全面 MeshStandardMaterial / MeshPhysicalMaterial (clearcoat 清漆高光、roughness、metalness)
 *    - 100% 離線 HTML5 CanvasTexture 程序化紋理 (動漫眼腮紅、木紋、手繪草坪、細沙、鵝卵石、馬戲團條紋、岩壁)
 * 2. 【主角咕嘎 (Guga) 高精細公仔重構 (100% 參照 咕嘎.jpg)】：
 *    - LatheGeometry 圓潤梨形企鵝布偶身軀、雪白立體肚皮、曲線翹尾、高舉企鵝雙翼、圓潤三趾小腳丫
 *    - 企鵝連身兜帽 (黃色立體小鳥喙 + 黑白雙環卡通大眼) + 9 縷分層齊瀏海 + 側邊髮束 + 銀色雙線髮夾
 *    - 精密 UV 映射動漫漸層大眼、空氣感粉嫩腮紅與開心微笑
 *    - 金屬拉絲科技項圈 + 正面不對稱銀色大扣環 + 背面科技控制盒與發光紅色 LED 指示燈
 *    - 企鵝搖擺步伐 (Waddle)、自然呼吸 (Breath)、答對歡呼跳躍 (Cheer)
 * 3. 【波光粼粼動態水面與多層次浮空島嶼】：
 *    - 96x96 高細分 MeshPhysicalMaterial 海洋 (clearcoat: 1.0, roughness: 0.12)，雙重正弦波頂點即時更新與法向量重算
 *    - 倒錐形浮空岩壁 -> 金黃沙灘 -> 呼吸浪花環 -> 翠綠起伏草坪 -> 獨立立體鵝卵石彎曲步道
 *    - 精緻童話果樹 (盤根木紋樹幹 + 分叉樹枝 + 7 顆高細分二十面體蓬鬆樹冠 + Clearcoat 糖果光澤紅蘋果 + 紅白斑點蘑菇)
 *    - 六大島嶼專屬精緻 3D 建築地標 (童話樹屋、注音積木城堡、星光天文台、荷蘭風車磨坊、玻璃溫室、迷你摩天輪樂園)
 * 4. 【大型 3D 遊樂設施細節深化】：
 *    - 雲霄飛車 (CatmullRomCurve3 雙鋼軌 + 白色枕木 + 落地鋼柱 + 三節流線列車 + 第一/第三人稱視角)
 *    - 旋轉木馬 (雙層金邊底座 + 華麗金柱 + 紅白馬戲團頂棚 + 24 顆發光燈泡 + 6 匹立體彩馬交錯起伏)
 *    - 海盜船 (金屬 A 字架 + 木紋大帆船 + 鐘擺擺盪) & 碰碰車競技場 (防撞橡膠圈 + 車頭燈 + 火花天線)
 */

// ==========================================
// 🎨 程序化高精細紋理產生器 (ProceduralTextures)
// ==========================================
class ProceduralTextures {
  static _cache = {};

  static get(key, generator) {
    if (!this._cache[key]) {
      this._cache[key] = generator();
    }
    return this._cache[key];
  }

  // 1. 咕嘎精緻動漫公仔臉部貼圖 (1024x512 球面精準投影，絕不拉伸變形)
  static createGugaFaceTexture() {
    return this.get('gugaFace', () => {
      const w = 1024, h = 512;
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');

      // 陶瓷暖粉肌膚底色
      ctx.fillStyle = '#ffeae0';
      ctx.fillRect(0, 0, w, h);

      // 中心點 u=0.5 (x=512), v=0.5 (y=256)
      // 在球面上，每 90 度對應 256px (寬) 與 256px (高)
      // 因此正面左右眼距約 +-34px (約 +-12 度)，高度 y=268 (略低於赤道，符合大頭公仔比例)
      const cx = 512;
      const eyeY = 266;
      const eyeOffsetX = 48;

      // 柔和空氣感粉紅腮紅
      const drawBlush = (bx, by) => {
        const grad = ctx.createRadialGradient(bx, by, 2, bx, by, 26);
        grad.addColorStop(0, 'rgba(255, 118, 138, 0.55)');
        grad.addColorStop(0.55, 'rgba(255, 160, 175, 0.25)');
        grad.addColorStop(1, 'rgba(255, 234, 224, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(bx, by, 26, 16, 0, 0, Math.PI * 2);
        ctx.fill();
      };
      drawBlush(cx - 64, 304);
      drawBlush(cx + 64, 304);

      // 繪製水汪汪漸層動漫大眼睛 (貼合 咕嘎.jpg 的深藍灰紫 -> 暖灰藍漸層)
      const drawEye = (ex, ey, isLeft) => {
        ctx.save();
        ctx.translate(ex, ey);

        // 眼白底
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(0, 2, 23, 25, 0, 0, Math.PI * 2);
        ctx.fill();

        // 瞳孔與虹膜外輪廓 (略微橢圓)
        const irisGrad = ctx.createLinearGradient(0, -18, 0, 24);
        irisGrad.addColorStop(0, '#1e2230');
        irisGrad.addColorStop(0.32, '#343c52');
        irisGrad.addColorStop(0.68, '#5f6f8c');
        irisGrad.addColorStop(1, '#a9b8cf');
        ctx.fillStyle = irisGrad;
        ctx.beginPath();
        ctx.ellipse(isLeft ? 2 : -2, 3, 18.5, 21.5, 0, 0, Math.PI * 2);
        ctx.fill();

        // 中央深邃瞳仁
        ctx.fillStyle = '#171924';
        ctx.beginPath();
        ctx.ellipse(isLeft ? 2 : -2, 1, 9.5, 12, 0, 0, Math.PI * 2);
        ctx.fill();

        // 下緣水光月牙反光 (微微暖銀藍)
        ctx.fillStyle = 'rgba(235, 245, 255, 0.72)';
        ctx.beginPath();
        ctx.ellipse(isLeft ? 2 : -2, 16, 10, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();

        // 主高光大光點 + 副高光小光點
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(isLeft ? -5 : -9, -8, 6.2, 0, Math.PI * 2);
        ctx.arc(isLeft ? 10 : 6, 9, 3.2, 0, Math.PI * 2);
        ctx.fill();

        // 濃密上眼線與微翹小睫毛
        ctx.strokeStyle = '#211c21';
        ctx.lineWidth = 6.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 5, 25, Math.PI * 1.13, Math.PI * 1.87);
        ctx.stroke();

        // 細緻下眼線
        ctx.strokeStyle = 'rgba(70, 55, 65, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 2, 23, Math.PI * 0.25, Math.PI * 0.75);
        ctx.stroke();

        // 可愛微彎細眉
        ctx.strokeStyle = '#3a2d2d';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(0, -16, 18, Math.PI * 1.25, Math.PI * 1.75);
        ctx.stroke();

        ctx.restore();
      };

      drawEye(cx - eyeOffsetX, eyeY, true);
      drawEye(cx + eyeOffsetX, eyeY, false);

      // 極小精緻粉嫩鼻尖
      ctx.fillStyle = 'rgba(215, 140, 125, 0.45)';
      ctx.beginPath();
      ctx.arc(cx, 294, 2, 0, Math.PI * 2);
      ctx.fill();

      // 開心張嘴甜笑 (貼合 咕嘎.jpg 的可愛 D 字形張嘴笑容)
      ctx.save();
      ctx.translate(cx, 314);
      // 口腔深粉紅
      ctx.fillStyle = '#c85a62';
      ctx.beginPath();
      ctx.moveTo(-14, -3);
      ctx.quadraticCurveTo(0, -1, 14, -3);
      ctx.bezierCurveTo(15, 14, -15, 14, -14, -3);
      ctx.closePath();
      ctx.fill();

      // 內部粉嫩小舌頭
      ctx.fillStyle = '#ff9aa2';
      ctx.beginPath();
      ctx.ellipse(0, 7, 9, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // 嘴唇外描線
      ctx.strokeStyle = '#7a353b';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-14, -3);
      ctx.quadraticCurveTo(0, -1, 14, -3);
      ctx.bezierCurveTo(15, 14, -15, 14, -14, -3);
      ctx.stroke();
      ctx.restore();

      const tex = new THREE.CanvasTexture(canvas);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;
      tex.needsUpdate = true;
      return tex;
    });
  }

  // 2. 溫暖程序化木紋貼圖 (樹幹、木棧橋、樹屋、海盜船)
  static createWoodTexture(baseColor = '#8d5b3a', darkColor = '#5e3922', highlightColor = '#a8724c') {
    const key = `wood_${baseColor}_${darkColor}`;
    return this.get(key, () => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');

      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, 512, 512);

      // 垂直有機木纖維與年輪波紋
      for (let i = 0; i < 120; i++) {
        const x = (i / 120) * 512 + (Math.random() - 0.5) * 4;
        ctx.strokeStyle = i % 3 === 0 ? darkColor : highlightColor;
        ctx.globalAlpha = 0.14 + Math.random() * 0.22;
        ctx.lineWidth = 1.5 + Math.random() * 4;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        const wave = (Math.random() - 0.5) * 18;
        ctx.bezierCurveTo(x + wave, 170, x - wave, 340, x, 512);
        ctx.stroke();
      }

      // 幾個自然木節
      ctx.globalAlpha = 0.32;
      for (let k = 0; k < 5; k++) {
        const kx = 60 + Math.random() * 392;
        const ky = 60 + Math.random() * 392;
        const rx = 8 + Math.random() * 10;
        const ry = 22 + Math.random() * 20;
        ctx.strokeStyle = darkColor;
        ctx.lineWidth = 2.5;
        for (let r = 1; r <= 3; r++) {
          ctx.beginPath();
          ctx.ellipse(kx, ky, rx * r * 0.5, ry * r * 0.5, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      ctx.globalAlpha = 1.0;
      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.encoding = THREE.sRGBEncoding;
      tex.needsUpdate = true;
      return tex;
    });
  }

  // 3. 繪本手繪草坪紋理 (避免塑膠單調平面感)
  static createGrassTexture(hexColor = 0x55d477) {
    const key = `grass_${hexColor}`;
    return this.get(key, () => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');

      const base = new THREE.Color(hexColor);
      const light = base.clone().offsetHSL(0.02, 0.05, 0.09);
      const dark = base.clone().offsetHSL(-0.02, 0.04, -0.09);

      ctx.fillStyle = `#${base.getHexString()}`;
      ctx.fillRect(0, 0, 512, 512);

      // 柔和筆觸斑塊
      for (let i = 0; i < 450; i++) {
        const x = Math.random() * 512;
        const y = Math.random() * 512;
        const r = 8 + Math.random() * 22;
        ctx.fillStyle = i % 2 === 0 ? `#${light.getHexString()}` : `#${dark.getHexString()}`;
        ctx.globalAlpha = 0.14;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 細緻小草葉筆觸
      ctx.globalAlpha = 0.35;
      for (let j = 0; j < 700; j++) {
        const x = Math.random() * 512;
        const y = Math.random() * 512;
        ctx.strokeStyle = j % 3 === 0 ? `#${light.getHexString()}` : `#${dark.getHexString()}`;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + (Math.random() - 0.5) * 6, y - 5 - Math.random() * 7);
        ctx.stroke();
      }

      ctx.globalAlpha = 1.0;
      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(3, 3);
      tex.encoding = THREE.sRGBEncoding;
      tex.needsUpdate = true;
      return tex;
    });
  }

  // 4. 金黃細沙灘紋理
  static createSandTexture() {
    return this.get('sand', () => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');

      ctx.fillStyle = '#f8e3a8';
      ctx.fillRect(0, 0, 512, 512);

      for (let i = 0; i < 2400; i++) {
        const x = Math.random() * 512;
        const y = Math.random() * 512;
        ctx.fillStyle = i % 3 === 0 ? '#fff5d6' : (i % 3 === 1 ? '#e6c57a' : '#d9b362');
        ctx.globalAlpha = 0.35;
        ctx.fillRect(x, y, 2.5, 2.5);
      }

      ctx.globalAlpha = 1.0;
      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(4, 4);
      tex.encoding = THREE.sRGBEncoding;
      tex.needsUpdate = true;
      return tex;
    });
  }

  // 5. 浮空島暖色岩壁紋理
  static createRockTexture(hexColor = 0xb38b6d) {
    const key = `rock_${hexColor}`;
    return this.get(key, () => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');

      const base = new THREE.Color(hexColor);
      const dark = base.clone().offsetHSL(0, 0.02, -0.14);
      const light = base.clone().offsetHSL(0, -0.02, 0.1);

      ctx.fillStyle = `#${base.getHexString()}`;
      ctx.fillRect(0, 0, 512, 512);

      // 橫向岩層肌理
      for (let y = 0; y < 512; y += 24) {
        ctx.fillStyle = y % 48 === 0 ? `#${dark.getHexString()}` : `#${light.getHexString()}`;
        ctx.globalAlpha = 0.2;
        ctx.fillRect(0, y, 512, 10 + Math.random() * 10);
      }
      // 岩面顆粒
      for (let i = 0; i < 600; i++) {
        ctx.fillStyle = i % 2 === 0 ? `#${dark.getHexString()}` : `#${light.getHexString()}`;
        ctx.globalAlpha = 0.25;
        ctx.beginPath();
        ctx.arc(Math.random() * 512, Math.random() * 512, 2 + Math.random() * 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1.0;
      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(3, 2);
      tex.encoding = THREE.sRGBEncoding;
      tex.needsUpdate = true;
      return tex;
    });
  }

  // 6. 馬戲團紅白金邊帳篷頂棚紋理
  static createCircusStripeTexture() {
    return this.get('circusStripe', () => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');

      const stripes = 12;
      const stripeW = 512 / stripes;
      for (let i = 0; i < stripes; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#e84148' : '#fff8eb';
        ctx.fillRect(i * stripeW, 0, stripeW, 512);
        // 精緻金線滾邊
        ctx.fillStyle = '#f5c542';
        ctx.fillRect(i * stripeW, 0, 3, 512);
      }
      // 下擺金色花邊
      ctx.fillStyle = '#f5c542';
      ctx.fillRect(0, 476, 512, 36);

      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.encoding = THREE.sRGBEncoding;
      tex.needsUpdate = true;
      return tex;
    });
  }

  // 7. 繪本漸層天空穹頂紋理
  static createSkyDomeTexture() {
    return this.get('skyDome', () => {
      const canvas = document.createElement('canvas');
      canvas.width = 32;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');

      const grad = ctx.createLinearGradient(0, 0, 0, 512);
      grad.addColorStop(0.0, '#2e86de'); // 天頂湛藍
      grad.addColorStop(0.32, '#6bc5ff'); // 明亮晴空
      grad.addColorStop(0.50, '#bce8ff'); // 柔和水藍
      grad.addColorStop(0.58, '#fff4dc'); // 溫暖地平線微光
      grad.addColorStop(0.70, '#9be0ff'); // 海面下方反射
      grad.addColorStop(1.0, '#48a9e6');

      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 32, 512);

      const tex = new THREE.CanvasTexture(canvas);
      tex.encoding = THREE.sRGBEncoding;
      tex.needsUpdate = true;
      return tex;
    });
  }

  // 8. 背面科技控制盒「GUGA」字樣銘牌紋理
  static createGugaBackLogoTexture() {
    return this.get('gugaBackLogo', () => {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 96;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#252932';
      ctx.fillRect(0, 0, 256, 96);
      ctx.strokeStyle = '#6c7582';
      ctx.lineWidth = 4;
      ctx.strokeRect(4, 4, 248, 88);
      ctx.fillStyle = '#e8edf2';
      ctx.font = 'bold 46px "Segoe UI", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('GUGA', 128, 50);
      const tex = new THREE.CanvasTexture(canvas);
      tex.encoding = THREE.sRGBEncoding;
      tex.needsUpdate = true;
      return tex;
    });
  }

  // 9. 手繪童話草地無縫貼圖 (assets/textures/grass_fairytale.jpg + MirroredRepeatWrapping)
  static createFairytaleGrassTexture(repeatVal = 6) {
    const key = `fairytale_grass_${repeatVal}`;
    return this.get(key, () => {
      const loader = new THREE.TextureLoader();
      const useDataUri = (window.location && window.location.protocol === 'file:' && window.GRASS_FAIRYTALE_B64);
      const src = useDataUri ? window.GRASS_FAIRYTALE_B64 : 'assets/textures/grass_fairytale.jpg';

      const tex = loader.load(src, undefined, undefined, () => {
        if (window.GRASS_FAIRYTALE_B64 && !useDataUri) {
          const img = new Image();
          img.onload = () => { tex.image = img; tex.needsUpdate = true; };
          img.src = window.GRASS_FAIRYTALE_B64;
        }
      });
      tex.wrapS = THREE.MirroredRepeatWrapping;
      tex.wrapT = THREE.MirroredRepeatWrapping;
      tex.repeat.set(repeatVal, repeatVal);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;
      return tex;
    });
  }

  // 10. 腳底柔和徑向漸層接觸陰影貼圖 (解決 2.5D 角色浮空感)
  static createRadialShadowTexture() {
    return this.get('radialShadow', () => {
      const canvas = document.createElement('canvas');
      canvas.width = 128;
      canvas.height = 128;
      const ctx = canvas.getContext('2d');
      const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
      grad.addColorStop(0, 'rgba(18, 34, 24, 0.56)');
      grad.addColorStop(0.55, 'rgba(18, 34, 24, 0.28)');
      grad.addColorStop(1, 'rgba(18, 34, 24, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 128, 128);
      const tex = new THREE.CanvasTexture(canvas);
      tex.needsUpdate = true;
      return tex;
    });
  }

  // 11. 2.5D 紙片剪紙繪本道具貼圖 (附厚實白邊與手繪墨線，零外部 CORS 風險)
  static createPaperCutoutTexture(kind, label = '', accent = '#ff6b81') {
    const key = `cutout_${kind}_${label}_${accent}`;
    return this.get(key, () => {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, 256, 256);

      const drawStickerBase = (drawShape) => {
        ctx.save();
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        // 厚白剪紙外邊
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 22;
        drawShape();
        ctx.stroke();
        // 繪本柔墨描邊
        ctx.strokeStyle = '#3b3333';
        ctx.lineWidth = 6;
        drawShape();
        ctx.stroke();
        ctx.restore();
      };

      if (kind === 'mailbox') {
        // 手繪童話郵筒剪紙 (木柱 + 圓頂紅信箱 + 白色小信封 + 黃色小旗子)
        drawStickerBase(() => {
          ctx.beginPath();
          ctx.rect(112, 130, 32, 108);
          ctx.roundRect ? ctx.roundRect(56, 46, 144, 92, 34) : ctx.rect(56, 46, 144, 92);
        });
        // 木柱
        ctx.fillStyle = '#9c6644';
        ctx.fillRect(112, 130, 32, 108);
        ctx.strokeStyle = '#3b3333';
        ctx.lineWidth = 5;
        ctx.strokeRect(112, 130, 32, 108);
        // 紅色信箱圓筒
        ctx.fillStyle = '#ff5e6c';
        ctx.beginPath();
        ctx.moveTo(64, 138);
        ctx.lineTo(64, 84);
        ctx.arc(128, 84, 64, Math.PI, 0);
        ctx.lineTo(192, 138);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // 信箱門板與投信口
        ctx.fillStyle = '#ffeaa7';
        ctx.fillRect(86, 86, 84, 16);
        ctx.strokeRect(86, 86, 84, 16);
        // 可愛白色小信封圖示
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(96, 108, 64, 24);
        ctx.strokeRect(96, 108, 64, 24);
        ctx.beginPath();
        ctx.moveTo(96, 108);
        ctx.lineTo(128, 122);
        ctx.lineTo(160, 108);
        ctx.stroke();
        // 側邊小黃旗
        ctx.fillStyle = '#ffd32a';
        ctx.fillRect(184, 54, 14, 52);
        ctx.fillRect(184, 44, 34, 20);
        ctx.strokeRect(184, 44, 34, 20);

      } else if (kind === 'mushroom') {
        // 手繪紅白斑點童話蘑菇剪紙
        drawStickerBase(() => {
          ctx.beginPath();
          ctx.ellipse(128, 178, 36, 56, 0, 0, Math.PI * 2);
          ctx.arc(128, 124, 78, Math.PI, 0);
        });
        ctx.fillStyle = '#fff3dc';
        ctx.beginPath();
        ctx.ellipse(128, 178, 34, 54, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#3b3333';
        ctx.lineWidth = 5;
        ctx.stroke();

        ctx.fillStyle = accent || '#ff4757';
        ctx.beginPath();
        ctx.arc(128, 132, 78, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        [[92, 95, 15], [134, 78, 17], [170, 104, 13], [116, 114, 10]].forEach(([x, y, r]) => {
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        });

      } else if (kind === 'signpost') {
        // 童話木質傳送門告示牌剪紙
        drawStickerBase(() => {
          ctx.beginPath();
          ctx.rect(114, 130, 28, 108);
          ctx.rect(22, 36, 212, 104);
        });
        ctx.fillStyle = '#8d5b3a';
        ctx.fillRect(114, 130, 28, 108);
        ctx.strokeStyle = '#3b3333';
        ctx.lineWidth = 5;
        ctx.strokeRect(114, 130, 28, 108);

        ctx.fillStyle = '#fff9eb';
        ctx.fillRect(24, 38, 208, 100);
        ctx.strokeStyle = accent || '#ffa502';
        ctx.lineWidth = 9;
        ctx.strokeRect(24, 38, 208, 100);

        ctx.fillStyle = '#2f3542';
        ctx.font = 'bold 34px "Microsoft JhengHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label || '歡迎光臨', 128, 88);

      } else if (kind === 'animal') {
        // 2.5D 繪本剪紙動物貼紙 (圓潤厚白邊貼紙質感 + 可愛動物插畫)
        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(128, 128, 106, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = accent || '#70a1ff';
        ctx.lineWidth = 10;
        ctx.stroke();

        ctx.fillStyle = '#fffdf5';
        ctx.beginPath();
        ctx.arc(128, 128, 92, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = '128px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label || '🐧', 128, 136);
        ctx.restore();
      }

      const tex = new THREE.CanvasTexture(canvas);
      tex.encoding = THREE.sRGBEncoding;
      tex.needsUpdate = true;
      return tex;
    });
  }
}

// ==========================================
// 🐧 咕嘎 (Guga) 高精細 3D 角色模型 (優先載入 assets/models/guga.glb + 備援公仔模型)
// ==========================================
// ==========================================
// 📦 GLTF 模型非同步載入與快取工具 (支援 HTTP 伺服器與 file:/// 離線環境)
// ==========================================
class GLBModelLoader {
  static load(url, b64GlobalKey, onSuccess) {
    if (typeof THREE.GLTFLoader === 'undefined') return;
    const loader = new THREE.GLTFLoader();

    const parseFromBase64 = () => {
      const b64 = window[b64GlobalKey];
      if (!b64) return;
      try {
        const binStr = atob(b64);
        const bytes = new Uint8Array(binStr.length);
        for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);
        loader.parse(bytes.buffer, '', (gltf) => onSuccess(gltf), (err) => console.warn('GLB parse error:', err));
      } catch (e) {
        console.warn('GLB base64 fallback failed:', e);
      }
    };

    if (window.location && window.location.protocol === 'file:' && window[b64GlobalKey]) {
      parseFromBase64();
    } else {
      loader.load(url, (gltf) => onSuccess(gltf), undefined, () => parseFromBase64());
    }
  }
}

class Guga3D {
  constructor(parentGroup, options = {}) {
    this.parent = parentGroup;
    this.group = new THREE.Group();
    this.group.name = 'guga_glb_actor';
    this.isRideAvatar = !!options.isRideAvatar;

    this.currentAnim = 'idle';
    this.animTime = 0;
    this.isCheering = false;
    this.cheerTimer = 0;
    this.isPuffing = false;
    this.puffTimer = 0;
    this.facingAngle = 0;
    this.targetAngle = 0;
    this.isClosetOrbit = false;

    this.glbLoaded = false;
    this.glbBodyGroup = new THREE.Group();
    this.suitMaterials = [];
    this.bellyMaterials = [];
    this.currentAppearance = { suit: 'suit_default', head: 'head_clip', back: 'acc_collar' };

    this.buildActorHierarchy();
    this.loadGugaGLB();

    const scale = this.isRideAvatar ? 0.68 : 1.0;
    this.group.scale.set(scale, scale, scale);
    this.group.position.set(0, 1.24, 0);
    this.parent.add(this.group);
  }

  buildActorHierarchy() {
    this.modelRoot = new THREE.Group();
    this.modelRoot.name = 'guga_root';

    // 1. 腳底柔和徑向漸層接觸陰影
    const shadowGeo = new THREE.CircleGeometry(0.92, 32);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: ProceduralTextures.createRadialShadowTexture(),
      transparent: true,
      opacity: 0.85,
      depthWrite: false
    });
    this.shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    this.shadowMesh.rotation.x = -Math.PI / 2;
    this.shadowMesh.position.y = 0.02;
    this.group.add(this.shadowMesh);

    // 2. 換裝色彩光環
    const haloGeo = new THREE.RingGeometry(0.75, 1.12, 32);
    this.suitHaloMat = new THREE.MeshBasicMaterial({
      color: 0x48dbfb,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    this.suitHalo = new THREE.Mesh(haloGeo, this.suitHaloMat);
    this.suitHalo.rotation.x = -Math.PI / 2;
    this.suitHalo.position.y = 0.03;
    this.group.add(this.suitHalo);

    // 3. 動畫軀幹根節點 (承載 guga.glb 與衣櫥配件群組)
    this.animBodyPivot = new THREE.Group();
    this.animBodyPivot.add(this.glbBodyGroup);

    // 4. 衣櫥換裝分層掛載點 (對齊 guga.glb 比例：頭頂 y≈2.55、頸環 y≈1.42、背部 y≈0.85)
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 2.55, 0.02);
    this.accessoryGroup = new THREE.Group();
    this.headGroup.add(this.accessoryGroup);
    this.animBodyPivot.add(this.headGroup);

    this.collarGroup = new THREE.Group();
    this.collarGroup.position.set(0, 1.40, 0.0);
    this.collarFrontExtra = new THREE.Group();
    this.collarGroup.add(this.collarFrontExtra);
    this.animBodyPivot.add(this.collarGroup);

    this.backAccessoryGroup = new THREE.Group();
    this.backAccessoryGroup.position.set(0, 0.15, 0.0);
    this.animBodyPivot.add(this.backAccessoryGroup);

    // 星空紫 / 黃金裝專屬閃亮小星星點綴
    this.suitSparkleGroup = new THREE.Group();
    this.suitSparkleGroup.visible = false;
    const sparkleMat = new THREE.MeshStandardMaterial({
      color: 0xfff5aa, emissive: 0xffd32a, emissiveIntensity: 1.4, roughness: 0.2
    });
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const sy = 0.45 + (i % 4) * 0.42;
      const sp = new THREE.Mesh(new THREE.OctahedronGeometry(0.045, 0), sparkleMat);
      sp.position.set(Math.sin(a) * 0.72, sy, Math.cos(a) * 0.72);
      this.suitSparkleGroup.add(sp);
    }
    this.animBodyPivot.add(this.suitSparkleGroup);

    this.sunflowerPivot = null;
    this.wingsPivotL = null;
    this.wingsPivotR = null;
    this.haloGroup = null;
    this.flipperPivotL = null;
    this.flipperPivotR = null;

    this.modelRoot.add(this.animBodyPivot);
    this.group.add(this.modelRoot);
  }

  loadGugaGLB() {
    GLBModelLoader.load('3dmodel/gugaglb.glb', 'GUGA_GLB_B64', (gltf) => {
      if (!gltf || !gltf.scene) return;
      const glbScene = gltf.scene;

      // 移除公仔展示圓盤底座 (GUGA_Base / Mat_Base_White)，讓黃色小腳丫直接踩在草地與設施座位上
      const baseNodes = [];
      glbScene.traverse((child) => {
        const matName = child.material && child.material.name;
        if (child.name === 'GUGA_Base' || matName === 'Mat_Base_White') {
          baseNodes.push(child);
        }
      });
      baseNodes.forEach((n) => {
        if (n.parent) n.parent.remove(n);
      });

      this.suitMaterials = [];
      this.bellyMaterials = [];
      let flipperMeshL = null;
      let flipperMeshR = null;

      // 遞迴開啟每個 Mesh 的 castShadow / receiveShadow，並綁定 Mat_Penguin_Dark / Mat_Penguin_White 供衣櫥換色
      glbScene.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          if (child.name === 'Flipper_L') flipperMeshL = child;
          if (child.name === 'Flipper_R') flipperMeshR = child;

          if (child.material) {
            child.material = child.material.clone();
            const mName = child.material.name || '';
            if ('envMapIntensity' in child.material) {
              child.material.envMapIntensity = (child.material.metalness > 0.3) ? 1.18 : 0.34;
            }
            if (mName === 'Mat_Eye_Highlight') {
              child.material.emissive = new THREE.Color(0xffffff);
              child.material.emissiveIntensity = 0.35;
            }
            if ((mName === 'Mat_Penguin_Dark' || mName === 'Guga_Suit') && !child.name.includes('Pupil')) {
              this.suitMaterials.push({
                mat: child.material,
                origColor: child.material.color.clone(),
                origRough: child.material.roughness,
                origMetal: child.material.metalness
              });
            } else if ((mName === 'Mat_Penguin_White' || mName === 'Guga_Belly') && !child.name.includes('Hood_Eye_White')) {
              this.bellyMaterials.push({
                mat: child.material,
                origColor: child.material.color.clone()
              });
            }
          }
        }
      });

      // 為左右企鵝小翅膀建立肩膀擺動樞紐，走路與歡呼時可自然揮動雙翅
      this.flipperPivotL = null;
      this.flipperPivotR = null;
      if (flipperMeshL && flipperMeshL.parent) {
        const pParent = flipperMeshL.parent;
        const pivL = new THREE.Group();
        pivL.position.set(0.20, 0.66, 0.0);
        pParent.add(pivL);
        pivL.add(flipperMeshL);
        flipperMeshL.position.set(-0.20, -0.66, 0.0);
        this.flipperPivotL = pivL;
      }
      if (flipperMeshR && flipperMeshR.parent) {
        const pParent = flipperMeshR.parent;
        const pivR = new THREE.Group();
        pivR.position.set(-0.20, 0.66, 0.0);
        pParent.add(pivR);
        pivR.add(flipperMeshR);
        flipperMeshR.position.set(0.20, -0.66, 0.0);
        this.flipperPivotR = pivR;
      }

      // 使用 THREE.Box3 計算原始高度，等比縮放至樂園標準身高 (2.52m) 並讓腳底貼齊草地 (保留 X=0, Z=0 對稱軸，避免翹尾偏移頭飾中心)
      const rawBox = new THREE.Box3().setFromObject(glbScene);
      const rawHeight = Math.max(0.1, rawBox.max.y - rawBox.min.y);
      const targetHeight = 2.52;
      const scaleFactor = targetHeight / rawHeight;
      glbScene.scale.setScalar(scaleFactor);
      glbScene.position.set(0, -rawBox.min.y * scaleFactor, 0);

      // 根據縮放後高度精準對齊頭飾與項圈掛載點
      this.headGroup.position.set(0, targetHeight - 0.04, 0.02);
      this.collarGroup.position.set(0, (0.785 - rawBox.min.y) * scaleFactor, -0.06);

      while (this.glbBodyGroup.children.length > 0) {
        this.glbBodyGroup.remove(this.glbBodyGroup.children[0]);
      }
      this.glbBodyGroup.add(glbScene);
      this.glbLoaded = true;

      // 同步目前衣櫥外觀設定
      this.updateAppearance(
        this.currentAppearance.suit,
        this.currentAppearance.head,
        this.currentAppearance.back
      );
    });
  }

  // 透過遍歷模型材質名稱 Guga_Suit 支援「咕嘎衣櫥」即時更換企鵝裝配色與 17 件配件
  updateAppearance(suitId = 'suit_default', headId = 'head_clip', backId = 'acc_collar') {
    this.currentAppearance = { suit: suitId, head: headId, back: backId };
    const clearGrp = (grp) => {
      if (!grp) return;
      while (grp.children.length > 0) grp.remove(grp.children[0]);
    };

    // 1. 更換 Guga_Suit 與 Guga_Belly 材質配色
    const suits = window.rewardSystem && window.rewardSystem.suitsCatalog;
    const suit = (suits && suits[suitId]) || (suits && suits.suit_default);
    if (suit) {
      this.suitMaterials.forEach(({ mat, origColor, origRough, origMetal }) => {
        if (suitId === 'suit_default') {
          mat.color.copy(origColor);
          mat.roughness = origRough;
          mat.metalness = origMetal;
        } else {
          mat.color.setHex(suit.color);
          mat.roughness = suit.roughness !== undefined ? suit.roughness : 0.58;
          mat.metalness = suit.metalness !== undefined ? suit.metalness : 0.05;
        }
        mat.needsUpdate = true;
      });

      this.bellyMaterials.forEach(({ mat, origColor }) => {
        if (suitId === 'suit_default') mat.color.copy(origColor);
        else if (suit.bellyColor) mat.color.setHex(suit.bellyColor);
        mat.needsUpdate = true;
      });

      if (this.suitSparkleGroup) {
        this.suitSparkleGroup.visible = !!suit.sparkles;
      }
      if (suitId !== 'suit_default') {
        this.suitHaloMat.color.setHex(suit.color);
        this.suitHaloMat.opacity = 0.45;
      } else {
        this.suitHaloMat.opacity = 0;
      }
    }

    // 2. 可愛頭飾與帽子 (掛載於 headGroup)
    clearGrp(this.accessoryGroup);
    this.sunflowerPivot = null;

    if (headId === 'head_sunflower') {
      const pivot = new THREE.Group();
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.05, 0.24, 10),
        new THREE.MeshStandardMaterial({ color: 0x2ed573, roughness: 0.6 })
      );
      stem.position.y = 0.08;
      pivot.add(stem);
      const fh = new THREE.Group();
      fh.position.set(0, 0.26, 0.04);
      fh.rotation.x = 0.22;
      const center = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 16, 16),
        new THREE.MeshStandardMaterial({ color: 0x6b3e26, roughness: 0.75 })
      );
      center.scale.set(1, 1, 0.55);
      fh.add(center);
      const pMat = new THREE.MeshPhysicalMaterial({ color: 0xffd32a, roughness: 0.35, clearcoat: 0.35 });
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), pMat);
        p.scale.set(1.45, 0.55, 0.35);
        p.position.set(Math.cos(a) * 0.22, Math.sin(a) * 0.22, -0.02);
        p.rotation.z = a;
        fh.add(p);
      }
      pivot.add(fh);
      this.accessoryGroup.add(pivot);
      this.sunflowerPivot = pivot;
    } else if (headId === 'head_ribbon') {
      const redMat = new THREE.MeshPhysicalMaterial({ color: 0xe84148, roughness: 0.28, clearcoat: 0.65 });
      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), redMat);
      knot.position.set(0, 0.08, 0.08);
      this.accessoryGroup.add(knot);
      for (let s of [-1, 1]) {
        const loop = new THREE.Mesh(new THREE.SphereGeometry(0.20, 18, 16), redMat);
        loop.scale.set(1.35, 0.82, 0.55);
        loop.position.set(s * 0.22, 0.12, 0.06);
        loop.rotation.z = s * 0.26;
        this.accessoryGroup.add(loop);
      }
    } else if (headId === 'head_dino') {
      const dinoMat = new THREE.MeshPhysicalMaterial({ color: 0x2ed573, roughness: 0.35, clearcoat: 0.45 });
      for (let s of [-1, 1]) {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.38, 16), dinoMat);
        horn.position.set(s * 0.32, 0.04, 0.02);
        horn.rotation.z = -s * 0.42;
        horn.castShadow = true;
        this.accessoryGroup.add(horn);
      }
    } else if (headId === 'head_goggles') {
      const frameMat = new THREE.MeshStandardMaterial({ color: 0xff7f27, roughness: 0.35, metalness: 0.2 });
      const lensMat = new THREE.MeshPhysicalMaterial({
        color: 0x48dbfb, roughness: 0.1, clearcoat: 1.0, transparent: true, opacity: 0.65
      });
      const gGrp = new THREE.Group();
      gGrp.position.set(0, -0.34, 0.54);
      gGrp.rotation.x = -0.18;
      for (let s of [-1, 1]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.045, 12, 24), frameMat);
        ring.position.set(s * 0.23, 0, 0.06);
        ring.rotation.y = s * 0.24;
        gGrp.add(ring);
        const lens = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), lensMat);
        lens.position.set(s * 0.23, 0, 0.07);
        lens.rotation.y = s * 0.24;
        gGrp.add(lens);
      }
      this.accessoryGroup.add(gGrp);
    } else if (headId === 'head_crown') {
      const goldMat = new THREE.MeshPhysicalMaterial({ color: 0xffd32a, metalness: 0.78, roughness: 0.18, clearcoat: 0.9 });
      const rubyMat = new THREE.MeshStandardMaterial({ color: 0xff2244, emissive: 0xff1133, emissiveIntensity: 1.2 });
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.18, 20), goldMat);
      base.position.y = 0.06;
      this.accessoryGroup.add(base);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.20, 8), goldMat);
        tip.position.set(Math.cos(a) * 0.22, 0.20, Math.sin(a) * 0.22);
        this.accessoryGroup.add(tip);
      }
      const ruby = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), rubyMat);
      ruby.position.set(0, 0.24, 0.24);
      this.accessoryGroup.add(ruby);
    }

    // 3. 科技項圈與背部配件
    clearGrp(this.collarFrontExtra);
    clearGrp(this.backAccessoryGroup);
    this.wingsPivotL = null;
    this.wingsPivotR = null;
    this.haloGroup = null;

    if (backId === 'acc_heart') {
      const heartMat = new THREE.MeshStandardMaterial({
        color: 0xff6b9d, emissive: 0xff3b80, emissiveIntensity: 1.25, roughness: 0.25
      });
      const hGrp = new THREE.Group();
      hGrp.position.set(0.06, -0.02, 0.58);
      const l1 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), heartMat);
      l1.position.set(-0.075, 0.04, 0);
      const l2 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), heartMat);
      l2.position.set(0.075, 0.04, 0);
      const bot = new THREE.Mesh(new THREE.ConeGeometry(0.155, 0.24, 16), heartMat);
      bot.rotation.x = Math.PI;
      bot.position.set(0, -0.07, 0);
      hGrp.add(l1, l2, bot);
      this.collarFrontExtra.add(hGrp);
    } else if (backId === 'acc_backpack') {
      const bagMat = new THREE.MeshPhysicalMaterial({ color: 0xff9f1a, roughness: 0.45, clearcoat: 0.25 });
      const pocketMat = new THREE.MeshStandardMaterial({ color: 0xffd32a, roughness: 0.5 });
      const bagGrp = new THREE.Group();
      bagGrp.position.set(0, 0.72, -0.66);
      const mainBag = new THREE.Mesh(new THREE.SphereGeometry(0.40, 20, 18), bagMat);
      mainBag.scale.set(1.05, 1.15, 0.65);
      mainBag.castShadow = true;
      bagGrp.add(mainBag);
      const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.26, 0.16), pocketMat);
      pocket.position.set(0, -0.14, -0.24);
      bagGrp.add(pocket);
      this.backAccessoryGroup.add(bagGrp);
    } else if (backId === 'acc_wings') {
      const wingMatL = new THREE.MeshPhysicalMaterial({
        color: 0xff9ff3, emissive: 0x70a1ff, emissiveIntensity: 0.45,
        roughness: 0.15, clearcoat: 1.0, transparent: true, opacity: 0.80, side: THREE.DoubleSide
      });
      const wingMatR = new THREE.MeshPhysicalMaterial({
        color: 0x70a1ff, emissive: 0x7bed9f, emissiveIntensity: 0.45,
        roughness: 0.15, clearcoat: 1.0, transparent: true, opacity: 0.80, side: THREE.DoubleSide
      });
      const makeWing = (side, mat) => {
        const pivot = new THREE.Group();
        pivot.position.set(side * 0.22, 0.82, -0.58);
        const upper = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 14), mat);
        upper.scale.set(1.45, 0.85, 0.16);
        upper.position.set(side * 0.46, 0.18, -0.08);
        upper.rotation.z = side * 0.35;
        const lower = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), mat);
        lower.scale.set(1.25, 0.78, 0.15);
        lower.position.set(side * 0.34, -0.18, -0.06);
        lower.rotation.z = -side * 0.22;
        pivot.add(upper, lower);
        return pivot;
      };
      this.wingsPivotL = makeWing(-1, wingMatL);
      this.wingsPivotR = makeWing(1, wingMatR);
      this.backAccessoryGroup.add(this.wingsPivotL, this.wingsPivotR);
    } else if (backId === 'acc_halo') {
      const starMat = new THREE.MeshStandardMaterial({
        color: 0xffd32a, emissive: 0xffb100, emissiveIntensity: 0.9, metalness: 0.7, roughness: 0.2
      });
      this.haloGroup = new THREE.Group();
      this.haloGroup.position.set(0, 2.55, -0.32);
      this.haloGroup.rotation.x = 0.32;
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), starMat);
        star.position.set(Math.cos(a) * 0.65, 0, Math.sin(a) * 0.65);
        this.haloGroup.add(star);
      }
      this.backAccessoryGroup.add(this.haloGroup);
    }
  }

  setFacingAngle(angle) {
    this.targetAngle = angle;
  }

  setDirection(dir) {
    if (dir === 'front') this.setFacingAngle(0);
    else if (dir === 'back') this.setFacingAngle(Math.PI);
    else if (dir === 'side-left') this.setFacingAngle(Math.PI * 0.5);
    else if (dir === 'side-right') this.setFacingAngle(-Math.PI * 0.5);
  }

  faceCamera() {
    // 真實 3D GLB 模型採用平滑 3D 轉向，不強制平面旋轉
  }

  cheer() {
    this.isCheering = true;
    this.cheerTimer = 0;
    this.setFacingAngle(0);
  }

  puffCheeks() {
    this.isPuffing = true;
    this.puffTimer = 0;
    if (window.soundSystem) {
      window.soundSystem.speak('咕嘎！沒關係，我們再來一次！');
    }
  }

  update(delta) {
    this.animTime += delta;

    // 1. 3D 平滑轉向插值
    let diff = this.targetAngle - this.facingAngle;
    while (diff < -Math.PI) diff += Math.PI * 2;
    while (diff > Math.PI) diff -= Math.PI * 2;
    this.facingAngle += diff * Math.min(1, 12 * delta);
    this.modelRoot.rotation.y = this.facingAngle;

    // 2. 配件即時動態 (向日葵搖晃 / 彩虹翅膀拍動 / 星光幸運環旋轉)
    if (this.sunflowerPivot) {
      const swaySpeed = this.currentAnim === 'walk' ? 11.0 : 2.5;
      const swayAmp = this.currentAnim === 'walk' ? 0.24 : 0.08;
      this.sunflowerPivot.rotation.z = Math.sin(this.animTime * swaySpeed) * swayAmp;
    }
    if (this.wingsPivotL && this.wingsPivotR) {
      const flapSpeed = (this.isCheering || this.currentAnim === 'walk') ? 16.0 : 3.2;
      const flapAmp = (this.isCheering || this.currentAnim === 'walk') ? 0.48 : 0.14;
      const f = Math.sin(this.animTime * flapSpeed) * flapAmp;
      this.wingsPivotL.rotation.y = f;
      this.wingsPivotR.rotation.y = -f;
    }
    if (this.haloGroup) {
      this.haloGroup.rotation.y += delta * 1.15;
    }
    if (this.suitSparkleGroup && this.suitSparkleGroup.visible) {
      this.suitSparkleGroup.rotation.y += delta * 0.45;
    }
    if (this.flipperPivotL && this.flipperPivotR) {
      const fSpeed = this.isCheering ? 15.0 : (this.currentAnim === 'walk' ? 11.5 : 2.6);
      const fAmp = this.isCheering ? 0.28 : (this.currentAnim === 'walk' ? 0.16 : 0.045);
      const wave = Math.sin(this.animTime * fSpeed) * fAmp;
      this.flipperPivotL.rotation.z = wave;
      this.flipperPivotR.rotation.z = -wave;
    }

    // 3. 咕嘎待機呼吸、走路左右微搖擺與跳躍歡呼群組動畫
    let hopY = 0;
    let tiltZ = 0;
    let sx = 1.0, sy = 1.0, sz = 1.0;

    if (this.isCheering) {
      this.cheerTimer += delta;
      hopY = Math.abs(Math.sin(this.cheerTimer * 8.5)) * 0.92;
      tiltZ = Math.sin(this.cheerTimer * 12) * 0.10;
      if (this.cheerTimer > 1.55) {
        this.isCheering = false;
      }
    } else if (this.isPuffing) {
      this.puffTimer += delta;
      this.animBodyPivot.rotation.y = Math.sin(this.puffTimer * 16) * 0.22;
      sx = 1.05; sy = 0.96; sz = 1.05;
      if (this.puffTimer > 0.9) {
        this.isPuffing = false;
        this.animBodyPivot.rotation.y = 0;
      }
    } else if (this.currentAnim === 'walk') {
      const wt = this.animTime * 11.5;
      tiltZ = Math.sin(wt) * 0.13;
      hopY = Math.abs(Math.sin(wt)) * 0.22;
    } else {
      const b = Math.sin(this.animTime * 2.6);
      sx = 1 + b * 0.016;
      sy = 1 - b * 0.014;
      sz = 1 + b * 0.016;
    }

    this.animBodyPivot.position.y = hopY;
    this.animBodyPivot.rotation.z = tiltZ;
    this.animBodyPivot.scale.set(sx, sy, sz);

    // 腳底接觸陰影隨跳躍縮放
    if (this.shadowMesh) {
      const sScale = Math.max(0.55, 1.0 - hopY * 0.30);
      this.shadowMesh.scale.set(sScale, sScale, 1);
      this.shadowMesh.material.opacity = Math.max(0.35, 0.85 - hopY * 0.35);
    }
  }
}

// ==========================================
// 🏰 3D WebGL 樂園核心場景引擎 (Scene3D)
// ==========================================
class Scene3D {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;

    this.width = this.container.clientWidth || window.innerWidth;
    this.height = this.container.clientHeight || window.innerHeight;

    // 場景狀態機
    this.currentMode = 'hub'; // 'hub' | 'sailing' | 'park_riding' | 'subject_3d'
    this.currentIslandId = 'home';
    this.activeRide = null;
    this.rideCamMode = 'third'; // 'third' | 'first'
    this.coasterCamMode = 'third';
    this.rideTime = 0;
    this.nearParkRideId = null;
    this.returnCamLerp = null;

    // 遊樂園島同島四座設施實景狀態快取
    this.parkRides = {
      ferris: null,
      coaster: null,
      bumper: null,
      pirate: null
    };
    this.coasterAmbientProgress = 0;

    // 航海狀態
    this.isSailing = false;
    this.sailingProgress = 0;
    this.sailingCurve = null;
    this.sailingTargetIsland = null;
    this.onSailingCompleteCallback = null;
    this.wasNearDock = false;

    // 鍵盤與碰碰車狀態
    this.keys = { w: false, a: false, s: false, d: false };
    this.bumperVel = new THREE.Vector3(0, 0, 0);
    this.bumperAngle = 0;
    this.aiCars = [];

    // 群島與動態元素集合
    this.islandGroups = {};
    this.interactiveObjects = [];
    this.rotatingLandmarks = [];
    this.foamRings = [];
    this.clouds = [];
    this.coasterCars = [];
    this.billboardProps = [];
    this.burstParticles = [];
    this.zooAnimals = [];
    this.virtualSteer = { x: 0, y: 0 };
    this.touchMove = { x: 0, z: 0 };
    this._lastIsPortrait = (this.width / Math.max(1, this.height)) < 1.0;

    this.initRendererAndLighting();
    this.buildSkyAndEnvironment();
    this.buildDynamicSparklingOcean();
    this.buildArchipelagoWorld();
    this.buildPenguinSailboat();
    this.buildClosetSpotlightStage();

    this.setupKeyboardControls();
    this.setupInteraction();
    this.onWindowResize();
    this.focusOnIsland('home');

    this.clock = new THREE.Clock();
    this.animate();

    const handleResize = () => {
      this.onWindowResize();
      clearTimeout(this._resizeTimer);
      this._resizeTimer = setTimeout(() => this.onWindowResize(), 160);
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleResize);
    }
  }

  // ==========================================
  // ☀️ 1. PBR 渲染器與繪本三點照明
  // ==========================================
  initRendererAndLighting() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x9be2ff);
    this.scene.fog = new THREE.FogExp2(0xd6f1ff, 0.0022);

    this.camera = new THREE.PerspectiveCamera(48, this.width / this.height, 0.5, 650);
    this.camera.position.set(0, 15, 25);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.94;
    this.renderer.outputEncoding = THREE.sRGBEncoding;

    // 建立內建 RoomEnvironment 棚拍柔光反射環境 (讓金屬項圈與公仔表面呈現真實立體光影)
    this.scene.environment = this.createRoomEnvironment();

    this.container.innerHTML = '';
    this.renderer.domElement.style.touchAction = 'none';
    this.container.appendChild(this.renderer.domElement);

    if (typeof THREE.OrbitControls !== 'undefined') {
      this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.06;
      this.controls.maxPolarAngle = Math.PI / 2 - 0.06;
      this.controls.minDistance = 5;
      this.controls.maxDistance = 160;
    }

    // 三點繪本光照系統 (飽滿色彩與立體明暗對比)
    // 1) 天空藍 + 草地暖綠雙色漫反射環境光
    const hemiLight = new THREE.HemisphereLight(0x8fd3ff, 0x3ea85e, 0.48);
    hemiLight.position.set(0, 70, 0);
    this.scene.add(hemiLight);

    // 2) 主太陽光 (高解析度 2048x2048 柔和投影，動態跟隨當前島嶼確保大型遊樂園島陰影完整)
    const sunLight = new THREE.DirectionalLight(0xfff1d0, 1.18);
    sunLight.position.set(42, 66, 38);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 10;
    sunLight.shadow.camera.far = 260;
    const d = 78;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0004;
    sunLight.shadow.normalBias = 0.03;
    this.scene.add(sunLight);
    this.scene.add(sunLight.target);
    this.sunLight = sunLight;

    // 3) 輪廓補光 (Rim Light - 凸顯立體公仔邊緣光暈)
    const rimLight = new THREE.DirectionalLight(0x9ee0ff, 0.42);
    rimLight.position.set(-40, 26, -48);
    this.scene.add(rimLight);
  }

  // 透過 PMREMGenerator 搭配 THREE.RoomEnvironment 設定 scene.environment (展現圓潤公仔光影與金屬項圈反射)
  createRoomEnvironment() {
    try {
      const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
      pmremGenerator.compileEquirectangularShader();
      const envScene = (typeof THREE.RoomEnvironment !== 'undefined')
        ? new THREE.RoomEnvironment()
        : new THREE.Scene();
      const renderTarget = pmremGenerator.fromScene(envScene, 0.04);
      pmremGenerator.dispose();
      return renderTarget.texture;
    } catch (e) {
      console.warn('RoomEnvironment init skipped:', e);
      return null;
    }
  }

  // ==========================================
  // ☁️ 2. 漸層童話天空、暖陽、遠山與立體雲朵
  // ==========================================
  buildSkyAndEnvironment() {
    // 漸層天空穹頂 (擴大半徑以容納超大型遊樂園島與巨型雲霄飛車)
    const skyGeo = new THREE.SphereGeometry(360, 32, 24);
    const skyMat = new THREE.MeshBasicMaterial({
      map: ProceduralTextures.createSkyDomeTexture(),
      side: THREE.BackSide,
      fog: false
    });
    this.skyDome = new THREE.Mesh(skyGeo, skyMat);
    this.scene.add(this.skyDome);

    // 溫暖繪本太陽與光暈
    const sunGroup = new THREE.Group();
    sunGroup.position.set(110, 115, -210);
    const sunCore = new THREE.Mesh(
      new THREE.SphereGeometry(13, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xfff3b0, fog: false })
    );
    const sunHalo = new THREE.Mesh(
      new THREE.SphereGeometry(20, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xffe082, transparent: true, opacity: 0.25, fog: false })
    );
    sunGroup.add(sunCore, sunHalo);
    this.scene.add(sunGroup);

    // 遠方童話雙層雪頂山脈 (外推至北側遠海天際線，不與擴建後的遊樂園大島重疊)
    this.mountainsGroup = new THREE.Group();
    const mountainSpots = [
      { x: -155, z: -175, r: 32, h: 42, col: 0x6ea8c9 },
      { x: -88, z: -205, r: 26, h: 34, col: 0x7cb7d6 },
      { x: 86, z: -205, r: 30, h: 38, col: 0x6ea8c9 },
      { x: 158, z: -168, r: 34, h: 44, col: 0x5c96ba },
      { x: -165, z: 32, r: 26, h: 32, col: 0x76b0cf },
      { x: 168, z: 36, r: 27, h: 34, col: 0x76b0cf }
    ];

    mountainSpots.forEach((m) => {
      const mGrp = new THREE.Group();
      mGrp.position.set(m.x, -1, m.z);

      // 繪本風格俐落阿爾卑斯雙層雪山 (平順切面 + 雪冠)
      const bodyMat = new THREE.MeshStandardMaterial({ color: m.col, roughness: 0.85, flatShading: true });
      const snowMat = new THREE.MeshStandardMaterial({ color: 0xf6fbff, roughness: 0.55, flatShading: true });

      const mainPeak = new THREE.Mesh(new THREE.ConeGeometry(m.r, m.h, 7), bodyMat);
      mainPeak.position.y = m.h * 0.5;
      mGrp.add(mainPeak);

      const snowCap = new THREE.Mesh(new THREE.ConeGeometry(m.r * 0.36, m.h * 0.36, 7), snowMat);
      snowCap.position.y = m.h * 0.825;
      mGrp.add(snowCap);

      // 側翼副峰
      const sidePeak = new THREE.Mesh(new THREE.ConeGeometry(m.r * 0.65, m.h * 0.62, 6), bodyMat);
      sidePeak.position.set(m.r * 0.58, m.h * 0.31, m.r * 0.18);
      mGrp.add(sidePeak);

      this.mountainsGroup.add(mGrp);
    });
    this.scene.add(this.mountainsGroup);

    // 蓬鬆多球體立體童話雲朵
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.92,
      metalness: 0.0
    });

    for (let i = 0; i < 16; i++) {
      const cloud = new THREE.Group();
      const puffs = [
        { x: 0, y: 0.4, z: 0, r: 2.3 },
        { x: -2.0, y: 0.0, z: 0.2, r: 1.7 },
        { x: 2.1, y: 0.0, z: -0.1, r: 1.8 },
        { x: -0.9, y: 1.1, z: -0.3, r: 1.5 },
        { x: 1.0, y: 0.9, z: 0.3, r: 1.4 }
      ];
      puffs.forEach((p) => {
        const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(p.r, 2), cloudMat);
        puff.position.set(p.x, p.y, p.z);
        puff.scale.set(1.15, 0.82, 0.95);
        cloud.add(puff);
      });

      const angle = (i / 16) * Math.PI * 2;
      const dist = 92 + (i % 3) * 34;
      cloud.position.set(Math.cos(angle) * dist, 42 + (i % 4) * 6, Math.sin(angle) * dist);
      const sc = 0.85 + (i % 3) * 0.35;
      cloud.scale.set(sc, sc, sc);
      cloud.userData = { speed: 0.4 + (i % 4) * 0.18, baseY: cloud.position.y, phase: i * 0.7 };
      this.scene.add(cloud);
      this.clouds.push(cloud);
    }
  }

  // ==========================================
  // 🌊 3. 波光粼粼動態水面 (96x96 MeshPhysicalMaterial + Clearcoat)
  // ==========================================
  buildDynamicSparklingOcean() {
    // 深海底層 (擴大海洋範圍以環繞半徑 49 的星光遊樂園大島)
    const seabed = new THREE.Mesh(
      new THREE.PlaneGeometry(580, 580),
      new THREE.MeshBasicMaterial({ color: 0x0e5a8a })
    );
    seabed.rotation.x = -Math.PI / 2;
    seabed.position.y = -4.2;
    this.scene.add(seabed);

    // 高細分動態水波平面
    this.oceanGeo = new THREE.PlaneGeometry(540, 540, 112, 112);
    this.oceanBasePos = new Float32Array(this.oceanGeo.attributes.position.array);

    const oceanMat = new THREE.MeshPhysicalMaterial({
      color: 0x1ca9e8,
      emissive: 0x063554,
      emissiveIntensity: 0.18,
      roughness: 0.12,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      reflectivity: 0.95,
      transparent: true,
      opacity: 0.92
    });

    this.oceanMesh = new THREE.Mesh(this.oceanGeo, oceanMat);
    this.oceanMesh.rotation.x = -Math.PI / 2;
    this.oceanMesh.position.y = 0;
    this.oceanMesh.receiveShadow = true;
    this.scene.add(this.oceanMesh);
  }

  // ==========================================
  // 🏝️ 4. 多層次浮空島群、果樹與六大專屬地標
  // ==========================================
  buildArchipelagoWorld() {
    this.archipelagoGroup = new THREE.Group();
    this.scene.add(this.archipelagoGroup);

    const sandTex = ProceduralTextures.createSandTexture();
    const islands = window.ISLANDS_DATA || {};

    Object.values(islands).forEach((data) => {
      const islandGroup = new THREE.Group();
      islandGroup.position.set(data.pos.x, 0, data.pos.z);

      const R = data.radius;

      // 1) 倒錐形多層次浮空岩壁 (Floating Cliff Base)
      const rockMat = new THREE.MeshStandardMaterial({
        map: ProceduralTextures.createRockTexture(data.dirtColor || 0xa67c52),
        roughness: 0.88,
        metalness: 0.04
      });
      const cliffUpper = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.96, R * 0.62, 5.2, 24), rockMat);
      cliffUpper.position.y = -2.3;
      cliffUpper.receiveShadow = true;
      islandGroup.add(cliffUpper);

      const cliffTip = new THREE.Mesh(new THREE.ConeGeometry(R * 0.60, 6.2, 16), rockMat);
      cliffTip.rotation.x = Math.PI;
      cliffTip.position.y = -7.8;
      islandGroup.add(cliffTip);

      // 2) 金黃細沙灘環 (Golden Beach Sand)
      const sandMat = new THREE.MeshStandardMaterial({
        map: sandTex,
        roughness: 0.82,
        metalness: 0.02
      });
      const beachMesh = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.98, R * 1.05, 0.95, 36), sandMat);
      beachMesh.position.y = 0.42;
      beachMesh.receiveShadow = true;
      islandGroup.add(beachMesh);

      // 3) 岸邊呼吸白色浪花環 (Foam Ring)
      const foamMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      const foamMesh = new THREE.Mesh(new THREE.RingGeometry(R * 1.02, R * 1.15, 48), foamMat);
      foamMesh.rotation.x = -Math.PI / 2;
      foamMesh.position.y = 0.08;
      foamMesh.userData = { phase: Math.random() * Math.PI * 2 };
      islandGroup.add(foamMesh);
      this.foamRings.push(foamMesh);

      // 4) 手繪童話草地無縫貼圖 (大型島嶼自動提高平鋪密度，維持細膩花草筆觸)
      const repeatVal = (data.id === 'park') ? 12 : (data.id === 'science' ? 8 : 6);
      const grassTex = ProceduralTextures.createFairytaleGrassTexture(repeatVal);
      const grassTint = (data.id === 'home')
        ? 0xffffff
        : new THREE.Color(0xffffff).lerp(new THREE.Color(data.color), 0.14).getHex();
      const grassMat = new THREE.MeshStandardMaterial({
        map: grassTex,
        bumpMap: grassTex,
        bumpScale: 0.06,
        color: grassTint,
        roughness: 0.85,
        metalness: 0.02,
        envMapIntensity: 0.22
      });
      const turfMesh = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.86, R * 0.92, 0.55, 36), grassMat);
      turfMesh.position.y = 0.96;
      turfMesh.receiveShadow = true;
      islandGroup.add(turfMesh);

      // 島嶼外緣微起伏草地小土坡 (遊樂園島與動物園島保持平坦開闊，避免掩蓋設施與動物園模型底座)
      if (data.id !== 'park' && data.id !== 'science') {
        for (let h = 0; h < 3; h++) {
          const ha = (h / 3) * Math.PI * 2 + 1.15;
          const hill = new THREE.Mesh(new THREE.SphereGeometry(R * 0.22, 20, 14), grassMat);
          hill.scale.set(1.15, 0.10, 1.05);
          hill.position.set(Math.cos(ha) * R * 0.62, 1.02, Math.sin(ha) * R * 0.62);
          hill.receiveShadow = true;
          islandGroup.add(hill);
        }
      }

      // 5) 圓潤立體鵝卵石彎曲步道 (由碼頭蜿蜒至島中央)
      this.buildCurvedCobblestonePath(islandGroup, data);

      // 6) 精緻木造碼頭棧橋與發光燈籠柱
      this.buildWoodenDock(islandGroup, data);

      // 7) 童話果樹 (盤根 + 分叉 + 7 顆二十面體樹冠 + Clearcoat 紅蘋果)、紅白蘑菇與小花
      this.decorateIslandNature(islandGroup, data);

      // 8) 各島嶼專屬精緻 3D 建築地標
      this.buildIslandLandmarks(islandGroup, data);

      this.archipelagoGroup.add(islandGroup);
      this.islandGroups[data.id] = islandGroup;
    });

    // 建立主角高精細公仔咕嘎
    this.guga = new Guga3D(this.scene);
    this.guga.group.position.set(0, 1.24, 3.8);
  }

  // 圓潤立體鵝卵石彎曲步道 (遊樂園島改鋪中央星光圓環廣場與四向步道，避免壓在碰碰車場下)
  buildCurvedCobblestonePath(islandGroup, data) {
    const stoneColors = [0xe8dcc8, 0xdccbb4, 0xf2e9da, 0xd4c3ad];
    const stoneMats = stoneColors.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.72, metalness: 0.04 }));

    if (data.id === 'park') {
      // 超大型遊樂園島：中央迎賓星光石板廣場 (-6, -2) + 連接北(摩天輪)、東(巨型雲霄飛車月台)、南(碰碰車/碼頭)、西(海盜船)步道
      const centerDisc = new THREE.Mesh(
        new THREE.CylinderGeometry(3.8, 4.0, 0.14, 28),
        new THREE.MeshStandardMaterial({ color: 0xfff4d6, roughness: 0.65 })
      );
      centerDisc.position.set(-6.0, 1.21, -2.0);
      centerDisc.receiveShadow = true;
      islandGroup.add(centerDisc);

      const spokes = [
        { x1: -6.8, z1: -5.8, x2: -11.0, z2: -15.8, n: 6 },  // 往北側摩天輪
        { x1: -2.0, z1: -1.2, x2: 2.8,   z2: 2.2,   n: 4 },  // 往東側巨型雲霄飛車登車月台
        { x1: -9.8, z1: -2.2, x2: -21.0, z2: -3.0,  n: 6 },  // 往西側海盜船
        { x1: -7.2, z1: 1.8,  x2: -11.0, z2: 7.2,   n: 4 },  // 往南側碰碰車競技場
        { x1: -3.8, z1: 1.8,  x2: 0.0,   z2: 36.0,  n: 14 }  // 往南端碼頭迎賓大道
      ];
      spokes.forEach((sp, sIdx) => {
        for (let i = 0; i < sp.n; i++) {
          const u = sp.n > 1 ? i / (sp.n - 1) : 0;
          const px = sp.x1 + (sp.x2 - sp.x1) * u;
          const pz = sp.z1 + (sp.z2 - sp.z1) * u;
          const st = new THREE.Mesh(
            new THREE.CylinderGeometry(0.75, 0.86, 0.15, 12),
            stoneMats[(i + sIdx) % stoneMats.length]
          );
          st.position.set(px, 1.21, pz);
          st.receiveShadow = true;
          islandGroup.add(st);
        }
      });
      return;
    }

    if (data.id === 'science') {
      // 動物園大島：只在北端碼頭到動物園入口之間鋪設短短迎賓石板步道，避免穿過 zoo.glb
      for (let i = 0; i < 6; i++) {
        const st = new THREE.Mesh(
          new THREE.CylinderGeometry(0.75, 0.86, 0.15, 12),
          stoneMats[i % stoneMats.length]
        );
        st.position.set(0, 1.21, -24.5 + i * 1.45);
        st.receiveShadow = true;
        islandGroup.add(st);
      }
      return;
    }

    const dx = data.dockPos.x - data.pos.x;
    const dz = data.dockPos.z - data.pos.z;
    const dirAngle = Math.atan2(dx, dz);
    const pathLen = Math.hypot(dx, dz) - 2.2;

    const steps = 11;
    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1);
      const dist = 1.6 + t * (pathLen - 1.6);
      const curveOffset = Math.sin(t * Math.PI * 1.5) * 1.15;

      const sinA = Math.sin(dirAngle);
      const cosA = Math.cos(dirAngle);
      const px = sinA * dist + cosA * curveOffset;
      const pz = cosA * dist - sinA * curveOffset;

      // 主踏石
      const stone = new THREE.Mesh(
        new THREE.CylinderGeometry(0.62 + (i % 2) * 0.12, 0.72 + (i % 2) * 0.12, 0.16, 12),
        stoneMats[i % stoneMats.length]
      );
      stone.scale.set(1.15, 1.0, 0.85);
      stone.position.set(px, 1.21, pz);
      stone.rotation.y = dirAngle + (i % 3 - 1) * 0.35;
      stone.receiveShadow = true;
      islandGroup.add(stone);

      // 旁側小碎鵝卵石
      const pebble = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 10, 8),
        stoneMats[(i + 2) % stoneMats.length]
      );
      pebble.scale.set(1.2, 0.45, 0.9);
      pebble.position.set(px + (i % 2 === 0 ? 0.78 : -0.78), 1.24, pz + 0.15);
      pebble.receiveShadow = true;
      islandGroup.add(pebble);
    }
  }

  // 精緻木造碼頭棧橋 (原木木板、繫船樁、暖黃燈籠)
  buildWoodenDock(islandGroup, data) {
    const dockGrp = new THREE.Group();
    const dx = data.dockPos.x - data.pos.x;
    const dz = data.dockPos.z - data.pos.z;
    const angle = Math.atan2(dx, dz);

    dockGrp.position.set(dx * 0.82, 0, dz * 0.82);
    dockGrp.rotation.y = angle;

    const plankMat = new THREE.MeshStandardMaterial({
      map: ProceduralTextures.createWoodTexture('#9e6b43', '#6b4226', '#ba855a'),
      roughness: 0.78
    });
    const postMat = new THREE.MeshStandardMaterial({
      map: ProceduralTextures.createWoodTexture('#73492c', '#4a2d18', '#8c5a38'),
      roughness: 0.85
    });
    const lanternGlowMat = new THREE.MeshStandardMaterial({
      color: 0xffeaa7,
      emissive: 0xffbe3b,
      emissiveIntensity: 1.15,
      roughness: 0.25
    });

    // 9 塊立體錯落木棧板
    for (let i = 0; i < 9; i++) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.18, 0.56), plankMat);
      plank.position.set((i % 2 - 0.5) * 0.05, 0.88, -1.2 + i * 0.64);
      plank.castShadow = true;
      plank.receiveShadow = true;
      dockGrp.add(plank);
    }

    // 兩側縱向承重木樑
    for (let s of [-1.25, 1.25]) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 5.8), postMat);
      beam.position.set(s, 0.72, 1.35);
      dockGrp.add(beam);
    }

    // 6 根深入海面的圓木樁 + 兩盞暖光碼頭燈籠
    for (let s of [-1.45, 1.45]) {
      for (let zOff of [-0.8, 1.6, 3.8]) {
        const isFront = zOff > 3.0;
        const postH = isFront ? 2.8 : 2.1;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, postH, 14), postMat);
        post.position.set(s, postH * 0.5 - 0.75, zOff);
        post.castShadow = true;
        dockGrp.add(post);

        if (isFront) {
          const cap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.22, 8), postMat);
          cap.position.set(s, 2.38, zOff);
          dockGrp.add(cap);

          const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 16), lanternGlowMat);
          lamp.position.set(s, 2.12, zOff);
          dockGrp.add(lamp);
        }
      }
    }

    // 點擊碼頭互動感應熱區
    const hitBox = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 2.6, 6.2),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitBox.position.set(0, 1.5, 1.4);
    hitBox.userData = { isDock: true, islandId: data.id };
    dockGrp.add(hitBox);
    this.interactiveObjects.push(hitBox);

    islandGroup.add(dockGrp);
  }

  // 精緻童話蘋果果樹 (盤根底座 + 木紋樹幹 + 分叉樹枝 + 7 顆高細分二十面體樹冠 + Clearcoat 糖果紅蘋果)
  createFairyAppleTree(scale = 1.0) {
    const tree = new THREE.Group();
    const trunkMat = new THREE.MeshStandardMaterial({
      map: ProceduralTextures.createWoodTexture('#7c4d30', '#4f2f1c', '#9c6844'),
      roughness: 0.84
    });

    // 1) 主樹幹
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.56, 3.1, 16), trunkMat);
    trunk.position.y = 1.55;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    tree.add(trunk);

    // 2) 4 條立體盤根底座 (Roots)
    for (let r = 0; r < 4; r++) {
      const a = (r / 4) * Math.PI * 2 + 0.4;
      const root = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.28, 1.05, 10), trunkMat);
      root.position.set(Math.cos(a) * 0.45, 0.28, Math.sin(a) * 0.45);
      root.rotation.z = -Math.cos(a) * 0.72;
      root.rotation.x = Math.sin(a) * 0.72;
      root.castShadow = true;
      tree.add(root);
    }

    // 3) 2 根斜伸分叉小樹枝 (Branches)
    for (let b = 0; b < 2; b++) {
      const side = b === 0 ? 1 : -1;
      const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.20, 1.3, 10), trunkMat);
      branch.position.set(side * 0.55, 2.55 + b * 0.2, (b - 0.5) * 0.3);
      branch.rotation.z = -side * 0.65;
      branch.castShadow = true;
      tree.add(branch);
    }

    // 4) 7 顆高細分二十面體交錯堆疊蓬鬆樹冠 (IcosahedronGeometry(..., 2))
    const foliagePalette = [0x2ecc71, 0x26b965, 0x4cd97b];
    const foliageMats = foliagePalette.map((c) => new THREE.MeshStandardMaterial({
      color: c,
      roughness: 0.70,
      metalness: 0.02
    }));

    const puffs = [
      { x: 0.0, y: 4.15, z: 0.0, r: 1.55, m: 0 },
      { x: -1.05, y: 3.55, z: 0.55, r: 1.15, m: 1 },
      { x: 1.08, y: 3.60, z: 0.48, r: 1.18, m: 2 },
      { x: -0.78, y: 3.62, z: -0.88, r: 1.10, m: 2 },
      { x: 0.82, y: 3.52, z: -0.85, r: 1.12, m: 1 },
      { x: 0.05, y: 3.45, z: 1.05, r: 1.05, m: 0 },
      { x: 0.0, y: 5.05, z: -0.10, r: 1.08, m: 2 }
    ];
    puffs.forEach((p) => {
      const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(p.r, 2), foliageMats[p.m]);
      crown.position.set(p.x, p.y, p.z);
      crown.scale.set(1.06, 0.92, 1.04);
      crown.castShadow = true;
      crown.receiveShadow = true;
      tree.add(crown);
    });

    // 5) 糖果清漆光澤小紅蘋果 (含咖啡色果蒂與嫩綠小葉 - 飽滿紅豔清晰點綴樹冠外側)
    const appleMat = new THREE.MeshPhysicalMaterial({
      color: 0xe6192e,
      roughness: 0.12,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06
    });
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x5c3820, roughness: 0.85 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x6ef07a, roughness: 0.45 });

    const appleCoords = [
      { x: -1.18, y: 3.35, z: 1.55 },
      { x: 1.18, y: 3.45, z: 1.48 },
      { x: 0.05, y: 3.95, z: 1.98 },
      { x: -1.85, y: 3.72, z: -0.05 },
      { x: 1.88, y: 3.78, z: -0.10 },
      { x: -0.45, y: 4.95, z: 1.15 },
      { x: 0.55, y: 4.88, z: -1.08 }
    ];
    appleCoords.forEach((ap) => {
      const aGrp = new THREE.Group();
      aGrp.position.set(ap.x, ap.y, ap.z);

      const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 16), appleMat);
      fruit.scale.set(1.04, 0.95, 1.04);
      fruit.castShadow = true;
      aGrp.add(fruit);

      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.18, 8), stemMat);
      stem.position.y = 0.28;
      aGrp.add(stem);

      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), leafMat);
      leaf.scale.set(1.5, 0.35, 0.8);
      leaf.position.set(0.12, 0.30, 0);
      leaf.rotation.z = 0.4;
      aGrp.add(leaf);

      tree.add(aGrp);
    });

    // 6) 樹腳紅白斑點小蘑菇
    const mushroom = this.createToadstoolMushroom(0.85);
    mushroom.position.set(0.75, 0, 0.65);
    tree.add(mushroom);

    tree.scale.set(scale, scale, scale);
    return tree;
  }

  // 2.5D 紙片剪紙繪本道具建構器 (雙層厚卡紙 + 腳底柔和陰影 + Y軸自動朝向相機)
  createPaperCutoutStandee(tex, width = 1.6, height = 1.6, options = {}) {
    const grp = new THREE.Group();
    const planeGeo = new THREE.PlaneGeometry(width, height);
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      transparent: true,
      alphaTest: 0.45,
      side: THREE.DoubleSide,
      roughness: 0.82,
      metalness: 0.02
    });
    const front = new THREE.Mesh(planeGeo, mat);
    front.position.set(0, height * 0.5, 0.018);
    front.castShadow = true;
    front.receiveShadow = true;
    grp.add(front);

    // 微量厚度白卡紙背襯 (加強剪紙繪本立體感)
    const backMat = new THREE.MeshStandardMaterial({
      map: tex,
      color: 0xf7f2e8,
      transparent: true,
      alphaTest: 0.45,
      side: THREE.DoubleSide,
      roughness: 0.9
    });
    const back = new THREE.Mesh(planeGeo, backMat);
    back.position.set(0, height * 0.5, -0.018);
    grp.add(back);

    // 腳底扁平漸層接觸陰影
    const sh = new THREE.Mesh(
      new THREE.CircleGeometry(width * 0.42, 20),
      new THREE.MeshBasicMaterial({
        map: ProceduralTextures.createRadialShadowTexture(),
        transparent: true,
        opacity: 0.72,
        depthWrite: false
      })
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.02;
    grp.add(sh);

    if (options.billboard !== false) {
      this.billboardProps.push(grp);
    }
    return grp;
  }

  // 2.5D 紙片剪紙紅白斑點小蘑菇
  createToadstoolMushroom(scale = 1.0) {
    const colors = ['#ff4757', '#ff6b81', '#ffa502'];
    const col = colors[Math.floor(Math.random() * colors.length)];
    const tex = ProceduralTextures.createPaperCutoutTexture('mushroom', '', col);
    const cutout = this.createPaperCutoutStandee(tex, 1.15 * scale, 1.15 * scale, { billboard: true });
    return cutout;
  }

  // 多花瓣 3D 小雛菊花叢
  createFlowerCluster(petalColor = 0xff9ff3) {
    const grp = new THREE.Group();
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x2ed573, roughness: 0.7 });
    const centerMat = new THREE.MeshStandardMaterial({ color: 0xffd32a, roughness: 0.4 });
    const petalMat = new THREE.MeshStandardMaterial({ color: petalColor, roughness: 0.5 });

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.35, 8), stemMat);
    stem.position.y = 0.17;
    grp.add(stem);

    const head = new THREE.Group();
    head.position.y = 0.36;
    const center = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), centerMat);
    head.add(center);

    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      const petal = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), petalMat);
      petal.scale.set(1.2, 0.45, 0.85);
      petal.position.set(Math.cos(a) * 0.14, 0, Math.sin(a) * 0.14);
      head.add(petal);
    }
    grp.add(head);
    return grp;
  }

  // 為島嶼配置果樹、蘑菇與花叢
  decorateIslandNature(islandGroup, data) {
    const R = data.radius;
    const dockAngle = Math.atan2(data.dockPos.x - data.pos.x, data.dockPos.z - data.pos.z);

    if (data.id === 'science') {
      // 動物園島已內建豐富樹林與花卉，跳過隨機外置果樹避免穿模
      return;
    } else if (data.id === 'park') {
      // 擴建後的遊樂園大島外圍綠地配置 6 棵童話蘋果樹，完全避開東側巨型雲霄飛車與三座設施
      const parkTreeCorners = [
        { x: -30.5, z: -24.5, s: 1.05 },
        { x: 2.0,   z: -35.5, s: 1.00 },
        { x: 31.0,  z: -26.5, s: 1.02 },
        { x: 31.5,  z: 25.5,  s: 1.00 },
        { x: -27.5, z: 25.5,  s: 1.08 },
        { x: 9.5,   z: 32.5,  s: 0.98 }
      ];
      parkTreeCorners.forEach((pt, idx) => {
        const tree = this.createFairyAppleTree(pt.s);
        tree.position.set(pt.x, 1.20, pt.z);
        tree.rotation.y = idx * 1.1;
        islandGroup.add(tree);
      });
    } else {
      // 圍繞島嶼外圈放置 3~4 棵精緻童話蘋果樹 (避開碼頭方向)
      const treeCount = data.id === 'home' ? 3 : 4;
      for (let i = 0; i < treeCount; i++) {
        const a = dockAngle + Math.PI * 0.45 + (i / (treeCount - 1 || 1)) * Math.PI * 1.1;
        const dist = R * 0.62;
        const tree = this.createFairyAppleTree(0.88 + (i % 2) * 0.18);
        tree.position.set(Math.sin(a) * dist, 1.20, Math.cos(a) * dist);
        tree.rotation.y = a + i;
        islandGroup.add(tree);
      }
    }

    // 散落紅白小蘑菇與彩色小花叢
    const flowerColors = [0xff6b81, 0xffd32a, 0x70a1ff, 0xff9ff3, 0xffffff];
    for (let f = 0; f < 10; f++) {
      const a = (f / 10) * Math.PI * 2 + 0.25;
      if (Math.abs(Math.atan2(Math.sin(a - dockAngle), Math.cos(a - dockAngle))) < 0.32) continue;
      const dist = data.id === 'park' ? R * 0.76 : R * (0.48 + (f % 3) * 0.12);
      const item = f % 3 === 0 ? this.createToadstoolMushroom(0.85) : this.createFlowerCluster(flowerColors[f % flowerColors.length]);
      item.position.set(Math.sin(a) * dist, 1.22, Math.cos(a) * dist);
      islandGroup.add(item);
    }
  }

  // ==========================================
  // 🏰 5. 六大島嶼專屬精緻 3D 建築地標 (徹底告別方塊積木!)
  // ==========================================
  buildIslandLandmarks(islandGroup, data) {
    const hitGroup = new THREE.Group();

    if (data.id === 'home') {
      // 🏡 咕嘎童話大樹屋 (巨樹盤根 + 歐風木屋 + 發光圓窗 + 陽台 + 煙囪)
      const woodMat = new THREE.MeshStandardMaterial({
        map: ProceduralTextures.createWoodTexture('#825232', '#52301a', '#a16b45'),
        roughness: 0.82
      });
      const cabinWallMat = new THREE.MeshStandardMaterial({
        map: ProceduralTextures.createWoodTexture('#d9a46c', '#b07b46', '#ecc191'),
        roughness: 0.72
      });
      const roofMat = new THREE.MeshPhysicalMaterial({ color: 0xe85d56, roughness: 0.45, clearcoat: 0.25 });
      const windowGlowMat = new THREE.MeshStandardMaterial({
        color: 0xfff2b2,
        emissive: 0xffc845,
        emissiveIntensity: 0.95,
        roughness: 0.2
      });

      // 巨樹樹幹與盤根
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 2.35, 6.8, 24), woodMat);
      trunk.position.set(0, 4.4, -2.5);
      trunk.castShadow = true;
      trunk.receiveShadow = true;
      hitGroup.add(trunk);

      for (let r = 0; r < 6; r++) {
        const a = (r / 6) * Math.PI * 2;
        const root = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.58, 2.2, 12), woodMat);
        root.position.set(Math.cos(a) * 1.9, 1.65, -2.5 + Math.sin(a) * 1.9);
        root.rotation.z = -Math.cos(a) * 0.75;
        root.rotation.x = Math.sin(a) * 0.75;
        root.castShadow = true;
        hitGroup.add(root);
      }

      // 樹幹上的溫馨木屋與木陽台
      const deck = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.1, 0.35, 24), woodMat);
      deck.position.set(0, 4.8, -2.5);
      deck.castShadow = true;
      hitGroup.add(deck);

      const cabin = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.35, 2.5, 12), cabinWallMat);
      cabin.position.set(0, 6.2, -2.5);
      cabin.castShadow = true;
      hitGroup.add(cabin);

      // 雙層童話紅瓦屋頂
      const roof = new THREE.Mesh(new THREE.ConeGeometry(3.0, 2.2, 12), roofMat);
      roof.position.set(0, 8.45, -2.5);
      roof.castShadow = true;
      hitGroup.add(roof);

      // 溫暖發光圓窗與拱形木門
      const door = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.16, 16), woodMat);
      door.rotation.x = Math.PI / 2;
      door.position.set(0, 5.75, -0.22);
      hitGroup.add(door);

      for (let side of [-1, 1]) {
        const winFrame = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.08, 12, 20), woodMat);
        winFrame.position.set(side * 1.35, 6.3, -0.78);
        winFrame.rotation.y = side * 0.58;
        hitGroup.add(winFrame);

        const winGlass = new THREE.Mesh(new THREE.CircleGeometry(0.42, 20), windowGlowMat);
        winGlass.position.set(side * 1.34, 6.3, -0.79);
        winGlass.rotation.y = side * 0.58;
        hitGroup.add(winGlass);
      }

      // 繁茂巨樹樹冠 (7 顆高細分二十面體環繞屋頂)
      const folMats = [
        new THREE.MeshStandardMaterial({ color: 0x2ecc71, roughness: 0.68 }),
        new THREE.MeshStandardMaterial({ color: 0x25b864, roughness: 0.68 }),
        new THREE.MeshStandardMaterial({ color: 0x55e68b, roughness: 0.68 })
      ];
      const crownPuffs = [
        { x: 0, y: 10.6, z: -2.5, r: 2.8, m: 0 },
        { x: -2.6, y: 9.2, z: -2.9, r: 2.2, m: 1 },
        { x: 2.7, y: 9.1, z: -2.8, r: 2.3, m: 2 },
        { x: -1.8, y: 9.8, z: -4.4, r: 2.1, m: 2 },
        { x: 1.9, y: 9.7, z: -4.5, r: 2.0, m: 1 },
        { x: 0, y: 9.4, z: -5.1, r: 2.3, m: 0 }
      ];
      crownPuffs.forEach((p) => {
        const c = new THREE.Mesh(new THREE.IcosahedronGeometry(p.r, 2), folMats[p.m]);
        c.position.set(p.x, p.y, p.z);
        c.castShadow = true;
        hitGroup.add(c);
      });

      // 載入 Blender 匯出的高細分童話木頭郵筒 assets/models/mailbox.glb (自動 Box3 貼齊草地 + 開啟柔和陰影)
      const mailboxAnchor = new THREE.Group();
      mailboxAnchor.position.set(-4.0, 1.22, 2.0);
      mailboxAnchor.rotation.y = 0.38;
      hitGroup.add(mailboxAnchor);

      GLBModelLoader.load('assets/models/mailbox.glb', 'MAILBOX_GLB_B64', (gltf) => {
        if (!gltf || !gltf.scene) return;
        const mbScene = gltf.scene;
        mbScene.scale.setScalar(1.15);
        mbScene.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            if (child.material && 'envMapIntensity' in child.material) {
              child.material.envMapIntensity = 1.1;
            }
            child.userData = { portalId: data.id };
            this.interactiveObjects.push(child);
          }
        });
        const mbBox = new THREE.Box3().setFromObject(mbScene);
        const mbCenter = mbBox.getCenter(new THREE.Vector3());
        mbScene.position.set(-mbCenter.x, -mbBox.min.y, -mbCenter.z);
        mailboxAnchor.add(mbScene);
      });

    } else if (data.id === 'zhuyin') {
      // 🔤 國語注音王國：彩色童話積木城堡 (圓塔 + 尖頂 + 飄揚旗幟)
      const wallMat = new THREE.MeshStandardMaterial({ color: 0xfff5eb, roughness: 0.62 });
      const towerRoofMat = new THREE.MeshPhysicalMaterial({ color: 0xff6b81, roughness: 0.32, clearcoat: 0.45 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd32a, metalness: 0.65, roughness: 0.25 });

      const mainKeep = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.5, 4.4, 16), wallMat);
      mainKeep.position.set(0, 3.4, -2.0);
      mainKeep.castShadow = true;
      hitGroup.add(mainKeep);

      const mainRoof = new THREE.Mesh(new THREE.ConeGeometry(3.6, 3.0, 16), towerRoofMat);
      mainRoof.position.set(0, 7.1, -2.0);
      mainRoof.castShadow = true;
      hitGroup.add(mainRoof);

      const spire = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 16), goldMat);
      spire.position.set(0, 8.75, -2.0);
      hitGroup.add(spire);

      // 左右雙副塔
      for (let s of [-1, 1]) {
        const t = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.5, 5.2, 16), wallMat);
        t.position.set(s * 3.8, 3.8, -1.6);
        t.castShadow = true;
        hitGroup.add(t);

        const tr = new THREE.Mesh(new THREE.ConeGeometry(1.75, 2.4, 16), new THREE.MeshPhysicalMaterial({
          color: s === -1 ? 0x54a0ff : 0xffbe76, roughness: 0.35, clearcoat: 0.4
        }));
        tr.position.set(s * 3.8, 7.6, -1.6);
        tr.castShadow = true;
        hitGroup.add(tr);
      }

    } else if (data.id === 'english') {
      // ✏️ 英語星光學院：夢幻星光天文台 + 旋轉金色星座環
      const domeWallMat = new THREE.MeshStandardMaterial({ color: 0xf4f8ff, roughness: 0.55 });
      const domeRoofMat = new THREE.MeshPhysicalMaterial({ color: 0x2ecc71, roughness: 0.25, clearcoat: 0.7 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd32a, metalness: 0.78, roughness: 0.2, emissive: 0xaa7700, emissiveIntensity: 0.25 });

      const base = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.8, 3.6, 24), domeWallMat);
      base.position.set(0, 3.0, -2.0);
      base.castShadow = true;
      hitGroup.add(base);

      const dome = new THREE.Mesh(new THREE.SphereGeometry(3.4, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.5), domeRoofMat);
      dome.position.set(0, 4.8, -2.0);
      dome.castShadow = true;
      hitGroup.add(dome);

      // 伸出天文望遠鏡
      const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.58, 3.2, 16), goldMat);
      scope.position.set(1.6, 6.6, -0.5);
      scope.rotation.x = 0.65;
      scope.rotation.z = -0.45;
      scope.castShadow = true;
      hitGroup.add(scope);

      // 旋轉星光環
      const starRing = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.14, 12, 40), goldMat);
      starRing.position.set(0, 6.2, -2.0);
      starRing.rotation.x = Math.PI * 0.42;
      hitGroup.add(starRing);
      this.rotatingLandmarks.push({ mesh: starRing, axis: 'z', speed: 0.9 });

    } else if (data.id === 'math') {
      // 🔢 數學探險農場：荷蘭童話大風車磨坊 (動態旋轉大風車葉片!)
      const millMat = new THREE.MeshStandardMaterial({ color: 0xfff3d6, roughness: 0.72 });
      const roofMat = new THREE.MeshPhysicalMaterial({ color: 0xf39c12, roughness: 0.38, clearcoat: 0.35 });
      const woodMat = new THREE.MeshStandardMaterial({ map: ProceduralTextures.createWoodTexture('#8a5a36', '#59361e'), roughness: 0.78 });

      const tower = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 3.1, 6.2, 16), millMat);
      tower.position.set(0, 4.2, -2.0);
      tower.castShadow = true;
      hitGroup.add(tower);

      const cap = new THREE.Mesh(new THREE.ConeGeometry(2.6, 2.2, 16), roofMat);
      cap.position.set(0, 8.4, -2.0);
      cap.castShadow = true;
      hitGroup.add(cap);

      // 旋轉風車葉片組
      const bladesGrp = new THREE.Group();
      bladesGrp.position.set(0, 6.4, 0.35);
      const hub = new THREE.Mesh(new THREE.SphereGeometry(0.48, 16, 16), roofMat);
      bladesGrp.add(hub);

      const sailMat = new THREE.MeshStandardMaterial({ color: 0xffeaa7, roughness: 0.6, side: THREE.DoubleSide });
      for (let i = 0; i < 4; i++) {
        const armGrp = new THREE.Group();
        armGrp.rotation.z = (i / 4) * Math.PI * 2;
        const spar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.8, 0.16), woodMat);
        spar.position.y = 1.9;
        const sail = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.8, 0.06), sailMat);
        sail.position.set(0.48, 2.2, 0.04);
        armGrp.add(spar, sail);
        bladesGrp.add(armGrp);
      }
      hitGroup.add(bladesGrp);
      this.rotatingLandmarks.push({ mesh: bladesGrp, axis: 'z', speed: -1.15 });

    } else if (data.id === 'science') {
      // 🦁 自然奇妙動物園島：直接載入 3dmodel/zoo.glb 完整 3D 動物園模型
      const zooAnchor = new THREE.Group();
      zooAnchor.name = 'ScienceIsland_Zoo';
      zooAnchor.position.set(0, 1.28, 0.5);
      // zoo.glb 原寸 40m×40m，縮放 0.88 約 35.2m×35.2m (半對角線 24.9m < 草坪半徑 27.5m)
      zooAnchor.scale.setScalar(0.88);
      hitGroup.add(zooAnchor);

      GLBModelLoader.load('3dmodel/zoo.glb', 'ZOO_GLB_B64', (gltf) => {
        if (!gltf || !gltf.scene) return;
        const zooScene = gltf.scene;
        zooScene.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            if (child.material && 'envMapIntensity' in child.material) {
              child.material.envMapIntensity = (child.material.metalness > 0.3) ? 1.05 : 0.38;
            }
            child.userData = { portalId: data.id };
            this.interactiveObjects.push(child);
          }
        });
        zooAnchor.add(zooScene);
      });

      // 配合自然課綱 (science_data.js) 與動物園尺寸配置的 3D 會動動物群 (可點擊發音互動!)
      this.buildZooAnimatedAnimals(zooAnchor, islandGroup, data);

    } else if (data.id === 'park') {
      // 🎡 奇幻星光遊樂園大島：在同一座 parkIslandGroup 內同時載入並呈現 4 座遊樂設施實景！
      this.buildParkIslandRides(islandGroup, data);
    }

    // 各島嶼 2.5D 剪紙傳送門告示牌 (保留完整點擊 hitBox 互動機制)
    const signColor = `#${new THREE.Color(data.color || 0xffa502).getHexString()}`;
    const signTex = ProceduralTextures.createPaperCutoutTexture('signpost', data.shortName || '探索', signColor);
    const signStandee = this.createPaperCutoutStandee(signTex, 2.6, 2.6, { billboard: true });
    if (data.id === 'park') {
      signStandee.position.set(-4.8, 1.24, 33.5);
    } else if (data.id === 'science') {
      signStandee.position.set(4.6, 1.24, -21.5);
    } else {
      signStandee.position.set(4.3, 1.24, 3.2);
    }
    hitGroup.add(signStandee);

    // 註冊點擊互動 (點選地標或告示牌可航行/進入該島學習)
    hitGroup.traverse((child) => {
      if (child.isMesh) {
        if (!child.userData || !child.userData.rideId) {
          child.userData = { portalId: data.id };
        }
        this.interactiveObjects.push(child);
      }
    });

    islandGroup.add(hitGroup);
  }

  // ==========================================
  // ⛵ 6. 精緻企鵝探險小木舟與航海系統
  // ==========================================
  buildPenguinSailboat() {
    this.boatGroup = new THREE.Group();
    const hullMat = new THREE.MeshStandardMaterial({
      map: ProceduralTextures.createWoodTexture('#a86a3d', '#6e4020'),
      roughness: 0.65
    });
    const trimMat = new THREE.MeshPhysicalMaterial({ color: 0xff6b81, roughness: 0.3, clearcoat: 0.6 });
    const sailMat = new THREE.MeshStandardMaterial({ color: 0xfffdf5, roughness: 0.65, side: THREE.DoubleSide });

    // 流線型船身
    const hull = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.78, 3.6, 20), hullMat);
    hull.rotation.x = Math.PI / 2;
    hull.scale.set(1.0, 1.0, 0.55);
    hull.position.y = 0.35;
    hull.castShadow = true;
    this.boatGroup.add(hull);

    // 船舷裝飾圈
    const gunwale = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.11, 10, 28), trimMat);
    gunwale.rotation.x = Math.PI / 2;
    gunwale.scale.set(0.92, 1.48, 1.0);
    gunwale.position.y = 0.68;
    this.boatGroup.add(gunwale);

    // 船桅與白帆
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 3.8, 12), hullMat);
    mast.position.set(0, 2.2, -0.2);
    this.boatGroup.add(mast);

    const sail = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.2, 6, 6), sailMat);
    sail.position.set(0, 2.6, 0.12);
    this.boatGroup.add(sail);

    // 初始停泊於家園碼頭
    const homeDock = window.ISLANDS_DATA.home.dockPos;
    this.boatGroup.position.set(homeDock.x, 0.1, homeDock.z + 2.2);
    this.scene.add(this.boatGroup);
  }

  sailTo(targetIslandId, onComplete) {
    const target = window.ISLANDS_DATA[targetIslandId];
    if (!target) return;

    if (this.currentMode === 'park_riding') {
      this.exitRide({ skipCameraReset: true });
    }
    this.returnCamLerp = null;
    if (this.nearParkRideId) {
      this.nearParkRideId = null;
      if (this.onNearRide) this.onNearRide(null);
    }

    this.currentMode = 'sailing';
    this.isSailing = true;
    this.sailingProgress = 0;
    this.sailingTargetIsland = target;
    this.onSailingCompleteCallback = onComplete;

    this.archipelagoGroup.visible = true;
    this.oceanMesh.visible = true;
    this.mountainsGroup.visible = true;

    const startPos = this.boatGroup.position.clone();
    const endPos = new THREE.Vector3(target.dockPos.x, 0.1, target.dockPos.z);
    const midPos = startPos.clone().lerp(endPos, 0.5);
    midPos.x += (endPos.z - startPos.z) * 0.18;
    midPos.y = 0.1;

    this.sailingCurve = new THREE.QuadraticBezierCurve3(startPos, midPos, endPos);

    // 咕嘎登上小船並確保標準比例
    this.boatGroup.add(this.guga.group);
    this.guga.group.scale.set(1, 1, 1);
    this.guga.group.rotation.set(0, 0, 0);
    this.guga.group.position.set(0, 0.62, 0.35);
    this.guga.setFacingAngle(0);
    this.guga.currentAnim = 'idle';
  }

  skipSailing() {
    if (!this.isSailing) return;
    this.sailingProgress = 1.0;
    this.finishSailing();
  }

  finishSailing() {
    if (!this.sailingTargetIsland) return;
    this.isSailing = false;
    this.currentMode = 'hub';
    const target = this.sailingTargetIsland;
    this.currentIslandId = target.id;

    // 咕嘎走下小船踏上島嶼草坪
    this.scene.add(this.guga.group);
    this.guga.group.scale.set(1, 1, 1);
    this.guga.group.rotation.set(0, 0, 0);
    const dock = target.dockPos;
    const center = target.pos;
    const dx = center.x - dock.x;
    const dz = center.z - dock.z;
    const len = Math.hypot(dx, dz) || 1;
    const stepIn = target.id === 'park' ? 9.5 : (target.id === 'science' ? 7.2 : 3.8);
    this.guga.group.position.set(dock.x + (dx / len) * stepIn, 1.24, dock.z + (dz / len) * stepIn);
    this.boatGroup.position.set(dock.x, 0.1, dock.z);

    this.focusOnIsland(target.id);
    this.guga.cheer();

    if (window.soundSystem) {
      window.soundSystem.speak(`咕嘎！我們平安抵達${target.shortName}囉！`);
    }

    if (this.onSailingCompleteCallback) {
      const cb = this.onSailingCompleteCallback;
      this.onSailingCompleteCallback = null;
      cb(target);
    }
  }

  getResponsiveFov(aspect) {
    if (!aspect || aspect >= 1.0) return 48;
    return Math.min(68, 48 / Math.pow(aspect, 0.36));
  }

  getResponsiveDistScale(aspect) {
    if (!aspect || aspect >= 1.0) return 1.0;
    return Math.min(1.42, 1.0 / Math.pow(aspect, 0.40));
  }

  setTouchMove(dx, dz) {
    this.touchMove.x = Math.max(-1, Math.min(1, dx || 0));
    this.touchMove.z = Math.max(-1, Math.min(1, dz || 0));
  }

  focusOnIsland(islandId) {
    const data = window.ISLANDS_DATA[islandId];
    if (!data || !this.controls) return;
    if (this.camera) this.camera.up.set(0, 1, 0);
    if (this.sunLight) {
      this.sunLight.target.position.set(data.pos.x, 0, data.pos.z);
      this.sunLight.position.set(data.pos.x + 48, 76, data.pos.z + 42);
      this.sunLight.target.updateMatrixWorld();
    }
    const aspect = (this.width || window.innerWidth) / Math.max(1, this.height || window.innerHeight);
    const distScale = this.getResponsiveDistScale(aspect);
    let tx = data.pos.x, ty = 2.6, tz = data.pos.z;
    let ox = 0, oy = 11.9, oz = 23.5;

    if (islandId === 'park') {
      tx = data.pos.x + 1.5; ty = 6.2; tz = data.pos.z - 2.0;
      ox = -4.0; oy = 28.3; oz = 60.0;
    } else if (islandId === 'science') {
      tx = data.pos.x; ty = 2.6; tz = data.pos.z;
      ox = -2.0; oy = 23.9; oz = 44.0;
    }

    this.controls.target.set(tx, ty, tz);
    this.camera.position.set(tx + ox * distScale, ty + oy * distScale, tz + oz * distScale);
    this.controls.update();
  }

  // ==========================================
  // 🎡 7. 遊樂園島四座設施同島實景載入與原地搭乘系統
  //    (取消獨立彈出視窗與隱藏海洋，四座設施常駐運轉、原地掛載搭乘 + 鏡頭平滑 Lerp)
  // ==========================================
  buildClosetSpotlightStage() {
    this.closetStageGroup = new THREE.Group();
    this.closetStageGroup.visible = false;
    const stageDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(2.3, 2.6, 0.28, 36),
      new THREE.MeshPhysicalMaterial({ color: 0xfff8e7, roughness: 0.25, clearcoat: 0.8 })
    );
    stageDisc.receiveShadow = true;
    const stageRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.35, 0.08, 12, 48),
      new THREE.MeshStandardMaterial({ color: 0xffd32a, emissive: 0xffc312, emissiveIntensity: 0.9 })
    );
    stageRing.rotation.x = Math.PI / 2;
    stageRing.position.y = 0.16;
    this.closetStageGroup.add(stageDisc, stageRing);
    this.scene.add(this.closetStageGroup);
  }

  buildParkIslandRides(parkIslandGroup) {
    this.parkIslandGroup = parkIslandGroup;
    const grassY = 1.22;

    const prepRideGLB = (rootObj, rideId) => {
      rootObj.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          if (child.material && 'envMapIntensity' in child.material) {
            child.material.envMapIntensity = (child.material.metalness > 0.35) ? 1.32 : 0.48;
          }
          child.userData = { rideId, portalId: 'park' };
          this.interactiveObjects.push(child);
        }
      });
    };

    const addRideHitZone = (parent, w, h, d, yOff, rideId) => {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      box.position.set(0, yOff, 0);
      box.userData = { rideId, portalId: 'park' };
      parent.add(box);
      this.interactiveObjects.push(box);
    };

    // --------------------------------------------------
    // 1) 北側 (-11, y, -21)：夢幻摩天輪 (ferris_wheel.glb, scale 1.35)
    //    8 個彩色座艙反向旋轉，永遠保持水平！
    // --------------------------------------------------
    const ferrisAnchor = new THREE.Group();
    ferrisAnchor.name = 'ParkRide_Ferris';
    ferrisAnchor.position.set(-11, grassY, -21);
    ferrisAnchor.scale.setScalar(1.35);
    parkIslandGroup.add(ferrisAnchor);
    addRideHitZone(ferrisAnchor, 9.2, 10.8, 4.2, 5.2, 'ferris');

    this.parkRides.ferris = {
      id: 'ferris',
      anchor: ferrisAnchor,
      wheelNode: null,
      cabins: [],
      seats: [],
      wheelAngle: 0,
      boardedCabinIdx: 0,
      entranceLocal: new THREE.Vector3(-11, 1.24, -15.4),
      zoneCenter: { x: -11, z: -19.2, r: 7.2 }
    };

    GLBModelLoader.load('assets/models/ferris_wheel.glb', 'FERRIS_GLB_B64', (gltf) => {
      if (!gltf || !gltf.scene) return;
      const scene = gltf.scene;
      prepRideGLB(scene, 'ferris');
      ferrisAnchor.add(scene);

      this.parkRides.ferris.wheelNode = scene.getObjectByName('FerrisWheel_Wheel');
      const cabins = [];
      const seats = [];
      for (let i = 0; i < 8; i++) {
        const cab = scene.getObjectByName(`FerrisWheel_Cabin_${i}`);
        const seat = scene.getObjectByName(`FerrisWheel_Seat_${i}`) || cab;
        if (cab) cabins.push(cab);
        if (seat) seats.push(seat);
      }
      this.parkRides.ferris.cabins = cabins;
      this.parkRides.ferris.seats = seats;
    });

    // --------------------------------------------------
    // 2) 東側巨型環島區 (17, y, -2)：3dmodel/rollercoaster.glb (原寸 53m x 34.5m x 20.3m)
    //    自動從雙鋼軌與脊椎管提取 1,386 點精準 3D 軌道中心線與 360° 垂直迴旋法向量！
    // --------------------------------------------------
    const coasterAnchor = new THREE.Group();
    coasterAnchor.name = 'ParkRide_Coaster';
    coasterAnchor.position.set(17.0, grassY, -2.0);
    coasterAnchor.rotation.y = -Math.PI / 2;
    parkIslandGroup.add(coasterAnchor);

    // 軌道與列車共用局部空間 (平移對齊 rollercoaster.glb 幾何中心 [1.58, 0, 0.80])
    const coasterTrackSpace = new THREE.Group();
    coasterTrackSpace.name = 'Coaster_TrackSpace';
    coasterTrackSpace.position.set(-1.58, 0, -0.80);
    coasterAnchor.add(coasterTrackSpace);
    addRideHitZone(coasterAnchor, 52.0, 20.0, 34.0, 10.0, 'coaster');

    // 西側低軌道旁登車迎賓月台 (對應島嶼局部座標 x≈4.2, z≈2.4)
    const stationPlatform = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.42, 4.4),
      new THREE.MeshStandardMaterial({ color: 0xf4f6f9, roughness: 0.55 })
    );
    stationPlatform.position.set(3.8, grassY + 0.21, 2.2);
    stationPlatform.castShadow = true;
    stationPlatform.receiveShadow = true;
    stationPlatform.userData = { rideId: 'coaster', portalId: 'park' };
    parkIslandGroup.add(stationPlatform);
    this.interactiveObjects.push(stationPlatform);

    // 建立三節流線型 PBR 雲霄飛車列車 (軌距 0.94m 精準咬合雙軌 + 第一節亮黃領航車頭含 Coaster_Seat)
    const carSpecs = [
      { name: 'Coaster_Car_0', color: 0xffd32a, isLead: true },
      { name: 'Coaster_Car_1', color: 0xff4757, isLead: false },
      { name: 'Coaster_Car_2', color: 0x1e90ff, isLead: false }
    ];
    const coasterCars = [];
    let coasterSeatNode = null;
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x222831, metalness: 0.7, roughness: 0.35 });
    const trimGoldMat = new THREE.MeshStandardMaterial({ color: 0xf5c542, metalness: 0.82, roughness: 0.22 });
    const lightGlowMat = new THREE.MeshStandardMaterial({ color: 0xfff6b0, emissive: 0xffd32a, emissiveIntensity: 1.8 });

    carSpecs.forEach((spec) => {
      const car = new THREE.Group();
      car.name = spec.name;
      const bodyMat = new THREE.MeshPhysicalMaterial({
        color: spec.color, roughness: 0.16, metalness: 0.12, clearcoat: 1.0, clearcoatRoughness: 0.08
      });

      // 四組抱軌輪架 (精準對應 0.94m 雙軌間距：x = ±0.47m)
      for (let wx of [-0.47, 0.47]) {
        for (let wz of [-0.54, 0.54]) {
          const bogie = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.14, 12), wheelMat);
          bogie.rotation.z = Math.PI / 2;
          bogie.position.set(wx, 0.04, wz);
          car.add(bogie);
        }
      }

      // 圓潤車廂主體與流線鼻錐 (+Z 為車頭前進方向)
      const hull = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.56, 1.56), bodyMat);
      hull.position.set(0, 0.38, 0);
      hull.castShadow = true;
      hull.receiveShadow = true;
      car.add(hull);

      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.56, 18, 16), bodyMat);
      nose.scale.set(1.0, 0.52, 0.92);
      nose.position.set(0, 0.36, 0.76);
      nose.castShadow = true;
      car.add(nose);

      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.02, 10), trimGoldMat);
      bar.rotation.z = Math.PI / 2;
      bar.position.set(0, 0.68, 0.34);
      car.add(bar);

      if (spec.isLead) {
        for (let sx of [-0.32, 0.32]) {
          const hl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), lightGlowMat);
          hl.position.set(sx, 0.40, 1.18);
          car.add(hl);
        }
        coasterSeatNode = new THREE.Group();
        coasterSeatNode.name = 'Coaster_Seat';
        coasterSeatNode.position.set(0, 0.50, -0.05);
        car.add(coasterSeatNode);
      }

      prepRideGLB(car, 'coaster');
      coasterTrackSpace.add(car);
      coasterCars.push(car);
    });
    this.coasterCars = coasterCars;

    this.parkRides.coaster = {
      id: 'coaster',
      anchor: coasterAnchor,
      trackSpace: coasterTrackSpace,
      midPts: null,
      upVecs: null,
      cumLen: null,
      totalLen: 0,
      arcDist: 0,
      cars: coasterCars,
      seatNode: coasterSeatNode || coasterCars[0],
      entranceLocal: new THREE.Vector3(2.0, 1.24, 2.2),
      zoneCenter: { x: 6.2, z: 1.2, r: 9.8 }
    };

    GLBModelLoader.load('3dmodel/rollercoaster.glb', 'COASTER_GLB_B64', (gltf) => {
      if (!gltf || !gltf.scene) return;
      const scene = gltf.scene;
      prepRideGLB(scene, 'coaster');
      coasterTrackSpace.add(scene);

      // 從 Track_Rails (雙鋼軌 2772x10 頂點) 與 Track_Spine (脊椎管 1386x32 頂點) 即時提取 1,386 點精確軌道與迴旋法向量
      let railsAttr = null;
      let spineAttr = null;
      scene.traverse((child) => {
        if (child.isMesh && child.geometry && child.geometry.attributes.position) {
          const nm = child.name || '';
          const mName = (child.material && child.material.name) || '';
          if (nm.includes('Track_Rails') || mName === 'Mat_Track_Rail') {
            railsAttr = child.geometry.attributes.position;
          } else if (nm.includes('Track_Spine') || mName === 'Mat_Track_Spine') {
            spineAttr = child.geometry.attributes.position;
          }
        }
      });

      if (railsAttr && railsAttr.count >= 27720) {
        const ringCount = 1386;
        const railRad = Math.round(railsAttr.count / (ringCount * 2));
        const spineRad = (spineAttr && spineAttr.count >= ringCount) ? Math.round(spineAttr.count / ringCount) : 0;
        const rArr = railsAttr.array;
        const sArr = spineAttr ? spineAttr.array : null;

        const midPts = new Array(ringCount);
        const upVecs = new Array(ringCount);

        for (let i = 0; i < ringCount; i++) {
          let lx = 0, ly = 0, lz = 0;
          let rx = 0, ry = 0, rz = 0;
          const bL = i * railRad * 3;
          const bR = (ringCount + i) * railRad * 3;
          for (let j = 0; j < railRad; j++) {
            const oL = bL + j * 3;
            const oR = bR + j * 3;
            lx += rArr[oL]; ly += rArr[oL + 1]; lz += rArr[oL + 2];
            rx += rArr[oR]; ry += rArr[oR + 1]; rz += rArr[oR + 2];
          }
          lx /= railRad; ly /= railRad; lz /= railRad;
          rx /= railRad; ry /= railRad; rz /= railRad;
          const mx = (lx + rx) * 0.5;
          const my = (ly + ry) * 0.5;
          const mz = (lz + rz) * 0.5;
          midPts[i] = new THREE.Vector3(mx, my, mz);

          if (sArr && spineRad > 0) {
            let sx = 0, sy = 0, sz = 0;
            const bS = i * spineRad * 3;
            for (let j = 0; j < spineRad; j++) {
              const oS = bS + j * 3;
              sx += sArr[oS]; sy += sArr[oS + 1]; sz += sArr[oS + 2];
            }
            sx /= spineRad; sy /= spineRad; sz /= spineRad;
            upVecs[i] = new THREE.Vector3(mx - sx, my - sy, mz - sz).normalize();
          } else {
            upVecs[i] = new THREE.Vector3(0, 1, 0);
          }
        }

        const cumLen = new Float32Array(ringCount + 1);
        cumLen[0] = 0;
        for (let i = 0; i < ringCount; i++) {
          cumLen[i + 1] = cumLen[i] + midPts[i].distanceTo(midPts[(i + 1) % ringCount]);
        }

        this.parkRides.coaster.midPts = midPts;
        this.parkRides.coaster.upVecs = upVecs;
        this.parkRides.coaster.cumLen = cumLen;
        this.parkRides.coaster.totalLen = cumLen[ringCount];
      }
    });

    // --------------------------------------------------
    // 3) 南側 (-11, y, 14)：碰碰車競技場 (bumper_arena.glb + 4 台 bumper_car.glb, scale 1.25)
    //    1 台玩家紅車 + 3 台 AI 萌寵車常駐巡航碰撞
    // --------------------------------------------------
    const bumperAnchor = new THREE.Group();
    bumperAnchor.name = 'ParkRide_Bumper';
    bumperAnchor.position.set(-11, grassY, 14.0);
    bumperAnchor.scale.setScalar(1.25);
    parkIslandGroup.add(bumperAnchor);
    addRideHitZone(bumperAnchor, 9.8, 2.4, 9.8, 1.1, 'bumper');

    // 場內可撿取的閃亮小金幣
    this.arenaCoins = [];
    const coinGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.08, 16);
    coinGeo.rotateX(Math.PI / 2);
    const coinMat = new THREE.MeshPhysicalMaterial({
      color: 0xffd32a, emissive: 0xffa502, emissiveIntensity: 0.5, metalness: 0.8, roughness: 0.2, clearcoat: 0.8
    });
    for (let c = 0; c < 5; c++) {
      const a = (c / 5) * Math.PI * 2;
      const coin = new THREE.Mesh(coinGeo, coinMat);
      coin.position.set(Math.cos(a) * 2.9, 0.58, Math.sin(a) * 2.9);
      coin.userData = { rideId: 'bumper', portalId: 'park' };
      bumperAnchor.add(coin);
      this.arenaCoins.push(coin);
    }

    this.parkRides.bumper = {
      id: 'bumper',
      anchor: bumperAnchor,
      arenaRadius: 3.85,
      playerCar: null,
      seatNode: null,
      aiCars: [],
      entranceLocal: new THREE.Vector3(-11, 1.24, 6.8),
      zoneCenter: { x: -11, z: 13.2, r: 7.4 }
    };

    GLBModelLoader.load('assets/models/bumper_arena.glb', 'ARENA_GLB_B64', (gltf) => {
      if (!gltf || !gltf.scene) return;
      prepRideGLB(gltf.scene, 'bumper');
      bumperAnchor.add(gltf.scene);
    });

    GLBModelLoader.load('assets/models/bumper_car.glb', 'CAR_GLB_B64', (gltf) => {
      if (!gltf || !gltf.scene) return;

      // 玩家 0 號紅色碰碰車
      const pCar = gltf.scene.clone(true);
      prepRideGLB(pCar, 'bumper');
      pCar.position.set(0, 0.14, 1.9);
      pCar.rotation.y = Math.PI;
      bumperAnchor.add(pCar);
      this.playerCar = pCar;
      this.parkRides.bumper.playerCar = pCar;
      this.parkRides.bumper.seatNode = pCar.getObjectByName('BumperCar_Seat') || pCar;

      // 3 台 AI 萌寵碰碰車 (小熊、小兔、小恐龍)
      const aiConfigs = [
        { name: '小熊', bodyHex: 0x2696ff, headHex: 0xa56336, ear: 'bear', ang: 0.4 },
        { name: '小兔', bodyHex: 0xff85a8, headHex: 0xffffff, ear: 'rabbit', ang: 2.5 },
        { name: '小恐龍', bodyHex: 0x2ed573, headHex: 0x26b965, ear: 'dino', ang: 4.6 }
      ];
      this.aiCars = [];
      aiConfigs.forEach((cfg, idx) => {
        const aiCar = gltf.scene.clone(true);
        aiCar.traverse((ch) => {
          if (ch.isMesh && ch.material) {
            if (ch.material.name === 'Bumper_Body') {
              ch.material = ch.material.clone();
              ch.material.color.setHex(cfg.bodyHex);
            }
          }
        });
        prepRideGLB(aiCar, 'bumper');

        const seat = aiCar.getObjectByName('BumperCar_Seat') || aiCar;
        const petGrp = new THREE.Group();
        petGrp.position.set(0, 0.24, 0);
        const petMat = new THREE.MeshStandardMaterial({ color: cfg.headHex, roughness: 0.52 });
        petGrp.add(new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 14), petMat));
        if (cfg.ear === 'bear') {
          for (let s of [-1, 1]) {
            const ear = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), petMat);
            ear.position.set(s * 0.16, 0.18, 0);
            petGrp.add(ear);
          }
        } else if (cfg.ear === 'rabbit') {
          for (let s of [-1, 1]) {
            const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.28, 10), petMat);
            ear.position.set(s * 0.09, 0.28, 0);
            petGrp.add(ear);
          }
        } else {
          for (let s of [-1, 1]) {
            const horn = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.16, 8), new THREE.MeshStandardMaterial({ color: 0xffd32a }));
            horn.position.set(s * 0.10, 0.22, 0);
            petGrp.add(horn);
          }
        }
        seat.add(petGrp);

        aiCar.position.set(Math.cos(cfg.ang) * 2.35, 0.14, Math.sin(cfg.ang) * 2.35);
        const spd = 1.65 + idx * 0.22;
        aiCar.userData = {
          rideId: 'bumper',
          name: cfg.name,
          vx: Math.cos(cfg.ang + 1.4) * spd,
          vz: Math.sin(cfg.ang + 1.4) * spd,
          hitCooldown: 0
        };
        bumperAnchor.add(aiCar);
        this.aiCars.push(aiCar);
      });
      this.parkRides.bumper.aiCars = this.aiCars;
    });

    // --------------------------------------------------
    // 4) 西側靠海 (-26, y, -3)：海盜船 (pirate_ship.glb, scale 1.35)
    //    沿西岸南北擺盪，待機輕擺、搭乘可推上 55° 高空！
    // --------------------------------------------------
    const pirateAnchor = new THREE.Group();
    pirateAnchor.name = 'ParkRide_Pirate';
    pirateAnchor.position.set(-26, grassY, -3.0);
    pirateAnchor.rotation.y = Math.PI / 2;
    pirateAnchor.scale.setScalar(1.35);
    parkIslandGroup.add(pirateAnchor);
    addRideHitZone(pirateAnchor, 5.8, 6.2, 4.4, 3.0, 'pirate');

    this.parkRides.pirate = {
      id: 'pirate',
      anchor: pirateAnchor,
      pivotNode: null,
      seatNode: null,
      entranceLocal: new THREE.Vector3(-21.2, 1.24, -3.0),
      zoneCenter: { x: -24.8, z: -3.0, r: 6.8 }
    };

    GLBModelLoader.load('assets/models/pirate_ship.glb', 'PIRATE_GLB_B64', (gltf) => {
      if (!gltf || !gltf.scene) return;
      const scene = gltf.scene;
      prepRideGLB(scene, 'pirate');
      pirateAnchor.add(scene);

      this.parkRides.pirate.pivotNode = scene.getObjectByName('Pirate_Pivot');
      this.parkRides.pirate.seatNode = scene.getObjectByName('Pirate_Seat') || this.parkRides.pirate.pivotNode;
    });
  }

  // 進入 360 度試衣聚光燈舞台
  enterClosetStage() {
    if (!this.guga || !this.controls) return;
    if (this.currentMode === 'park_riding') {
      this.exitRide({ skipCameraReset: true });
    }
    this.preClosetCam = {
      pos: this.camera.position.clone(),
      target: this.controls.target.clone()
    };
    const gp = this.guga.group.position;
    this.closetStageGroup.position.set(gp.x, gp.y - 0.14, gp.z);
    this.closetStageGroup.visible = true;
    this.guga.isClosetOrbit = true;
    this.guga.modelRoot.rotation.y = 0;
    this.guga.setFacingAngle(0);
    this.guga.currentAnim = 'idle';

    const aspect = (this.width || window.innerWidth) / Math.max(1, this.height || window.innerHeight);
    if (aspect < 0.95) {
      // 直式平板／手機：衣櫥改為底部抽屜，將咕嘎置中偏上方展示（拉近避開碼頭帆船遮擋）
      this.controls.target.set(gp.x, gp.y + 0.35, gp.z);
      this.camera.position.set(gp.x, gp.y + 1.55, gp.z + 4.5);
    } else {
      this.controls.target.set(gp.x + 1.0, gp.y + 1.45, gp.z);
      this.camera.position.set(gp.x + 1.0, gp.y + 2.1, gp.z + 5.8);
    }
    this.controls.update();
  }

  exitClosetStage() {
    if (this.closetStageGroup) this.closetStageGroup.visible = false;
    if (this.guga) this.guga.isClosetOrbit = false;
    if (this.preClosetCam && this.controls) {
      this.camera.position.copy(this.preClosetCam.pos);
      this.controls.target.copy(this.preClosetCam.target);
      this.controls.update();
    }
  }

  // 噴發 3D 慶祝/互動粒子 (星星、愛心、水花)
  spawnBurstParticles(originPos, colorHex = 0xffd32a, count = 14) {
    const mat = new THREE.MeshStandardMaterial({
      color: colorHex, emissive: colorHex, emissiveIntensity: 0.7, roughness: 0.2
    });
    const geo = new THREE.OctahedronGeometry(0.20, 0);
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, mat);
      m.position.copy(originPos);
      m.userData = {
        vx: (Math.random() - 0.5) * 7,
        vy: 3.0 + Math.random() * 5.0,
        vz: (Math.random() - 0.5) * 7,
        life: 1.0
      };
      this.scene.add(m);
      this.burstParticles.push(m);
    }
  }

  setVirtualSteering(dx, dy) {
    this.virtualSteer.x = dx;
    this.virtualSteer.y = dy;
  }

  toggleRideCameraMode() {
    this.rideCamMode = (this.rideCamMode === 'third') ? 'first' : 'third';
    this.coasterCamMode = this.rideCamMode;
    if (this.rideCamMode === 'third' && this.camera) {
      this.camera.up.set(0, 1, 0);
    }
    return this.rideCamMode;
  }

  // 遊樂設施互動按鈕 / Space 觸發 (摩天輪歡呼撒星 / 海盜船推一把)
  triggerRideAction() {
    if (this.currentMode !== 'park_riding') return;
    if (this.activeRide === 'ferris') {
      if (this.guga) this.guga.cheer();
      if (window.soundSystem) window.soundSystem.playStar ? window.soundSystem.playStar() : window.soundSystem.playPop();
      const wp = new THREE.Vector3();
      this.guga.group.getWorldPosition(wp);
      this.spawnBurstParticles(wp.add(new THREE.Vector3(0, 0.8, 0)), 0xff8fab, 12);
    } else if (this.activeRide === 'pirate') {
      if (this.rideRemaining > 8) {
        const maxRad = 55 * Math.PI / 180;
        this.pirateTargetAmp = Math.min(maxRad, (this.pirateTargetAmp || 0.28) + 0.16);
        if (window.soundSystem) window.soundSystem.playPop();
        if (this.guga) this.guga.cheer();
      }
    }
  }

  // 原地掛載搭乘設施：不開新視窗、不隱藏群島與海洋，直接將主場景咕嘎 Reparent 至座位節點！
  launchRide(rideId) {
    const ride = this.parkRides[rideId];
    if (!ride || !this.guga) return;

    // 若玩家正在搭乘另一座設施，先平滑卸載
    if (this.currentMode === 'park_riding' && this.activeRide) {
      this.exitRide({ skipCameraReset: true });
    }

    this.currentIslandId = 'park';
    this.currentMode = 'park_riding';
    this.activeRide = rideId;
    this.rideCamMode = 'third';
    this.coasterCamMode = 'third';
    this.returnCamLerp = null;

    // 確保群島、其他 3 座設施、草地果樹與外圍海洋全部保持顯示！
    this.archipelagoGroup.visible = true;
    this.oceanMesh.visible = true;
    this.mountainsGroup.visible = true;
    this.boatGroup.visible = true;
    this.guga.group.visible = true;
    this.guga.currentAnim = 'idle';

    const durations = { ferris: 40, coaster: 35, pirate: 40, bumper: 60 };
    this.rideDuration = durations[rideId] || 40;
    this.rideElapsed = 0;
    this.rideRemaining = this.rideDuration;
    this.rideFinished = false;
    this.coasterClimbSpoken = false;
    this.coasterDropSpoken = false;
    this.coasterTickAccum = 0;

    if (rideId === 'ferris') {
      // 挑選當前最接近底部登車月台的座艙，讓咕嘎自然原地踏入座艙！
      let bestIdx = 0;
      let lowestY = Infinity;
      const tmpW = new THREE.Vector3();
      ride.cabins.forEach((cab, idx) => {
        cab.getWorldPosition(tmpW);
        if (tmpW.y < lowestY) {
          lowestY = tmpW.y;
          bestIdx = idx;
        }
      });
      ride.boardedCabinIdx = bestIdx;
      const seat = ride.seats[bestIdx] || ride.cabins[bestIdx] || ride.anchor;
      seat.add(this.guga.group);
      this.guga.group.position.set(0, -0.08, 0);
      this.guga.group.rotation.set(0, 0, 0);
      this.guga.group.scale.setScalar(0.28);
      this.guga.setFacingAngle(0);
      this.guga.cheer();

      if (window.soundSystem) {
        if (window.soundSystem.switchBgmStyle) window.soundSystem.switchBgmStyle('carousel');
        window.soundSystem.speak('咕嘎坐進夢幻摩天輪彩色座艙囉！一起升上高空看整座星光遊樂園吧！');
      }

    } else if (rideId === 'coaster') {
      const seat = ride.seatNode || ride.anchor;
      seat.add(this.guga.group);
      this.guga.group.position.set(0, 0.0, 0);
      this.guga.group.rotation.set(0, 0, 0);
      this.guga.group.scale.setScalar(0.45);
      this.guga.setFacingAngle(0);
      this.guga.cheer();

      if (window.soundSystem) {
        window.soundSystem.speak('咕嘎跳上巨型迴旋雲霄飛車囉！按 V 鍵可以切換第一人稱駕駛視角喔！');
      }

    } else if (rideId === 'bumper') {
      this.bumperHits = 0;
      this.bumperCoins = 0;
      this.bumperVel.set(0, 0, 0);
      this.bumperAngle = Math.PI;
      if (ride.playerCar) {
        ride.playerCar.position.set(0, 0.14, 1.9);
        ride.playerCar.rotation.y = this.bumperAngle;
      }
      const seat = ride.seatNode || ride.playerCar || ride.anchor;
      seat.add(this.guga.group);
      this.guga.group.position.set(0, -0.02, 0);
      this.guga.group.rotation.set(0, 0, 0);
      this.guga.group.scale.setScalar(0.34);
      this.guga.setFacingAngle(0);
      this.guga.cheer();

      if (window.soundSystem) {
        if (window.soundSystem.switchBgmStyle) window.soundSystem.switchBgmStyle('jazz');
        window.soundSystem.speak('碰碰車開動囉！用方向鍵或左下角方向盤撞撞小動物朋友、撿金幣吧！');
      }

    } else if (rideId === 'pirate') {
      this.pirateTargetAmp = 16 * Math.PI / 180;
      this.pirateCurrentAmp = 0.20;
      this.pirateLastSign = 1;
      this.piratePeakSpoken = false;
      const seat = ride.seatNode || ride.pivotNode || ride.anchor;
      seat.add(this.guga.group);
      this.guga.group.position.set(0, 0.02, 0);
      this.guga.group.rotation.set(0, 0, 0);
      this.guga.group.scale.setScalar(0.34);
      this.guga.setFacingAngle(0);
      this.guga.cheer();

      if (window.soundSystem) {
        if (window.soundSystem.playShipHorn) window.soundSystem.playShipHorn();
        setTimeout(() => {
          if (this.activeRide === 'pirate' && window.soundSystem) {
            window.soundSystem.speak('海盜船出發囉！點擊推一把按鈕或空白鍵，把船盪上高空吧！');
          }
        }, 550);
      }
    }
  }

  // 離開設施：將咕嘎放回該設施旁的遊樂園島草地上，並用 Lerp 平滑將鏡頭拉回自由漫遊視角
  exitRide(options = {}) {
    const prevRideId = this.activeRide;
    const ride = prevRideId ? this.parkRides[prevRideId] : null;

    this.currentMode = 'hub';
    this.activeRide = null;
    this.rideCamMode = 'third';
    this.coasterCamMode = 'third';
    this.virtualSteer.x = 0;
    this.virtualSteer.y = 0;
    if (this.camera) this.camera.up.set(0, 1, 0);

    const parkData = window.ISLANDS_DATA.park;
    if (this.guga && parkData) {
      this.scene.add(this.guga.group);
      this.guga.group.scale.set(1, 1, 1);
      this.guga.group.rotation.set(0, 0, 0);
      const ent = (ride && ride.entranceLocal) ? ride.entranceLocal : new THREE.Vector3(-5, 1.24, 2.0);
      const wx = parkData.pos.x + ent.x;
      const wz = parkData.pos.z + ent.z;
      this.guga.group.position.set(wx, 1.24, wz);
      this.guga.setFacingAngle(0);
      this.guga.cheer();

      if (!options.skipCameraReset) {
        this.returnCamLerp = {
          timer: 1.25,
          camPos: new THREE.Vector3(parkData.pos.x - 2.5, 34.5, parkData.pos.z + 58.0),
          target: new THREE.Vector3(parkData.pos.x + 1.5, 6.2, parkData.pos.z - 2.0)
        };
      }
    }

    if (window.soundSystem && window.soundSystem.switchBgmStyle) {
      window.soundSystem.switchBgmStyle('crystal');
    }
  }

  // ==========================================
  // 🔬 8. 3D 幾何積木與四季氣象粒子
  // ==========================================
  show3DShape(geometryType, color = 0x70a1ff) {
    this.clearSubject3DView();
    this.subjectObjectGroup = new THREE.Group();

    let geo;
    if (geometryType === 'BoxGeometry') geo = new THREE.BoxGeometry(3.8, 3.8, 3.8);
    else if (geometryType === 'SphereGeometry') geo = new THREE.SphereGeometry(2.6, 36, 36);
    else if (geometryType === 'CylinderGeometry') geo = new THREE.CylinderGeometry(2.1, 2.1, 4.2, 36);
    else if (geometryType === 'ConeGeometry') geo = new THREE.ConeGeometry(2.4, 4.8, 36);
    else geo = new THREE.BoxGeometry(3.8, 3.8, 3.8);

    const mat = new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.18,
      metalness: 0.08,
      clearcoat: 1.0,
      reflectivity: 0.92
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(0, 3.8, 0);
    mesh.castShadow = true;
    this.subjectObjectGroup.add(mesh);
    this.activeShapeMesh = mesh;

    this.scene.add(this.subjectObjectGroup);
    if (this.controls) {
      this.camera.position.set(0, 7, 13.5);
      this.controls.target.set(0, 3.8, 0);
      this.controls.update();
    }
  }

  clearSubject3DView() {
    if (this.subjectObjectGroup) {
      this.scene.remove(this.subjectObjectGroup);
      this.subjectObjectGroup = null;
      this.activeShapeMesh = null;
    }
    if (this.weatherParticles) {
      this.scene.remove(this.weatherParticles);
      this.weatherParticles = null;
    }
  }

  setWeatherEffect(type) {
    if (this.weatherParticles) {
      this.scene.remove(this.weatherParticles);
      this.weatherParticles = null;
    }

    let pCount = 240, pColor = 0xffffff, pSize = 0.55;
    if (type === 'snow') { pColor = 0xffffff; pSize = 0.52; }
    else if (type === 'rainy' || type === 'water') { pColor = 0x70a1ff; pSize = 0.42; pCount = 360; }
    else if (type === 'sakura') { pColor = 0xffb8d0; pSize = 0.68; }
    else if (type === 'leaves' || type === 'maple') { pColor = 0xe55039; pSize = 0.72; }
    else return;

    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 44;
      positions[i * 3 + 1] = Math.random() * 26;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 44;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.weatherParticles = new THREE.Points(
      geo,
      new THREE.PointsMaterial({ color: pColor, size: pSize, transparent: true, opacity: 0.88 })
    );
    this.weatherType = type;
    this.scene.add(this.weatherParticles);
  }

  // ==========================================
  // 🎮 9. 鍵盤與滑鼠點擊互動控制
  // ==========================================
  setupKeyboardControls() {
    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      if (k === 'w' || k === 'arrowup') this.keys.w = true;
      if (k === 'a' || k === 'arrowleft') this.keys.a = true;
      if (k === 's' || k === 'arrowdown') this.keys.s = true;
      if (k === 'd' || k === 'arrowright') this.keys.d = true;
      // 搭乘任意遊樂設施時按 V 鍵切換第一／第三人稱視角
      if (k === 'v' && this.currentMode === 'park_riding' && this.activeRide) {
        const mode = this.toggleRideCameraMode();
        const camBtn = document.getElementById('btn-ride-cam-switch');
        if (camBtn) {
          camBtn.innerText = (mode === 'first') ? '🎥 切換第三人稱視角 (V)' : '🎥 切換第一人稱視角 (V)';
        }
      }
      // 海盜船推一把 / 摩天輪歡呼撒星 (Space)
      if (e.code === 'Space' && this.currentMode === 'park_riding') {
        e.preventDefault();
        this.triggerRideAction();
      }
    });
    window.addEventListener('keyup', (e) => {
      const k = e.key.toLowerCase();
      if (k === 'w' || k === 'arrowup') this.keys.w = false;
      if (k === 'a' || k === 'arrowleft') this.keys.a = false;
      if (k === 's' || k === 'arrowdown') this.keys.s = false;
      if (k === 'd' || k === 'arrowright') this.keys.d = false;
    });
  }

  setupInteraction() {
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();

    this.renderer.domElement.addEventListener('click', (e) => {
      if (this.currentMode === 'park_riding' && (this.activeRide === 'pirate' || this.activeRide === 'ferris')) {
        this.triggerRideAction();
        return;
      }
      if (this.currentMode !== 'hub') return;
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      this.raycaster.setFromCamera(this.mouse, this.camera);
      const hits = this.raycaster.intersectObjects(this.interactiveObjects, false);
      if (hits.length > 0) {
        const ud = hits[0].object.userData || {};
        if (ud.isDock && window.app && window.app.openNauticalMapModal) {
          window.app.openNauticalMapModal();
        } else if (ud.isZooAnimal && ud.zooAnimalId && this.currentIslandId === 'science') {
          this.triggerZooAnimalCheer(ud.zooAnimalId);
        } else if (ud.rideId && this.currentIslandId === 'park') {
          if (this.onRidePrompt) this.onRidePrompt(ud.rideId, 'click');
        } else if (ud.portalId && this.onPortalClick) {
          this.onPortalClick(ud.portalId);
        }
      }
    });
  }

  onWindowResize() {
    if (!this.container) return;
    this.width = this.container.clientWidth || window.innerWidth;
    this.height = this.container.clientHeight || window.innerHeight;
    const aspect = this.width / Math.max(1, this.height);
    this.camera.aspect = aspect;
    this.camera.fov = this.getResponsiveFov(aspect);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.width, this.height);

    const isPortrait = aspect < 1.0;
    if (isPortrait !== this._lastIsPortrait) {
      this._lastIsPortrait = isPortrait;
      if (this.guga && this.guga.isClosetOrbit) {
        const gp = this.guga.group.position;
        if (aspect < 0.95) {
          this.controls.target.set(gp.x, gp.y + 0.35, gp.z);
          this.camera.position.set(gp.x, gp.y + 1.55, gp.z + 4.5);
        } else {
          this.controls.target.set(gp.x + 1.0, gp.y + 1.45, gp.z);
          this.camera.position.set(gp.x + 1.0, gp.y + 2.1, gp.z + 5.8);
        }
        this.controls.update();
      } else if (this.currentMode === 'hub' && this.currentIslandId) {
        this.focusOnIsland(this.currentIslandId);
      }
    }
  }

  // ==========================================
  // 🐾 自然動物園島：配合 science_data.js 課綱與動物園尺寸製作的 3D 會動動物群
  //    涵蓋：企鵝、北極熊、大象、獅子、長頸鹿、海豚、大熊貓 (點擊會叫 + 跳躍 + 語音介紹!)
  // ==========================================
  buildZooAnimatedAnimals(zooAnchor, islandGroup, data) {
    this.zooAnimals = [];
    const sciAnimals = (window.SCIENCE_DATA && window.SCIENCE_DATA.animals) || [];
    const sciHabitats = (window.SCIENCE_DATA && window.SCIENCE_DATA.habitats) || [];
    const findAnimal = (id) => sciAnimals.find((a) => a.id === id) || { id, name: id, soundType: 'bird', soundText: '' };
    const findHabName = (hid) => {
      const h = sciHabitats.find((x) => x.id === hid);
      return h ? h.name : '';
    };

    const registerAnimal = (entry) => {
      entry.cheerTimer = 0;
      entry.meta = findAnimal(entry.animalId);
      entry.habitatName = findHabName(entry.meta.habitat);
      entry.group.traverse((ch) => {
        if (ch.isMesh) {
          ch.castShadow = true;
          ch.receiveShadow = true;
          ch.userData = {
            isZooAnimal: true,
            zooAnimalId: entry.animalId,
            portalId: data.id
          };
          this.interactiveObjects.push(ch);
        }
      });
      this.zooAnimals.push(entry);
    };

    const mkMat = (color, rough = 0.55, metal = 0.0, coat = 0.15) => new THREE.MeshPhysicalMaterial({
      color, roughness: rough, metalness: metal, clearcoat: coat
    });
    const eyeBlackMat = new THREE.MeshStandardMaterial({ color: 0x1e222b, roughness: 0.18 });
    const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.15 });
    const addCuteEyes = (parent, xOff, y, z, r = 0.09) => {
      for (const s of [-1, 1]) {
        const e = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), eyeBlackMat);
        e.position.set(s * xOff, y, z);
        const hi = new THREE.Mesh(new THREE.SphereGeometry(r * 0.36, 8, 8), eyeWhiteMat);
        hi.position.set(s * xOff + r * 0.25, y + r * 0.28, z + r * 0.78);
        parent.add(e, hi);
      }
    };

    // 1. 🐧 企鵝 x2 (中央生態池塘邊搖擺漫步 + 拍動小翅膀)
    const buildPenguin = (scale = 1.0) => {
      const g = new THREE.Group();
      const bodyMat = mkMat(0x232936, 0.55, 0.05, 0.2);
      const bellyMat = mkMat(0xfcfcfc, 0.62, 0.0, 0.05);
      const beakMat = mkMat(0xffa502, 0.32, 0.0, 0.45);

      const body = new THREE.Mesh(new THREE.SphereGeometry(0.56, 20, 16), bodyMat);
      body.scale.set(0.92, 1.25, 0.85);
      body.position.y = 0.78;
      g.add(body);

      const belly = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 14), bellyMat);
      belly.scale.set(0.86, 1.12, 0.55);
      belly.position.set(0, 0.70, 0.30);
      g.add(belly);

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.44, 18, 14), bodyMat);
      head.position.set(0, 1.48, 0.04);
      g.add(head);
      addCuteEyes(g, 0.16, 1.54, 0.40, 0.065);

      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 12), beakMat);
      beak.rotation.x = Math.PI / 2;
      beak.position.set(0, 1.42, 0.52);
      g.add(beak);

      const flippers = [];
      for (const s of [-1, 1]) {
        const piv = new THREE.Group();
        piv.position.set(s * 0.48, 1.08, 0);
        const f = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), bodyMat);
        f.scale.set(0.42, 1.75, 0.85);
        f.position.set(s * 0.08, -0.24, 0);
        f.rotation.z = s * 0.35;
        piv.add(f);
        g.add(piv);
        flippers.push(piv);

        const foot = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), beakMat);
        foot.scale.set(0.9, 0.42, 1.4);
        foot.position.set(s * 0.22, 0.08, 0.16);
        g.add(foot);
      }
      g.scale.setScalar(scale);
      return { group: g, parts: { flippers } };
    };

    const pg1 = buildPenguin(0.95);
    pg1.group.position.set(-5.8, 0.66, 2.2);
    zooAnchor.add(pg1.group);
    registerAnimal({
      animalId: 'penguin', group: pg1.group, parts: pg1.parts, mode: 'patrol',
      basePos: new THREE.Vector3(-5.8, 0.66, 2.2), rx: 0.7, rz: 1.5, speed: 0.55, phase: 0.0
    });

    const pg2 = buildPenguin(0.75);
    pg2.group.position.set(-9.0, 0.66, 3.6);
    zooAnchor.add(pg2.group);
    registerAnimal({
      animalId: 'penguin', group: pg2.group, parts: pg2.parts, mode: 'patrol',
      basePos: new THREE.Vector3(-9.0, 0.66, 3.6), rx: 0.55, rz: 1.1, speed: 0.68, phase: 2.4
    });

    // 2. 🐘 大象 (猛瑪象草原前方草地，甩長鼻子 + 扇大耳朵 + 四腳行走)
    const buildElephant = (scale = 1.0) => {
      const g = new THREE.Group();
      const grayMat = mkMat(0x8899ad, 0.65, 0.0, 0.08);
      const earInMat = mkMat(0xf4b6c2, 0.72, 0.0, 0.05);
      const ivoryMat = mkMat(0xfff5dc, 0.3, 0.0, 0.45);

      const body = new THREE.Mesh(new THREE.SphereGeometry(0.95, 22, 18), grayMat);
      body.scale.set(0.95, 0.88, 1.25);
      body.position.set(0, 1.22, 0);
      g.add(body);

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.66, 20, 16), grayMat);
      head.position.set(0, 1.72, 1.05);
      g.add(head);
      addCuteEyes(g, 0.28, 1.82, 1.58, 0.085);

      const ears = [];
      for (const s of [-1, 1]) {
        const piv = new THREE.Group();
        piv.position.set(s * 0.54, 1.76, 0.96);
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.54, 16, 12), grayMat);
        ear.scale.set(0.92, 1.02, 0.22);
        ear.position.set(s * 0.30, -0.04, -0.05);
        const inner = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), earInMat);
        inner.scale.set(0.86, 0.92, 0.12);
        inner.position.set(s * 0.30, -0.04, 0.06);
        piv.add(ear, inner);
        g.add(piv);
        ears.push(piv);

        const tusk = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.52, 10), ivoryMat);
        tusk.rotation.x = Math.PI * 0.34;
        tusk.rotation.z = -s * 0.18;
        tusk.position.set(s * 0.26, 1.40, 1.58);
        g.add(tusk);
      }

      const trunkPivot = new THREE.Group();
      trunkPivot.position.set(0, 1.56, 1.60);
      const t1 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.65, 12), grayMat);
      t1.position.set(0, -0.26, 0.14);
      t1.rotation.x = -0.35;
      const t2 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.10, 0.55, 12), grayMat);
      t2.position.set(0, -0.68, 0.32);
      t2.rotation.x = -0.75;
      trunkPivot.add(t1, t2);
      g.add(trunkPivot);

      const legs = [];
      for (const lx of [-0.46, 0.46]) {
        for (const lz of [-0.62, 0.56]) {
          const piv = new THREE.Group();
          piv.position.set(lx, 0.72, lz);
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.74, 14), grayMat);
          leg.position.y = -0.36;
          piv.add(leg);
          g.add(piv);
          legs.push(piv);
        }
      }
      g.scale.setScalar(scale);
      return { group: g, parts: { legs, ears, trunkPivot } };
    };

    const elp = buildElephant(1.06);
    elp.group.position.set(10.8, 0.22, 16.8);
    zooAnchor.add(elp.group);
    registerAnimal({
      animalId: 'elephant', group: elp.group, parts: elp.parts, mode: 'patrol',
      basePos: new THREE.Vector3(10.8, 0.22, 16.8), rx: 1.0, rz: 0.9, speed: 0.42, phase: 0.5
    });

    // 3. 🦁 獅子 (南側陽光大草坪，蓬鬆金色鬃毛 + 搖尾巴 + 巡邏步伐)
    const buildLion = (scale = 1.0) => {
      const g = new THREE.Group();
      const furMat = mkMat(0xf5b041, 0.62, 0.0, 0.1);
      const maneMat = mkMat(0xb95f18, 0.78, 0.0, 0.05);
      const noseMat = mkMat(0x5c3317, 0.35, 0.0, 0.3);

      const body = new THREE.Mesh(new THREE.SphereGeometry(0.66, 18, 14), furMat);
      body.scale.set(0.82, 0.78, 1.38);
      body.position.set(0, 0.96, 0);
      g.add(body);

      const mane = new THREE.Mesh(new THREE.IcosahedronGeometry(0.68, 2), maneMat);
      mane.scale.set(1.05, 1.02, 0.72);
      mane.position.set(0, 1.38, 0.74);
      g.add(mane);

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.46, 18, 14), furMat);
      head.position.set(0, 1.36, 0.96);
      g.add(head);
      addCuteEyes(g, 0.18, 1.44, 1.34, 0.068);

      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), noseMat);
      nose.position.set(0, 1.28, 1.42);
      g.add(nose);

      for (const s of [-1, 1]) {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), furMat);
        ear.position.set(s * 0.34, 1.72, 0.92);
        g.add(ear);
      }

      const tailPivot = new THREE.Group();
      tailPivot.position.set(0, 1.04, -0.82);
      const tailStick = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.85, 8), furMat);
      tailStick.position.set(0, 0.25, -0.22);
      tailStick.rotation.x = -0.7;
      const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), maneMat);
      tuft.position.set(0, 0.56, -0.48);
      tailPivot.add(tailStick, tuft);
      g.add(tailPivot);

      const legs = [];
      for (const lx of [-0.30, 0.30]) {
        for (const lz of [-0.52, 0.48]) {
          const piv = new THREE.Group();
          piv.position.set(lx, 0.58, lz);
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.13, 0.62, 12), furMat);
          leg.position.y = -0.30;
          piv.add(leg);
          g.add(piv);
          legs.push(piv);
        }
      }
      g.scale.setScalar(scale);
      return { group: g, parts: { legs, tailPivot } };
    };

    const lion = buildLion(1.14);
    lion.group.position.set(4.0, 0.22, 17.6);
    zooAnchor.add(lion.group);
    registerAnimal({
      animalId: 'lion', group: lion.group, parts: lion.parts, mode: 'patrol',
      basePos: new THREE.Vector3(4.0, 0.22, 17.6), rx: 1.2, rz: 0.85, speed: 0.62, phase: 1.8
    });

    // 4. 🦒 長頸鹿 (草原高挑身影，長脖子優雅俯仰吃高樹葉!)
    const buildGiraffe = (scale = 1.0) => {
      const g = new THREE.Group();
      const yellowMat = mkMat(0xf7c948, 0.62, 0.0, 0.08);
      const spotMat = mkMat(0x8e5423, 0.72, 0.0, 0.05);

      const body = new THREE.Mesh(new THREE.SphereGeometry(0.68, 18, 14), yellowMat);
      body.scale.set(0.78, 0.76, 1.32);
      body.position.set(0, 1.62, 0);
      g.add(body);

      for (const sp of [[-0.45, 1.68, 0.1], [0.44, 1.58, -0.2], [0.1, 1.92, -0.35], [-0.32, 1.48, -0.45]]) {
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), spotMat);
        dot.scale.set(0.8, 0.8, 0.8);
        dot.position.set(sp[0], sp[1], sp[2]);
        g.add(dot);
      }

      const neckPivot = new THREE.Group();
      neckPivot.position.set(0, 1.85, 0.62);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.28, 2.35, 14), yellowMat);
      neck.position.set(0, 1.12, 0.22);
      neck.rotation.x = 0.20;
      neckPivot.add(neck);

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), yellowMat);
      head.scale.set(0.82, 0.78, 1.38);
      head.position.set(0, 2.34, 0.56);
      neckPivot.add(head);
      addCuteEyes(neckPivot, 0.20, 2.40, 0.74, 0.055);

      for (const s of [-1, 1]) {
        const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.30, 8), spotMat);
        horn.position.set(s * 0.12, 2.66, 0.42);
        neckPivot.add(horn);
      }
      g.add(neckPivot);

      const legs = [];
      for (const lx of [-0.30, 0.30]) {
        for (const lz of [-0.54, 0.52]) {
          const piv = new THREE.Group();
          piv.position.set(lx, 1.24, lz);
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 1.26, 10), yellowMat);
          leg.position.y = -0.62;
          piv.add(leg);
          g.add(piv);
          legs.push(piv);
        }
      }
      g.scale.setScalar(scale);
      return { group: g, parts: { legs, neckPivot } };
    };

    const giraffe = buildGiraffe(1.26);
    giraffe.group.position.set(22.2, 1.24, 5.5);
    islandGroup.add(giraffe.group);
    registerAnimal({
      animalId: 'giraffe', group: giraffe.group, parts: giraffe.parts, mode: 'patrol',
      basePos: new THREE.Vector3(22.2, 1.24, 5.5), rx: 1.2, rz: 1.6, speed: 0.36, phase: 3.1
    });

    // 5. 🐼 大熊貓 (南側森林草地 + 青翠竹子叢，左右搖擺啃竹子!)
    const buildPanda = (scale = 1.0) => {
      const g = new THREE.Group();
      const whiteMat = mkMat(0xfdfdfd, 0.65, 0.0, 0.08);
      const blackMat = mkMat(0x20242c, 0.62, 0.0, 0.08);

      const body = new THREE.Mesh(new THREE.SphereGeometry(0.68, 20, 16), whiteMat);
      body.scale.set(1.02, 0.96, 1.08);
      body.position.set(0, 0.72, 0);
      g.add(body);

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.56, 20, 16), whiteMat);
      head.position.set(0, 1.54, 0.24);
      g.add(head);

      for (const s of [-1, 1]) {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), blackMat);
        ear.position.set(s * 0.42, 1.98, 0.22);
        g.add(ear);

        const patch = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), blackMat);
        patch.scale.set(1.05, 0.85, 0.45);
        patch.position.set(s * 0.20, 1.58, 0.72);
        patch.rotation.z = s * -0.25;
        g.add(patch);

        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.14, 0.62, 10), blackMat);
        arm.position.set(s * 0.52, 0.92, 0.28);
        arm.rotation.z = s * 0.45;
        arm.rotation.x = -0.45;
        g.add(arm);

        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.16, 0.46, 10), blackMat);
        leg.position.set(s * 0.34, 0.24, 0.12);
        g.add(leg);
      }
      addCuteEyes(g, 0.20, 1.58, 0.78, 0.055);
      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), blackMat);
      nose.position.set(0, 1.44, 0.80);
      g.add(nose);

      // 小熊貓手裡拿的脆脆青竹子
      const bambooMat = mkMat(0x2ed573, 0.45, 0.0, 0.2);
      const bamboo = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.95, 8), bambooMat);
      bamboo.position.set(0.32, 1.15, 0.62);
      bamboo.rotation.z = 0.25;
      g.add(bamboo);

      g.scale.setScalar(scale);
      return { group: g, parts: { bamboo } };
    };

    // 西南側草坪竹林小景 + 動態大熊貓 (位於相機左側開闊草地，完全不被底部卡片遮擋)
    const bambooGrove = new THREE.Group();
    bambooGrove.position.set(-20.4, 1.24, 12.2);
    const bMat = mkMat(0x26b965, 0.5, 0.0, 0.18);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 1.4 + 2.2;
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 3.6 + (i % 2) * 0.9, 10), bMat);
      stalk.position.set(Math.cos(a) * 1.85, 1.8, Math.sin(a) * 1.5);
      stalk.castShadow = true;
      bambooGrove.add(stalk);
    }
    islandGroup.add(bambooGrove);

    const panda = buildPanda(1.32);
    panda.group.position.set(-20.2, 1.24, 12.4);
    islandGroup.add(panda.group);
    registerAnimal({
      animalId: 'panda', group: panda.group, parts: panda.parts, mode: 'sway',
      basePos: new THREE.Vector3(-20.2, 1.24, 12.4), speed: 1.6, phase: 0.7
    });

    // 6. 🐻‍❄️ 北極熊 (西側冰雪小丘上巡邏散步，呼應極地冰原棲地!)
    const icePatch = new THREE.Mesh(
      new THREE.CylinderGeometry(3.2, 3.9, 0.36, 20),
      mkMat(0xe8f8ff, 0.25, 0.0, 0.7)
    );
    icePatch.position.set(-22.4, 1.38, -2.5);
    icePatch.receiveShadow = true;
    islandGroup.add(icePatch);

    const buildPolarBear = (scale = 1.0) => {
      const g = new THREE.Group();
      const snowMat = mkMat(0xf7fbff, 0.68, 0.0, 0.1);

      const body = new THREE.Mesh(new THREE.SphereGeometry(0.76, 20, 16), snowMat);
      body.scale.set(0.95, 0.88, 1.28);
      body.position.set(0, 0.96, 0);
      g.add(body);

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.50, 18, 14), snowMat);
      head.position.set(0, 1.46, 0.86);
      g.add(head);
      addCuteEyes(g, 0.20, 1.54, 1.28, 0.068);

      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), eyeBlackMat);
      nose.position.set(0, 1.40, 1.34);
      g.add(nose);

      for (const s of [-1, 1]) {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), snowMat);
        ear.position.set(s * 0.36, 1.84, 0.80);
        g.add(ear);
      }

      const legs = [];
      for (const lx of [-0.36, 0.36]) {
        for (const lz of [-0.52, 0.50]) {
          const piv = new THREE.Group();
          piv.position.set(lx, 0.62, lz);
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.19, 0.64, 12), snowMat);
          leg.position.y = -0.32;
          piv.add(leg);
          g.add(piv);
          legs.push(piv);
        }
      }
      g.scale.setScalar(scale);
      return { group: g, parts: { legs } };
    };

    const pbear = buildPolarBear(1.18);
    pbear.group.position.set(-22.4, 1.54, -2.5);
    islandGroup.add(pbear.group);
    registerAnimal({
      animalId: 'polarbear', group: pbear.group, parts: pbear.parts, mode: 'patrol',
      basePos: new THREE.Vector3(-22.4, 1.54, -2.5), rx: 1.6, rz: 1.6, speed: 0.52, phase: 1.2
    });

    // 7. 🐬 海豚 x2 (環繞動物園島外的蔚藍海面上躍水轉圈圈!)
    const buildDolphin = (scale = 1.0) => {
      const g = new THREE.Group();
      const dMat = mkMat(0x45aaf2, 0.22, 0.08, 0.85);
      const bellyMat = mkMat(0xdff9fb, 0.28, 0.05, 0.6);

      const body = new THREE.Mesh(new THREE.SphereGeometry(0.58, 20, 14), dMat);
      body.scale.set(0.76, 0.72, 2.25);
      g.add(body);

      const belly = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 12), bellyMat);
      belly.scale.set(0.68, 0.45, 1.85);
      belly.position.set(0, -0.18, 0.12);
      g.add(belly);

      const snout = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.72, 12), dMat);
      snout.rotation.x = Math.PI / 2;
      snout.position.set(0, -0.06, 1.48);
      g.add(snout);

      const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.62, 10), dMat);
      dorsal.rotation.x = -0.55;
      dorsal.position.set(0, 0.48, -0.15);
      g.add(dorsal);

      const fluke = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 8), dMat);
      fluke.scale.set(1.55, 0.18, 0.68);
      fluke.position.set(0, 0.02, -1.35);
      g.add(fluke);

      addCuteEyes(g, 0.28, 0.08, 0.92, 0.06);
      g.scale.setScalar(scale);
      return { group: g, parts: {} };
    };

    for (let i = 0; i < 2; i++) {
      const dol = buildDolphin(1.25);
      islandGroup.add(dol.group);
      registerAnimal({
        animalId: 'dolphin', group: dol.group, parts: dol.parts, mode: 'dolphin',
        orbitR: 38.5, speed: 0.34, phase: i * Math.PI + 0.65
      });
    }
  }

  updateZooAnimals(delta, t) {
    if (!this.zooAnimals || this.zooAnimals.length === 0) return;

    for (let i = 0; i < this.zooAnimals.length; i++) {
      const a = this.zooAnimals[i];
      const g = a.group;
      const p = a.parts || {};

      let cheerHop = 0;
      if (a.cheerTimer > 0) {
        a.cheerTimer = Math.max(0, a.cheerTimer - delta);
        cheerHop = Math.abs(Math.sin(a.cheerTimer * 12.0)) * 1.15;
      }

      if (a.mode === 'patrol') {
        const ang = t * a.speed + a.phase;
        const nx = a.basePos.x + Math.cos(ang) * a.rx;
        const nz = a.basePos.z + Math.sin(ang) * a.rz;
        const tx = -Math.sin(ang) * a.rx;
        const tz = Math.cos(ang) * a.rz;
        g.position.set(nx, a.basePos.y + cheerHop, nz);
        g.rotation.y = Math.atan2(tx, tz) + (a.cheerTimer > 0 ? a.cheerTimer * 8.0 : 0);

        if (a.animalId === 'penguin') {
          g.rotation.z = Math.sin(t * 7.5 + a.phase) * 0.14;
          if (p.flippers) {
            const fw = Math.sin(t * 9.0 + a.phase) * 0.32;
            p.flippers[0].rotation.z = fw;
            p.flippers[1].rotation.z = -fw;
          }
        }
        if (p.legs && p.legs.length === 4) {
          const swing = Math.sin(t * 5.2 + a.phase) * 0.36;
          p.legs[0].rotation.x = swing;
          p.legs[3].rotation.x = swing;
          p.legs[1].rotation.x = -swing;
          p.legs[2].rotation.x = -swing;
        }
        if (p.ears && p.ears.length === 2) {
          const ef = Math.sin(t * 3.8 + a.phase) * 0.28;
          p.ears[0].rotation.y = ef;
          p.ears[1].rotation.y = -ef;
        }
        if (p.trunkPivot) {
          p.trunkPivot.rotation.x = Math.sin(t * 2.8 + a.phase) * 0.28;
        }
        if (p.tailPivot) {
          p.tailPivot.rotation.y = Math.sin(t * 6.5 + a.phase) * 0.38;
        }
        if (p.neckPivot) {
          p.neckPivot.rotation.x = Math.sin(t * 1.9 + a.phase) * 0.22;
        }
      } else if (a.mode === 'sway') {
        const s = t * a.speed + a.phase;
        g.position.set(a.basePos.x, a.basePos.y + cheerHop, a.basePos.z);
        g.rotation.y = 0.35 + Math.sin(s * 0.8) * 0.35 + (a.cheerTimer > 0 ? a.cheerTimer * 8.0 : 0);
        g.rotation.z = Math.sin(s) * 0.08;
        if (p.bamboo) {
          p.bamboo.rotation.x = Math.sin(s * 2.2) * 0.16;
        }
      } else if (a.mode === 'dolphin') {
        const ang = t * a.speed + a.phase;
        const jumpPhase = t * 2.4 + a.phase * 1.5;
        const x = Math.cos(ang) * a.orbitR;
        const z = Math.sin(ang) * a.orbitR;
        const y = -0.35 + Math.sin(jumpPhase) * 2.65 + cheerHop * 0.8;
        g.position.set(x, y, z);
        const vx = -Math.sin(ang) * a.orbitR * a.speed;
        const vz = Math.cos(ang) * a.orbitR * a.speed;
        const vy = Math.cos(jumpPhase) * 2.65 * 2.4;
        g.lookAt(g.position.x + vx, g.position.y + vy, g.position.z + vz);
        g.rotation.z += Math.sin(jumpPhase * 2) * 0.12;
      }
    }
  }

  triggerZooAnimalCheer(animalId) {
    const matches = this.zooAnimals.filter((a) => a.animalId === animalId);
    if (matches.length === 0) return;
    const target = matches[0];
    matches.forEach((a) => { a.cheerTimer = 1.1; });

    const wp = new THREE.Vector3();
    target.group.getWorldPosition(wp);
    this.spawnBurstParticles(wp.add(new THREE.Vector3(0, 1.8, 0)), 0xffd32a, 14);

    const m = target.meta || {};
    const msg = `${m.emoji || '🐾'} ${m.name}（${target.habitatName || '動物園'}・${m.dietType || ''}）：${m.soundText || ''}`;
    const bubble = document.getElementById('guga-bubble-msg');
    if (bubble) bubble.innerText = msg;

    if (window.soundSystem) {
      if (window.soundSystem.playAnimalSound && m.soundType) {
        window.soundSystem.playAnimalSound(m.soundType);
      } else {
        window.soundSystem.playPop();
      }
      setTimeout(() => {
        if (window.soundSystem) {
          window.soundSystem.speak(`${m.name}！我住在${target.habitatName}，是${m.dietType}。${m.soundText}`);
        }
      }, 320);
    }
  }

  // 更新遊樂園島四座設施全天候常駐待機動態 + 玩家搭乘互動物理與音效
  updateParkIslandRides(delta, t) {
    const isRiding = (this.currentMode === 'park_riding');

    // 1) 北側摩天輪常駐旋轉 + 8 個座艙反向旋轉永遠保持水平！
    const ferris = this.parkRides.ferris;
    if (ferris && ferris.wheelNode) {
      const speed = (isRiding && this.activeRide === 'ferris') ? 0.34 : 0.24;
      ferris.wheelAngle = (ferris.wheelAngle + delta * speed) % (Math.PI * 2);
      ferris.wheelNode.rotation.z = ferris.wheelAngle;
      for (let i = 0; i < ferris.cabins.length; i++) {
        ferris.cabins[i].rotation.z = -ferris.wheelAngle;
      }
    }

    // 2) 東側巨型 360° 迴旋雲霄飛車：依真實弧長與重力能量守恆驅動三節列車精準咬合雙軌
    const coaster = this.parkRides.coaster;
    if (coaster && coaster.midPts && coaster.totalLen > 0 && coaster.cars.length > 0) {
      const ridingCoaster = (isRiding && this.activeRide === 'coaster');
      const midPts = coaster.midPts;
      const upVecs = coaster.upVecs;
      const cumLen = coaster.cumLen;
      const totalLen = coaster.totalLen;
      const ringCount = midPts.length;

      const sampleAtDist = (rawDist, outPos, outUp) => {
        const d = ((rawDist % totalLen) + totalLen) % totalLen;
        let lo = 0, hi = ringCount;
        while (lo + 1 < hi) {
          const mid = (lo + hi) >> 1;
          if (cumLen[mid] <= d) lo = mid;
          else hi = mid;
        }
        const seg = Math.max(1e-5, cumLen[lo + 1] - cumLen[lo]);
        const f = (d - cumLen[lo]) / seg;
        const nextIdx = (lo + 1) % ringCount;
        outPos.lerpVectors(midPts[lo], midPts[nextIdx], f);
        if (outUp) outUp.lerpVectors(upVecs[lo], upVecs[nextIdx], f).normalize();
      };

      const leadCheckPos = new THREE.Vector3();
      sampleAtDist(coaster.arcDist, leadCheckPos, null);
      const uNorm = ((coaster.arcDist / totalLen) % 1 + 1) % 1;
      const isClimbing = (uNorm >= 0.11 && uNorm < 0.205);
      const isDropping = (uNorm >= 0.205 && uNorm < 0.36);

      // 爬坡鐵鍊穩定牽引 (~9m/s)，過頂點俯衝與 360° 垂直迴旋依高度差重力加速 (10~23m/s)
      const gravSpd = Math.sqrt(Math.max(40, 2 * 14.0 * (21.0 - leadCheckPos.y)));
      const speedMps = isClimbing ? 9.2 : Math.max(10.0, Math.min(23.0, gravSpd));
      coaster.arcDist = (coaster.arcDist + delta * speedMps) % totalLen;
      this.coasterAmbientProgress = coaster.arcDist / totalLen;

      if (ridingCoaster) {
        if (isClimbing) {
          this.coasterTickAccum += delta;
          if (this.coasterTickAccum > 0.36) {
            this.coasterTickAccum = 0;
            if (window.soundSystem && window.soundSystem.playWheelTick) window.soundSystem.playWheelTick();
          }
          if (!this.coasterClimbSpoken && uNorm > 0.125) {
            this.coasterClimbSpoken = true;
            if (window.soundSystem) window.soundSystem.speak('要爬上超高軌道囉，抓緊囉！');
          }
        } else if (isDropping) {
          if (!this.coasterDropSpoken) {
            this.coasterDropSpoken = true;
            if (window.soundSystem) {
              if (window.soundSystem.playWoosh) window.soundSystem.playWoosh();
              window.soundSystem.speak('哇呼～三百六十度大迴旋俯衝囉！');
            }
          }
        } else {
          this.coasterClimbSpoken = false;
          this.coasterDropSpoken = false;
        }
      }

      const pCur = new THREE.Vector3();
      const pAhead = new THREE.Vector3();
      const pBehind = new THREE.Vector3();
      const uVec = new THREE.Vector3();
      const xAxis = new THREE.Vector3();
      const yAxis = new THREE.Vector3();
      const zAxis = new THREE.Vector3();
      const basisMat = new THREE.Matrix4();

      coaster.cars.forEach((car, idx) => {
        const carDist = coaster.arcDist - idx * 2.02;
        sampleAtDist(carDist, pCur, uVec);
        sampleAtDist(carDist + 0.55, pAhead, null);
        sampleAtDist(carDist - 0.55, pBehind, null);

        zAxis.subVectors(pAhead, pBehind).normalize();
        xAxis.crossVectors(uVec, zAxis).normalize();
        yAxis.crossVectors(zAxis, xAxis).normalize();

        basisMat.makeBasis(xAxis, yAxis, zAxis);
        car.quaternion.setFromRotationMatrix(basisMat);
        car.position.copy(pCur).addScaledVector(yAxis, 0.06);
      });
    }

    // 3) 西側海盜船常駐輕幅鐘擺擺盪 / 搭乘時節奏推高至 55°
    const pirate = this.parkRides.pirate;
    if (pirate && pirate.pivotNode) {
      if (isRiding && this.activeRide === 'pirate') {
        const targetAmp = this.rideRemaining <= 8 ? 0.14 : (this.pirateTargetAmp || 0.28);
        this.pirateCurrentAmp += (targetAmp - this.pirateCurrentAmp) * Math.min(1, delta * 1.5);
        const angle = Math.sin(t * 1.55) * this.pirateCurrentAmp;
        pirate.pivotNode.rotation.z = angle;

        const sign = angle >= 0 ? 1 : -1;
        if (sign !== this.pirateLastSign && this.pirateCurrentAmp > 0.22) {
          this.pirateLastSign = sign;
          this.piratePeakSpoken = false;
          if (window.soundSystem && window.soundSystem.playWaterWaves) window.soundSystem.playWaterWaves();
          const wp = new THREE.Vector3();
          pirate.anchor.getWorldPosition(wp);
          this.spawnBurstParticles(wp.add(new THREE.Vector3(0, 1.5, 0)), 0x70a1ff, 7);
        }
        if (!this.piratePeakSpoken && Math.abs(angle) > 0.56) {
          this.piratePeakSpoken = true;
          if (window.soundSystem) {
            if (window.soundSystem.playWoosh) window.soundSystem.playWoosh();
            window.soundSystem.speak('飛高高囉！');
          }
          if (this.guga) this.guga.cheer();
        }
      } else {
        // 待機輕柔擺盪 (~11.5°)
        pirate.pivotNode.rotation.z = Math.sin(t * 1.35) * 0.20;
      }
    }

    // 4) 南側碰碰車競技場：AI 萌寵車全天候巡航 + 玩家搭乘駕駛碰撞
    const bumper = this.parkRides.bumper;
    if (bumper) {
      const maxR = bumper.arenaRadius || 3.85;
      const ridingBumper = (isRiding && this.activeRide === 'bumper' && bumper.playerCar);

      if (this.arenaCoins) {
        this.arenaCoins.forEach((coin) => {
          coin.rotation.y += delta * 2.8;
          if (ridingBumper && bumper.playerCar.position.distanceTo(coin.position) < 1.15) {
            this.bumperCoins = (this.bumperCoins || 0) + 1;
            if (window.soundSystem) window.soundSystem.playCoin();
            const wp = new THREE.Vector3();
            coin.getWorldPosition(wp);
            this.spawnBurstParticles(wp, 0xffd32a, 8);
            const ra = Math.random() * Math.PI * 2;
            const rr = 1.1 + Math.random() * 2.4;
            coin.position.set(Math.cos(ra) * rr, 0.58, Math.sin(ra) * rr);
          }
        });
      }

      if (ridingBumper) {
        const steerX = (this.keys.a ? 1 : 0) - (this.keys.d ? 1 : 0) - this.virtualSteer.x;
        const accel = (this.keys.w ? 1 : 0) - (this.keys.s ? 0.65 : 0) - this.virtualSteer.y;

        this.bumperAngle += steerX * 2.7 * delta;
        this.bumperVel.x += Math.sin(this.bumperAngle) * accel * 5.8 * delta;
        this.bumperVel.z += Math.cos(this.bumperAngle) * accel * 5.8 * delta;
        this.bumperVel.multiplyScalar(0.92);

        bumper.playerCar.position.x += this.bumperVel.x * delta;
        bumper.playerCar.position.z += this.bumperVel.z * delta;
        bumper.playerCar.rotation.y = this.bumperAngle;

        const pDist = Math.hypot(bumper.playerCar.position.x, bumper.playerCar.position.z);
        if (pDist > maxR) {
          bumper.playerCar.position.x *= maxR / pDist;
          bumper.playerCar.position.z *= maxR / pDist;
          this.bumperVel.multiplyScalar(-0.55);
        }
      }

      bumper.aiCars.forEach((ai, idx) => {
        if (ai.userData.hitCooldown > 0) ai.userData.hitCooldown -= delta;
        const speedMul = ridingBumper ? 1.0 : 0.65;
        ai.position.x += ai.userData.vx * delta * speedMul;
        ai.position.z += ai.userData.vz * delta * speedMul;

        const d = Math.hypot(ai.position.x, ai.position.z);
        if (d > maxR) {
          const nx = ai.position.x / d;
          const nz = ai.position.z / d;
          ai.position.x = nx * (maxR - 0.05);
          ai.position.z = nz * (maxR - 0.05);
          const dot = ai.userData.vx * nx + ai.userData.vz * nz;
          ai.userData.vx -= 2 * dot * nx;
          ai.userData.vz -= 2 * dot * nz;
        }
        // AI 車輛之間輕柔避讓彈開
        for (let j = idx + 1; j < bumper.aiCars.length; j++) {
          const other = bumper.aiCars[j];
          const dx = ai.position.x - other.position.x;
          const dz = ai.position.z - other.position.z;
          const dist = Math.hypot(dx, dz);
          if (dist > 0.001 && dist < 1.32) {
            const px = (dx / dist) * 0.68;
            const pz = (dz / dist) * 0.68;
            ai.userData.vx = px * 2.2;
            ai.userData.vz = pz * 2.2;
            other.userData.vx = -px * 2.2;
            other.userData.vz = -pz * 2.2;
          }
        }
        ai.rotation.y = Math.atan2(ai.userData.vx, ai.userData.vz);

        // 玩家與 AI 萌寵車 Q 彈碰撞
        if (ridingBumper && ai.userData.hitCooldown <= 0) {
          const hitDist = Math.hypot(
            bumper.playerCar.position.x - ai.position.x,
            bumper.playerCar.position.z - ai.position.z
          );
          if (hitDist < 1.38) {
            ai.userData.hitCooldown = 0.6;
            const pushX = (bumper.playerCar.position.x - ai.position.x) / (hitDist || 1);
            const pushZ = (bumper.playerCar.position.z - ai.position.z) / (hitDist || 1);
            this.bumperVel.x += pushX * 3.4;
            this.bumperVel.z += pushZ * 3.4;
            ai.userData.vx = -pushX * 2.4;
            ai.userData.vz = -pushZ * 2.4;
            this.bumperHits = (this.bumperHits || 0) + 1;
            if (window.soundSystem) {
              if (window.soundSystem.playBump) window.soundSystem.playBump();
              window.soundSystem.playCoin();
            }
            const wp = new THREE.Vector3();
            bumper.playerCar.getWorldPosition(wp);
            this.spawnBurstParticles(wp.add(new THREE.Vector3(0, 0.9, 0)), 0xffd32a, 10);
          }
        }
      });
    }
  }

  // 原地搭乘時平滑推近與跟隨主鏡頭 (camera.position.lerp & controls.target.lerp)
  updateActiveRideCamera(delta) {
    if (!this.guga || !this.activeRide || !this.controls) return;
    const parkPos = window.ISLANDS_DATA.park.pos;
    const gugaWorld = new THREE.Vector3();
    this.guga.group.getWorldPosition(gugaWorld);

    const desiredCam = new THREE.Vector3();
    const desiredTarget = new THREE.Vector3();
    let lerpRate = Math.min(1, delta * 4.5);

    if (this.activeRide === 'ferris') {
      if (this.rideCamMode === 'first') {
        desiredCam.set(gugaWorld.x, gugaWorld.y + 0.82, gugaWorld.z + 0.35);
        desiredTarget.set(parkPos.x, 2.8, parkPos.z + 4.0);
        lerpRate = Math.min(1, delta * 10.0);
      } else {
        // 斜前方跟隨座艙，同時在背景將雲霄飛車、海盜船、遊樂園草地果樹與外圍星海盡收眼底
        desiredTarget.set(gugaWorld.x + 0.8, Math.max(3.2, gugaWorld.y + 0.55), gugaWorld.z + 0.6);
        desiredCam.set(gugaWorld.x - 4.8, Math.max(4.6, gugaWorld.y + 2.2), gugaWorld.z + 8.6);
      }
    } else if (this.activeRide === 'coaster') {
      const coaster = this.parkRides.coaster;
      const leadCar = coaster && coaster.cars[0];
      if (leadCar) {
        const worldQuat = new THREE.Quaternion();
        leadCar.getWorldQuaternion(worldQuat);
        const worldFwd = new THREE.Vector3(0, 0, 1).applyQuaternion(worldQuat).normalize();
        const worldUp = new THREE.Vector3(0, 1, 0).applyQuaternion(worldQuat).normalize();

        if (this.rideCamMode === 'first') {
          this.camera.up.lerp(worldUp, Math.min(1, delta * 12.0)).normalize();
          desiredCam.copy(gugaWorld).addScaledVector(worldUp, 1.05).addScaledVector(worldFwd, 0.45);
          desiredTarget.copy(gugaWorld).addScaledVector(worldUp, 0.85).addScaledVector(worldFwd, 9.0);
          lerpRate = Math.min(1, delta * 18.0);
        } else {
          this.camera.up.set(0, 1, 0);
          desiredCam.copy(gugaWorld).addScaledVector(worldFwd, -8.5).add(new THREE.Vector3(0, 4.4, 0));
          desiredCam.y = Math.max(3.6, desiredCam.y);
          desiredTarget.copy(gugaWorld).addScaledVector(worldFwd, 3.2).add(new THREE.Vector3(0, 0.85, 0));
          lerpRate = Math.min(1, delta * 6.8);
        }
      }
    } else if (this.activeRide === 'bumper') {
      if (this.rideCamMode === 'first') {
        const fx = Math.sin(this.bumperAngle);
        const fz = Math.cos(this.bumperAngle);
        desiredCam.set(gugaWorld.x, gugaWorld.y + 0.92, gugaWorld.z);
        desiredTarget.set(gugaWorld.x + fx * 5.0, gugaWorld.y + 0.65, gugaWorld.z + fz * 5.0);
        lerpRate = Math.min(1, delta * 14.0);
      } else {
        // 由南往北俯視碰碰車競技場，背景同時呈現摩天輪、雲霄飛車與海盜船同島運轉！
        desiredCam.set(gugaWorld.x, gugaWorld.y + 5.8, gugaWorld.z + 8.6);
        desiredTarget.set(gugaWorld.x * 0.6, gugaWorld.y + 1.1, gugaWorld.z - 3.5);
        lerpRate = Math.min(1, delta * 5.5);
      }
    } else if (this.activeRide === 'pirate') {
      const pirate = this.parkRides.pirate;
      const anchorWorld = new THREE.Vector3();
      pirate.anchor.getWorldPosition(anchorWorld);
      if (this.rideCamMode === 'first') {
        desiredCam.set(gugaWorld.x + 0.25, gugaWorld.y + 0.95, gugaWorld.z);
        desiredTarget.set(parkPos.x + 4.0, 3.6, parkPos.z);
        lerpRate = Math.min(1, delta * 12.0);
      } else {
        // 由島中央草坪望向西岸海盜船，同時拍到海盜船擺盪、後方摩天輪與西側碧海
        desiredCam.set(anchorWorld.x + 9.6, anchorWorld.y + 4.8, anchorWorld.z + 7.6);
        desiredTarget.set(gugaWorld.x + 0.5, gugaWorld.y + 0.85, gugaWorld.z - 0.8);
      }
    }

    this.camera.position.lerp(desiredCam, lerpRate);
    this.controls.target.lerp(desiredTarget, lerpRate);
  }

  // ==========================================
  // 🔄 10. 主動畫渲染迴圈 (60 FPS)
  // ==========================================
  animate() {
    requestAnimationFrame(() => this.animate());
    const delta = Math.min(this.clock.getDelta(), 0.05);
    this.rideTime += delta;
    const t = this.rideTime;

    // 1. 動態海洋波光運算 (雙重正弦波頂點即時更新 + 法向量重算)
    if (this.oceanMesh && this.oceanMesh.visible && this.oceanGeo && this.oceanBasePos) {
      const pos = this.oceanGeo.attributes.position;
      const base = this.oceanBasePos;
      for (let i = 0; i < pos.count; i++) {
        const bx = base[i * 3];
        const by = base[i * 3 + 1];
        const w1 = Math.sin(bx * 0.095 + t * 1.65) * 0.28;
        const w2 = Math.cos(by * 0.115 - t * 1.25) * 0.24;
        const w3 = Math.sin((bx + by) * 0.06 + t * 0.9) * 0.14;
        pos.setZ(i, w1 + w2 + w3);
      }
      pos.needsUpdate = true;
      this.oceanGeo.computeVertexNormals();
    }

    // 2. 岸邊浪花環呼吸動畫 & 雲朵飄移 & 島嶼地標旋轉
    this.foamRings.forEach((ring) => {
      const s = 1.0 + Math.sin(t * 2.0 + ring.userData.phase) * 0.032;
      ring.scale.set(s, s, 1);
      ring.material.opacity = 0.42 + Math.sin(t * 2.0 + ring.userData.phase) * 0.16;
    });

    this.clouds.forEach((c) => {
      c.position.x += c.userData.speed * delta;
      if (c.position.x > 135) c.position.x = -135;
      c.position.y = c.userData.baseY + Math.sin(t * 0.7 + c.userData.phase) * 0.6;
    });

    this.rotatingLandmarks.forEach((item) => {
      item.mesh.rotation[item.axis] += item.speed * delta;
    });

    // 2.5 遊樂園島四座設施全天候常駐動態更新 (無論待機或搭乘皆即時運轉！)
    this.updateParkIslandRides(delta, t);

    // 2.6 自然動物園島 7 種課綱動物動態更新
    this.updateZooAnimals(delta, t);

    // 3. 主島/群島漫遊模式
    if (this.currentMode === 'hub' && this.guga) {
      let mx = this.touchMove.x || 0, mz = this.touchMove.z || 0;
      if (this.keys.w) mz -= 1;
      if (this.keys.s) mz += 1;
      if (this.keys.a) mx -= 1;
      if (this.keys.d) mx += 1;

      const moveMag = Math.hypot(mx, mz);
      if (moveMag > 0.08) {
        const clamped = Math.min(1, moveMag);
        const speed = 7.5 * clamped * delta;
        const nx = mx / moveMag, nz = mz / moveMag;
        this.guga.group.position.x += nx * speed;
        this.guga.group.position.z += nz * speed;
        this.guga.setFacingAngle(Math.atan2(nx, nz));
        this.guga.currentAnim = 'walk';
      } else {
        this.guga.currentAnim = 'idle';
      }

      // 限制在當前島嶼範圍內並偵測碼頭與遊樂設施距離
      const cur = window.ISLANDS_DATA[this.currentIslandId];
      if (cur) {
        const rx = this.guga.group.position.x - cur.pos.x;
        const rz = this.guga.group.position.z - cur.pos.z;
        const dist = Math.hypot(rx, rz);
        const maxR = cur.radius * 0.84;
        if (dist > maxR) {
          this.guga.group.position.x = cur.pos.x + (rx / dist) * maxR;
          this.guga.group.position.z = cur.pos.z + (rz / dist) * maxR;
        }

        const dockDist = Math.hypot(
          this.guga.group.position.x - cur.dockPos.x,
          this.guga.group.position.z - cur.dockPos.z
        );
        const isNear = dockDist < 5.2;
        if (isNear !== this.wasNearDock) {
          this.wasNearDock = isNear;
          if (this.onNearDock) this.onNearDock(isNear);
        }

        // 在遊樂園島漫遊時，自動偵測咕嘎是否走近四座設施入口
        if (this.currentIslandId === 'park') {
          let foundRide = null;
          let bestDist = Infinity;
          Object.values(this.parkRides).forEach((r) => {
            if (!r || !r.zoneCenter) return;
            const d = Math.hypot(rx - r.zoneCenter.x, rz - r.zoneCenter.z);
            if (d < r.zoneCenter.r && d < bestDist) {
              bestDist = d;
              foundRide = r.id;
            }
          });
          if (foundRide !== this.nearParkRideId) {
            this.nearParkRideId = foundRide;
            if (this.onNearRide) this.onNearRide(foundRide);
          }
        } else if (this.nearParkRideId !== null) {
          this.nearParkRideId = null;
          if (this.onNearRide) this.onNearRide(null);
        }
      }

      // 離開設施後的平滑鏡頭拉回插值
      if (this.returnCamLerp && this.controls) {
        this.returnCamLerp.timer -= delta;
        const a = Math.min(1, delta * 4.5);
        this.camera.position.lerp(this.returnCamLerp.camPos, a);
        this.controls.target.lerp(this.returnCamLerp.target, a);
        if (this.returnCamLerp.timer <= 0) {
          this.returnCamLerp = null;
        }
      }

      // 小船在水中輕輕起伏
      if (this.boatGroup) {
        this.boatGroup.position.y = 0.08 + Math.sin(t * 2.4) * 0.10;
        this.boatGroup.rotation.z = Math.sin(t * 1.9) * 0.05;
      }

      this.guga.faceCamera(this.camera);
      this.guga.update(delta);
    }

    // 3.5 所有 2.5D 剪紙道具與動物在 Y 軸上永遠面向相機 (Billboard)
    if (this.billboardProps && this.billboardProps.length > 0 && this.archipelagoGroup && this.archipelagoGroup.visible) {
      const camPos = this.camera.position;
      const wp = new THREE.Vector3();
      for (let i = 0; i < this.billboardProps.length; i++) {
        const prop = this.billboardProps[i];
        prop.getWorldPosition(wp);
        prop.rotation.y = Math.atan2(camPos.x - wp.x, camPos.z - wp.z);
      }
    }

    // 4. 航海航行模式
    if (this.currentMode === 'sailing' && this.isSailing && this.sailingCurve) {
      this.sailingProgress += delta * 0.28;
      if (this.sailingProgress >= 1.0) {
        this.finishSailing();
      } else {
        const p = this.sailingCurve.getPointAt(this.sailingProgress);
        const nextP = this.sailingCurve.getPointAt(Math.min(1.0, this.sailingProgress + 0.02));
        this.boatGroup.position.copy(p);
        this.boatGroup.position.y = 0.12 + Math.sin(t * 5) * 0.12;
        this.boatGroup.lookAt(nextP.x, this.boatGroup.position.y, nextP.z);

        if (this.controls) {
          this.controls.target.lerp(new THREE.Vector3(p.x, 1.5, p.z), 0.1);
          this.camera.position.lerp(new THREE.Vector3(p.x + 12, 11, p.z + 16), 0.08);
        }
        this.guga.update(delta);
      }
    }

    // 5. 遊樂園島原地搭乘狀態計時、鏡頭平滑 Lerp 與完成慶祝
    if (this.currentMode === 'park_riding' && this.activeRide) {
      this.rideElapsed += delta;
      this.rideRemaining = Math.max(0, this.rideDuration - this.rideElapsed);

      if (this.onRideStatusUpdate) {
        this.onRideStatusUpdate({
          rideId: this.activeRide,
          remaining: Math.ceil(this.rideRemaining),
          pirateDeg: Math.round((this.pirateCurrentAmp || 0) * 180 / Math.PI),
          bumperHits: this.bumperHits || 0,
          bumperCoins: this.bumperCoins || 0
        });
      }

      if (this.guga) this.guga.update(delta);
      this.updateActiveRideCamera(delta);

      if (this.boatGroup) {
        this.boatGroup.position.y = 0.08 + Math.sin(t * 2.4) * 0.10;
        this.boatGroup.rotation.z = Math.sin(t * 1.9) * 0.05;
      }

      if (!this.rideFinished && this.rideRemaining <= 0) {
        this.rideFinished = true;
        if (this.onRideComplete) {
          this.onRideComplete({
            rideId: this.activeRide,
            bumperHits: this.bumperHits || 0,
            bumperCoins: this.bumperCoins || 0
          });
        }
      }
    }

    // 5.5 更新噴發特效粒子
    if (this.burstParticles && this.burstParticles.length > 0) {
      for (let i = this.burstParticles.length - 1; i >= 0; i--) {
        const p = this.burstParticles[i];
        p.userData.life -= delta * 1.1;
        p.position.x += p.userData.vx * delta;
        p.position.y += p.userData.vy * delta;
        p.position.z += p.userData.vz * delta;
        p.userData.vy -= 9.8 * delta;
        p.rotation.x += delta * 5;
        p.rotation.y += delta * 4;
        p.scale.setScalar(Math.max(0.01, p.userData.life));
        if (p.userData.life <= 0) {
          this.scene.remove(p);
          this.burstParticles.splice(i, 1);
        }
      }
    }

    // 6. 3D 幾何積木旋轉與氣象粒子飄落
    if (this.activeShapeMesh) {
      this.activeShapeMesh.rotation.y += delta * 0.85;
      this.activeShapeMesh.rotation.x += delta * 0.35;
    }

    if (this.weatherParticles) {
      const pos = this.weatherParticles.geometry.attributes.position;
      const fallSpeed = (this.weatherType === 'rainy' || this.weatherType === 'water') ? 16 : 3.2;
      for (let i = 0; i < pos.count; i++) {
        let y = pos.getY(i) - fallSpeed * delta;
        if (y < 0) y = 25;
        pos.setY(i, y);
      }
      pos.needsUpdate = true;
    }

    if (this.controls) {
      this.controls.update();
    }

    this.renderer.render(this.scene, this.camera);
  }
}

window.Scene3D = Scene3D;
