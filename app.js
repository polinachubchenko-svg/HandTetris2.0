const gameCanvas = document.getElementById("game");
const g = gameCanvas.getContext("2d");

const BASE_CANVAS_W = 720;
const BASE_CANVAS_H = 920;
/** Extra backing height on phone — room for lowering the tray strip. */
const PHONE_TRAY_DROP_PX = 150;
/** Phone: запас высоты канваса — полосу лотка визуально ниже (расширение H, без второго сдвига в trayTopPx). */
const PHONE_TRAY_LOWER_PX = 130;
/** Отступ нижней границы лотка от края канваса (только телефон, исправляет обрезку). */
const TRAY_BOTTOM_INSET_PHONE = 16;
/** Сдвиг полосы с предложенными фигурами вниз (слоты + хит-тест); 0 — исходная позиция лотка. */
const TRAY_SLOTS_SHIFT_DOWN_PX = 0;
/** Phone-only vertical shift applied to board + (with taller canvas) tray. */
const PHONE_BOTH_GRIDS_SHIFT_PX = 150;
/** Phone: cell size multiplier vs base (was ~2×; slightly reduced). */
const PHONE_BOARD_CELL_MULT = 1.82;
const PHONE_LAYOUT_MQ = `(max-width: 560px)`;

function isPhoneLayout() {
  return window.matchMedia(PHONE_LAYOUT_MQ).matches;
}

function phoneCanvasExtraHeightPx() {
  return isPhoneLayout()
    ? PHONE_TRAY_DROP_PX + PHONE_BOTH_GRIDS_SHIFT_PX + PHONE_TRAY_LOWER_PX + TRAY_SLOTS_SHIFT_DOWN_PX
    : 0;
}

function syncGameCanvasBackingSize() {
  const nextH = BASE_CANVAS_H + phoneCanvasExtraHeightPx();
  if (gameCanvas.width !== BASE_CANVAS_W || gameCanvas.height !== nextH) {
    gameCanvas.width = BASE_CANVAS_W;
    gameCanvas.height = nextH;
  }
}

syncGameCanvasBackingSize();
window.addEventListener("resize", syncGameCanvasBackingSize);

const video = document.getElementById("video");
const startBtn = document.getElementById("startBtn");
const scoreEl = document.getElementById("score");
const clenchesEl = document.getElementById("clenches");

const gameOverEl = document.getElementById("gameOver");
const bestScoreEl = document.getElementById("bestScore");
const finalScoreEl = document.getElementById("finalScore");
const finalClenchesEl = document.getElementById("finalClenches");
const finalTimeEl = document.getElementById("finalTime");
const restartBtn = document.getElementById("restartBtn");
const historyBtn = document.getElementById("historyBtn");
const historyEl = document.getElementById("history");
const historyListEl = document.getElementById("historyList");
const historyCloseBtn = document.getElementById("historyCloseBtn");

const timerEl = document.getElementById("timer");

// ---------- Intro flow ----------
const introEl = document.getElementById("intro");
const readyEl = document.getElementById("ready");
const gameAppEl = document.getElementById("gameApp");
const gameShellEl = document.getElementById("gameShell");
const nextBtn = document.getElementById("nextBtn");
const playBtn = document.getElementById("playBtn");
const rulesBtn = document.getElementById("rulesBtn");
const pauseBtn = document.getElementById("pauseBtn");
const homeBtn = document.getElementById("homeBtn");

let gamePaused = false;
let pausedWallAt = null;

// ---------- i18n ----------
const LANG_KEY = "block_blast_hand_lang";
const langMenu = document.getElementById("langMenu");

