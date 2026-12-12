// 도란도란 한자 마법섬 · Mobile/Tablet PWA (Kids EdTech UI v2)
let audioCtx = null;
function getAudioCtx() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  return audioCtx;
}

function playTone(freq, offset, dur, type = 'sine', gainVal = 0.14) {
  const ctx = getAudioCtx();
  if (!ctx || !state.soundEnabled) return;
  const now = ctx.currentTime + offset;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  g.gain.setValueAtTime(0.001, now);
  g.gain.exponentialRampToValueAtTime(gainVal, now + 0.02);
  g.gain.exponentialRampToValueAtTime(0.001, now + dur);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + dur + 0.02);
}

function playSfx(kind) {
  if (!state.soundEnabled) return;
  try {
    if (kind === 'pop') { playTone(520, 0, 0.09, 'sine', 0.13); playTone(760, 0.04, 0.1, 'triangle', 0.1); }
    else if (kind === 'sparkle') { [523, 659, 784, 1046].forEach((f, i) => playTone(f, i * 0.06, 0.22, 'triangle', 0.12)); }
    else if (kind === 'ding') { playTone(659, 0, 0.18, 'sine', 0.15); playTone(880, 0.11, 0.3, 'triangle', 0.15); }
    else if (kind === 'fanfare') { [523, 659, 784, 1046, 1318].forEach((f, i) => playTone(f, i * 0.09, 0.35, 'triangle', 0.14)); }
    else if (kind === 'chest') { [440, 554, 659, 880, 1108].forEach((f, i) => playTone(f, i * 0.07, 0.3, 'sine', 0.12)); }
  } catch {}
}

function triggerSparkleBurst(count = 22) {
  const emojis = ['⭐', '✨', '🌟', '🎉', '💫', '🌸'];
  const cx = window.innerWidth / 2;
  const cy = window.innerHeight * 0.42;
  for (let i = 0; i < count; i++) {
    const el = document.createElement('span');
    el.className = 'confetti-piece';
    el.textContent = emojis[i % emojis.length];
    el.style.left = `${cx + (Math.random() - 0.5) * 90}px`;
    el.style.top = `${cy + (Math.random() - 0.5) * 60}px`;
    el.style.fontSize = `${18 + Math.random() * 14}px`;
    el.style.setProperty('--tx', `${(Math.random() - 0.5) * 320}px`);
    el.style.setProperty('--ty', `${(Math.random() - 0.65) * 300}px`);
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1200);
  }
}

const STORAGE_KEY = 'solutoy_magic_island_pwa_v2';

const DRESSUP_ITEMS = {
  hats: [
    { id: 'none', name: '기본 Soli', icon: '🦉', unlockText: '기본', check: () => true },
    { id: 'scholar', name: '꼬마 선비 갓', icon: '🎓', unlockText: '1권 완료!', check: s => s.books.filter(b => b.completedCount > 0).length >= 1 },
    { id: 'wizard', name: '별빛 마법 모자', icon: '🧙‍♂️', unlockText: '2권 완료!', check: s => s.books.filter(b => b.completedCount > 0).length >= 2 },
    { id: 'crown', name: '황금 한자 왕관', icon: '👑', unlockText: '책 3권 완료!', check: s => s.books.filter(b => b.completedCount > 0).length >= 3 }
  ],
  accessories: [
    { id: 'none', name: '가볍게!', icon: '🌿', unlockText: '기본', check: () => true },
    { id: 'cape', name: '용기 망토', icon: '🦸', unlockText: '1권 완료!', check: s => s.books.filter(b => b.completedCount > 0).length >= 1 },
    { id: 'wand', name: '반짝 별 지팡이', icon: '✨', unlockText: '2권 완료!', check: s => s.books.filter(b => b.completedCount > 0).length >= 2 },
    { id: 'glasses', name: '똑똑이 별안경', icon: '👓', unlockText: '깜짝 복습 1번!', check: s => s.reversalSolved.length >= 1 }
  ]
};

const ELEMENT_STYLES = {
  fire:   { bg: 'linear-gradient(155deg,#ffedd5 0%,#fdba74 100%)', border: '#f97316', badge: '#c2410c', tag: '🔥 불꽃' },
  water:  { bg: 'linear-gradient(155deg,#e0f2fe 0%,#7dd3fc 100%)', border: '#0ea5e9', badge: '#0369a1', tag: '💧 물결' },
  nature: { bg: 'linear-gradient(155deg,#dcfce7 0%,#86efac 100%)', border: '#22c55e', badge: '#15803d', tag: '🌿 숲속' },
  earth:  { bg: 'linear-gradient(155deg,#fef3c7 0%,#fcd34d 100%)', border: '#d97706', badge: '#92400e', tag: '⛰️ 대지' },
  family: { bg: 'linear-gradient(155deg,#fce7f3 0%,#f9a8d4 100%)', border: '#ec4899', badge: '#be185d', tag: '💖 마음' },
  magic:  { bg: 'linear-gradient(155deg,#ede9fe 0%,#c4b5fd 100%)', border: '#8b5cf6', badge: '#5b21b6', tag: '✨ 별빛' }
};

const DEFAULT_BOOKS = [
  {
    id: 1, vol: 1, emoji: '☀️', title: '해와 달이 들려주는 자연 이야기', shortTitle: '해와 달 자연',
    registered: true, completedCount: 1, lastReadDate: '2주 전',
    summary: '해(日)와 달(月), 나무(木)와 물(水), 불(火)이 서로 힘을 합쳐 마을을 지켜낸 이야기입니다.',
    hanja: [
      { char: '日', hun: '날', eum: '일', elem: 'earth', meaning: '둥근 해 모양에서 태어난 글자', examples: ['일요일', '생일', '일기'], hintUsedBefore: false },
      { char: '月', hun: '달', eum: '월', elem: 'magic', meaning: '밤하늘 초승달 모양을 본뜬 글자', examples: ['월요일', '보름달', '세월'], hintUsedBefore: false },
      { char: '火', hun: '불', eum: '화', elem: 'fire', meaning: '활활 타오르는 불꽃 모양!', examples: ['화요일', '불꽃', '화산', '소화기'], hintUsedBefore: true },
      { char: '水', hun: '물', eum: '수', elem: 'water', meaning: '시냇물이 졸졸 흐르는 모양', examples: ['수요일', '수영', '생수'], hintUsedBefore: false },
      { char: '木', hun: '나무', eum: '목', elem: 'nature', meaning: '가지와 뿌리가 쭉 뻗은 나무 모양', examples: ['목요일', '나무', '목수'], hintUsedBefore: false }
    ],
    storyQuestion: '해와 달, 그리고 불·물·나무가 마을을 어떻게 도와줬지? 기억나는 걸 들려줘!',
    storyFollowUp: '오, 잘 기억했네! 만약 불이나 물이 없었다면 마을 사람들은 어땠을까?',
    keywords: ['해', '달', '불', '물', '나무', '마을', '도와', '지켜', '따뜻'],
    quizHanjaIndex: 2,
    roleReversalPrompt: '이번엔 네가 선생님이야! 솔이 쌤이 "불 화(火)" 모양을 깜빡했어. 선생님한테 알려줄래?',
    discussionCards: [
      { q: '해(日)·달(月)·불(火)·물(水)·나무(木) 중에 우리 집에 없으면 제일 불편한 건 뭘까?', tip: '아이가 고르면 "왜?"라고 물어보고, 부모님의 선택도 이유와 함께 들려주세요.' },
      { q: '불(火)이랑 안전하게 친구가 되려면 어떤 약속을 지켜야 할까?', tip: '아이 스스로 안전 규칙을 2가지쯤 말하게 기다려 주세요.' },
      { q: '달력에서 일·월·화·수·목 요일 한자를 같이 찾아볼까?', tip: '"내일은 무슨 요일이니까 어떤 한자일까?" 놀이로 이어가 보세요.' }
    ],
    parentNote: '요일 한자 찾기를 정말 좋아함!'
  },
  {
    id: 2, vol: 2, emoji: '⛰️', title: '산과 강을 건너는 꼬마 탐험대', shortTitle: '산과 강 탐험',
    registered: true, completedCount: 1, lastReadDate: '지난주',
    summary: '꼬마 탐험대가 산(山)을 오르고 시내(川)를 건너 돌(石)과 흙(土)을 지나 밭(田)에서 보물을 찾는 이야기입니다.',
    hanja: [
      { char: '山', hun: '뫼', eum: '산', elem: 'nature', meaning: '봉우리가 세 개 솟은 산 모양!', examples: ['등산', '화산', '산길'], hintUsedBefore: false },
      { char: '川', hun: '내', eum: '천', elem: 'water', meaning: '시냇물이 줄줄 흘러가는 모양', examples: ['하천', '청계천', '산천'], hintUsedBefore: true },
      { char: '土', hun: '흙', eum: '토', elem: 'earth', meaning: '땅 위로 새싹이 쏙 돋은 모양', examples: ['토요일', '황토', '국토'], hintUsedBefore: false },
      { char: '石', hun: '돌', eum: '석', elem: 'earth', meaning: '언덕 아래 단단한 바위 모양', examples: ['보석', '자석', '석기'], hintUsedBefore: false },
      { char: '田', hun: '밭', eum: '전', elem: 'nature', meaning: '네모 반듯하게 나눈 밭 모양', examples: ['논밭', '꽃밭', '전원'], hintUsedBefore: false }
    ],
    storyQuestion: '꼬마 탐험대가 모험하면서 어디 어디를 지나갔지? 제일 신기했던 장면을 말해 줘!',
    storyFollowUp: '우와, 진짜 잘 봤네! 밭(田)에서 찾은 보물은 왜 그렇게 소중했을까?',
    keywords: ['산', '강', '시내', '돌', '흙', '밭', '탐험', '보물', '건너'],
    quizHanjaIndex: 1,
    roleReversalPrompt: '이번엔 네가 선생님이야! "뫼 산(山)"이 왜 그렇게 생겼는지 솔이 쌤한테 설명해 줄래?',
    discussionCards: [
      { q: '네가 탐험대 대장이라면 산(山)과 시내(川) 중에 어디부터 모험하고 싶어?', tip: '"배낭에 딱 3개만 챙긴다면?" 하고 상상력을 넓혀주세요.' },
      { q: '흙(土)과 돌(石)은 만졌을 때 느낌이 어떻게 다를까?', tip: '놀이터 모래와 공원 돌멩이 기억을 떠올려 보게 해주세요.' },
      { q: '네가 밭(田)에서 찾고 싶은 나만의 보물은 뭐야?', tip: '아이의 귀여운 대답을 "이달의 명언"에 남겨두세요!' }
    ],
    parentNote: '산(山) 글자를 손가락 세 개로 따라 하며 신나함!'
  },
  {
    id: 3, vol: 3, emoji: '🏡', title: '우리 가족의 따뜻한 하루', shortTitle: '따뜻한 가족',
    registered: true, completedCount: 0, lastReadDate: null,
    summary: '비 오는 날 집(家) 안에서 아빠(父), 엄마(母), 형(兄), 동생(弟)이 서로 챙겨 주며 웃음꽃을 피우는 이야기입니다.',
    hanja: [
      { char: '父', hun: '아비', eum: '부', elem: 'family', meaning: '가족을 든든하게 지켜주는 아빠 모습', examples: ['부모', '조부', '부자'], hintUsedBefore: false },
      { char: '母', hun: '어미', eum: '모', elem: 'family', meaning: '아기를 따뜻하게 품에 안은 엄마 모습', examples: ['부모', '이모', '모정'], hintUsedBefore: false },
      { char: '兄', hun: '형', eum: '형', elem: 'magic', meaning: '동생에게 다정하게 말해주는 형 모습', examples: ['형제', '형님', '사형'], hintUsedBefore: false },
      { char: '弟', hun: '아우', eum: '제', elem: 'water', meaning: '형을 꼭 따라가는 귀여운 동생 모습', examples: ['형제', '제자', '자매'], hintUsedBefore: false },
      { char: '家', hun: '집', eum: '가', elem: 'earth', meaning: '지붕 아래 온 가족이 모여 사는 집!', examples: ['가족', '화가', '국가'], hintUsedBefore: false }
    ],
    storyQuestion: '비 오는 날 가족들이 집(家)에서 무엇을 하며 보냈어? 기억나는 걸 솔이 쌤한테 들려줘!',
    storyFollowUp: '정말 따뜻하다! 그 장면에서 너는 누구 마음이 제일 좋았어? 왜 그랬어?',
    keywords: ['가족', '아빠', '엄마', '형', '동생', '집', '비', '웃음', '도와', '따뜻'],
    quizHanjaIndex: 4,
    roleReversalPrompt: '이번엔 네가 선생님이야! "집 가(家)"가 들어가는 단어를 선생님한테 알려줄래?',
    discussionCards: [
      { q: '우리 집(家)에서 요즘 제일 웃겼거나 행복했던 순간이 언제였어?', tip: '부모님이 먼저 "엄마/아빠는 네가 ~할 때 제일 행복했어" 하고 시작해 보세요.' },
      { q: '오늘 가족을 위해 쓸 수 있는 내 작은 슈퍼파워(도움)는 뭘까?', tip: '작은 실천을 크게 칭찬해 주세요.' },
      { q: '비 오는 날 집에서 우리 가족만의 비밀 놀이를 만든다면?', tip: '아이 생각을 그대로 적어주면 자존감이 쑥쑥 자라요.' }
    ],
    parentNote: ''
  }
];

