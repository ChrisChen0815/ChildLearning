/**
 * 國語注音符號教材資料庫 (參考教育部國語推行委員會、幼兒園教保大綱與國立編譯館經典教材)
 * 涵蓋 37 個注音符號（21聲母 + 3介音 + 13韻母）、5 種聲調、筆順座標路徑、生活認字與互動拼音題庫
 */

window.ZHUYIN_DATA = {
  // 37個注音符號定義
  symbols: [
    {
      char: 'ㄅ',
      category: '聲母',
      sound: 'ㄅ',
      strokeCount: 2,
      rhyme: 'ㄅ ㄅ ㄅ，芭樂甜又香。',
      words: [
        { name: '芭樂', emoji: '🍐', pinyin: 'ㄅㄚ  ㄌㄜˋ' },
        { name: '斑馬', emoji: '🦓', pinyin: 'ㄅㄢ  ㄇㄚˇ' },
        { name: '白兔', emoji: '🐰', pinyin: 'ㄅㄞˊ  ㄊㄨˋ' }
      ],
      strokes: [
        // 第一筆：撇
        [{x: 45, y: 20}, {x: 35, y: 55}, {x: 25, y: 80}],
        // 第二筆：橫折
        [{x: 45, y: 25}, {x: 75, y: 25}, {x: 75, y: 80}, {x: 30, y: 80}]
      ]
    },
    {
      char: 'ㄆ',
      category: '聲母',
      sound: 'ㄆ',
      strokeCount: 4,
      rhyme: 'ㄆ ㄆ ㄆ，蘋果圓又紅。',
      words: [
        { name: '蘋果', emoji: '🍎', pinyin: 'ㄆㄧㄥˊ  ㄍㄨㄛˇ' },
        { name: '皮球', emoji: '⚽', pinyin: 'ㄆㄧˊ  ㄑㄧㄡˊ' },
        { name: '泡泡', emoji: '🫧', pinyin: 'ㄆㄠˋ  ㄆㄠˋ' }
      ],
      strokes: [
        [{x: 35, y: 20}, {x: 25, y: 50}],
        [{x: 35, y: 35}, {x: 75, y: 35}],
        [{x: 40, y: 35}, {x: 40, y: 85}],
        [{x: 70, y: 35}, {x: 70, y: 85}]
      ]
    },
    {
      char: 'ㄇ',
      category: '聲母',
      sound: 'ㄇ',
      strokeCount: 2,
      rhyme: 'ㄇ ㄇ ㄇ，小貓喵喵叫。',
      words: [
        { name: '貓咪', emoji: '🐱', pinyin: 'ㄇㄠ  ㄇㄧ' },
        { name: '帽子', emoji: '🧢', pinyin: 'ㄇㄠˋ  ㄗ˙' },
        { name: '蜜蜂', emoji: '🐝', pinyin: 'ㄇㄧˋ  ㄈㄥ' }
      ],
      strokes: [
        [{x: 25, y: 30}, {x: 25, y: 80}],
        [{x: 25, y: 30}, {x: 75, y: 30}, {x: 75, y: 80}]
      ]
    },
    {
      char: 'ㄈ',
      category: '聲母',
      sound: 'ㄈ',
      strokeCount: 2,
      rhyme: 'ㄈ ㄈ ㄈ，風箏高高飛。',
      words: [
        { name: '風箏', emoji: '🪁', pinyin: 'ㄈㄥ  ㄓㄥ' },
        { name: '飛機', emoji: '✈️', pinyin: 'ㄈㄟ  ㄐㄧ' },
        { name: '番茄', emoji: '🍅', pinyin: 'ㄈㄢ  ㄑㄧㄝˊ' }
      ],
      strokes: [
        [{x: 25, y: 25}, {x: 75, y: 25}],
        [{x: 50, y: 25}, {x: 50, y: 75}, {x: 75, y: 75}]
      ]
    },
    {
      char: 'ㄉ',
      category: '聲母',
      sound: 'ㄉ',
      strokeCount: 2,
      rhyme: 'ㄉ ㄉ ㄉ，大象長鼻子。',
      words: [
        { name: '大象', emoji: '🐘', pinyin: 'ㄉㄚˋ  ㄒㄧㄤˋ' },
        { name: '蛋糕', emoji: '🎂', pinyin: 'ㄉㄢˋ  ㄍㄠ' },
        { name: '笛子', emoji: '🪈', pinyin: 'ㄉㄧˊ  ㄗ˙' }
      ],
      strokes: [
        [{x: 30, y: 25}, {x: 75, y: 25}],
        [{x: 48, y: 25}, {x: 48, y: 75}, {x: 72, y: 75}]
      ]
    },
    {
      char: 'ㄊ',
      category: '聲母',
      sound: 'ㄊ',
      strokeCount: 3,
      rhyme: 'ㄊ ㄊ ㄊ，太陽照大地。',
      words: [
        { name: '太陽', emoji: '☀️', pinyin: 'ㄊㄞˋ  ㄧㄤˊ' },
        { name: '兔子', emoji: '🐰', pinyin: 'ㄊㄨˋ  ㄗ˙' },
        { name: '糖果', emoji: '🍬', pinyin: 'ㄊㄤˊ  ㄍㄨㄛˇ' }
      ],
      strokes: [
        [{x: 30, y: 25}, {x: 70, y: 25}],
        [{x: 50, y: 25}, {x: 50, y: 55}],
        [{x: 30, y: 55}, {x: 50, y: 55}, {x: 50, y: 80}, {x: 75, y: 80}]
      ]
    },
    {
      char: 'ㄋ',
      category: '聲母',
      sound: 'ㄋ',
      strokeCount: 2,
      rhyme: 'ㄋ ㄋ ㄋ，牛奶香又純。',
      words: [
        { name: '牛奶', emoji: '🥛', pinyin: 'ㄋㄧㄡˊ  ㄋㄞˇ' },
        { name: '小鳥', emoji: '🐦', pinyin: 'ㄋㄧㄠˇ  ㄦ' },
        { name: '檸檬', emoji: '🍋', pinyin: 'ㄋㄧㄥˊ  ㄇㄥˊ' }
      ],
      strokes: [
        [{x: 30, y: 25}, {x: 30, y: 80}],
        [{x: 30, y: 40}, {x: 70, y: 40}, {x: 70, y: 75}, {x: 40, y: 75}]
      ]
    },
    {
      char: 'ㄌ',
      category: '聲母',
      sound: 'ㄌ',
      strokeCount: 2,
      rhyme: 'ㄌ ㄌ ㄌ，車輪滾滾轉。',
      words: [
        { name: '輪子', emoji: '🛞', pinyin: 'ㄌㄨㄣˊ  ㄗ˙' },
        { name: '老虎', emoji: '🐯', pinyin: 'ㄌㄠˇ  ㄏㄨˇ' },
        { name: '老鷹', emoji: '🦅', pinyin: 'ㄌㄠˇ  ㄧㄥ' }
      ],
      strokes: [
        [{x: 30, y: 25}, {x: 65, y: 25}, {x: 40, y: 55}, {x: 70, y: 80}],
        [{x: 40, y: 55}, {x: 40, y: 80}]
      ]
    },
    {
      char: 'ㄍ',
      category: '聲母',
      sound: 'ㄍ',
      strokeCount: 2,
      rhyme: 'ㄍ ㄍ ㄍ，公雞喔喔啼。',
      words: [
        { name: '公雞', emoji: '🐓', pinyin: 'ㄍㄨㄥ  ㄐㄧ' },
        { name: '狗狗', emoji: '🐶', pinyin: 'ㄍㄡˇ  ㄍㄡˇ' },
        { name: '西瓜', emoji: '🍉', pinyin: 'ㄒㄧ  ㄍㄨㄚ' }
      ],
      strokes: [
        [{x: 30, y: 25}, {x: 70, y: 25}],
        [{x: 50, y: 25}, {x: 50, y: 80}, {x: 35, y: 70}]
      ]
    },
    {
      char: 'ㄎ',
      category: '聲母',
      sound: 'ㄎ',
      strokeCount: 2,
      rhyme: 'ㄎ ㄎ ㄎ，恐龍大步走。',
      words: [
        { name: '恐龍', emoji: '🦖', pinyin: 'ㄎㄨㄥˇ  ㄌㄨㄥˊ' },
        { name: '孔雀', emoji: '🦚', pinyin: 'ㄎㄨㄥˇ  ㄑㄩㄝˋ' },
        { name: '開花', emoji: '🌸', pinyin: 'ㄎㄞ  ㄏㄨㄚ' }
      ],
      strokes: [
        [{x: 30, y: 25}, {x: 70, y: 25}],
        [{x: 50, y: 25}, {x: 35, y: 55}, {x: 65, y: 55}, {x: 65, y: 80}]
      ]
    },
    {
      char: 'ㄏ',
      category: '聲母',
      sound: 'ㄏ',
      strokeCount: 2,
      rhyme: 'ㄏ ㄏ ㄏ，猴子愛吃桃。',
      words: [
        { name: '猴子', emoji: '🐒', pinyin: 'ㄏㄡˊ  ㄗ˙' },
        { name: '海豚', emoji: '🐬', pinyin: 'ㄏㄞˇ  ㄊㄨㄣˊ' },
        { name: '花朵', emoji: '🌺', pinyin: 'ㄏㄨㄚ  ㄉㄨㄛˇ' }
      ],
      strokes: [
        [{x: 30, y: 25}, {x: 70, y: 25}],
        [{x: 35, y: 25}, {x: 35, y: 80}]
      ]
    },
    {
      char: 'ㄐ',
      category: '聲母',
      sound: 'ㄐ',
      strokeCount: 3,
      rhyme: 'ㄐ ㄐ ㄐ，積木排整齊。',
      words: [
        { name: '積木', emoji: '🧱', pinyin: 'ㄐㄧ  ㄇㄨˋ' },
        { name: '機器人', emoji: '🤖', pinyin: 'ㄐㄧ  ㄑㄧˋ  ㄖㄣˊ' },
        { name: '金魚', emoji: '🐠', pinyin: 'ㄐㄧㄣ  ㄩˊ' }
      ],
      strokes: [
        [{x: 35, y: 25}, {x: 35, y: 80}],
        [{x: 35, y: 45}, {x: 65, y: 45}],
        [{x: 65, y: 25}, {x: 65, y: 80}]
      ]
    },
    {
      char: 'ㄑ',
      category: '聲母',
      sound: 'ㄑ',
      strokeCount: 1,
      rhyme: 'ㄑ ㄑ ㄑ，氣球升上天。',
      words: [
        { name: '氣球', emoji: '🎈', pinyin: 'ㄑㄧˋ  ㄑㄧㄡˊ' },
        { name: '企鵝', emoji: '🐧', pinyin: 'ㄑㄧˋ  ㄜˊ' },
        { name: '汽車', emoji: '🚗', pinyin: 'ㄑㄧˋ  ㄔㄜ' }
      ],
      strokes: [
        [{x: 65, y: 25}, {x: 35, y: 25}, {x: 35, y: 55}, {x: 65, y: 55}, {x: 65, y: 80}]
      ]
    },
    {
      char: 'ㄒ',
      category: '聲母',
      sound: 'ㄒ',
      strokeCount: 2,
      rhyme: 'ㄒ ㄒ ㄒ，西瓜多水分。',
      words: [
        { name: '西瓜', emoji: '🍉', pinyin: 'ㄒㄧ  ㄍㄨㄚ' },
        { name: '小貓', emoji: '🐱', pinyin: 'ㄒㄧㄠˇ  ㄇㄠ' },
        { name: '香蕉', emoji: '🍌', pinyin: 'ㄒㄧㄤ  ㄐㄧㄠ' }
      ],
      strokes: [
        [{x: 30, y: 35}, {x: 70, y: 75}],
        [{x: 70, y: 35}, {x: 30, y: 75}]
      ]
    },
    {
      char: 'ㄓ',
      category: '聲母',
      sound: 'ㄓ',
      strokeCount: 4,
      rhyme: 'ㄓ ㄓ ㄓ，蜘蛛結大網。',
      words: [
        { name: '蜘蛛', emoji: '🕷️', pinyin: 'ㄓ  ㄓㄨ' },
        { name: '種子', emoji: '🌱', pinyin: 'ㄓㄨㄥˇ  ㄗ˙' },
        { name: '珍珠', emoji: '🦪', pinyin: 'ㄓㄣ  ㄓㄨ' }
      ],
      strokes: [
        [{x: 35, y: 25}, {x: 35, y: 75}],
        [{x: 35, y: 30}, {x: 65, y: 30}],
        [{x: 50, y: 30}, {x: 50, y: 75}],
        [{x: 30, y: 75}, {x: 70, y: 75}]
      ]
    },
    {
      char: 'ㄔ',
      category: '聲母',
      sound: 'ㄔ',
      strokeCount: 3,
      rhyme: 'ㄔ ㄔ ㄔ，草莓香又甜。',
      words: [
        { name: '草莓', emoji: '🍓', pinyin: 'ㄔㄠˇ  ㄇㄟˊ' },
        { name: '城堡', emoji: '🏰', pinyin: 'ㄔㄥˊ  ㄅㄠˇ' },
        { name: '長頸鹿', emoji: '🦒', pinyin: 'ㄔㄤˊ  ㄐㄧㄥˇ  ㄌㄨˋ' }
      ],
      strokes: [
        [{x: 45, y: 25}, {x: 30, y: 50}],
        [{x: 30, y: 50}, {x: 30, y: 80}],
        [{x: 45, y: 40}, {x: 65, y: 40}, {x: 65, y: 80}]
      ]
    },
    {
      char: 'ㄕ',
      category: '聲母',
      sound: 'ㄕ',
      strokeCount: 3,
      rhyme: 'ㄕ ㄕ ㄕ，獅子萬獸王。',
      words: [
        { name: '獅子', emoji: '🦁', pinyin: 'ㄕ  ㄗ˙' },
        { name: '書本', emoji: '📖', pinyin: 'ㄕㄨ  ㄅㄣˇ' },
        { name: '樹木', emoji: '🌳', pinyin: 'ㄕㄨˋ  ㄇㄨˋ' }
      ],
      strokes: [
        [{x: 35, y: 25}, {x: 65, y: 25}, {x: 65, y: 55}, {x: 35, y: 55}],
        [{x: 35, y: 25}, {x: 35, y: 80}],
        [{x: 35, y: 75}, {x: 70, y: 75}]
      ]
    },
    {
      char: 'ㄖ',
      category: '聲母',
      sound: 'ㄖ',
      strokeCount: 4,
      rhyme: 'ㄖ ㄖ ㄖ，日曆數日子。',
      words: [
        { name: '日曆', emoji: '📅', pinyin: 'ㄖˋ  ㄌㄧˋ' },
        { name: '彩虹', emoji: '🌈', pinyin: 'ㄘㄞˇ  ㄏㄨㄥˊ' },
        { name: '熱鬧', emoji: '🎉', pinyin: 'ㄖㄜˋ  ㄋㄠˋ' }
      ],
      strokes: [
        [{x: 35, y: 25}, {x: 35, y: 80}],
        [{x: 35, y: 25}, {x: 65, y: 25}, {x: 65, y: 80}],
        [{x: 35, y: 52}, {x: 65, y: 52}],
        [{x: 35, y: 80}, {x: 65, y: 80}]
      ]
    },
    {
      char: 'ㄗ',
      category: '聲母',
      sound: 'ㄗ',
      strokeCount: 2,
      rhyme: 'ㄗ ㄗ ㄗ，棕熊愛吃蜜。',
      words: [
        { name: '棕熊', emoji: '🐻', pinyin: 'ㄗㄨㄥ  ㄒㄩㄥˊ' },
        { name: '自行車', emoji: '🚲', pinyin: 'ㄗˋ  ㄒㄧㄥˊ  ㄔㄜ' },
        { name: '紫葡萄', emoji: '🍇', pinyin: 'ㄗˇ  ㄆㄨˊ  ㄊㄠˊ' }
      ],
      strokes: [
        [{x: 35, y: 30}, {x: 65, y: 30}, {x: 38, y: 70}, {x: 70, y: 70}],
        [{x: 50, y: 30}, {x: 50, y: 65}]
      ]
    },
    {
      char: 'ㄘ',
      category: '聲母',
      sound: 'ㄘ',
      strokeCount: 2,
      rhyme: 'ㄘ ㄘ ㄘ，草地綠油油。',
      words: [
        { name: '草地', emoji: '🌱', pinyin: 'ㄘㄠˇ  ㄉㄧˋ' },
        { name: '彩色筆', emoji: '🖍️', pinyin: 'ㄘㄞˇ  ㄙㄜˋ  ㄅㄧˇ' },
        { name: '刺蝟', emoji: '🦔', pinyin: 'ㄘˋ  ㄨㄟˋ' }
      ],
      strokes: [
        [{x: 35, y: 30}, {x: 35, y: 75}],
        [{x: 45, y: 30}, {x: 65, y: 30}, {x: 45, y: 65}, {x: 70, y: 65}]
      ]
    },
    {
      char: 'ㄙ',
      category: '聲母',
      sound: 'ㄙ',
      strokeCount: 2,
      rhyme: 'ㄙ ㄙ ㄙ，松鼠愛松果。',
      words: [
        { name: '松鼠', emoji: '🐿️', pinyin: 'ㄙㄨㄥ  ㄕㄨˇ' },
        { name: '三輪車', emoji: '🛺', pinyin: 'ㄙㄢ  ㄌㄨㄣˊ  ㄔㄜ' },
        { name: '森林', emoji: '🌲', pinyin: 'ㄙㄣ  ㄌㄧㄣˊ' }
      ],
      strokes: [
        [{x: 50, y: 25}, {x: 35, y: 65}, {x: 65, y: 65}],
        [{x: 55, y: 55}, {x: 45, y: 80}]
      ]
    },
    // 介音
    {
      char: 'ㄧ',
      category: '介音',
      sound: 'ㄧ',
      strokeCount: 1,
      rhyme: 'ㄧ ㄧ ㄧ，衣服穿暖和。',
      words: [
        { name: '衣服', emoji: '👕', pinyin: 'ㄧ  ㄈㄨˊ' },
        { name: '雨傘', emoji: '☂️', pinyin: 'ㄧˇ  ㄙㄢˇ' },
        { name: '椅子', emoji: '🪑', pinyin: 'ㄧˇ  ㄗ˙' }
      ],
      strokes: [
        [{x: 25, y: 50}, {x: 75, y: 50}]
      ]
    },
    {
      char: 'ㄨ',
      category: '介音',
      sound: 'ㄨ',
      strokeCount: 2,
      rhyme: 'ㄨ ㄨ ㄨ，小豬胖嘟嘟。',
      words: [
        { name: '小豬', emoji: '🐷', pinyin: 'ㄒㄧㄠˇ  ㄓㄨ' },
        { name: '烏龜', emoji: '🐢', pinyin: 'ㄨ  ㄍㄨㄟ' },
        { name: '娃娃', emoji: '🪆', pinyin: 'ㄨㄚˊ  ㄨㄚ˙' }
      ],
      strokes: [
        [{x: 30, y: 30}, {x: 70, y: 30}],
        [{x: 40, y: 30}, {x: 40, y: 75}, {x: 65, y: 75}, {x: 65, y: 30}]
      ]
    },
    {
      char: 'ㄩ',
      category: '介音',
      sound: 'ㄩ',
      strokeCount: 2,
      rhyme: 'ㄩ ㄩ ㄩ，金魚游水中。',
      words: [
        { name: '小魚', emoji: '🐟', pinyin: 'ㄒㄧㄠˇ  ㄩˊ' },
        { name: '雨衣', emoji: '🧥', pinyin: 'ㄩˇ  ㄧ' },
        { name: '月亮', emoji: '🌙', pinyin: 'ㄩㄝˋ  ㄌㄧㄤˋ' }
      ],
      strokes: [
        [{x: 30, y: 30}, {x: 30, y: 75}, {x: 70, y: 75}],
        [{x: 70, y: 30}, {x: 70, y: 75}]
      ]
    },
    // 韻母
    {
      char: 'ㄚ',
      category: '韻母',
      sound: 'ㄚ',
      strokeCount: 3,
      rhyme: 'ㄚ ㄚ ㄚ，小鴨嘎嘎叫。',
      words: [
        { name: '小鴨', emoji: '🦆', pinyin: 'ㄒㄧㄠˇ  ㄧㄚ' },
        { name: '喇叭', emoji: '🎺', pinyin: 'ㄌㄚˇ  ㄅㄚ' },
        { name: '牙齒', emoji: '🦷', pinyin: 'ㄧㄚˊ  ㄔˇ' }
      ],
      strokes: [
        [{x: 35, y: 25}, {x: 35, y: 80}],
        [{x: 35, y: 40}, {x: 65, y: 40}],
        [{x: 65, y: 25}, {x: 65, y: 80}]
      ]
    },
    {
      char: 'ㄛ',
      category: '韻母',
      sound: 'ㄛ',
      strokeCount: 2,
      rhyme: 'ㄛ ㄛ ㄛ，荷花水上開。',
      words: [
        { name: '荷花', emoji: '🪷', pinyin: 'ㄏㄜˊ  ㄏㄨㄚ' },
        { name: '小窩', emoji: '🛖', pinyin: 'ㄒㄧㄠˇ  ㄨㄛ' },
        { name: '公雞啼', emoji: '🐓', pinyin: 'ㄍㄨㄥ  ㄐㄧ  ㄊㄧˊ' }
      ],
      strokes: [
        [{x: 40, y: 30}, {x: 40, y: 75}],
        [{x: 40, y: 30}, {x: 65, y: 30}, {x: 65, y: 75}, {x: 40, y: 75}]
      ]
    },
    {
      char: 'ㄜ',
      category: '韻母',
      sound: 'ㄜ',
      strokeCount: 2,
      rhyme: 'ㄜ ㄜ ㄜ，白鵝伸脖子。',
      words: [
        { name: '白鵝', emoji: '🦢', pinyin: 'ㄅㄞˊ  ㄜˊ' },
        { name: '天鵝', emoji: '🪿', pinyin: 'ㄊㄧㄢ  ㄜˊ' },
        { name: '飛蛾', emoji: '🦋', pinyin: 'ㄈㄟ  ㄜˊ' }
      ],
      strokes: [
        [{x: 40, y: 30}, {x: 40, y: 75}],
        [{x: 40, y: 40}, {x: 65, y: 40}, {x: 65, y: 75}]
      ]
    },
    {
      char: 'ㄝ',
      category: '韻母',
      sound: 'ㄝ',
      strokeCount: 2,
      rhyme: 'ㄝ ㄝ ㄝ，楓葉紅通通。',
      words: [
        { name: '楓葉', emoji: '🍁', pinyin: 'ㄈㄥ  ㄧㄝˋ' },
        { name: '小鹿', emoji: '🦌', pinyin: 'ㄒㄧㄠˇ  ㄌㄨˋ' },
        { name: '椰子', emoji: '🥥', pinyin: 'ㄧㄝ  ㄗ˙' }
      ],
      strokes: [
        [{x: 35, y: 30}, {x: 35, y: 75}],
        [{x: 35, y: 45}, {x: 65, y: 45}, {x: 65, y: 75}]
      ]
    },
    {
      char: 'ㄞ',
      category: '韻母',
      sound: 'ㄞ',
      strokeCount: 3,
      rhyme: 'ㄞ ㄞ ㄞ，愛心暖洋洋。',
      words: [
        { name: '愛心', emoji: '❤️', pinyin: 'ㄞˋ  ㄒㄧㄣ' },
        { name: '白兔', emoji: '🐇', pinyin: 'ㄅㄞˊ  ㄊㄨˋ' },
        { name: '海豚', emoji: '🐬', pinyin: 'ㄏㄞˇ  ㄊㄨㄣˊ' }
      ],
      strokes: [
        [{x: 35, y: 25}, {x: 65, y: 25}],
        [{x: 35, y: 45}, {x: 65, y: 45}],
        [{x: 50, y: 45}, {x: 50, y: 80}]
      ]
    },
    {
      char: 'ㄟ',
      category: '韻母',
      sound: 'ㄟ',
      strokeCount: 1,
      rhyme: 'ㄟ ㄟ ㄟ，黑熊力氣大。',
      words: [
        { name: '黑熊', emoji: '🐻‍❄️', pinyin: 'ㄏㄟ  ㄒㄩㄥˊ' },
        { name: '水杯', emoji: '🥛', pinyin: 'ㄕㄨㄟˇ  ㄅㄟ' },
        { name: '雷雨', emoji: '⛈️', pinyin: 'ㄌㄟˊ  ㄩˇ' }
      ],
      strokes: [
        [{x: 35, y: 35}, {x: 50, y: 35}, {x: 40, y: 65}, {x: 65, y: 65}]
      ]
    },
    {
      char: 'ㄠ',
      category: '韻母',
      sound: 'ㄠ',
      strokeCount: 3,
      rhyme: 'ㄠ ㄠ ㄠ，袋鼠蹦蹦跳。',
      words: [
        { name: '袋鼠', emoji: '🦘', pinyin: 'ㄉㄞˋ  ㄕㄨˇ' },
        { name: '城堡', emoji: '🏰', pinyin: 'ㄔㄥˊ  ㄅㄠˇ' },
        { name: '小貓', emoji: '🐱', pinyin: 'ㄒㄧㄠˇ  ㄇㄠ' }
      ],
      strokes: [
        [{x: 50, y: 25}, {x: 35, y: 45}, {x: 55, y: 45}],
        [{x: 45, y: 45}, {x: 35, y: 70}, {x: 65, y: 70}],
        [{x: 50, y: 70}, {x: 50, y: 85}]
      ]
    },
    {
      char: 'ㄡ',
      category: '韻母',
      sound: 'ㄡ',
      strokeCount: 2,
      rhyme: 'ㄡ ㄡ ㄡ，海鷗海中飛。',
      words: [
        { name: '海鷗', emoji: '🕊️', pinyin: 'ㄏㄞˇ  ㄡ' },
        { name: '小猴', emoji: '🐒', pinyin: 'ㄒㄧㄠˇ  ㄏㄡˊ' },
        { name: '手套', emoji: '🧤', pinyin: 'ㄕㄡˇ  ㄊㄠˋ' }
      ],
      strokes: [
        [{x: 35, y: 30}, {x: 65, y: 30}],
        [{x: 55, y: 30}, {x: 35, y: 75}, {x: 65, y: 75}]
      ]
    },
    {
      char: 'ㄢ',
      category: '韻母',
      sound: 'ㄢ',
      strokeCount: 2,
      rhyme: 'ㄢ ㄢ ㄢ，南瓜甜又甜。',
      words: [
        { name: '南瓜', emoji: '🎃', pinyin: 'ㄋㄢˊ  ㄍㄨㄚ' },
        { name: '高山', emoji: '⛰️', pinyin: 'ㄍㄠ  ㄕㄢ' },
        { name: '斑馬', emoji: '🦓', pinyin: 'ㄅㄢ  ㄇㄚˇ' }
      ],
      strokes: [
        [{x: 35, y: 30}, {x: 35, y: 75}],
        [{x: 45, y: 30}, {x: 65, y: 30}, {x: 55, y: 75}]
      ]
    },
    {
      char: 'ㄣ',
      category: '韻母',
      sound: 'ㄣ',
      strokeCount: 1,
      rhyme: 'ㄣ ㄣ ㄣ，森林空氣好。',
      words: [
        { name: '森林', emoji: '🌲', pinyin: 'ㄙㄣ  ㄌㄧㄣˊ' },
        { name: '春天', emoji: '🌸', pinyin: 'ㄔㄨㄣ  ㄊㄧㄢ' },
        { name: '音符', emoji: '🎵', pinyin: 'ㄧㄣ  ㄈㄨˊ' }
      ],
      strokes: [
        [{x: 40, y: 30}, {x: 60, y: 30}, {x: 45, y: 75}, {x: 65, y: 75}]
      ]
    },
    {
      char: 'ㄤ',
      category: '韻母',
      sound: 'ㄤ',
      strokeCount: 3,
      rhyme: 'ㄤ ㄤ ㄤ，太陽照亮光。',
      words: [
        { name: '太陽', emoji: '☀️', pinyin: 'ㄊㄞˋ  ㄧㄤˊ' },
        { name: '大象', emoji: '🐘', pinyin: 'ㄉㄚˋ  ㄒㄧㄤˋ' },
        { name: '香蕉', emoji: '🍌', pinyin: 'ㄒㄧㄤ  ㄐㄧㄠ' }
      ],
      strokes: [
        [{x: 35, y: 30}, {x: 65, y: 30}],
        [{x: 35, y: 50}, {x: 65, y: 50}],
        [{x: 45, y: 30}, {x: 45, y: 75}]
      ]
    },
    {
      char: 'ㄥ',
      category: '韻母',
      sound: 'ㄥ',
      strokeCount: 1,
      rhyme: 'ㄥ ㄥ ㄥ，小蜜蜂嗡嗡。',
      words: [
        { name: '蜜蜂', emoji: '🐝', pinyin: 'ㄇㄧˋ  ㄈㄥ' },
        { name: '星星', emoji: '⭐', pinyin: 'ㄒㄧㄥ  ㄒㄧㄥ' },
        { name: '小熊', emoji: '🧸', pinyin: 'ㄒㄧㄠˇ  ㄒㄩㄥˊ' }
      ],
      strokes: [
        [{x: 35, y: 35}, {x: 65, y: 35}, {x: 35, y: 75}, {x: 65, y: 75}]
      ]
    },
    {
      char: 'ㄦ',
      category: '韻母',
      sound: 'ㄦ',
      strokeCount: 2,
      rhyme: 'ㄦ ㄦ ㄦ，耳朵聽聲音。',
      words: [
        { name: '耳朵', emoji: '👂', pinyin: 'ㄦˇ  ㄉㄨㄛ˙' },
        { name: '兒歌', emoji: '🎶', pinyin: 'ㄦˊ  ㄍㄜ' },
        { name: '小鳥兒', emoji: '🐤', pinyin: 'ㄒㄧㄠˇ  ㄋㄧㄠˇ  ㄦ' }
      ],
      strokes: [
        [{x: 40, y: 30}, {x: 40, y: 75}],
        [{x: 60, y: 30}, {x: 60, y: 75}, {x: 70, y: 65}]
      ]
    }
  ],

  // 5 個聲調
  tones: [
    { name: '一聲 (陰平)', symbol: '—', mark: '', desc: '聲音平平的，像小火車平平開 (例如：ㄇㄚ 媽)' },
    { name: '二聲 (陽平)', symbol: 'ˊ', mark: 'ˊ', desc: '聲音往上揚，像小火車爬小坡 (例如：ㄇㄚˊ 麻)' },
    { name: '三聲 (上聲)', symbol: 'ˇ', mark: 'ˇ', desc: '聲音先降再升拐個彎 (例如：ㄇㄚˇ 馬)' },
    { name: '四聲 (去聲)', symbol: 'ˋ', mark: 'ˋ', desc: '聲音有力向下掉 (例如：ㄇㄚˋ 罵)' },
    { name: '輕聲', symbol: '˙', mark: '˙', desc: '聲音輕快又短促 (例如：˙ㄇㄚ 嗎)' }
  ],

  // 互動拼音遊戲題庫 (聲母+韻母+聲調 = 3D 物品)
  blendingQuizzes: [
    {
      targetWord: '白兔',
      targetEmoji: '🐰',
      questionAudio: '請拼出：小小白兔的「兔 ㄊㄨˋ」！',
      initial: 'ㄊ',
      final: 'ㄨ',
      tone: 'ˋ',
      pinyinFull: 'ㄊㄨˋ',
      initialOptions: ['ㄊ', 'ㄉ', 'ㄋ'],
      finalOptions: ['ㄨ', 'ㄧ', 'ㄩ'],
      toneOptions: ['ˊ', 'ˇ', 'ˋ']
    },
    {
      targetWord: '小貓',
      targetEmoji: '🐱',
      questionAudio: '請拼出：可愛小貓的「貓 ㄇㄠ」！',
      initial: 'ㄇ',
      final: 'ㄠ',
      tone: '',
      pinyinFull: 'ㄇㄠ',
      initialOptions: ['ㄇ', 'ㄅ', 'ㄆ'],
      finalOptions: ['ㄠ', 'ㄡ', 'ㄢ'],
      toneOptions: ['—', 'ˊ', 'ˇ']
    },
    {
      targetWord: '蘋果',
      targetEmoji: '🍎',
      questionAudio: '請拼出：紅紅蘋果的「果 ㄍㄨㄛˇ」！',
      initial: 'ㄍ',
      final: 'ㄨㄛ',
      tone: 'ˇ',
      pinyinFull: 'ㄍㄨㄛˇ',
      initialOptions: ['ㄍ', 'ㄎ', 'ㄏ'],
      finalOptions: ['ㄨㄛ', 'ㄚ', 'ㄛ'],
      toneOptions: ['ˊ', 'ˇ', 'ˋ']
    },
    {
      targetWord: '西瓜',
      targetEmoji: '🍉',
      questionAudio: '請拼出：甜甜西瓜的「西 ㄒㄧ」！',
      initial: 'ㄒ',
      final: 'ㄧ',
      tone: '',
      pinyinFull: 'ㄒㄧ',
      initialOptions: ['ㄒ', 'ㄐ', 'ㄑ'],
      finalOptions: ['ㄧ', 'ㄨ', 'ㄚ'],
      toneOptions: ['—', 'ˊ', 'ˋ']
    },
    {
      targetWord: '飛機',
      targetEmoji: '✈️',
      questionAudio: '請拼出：高高飛機的「飛 ㄈㄟ」！',
      initial: 'ㄈ',
      final: 'ㄟ',
      tone: '',
      pinyinFull: 'ㄈㄟ',
      initialOptions: ['ㄈ', 'ㄅ', 'ㄆ'],
      finalOptions: ['ㄟ', 'ㄞ', 'ㄠ'],
      toneOptions: ['—', 'ˊ', 'ˇ']
    },
    {
      targetWord: '小狗',
      targetEmoji: '🐶',
      questionAudio: '請拼出：汪汪小狗的「狗 ㄍㄡˇ」！',
      initial: 'ㄍ',
      final: 'ㄡ',
      tone: 'ˇ',
      pinyinFull: 'ㄍㄡˇ',
      initialOptions: ['ㄍ', 'ㄎ', 'ㄏ'],
      finalOptions: ['ㄡ', 'ㄠ', 'ㄤ'],
      toneOptions: ['ˊ', 'ˇ', 'ˋ']
    },
    {
      targetWord: '小馬',
      targetEmoji: '🐴',
      questionAudio: '請拼出：跑得快的小馬「馬 ㄇㄚˇ」！',
      initial: 'ㄇ',
      final: 'ㄚ',
      tone: 'ˇ',
      pinyinFull: 'ㄇㄚˇ',
      initialOptions: ['ㄇ', 'ㄅ', 'ㄆ'],
      finalOptions: ['ㄚ', 'ㄛ', 'ㄜ'],
      toneOptions: ['—', 'ˇ', 'ˋ']
    },
    {
      targetWord: '貓咪',
      targetEmoji: '🐱',
      questionAudio: '請拼出：喵喵叫的貓咪「貓 ㄇㄠ」！',
      initial: 'ㄇ',
      final: 'ㄠ',
      tone: '',
      pinyinFull: 'ㄇㄠ',
      initialOptions: ['ㄇ', 'ㄋ', 'ㄌ'],
      finalOptions: ['ㄠ', 'ㄡ', 'ㄢ'],
      toneOptions: ['—', 'ˊ', 'ˇ']
    },
    {
      targetWord: '白兔',
      targetEmoji: '🐰',
      questionAudio: '請拼出：蹦蹦跳的白兔「兔 ㄊㄨˋ」！',
      initial: 'ㄊ',
      final: 'ㄨ',
      tone: 'ˋ',
      pinyinFull: 'ㄊㄨˋ',
      initialOptions: ['ㄊ', 'ㄉ', 'ㄋ'],
      finalOptions: ['ㄨ', 'ㄧ', 'ㄩ'],
      toneOptions: ['—', 'ˇ', 'ˋ']
    },
    {
      targetWord: '花朵',
      targetEmoji: '🌸',
      questionAudio: '請拼出：香香花朵的「花 ㄏㄨㄚ」！',
      initial: 'ㄏ',
      final: 'ㄨㄚ',
      tone: '',
      pinyinFull: 'ㄏㄨㄚ',
      initialOptions: ['ㄏ', 'ㄍ', 'ㄎ'],
      finalOptions: ['ㄨㄚ', 'ㄚ', 'ㄨㄛ'],
      toneOptions: ['—', 'ˊ', 'ˋ']
    }
  ],

  // 4. 聲調雲霄飛車軌道資料 (5種聲調高低視覺軌道與例詞)
  toneCoasters: [
    {
      id: 1,
      mark: '—',
      displayMark: '一聲（平）',
      color: '#ff6b81',
      svgPath: 'M 20 55 L 280 55',
      tip: '一聲高高平平走，就像火車開在平平的軌道上！',
      examples: [
        { word: '媽咪', pinyin: 'ㄇㄚ', emoji: '👩', base: 'ㄇㄚ' },
        { word: '烏龜', pinyin: 'ㄨ', emoji: '🐢', base: 'ㄨ' },
        { word: '西瓜', pinyin: 'ㄒㄧ', emoji: '🍉', base: 'ㄒㄧ' }
      ]
    },
    {
      id: 2,
      mark: 'ˊ',
      displayMark: '二聲（揚）',
      color: '#ffa502',
      svgPath: 'M 20 110 Q 150 90 280 30',
      tip: '二聲從下往上爬，就像坐雲霄飛車往上衝喔！',
      examples: [
        { word: '白雲', pinyin: 'ㄅㄞˊ', emoji: '☁️', base: 'ㄅㄞ' },
        { word: '蘋果', pinyin: 'ㄆㄧㄥˊ', emoji: '🍎', base: 'ㄆㄧㄥ' },
        { word: '小魚', pinyin: 'ㄩˊ', emoji: '🐟', base: 'ㄩ' }
      ]
    },
    {
      id: 3,
      mark: 'ˇ',
      displayMark: '三聲（拐彎）',
      color: '#2ed573',
      svgPath: 'M 20 65 Q 140 135 280 45',
      tip: '三聲先往下溜再往上翹，像個笑咪咪的打勾山谷！',
      examples: [
        { word: '小馬', pinyin: 'ㄇㄚˇ', emoji: '🐴', base: 'ㄇㄚ' },
        { word: '小狗', pinyin: 'ㄍㄡˇ', emoji: '🐶', base: 'ㄍㄡ' },
        { word: '雨傘', pinyin: 'ㄩˇ', emoji: '☂️', base: 'ㄩ' }
      ]
    },
    {
      id: 4,
      mark: 'ˋ',
      displayMark: '四聲（降）',
      color: '#1e90ff',
      svgPath: 'M 20 28 Q 150 65 280 118',
      tip: '四聲從山頂溜滑梯咻一下衝下來，聲音好有力！',
      examples: [
        { word: '大象', pinyin: 'ㄉㄚˋ', emoji: '🐘', base: 'ㄉㄚ' },
        { word: '白兔', pinyin: 'ㄊㄨˋ', emoji: '🐰', base: 'ㄊㄨ' },
        { word: '爸爸', pinyin: 'ㄅㄚˋ', emoji: '👨', base: 'ㄅㄚ' }
      ]
    },
    {
      id: 5,
      mark: '˙',
      displayMark: '輕聲（小點）',
      color: '#a55eea',
      svgPath: 'M 20 82 Q 150 65 280 82',
      tip: '輕聲就像小雨滴輕輕點一下，短短柔柔的喔！',
      examples: [
        { word: '媽媽', pinyin: '˙ㄇㄚ', emoji: '💕', base: 'ㄇㄚ' },
        { word: '椅子', pinyin: '˙ㄗ', emoji: '🪑', base: 'ㄗ' },
        { word: '鼻子', pinyin: '˙ㄗ', emoji: '👃', base: 'ㄗ' }
      ]
    }
  ],

  // 5. 雙胞胎比一比 (大班易混淆注音對比組)
  confusablePairs: [
    {
      id: 'bp',
      level: 'basic',
      a: { char: 'ㄅ', word: '芭樂', emoji: '🍐', tip: '嘴巴閉起來輕輕爆開，沒有吹氣喔！' },
      b: { char: 'ㄆ', word: '蘋果', emoji: '🍎', tip: '嘴巴張開用力吹出一口氣，像吹泡泡！' }
    },
    {
      id: 'dt',
      level: 'basic',
      a: { char: 'ㄉ', word: '大象', emoji: '🐘', tip: '舌尖輕輕頂牙齒後面，不送氣的 ㄉ！' },
      b: { char: 'ㄊ', word: '兔子', emoji: '🐰', tip: '舌尖彈開用力送氣，像小兔子跳跳 ㄊ！' }
    },
    {
      id: 'gk',
      level: 'basic',
      a: { char: 'ㄍ', word: '鴿子', emoji: '🕊️', tip: '喉嚨輕輕發音的 ㄍ，鴿子咕咕叫！' },
      b: { char: 'ㄎ', word: '蝌蚪', emoji: '🐸', tip: '用力呵一口氣的 ㄎ，像笑聲呵呵呵！' }
    },
    {
      id: 'oe',
      level: 'basic',
      a: { char: 'ㄛ', word: '公雞喔喔', emoji: '🐓', tip: '嘴巴要縮成圓圓的小圈圈喔！' },
      b: { char: 'ㄜ', word: '天鵝', emoji: '🦢', tip: '嘴巴扁扁微微笑，像天鵝伸長脖子！' }
    },
    {
      id: 'nl',
      level: 'basic',
      a: { char: 'ㄋ', word: '牛奶', emoji: '🥛', tip: '聲音從鼻子嗡嗡出來，摸摸鼻子會震動！' },
      b: { char: 'ㄌ', word: '獅子', emoji: '🦁', tip: '舌尖輕彈一下，聲音從嘴巴兩邊溜出來！' }
    },
    {
      id: 'zzh',
      level: 'advanced',
      a: { char: 'ㄗ', word: '草莓籽', emoji: '🍓', tip: '舌頭平平的靠在牙齒後面，不捲舌喔！' },
      b: { char: 'ㄓ', word: '蜘蛛', emoji: '🕷️', tip: '舌尖要捲起來翹高高，像小山坡！' }
    },
    {
      id: 'cch',
      level: 'advanced',
      a: { char: 'ㄘ', word: '刺蝟', emoji: '🦔', tip: '平舌輕輕吹氣，嘶嘶的 ㄘ！' },
      b: { char: 'ㄔ', word: '吃飯', emoji: '🍚', tip: '舌頭捲高高用力吹氣，吃飯的 ㄔ！' }
    },
    {
      id: 'ssh',
      level: 'advanced',
      a: { char: 'ㄙ', word: '蠶絲', emoji: '🐛', tip: '微笑露出牙齒平平吹氣的 ㄙ！' },
      b: { char: 'ㄕ', word: '獅子', emoji: '🦁', tip: '舌尖捲起來發出噓聲的 ㄕ！' }
    },
    {
      id: 'anang',
      level: 'advanced',
      a: { char: 'ㄢ', word: '安全帽', emoji: '⛑️', tip: '收尾時舌尖要頂住上排牙齒後面！' },
      b: { char: 'ㄤ', word: '太陽', emoji: '☀️', tip: '嘴巴張大，聲音從鼻子深處共鳴出來！' }
    },
    {
      id: 'eneng',
      level: 'advanced',
      a: { char: 'ㄣ', word: '恩愛', emoji: '❤️', tip: '舌尖向前頂住，短短輕輕的 ㄣ！' },
      b: { char: 'ㄥ', word: '蜜蜂', emoji: '🐝', tip: '舌根往後抬，像蜜蜂嗡嗡嗡的 ㄥ！' }
    }
  ]
};