const i18n = {
  en: {
    introTitle: "Rules & controls",
    introGoal: "<b>Goal</b>: place blocks on the board. Fill complete rows or columns — they clear and you score points.",
    introHow: "<b>How to play</b>:",
    introLi1: "Move your palm over a piece in the tray — it will “grab”.",
    introLi2: "Move your palm to drag the piece.",
    introLi3: "Clench then release your fist to place (if it fits).",
    introLi4: "No camera: use the mouse. Hold LMB = “fist”.",
    next: "NEXT",
    play: "PLAY",
    readyTitle: "Have a great game!",
    readyText: "Press <b>PLAY</b> to open the game.",
    gameTitle: "Tetris — hand control",
    scoreLabel: "Score",
    clenchesLabel: "Clenches",
    timerLabel: "Time",
    rules: "Rules",
    enableCamera: "Enable camera",
    cameraOn: "Camera on",
    gameOverTitle: "Game Over",
    bestScoreLabel: "High score",
    finalScoreLabel: "Score",
    finalClenchesLabel: "Clenches",
    finalTimeLabel: "Time",
    history: "History",
    historyTitle: "History",
    close: "Close",
    historyEmpty: "No games yet.",
    historyClenches: "Clenches",
    historyTime: "Time",
    restart: "Restart",
    alertMediapipe: "Failed to load MediaPipe Hands. Check your connection/adblock.",
    alertCamera: "Camera start failed. Please allow camera access in the browser.",
    langMenuAria: "Interface language",
    langBtnAria: "Choose language",
    landingGoGame: "Go to game",
    landingAboutOpen: "About the game",
    landingAboutTitle: "About the game",
    landingAboutBack: "Back",
    landingAboutLead:
      "During my school internship I was lucky to take part in the MoveMe project.",
    landingAboutP2:
      "It supports recovery after injury or stroke — and supports people living with mobility limitations.",
    landingAboutP3:
      "A team of designers and developers builds a solution that helps people feel progress, confidence and engagement during rehabilitation.",
    landingAboutHintTry: "Try my take on this kind of exercise:",
    landingAboutHintTeam: "Meet the team and the project:",
    landingAboutLinkLbl: "moveme.as · team",
    pauseAria: "Pause game",
    resumeAria: "Resume game",
    homeAria: "Home — start screen",
    toolbarAria: "Game controls",
    statsAria: "Score and time",
  },
  uk: {
    introTitle: "Правила та керування",
    introGoal: "<b>Мета</b>: розміщуй блоки на полі. Заповнюй повні рядки або стовпці — вони очищаються, а ти отримуєш очки.",
    introHow: "<b>Як грати</b>:",
    introLi1: "Наведи долоню на фігуру внизу — вона “схопиться”.",
    introLi2: "Рухай долонею, щоб перетягувати фігуру.",
    introLi3: "Стисни кулак і відпусти, щоб поставити (якщо поміщається).",
    introLi4: "Без камери: користуйся мишкою. Затисни ЛКМ = “кулак”.",
    next: "ДАЛІ",
    play: "ГРАТИ",
    readyTitle: "Гарної гри!",
    readyText: "Натисни <b>ГРАТИ</b>, щоб відкрити гру.",
    gameTitle: "Tetris — керування рукою",
    scoreLabel: "Рахунок",
    clenchesLabel: "Стиснення",
    timerLabel: "Час",
    rules: "Правила",
    enableCamera: "Увімкнути камеру",
    cameraOn: "Камера увімкнена",
    gameOverTitle: "Гру завершено",
    bestScoreLabel: "Рекорд",
    finalScoreLabel: "Рахунок",
    finalClenchesLabel: "Стиснення",
    finalTimeLabel: "Час",
    history: "Історія",
    historyTitle: "Історія",
    close: "Закрити",
    historyEmpty: "Поки що немає ігор.",
    historyClenches: "Стиснення",
    historyTime: "Час",
    restart: "Заново",
    alertMediapipe: "Не вдалося завантажити MediaPipe Hands. Перевір інтернет або adblock.",
    alertCamera: "Не вдалося запустити камеру. Дозволь доступ до камери в браузері.",
    langMenuAria: "Мова інтерфейсу",
    langBtnAria: "Обрати мову",
    landingGoGame: "До гри",
    landingAboutOpen: "Про гру",
    landingAboutTitle: "Про гру",
    landingAboutBack: "Назад",
    landingAboutLead:
      "Під час шкільної практики мені пощастило взяти участь у проєкті MoveMe.",
    landingAboutP2:
      "Це проєкт відновлення людей після травм, інсульту або для тих, у кого є обмеження рухливості.",
    landingAboutP3:
      "Над рішенням працюють дизайнер і розробники, їм важливо, щоб люди відчували прогрес, впевненість і захоплення під час відновлення.",
    landingAboutHintTry: "Спробувати мій формат вправи:",
    landingAboutHintTeam: "Познайомитися з командою та проєктом:",
    landingAboutLinkLbl: "moveme.as · команда проєкту",
    pauseAria: "Пауза",
    resumeAria: "Продовжити",
    homeAria: "На головний екран",
    toolbarAria: "Керування грою",
    statsAria: "Рахунок і час",
  },
  de: {
    introTitle: "Regeln & Steuerung",
    introGoal: "<b>Ziel</b>: Platziere Blöcke auf dem Feld. Fülle ganze Reihen oder Spalten — sie werden gelöscht und du bekommst Punkte.",
    introHow: "<b>So spielst du</b>:",
    introLi1: "Bewege deine Handfläche über ein Teil in der Ablage — es wird “gegriffen”.",
    introLi2: "Bewege die Handfläche, um das Teil zu ziehen.",
    introLi3: "Ball die Faust und lass wieder los, um zu platzieren (wenn es passt).",
    introLi4: "Ohne Kamera: benutze die Maus. LMB halten = “Faust”.",
    next: "WEITER",
    play: "SPIELEN",
    readyTitle: "Viel Spaß beim Spielen!",
    readyText: "Drücke <b>SPIELEN</b>, um das Spiel zu öffnen.",
    gameTitle: "Tetris — Handsteuerung",
    scoreLabel: "Punkte",
    clenchesLabel: "Faust",
    timerLabel: "Zeit",
    rules: "Regeln",
    enableCamera: "Kamera aktivieren",
    cameraOn: "Kamera an",
    gameOverTitle: "Spiel vorbei",
    bestScoreLabel: "Rekord",
    finalScoreLabel: "Punkte",
    finalClenchesLabel: "Faust",
    finalTimeLabel: "Zeit",
    history: "Verlauf",
    historyTitle: "Verlauf",
    close: "Schließen",
    historyEmpty: "Noch keine Spiele.",
    historyClenches: "Faust",
    historyTime: "Zeit",
    restart: "Neustart",
    alertMediapipe: "MediaPipe Hands konnte nicht geladen werden. Prüfe Internet/Adblock.",
    alertCamera: "Kamera-Start fehlgeschlagen. Bitte erlaube Kamerazugriff im Browser.",
    langMenuAria: "Sprache der Oberfläche",
    langBtnAria: "Sprache wählen",
    landingGoGame: "Zum Spiel",
    landingAboutOpen: "Über das Spiel",
    landingAboutTitle: "Über das Spiel",
    landingAboutBack: "Zurück",
    landingAboutLead:
      "Während meines Schülerpraktikums durfte ich am MoveMe-Projekt teilnehmen.",
    landingAboutP2:
      "Es richtet sich an Menschen in der Rehabilitation nach Verletzung oder Schlaganfall sowie an eingeschränkte Beweglichkeit.",
    landingAboutP3:
      "Designerinnen und Entwickler arbeiten daran, Lösungen zu schaffen, die Fortschritt, Selbstvertrauen und Motivation beim Genesen stärken.",
    landingAboutHintTry: "Meine mögliche Übungsidee ausprobieren:",
    landingAboutHintTeam: "Team und Projekt kennenlernen:",
    landingAboutLinkLbl: "moveme.as · Team",
    pauseAria: "Pausieren",
    resumeAria: "Weiter",
    homeAria: "Startbildschirm",
    toolbarAria: "Spiele-Steuerung",
    statsAria: "Punkte und Zeit",
  },
  ru: {
    introTitle: "Правила и управление",
    introGoal:
      "<b>Цель</b>: расставляйте блоки на поле. Заполняйте целиком строки или столбцы — они очищаются, вы получаете очки.",
    introHow: "<b>Как играть</b>:",
    introLi1: "Наведите ладонь на фигуру снизу — она «схватится».",
    introLi2: "Двигайте ладонью, перетаскивая фигуру.",
    introLi3: "Сожмите кулак и отпустите, чтобы поставить (если помещается).",
    introLi4: "Без камеры: используйте мышь. Зажмите ЛКМ = «кулак».",
    next: "ДАЛЕЕ",
    play: "ИГРАТЬ",
    readyTitle: "Удачи в игре!",
    readyText: "Нажмите <b>ИГРАТЬ</b>, чтобы открыть игру.",
    gameTitle: "Tetris — управление рукой",
    scoreLabel: "Очки",
    clenchesLabel: "Хват",
    timerLabel: "Время",
    rules: "Правила",
    enableCamera: "Включить камеру",
    cameraOn: "Камера включена",
    gameOverTitle: "Игра окончена",
    bestScoreLabel: "Рекорд",
    finalScoreLabel: "Очки",
    finalClenchesLabel: "Хватов",
    finalTimeLabel: "Время",
    history: "История",
    historyTitle: "История",
    close: "Закрыть",
    historyEmpty: "Пока нет сыгранных партий.",
    historyClenches: "Хват",
    historyTime: "Время",
    restart: "Заново",
    alertMediapipe: "Не удалось загрузить MediaPipe Hands. Проверьте интернет или блокировщик рекламы.",
    alertCamera: "Не удалось включить камеру. Разрешите доступ в настройках браузера.",
    langMenuAria: "Язык интерфейса",
    langBtnAria: "Выбор языка",
    landingGoGame: "Перейти к игре",
    landingAboutOpen: "Узнать о игре",
    landingAboutTitle: "О игре",
    landingAboutBack: "Назад",
    landingAboutLead: "Во время школьной практики мне посчастливилось принять участие в проекте MoveMe.",
    landingAboutP2:
      "Это проект, нацеленный на восстановление людей после травм, инсульта или для тех, кто живёт с ограничениями подвижности.",
    landingAboutP3:
      "Он разрабатывается командой дизайнеров и разработчиков, которые заинтересованы в том, чтобы создать решение, помогающее людям чувствовать прогресс, уверенность и увлечённость во время восстановления.",
    landingAboutHintTry: "Попробовать мой возможный формат упражнения:",
    landingAboutHintTeam: "Познакомиться с командой и проектом:",
    landingAboutLinkLbl: "moveme.as · команда проекта",
    pauseAria: "Пауза",
    resumeAria: "Продолжить",
    homeAria: "На главный экран",
    toolbarAria: "Управление игрой",
    statsAria: "Счёт и время",
  },
};