const DEFAULT_STATE = {
  childName: '지우', childAge: 8, soundEnabled: true, apiKey: '', voiceName: 'Aoede', stars: 165,
  equipped: { hat: 'wizard', accessory: 'wand' },
  books: DEFAULT_BOOKS,
  voiceCapsule: [
    { id: 'vc-1', bookVol: 1, bookTitle: '해와 달이 들려주는 자연 이야기', dateLabel: '2주 전 · 처음 날', transcript: '불이 무서웠어. 나무가 커졌어.', charCount: 16, hintsUsed: 2, usedReasonWord: false, audioDataUrl: null },
    { id: 'vc-2', bookVol: 2, bookTitle: '산과 강을 건너는 꼬마 탐험대', dateLabel: '지난주 · 쑥쑥 자란 나', transcript: '꼬마 탐험대가 산에 올라갔는데 왜냐하면 보물을 찾고 싶어서였어! 산 한자가 진짜 산 모양 같아서 신기했어.', charCount: 60, hintsUsed: 1, usedReasonWord: true, audioDataUrl: null }
  ],
  quotes: [{ id: 'q-1', bookTitle: '산과 강을 건너는 꼬마 탐험대', dateLabel: '지난주', text: '"산(山)은 내 손가락 세 개를 쫙 편 거랑 똑같이 생겼어!"' }],
  weeklyStats: [
    { label: '3주 전', avgChars: 11, soloRate: 45, reasons: 0 },
    { label: '2주 전', avgChars: 16, soloRate: 60, reasons: 1 },
    { label: '지난주', avgChars: 38, soloRate: 80, reasons: 3 },
    { label: '이번 주', avgChars: 46, soloRate: 90, reasons: 4 }
  ],
  reversalSolved: []
};

function loadState() {
  try { const r = localStorage.getItem(STORAGE_KEY); return r ? { ...structuredClone(DEFAULT_STATE), ...JSON.parse(r) } : structuredClone(DEFAULT_STATE); }
  catch { return structuredClone(DEFAULT_STATE); }
}
function saveState() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {} }

let state = loadState();
let kidTab = 'map';
let theaterBookId = null;
let theater = null;
let flippedCards = {};
let parentTab = 'report';
let parentSelectedBookId = 3;
let recognition = null, isListening = false, theaterRecorder = null, theaterStream = null, theaterChunks = [], theaterAutoStopTimer = null;
let mediaRecorder = null, recordedChunks = [], isRecordingOrb = false, orbTimerId = null, orbSeconds = 0, scannedPhotoData = null;
let currentTtsAudio = null, speechReqSeq = 0;
const ttsAudioCache = new Map();

function renderSoliOwl(mood = 'happy', size = 132, eq = state.equipped) {
  const anim = mood === 'celebrate' ? 'owl-celebrate' : mood === 'listening' ? 'owl-listen' : 'owl-float';
  const cape = eq.accessory === 'cape' ? `<path d="M36 92 Q14 136 22 162 Q65 150 90 156 Q115 150 158 162 Q166 136 144 92 Z" fill="#ef4444" stroke="#b91c1c" stroke-width="3"/><circle cx="90" cy="98" r="7" fill="#fbbf24" stroke="#b45309" stroke-width="2"/>` : '';
  let eyes = `<circle cx="67" cy="76" r="15" fill="#fff" stroke="#78350f" stroke-width="3"/><circle cx="113" cy="76" r="15" fill="#fff" stroke="#78350f" stroke-width="3"/><circle cx="69" cy="76" r="7" fill="#1e293b"/><circle cx="111" cy="76" r="7" fill="#1e293b"/><circle cx="72" cy="72" r="2.8" fill="#fff"/><circle cx="114" cy="72" r="2.8" fill="#fff"/>`;
  if (mood === 'celebrate') eyes = `<circle cx="67" cy="76" r="15" fill="#fff" stroke="#78350f" stroke-width="3"/><circle cx="113" cy="76" r="15" fill="#fff" stroke="#78350f" stroke-width="3"/><path d="M58 78 Q67 66 76 78" fill="none" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/><path d="M104 78 Q113 66 122 78" fill="none" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/>`;
  const glasses = eq.accessory === 'glasses' ? `<circle cx="67" cy="76" r="18" fill="rgba(186,230,253,0.28)" stroke="#6366f1" stroke-width="3.5"/><circle cx="113" cy="76" r="18" fill="rgba(186,230,253,0.28)" stroke="#6366f1" stroke-width="3.5"/><line x1="85" y1="76" x2="95" y2="76" stroke="#6366f1" stroke-width="3.5"/>` : '';
  const wand = eq.accessory === 'wand' ? `<g transform="translate(136,98) rotate(18)"><line x1="0" y1="42" x2="10" y2="0" stroke="#7c3aed" stroke-width="5" stroke-linecap="round"/><polygon points="10,-14 14,-3 26,-3 16,4 20,15 10,8 0,15 4,4 -6,-3 6,-3" fill="#fde047" stroke="#d97706" stroke-width="2"/></g>` : '';
  let hat = '';
  if (eq.hat === 'scholar') hat = `<ellipse cx="90" cy="40" rx="50" ry="11" fill="#1e293b" stroke="#0f172a" stroke-width="2.5"/><rect x="65" y="13" width="50" height="27" rx="8" fill="#334155" stroke="#0f172a" stroke-width="2.5"/><circle cx="90" cy="26" r="5" fill="#fbbf24"/>`;
  else if (eq.hat === 'wizard') hat = `<ellipse cx="90" cy="42" rx="48" ry="11" fill="#6d28d9" stroke="#4c1d95" stroke-width="2.5"/><path d="M56 40 L92 4 L124 40 Z" fill="#7c3aed" stroke="#4c1d95" stroke-width="2.5"/><text x="84" y="31" font-size="14">⭐</text>`;
  else if (eq.hat === 'crown') hat = `<path d="M58 42 L64 16 L80 30 L90 12 L100 30 L116 16 L122 42 Z" fill="#fbbf24" stroke="#b45309" stroke-width="3" stroke-linejoin="round"/><circle cx="90" cy="33" r="4" fill="#ef4444"/>`;
  return `<svg viewBox="0 0 180 175" width="${size}" height="${size}" class="${anim}" style="filter:drop-shadow(0 6px 10px rgba(0,0,0,0.14))">${cape}<ellipse cx="38" cy="112" rx="18" ry="30" fill="#c2783e" stroke="#78350f" stroke-width="3" transform="${mood === 'celebrate' ? 'rotate(-24 40 105)' : ''}"/><ellipse cx="142" cy="112" rx="18" ry="30" fill="#c2783e" stroke="#78350f" stroke-width="3" transform="${mood === 'celebrate' ? 'rotate(24 140 105)' : ''}"/><polygon points="48,54 38,32 68,42" fill="#d98a4e" stroke="#78350f" stroke-width="3"/><polygon points="132,54 142,32 112,42" fill="#d98a4e" stroke="#78350f" stroke-width="3"/><ellipse cx="90" cy="100" rx="52" ry="56" fill="#e59a5c" stroke="#78350f" stroke-width="3.5"/><ellipse cx="90" cy="118" rx="34" ry="32" fill="#fef3c7"/><ellipse cx="48" cy="91" rx="8" ry="5" fill="#fda4af" opacity="0.8"/><ellipse cx="132" cy="91" rx="8" ry="5" fill="#fda4af" opacity="0.8"/>${eyes}${glasses}<polygon points="83,86 97,86 90,99" fill="#fbbf24" stroke="#b45309" stroke-width="2.5"/><ellipse cx="72" cy="155" rx="11" ry="6" fill="#f59e0b" stroke="#b45309" stroke-width="2.5"/><ellipse cx="108" cy="155" rx="11" ry="6" fill="#f59e0b" stroke="#b45309" stroke-width="2.5"/>${hat}${wand}</svg>`;
}

function renderHanjaTree(list) {
  const pos = [[45,50],[82,36],[116,52],[60,74],[98,72],[38,78],[122,80],[80,56]];
  return `<svg viewBox="0 0 160 155" width="116" height="112"><path d="M68 145 L72 92 L88 92 L92 145 Z" fill="#92400e" stroke="#78350f" stroke-width="3"/><circle cx="80" cy="62" r="42" fill="#4ade80" stroke="#16a34a" stroke-width="3"/><circle cx="48" cy="70" r="28" fill="#22c55e" stroke="#16a34a" stroke-width="3"/><circle cx="112" cy="70" r="28" fill="#22c55e" stroke="#16a34a" stroke-width="3"/><circle cx="80" cy="42" r="26" fill="#86efac"/>${list.slice(0,8).map((h,i)=>`<g><circle cx="${pos[i][0]}" cy="${pos[i][1]}" r="12" fill="#fef08a" stroke="#ea580c" stroke-width="2"/><text x="${pos[i][0]}" y="${pos[i][1]+4.5}" text-anchor="middle" font-size="12" font-weight="900" fill="#9a3412">${h.char}</text></g>`).join('')}</svg>`;
}

