/**
 * 幼兒英語字母與筆順教材資料庫
 * 涵蓋 26 個英文字母大小寫、標準筆劃數、筆順引導坐標、Phonics 自然發音、核心單字與互動測驗
 */

window.ENGLISH_DATA = {
  letters: [
    {
      upper: 'A',
      lower: 'a',
      name: 'A',
      phonics: '/æ/',
      soundPrompt: 'A says /æ/, /æ/, Apple!',
      word: 'Apple',
      meaning: '蘋果',
      emoji: '🍎',
      strokeCount: 3,
      strokeGuide: ['第 1 筆：從頂點往左下斜畫', '第 2 筆：從頂點往右下斜畫', '第 3 筆：在中間從左向右橫畫'],
      strokes: [
        [{x: 50, y: 15}, {x: 25, y: 85}],
        [{x: 50, y: 15}, {x: 75, y: 85}],
        [{x: 35, y: 55}, {x: 65, y: 55}]
      ],
      lowerStrokes: [
        [{x: 65, y: 35}, {x: 35, y: 55}, {x: 45, y: 80}, {x: 65, y: 70}],
        [{x: 65, y: 35}, {x: 65, y: 85}]
      ]
    },
    {
      upper: 'B',
      lower: 'b',
      name: 'B',
      phonics: '/b/',
      soundPrompt: 'B says /b/, /b/, Bear!',
      word: 'Bear',
      meaning: '小熊',
      emoji: '🐻',
      strokeCount: 3,
      strokeGuide: ['第 1 筆：由上往下畫垂直直線', '第 2 筆：由上往下畫上半小圓弧', '第 3 筆：接著畫下半小圓弧'],
      strokes: [
        [{x: 30, y: 15}, {x: 30, y: 85}],
        [{x: 30, y: 15}, {x: 65, y: 25}, {x: 65, y: 45}, {x: 30, y: 50}],
        [{x: 30, y: 50}, {x: 70, y: 60}, {x: 70, y: 80}, {x: 30, y: 85}]
      ],
      lowerStrokes: [
        [{x: 35, y: 15}, {x: 35, y: 85}],
        [{x: 35, y: 50}, {x: 65, y: 60}, {x: 65, y: 80}, {x: 35, y: 85}]
      ]
    },
    {
      upper: 'C',
      lower: 'c',
      name: 'C',
      phonics: '/k/',
      soundPrompt: 'C says /k/, /k/, Cat!',
      word: 'Cat',
      meaning: '貓咪',
      emoji: '🐱',
      strokeCount: 1,
      strokeGuide: ['第 1 筆：由右上起筆，順時鐘向左彎成大圓弧'],
      strokes: [
        [{x: 75, y: 25}, {x: 30, y: 25}, {x: 25, y: 50}, {x: 30, y: 75}, {x: 75, y: 75}]
      ],
      lowerStrokes: [
        [{x: 65, y: 45}, {x: 35, y: 45}, {x: 35, y: 75}, {x: 65, y: 75}]
      ]
    },
    {
      upper: 'D',
      lower: 'd',
      name: 'D',
      phonics: '/d/',
      soundPrompt: 'D says /d/, /d/, Duck!',
      word: 'Duck',
      meaning: '鴨子',
      emoji: '🦆',
      strokeCount: 2,
      strokeGuide: ['第 1 筆：由上往下直線', '第 2 筆：從頂端往右畫一個大圓弧到底部'],
      strokes: [
        [{x: 30, y: 15}, {x: 30, y: 85}],
        [{x: 30, y: 15}, {x: 75, y: 35}, {x: 75, y: 65}, {x: 30, y: 85}]
      ],
      lowerStrokes: [
        [{x: 65, y: 45}, {x: 35, y: 55}, {x: 35, y: 75}, {x: 65, y: 85}],
        [{x: 65, y: 15}, {x: 65, y: 85}]
      ]
    },
    {
      upper: 'E',
      lower: 'e',
      name: 'E',
      phonics: '/e/',
      soundPrompt: 'E says /e/, /e/, Elephant!',
      word: 'Elephant',
      meaning: '大象',
      emoji: '🐘',
      strokeCount: 4,
      strokeGuide: ['第 1 筆：由上往下直線', '第 2 筆：最上方橫線', '第 3 筆：中間短橫線', '第 4 筆：最下方橫線'],
      strokes: [
        [{x: 30, y: 15}, {x: 30, y: 85}],
        [{x: 30, y: 15}, {x: 70, y: 15}],
        [{x: 30, y: 50}, {x: 65, y: 50}],
        [{x: 30, y: 85}, {x: 70, y: 85}]
      ],
      lowerStrokes: [
        [{x: 35, y: 60}, {x: 65, y: 60}, {x: 65, y: 40}, {x: 35, y: 50}, {x: 35, y: 80}, {x: 65, y: 80}]
      ]
    },
    {
      upper: 'F',
      lower: 'f',
      name: 'F',
      phonics: '/f/',
      soundPrompt: 'F says /f/, /f/, Fish!',
      word: 'Fish',
      meaning: '小魚',
      emoji: '🐟',
      strokeCount: 3,
      strokeGuide: ['第 1 筆：由上往下直線', '第 2 筆：最上方橫線', '第 3 筆：中間橫線'],
      strokes: [
        [{x: 30, y: 15}, {x: 30, y: 85}],
        [{x: 30, y: 15}, {x: 70, y: 15}],
        [{x: 30, y: 50}, {x: 65, y: 50}]
      ],
      lowerStrokes: [
        [{x: 65, y: 20}, {x: 45, y: 15}, {x: 45, y: 85}],
        [{x: 30, y: 45}, {x: 60, y: 45}]
      ]
    },
    {
      upper: 'G',
      lower: 'g',
      name: 'G',
      phonics: '/ɡ/',
      soundPrompt: 'G says /ɡ/, /ɡ/, Giraffe!',
      word: 'Giraffe',
      meaning: '長頸鹿',
      emoji: '🦒',
      strokeCount: 2,
      strokeGuide: ['第 1 筆：畫大圓弧到右半部', '第 2 筆：向左畫短橫線'],
      strokes: [
        [{x: 75, y: 25}, {x: 30, y: 25}, {x: 25, y: 50}, {x: 30, y: 75}, {x: 75, y: 75}, {x: 75, y: 50}],
        [{x: 75, y: 50}, {x: 50, y: 50}]
      ],
      lowerStrokes: [
        [{x: 65, y: 45}, {x: 35, y: 55}, {x: 35, y: 75}, {x: 65, y: 75}],
        [{x: 65, y: 45}, {x: 65, y: 95}, {x: 35, y: 95}]
      ]
    },
    {
      upper: 'H',
      lower: 'h',
      name: 'H',
      phonics: '/h/',
      soundPrompt: 'H says /h/, /h/, House!',
      word: 'House',
      meaning: '房子',
      emoji: '🏡',
      strokeCount: 3,
      strokeGuide: ['第 1 筆：左邊直豎線', '第 2 筆：右邊直豎線', '第 3 筆：中間橫線相連'],
      strokes: [
        [{x: 30, y: 15}, {x: 30, y: 85}],
        [{x: 70, y: 15}, {x: 70, y: 85}],
        [{x: 30, y: 50}, {x: 70, y: 50}]
      ],
      lowerStrokes: [
        [{x: 35, y: 15}, {x: 35, y: 85}],
        [{x: 35, y: 50}, {x: 55, y: 45}, {x: 65, y: 60}, {x: 65, y: 85}]
      ]
    },
    {
      upper: 'I',
      lower: 'i',
      name: 'I',
      phonics: '/ɪ/',
      soundPrompt: 'I says /ɪ/, /ɪ/, Ice cream!',
      word: 'Ice cream',
      meaning: '冰淇淋',
      emoji: '🍦',
      strokeCount: 3,
      strokeGuide: ['第 1 筆：上方短橫', '第 2 筆：中間長直豎線', '第 3 筆：下方短橫'],
      strokes: [
        [{x: 35, y: 15}, {x: 65, y: 15}],
        [{x: 50, y: 15}, {x: 50, y: 85}],
        [{x: 35, y: 85}, {x: 65, y: 85}]
      ],
      lowerStrokes: [
        [{x: 50, y: 40}, {x: 50, y: 85}],
        [{x: 50, y: 25}, {x: 50, y: 26}]
      ]
    },
    {
      upper: 'J',
      lower: 'j',
      name: 'J',
      phonics: '/dʒ/',
      soundPrompt: 'J says /dʒ/, /dʒ/, Juice!',
      word: 'Juice',
      meaning: '果汁',
      emoji: '🧃',
      strokeCount: 2,
      strokeGuide: ['第 1 筆：上方橫線', '第 2 筆：中間向下直豎，底部向左彎鉤'],
      strokes: [
        [{x: 35, y: 15}, {x: 65, y: 15}],
        [{x: 55, y: 15}, {x: 55, y: 70}, {x: 45, y: 85}, {x: 30, y: 80}]
      ],
      lowerStrokes: [
        [{x: 55, y: 40}, {x: 55, y: 85}, {x: 35, y: 95}],
        [{x: 55, y: 25}, {x: 55, y: 26}]
      ]
    },
    {
      upper: 'K',
      lower: 'k',
      name: 'K',
      phonics: '/k/',
      soundPrompt: 'K says /k/, /k/, Kangaroo!',
      word: 'Kangaroo',
      meaning: '袋鼠',
      emoji: '🦘',
      strokeCount: 3,
      strokeGuide: ['第 1 筆：由上往下垂直豎線', '第 2 筆：從右上往中央斜畫', '第 3 筆：從中央往右下斜畫'],
      strokes: [
        [{x: 30, y: 15}, {x: 30, y: 85}],
        [{x: 70, y: 18}, {x: 30, y: 50}],
        [{x: 30, y: 50}, {x: 70, y: 85}]
      ],
      lowerStrokes: [
        [{x: 35, y: 15}, {x: 35, y: 85}],
        [{x: 65, y: 45}, {x: 35, y: 65}],
        [{x: 35, y: 65}, {x: 65, y: 85}]
      ]
    },
    {
      upper: 'L',
      lower: 'l',
      name: 'L',
      phonics: '/l/',
      soundPrompt: 'L says /l/, /l/, Lion!',
      word: 'Lion',
      meaning: '獅子',
      emoji: '🦁',
      strokeCount: 2,
      strokeGuide: ['第 1 筆：由上往下長豎線', '第 2 筆：底部往右橫線'],
      strokes: [
        [{x: 35, y: 15}, {x: 35, y: 85}],
        [{x: 35, y: 85}, {x: 70, y: 85}]
      ],
      lowerStrokes: [
        [{x: 50, y: 15}, {x: 50, y: 85}]
      ]
    },
    {
      upper: 'M',
      lower: 'm',
      name: 'M',
      phonics: '/m/',
      soundPrompt: 'M says /m/, /m/, Monkey!',
      word: 'Monkey',
      meaning: '猴子',
      emoji: '🐒',
      strokeCount: 4,
      strokeGuide: ['第 1 筆：左直豎', '第 2 筆：左上往中間斜下', '第 3 筆：中間往右上斜上', '第 4 筆：右直豎'],
      strokes: [
        [{x: 25, y: 85}, {x: 25, y: 15}],
        [{x: 25, y: 15}, {x: 50, y: 60}],
        [{x: 50, y: 60}, {x: 75, y: 15}],
        [{x: 75, y: 15}, {x: 75, y: 85}]
      ],
      lowerStrokes: [
        [{x: 25, y: 40}, {x: 25, y: 85}],
        [{x: 25, y: 50}, {x: 45, y: 40}, {x: 50, y: 55}, {x: 50, y: 85}],
        [{x: 50, y: 50}, {x: 70, y: 40}, {x: 75, y: 55}, {x: 75, y: 85}]
      ]
    },
    {
      upper: 'N',
      lower: 'n',
      name: 'N',
      phonics: '/n/',
      soundPrompt: 'N says /n/, /n/, Nest!',
      word: 'Nest',
      meaning: '鳥巢',
      emoji: '🪺',
      strokeCount: 3,
      strokeGuide: ['第 1 筆：左直豎由下往上', '第 2 筆：左上往右下長斜線', '第 3 筆：右直豎由下往上'],
      strokes: [
        [{x: 30, y: 85}, {x: 30, y: 15}],
        [{x: 30, y: 15}, {x: 70, y: 85}],
        [{x: 70, y: 85}, {x: 70, y: 15}]
      ],
      lowerStrokes: [
        [{x: 35, y: 40}, {x: 35, y: 85}],
        [{x: 35, y: 50}, {x: 55, y: 40}, {x: 65, y: 55}, {x: 65, y: 85}]
      ]
    },
    {
      upper: 'O',
      lower: 'o',
      name: 'O',
      phonics: '/ɒ/',
      soundPrompt: 'O says /ɒ/, /ɒ/, Owl!',
      word: 'Owl',
      meaning: '貓頭鷹',
      emoji: '🦉',
      strokeCount: 1,
      strokeGuide: ['第 1 筆：從頂部逆時鐘畫一個大圓圈閉合'],
      strokes: [
        [{x: 50, y: 15}, {x: 25, y: 35}, {x: 25, y: 65}, {x: 50, y: 85}, {x: 75, y: 65}, {x: 75, y: 35}, {x: 50, y: 15}]
      ],
      lowerStrokes: [
        [{x: 50, y: 40}, {x: 30, y: 55}, {x: 30, y: 70}, {x: 50, y: 85}, {x: 70, y: 70}, {x: 70, y: 55}, {x: 50, y: 40}]
      ]
    },
    {
      upper: 'P',
      lower: 'p',
      name: 'P',
      phonics: '/p/',
      soundPrompt: 'P says /p/, /p/, Panda!',
      word: 'Panda',
      meaning: '熊貓',
      emoji: '🐼',
      strokeCount: 2,
      strokeGuide: ['第 1 筆：左垂直豎線', '第 2 筆：頂部向右半圓弧到中腰'],
      strokes: [
        [{x: 30, y: 15}, {x: 30, y: 85}],
        [{x: 30, y: 15}, {x: 70, y: 25}, {x: 70, y: 45}, {x: 30, y: 50}]
      ],
      lowerStrokes: [
        [{x: 35, y: 40}, {x: 35, y: 95}],
        [{x: 35, y: 45}, {x: 65, y: 55}, {x: 65, y: 75}, {x: 35, y: 80}]
      ]
    },
    {
      upper: 'Q',
      lower: 'q',
      name: 'Q',
      phonics: '/kw/',
      soundPrompt: 'Q says /kw/, /kw/, Queen!',
      word: 'Queen',
      meaning: '女王',
      emoji: '👑',
      strokeCount: 2,
      strokeGuide: ['第 1 筆：逆時鐘畫大圓圈', '第 2 筆：右下角往外畫小斜短撇'],
      strokes: [
        [{x: 50, y: 15}, {x: 25, y: 35}, {x: 25, y: 65}, {x: 50, y: 85}, {x: 75, y: 65}, {x: 75, y: 35}, {x: 50, y: 15}],
        [{x: 60, y: 65}, {x: 80, y: 85}]
      ],
      lowerStrokes: [
        [{x: 65, y: 45}, {x: 35, y: 55}, {x: 35, y: 75}, {x: 65, y: 80}],
        [{x: 65, y: 40}, {x: 65, y: 95}, {x: 75, y: 90}]
      ]
    },
    {
      upper: 'R',
      lower: 'r',
      name: 'R',
      phonics: '/r/',
      soundPrompt: 'R says /r/, /r/, Rabbit!',
      word: 'Rabbit',
      meaning: '兔子',
      emoji: '🐰',
      strokeCount: 3,
      strokeGuide: ['第 1 筆：左垂直豎線', '第 2 筆：上半部右圓弧', '第 3 筆：中間往右下斜撇'],
      strokes: [
        [{x: 30, y: 15}, {x: 30, y: 85}],
        [{x: 30, y: 15}, {x: 70, y: 25}, {x: 70, y: 45}, {x: 30, y: 50}],
        [{x: 45, y: 50}, {x: 70, y: 85}]
      ],
      lowerStrokes: [
        [{x: 35, y: 40}, {x: 35, y: 85}],
        [{x: 35, y: 55}, {x: 55, y: 40}, {x: 65, y: 45}]
      ]
    },
    {
      upper: 'S',
      lower: 's',
      name: 'S',
      phonics: '/s/',
      soundPrompt: 'S says /s/, /s/, Star!',
      word: 'Star',
      meaning: '星星',
      emoji: '⭐',
      strokeCount: 1,
      strokeGuide: ['第 1 筆：向左彎弧、拐向右、再向左滑動像蛇一樣'],
      strokes: [
        [{x: 70, y: 25}, {x: 35, y: 25}, {x: 30, y: 45}, {x: 70, y: 55}, {x: 65, y: 75}, {x: 30, y: 75}]
      ],
      lowerStrokes: [
        [{x: 65, y: 45}, {x: 40, y: 45}, {x: 35, y: 60}, {x: 65, y: 65}, {x: 60, y: 80}, {x: 35, y: 80}]
      ]
    },
    {
      upper: 'T',
      lower: 't',
      name: 'T',
      phonics: '/t/',
      soundPrompt: 'T says /t/, /t/, Tiger!',
      word: 'Tiger',
      meaning: '老虎',
      emoji: '🐯',
      strokeCount: 2,
      strokeGuide: ['第 1 筆：頂部大橫線', '第 2 筆：中間長直豎線向下'],
      strokes: [
        [{x: 25, y: 18}, {x: 75, y: 18}],
        [{x: 50, y: 18}, {x: 50, y: 85}]
      ],
      lowerStrokes: [
        [{x: 50, y: 20}, {x: 50, y: 80}, {x: 65, y: 80}],
        [{x: 35, y: 45}, {x: 65, y: 45}]
      ]
    },
    {
      upper: 'U',
      lower: 'u',
      name: 'U',
      phonics: '/ʌ/',
      soundPrompt: 'U says /ʌ/, /ʌ/, Umbrella!',
      word: 'Umbrella',
      meaning: '雨傘',
      emoji: '☂️',
      strokeCount: 1,
      strokeGuide: ['第 1 筆：由左上向下彎到底部，再彎向右上升起'],
      strokes: [
        [{x: 30, y: 15}, {x: 30, y: 65}, {x: 50, y: 85}, {x: 70, y: 65}, {x: 70, y: 15}]
      ],
      lowerStrokes: [
        [{x: 35, y: 40}, {x: 35, y: 75}, {x: 50, y: 85}, {x: 65, y: 75}, {x: 65, y: 40}],
        [{x: 65, y: 40}, {x: 65, y: 85}]
      ]
    },
    {
      upper: 'V',
      lower: 'v',
      name: 'V',
      phonics: '/v/',
      soundPrompt: 'V says /v/, /v/, Van!',
      word: 'Van',
      meaning: '廂型車',
      emoji: '🚐',
      strokeCount: 2,
      strokeGuide: ['第 1 筆：左上往底部中間斜畫', '第 2 筆：由底部往右上斜畫'],
      strokes: [
        [{x: 25, y: 15}, {x: 50, y: 85}],
        [{x: 50, y: 85}, {x: 75, y: 15}]
      ],
      lowerStrokes: [
        [{x: 35, y: 40}, {x: 50, y: 85}],
        [{x: 50, y: 85}, {x: 65, y: 40}]
      ]
    },
    {
      upper: 'W',
      lower: 'w',
      name: 'W',
      phonics: '/w/',
      soundPrompt: 'W says /w/, /w/, Whale!',
      word: 'Whale',
      meaning: '鯨魚',
      emoji: '🐋',
      strokeCount: 4,
      strokeGuide: ['第 1 筆：左斜下', '第 2 筆：斜上到中間', '第 3 筆：斜下', '第 4 筆：右斜上'],
      strokes: [
        [{x: 20, y: 15}, {x: 35, y: 85}],
        [{x: 35, y: 85}, {x: 50, y: 35}],
        [{x: 50, y: 35}, {x: 65, y: 85}],
        [{x: 65, y: 85}, {x: 80, y: 15}]
      ],
      lowerStrokes: [
        [{x: 25, y: 45}, {x: 38, y: 85}],
        [{x: 38, y: 85}, {x: 50, y: 55}],
        [{x: 50, y: 55}, {x: 62, y: 85}],
        [{x: 62, y: 85}, {x: 75, y: 45}]
      ]
    },
    {
      upper: 'X',
      lower: 'x',
      name: 'X',
      phonics: '/ks/',
      soundPrompt: 'X says /ks/, /ks/, Xylophone!',
      word: 'Xylophone',
      meaning: '木琴',
      emoji: '🪵',
      strokeCount: 2,
      strokeGuide: ['第 1 筆：左上往右下交叉斜線', '第 2 筆：右上往左下交叉斜線'],
      strokes: [
        [{x: 25, y: 15}, {x: 75, y: 85}],
        [{x: 75, y: 15}, {x: 25, y: 85}]
      ],
      lowerStrokes: [
        [{x: 35, y: 45}, {x: 65, y: 85}],
        [{x: 65, y: 45}, {x: 35, y: 85}]
      ]
    },
    {
      upper: 'Y',
      lower: 'y',
      name: 'Y',
      phonics: '/j/',
      soundPrompt: 'Y says /j/, /j/, Yak!',
      word: 'Yak',
      meaning: '牛',
      emoji: '🐂',
      strokeCount: 3,
      strokeGuide: ['第 1 筆：左上斜下到中心', '第 2 筆：右上斜下到中心', '第 3 筆：由中心直向下長豎'],
      strokes: [
        [{x: 25, y: 15}, {x: 50, y: 50}],
        [{x: 75, y: 15}, {x: 50, y: 50}],
        [{x: 50, y: 50}, {x: 50, y: 85}]
      ],
      lowerStrokes: [
        [{x: 35, y: 40}, {x: 50, y: 65}],
        [{x: 65, y: 40}, {x: 40, y: 95}]
      ]
    },
    {
      upper: 'Z',
      lower: 'z',
      name: 'Z',
      phonics: '/z/',
      soundPrompt: 'Z says /z/, /z/, Zebra!',
      word: 'Zebra',
      meaning: '斑馬',
      emoji: '🦓',
      strokeCount: 1,
      strokeGuide: ['第 1 筆：頂部向右橫、往左下斜折、再向右橫畫到底'],
      strokes: [
        [{x: 30, y: 18}, {x: 70, y: 18}, {x: 30, y: 82}, {x: 70, y: 82}]
      ],
      lowerStrokes: [
        [{x: 35, y: 45}, {x: 65, y: 45}, {x: 35, y: 85}, {x: 65, y: 85}]
      ]
    }
  ],

  // 2. 鏡像易混淆字母特別視覺引導 (b/d, p/q, m/w, n/u)
  mirrorGuides: {
    b: '小寫 b 的圓肚子朝「右邊」鼓起來，就像小熊 Bear 挺起圓肚子！',
    d: '小寫 d 的圓肚子朝「左邊」鼓起來，記得先畫圓肚子再畫長直線喔！',
    p: '小寫 p 的大頭朝「右邊」，長尾巴往下垂，就像企鵝 Penguin 的側臉！',
    q: '小寫 q 的大頭朝「左邊」，尾巴往下，就像皇后 Queen 的小髮髻！',
    m: '小寫 m 有兩座向上的小山坡，像小猴子 Monkey 爬山！',
    w: '小寫 w 有兩個向下的微笑山谷，像西瓜 Watermelon！',
    n: '小寫 n 像一座小拱門，小鳥的鳥巢 Nest 藏在裡面！',
    u: '小寫 u 像一個開口向上的小杯子，雨傘 Umbrella 倒過來接水！'
  },

  // 3. 進階鏡像特別雙胞胎組
  mirrorTwinGroups: [
    { target: 'B', lower: 'b', distractors: ['d', 'p', 'q'] },
    { target: 'D', lower: 'd', distractors: ['b', 'p', 'q'] },
    { target: 'P', lower: 'p', distractors: ['q', 'b', 'd'] },
    { target: 'Q', lower: 'q', distractors: ['p', 'b', 'd'] },
    { target: 'M', lower: 'm', distractors: ['w', 'n', 'u'] },
    { target: 'W', lower: 'w', distractors: ['m', 'u', 'v'] },
    { target: 'N', lower: 'n', distractors: ['u', 'm', 'h'] },
    { target: 'U', lower: 'u', distractors: ['n', 'v', 'w'] }
  ]
};