let currentLang = "ru";

function t(key) {
  return (i18n[currentLang] && i18n[currentLang][key]) || i18n.en[key] || "";
}

function setHTML(id, html) {
  const el = document.getElementById(id);
  if (el) el.innerHTML = html;
}

function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function closeLangMenu() {
  langMenu?.classList.add("hidden");
  document.getElementById("landingLangMenu")?.classList.add("hidden");
  const lb = document.getElementById("landingLangBtn");
  if (lb) lb.setAttribute("aria-expanded", "false");
}

function syncPauseUi() {
  if (!pauseBtn) return;
  const symPause = pauseBtn.querySelector(".topbar-iconBtn__pause");
  const symPlay = pauseBtn.querySelector(".topbar-iconBtn__play");
  if (!symPause || !symPlay) return;
  if (gamePaused) {
    symPause.classList.add("hidden");
    symPlay.classList.remove("hidden");
    pauseBtn.setAttribute("aria-pressed", "true");
    pauseBtn.setAttribute("aria-label", t("resumeAria"));
  } else {
    symPause.classList.remove("hidden");
    symPlay.classList.add("hidden");
    pauseBtn.setAttribute("aria-pressed", "false");
    pauseBtn.setAttribute("aria-label", t("pauseAria"));
  }
}

function applyLanguage() {
  setText("introTitle", t("introTitle"));
  setHTML("introGoal", t("introGoal"));
  setHTML("introHow", t("introHow"));
  setText("introLi1", t("introLi1"));
  setText("introLi2", t("introLi2"));
  setText("introLi3", t("introLi3"));
  setText("introLi4", t("introLi4"));

  if (nextBtn) nextBtn.textContent = t("next");
  if (playBtn) playBtn.textContent = t("play");
  setText("readyTitle", t("readyTitle"));
  setHTML("readyText", t("readyText"));
  setText("scoreLabel", t("scoreLabel"));
  setText("clenchesLabel", t("clenchesLabel"));
  setText("timerLabel", t("timerLabel"));

  if (rulesBtn) rulesBtn.textContent = t("rules");

  if (startBtn) {
    const isOn = startBtn.disabled && startBtn.textContent && startBtn.textContent !== t("enableCamera");
    startBtn.textContent = isOn ? t("cameraOn") : t("enableCamera");
  }

  setText("gameOverTitle", t("gameOverTitle"));
  setText("bestScoreLabel", t("bestScoreLabel"));
  setText("finalScoreLabel", t("finalScoreLabel"));
  setText("finalClenchesLabel", t("finalClenchesLabel"));
  setText("finalTimeLabel", t("finalTimeLabel"));
  if (historyBtn) historyBtn.textContent = t("history");
  setText("historyTitle", t("historyTitle"));
  if (historyCloseBtn) historyCloseBtn.textContent = t("close");
  if (restartBtn) restartBtn.textContent = t("restart");

  const lgGo = document.getElementById("landingGoGameBtn");
  const lgGo2 = document.getElementById("landingAboutGoBtn");
  if (lgGo) lgGo.textContent = t("landingGoGame");
  if (lgGo2) lgGo2.textContent = t("landingGoGame");

  const aboutOpenBtn = document.getElementById("landingAboutOpen");
  if (aboutOpenBtn) aboutOpenBtn.textContent = t("landingAboutOpen");

  setText("landingAboutTitle", t("landingAboutTitle"));
  setText("landingAboutBack", t("landingAboutBack"));
  setText("landingAboutLead", t("landingAboutLead"));
  setText("landingAboutP2", t("landingAboutP2"));
  setText("landingAboutP3", t("landingAboutP3"));
  setText("landingAboutHintTry", t("landingAboutHintTry"));
  setText("landingAboutHintTeam", t("landingAboutHintTeam"));
  setText("landingAboutLinkLbl", t("landingAboutLinkLbl"));

  const langBtnLanding = document.getElementById("landingLangBtn");
  if (langBtnLanding) langBtnLanding.setAttribute("aria-label", t("langBtnAria"));
  const llm = document.getElementById("landingLangMenu");
  if (llm) llm.setAttribute("aria-label", t("langMenuAria"));

  if (homeBtn) homeBtn.setAttribute("aria-label", t("homeAria"));

  const gameStatsRegion = document.getElementById("gameStatsRegion");
  if (gameStatsRegion) gameStatsRegion.setAttribute("aria-label", t("statsAria"));

  const gameToolbar = document.getElementById("gameToolbar");
  if (gameToolbar) gameToolbar.setAttribute("aria-label", t("toolbarAria"));

  syncPauseUi();
}

function setLanguage(lang) {
  if (!i18n[lang]) lang = "ru";
  currentLang = lang;
  try {
    localStorage.setItem(LANG_KEY, currentLang);
  } catch {}
  applyLanguage();
}

try {
  const saved = localStorage.getItem(LANG_KEY);
  if (saved && i18n[saved]) currentLang = saved;
} catch {}

function show(el) {
  el?.classList.remove("hidden");
}
function hide(el) {
  el?.classList.add("hidden");
}

// Ensure a deterministic initial slide (helps with caching / refresh quirks).
show(introEl);
hide(readyEl);
hide(gameAppEl);
applyLanguage();
document.body.classList.remove("camera-on");

function goToReady() {
  closeLangMenu();
  hide(introEl);
  show(readyEl);
}

function startGameUI() {
  closeLangMenu();
  gameShellEl?.classList.add("bb-play-visible");
  hide(readyEl);
  show(gameAppEl);

  // Start loops only when the main screen is shown.
  if (!startGameUI._started) {
    startGameUI._started = true;
    updateHUD();
    draw();
    tickInput();
    if (!evaluateGameIntervalId)
      evaluateGameIntervalId = setInterval(evaluateGameState, 1000);
  }
  // Timer starts on first piece grab.
  stopTimer();
  gameStartedAt = 0;
  updateTimerUI();
}

nextBtn?.addEventListener("click", goToReady);
playBtn?.addEventListener("click", startGameUI);
rulesBtn?.addEventListener("click", () => {
  closeLangMenu();
  if (gamePaused) resumeGameplay();
  hide(gameAppEl);
  hide(readyEl);
  show(introEl);
});

pauseBtn?.addEventListener("click", (ev) => {
  ev.preventDefault();
  ev.stopPropagation();
  if (!startGameUI._started || gameOver) return;
  if (gamePaused) resumeGameplay();
  else pauseGameplay();
});

