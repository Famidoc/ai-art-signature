export const FONT_CATEGORIES = {
  HANDWRITING: 'English Handwriting (英文手寫)',
  CALLIGRAPHY: 'Calligraphy & Cursive (古典西洋手繪體)',
  SERIF: 'Elegant Serif (典雅襯線體)',
  CHINESE: 'Chinese Calligraphy & Art (中文書法與藝術體)',
  SYSTEM: 'System Standard (系統標準體)'
};

export const FONTS = [
  // Western Handwriting / Signature
  { id: 'Great Vibes', name: 'Great Vibes (浪漫大器體)', family: "'Great Vibes', cursive", category: FONT_CATEGORIES.CALLIGRAPHY },
  { id: 'Alex Brush', name: 'Alex Brush (極致優雅簽名)', family: "'Alex Brush', cursive", category: FONT_CATEGORIES.CALLIGRAPHY },
  { id: 'Monsieur La Doulaise', name: 'Monsieur La Doulaise (古典花體)', family: "'Monsieur La Doulaise', cursive", category: FONT_CATEGORIES.CALLIGRAPHY },
  { id: 'Pinyon Script', name: 'Pinyon Script (尊貴宮廷筆觸)', family: "'Pinyon Script', cursive", category: FONT_CATEGORIES.CALLIGRAPHY },
  { id: 'Dancing Script', name: 'Dancing Script (活潑跳躍手寫)', family: "'Dancing Script', cursive", category: FONT_CATEGORIES.HANDWRITING },
  { id: 'Pacifico', name: 'Pacifico (復古美式隨筆)', family: "'Pacifico', cursive", category: FONT_CATEGORIES.HANDWRITING },
  { id: 'Satisfy', name: 'Satisfy (流暢水彩感簽名)', family: "'Satisfy', cursive", category: FONT_CATEGORIES.HANDWRITING },
  { id: 'Caveat', name: 'Caveat (親切自然手繪)', family: "'Caveat', cursive", category: FONT_CATEGORIES.HANDWRITING },
  { id: 'Sacramento', name: 'Sacramento (細緻線條簽名)', family: "'Sacramento', cursive", category: FONT_CATEGORIES.HANDWRITING },

  // Western Serif / Luxury
  { id: 'Cinzel', name: 'Cinzel (奢華雕刻古典)', family: "'Cinzel', serif", category: FONT_CATEGORIES.SERIF },
  { id: 'Playfair Display', name: 'Playfair Display (時尚雜誌襯線)', family: "'Playfair Display', serif", category: FONT_CATEGORIES.SERIF },

  // Chinese Calligraphy / Art
  { id: 'Ma Shan Zheng', name: 'Ma Shan Zheng (馬善政毛筆行書)', family: "'Ma Shan Zheng', cursive", category: FONT_CATEGORIES.CHINESE },
  { id: 'Liu Jian Mao Cao', name: 'Liu Jian Mao Cao (劉建毛草狂草)', family: "'Liu Jian Mao Cao', cursive", category: FONT_CATEGORIES.CHINESE },
  { id: 'ZCOOL XiaoWei', name: 'ZCOOL XiaoWei (站酷小薇體)', family: "'ZCOOL XiaoWei', serif", category: FONT_CATEGORIES.CHINESE },
  { id: 'ZCOOL QingKe HuangYou', name: 'ZCOOL QingKe HuangYou (站酷慶科黃油體)', family: "'ZCOOL QingKe HuangYou', sans-serif", category: FONT_CATEGORIES.CHINESE },
  { id: 'Noto Serif TC', name: 'Noto Serif TC (思源宋體尊榮感)', family: "'Noto Serif TC', serif", category: FONT_CATEGORIES.CHINESE },

  // System
  { id: 'Outfit', name: 'Outfit (現代極簡無襯線)', family: "'Outfit', sans-serif", category: FONT_CATEGORIES.SYSTEM },
  { id: 'Courier New', name: 'Courier New (復古打字機體)', family: "'Courier New', monospace", category: FONT_CATEGORIES.SYSTEM },
  { id: 'Georgia', name: 'Georgia (傳統經典宋體)', family: "'Georgia', serif", category: FONT_CATEGORIES.SYSTEM },
];

export const DEFAULT_SIGNATURE_CONFIG = {
  text: '© AI Artwork by Artist',
  fontFamily: "'Great Vibes', cursive",
  fontSize: 48,
  color: '#FFFFFF',
  opacity: 0.95,
  isBold: false,
  isItalic: false,
  letterSpacing: 2,
  
  // Stroke / Border
  strokeEnabled: true,
  strokeColor: '#000000',
  strokeWidth: 2.5,

  // Drop Shadow / Glow
  shadowEnabled: true,
  shadowColor: 'rgba(0, 0, 0, 0.75)',
  shadowBlur: 8,
  shadowOffsetX: 3,
  shadowOffsetY: 3,

  // Watermark Seal / Emblem mode option
  watermarkPrefix: '', // e.g. 'PROMPT DESIGN'
  
  // Position & Alignment
  alignPosition: 'BR', // TL, TC, TR, ML, MC, MR, BL, BC, BR
  paddingPercent: 4, // % offset from image boundary
  xPercent: 85, // Custom X coordinate % on image
  yPercent: 88, // Custom Y coordinate % on image
  rotationAngle: 0, // Degree -180 to 180
  
  // Auto-scale relative to original image size
  autoScaleWithResolution: true,
};