function getCollectedHanja() { const l = []; for (const b of state.books) if (b.completedCount > 0) for (const h of b.hanja) l.push({ ...h, bookVol: b.vol, bookTitle: b.title }); return l; }
function getReversalCandidates() { const l = []; for (const b of state.books) if (b.completedCount > 0) b.hanja.forEach((h, i) => { if (h.hintUsedBefore && !state.reversalSolved.includes(`${b.id}-${h.char}`)) l.push({ bookId: b.id, bookVol: b.vol, hanjaIndex: i, hanja: h }); }); return l; }
function escapeHtml(s) { return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }
function showToast(msg) { const el = document.getElementById('toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('show'), 2400); }

function stripEmojisForSpeech(text) { return String(text || '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, ' ').replace(/\s+/g, ' ').trim(); }
function stopCurrentSpeech() {
  speechReqSeq += 1;
  if (currentTtsAudio) { try { currentTtsAudio.pause(); currentTtsAudio.currentTime = 0; } catch {} currentTtsAudio = null; }
  if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch {} }
}
function pcmBase64ToPlayableUrl(b64, mimeType) {
  const bin = atob(b64); const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const isRiff = bytes.length >= 4 && bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46;
  if (isRiff || /audio\/(wav|mpeg|mp3|ogg|webm)/i.test(mimeType || '')) return URL.createObjectURL(new Blob([bytes], { type: mimeType || 'audio/wav' }));
  const rateMatch = String(mimeType || '').match(/rate=(\d+)/i);
  const rate = rateMatch ? parseInt(rateMatch[1], 10) : 24000;
  const wav = new ArrayBuffer(44 + bytes.length); const v = new DataView(wav);
  const ws = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  ws(0, 'RIFF'); v.setUint32(4, 36 + bytes.length, true); ws(8, 'WAVE'); ws(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  ws(36, 'data'); v.setUint32(40, bytes.length, true);
  new Uint8Array(wav, 44).set(bytes);
  return URL.createObjectURL(new Blob([wav], { type: 'audio/wav' }));
}
async function fetchGeminiNaturalTTS(cleanText, voiceName, toneNote) {
  const key = `${voiceName}|${toneNote}|${cleanText}`;
  if (ttsAudioCache.has(key)) return ttsAudioCache.get(key);
  for (const model of ['gemini-2.5-flash-preview-tts', 'gemini-3.1-flash-tts-preview']) {
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(state.apiKey)}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${toneNote}\n"${cleanText}"` }] }],
          generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voiceName || 'Aoede' } } } }
        })
      });
      if (!r.ok) continue;
      const d = await r.json();
      const ap = (d?.candidates?.[0]?.content?.parts || []).find(p => p.inlineData?.data);
      if (ap) { const url = pcmBase64ToPlayableUrl(ap.inlineData.data, ap.inlineData.mimeType); ttsAudioCache.set(key, url); return url; }
    } catch {}
  }
  return null;
}
function pickBestBrowserKoreanVoice() {
  if (!('speechSynthesis' in window)) return null;
  const vs = window.speechSynthesis.getVoices().filter(v => v.lang?.toLowerCase().startsWith('ko'));
  if (!vs.length) return null;
  const score = v => { const n = `${v.name} ${v.voiceURI}`.toLowerCase(); return (n.includes('natural')||n.includes('neural')?50:0)+(n.includes('online')?35:0)+(n.includes('sunhi')?40:0)+(n.includes('google')?32:0)+(n.includes('yuna')&&(n.includes('premium')||n.includes('enhanced'))?45:n.includes('yuna')||n.includes('sora')?24:0); };
  return [...vs].sort((a, b) => score(b) - score(a))[0];
}
async function speakText(text, opts = {}) {
  if (!state.soundEnabled && !opts.force) return;
  const clean = stripEmojisForSpeech(text); if (!clean) return;
  stopCurrentSpeech(); const myReq = speechReqSeq;
  if (state.apiKey && !opts.useBrowserOnly) {
    const url = await fetchGeminiNaturalTTS(clean, opts.voiceName || state.voiceName || 'Aoede', opts.toneNote || '8살 어린이에게 따뜻하고 다정하며 밝은 한국어 동화 선생님 목소리로 자연스럽게 말해줘:');
    if (myReq !== speechReqSeq) return;
    if (url) { try { const a = new Audio(url); currentTtsAudio = a; await a.play(); return; } catch {} }
  }
  if (!('speechSynthesis' in window)) return;
  try { const u = new SpeechSynthesisUtterance(clean); u.lang = 'ko-KR'; u.rate = opts.rate || 0.96; u.pitch = opts.pitch || 1.02; const best = pickBestBrowserKoreanVoice(); if (best) u.voice = best; window.speechSynthesis.speak(u); } catch {}
}
function toggleSound() { state.soundEnabled = !state.soundEnabled; if (!state.soundEnabled) stopCurrentSpeech(); saveState(); updateChrome(); if (state.soundEnabled) playSfx('pop'); showToast(state.soundEnabled ? '🔊 소리를 켰어요!' : '🔇 소리를 껐어요'); }
function switchKidTab(t) { playSfx('pop'); stopCurrentSpeech(); kidTab = t; theaterBookId = null; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }

function updateChrome() {
  document.getElementById('top-stars').textContent = state.stars;
  document.getElementById('top-cards').textContent = `${getCollectedHanja().length}장`;
  document.getElementById('sound-icon').textContent = state.soundEnabled ? '🔊' : '🔇';
  document.querySelectorAll('.kid-nav-btn').forEach(btn => {
    const active = !theaterBookId && btn.dataset.tab === kidTab;
    btn.className = `kid-nav-btn jelly-btn ${active ? 'jelly-purple' : 'jelly-white'}`;
  });
}

async function callGeminiTutor(book, stage, msg) {
  if (!state.apiKey) return null;
  const prompt = `8살 아이 "${state.childName}"의 다정한 부엉이 선생님 "솔이 쌤". 반말 1~2문장. 책:${book.title}, 줄거리:${book.summary}, 단계:${stage}, 아이 말:"${msg}". JSON:{"reply":"","badge":"","advance":true|false}`;
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(state.apiKey)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json' } }) });
    if (!r.ok) return null;
    const d = await r.json();
    const t = d?.candidates?.[0]?.content?.parts?.[0]?.text;
    return t ? JSON.parse(t) : null;
  } catch { return null; }
}

async function callGeminiAudioTutor(book, stage, base64Audio, mimeType) {
  if (!state.apiKey) return null;
  const prompt = `첨부 음성은 8살 아이 "${state.childName}"의 대답이야. 1) 한국어로 받아적고(transcript), 2) 다정한 부엉이 "솔이 쌤" 반말 1~2문장으로 답해줘(reply). 책:${book.title}, 줄거리:${book.summary}, 단계:${stage}. JSON:{"transcript":"","reply":"","badge":"칭찬 6~10자","advance":true|false}`;
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(state.apiKey)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }, { inlineData: { mimeType, data: base64Audio } }] }], generationConfig: { responseMimeType: 'application/json' } }) });
    if (!r.ok) return null;
    const d = await r.json();
    const t = d?.candidates?.[0]?.content?.parts?.[0]?.text;
    return t ? JSON.parse(t) : null;
  } catch { return null; }
}

async function callGeminiBookScan(b64, mime, vol) {
  if (!state.apiKey) return null;
  const prompt = `책 사진(솔루토이 한자 ${vol}권)을 보고 8살용 독서 튜터 JSON 생성: {"title":"","shortTitle":"","emoji":"📖","summary":"","hanja":[{"char":"","hun":"","eum":"","elem":"magic","meaning":"","examples":["",""]}],"storyQuestion":"","storyFollowUp":"","keywords":[""],"roleReversalPrompt":"","discussionCards":[{"q":"","tip":""},{"q":"","tip":""},{"q":"","tip":""}]}`;
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(state.apiKey)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }, { inlineData: { mimeType: mime, data: b64 } }] }], generationConfig: { responseMimeType: 'application/json' } }) });
    if (!r.ok) return null;
    const d = await r.json();
    const t = d?.candidates?.[0]?.content?.parts?.[0]?.text;
    return t ? JSON.parse(t) : null;
  } catch { return null; }
}

function render() {
  updateChrome();
  const main = document.getElementById('main-content');
  if (theaterBookId !== null) main.innerHTML = renderTheaterView();
  else if (kidTab === 'map') main.innerHTML = renderMapView();
  else if (kidTab === 'cards') main.innerHTML = renderCardsView();
  else main.innerHTML = renderRoomView();
}

function renderMapView() {
  const collected = getCollectedHanja();
  const reversals = getReversalCandidates();
  const nextBook = state.books.find(b => b.registered && b.completedCount === 0) || state.books[0];
  const nodes = [];
  for (let v = 1; v <= 8; v++) nodes.push(state.books.find(b => b.vol === v) || { id: null, vol: v, registered: false, completedCount: 0, hanja: [] });
  state.books.filter(b => b.vol > 8).forEach(b => nodes.push(b));
  const align = ['path-center', 'path-left', 'path-right', 'path-center', 'path-left', 'path-right', 'path-center', 'path-left'];

  return `
    <section class="world-card sky-meadow stack-md">
      <div class="speech-bubble" style="text-align:center">
        <div style="font-size:17px;font-weight:900;color:#1e293b">"${state.childName}야! 오늘은 <span style="color:#ea580c">${escapeHtml(nextBook.shortTitle || nextBook.title)}</span> 마법 카드를 찾아볼까?"</div>
      </div>
      <div style="display:flex;align-items:flex-end;justify-content:space-around;gap:8px">
        <button type="button" onclick="playSfx('sparkle');speakText('${state.childName}야 안녕! 오늘도 신나게 한자 모험 떠나자!',{force:true})" style="display:flex;flex-direction:column;align-items:center">
          ${renderSoliOwl('happy', 122)}
          <span style="margin-top:4px;padding:3px 10px;border-radius:999px;background:#fff;color:#78350f;font-size:12px;font-weight:900">솔이 쌤 터치!</span>
        </button>
        <button type="button" onclick="switchKidTab('cards')" style="display:flex;flex-direction:column;align-items:center">
          ${renderHanjaTree(collected)}
          <span style="margin-top:4px;padding:3px 10px;border-radius:999px;background:#fef08a;color:#9a3412;font-size:12px;font-weight:900">🌳 한자 열매 ${collected.length}개</span>
        </button>
      </div>
    </section>

    ${reversals.length > 0 ? `
      <button type="button" class="jelly-btn jelly-gold" style="width:100%;border-radius:24px;padding:14px 16px;justify-content:space-between;text-align:left" onclick="openReversalChallenge(${reversals[0].bookId},${reversals[0].hanjaIndex})">
        <div style="display:flex;align-items:center;gap:12px">
          <div style="width:52px;height:52px;border-radius:16px;background:#fff;color:#c2410c;font-size:30px;font-weight:900;display:flex;align-items:center;justify-content:center">${reversals[0].hanja.char}</div>
          <div>
            <div style="font-size:12px;color:#92400e">🏆 깜짝 복습 미션 · 별안경 보물!</div>
            <div style="font-size:15px;color:#422006">예전에 헷갈렸던 '${reversals[0].hanja.char}' 다시 맞혀볼까?</div>
          </div>
        </div>
        <span style="font-size:24px">🚀</span>
      </button>
    ` : ''}

    <section class="world-card meadow-path stack-lg">
      <div class="row-between">
        <h2 style="margin:0;font-size:18px;font-weight:900;color:#065f46">🗺️ 솔루토이 한자 모험 길</h2>
        <span style="padding:4px 10px;border-radius:999px;background:#fff;color:#059669;font-size:12px;font-weight:900">30권 대모험!</span>
      </div>
      <div class="path-list">
        ${nodes.map((b, i) => {
          if (!b.registered) {
            return `<div class="path-row ${align[i%align.length]}"><button type="button" class="jelly-btn stage-island" style="background:rgba(255,255,255,0.8);border:2px dashed #94a3b8;color:#475569" onclick="openSleepingBookNotice(${b.vol})"><span style="width:46px;height:46px;border-radius:14px;background:#e2e8f0;display:flex;align-items:center;justify-content:center;font-size:22px">💤</span><div><div style="font-size:14px">${b.vol}권 잠자는 책</div><div style="font-size:12px;font-weight:700;color:#64748b">사진으로 깨워주세요!</div></div></button></div>`;
          }
          const isNext = b.id === nextBook.id && b.completedCount === 0;
          const cls = isNext ? 'jelly-coral stage-pulse' : b.completedCount > 0 ? 'jelly-green' : 'jelly-sky';
          return `<div class="path-row ${align[i%align.length]}"><button type="button" class="jelly-btn ${cls} stage-island" onclick="startBookTheater(${b.id})">${isNext ? '<span class="stage-badge-top">지금 출발! ✨</span>' : ''}<div style="width:52px;height:52px;border-radius:16px;background:rgba(255,255,255,0.95);font-size:28px;display:flex;align-items:center;justify-content:center;flex-shrink:0">${b.emoji || '📖'}</div><div style="min-width:0;flex:1"><div style="font-size:12px;opacity:0.92">${b.vol}권 · ${b.completedCount > 0 ? '⭐⭐⭐ 완료!' : '마법 카드 5장'}</div><div style="font-size:16px;margin-top:2px">${escapeHtml(b.shortTitle || b.title)}</div><div style="display:flex;gap:4px;margin-top:6px">${b.hanja.slice(0,5).map(h=>`<span style="width:24px;height:24px;border-radius:6px;background:rgba(255,255,255,0.28);font-size:12px;display:inline-flex;align-items:center;justify-content:center">${h.char}</span>`).join('')}</div></div></button></div>`;
        }).join('')}
      </div>
    </section>
  `;
}

function openSleepingBookNotice(vol) {
  playSfx('pop');
  openModal(`<div class="stack-md" style="text-align:center"><div style="font-size:48px">💤📖</div><h3 style="margin:0;font-size:20px;font-weight:900">${vol}권이 아직 잠자고 있어요!</h3><p style="margin:0;color:#64748b;font-size:14px">엄마·아빠가 책 표지 사진을 찍어주면 솔이 쌤이 마법 카드를 만들어 깨워줄게요!</p><button type="button" class="jelly-btn jelly-purple" style="height:52px;border-radius:18px;font-size:15px" onclick="openParentLounge('scan',${vol})">📸 엄마·아빠와 ${vol}권 깨우러 가기</button><button type="button" class="jelly-btn jelly-white" style="height:46px;border-radius:16px;font-size:14px" onclick="closeModal()">닫기</button></div>`);
}

function renderCardsView() {
  const collected = getCollectedHanja();
  return `
    <button type="button" class="jelly-btn jelly-gold" style="width:100%;border-radius:24px;padding:16px;justify-content:space-between;text-align:left" onclick="openVoiceTreasureChest()">
      <div style="display:flex;align-items:center;gap:12px">
        <div style="width:52px;height:52px;border-radius:16px;background:#fff;font-size:28px;display:flex;align-items:center;justify-content:center">🎁</div>
        <div><div style="font-size:12px;color:#92400e">✨ 열면 내 목소리가 뿅!</div><div style="font-size:17px;color:#422006">목소리 보물상자 열기</div></div>
      </div>
      <span style="padding:6px 12px;border-radius:999px;background:rgba(255,255,255,0.85);color:#92400e;font-size:12px">${state.voiceCapsule.length}개</span>
    </button>
    <div class="row-between">
      <h2 style="margin:0;font-size:18px;font-weight:900">🎴 나의 한자 마법 카드</h2>
      <span style="padding:4px 10px;border-radius:999px;background:#ede9fe;color:#5b21b6;font-size:12px;font-weight:900">톡! 눌러 뒤집어봐</span>
    </div>
    <section class="cards-grid">
      ${collected.map((h, i) => {
        const st = ELEMENT_STYLES[h.elem] || ELEMENT_STYLES.magic;
        return `<div class="card-scene"><button type="button" style="width:100%" onclick="flipMagicCard(${i})"><div class="card-flipper ${flippedCards[i] ? 'flipped' : ''}"><div class="card-face holo-sheen" style="background:${st.bg};border:3px solid ${st.border}"><div class="row-between" style="width:100%"><span style="padding:2px 8px;border-radius:999px;background:rgba(255,255,255,0.85);color:${st.badge};font-size:11px;font-weight:900">${st.tag}</span><span style="color:${st.badge};font-size:11px;font-weight:900">${h.bookVol}권</span></div><div style="font-size:56px;font-weight:900;color:#1e293b;line-height:1">${h.char}</div><div style="padding:4px 12px;border-radius:999px;background:rgba(255,255,255,0.92);color:#1e293b;font-size:14px;font-weight:900">${h.hun} ${h.eum}</div></div><div class="card-face card-back" style="border:3px solid ${st.border}"><div style="color:${st.badge};font-size:12px;font-weight:900">${h.char} · ${h.hun} ${h.eum}</div><div style="font-size:12px;font-weight:700;color:#334155;text-align:center">${escapeHtml(h.meaning)}</div><div style="display:flex;flex-wrap:wrap;gap:4px;justify-content:center">${h.examples.slice(0,3).map(e=>`<span style="padding:2px 8px;border-radius:999px;background:#f1f5f9;color:#1e293b;font-size:11px;font-weight:900">${escapeHtml(e)}</span>`).join('')}</div></div></div></button></div>`;
      }).join('')}
    </section>
  `;
}

function flipMagicCard(i) {
  playSfx('sparkle');
  flippedCards[i] = !flippedCards[i];
  const h = getCollectedHanja()[i];
  if (h && flippedCards[i]) speakText(`${h.hun} ${h.eum}! ${h.meaning}. ${h.examples[0]}에 들어가요!`, { force: true });
  render();
}

function openVoiceTreasureChest() {
  playSfx('chest');
  const first = state.voiceCapsule[0];
  const latest = state.voiceCapsule[state.voiceCapsule.length - 1];
  openModal(`<div class="stack-md" style="text-align:center"><div class="row-between"><span style="padding:4px 10px;border-radius:999px;background:#fef3c7;color:#92400e;font-size:12px;font-weight:900">🎁 목소리 보물상자</span><button type="button" onclick="closeModal()" style="font-size:18px">✕</button></div><div style="font-size:44px">✨🎁✨</div><h3 style="margin:0;font-size:19px;font-weight:900">예전 목소리랑 지금을 들어볼까?</h3><div class="grid-2" style="text-align:left"><div style="background:#f1f5f9;border:2px solid #cbd5e1;border-radius:18px;padding:12px" class="stack-sm"><span style="font-size:12px;font-weight:900;color:#475569">🐣 ${escapeHtml(first.dateLabel)}</span><div style="font-size:13px;font-weight:700">"${escapeHtml(first.transcript)}"</div><button type="button" class="jelly-btn jelly-sky" style="height:40px;border-radius:12px;font-size:13px" onclick="playCapsuleVoice('${first.id}')">▶️ 옛날 목소리</button></div><div style="background:#fef3c7;border:2px solid #fbbf24;border-radius:18px;padding:12px" class="stack-sm"><span style="font-size:12px;font-weight:900;color:#b45309">🦁 ${escapeHtml(latest.dateLabel)}</span><div style="font-size:13px;font-weight:700">"${escapeHtml(latest.transcript)}"</div><button type="button" class="jelly-btn jelly-coral" style="height:40px;border-radius:12px;font-size:13px" onclick="playCapsuleVoice('${latest.id}')">▶️ 지금 목소리</button></div></div></div>`);
}

function playCapsuleVoice(id) {
  playSfx('pop');
  const rec = state.voiceCapsule.find(v => v.id === id);
  if (!rec) return;
  if (rec.audioDataUrl) new Audio(rec.audioDataUrl).play().catch(() => speakText(rec.transcript, { force: true, pitch: 1.3 }));
  else speakText(rec.transcript, { force: true, pitch: id === 'vc-1' ? 1.44 : 1.26, rate: id === 'vc-1' ? 0.85 : 1.0 });
}

function renderRoomView() {
  return `
    <section class="world-card magic-room stack-md" style="text-align:center">
      <div class="speech-bubble purple"><div style="font-size:16px;font-weight:900;color:#4c1d95">"짜잔! 오늘 솔이 쌤 멋지지? 원하는 걸 입혀줘!"</div></div>
      <div style="display:flex;justify-content:center">${renderSoliOwl('celebrate', 160)}</div>
    </section>
    <section class="panel-card stack-md">
      <h2 style="margin:0;font-size:16px;font-weight:900">🎩 모자 고르기</h2>
      <div class="grid-4">${DRESSUP_ITEMS.hats.map(it => { const ok = it.check(state); const on = state.equipped.hat === it.id; return `<button type="button" class="jelly-btn ${on ? 'jelly-purple' : ok ? 'jelly-white' : ''}" style="flex-direction:column;padding:12px;border-radius:18px;${!ok ? 'border:2px dashed #cbd5e1;opacity:0.65' : ''}" onclick="equipItem('hat','${it.id}',${ok},'${escapeHtml(it.unlockText)}')"><span style="font-size:28px">${ok ? it.icon : '🔒'}</span><span style="font-size:12px">${it.name}</span><span style="font-size:11px;opacity:0.85">${on ? '착용 중!' : ok ? '입어보기' : it.unlockText}</span></button>`; }).join('')}</div>
    </section>
    <section class="panel-card stack-md">
      <h2 style="margin:0;font-size:16px;font-weight:900">✨ 마법 아이템</h2>
      <div class="grid-4">${DRESSUP_ITEMS.accessories.map(it => { const ok = it.check(state); const on = state.equipped.accessory === it.id; return `<button type="button" class="jelly-btn ${on ? 'jelly-gold' : ok ? 'jelly-white' : ''}" style="flex-direction:column;padding:12px;border-radius:18px;${!ok ? 'border:2px dashed #cbd5e1;opacity:0.65' : ''}" onclick="equipItem('accessory','${it.id}',${ok},'${escapeHtml(it.unlockText)}')"><span style="font-size:28px">${ok ? it.icon : '🔒'}</span><span style="font-size:12px">${it.name}</span><span style="font-size:11px;opacity:0.85">${on ? '착용 중!' : ok ? '착용하기' : it.unlockText}</span></button>`; }).join('')}</div>
    </section>
  `;
}

function equipItem(slot, id, ok, msg) {
  if (!ok) { playSfx('pop'); showToast(`🔒 ${msg}`); return; }
  state.equipped[slot] = id; saveState(); playSfx('sparkle'); triggerSparkleBurst(14); speakText('우와! 너무 멋지다! 고마워!', { force: true }); render();
}

function startBookTheater(bookId) {
  const b = state.books.find(x => x.id === bookId);
  if (!b) return;
  playSfx('sparkle');
  theaterBookId = bookId;
  theater = { phase: 'talk', stage: 'story', askedFollowUp: false, usedHint: false, showHint: false, showHelperDrawer: false, owlMood: 'happy', bubbleText: `안녕 ${state.childName}야! "${b.shortTitle || b.title}" 재미있었지? ${b.storyQuestion}`, lastBadge: '', reasonCount: 0, reflectionText: '', reflectionAudioUrl: null };
  render();
  speakText(theater.bubbleText);
}

function renderTheaterView() {
  const book = state.books.find(b => b.id === theaterBookId);
  if (theater.phase === 'orb') return renderVoiceOrbStage(book);
  if (theater.phase === 'celebrate') return renderCelebrateStage(book);
  const qh = book.hanja[book.quizHanjaIndex || 0];
  const sNum = theater.stage === 'story' ? 1 : theater.stage === 'hanja' ? 2 : 3;
  const samples = getTheaterSamples(book);
  return `
    <div class="row-between">
      <button type="button" class="jelly-btn jelly-white" style="height:42px;padding:0 14px;border-radius:16px;font-size:14px" onclick="switchKidTab('map')">← 지도</button>
      <div style="display:flex;gap:6px">${[1,2,3].map(n=>`<span style="padding:6px 10px;border-radius:999px;font-size:12px;font-weight:900;background:${n<sNum?'#4ade80':n===sNum?'#fbbf24':'#fff'};color:${n<sNum?'#fff':n===sNum?'#422006':'#64748b'};border:1px solid #e2e8f0">${n<=sNum?'⭐':'☆'} ${n===1?'이야기':n===2?'한자마법':'내가선생님'}</span>`).join('')}</div>
    </div>
    <section class="world-card theater-stage stack-md">
      <div class="speech-bubble gold">
        <div class="row-between" style="align-items:flex-start">
          <div style="font-size:18px;font-weight:900;line-height:1.5;color:#1e293b">${escapeHtml(theater.bubbleText)}</div>
          <button type="button" onclick="playSfx('pop');speakText(theater.bubbleText,{force:true})" style="width:42px;height:42px;border-radius:14px;background:#fef3c7;font-size:20px;flex-shrink:0">🔊</button>
        </div>
        ${theater.lastBadge ? `<div style="margin-top:8px"><span style="padding:4px 10px;border-radius:999px;background:#dcfce7;color:#15803d;font-size:12px;font-weight:900">✨ ${escapeHtml(theater.lastBadge)}</span></div>` : ''}
      </div>
      <div style="display:flex;align-items:center;justify-content:center;gap:16px;flex-wrap:wrap">
        ${renderSoliOwl(theater.owlMood, 146)}
        ${(theater.stage === 'hanja' || theater.stage === 'teacher') ? `
          <div style="padding:14px;border-radius:22px;text-align:center;min-width:130px;background:${(ELEMENT_STYLES[qh.elem]||ELEMENT_STYLES.magic).bg};border:3px solid ${(ELEMENT_STYLES[qh.elem]||ELEMENT_STYLES.magic).border}">
            <div style="font-size:56px;font-weight:900;line-height:1">${qh.char}</div>
            <div style="margin-top:8px;padding:3px 10px;border-radius:999px;background:#fff;font-size:14px;font-weight:900">${qh.hun} ${qh.eum}</div>
            ${theater.showHint ? `<div style="margin-top:6px;font-size:12px;font-weight:900;color:#9a3412">💡 ${qh.examples.slice(0,2).join(', ')}</div>` : theater.stage === 'hanja' ? `<button type="button" style="margin-top:8px;padding:4px 10px;border-radius:999px;background:#fff;color:#b45309;font-size:12px;font-weight:900" onclick="useTheaterHint()">💡 힌트 요정</button>` : ''}
          </div>
        ` : ''}
      </div>
      <div id="theater-live-pill" class="${isListening ? '' : 'hidden'}" style="text-align:center"><span id="theater-live-text" style="padding:6px 14px;border-radius:999px;background:#fee2e2;color:#b91c1c;font-size:14px;font-weight:900">🎙️ ${state.apiKey ? '듣고 있어요! 다 말하면 한 번 더 꾹!' : '듣고 있어요... 크게 말해봐!'}</span></div>
      <div style="display:flex;flex-direction:column;align-items:center;gap:12px">
        <button type="button" class="jelly-btn jelly-coral mic-circle" onclick="tapTheaterMic()">
          <span style="font-size:36px;line-height:1">${isListening ? '⏹️' : '🎙️'}</span>
          <span style="font-size:14px">${isListening ? '다 말했어!' : '꾹! 말하기'}</span>
        </button>
        ${theater.micNotice ? `<div style="width:100%;border-radius:16px;background:#fff7ed;border:2px solid #fdba74;padding:10px 12px;font-size:12px;font-weight:800;color:#9a3412">${escapeHtml(theater.micNotice)}</div>` : ''}
        <button type="button" style="font-size:12px;font-weight:700;color:#64748b;text-decoration:underline" onclick="theater.showHelperDrawer=!theater.showHelperDrawer;render();">${theater.showHelperDrawer ? '체험 말풍선 접기 ▲' : '마이크 없이 체험 말풍선 / 글로 답하기 ▼'}</button>
        ${theater.showHelperDrawer ? `<div class="panel-card stack-sm" style="width:100%"><div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center">${samples.map((s,i)=>`<button type="button" class="jelly-btn jelly-sky" style="padding:8px 12px;border-radius:12px;font-size:12px" onclick="sendTheaterSample(${i})">💬 ${escapeHtml(s.label)}</button>`).join('')}</div><form onsubmit="submitTheaterText(event)" style="display:flex;gap:6px"><input id="theater-text-in" type="text" class="p-input" placeholder="직접 입력..." /><button type="submit" class="jelly-btn jelly-green" style="padding:0 14px;border-radius:12px;font-size:13px">말하기</button></form></div>` : ''}
      </div>
    </section>
  `;
}

function getTheaterSamples(book) {
  const qh = book.hanja[book.quizHanjaIndex || 0];
  if (theater.stage === 'story') return !theater.askedFollowUp ? [{ label: '짧게 대답 (꼬리질문)', text: `${book.keywords[0]||'주인공'}이 나왔어` }, { label: '길게 대답 (칭찬 폭죽)', text: `${book.keywords[0]||'주인공'}이랑 가족이 서로 도왔어. 왜냐하면 함께하면 따뜻하고 행복하거든!` }] : [{ label: '이유 붙여서 대답', text: '서로 도와줘서 정말 따뜻했을 것 같아. 왜냐하면 혼자면 외롭거든!' }];
  if (theater.stage === 'hanja') return [{ label: `"${qh.examples[0]}" 말하기`, text: `${qh.examples[0]}! 그리고 ${qh.examples[1]||qh.hun}도 알아!` }];
  return [{ label: '선생님처럼 설명하기', text: `선생님, ${qh.char}는 ${qh.meaning}이라서 그렇게 생겼어! 그래서 ${qh.examples[0]}에 들어가!` }];
}
function sendTheaterSample(i) { const b = state.books.find(x=>x.id===theaterBookId); const s = getTheaterSamples(b)[i]; if (s) handleTheaterChildSpeech(s.text); }
function submitTheaterText(e) { e.preventDefault(); const inp = document.getElementById('theater-text-in'); const v = inp.value.trim(); if (!v) return; inp.value = ''; handleTheaterChildSpeech(v); }
function useTheaterHint() { playSfx('pop'); theater.showHint = true; theater.usedHint = true; const b = state.books.find(x=>x.id===theaterBookId); if (b?.hanja[b.quizHanjaIndex||0]) b.hanja[b.quizHanjaIndex||0].hintUsedBefore = true; render(); }

function pickBestRecorderMime() {
  if (typeof MediaRecorder === 'undefined') return '';
  return ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/aac', 'audio/ogg'].find(m => MediaRecorder.isTypeSupported(m)) || '';
}
function getMicBlockedNotice(err) {
  const inIframe = (() => { try { return window.self !== window.top; } catch { return true; } })();
  if (inIframe) return '🔒 미리보기 창은 보안상 마이크가 잠겨 있어요. HTTPS 웹주소로 스마트폰/태블릿에서 열면 마이크가 바로 켜집니다!';
  if (!window.isSecureContext) return '🔒 마이크는 HTTPS 보안 주소에서만 작동해요. 배포된 HTTPS 주소로 접속해 주세요!';
  if (err && (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError')) return '🎙️ 연결된 마이크를 찾지 못했어요.';
  return '🎙️ 마이크 권한이 차단되어 있어요. 주소창 🔒 자물쇠에서 마이크를 [허용]으로 바꿔주세요!';
}
function stopTheaterRecorderIfRunning() {
  clearTimeout(theaterAutoStopTimer);
  if (theaterRecorder && theaterRecorder.state !== 'inactive') try { theaterRecorder.stop(); } catch {}
  if (theaterStream) { theaterStream.getTracks().forEach(t => t.stop()); theaterStream = null; }
}

async function tapTheaterMic() {
  playSfx('pop');
  stopCurrentSpeech();
  if (isListening) {
    if (theaterRecorder && theaterRecorder.state !== 'inactive') { stopTheaterRecorderIfRunning(); return; }
    if (recognition) { try { recognition.stop(); } catch {} return; }
  }
  theater.micNotice = '';
  if (!navigator.mediaDevices?.getUserMedia) { theater.micNotice = getMicBlockedNotice(null); theater.showHelperDrawer = true; render(); return; }
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
  catch (err) { theater.micNotice = getMicBlockedNotice(err); theater.showHelperDrawer = true; render(); return; }

  if (state.apiKey && typeof MediaRecorder !== 'undefined') {
    try {
      theaterStream = stream; theaterChunks = [];
      const mime = pickBestRecorderMime();
      theaterRecorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      const actualMime = theaterRecorder.mimeType || mime || 'audio/webm';
      theaterRecorder.ondataavailable = ev => { if (ev.data?.size > 0) theaterChunks.push(ev.data); };
      theaterRecorder.onstop = () => {
        isListening = false; theater.owlMood = 'happy';
        if (theaterStream) { theaterStream.getTracks().forEach(t => t.stop()); theaterStream = null; }
        if (!theaterChunks.length) { render(); return; }
        const r = new FileReader();
        r.onloadend = async () => {
          const b64 = String(r.result || '').split(',')[1];
          if (!b64) { render(); return; }
          const book = state.books.find(b => b.id === theaterBookId);
          showToast('🦉 솔이 쌤이 목소리를 듣고 있어요...');
          const ai = await callGeminiAudioTutor(book, theater.stage, b64, actualMime.split(';')[0]);
          if (ai?.reply) handleTheaterChildSpeech(ai.transcript || '(음성 대답)', ai);
          else { showToast('목소리가 작게 들렸어요! 한 번 더 말해볼까?'); render(); }
        };
        r.readAsDataURL(new Blob(theaterChunks, { type: actualMime }));
      };
      isListening = true; theater.owlMood = 'listening'; theaterRecorder.start(); render();
      theaterAutoStopTimer = setTimeout(() => { if (isListening) stopTheaterRecorderIfRunning(); }, 15000);
      return;
    } catch { stream.getTracks().forEach(t => t.stop()); }
  } else { stream.getTracks().forEach(t => t.stop()); }

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { theater.micNotice = '🎙️ 아이폰/사파리에서는 설정(🔒 엄마·아빠 → ⚙️ 설정)에 Gemini API 키를 넣으면 아이 목소리를 바로 알아들어요!'; theater.showHelperDrawer = true; render(); return; }
  try {
    recognition = new SR(); recognition.lang = 'ko-KR'; recognition.interimResults = true; let finalT = '';
    recognition.onstart = () => { isListening = true; theater.owlMood = 'listening'; render(); };
    recognition.onresult = ev => { let inter = ''; for (let i = ev.resultIndex; i < ev.results.length; i++) { const t = ev.results[i][0].transcript; if (ev.results[i].isFinal) finalT += t; else inter += t; } const lt = document.getElementById('theater-live-text'); if (lt) lt.textContent = `🎙️ ${(finalT + inter).trim() || '듣고 있어요...'}`; };
    recognition.onerror = ev => { isListening = false; theater.owlMood = 'happy'; theater.micNotice = getMicBlockedNotice(ev); theater.showHelperDrawer = true; render(); };
    recognition.onend = () => { isListening = false; theater.owlMood = 'happy'; if (finalT.trim()) handleTheaterChildSpeech(finalT.trim()); else render(); };
    recognition.start();
  } catch (e) { theater.micNotice = getMicBlockedNotice(e); theater.showHelperDrawer = true; render(); }
}

async function handleTheaterChildSpeech(text, precomputedAi = null) {
  const book = state.books.find(b => b.id === theaterBookId);
  const clean = text.trim(); const charCount = clean.replace(/\s+/g, '').length; const hasReason = /(왜냐하면|그래서|때문|해서|니까|거든)/.test(clean);
  if (hasReason) theater.reasonCount += 1;
  const qh = book.hanja[book.quizHanjaIndex || 0];
  let reply = '', badge = '', advance = false;
  if (precomputedAi?.reply) { reply = precomputedAi.reply; badge = precomputedAi.badge || '목소리로 멋지게 대답!'; advance = !!precomputedAi.advance; }
  else if (state.apiKey) { const ai = await callGeminiTutor(book, theater.stage, clean); if (ai?.reply) { reply = ai.reply; badge = ai.badge || '멋진 대답!'; advance = !!ai.advance; } }
  if (!reply) {
    if (theater.stage === 'story') {
      if (charCount < 14 && !theater.askedFollowUp) { theater.askedFollowUp = true; reply = `오, "${clean}"! 잘 기억했네! ${book.storyFollowUp}`; badge = '용기 있는 첫 대답!'; }
      else { reply = `${hasReason ? '우와~ 이유까지 딱 말하다니 최고야! 🌟' : '우와, 책 내용을 쏙쏙 기억했네! 🌟'} 자, '${qh.char}(${qh.hun} ${qh.eum})'가 들어가는 말 아는 거 있어?`; badge = hasReason ? '이유 말하기 대성공!' : `이야기 박사 (${charCount}자)`; advance = true; }
    } else if (theater.stage === 'hanja') {
      reply = `딩동댕! 🎉 '${qh.hun} ${qh.eum}' 마법 성공! 마지막 미션! ${book.roleReversalPrompt}`; badge = theater.usedHint ? '한자 마법 성공!' : '힌트 없이 혼자 정답!'; advance = true;
    } else {
      reply = `우와~! ${state.childName} 선생님 설명이 너무 쉬워! 이제 목소리 구슬에 오늘의 한마디를 담아볼까?`; badge = '꼬마 선생님 대성공!'; advance = true;
    }
  }
  playSfx('ding'); triggerSparkleBurst(16); theater.owlMood = 'celebrate'; theater.bubbleText = reply; theater.lastBadge = badge; state.stars += 15;
  if (advance) {
    if (theater.stage === 'story') theater.stage = 'hanja';
    else if (theater.stage === 'hanja') theater.stage = 'teacher';
    else { render(); speakText(reply); setTimeout(() => { if (theater && theaterBookId === book.id) { theater.phase = 'orb'; render(); } }, 1700); return; }
  }
  render(); speakText(reply);
  setTimeout(() => { if (theater) { theater.owlMood = 'happy'; render(); } }, 1600);
}

function renderVoiceOrbStage(book) {
  return `
    <div class="row-between"><button type="button" class="jelly-btn jelly-white" style="height:40px;padding:0 14px;border-radius:14px;font-size:13px" onclick="theater.phase='talk';render();">← 돌아가기</button><span style="padding:4px 10px;border-radius:999px;background:#ede9fe;color:#5b21b6;font-size:12px;font-weight:900">🔮 마지막 단계!</span></div>
    <section class="world-card magic-room stack-lg" style="text-align:center">
      <div class="speech-bubble purple"><div style="font-size:18px;font-weight:900;color:#4c1d95">🔮 목소리 구슬에 오늘의 한마디를 담아줘!</div><div style="font-size:13px;color:#64748b;margin-top:4px">보물상자에 보관해서 나중에 다시 들을 수 있어!</div></div>
      <div style="display:flex;flex-direction:column;align-items:center;gap:12px">
        <button type="button" class="jelly-btn ${isRecordingOrb ? 'jelly-coral' : 'jelly-purple'} orb-circle" onclick="toggleOrbRecord()"><span style="font-size:38px">${isRecordingOrb ? '⏹️' : '🔮'}</span><span id="orb-timer" style="font-size:14px">${isRecordingOrb ? `${orbSeconds}초 담는중` : '꾹! 담기'}</span></button>
        <button type="button" class="jelly-btn jelly-white" style="padding:8px 14px;border-radius:999px;font-size:12px" onclick="fillSampleOrb()">✨ 샘플 목소리 구슬 채우기</button>
      </div>
      ${theater.reflectionAudioUrl ? `<div class="panel-card row-between"><span style="font-size:12px;font-weight:900;color:#5b21b6">🎧 내 목소리 듣기</span><audio controls src="${theater.reflectionAudioUrl}" style="height:34px;max-width:190px"></audio></div>` : ''}
      ${theater.reflectionText ? `<div class="panel-card" style="text-align:left"><div style="font-size:12px;font-weight:900;color:#7c3aed">✨ 구슬에 담긴 말</div><div style="font-size:14px;font-weight:700;margin-top:4px">"${escapeHtml(theater.reflectionText)}"</div></div>` : ''}
      <button type="button" class="jelly-btn jelly-gold" style="width:100%;height:56px;border-radius:18px;font-size:17px" onclick="finishBookAndClaimCards()">🎉 마법 카드 5장 뽑으러 가기!</button>
    </section>
  `;
}

async function toggleOrbRecord() {
  playSfx('pop');
  if (isRecordingOrb) { stopOrbRecord(); return; }
  let okAudio = false;
  if (navigator.mediaDevices?.getUserMedia) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recordedChunks = []; mediaRecorder = new MediaRecorder(stream);
      mediaRecorder.ondataavailable = e => { if (e.data.size > 0) recordedChunks.push(e.data); };
      mediaRecorder.onstop = () => { const r = new FileReader(); r.onloadend = () => { theater.reflectionAudioUrl = r.result; render(); }; r.readAsDataURL(new Blob(recordedChunks, { type: 'audio/webm' })); stream.getTracks().forEach(t => t.stop()); };
      mediaRecorder.start(); okAudio = true;
    } catch {}
  }
  isRecordingOrb = true; orbSeconds = 0; render();
  orbTimerId = setInterval(() => { orbSeconds++; const el = document.getElementById('orb-timer'); if (el) el.textContent = `${orbSeconds}초 담는중`; if (orbSeconds >= 45) stopOrbRecord(); }, 1000);
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SR) { try { recognition = new SR(); recognition.lang = 'ko-KR'; recognition.continuous = true; recognition.interimResults = true; recognition.onresult = ev => { let f = ''; for (let i = 0; i < ev.results.length; i++) f += ev.results[i][0].transcript; theater.reflectionText = f.trim(); }; recognition.start(); } catch {} }
  else if (!okAudio) { stopOrbRecord(); showToast('샘플 버튼을 눌러 체험해 보세요!'); }
}
function stopOrbRecord() { isRecordingOrb = false; clearInterval(orbTimerId); if (mediaRecorder && mediaRecorder.state !== 'inactive') try { mediaRecorder.stop(); } catch {} if (recognition) try { recognition.stop(); } catch {} render(); }
function fillSampleOrb() { playSfx('sparkle'); const b = state.books.find(x=>x.id===theaterBookId); theater.reflectionText = `오늘 "${b.title}"을 읽고 너무 재미있었어! 왜냐하면 ${b.hanja[0].hun} ${b.hanja[0].eum}(${b.hanja[0].char}) 마법 카드가 이야기랑 딱 이어져서 신기했거든!`; render(); speakText(theater.reflectionText, { force: true, pitch: 1.32 }); }

function finishBookAndClaimCards() {
  const book = state.books.find(b => b.id === theaterBookId);
  if (isRecordingOrb) stopOrbRecord();
  const prevDone = state.books.filter(b => b.completedCount > 0).length;
  const reflection = theater.reflectionText.trim() || `오늘 "${book.title}"을 재미있게 읽고 마법 카드 5장을 모았어요!`;
  const charCount = reflection.replace(/\s+/g, '').length;
  const usedReason = /(왜냐하면|그래서|때문|해서|니까|거든)/.test(reflection);
  book.completedCount = (book.completedCount || 0) + 1; book.lastReadDate = '오늘';
  state.voiceCapsule.push({ id: 'vc-' + Date.now(), bookVol: book.vol, bookTitle: book.title, dateLabel: '오늘 · 방금 전!', transcript: reflection, charCount, hintsUsed: theater.usedHint ? 1 : 0, usedReasonWord: usedReason, audioDataUrl: theater.reflectionAudioUrl || null });
  const cw = state.weeklyStats[state.weeklyStats.length - 1]; cw.avgChars = Math.round((cw.avgChars + charCount) / 2); if (!theater.usedHint) cw.soloRate = Math.min(100, cw.soloRate + 5); if (usedReason || theater.reasonCount > 0) cw.reasons += 1;
  state.stars += 60; theater.unlockedCrown = prevDone < 3 && state.books.filter(b => b.completedCount > 0).length >= 3; theater.phase = 'celebrate';
  saveState(); playSfx('fanfare'); triggerSparkleBurst(30); render(); speakText(`우와!! ${state.childName}야 대단해! 마법 한자 카드 다섯 장을 모두 모았어!`, { force: true });
}

function renderCelebrateStage(book) {
  return `
    <section class="world-card sky-meadow stack-lg" style="text-align:center;border-color:#fbbf24">
      <div style="display:flex;justify-content:center">${renderSoliOwl('celebrate', 132)}</div>
      <div><span style="padding:5px 14px;border-radius:999px;background:#fde047;color:#78350f;font-size:14px;font-weight:900">⭐ +60 별 획득!</span><h2 style="margin:10px 0 0;font-size:22px;font-weight:900">${state.childName}야, 마법 카드 5장 완성! 🎉</h2></div>
      ${theater.unlockedCrown ? `<div style="padding:10px;border-radius:16px;background:#ede9fe;border:2px solid #8b5cf6;color:#4c1d95;font-size:13px;font-weight:900">👑 새 보물 해금! 솔이 쌤 방에 '황금 한자 왕관'이 열렸어요!</div>` : ''}
      <div class="grid-5">${book.hanja.map(h => { const st = ELEMENT_STYLES[h.elem] || ELEMENT_STYLES.magic; return `<div style="border-radius:16px;padding:10px 4px;background:${st.bg};border:2px solid ${st.border}"><div style="font-size:24px;font-weight:900">${h.char}</div><div style="font-size:11px;font-weight:900;margin-top:4px">${h.hun} ${h.eum}</div></div>`; }).join('')}</div>
      <div class="stack-sm">
        <button type="button" class="jelly-btn jelly-purple" style="width:100%;height:54px;border-radius:18px;font-size:15px" onclick="openParentLounge('discuss',${book.id})">👨‍👧 엄마·아빠와 도란도란 이야기 카드 열기!</button>
        <div class="grid-2"><button type="button" class="jelly-btn jelly-gold" style="height:48px;border-radius:16px;font-size:14px" onclick="switchKidTab('room')">🦉 솔이 쌤 꾸미기</button><button type="button" class="jelly-btn jelly-green" style="height:48px;border-radius:16px;font-size:14px" onclick="switchKidTab('map')">🗺️ 모험 지도로!</button></div>
      </div>
    </section>
  `;
}

function openReversalChallenge(bookId, hIdx) {
  playSfx('sparkle');
  const b = state.books.find(x => x.id === bookId); const h = b.hanja[hIdx];
  const opts = [{ text: `${h.hun} ${h.eum} (${h.examples[0]})`, ok: true }, { text: '나무 목 (목요일)', ok: false }, { text: '돌 석 (보석)', ok: false }].sort(() => Math.random() - 0.5);
  openModal(`<div class="stack-md" style="text-align:center"><div class="row-between"><span style="padding:4px 10px;border-radius:999px;background:#fef3c7;color:#b45309;font-size:12px;font-weight:900">🏆 깜짝 복습 미션!</span><button type="button" onclick="closeModal()">✕</button></div><div style="width:104px;height:104px;margin:0 auto;border-radius:26px;font-size:60px;font-weight:900;display:flex;align-items:center;justify-content:center;background:${(ELEMENT_STYLES[h.elem]||ELEMENT_STYLES.fire).bg};border:4px solid ${(ELEMENT_STYLES[h.elem]||ELEMENT_STYLES.fire).border}">${h.char}</div><h3 style="margin:0;font-size:20px;font-weight:900">이 한자, 이제 엄청 쉽지?!</h3><div class="stack-sm">${opts.map(o => `<button type="button" class="jelly-btn jelly-white" style="width:100%;height:50px;border-radius:16px;font-size:15px" onclick="checkReversal(${bookId},${hIdx},${o.ok})">${escapeHtml(o.text)}</button>`).join('')}</div><div id="rev-fb" class="hidden"></div></div>`);
}

function checkReversal(bookId, hIdx, ok) {
  const b = state.books.find(x => x.id === bookId); const h = b.hanja[hIdx]; const fb = document.getElementById('rev-fb'); fb.classList.remove('hidden');
  if (ok) {
    const key = `${bookId}-${h.char}`; const first = state.reversalSolved.length === 0;
    if (!state.reversalSolved.includes(key)) { state.reversalSolved.push(key); h.hintUsedBefore = false; state.stars += 40; saveState(); }
    playSfx('fanfare'); triggerSparkleBurst(26);
    fb.innerHTML = `<div style="padding:14px;border-radius:18px;background:#dcfce7;border:2px solid #4ade80;color:#166534;font-weight:900" class="stack-sm"><div>🎉 예전엔 어려웠는데 혼자서 바로 맞혔어! (+40⭐)</div>${first ? '<div style="font-size:12px;color:#5b21b6">👓 솔이 쌤 방에 똑똑이 별안경이 열렸어요!</div>' : ''}<button type="button" class="jelly-btn jelly-green" style="height:40px;border-radius:12px;font-size:13px" onclick="closeModal();render();">신난다! 확인</button></div>`;
    speakText('우와! 저번에는 힌트가 필요했는데, 오늘은 혼자서 바로 맞혔네!', { force: true });
  } else { playSfx('pop'); fb.innerHTML = `<div style="padding:10px;border-radius:14px;background:#fef3c7;color:#92400e;font-weight:900;font-size:13px">힌트 요정 🧚 "${h.meaning}" — 다시 골라볼까?</div>`; }
}

function openParentLounge(tab = 'report', targetId = null) {
  playSfx('pop'); parentTab = tab; if (tab === 'discuss' && targetId) parentSelectedBookId = targetId; renderParentModal(tab === 'scan' ? targetId : null);
}

function renderParentModal(scanVol = null) {
  const tabs = [['report','📊 성장'],['discuss','👨‍👧 토의'],['scan','📸 책등록'],['settings','⚙️ 설정']];
  let body = '';
  if (parentTab === 'report') {
    const prev = state.weeklyStats[state.weeklyStats.length - 2], cur = state.weeklyStats[state.weeklyStats.length - 1], maxBar = Math.max(...state.weeklyStats.map(w => w.avgChars), 50);
    body = `<div class="stack-md"><div class="grid-3"><div class="panel-card" style="padding:10px;text-align:center"><div style="font-size:11px;color:#64748b">평균 말하기</div><div style="font-size:18px;font-weight:900">${cur.avgChars}자</div></div><div class="panel-card" style="padding:10px;text-align:center"><div style="font-size:11px;color:#64748b">혼자 맞힘</div><div style="font-size:18px;font-weight:900">${cur.soloRate}%</div></div><div class="panel-card" style="padding:10px;text-align:center"><div style="font-size:11px;color:#64748b">이유 말하기</div><div style="font-size:18px;font-weight:900">${cur.reasons}회</div></div></div><div class="panel-card"><div style="font-size:12px;font-weight:800;color:#64748b;margin-bottom:6px">주간 평균 말하기 글자 수 추이</div><svg viewBox="0 0 320 116" style="width:100%;height:112px">${state.weeklyStats.map((w,i)=>{const x=22+i*74,h=Math.max(14,Math.round((w.avgChars/maxBar)*64)),y=86-h,last=i===state.weeklyStats.length-1;return `<g><rect x="${x}" y="${y}" width="44" height="${h}" rx="8" fill="${last?'#684df0':'#c4b5fd'}"/><text x="${x+22}" y="${y-6}" text-anchor="middle" font-size="12" font-weight="800" fill="#1e293b">${w.avgChars}자</text><text x="${x+22}" y="106" text-anchor="middle" font-size="12" fill="#64748b">${w.label}</text></g>`;}).join('')}</svg></div><div class="stack-sm"><div style="font-size:13px;font-weight:800">💌 이달의 최고의 한마디</div>${state.quotes.map(q=>`<div class="panel-card" style="padding:12px"><div style="font-size:14px;font-weight:800">${escapeHtml(q.text)}</div><div style="font-size:12px;color:#64748b;margin-top:2px">${escapeHtml(q.bookTitle)} · ${escapeHtml(q.dateLabel)}</div></div>`).join('')}</div></div>`;
  } else if (parentTab === 'discuss') {
    const regs = state.books.filter(b => b.registered); const b = regs.find(x => x.id === parentSelectedBookId) || regs[0];
    body = `<div class="stack-md"><div style="display:flex;gap:6px;overflow-x:auto">${regs.map(x=>`<button type="button" class="p-btn ${x.id===b.id?'p-btn-primary':'p-btn-soft'}" style="height:34px;border-radius:999px;white-space:nowrap" onclick="parentSelectedBookId=${x.id};renderParentModal();">${x.vol}권 · ${escapeHtml(x.shortTitle||x.title)}</button>`).join('')}</div>${b.discussionCards.map((c,i)=>`<div class="panel-card stack-sm" style="padding:12px"><div class="row-between"><div style="font-size:14px;font-weight:800">Q${i+1}. "${escapeHtml(c.q)}"</div><button type="button" onclick="speakParentCard(${b.id},${i})">🔊</button></div><div style="font-size:12px;color:#475569;background:#f8fafc;padding:8px;border-radius:10px">💡 ${escapeHtml(c.tip)}</div></div>`).join('')}<form onsubmit="saveParentQuote(event,${b.id})" class="stack-sm"><input id="p-quote" type="text" class="p-input" placeholder="✨ 오늘 아이가 한 멋진 말 기록" /><input id="p-memo" type="text" class="p-input" value="${escapeHtml(b.parentNote||'')}" placeholder="📝 부모님 관찰 메모" /><button type="submit" class="p-btn p-btn-primary" style="width:100%">메모 & 명언 저장</button></form></div>`;
  } else if (parentTab === 'scan') {
    let nv = scanVol || 4; if (!scanVol) for (let v = 1; v <= 30; v++) if (!state.books.some(b => b.vol === v)) { nv = v; break; }
    body = `<div class="stack-sm"><label class="panel-card" style="border-style:dashed;text-align:center;cursor:pointer"><input type="file" accept="image/*" capture="environment" class="hidden" onchange="handleScanFile(event)" /><div id="scan-preview"><div style="font-size:28px">📷</div><div style="font-size:14px;font-weight:800">책 표지·페이지 찍기 / 선택</div></div></label><div class="grid-2"><button type="button" id="btn-ai-scan" class="p-btn p-btn-primary" onclick="runAiScan()">✨ AI 사진 분석</button><button type="button" class="p-btn p-btn-soft" onclick="fillDemoBook4()">⚡ 4권 샘플 체험</button></div><form onsubmit="registerNewBook(event)" class="stack-sm"><div class="grid-3"><input id="reg-vol" type="number" class="p-input" value="${nv}" required /><input id="reg-title" type="text" class="p-input" style="grid-column:span 2" required placeholder="책 제목" /></div><input id="reg-hanja" type="text" class="p-input" required placeholder="馬:말 마, 犬:개 견, 牛:소 우, 羊:양 양, 鳥:새 조" /><textarea id="reg-summary" rows="2" class="p-textarea" required placeholder="간단 줄거리 2~3줄"></textarea><button type="submit" class="p-btn p-btn-primary" style="width:100%">🗺️ 모험 지도에 책 깨우기!</button></form></div>`;
  } else {
    const voices = [
      { id: 'Aoede', label: 'Aoede · 밝은 동화쌤' },
      { id: 'Kore', label: 'Kore · 차분한 낭독쌤' },
      { id: 'Leda', label: 'Leda · 상냥한 다정쌤' },
      { id: 'Puck', label: 'Puck · 활기찬 모험대장' }
    ];
    body = `<form onsubmit="saveParentSettings(event)" class="stack-md">
      <div class="grid-3">
        <input id="set-name" type="text" class="p-input" style="grid-column:span 2" value="${escapeHtml(state.childName)}" required />
        <input id="set-age" type="number" class="p-input" value="${state.childAge}" required />
      </div>
      <div class="panel-card stack-sm" style="background:#f8fafc">
        <div class="row-between">
          <label style="font-size:12px;font-weight:900">🗣️ 사람 같은 AI 목소리 & 아이폰/태블릿 음성 인식</label>
          <span style="font-size:11px;font-weight:800;color:${state.apiKey ? '#16a34a' : '#d97706'}">${state.apiKey ? '자연 AI 보이스 ON' : '기본 기계음'}</span>
        </div>
        <input id="set-apikey" type="password" class="p-input" value="${escapeHtml(state.apiKey)}" placeholder="Gemini API 키 (AIza...)" />
        <div class="grid-2">${voices.map(v => `<label style="display:flex;align-items:center;gap:6px;padding:8px;border-radius:10px;border:1.5px solid ${(state.voiceName||'Aoede')===v.id?'#684df0':'#e2e8f0'};background:#fff;font-size:12px;font-weight:800;cursor:pointer"><input type="radio" name="voiceName" value="${v.id}" ${(state.voiceName||'Aoede')===v.id?'checked':''}/><span>${v.label}</span></label>`).join('')}</div>
        <div class="grid-2">
          <button type="button" class="p-btn p-btn-soft" onclick="previewSelectedVoice()">🔊 목소리 미리듣기</button>
          <button type="button" class="p-btn p-btn-soft" onclick="testParentMicPermission()">🎙️ 마이크 권한 확인</button>
        </div>
        <div id="parent-diag-box" class="hidden" style="background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:10px;font-size:12px;color:#334155"></div>
        <div style="font-size:11px;color:#64748b;line-height:1.45">Gemini API 키 1개만 넣으면 <b>사람 같은 동화 선생님 AI 보이스</b>, <b>아이폰·태블릿 완벽 호환 음성 듣기</b>, <b>책 사진 인식</b>이 한 번에 켜져요.</div>
      </div>
      <button type="submit" class="p-btn p-btn-primary" style="width:100%">설정 저장</button>
      <button type="button" class="p-btn p-btn-soft" style="width:100%;color:#dc2626" onclick="state=structuredClone(DEFAULT_STATE);saveState();closeModal();switchKidTab('map');showToast('초기화 완료');">데이터 초기화</button>
    </form>`;
  }

  openModal(`<div class="stack-md"><div class="row-between" style="border-bottom:1px solid #e2e8f0;padding-bottom:10px"><div><div style="font-size:12px;font-weight:800;color:#684df0">🔒 엄마·아빠 전용 공간</div><div style="font-size:15px;font-weight:900">부모님 관리 도구</div></div><button type="button" class="p-btn p-btn-soft" style="height:34px" onclick="closeModal();render();">아이 화면으로</button></div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;background:#f1f5f9;padding:4px;border-radius:14px">${tabs.map(([k,l])=>`<button type="button" class="p-btn ${parentTab===k?'p-btn-primary':''}" style="height:34px;font-size:12px;border-radius:10px" onclick="parentTab='${k}';renderParentModal();">${l}</button>`).join('')}</div>${body}</div>`);
}

async function previewSelectedVoice() {
  const keyIn = document.getElementById('set-apikey')?.value.trim() || '';
  const vr = document.querySelector('input[name="voiceName"]:checked');
  const voice = vr ? vr.value : (state.voiceName || 'Aoede');
  const diag = document.getElementById('parent-diag-box');
  if (keyIn) {
    state.apiKey = keyIn; state.voiceName = voice; saveState();
    if (diag) { diag.classList.remove('hidden'); diag.textContent = `✨ Gemini 자연 AI 목소리(${voice})를 불러오는 중...`; }
    await speakText(`안녕 ${state.childName}야! 나는 너랑 함께 한자 마법섬을 탐험할 솔이 쌤이야! 반가워!`, { force: true, voiceName: voice });
    if (diag) diag.textContent = `✅ ${voice} 자연 AI 목소리 재생을 시도했어요!`;
  } else {
    if (diag) { diag.classList.remove('hidden'); diag.textContent = 'ℹ️ API 키가 비어 있어 브라우저 기본 목소리로 재생합니다. Gemini API 키를 넣으면 사람 같은 AI 목소리로 바뀌어요!'; }
    speakText(`안녕 ${state.childName}야! 나는 솔이 쌤이야!`, { force: true, useBrowserOnly: true });
  }
}

async function testParentMicPermission() {
  const diag = document.getElementById('parent-diag-box');
  if (diag) { diag.classList.remove('hidden'); diag.textContent = '🎙️ 마이크 권한 확인 중...'; }
  if (!navigator.mediaDevices?.getUserMedia) { if (diag) diag.textContent = getMicBlockedNotice(null); return; }
  try {
    const s = await navigator.mediaDevices.getUserMedia({ audio: true });
    s.getTracks().forEach(t => t.stop());
    if (diag) diag.textContent = '✅ 마이크 권한이 허용되었어요! 이제 극장에서 바로 말할 수 있습니다.';
  } catch (err) { if (diag) diag.textContent = getMicBlockedNotice(err); }
}

function speakParentCard(bid, idx) { const b = state.books.find(x => x.id === bid); if (b?.discussionCards?.[idx]) speakText(b.discussionCards[idx].q, { force: true }); }
function saveParentQuote(e, bid) { e.preventDefault(); const b = state.books.find(x => x.id === bid); const q = document.getElementById('p-quote').value.trim(); const m = document.getElementById('p-memo').value.trim(); if (b) b.parentNote = m; if (q) state.quotes.unshift({ id: 'q-' + Date.now(), bookTitle: b.title, dateLabel: '오늘', text: `"${q.replace(/^"|"$/g,'')}"` }); saveState(); showToast('💌 저장했어요!'); renderParentModal(); }
function handleScanFile(e) { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => { scannedPhotoData = { base64: r.result.split(',')[1], mimeType: f.type || 'image/jpeg' }; document.getElementById('scan-preview').innerHTML = `<img src="${r.result}" style="max-height:120px;margin:0 auto;border-radius:10px"/><div style="font-size:12px;font-weight:800;color:#16a34a;margin-top:4px">사진 준비 완료!</div>`; }; r.readAsDataURL(f); }
async function runAiScan() { if (!state.apiKey) return showToast('설정 탭에서 Gemini API 키를 넣어주세요!'); if (!scannedPhotoData) return showToast('먼저 사진을 선택해 주세요!'); const btn = document.getElementById('btn-ai-scan'); btn.textContent = '🔄 분석중...'; const ai = await callGeminiBookScan(scannedPhotoData.base64, scannedPhotoData.mimeType, parseInt(document.getElementById('reg-vol').value,10)||4); btn.textContent = '✨ AI 사진 분석'; if (!ai) return showToast('분석 실패'); window._pendingAi = ai; document.getElementById('reg-title').value = ai.title||''; document.getElementById('reg-summary').value = ai.summary||''; document.getElementById('reg-hanja').value = (ai.hanja||[]).map(h=>`${h.char}:${h.hun} ${h.eum}`).join(', '); showToast('✨ AI 분석 완료!'); }
function fillDemoBook4() { window._pendingAi = null; document.getElementById('reg-vol').value = 4; document.getElementById('reg-title').value = '들판을 달리는 동물 친구들'; document.getElementById('reg-hanja').value = '馬:말 마, 犬:개 견, 牛:소 우, 羊:양 양, 鳥:새 조'; document.getElementById('reg-summary').value = '넓은 들판에서 말(馬), 소(牛), 강아지(犬), 양(羊), 새(鳥)가 힘을 합쳐 아기 양을 찾아주는 이야기입니다.'; showToast('⚡ 4권 샘플 채움!'); }
function registerNewBook(e) {
  e.preventDefault(); const vol = parseInt(document.getElementById('reg-vol').value, 10); const title = document.getElementById('reg-title').value.trim(); const summary = document.getElementById('reg-summary').value.trim(); const ai = window._pendingAi; const elems = ['nature','earth','fire','water','magic'];
  const hanja = ai?.hanja?.length ? ai.hanja.map((h,i)=>({...h,elem:h.elem||elems[i%5],hintUsedBefore:false})) : document.getElementById('reg-hanja').value.split(',').map((p,i)=>{const [ch,rest]=p.trim().split(':');const [hun='한자',eum='']=(rest||'').trim().split(/\s+/);return {char:(ch||'字').trim(),hun,eum,elem:elems[i%5],meaning:`이야기 속 '${hun} ${eum}' 글자`,examples:[hun,`${eum||hun} 단어`],hintUsedBefore:false};}).filter(h=>h.char);
  const nb = { id: Date.now(), vol, emoji: ai?.emoji || '🐴', title, shortTitle: ai?.shortTitle || title.slice(0,8), registered: true, completedCount: 0, lastReadDate: null, summary, hanja, storyQuestion: ai?.storyQuestion || `"${title}"에서 어떤 신나는 일이 있었어?`, storyFollowUp: ai?.storyFollowUp || '그때 주인공은 왜 그렇게 했을까?', keywords: ai?.keywords || title.split(/\s+/).concat(hanja.map(h=>h.hun)), quizHanjaIndex: 0, roleReversalPrompt: ai?.roleReversalPrompt || `이번엔 네가 선생님이야! "${hanja[0].hun} ${hanja[0].eum}(${hanja[0].char})"를 설명해 줄래?`, discussionCards: ai?.discussionCards || [{q:`"${title}"에서 제일 좋았던 장면은?`,tip:'부모님 생각도 들려주세요.'},{q:'주인공이라면 어떻게 했을까?',tip:'상상을 칭찬해 주세요.'},{q:'제일 멋진 한자는?',tip:'손가락으로 허공에 그려보세요.'}], parentNote: '' };
  const idx = state.books.findIndex(b => b.vol === vol); if (idx >= 0) state.books[idx] = nb; else state.books.push(nb); state.books.sort((a,b)=>a.vol-b.vol); window._pendingAi = null; saveState(); closeModal(); playSfx('fanfare'); triggerSparkleBurst(20); startBookTheater(nb.id);
}
function saveParentSettings(e) { e.preventDefault(); state.childName = document.getElementById('set-name').value.trim()||'지우'; state.childAge = parseInt(document.getElementById('set-age').value,10)||8; state.apiKey = document.getElementById('set-apikey').value.trim(); const vr = document.querySelector('input[name="voiceName"]:checked'); if (vr) state.voiceName = vr.value; saveState(); showToast('⚙️ 목소리와 설정을 저장했어요!'); renderParentModal(); }

function openModal(html) { document.getElementById('modal-panel').innerHTML = html; document.getElementById('modal-backdrop').classList.add('open'); }
function closeModal() { document.getElementById('modal-backdrop').classList.remove('open'); }
document.getElementById('modal-backdrop').addEventListener('click', e => { if (e.target.id === 'modal-backdrop') { closeModal(); render(); } });

render();