homeBtn?.addEventListener("click", (ev) => {
  ev.preventDefault();
  ev.stopPropagation();
  closeLangMenu();
  if (gamePaused) resumeGameplay();
  if (typeof window.bbReturnToLanding === "function") window.bbReturnToLanding();
});

window.addEventListener("click", () => closeLangMenu());

window.addEventListener("blockblast:set-lang", (ev) => {
  const lang = ev.detail && ev.detail.lang;
  if (!lang || !i18n[lang]) return;
  setLanguage(lang);
});

// ---------- Game config ----------
const BOARD_SIZE = 5;
const CELL = 74;

const UI = {
  pad: 26,
  trayH: 240,
  boardTop: 66,
};

// Move the tray slightly lower (closer to the bottom edge).
const TRAY_TOP_OFFSET = 44;

/** Desktop: shorter tray strip + nudge upward (toward the board). */
const DESKTOP_TRAY_LAYOUT_H = 186;
/** Compensates shorter `trayLayoutH` and lifts the strip further up. */
const DESKTOP_TRAY_RAISE_PX = 82;

function trayLayoutH() {
  return isPhoneLayout() ? UI.trayH : DESKTOP_TRAY_LAYOUT_H;
}

function trayTopPx() {
  const h = trayLayoutH();
  const panelDrawH = h - 36;
  if (isPhoneLayout()) {
    return gameCanvas.height - panelDrawH - TRAY_BOTTOM_INSET_PHONE + TRAY_SLOTS_SHIFT_DOWN_PX;
  }
  let top = gameCanvas.height - h + TRAY_TOP_OFFSET;
  top -= DESKTOP_TRAY_RAISE_PX;
  return top + TRAY_SLOTS_SHIFT_DOWN_PX;
}

function boardTopPx() {
  return UI.boardTop + (isPhoneLayout() ? PHONE_BOTH_GRIDS_SHIFT_PX : 0);
}

/** Board cell edge length in px; larger on phone (clamped to canvas width). */
function boardCellPx() {
  if (!isPhoneLayout()) return CELL;
  const maxCell = Math.floor((gameCanvas.width - 28) / BOARD_SIZE);
  return Math.min(Math.floor(CELL * PHONE_BOARD_CELL_MULT), maxCell);
}

function boardBoardPx() {
  return BOARD_SIZE * boardCellPx();
}

function boardLeftPx() {
  return Math.floor((gameCanvas.width - boardBoardPx()) / 2);
}

// ---------- VFX ----------
const particles = [];
let boardFlash = 0; // 0..1
const popTexts = [];
let celebrationFlash = 0; // 0..1 stronger screen glow for big clears

function hexToRgb(hex) {
  const h = hex.replace("#", "").trim();
  const v = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = Number.parseInt(v, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function spawnBurst(px, py, color, count = 16) {
  const { r, g: gg, b } = hexToRgb(color);
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 2.2 + Math.random() * 5.6;
    particles.push({
      x: px + (Math.random() - 0.5) * 6,
      y: py + (Math.random() - 0.5) * 6,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 1.2,
      life: 1,
      size: 2.2 + Math.random() * 3.8,
      r,
      g: gg,
      b,
    });
  }
}

function spawnPopText(text, x, y, color = "#fbbf24", scale = 1) {
  popTexts.push({
    text,
    x,
    y,
    vy: -1.4 - Math.random() * 0.8,
    life: 1,
    color,
    scale,
  });
}

function praiseForMove(linesCleared, comboCount) {
  if (linesCleared >= 4) return "LEGENDARY";
  if (linesCleared === 3) return comboCount >= 2 ? "INSANE" : "AMAZING";
  if (linesCleared === 2) return comboCount >= 2 ? "SUPER" : "GREAT";
  if (linesCleared === 1) return comboCount >= 3 ? "COOL" : "NICE";
  return comboCount >= 4 ? "ON FIRE" : "";
}

const COLORS = [
  "#7c5cff",
  "#30d49a",
  "#ff4d6d",
  "#22d3ee",
  "#fbbf24",
  "#fb7185",
  "#a78bfa",
];

// Shapes are arrays of [x,y] blocks relative to (0,0).
const SHAPES = [
  // single / lines
  [[0, 0]],
  [[0, 0], [1, 0]],
  [[0, 0], [1, 0], [2, 0]],
  [[0, 0], [1, 0], [2, 0], [3, 0]],
  [[0, 0], [0, 1]],
  [[0, 0], [0, 1], [0, 2]],
  [[0, 0], [0, 1], [0, 2], [0, 3]],

  // squares
  [[0, 0], [1, 0], [0, 1], [1, 1]],
  [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]],

  // L
  [[0, 0], [0, 1], [0, 2], [1, 2]],
  [[1, 0], [1, 1], [1, 2], [0, 2]],
  [[0, 0], [1, 0], [2, 0], [0, 1]],
  [[0, 0], [1, 0], [2, 0], [2, 1]],

  // T
  [[0, 0], [1, 0], [2, 0], [1, 1]],
  [[1, 0], [0, 1], [1, 1], [1, 2]],

  // zigzag
  [[0, 0], [1, 0], [1, 1], [2, 1]],
  [[1, 0], [0, 1], [1, 1], [0, 2]],

  // plus
  [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]],
];

function randInt(n) {
  return Math.floor(Math.random() * n);
}

function pick(arr) {
  return arr[randInt(arr.length)];
}

function cloneShape(shape) {
  return shape.map(([x, y]) => [x, y]);
}

function shapeBounds(shape) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const [x, y] of shape) {
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  }
  return { minX, minY, maxX, maxY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

function normalizeShape(shape) {
  const b = shapeBounds(shape);
  return shape.map(([x, y]) => [x - b.minX, y - b.minY]);
}

// ---------- Game state ----------
const board = Array.from({ length: BOARD_SIZE }, () =>
  Array.from({ length: BOARD_SIZE }, () => null)
);

let tray = [];
let dragging = null; // { piece, fromTrayIndex, offsetX, offsetY }
let hoveredTrayIndex = -1;

let score = 0;
let clenches = 0;
let combo = 0; // increments on consecutive moves that clear at least 1 line

let gameOver = false;
const BEST_KEY = "block_blast_hand_best_score";
const HISTORY_KEY = "block_blast_hand_history_v1";
const HISTORY_LIMIT = 50;

let gameStartedAt = 0;
let timerInterval = null;
let evaluateGameIntervalId = null;

function updateTimerUI() {
  if (!timerEl) return;
  const ms = gameStartedAt ? Date.now() - gameStartedAt : 0;
  timerEl.textContent = formatDurationMs(ms);
}

function startTimer() {
  gameStartedAt = Date.now();
  updateTimerUI();
  if (timerInterval) clearInterval(timerInterval);
  timerInterval = setInterval(updateTimerUI, 1000);
}

function stopTimer() {
  if (timerInterval) clearInterval(timerInterval);
  timerInterval = null;
}

function pauseGameplay() {
  if (gamePaused || gameOver) return;
  gamePaused = true;
  pausedWallAt = Date.now();
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  syncPauseUi();
  void suspendTrackingCameraForPause();
}

function resumeGameplay() {
  if (!gamePaused) return;
  if (pausedWallAt && gameStartedAt) gameStartedAt += Date.now() - pausedWallAt;
  pausedWallAt = null;
  gamePaused = false;
  if (gameStartedAt) {
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(updateTimerUI, 1000);
    updateTimerUI();
  }
  syncPauseUi();
  void resumeTrackingCameraFromPause();
}

function getBestScore() {
  const v = Number.parseInt(localStorage.getItem(BEST_KEY) || "0", 10);
  return Number.isFinite(v) ? v : 0;
}

function setBestScore(v) {
  localStorage.setItem(BEST_KEY, String(v));
}

function getHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function setHistory(arr) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(arr));
  } catch {}
}

function pushHistory(entry) {
  const arr = getHistory();
  arr.unshift(entry);
  if (arr.length > HISTORY_LIMIT) arr.length = HISTORY_LIMIT;
  setHistory(arr);
}

function formatDurationMs(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function formatWhen(ts) {
  const d = new Date(ts);
  try {
    return new Intl.DateTimeFormat(undefined, {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(d);
  } catch {
    return d.toLocaleString();
  }
}

function renderHistory() {
  if (!historyListEl) return;
  const items = getHistory();
  historyListEl.innerHTML = "";

  if (!items.length) {
    const empty = document.createElement("div");
    empty.className = "small";
    empty.textContent = t("historyEmpty");
    historyListEl.appendChild(empty);
    return;
  }

  for (const it of items) {
    const row = document.createElement("div");
    row.className = "historyItem";

    const top = document.createElement("div");
    top.className = "historyTop";

    const when = document.createElement("div");
    when.className = "historyWhen";
    when.textContent = formatWhen(it.ts);

    const meta = document.createElement("div");
    meta.className = "historyMeta";
    meta.textContent = `${t("historyClenches")}: ${it.clenches} • ${t("historyTime")}: ${formatDurationMs(it.durationMs || 0)}`;

    top.appendChild(when);
    top.appendChild(meta);
    row.appendChild(top);

    historyListEl.appendChild(row);
  }
}

function lineClearBaseScore(lines) {
  if (lines <= 0) return 0;
  // Tuned to feel closer to Block Blast: big reward for multi-line clears.
  // 1 -> 100, 2 -> 320, 3 -> 660, 4 -> 1120 ... (grows super-linearly)
  return 60 * lines * lines + 40 * lines;
}

function comboMultiplier(comboCount) {
  // comboCount: 1 for first clear in streak.
  return 1 + Math.max(0, comboCount - 1) * 0.25;
}

function newPiece() {
  const shape = normalizeShape(cloneShape(pick(SHAPES)));
  return {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()),
    shape,
    color: pick(COLORS),
  };
}

function refillTrayIfNeeded() {
  // Refill only when tray is empty (all three pieces were used),
  // or on initial bootstrap when tray is not initialized yet.
  if (tray.length !== 3 || tray.every((p) => !p)) {
    tray = [newPiece(), newPiece(), newPiece()];
  }
}

refillTrayIfNeeded();

// ---------- Placement logic ----------
function canPlace(piece, gx, gy) {
  for (const [dx, dy] of piece.shape) {
    const x = gx + dx;
    const y = gy + dy;
    if (x < 0 || y < 0 || x >= BOARD_SIZE || y >= BOARD_SIZE) return false;
    if (board[y][x] !== null) return false;
  }
  return true;
}

function place(piece, gx, gy) {
  for (const [dx, dy] of piece.shape) {
    const x = gx + dx;
    const y = gy + dy;
    board[y][x] = piece.color;

    const { x: px, y: py } = cellToPx(x, y);
    spawnBurst(px + boardCellPx() / 2, py + boardCellPx() / 2, piece.color, 10);
  }

  // Placement points (small, steady)
  score += piece.shape.length * 2;
  spawnPopText("GOOD", boardLeftPx() + boardBoardPx() / 2, boardTopPx() + boardBoardPx() * 0.48, "#facc15", 0.9);
  celebrationFlash = Math.min(1, celebrationFlash + 0.16);

  const linesClearedNow = clearLines();
  if (linesClearedNow > 0) {
    combo += 1;
    const base = lineClearBaseScore(linesClearedNow);
    const mult = comboMultiplier(combo);
    score += Math.round(base * mult);

    const msg = praiseForMove(linesClearedNow, combo);
    if (msg) {
      spawnPopText(msg, boardLeftPx() + boardBoardPx() / 2, boardTopPx() + boardBoardPx() * 0.24, "#facc15", 1.2);
    }
    spawnPopText(`+${Math.round(base * mult)}`, boardLeftPx() + boardBoardPx() / 2, boardTopPx() + boardBoardPx() * 0.38, "#fbbf24", 0.95);
    celebrationFlash = Math.min(1, celebrationFlash + 0.35 + linesClearedNow * 0.12 + Math.max(0, combo - 1) * 0.06);
  } else {
    if (combo >= 2) {
      spawnPopText("STREAK LOST", boardLeftPx() + boardBoardPx() / 2, boardTopPx() + boardBoardPx() * 0.26, "#fb7185", 0.8);
    }
    combo = 0;
  }

  updateHUD();
}

function clearLines() {
  const fullRows = [];
  const fullCols = [];

  for (let y = 0; y < BOARD_SIZE; y++) {
    let ok = true;
    for (let x = 0; x < BOARD_SIZE; x++) {
      if (board[y][x] === null) { ok = false; break; }
    }
    if (ok) fullRows.push(y);
  }

  for (let x = 0; x < BOARD_SIZE; x++) {
    let ok = true;
    for (let y = 0; y < BOARD_SIZE; y++) {
      if (board[y][x] === null) { ok = false; break; }
    }
    if (ok) fullCols.push(x);
  }

  if (!fullRows.length && !fullCols.length) return 0;

  for (const y of fullRows) {
    for (let x = 0; x < BOARD_SIZE; x++) {
      const c = board[y][x];
      if (c) {
        const { x: px, y: py } = cellToPx(x, y);
        spawnBurst(px + boardCellPx() / 2, py + boardCellPx() / 2, c, 14);
      }
      board[y][x] = null;
    }
  }
  for (const x of fullCols) {
    for (let y = 0; y < BOARD_SIZE; y++) {
      const c = board[y][x];
      if (c) {
        const { x: px, y: py } = cellToPx(x, y);
        spawnBurst(px + boardCellPx() / 2, py + boardCellPx() / 2, c, 14);
      }
      board[y][x] = null;
    }
  }

  const lines = fullRows.length + fullCols.length;
  boardFlash = Math.min(1, boardFlash + 0.75);
  return lines;
}

function updateHUD() {
  scoreEl.textContent = String(score);
  clenchesEl.textContent = String(clenches);
}

function anyMovePossible() {
  const activePieces = tray.filter(Boolean);
  if (dragging?.piece) activePieces.push(dragging.piece);

  for (const piece of activePieces) {
    for (let gy = 0; gy < BOARD_SIZE; gy++) {
      for (let gx = 0; gx < BOARD_SIZE; gx++) {
        if (canPlace(piece, gx, gy)) return true;
      }
    }
  }
  return false;
}

function evaluateGameState() {
  if (gameOver) return;
  if (gamePaused) return;
  if (gameShellEl?.classList.contains("hidden")) return;

  // Keep tray consistent before checking terminal state.
  refillTrayIfNeeded();

  // Game over when no currently active piece (tray + hand) fits anywhere.
  if (!anyMovePossible()) {
    showGameOver();
  }
}

function showGameOver() {
  gameOver = true;
  dragging = null;
  gamePaused = false;
  pausedWallAt = null;

  stopTimer();
  const durationMs = gameStartedAt ? Date.now() - gameStartedAt : 0;

  const bestPrev = getBestScore();
  const bestNow = Math.max(bestPrev, score);
  if (bestNow !== bestPrev) setBestScore(bestNow);

  if (bestScoreEl) bestScoreEl.textContent = String(bestNow);
  if (finalScoreEl) finalScoreEl.textContent = String(score);
  if (finalClenchesEl) finalClenchesEl.textContent = String(clenches);
  if (finalTimeEl) finalTimeEl.textContent = formatDurationMs(durationMs);

  pushHistory({ ts: Date.now(), score, clenches, durationMs });
  gameOverEl?.classList.remove("hidden");
  syncPauseUi();
}

function hideGameOver() {
  gameOver = false;
  gameOverEl?.classList.add("hidden");
}

function showHistory() {
  renderHistory();
  historyEl?.classList.remove("hidden");
}

function hideHistory() {
  historyEl?.classList.add("hidden");
}

function resetGame() {
  for (let y = 0; y < BOARD_SIZE; y++) {
    for (let x = 0; x < BOARD_SIZE; x++) board[y][x] = null;
  }
  tray = [newPiece(), newPiece(), newPiece()];
  dragging = null;
  hoveredTrayIndex = -1;

  score = 0;
  clenches = 0;
  combo = 0;
  boardFlash = 0;

  gamePaused = false;
  pausedWallAt = null;

  // Timer starts on first piece grab.
  stopTimer();
  gameStartedAt = 0;
  updateTimerUI();
  hideHistory();
  hideGameOver();
  updateHUD();
  evaluateGameState();
  syncPauseUi();
}

restartBtn?.addEventListener("click", () => resetGame());
historyBtn?.addEventListener("click", () => showHistory());
historyCloseBtn?.addEventListener("click", () => hideHistory());

window.addEventListener("blockblast:returned-home", () => {
  gameShellEl?.classList.remove("bb-play-visible");
  hide(readyEl);
  hide(gameAppEl);
  show(introEl);
  resetGame();
});

// ---------- Rendering ----------
function drawRoundedRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function cellToPx(x, y) {
  const c = boardCellPx();
  return {
    x: boardLeftPx() + x * c,
    y: boardTopPx() + y * c,
  };
}

function boardFromPx(px, py) {
  const c = boardCellPx();
  const x = Math.floor((px - boardLeftPx()) / c);
  const y = Math.floor((py - boardTopPx()) / c);
  return { x, y };
}

function boardFromPxSnapped(px, py) {
  const c = boardCellPx();
  const x = Math.round((px - boardLeftPx()) / c);
  const y = Math.round((py - boardTopPx()) / c);
  return { x, y };
}

function draw() {
  if (gameShellEl?.classList.contains("hidden")) {
    requestAnimationFrame(draw);
    return;
  }

  g.clearRect(0, 0, gameCanvas.width, gameCanvas.height);

  // board panel
  const bp = boardBoardPx();
  const panelX = boardLeftPx() - 14;
  const panelY = boardTopPx() - 14;
  const panelW = bp + 28;
  const panelH = bp + 28;

  g.save();
  drawRoundedRect(g, panelX, panelY, panelW, panelH, 18);
  g.fillStyle = "rgba(0,0,0,.22)";
  g.fill();
  g.strokeStyle = "rgba(255,255,255,.10)";
  g.lineWidth = 1;
  g.stroke();

  if (!gamePaused && boardFlash > 0.001) {
    g.globalAlpha = Math.min(0.9, boardFlash);
    g.shadowColor = "rgba(250,204,21,.72)";
    g.shadowBlur = 30;
    drawRoundedRect(g, panelX, panelY, panelW, panelH, 18);
    g.strokeStyle = "rgba(250,204,21,.95)";
    g.lineWidth = 2;
    g.stroke();
    g.globalAlpha = 1;
    boardFlash *= 0.92;
  }
  g.restore();

  if (celebrationFlash > 0.001) {
    g.save();
    g.globalAlpha = Math.min(0.72, celebrationFlash * 0.85);
    const grad = g.createRadialGradient(
      boardLeftPx() + bp / 2,
      boardTopPx() + bp / 2,
      bp * 0.12,
      boardLeftPx() + bp / 2,
      boardTopPx() + bp / 2,
      bp * 0.9
    );
    grad.addColorStop(0, "rgba(250,204,21,0.88)");
    grad.addColorStop(1, "rgba(250,204,21,0.06)");
    g.fillStyle = grad;
    g.fillRect(0, 0, gameCanvas.width, gameCanvas.height);

    // extra border pulse around board
    drawRoundedRect(g, boardLeftPx() - 12, boardTopPx() - 12, bp + 24, bp + 24, 18);
    g.strokeStyle = "rgba(250,204,21,1)";
    g.lineWidth = 2.5;
    g.shadowColor = "rgba(250,204,21,0.95)";
    g.shadowBlur = 22;
    g.stroke();
    g.restore();
    if (!gamePaused) celebrationFlash *= 0.92;
  }

  // grid cells
  const cPx = boardCellPx();
  const cellR = Math.min(12, Math.max(8, (12 * cPx) / CELL));
  for (let y = 0; y < BOARD_SIZE; y++) {
    for (let x = 0; x < BOARD_SIZE; x++) {
      const { x: px, y: py } = cellToPx(x, y);
      const fill = board[y][x];
      g.save();
      drawRoundedRect(g, px + 2, py + 2, cPx - 4, cPx - 4, cellR);
      g.fillStyle = fill ? fill : "rgba(255,255,255,.04)";
      g.fill();
      g.restore();
    }
  }

  // particles
  if (!gamePaused) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vy += 0.14;
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.985;
      p.vy *= 0.985;
      p.life *= 0.93;
      if (p.life < 0.03) {
        particles.splice(i, 1);
        continue;
      }
      g.save();
      g.globalAlpha = Math.min(1, p.life);
      g.fillStyle = `rgba(${p.r},${p.g},${p.b},${Math.min(0.95, p.life)})`;
      g.shadowColor = `rgba(${p.r},${p.g},${p.b},${0.65 * p.life})`;
      g.shadowBlur = 14;
      g.beginPath();
      g.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
  }

  // floating praise/score texts
  if (!gamePaused) {
    for (let i = popTexts.length - 1; i >= 0; i--) {
      const ot = popTexts[i];
      ot.y += ot.vy;
      ot.vy *= 0.98;
      ot.life *= 0.94;
      if (ot.life < 0.04) {
        popTexts.splice(i, 1);
        continue;
      }
      g.save();
      g.globalAlpha = Math.min(1, ot.life);
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.font = `${Math.floor(28 * ot.scale)}px ui-sans-serif, system-ui`;
      g.fillStyle = ot.color;
      g.shadowColor = "rgba(0,0,0,.45)";
      g.shadowBlur = 14;
      g.translate(ot.x, ot.y);
      g.scale(-1, 1);
      g.fillText(ot.text, 0, 0);
      g.restore();
    }
  }

  // draw frozen pop labels / sparks when paused (no simulation step above)
  if (gamePaused) {
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      g.save();
      g.globalAlpha = Math.min(1, p.life);
      g.fillStyle = `rgba(${p.r},${p.g},${p.b},${Math.min(0.95, p.life)})`;
      g.shadowBlur = 14;
      g.beginPath();
      g.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    for (let i = 0; i < popTexts.length; i++) {
      const ot = popTexts[i];
      g.save();
      g.globalAlpha = Math.min(1, ot.life);
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.font = `${Math.floor(28 * ot.scale)}px ui-sans-serif, system-ui`;
      g.fillStyle = ot.color;
      g.translate(ot.x, ot.y);
      g.scale(-1, 1);
      g.fillText(ot.text, 0, 0);
      g.restore();
    }
  }

  const trayTop = trayTopPx();
  const slots = traySlots(trayTop);

  // slot highlights
  for (let i = 0; i < 3; i++) {
    const s = slots[i];
    g.save();
    drawRoundedRect(g, s.x, s.y, s.w, s.h, 16);
    const isHover = i === hoveredTrayIndex && !dragging;
    g.strokeStyle = isHover ? "rgba(250,204,71,.82)" : "rgba(255,255,255,.12)";
    g.lineWidth = isHover ? 2 : 1;
    g.stroke();
    g.restore();
  }

  // tray pieces
  for (let i = 0; i < 3; i++) {
    const piece = tray[i];
    if (!piece) continue;
    if (dragging && dragging.fromTrayIndex === i) continue;
    drawPieceAtSlot(piece, slots[i]);
  }

  // dragging piece
  if (dragging) {
    drawPieceAtScreen(dragging.piece, dragging.x, dragging.y, 0.96, true, boardCellPx());
  }

  requestAnimationFrame(draw);
}

function traySlots(trayTop) {
  const innerX = UI.pad + 16;
  const innerW = gameCanvas.width - (UI.pad + 16) * 2;
  const gap = 16;
  const w = Math.floor((innerW - gap * 2) / 3);
  const h = trayLayoutH() - 68;
  const y = trayTop + 16;
  return [
    { x: innerX + (w + gap) * 0, y, w, h },
    { x: innerX + (w + gap) * 1, y, w, h },
    { x: innerX + (w + gap) * 2, y, w, h },
  ];
}

function drawPieceAtSlot(piece, slot) {
  const b = shapeBounds(piece.shape);
  const scale = Math.min(
    (slot.w - 26) / (b.w * CELL),
    (slot.h - 26) / (b.h * CELL)
  );
  const clampedScale = Math.min(1, scale);

  const pxW = b.w * CELL * clampedScale;
  const pxH = b.h * CELL * clampedScale;
  const baseX = slot.x + (slot.w - pxW) / 2;
  const baseY = slot.y + (slot.h - pxH) / 2;

  drawPieceAtScreen(piece, baseX, baseY, clampedScale, false);
}

function drawPieceAtScreen(piece, baseX, baseY, scale, shadow, cellUnit = CELL) {
  g.save();
  const s = scale;
  const block = cellUnit * s;
  for (const [dx, dy] of piece.shape) {
    const x = baseX + dx * block;
    const y = baseY + dy * block;
    if (shadow) {
      g.shadowColor = "rgba(0,0,0,.35)";
      g.shadowBlur = 18;
      g.shadowOffsetY = 10;
    } else {
      g.shadowColor = "transparent";
      g.shadowBlur = 0;
    }

    drawRoundedRect(g, x + 2, y + 2, block - 4, block - 4, 12 * s);
    g.fillStyle = piece.color;
    g.fill();
    g.strokeStyle = "rgba(255,255,255,.14)";
    g.lineWidth = 1;
    g.stroke();

    // Top shine + corner glint for brighter candy-like blocks.
    const shine = g.createLinearGradient(x, y, x, y + block);
    shine.addColorStop(0, "rgba(255,255,255,.45)");
    shine.addColorStop(0.45, "rgba(255,255,255,.14)");
    shine.addColorStop(1, "rgba(255,255,255,0)");
    drawRoundedRect(g, x + 4, y + 4, block - 8, block * 0.45, 10 * s);
    g.fillStyle = shine;
    g.fill();

    g.beginPath();
    g.fillStyle = "rgba(255,255,255,.55)";
    g.arc(x + block * 0.24, y + block * 0.24, Math.max(1.8, block * 0.08), 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

// ---------- Input (hand + mouse fallback) ----------
const input = {
  x: gameCanvas.width / 2,
  y: gameCanvas.height / 2,
  pinch: false, // reused: "fist clenched"
  hasHand: false,
};

function updateHover() {
  const trayTop = trayTopPx();
  const slots = traySlots(trayTop);
  hoveredTrayIndex = -1;
  for (let i = 0; i < 3; i++) {
    const s = slots[i];
    if (input.x >= s.x && input.x <= s.x + s.w && input.y >= s.y && input.y <= s.y + s.h) {
      hoveredTrayIndex = i;
      break;
    }
  }
}

function beginDragFromTray(idx) {
  const piece = tray[idx];
  if (!piece) return false;

  if (!gameStartedAt) startTimer();

  const b = shapeBounds(piece.shape);
  const uc = boardCellPx();
  dragging = {
    piece,
    fromTrayIndex: idx,
    x: input.x - (b.w * uc * 0.96) / 2,
    y: input.y - (b.h * uc * 0.96) / 2,
  };
  tray[idx] = null;
  return true;
}

function updateDragging() {
  if (!dragging) return;
  const b = shapeBounds(dragging.piece.shape);
  const uc = boardCellPx();
  dragging.x = input.x - (b.w * uc * 0.96) / 2;
  dragging.y = input.y - (b.h * uc * 0.96) / 2;
}

function tryDrop() {
  if (!dragging) return;
  const piece = dragging.piece;

  // Snap placement based on the *piece center under the hand* (feels fairer).
  const b = shapeBounds(piece.shape);
  const uc = boardCellPx();
  const pieceW = b.w * uc;
  const pieceH = b.h * uc;
  const topLeftPxX = input.x - pieceW / 2;
  const topLeftPxY = input.y - pieceH / 2;
  const { x: gx, y: gy } = boardFromPxSnapped(topLeftPxX, topLeftPxY);

  // Align by placing shape top-left at computed grid coords.
  if (canPlace(piece, gx, gy)) {
    place(piece, gx, gy);
    dragging = null;
    refillTrayIfNeeded();
    evaluateGameState();
    return;
  }

  // If not placeable, return to tray slot if any empty.
  const emptyIdx = tray.findIndex((p) => !p);
  if (emptyIdx !== -1) tray[emptyIdx] = piece;
  dragging = null;
  evaluateGameState();
}

let lastPinch = false;
let hoverIdx = -1;
let hoverSince = 0;
let lastDropAttemptAt = 0;
let fistStableSince = 0;
let lastFistRaw = false;
let placeArmed = false;

function tickInput() {
  const now = performance.now();

  if (gameShellEl?.classList.contains("hidden")) {
    requestAnimationFrame(tickInput);
    return;
  }

  if (!gamePaused && !gameOver) {
    updateHover();
    updateDragging();

    const inDropCooldown = now - lastDropAttemptAt < 220;

    if (!dragging && input.hasHand && hoveredTrayIndex !== -1 && !inDropCooldown) {
      if (hoveredTrayIndex !== hoverIdx) {
        hoverIdx = hoveredTrayIndex;
        hoverSince = now;
      } else if (now - hoverSince > 120) {
        beginDragFromTray(hoveredTrayIndex);
        hoverIdx = -1;
      }
    } else {
      hoverIdx = -1;
    }

    const fistRaw = input.pinch;
    if (fistRaw !== lastFistRaw) {
      lastFistRaw = fistRaw;
      fistStableSince = now;
    }
    const fistStableMs = now - fistStableSince;
    const fistStable = fistStableMs >= 180 ? fistRaw : lastPinch;

    if (dragging && fistStable) placeArmed = true;

    if (fistStable && !lastPinch) {
      clenches += 1;
      if (dragging) placeArmed = true;
      updateHUD();
    }
    if (!fistStable && lastPinch) {
      if (dragging && placeArmed) {
        lastDropAttemptAt = now;
        tryDrop();
      }
      placeArmed = false;
      updateHUD();
    }
    lastPinch = fistStable;
  }

  requestAnimationFrame(tickInput);
}

// mouse fallback
let mouseDown = false;
gameCanvas.addEventListener("mousemove", (e) => {
  const r = gameCanvas.getBoundingClientRect();
  const x = ((e.clientX - r.left) / r.width) * gameCanvas.width;
  input.x = x;
  input.y = ((e.clientY - r.top) / r.height) * gameCanvas.height;
});
gameCanvas.addEventListener("mousedown", () => {
  mouseDown = true;
  input.pinch = true;
});
window.addEventListener("mouseup", () => {
  mouseDown = false;
  input.pinch = false;
});

// ---------- Hand tracking ----------
let hands = null;
let camera = null;
/** Камера успешно запущена с кнопки «Включить камеру» — пауза/продолжить гасит и снова поднимает поток. */
let trackingCameraEnabled = false;

async function suspendTrackingCameraForPause() {
  if (!trackingCameraEnabled || !camera) return;
  try {
    await camera.stop();
  } catch (e) {
    console.warn(e);
  }
  document.body.classList.remove("camera-on");
  input.hasHand = false;
  if (!mouseDown) input.pinch = false;
}

async function resumeTrackingCameraFromPause() {
  if (!trackingCameraEnabled || !camera) return;
  try {
    await camera.start();
    document.body.classList.remove("camera-on");
    if (video) {
      const show = () => document.body.classList.add("camera-on");
      video.addEventListener("playing", show, { once: true });
      setTimeout(show, 600);
    } else {
      document.body.classList.add("camera-on");
    }
  } catch (e) {
    console.warn(e);
  }
}

function setStatus() {
}

function dist2(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return dx * dx + dy * dy;
}

function landmarksCenter(lm, ids) {
  let x = 0, y = 0, z = 0;
  for (const id of ids) {
    x += lm[id].x;
    y += lm[id].y;
    z += lm[id].z;
  }
  const n = ids.length;
  return { x: x / n, y: y / n, z: z / n };
}

function updateFromHand(results) {
  const multi = results.multiHandLandmarks;
  if (!multi || multi.length === 0) {
    input.hasHand = false;
    if (!mouseDown) input.pinch = false;
    setStatus();
    return;
  }

  input.hasHand = true;
  const lm = multi[0];

  // pointer position: center of palm-ish area (0 wrist + 5/9/13/17 MCPs)
  const palm = landmarksCenter(lm, [0, 5, 9, 13, 17]);

  // Playfield is mirrored via CSS. Keep raw X in game coordinates for consistent motion.
  const px = palm.x * gameCanvas.width;
  const py = palm.y * gameCanvas.height;
  input.x = px;
  input.y = py;

  // fist detection (index/middle/ring/pinky curled)
  const wrist = lm[0];
  const curled =
    (dist2(lm[8], wrist) < dist2(lm[6], wrist) ? 1 : 0) +
    (dist2(lm[12], wrist) < dist2(lm[10], wrist) ? 1 : 0) +
    (dist2(lm[16], wrist) < dist2(lm[14], wrist) ? 1 : 0) +
    (dist2(lm[20], wrist) < dist2(lm[18], wrist) ? 1 : 0);
  const fistScore = curled / 4; // 0..1

  const fistOn = fistScore >= 0.6;
  const fistOff = fistScore <= 0.4;

  // hysteresis
  if (!input.pinch && fistOn) input.pinch = true;
  else if (input.pinch && fistOff) input.pinch = false;

  setStatus();
}

async function startCamera() {
  if (!window.Hands || !window.Camera) {
    alert(t("alertMediapipe"));
    return;
  }

  if (video) {
    video.controls = false;
    video.muted = true;
    video.playsInline = true;
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");
    video.setAttribute("disablepictureinpicture", "");
    video.setAttribute("disableremoteplayback", "");
    try { video.disablePictureInPicture = true; } catch {}
    try { video.disableRemotePlayback = true; } catch {}
  }

  hands = new window.Hands({
    locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
  });

  hands.setOptions({
    maxNumHands: 1,
    modelComplexity: 1,
    minDetectionConfidence: 0.6,
    minTrackingConfidence: 0.6,
    selfieMode: false,
  });

  hands.onResults(updateFromHand);

  camera = new window.Camera(video, {
    onFrame: async () => {
      await hands.send({ image: video });
    },
    width: 640,
    height: 480,
  });

  await camera.start();
  trackingCameraEnabled = true;
  // Show video only after it actually starts playing (prevents brief native overlays).
  document.body.classList.remove("camera-on");
  if (video) {
    const show = () => document.body.classList.add("camera-on");
    video.addEventListener("playing", show, { once: true });
    // Fallback in case some browsers don't fire 'playing' reliably.
    setTimeout(show, 600);
  } else {
    document.body.classList.add("camera-on");
  }
  startBtn.disabled = true;
  startBtn.textContent = t("cameraOn");
}

startBtn?.addEventListener("click", () => {
  startCamera().catch((e) => {
    console.error(e);
    alert(t("alertCamera"));
  });
});

// Loops start on PLAY.

