
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const WIDTH = 960;
const HEIGHT = 640;
const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
canvas.width = Math.round(WIDTH * pixelRatio);
canvas.height = Math.round(HEIGHT * pixelRatio);
ctx.scale(pixelRatio, pixelRatio);
const keys = new Set();
const hearth = { x: 480, y: 337, w: 76, h: 62 };
const blastDoor = { x: 450, y: 577, w: 60, h: 35, openProgress: 0 };
let hearths = [hearth];
let thermopiles = [];
let bellows = [];
let forgeLevers = [];
let draftVents = [];
let conveyors = [];
const LEVELS = [
  {
    name: "Kindling Pit", ambientTemp: 20,
    hearths: [{ x: 480, y: 337 }],
    thermopiles: [{ x: 206, y: 250 }, { x: 754, y: 250 }],
    bellows: [{ x: 330, y: 520 }, { x: 700, y: 520 }],
    levers: [{ x: 510, y: 268 }, { x: 520, y: 505 }],
    vents: [{ x: 485, y: 435, w: 116, h: 48, direction: -1 }, { x: 824, y: 375, w: 78, h: 112, direction: 1 }],
    conveyors: [{ x: 350, y: 435, w: 130, h: 52, axis: "x", baseDir: 1, speed: 54 }, { x: 610, y: 335, w: 56, h: 145, axis: "y", baseDir: -1, speed: 48 }]
  },
  {
    name: "Cross-Draft Foundry", ambientTemp: 18,
    hearths: [{ x: 480, y: 320 }],
    thermopiles: [{ x: 180, y: 230 }, { x: 780, y: 230 }],
    bellows: [{ x: 300, y: 525 }, { x: 660, y: 520 }],
    levers: [{ x: 500, y: 255 }, { x: 520, y: 545 }],
    vents: [{ x: 460, y: 420, w: 145, h: 50, direction: -1 }, { x: 330, y: 310, w: 70, h: 120, direction: 1 }, { x: 820, y: 350, w: 76, h: 112, direction: -1 }],
    conveyors: [{ x: 340, y: 440, w: 140, h: 52, axis: "x", baseDir: 1, speed: 62 }, { x: 600, y: 335, w: 56, h: 145, axis: "y", baseDir: -1, speed: 54 }, { x: 700, y: 440, w: 110, h: 48, axis: "x", baseDir: -1, speed: 48 }]
  },
  {
    name: "Counter-Flow Smeltery", ambientTemp: 16, timeLimit: 180,
    hearths: [{ x: 330, y: 350 }, { x: 650, y: 350 }],
    thermopiles: [{ x: 180, y: 230 }, { x: 480, y: 220 }, { x: 780, y: 230 }],
    bellows: [{ x: 280, y: 525 }, { x: 680, y: 525 }],
    levers: [{ x: 480, y: 300 }, { x: 510, y: 545 }],
    vents: [{ x: 410, y: 410, w: 135, h: 48, direction: 1 }, { x: 700, y: 330, w: 72, h: 112, direction: -1 }, { x: 250, y: 330, w: 72, h: 112, direction: 1 }],
    conveyors: [{ x: 300, y: 430, w: 160, h: 48, axis: "x", baseDir: 1, speed: 68 }, { x: 500, y: 335, w: 55, h: 145, axis: "y", baseDir: -1, speed: 60 }, { x: 600, y: 430, w: 155, h: 48, axis: "x", baseDir: -1, speed: 62 }, { x: 445, y: 210, w: 70, h: 80, axis: "y", baseDir: 1, speed: 42 }]
  },
  {
    name: "Twin Bellows Gauntlet", ambientTemp: 14, timeLimit: 150,
    hearths: [{ x: 340, y: 340 }, { x: 650, y: 340 }],
    thermopiles: [{ x: 170, y: 225 }, { x: 480, y: 220 }, { x: 790, y: 225 }],
    bellows: [{ x: 270, y: 520 }, { x: 430, y: 520 }, { x: 590, y: 520 }, { x: 740, y: 520 }],
    levers: [{ x: 500, y: 260 }, { x: 510, y: 570 }],
    vents: [{ x: 460, y: 430, w: 126, h: 48, direction: -1 }, { x: 300, y: 300, w: 70, h: 110, direction: 1 }, { x: 650, y: 300, w: 70, h: 110, direction: -1 }, { x: 820, y: 360, w: 68, h: 116, direction: 1 }],
    conveyors: [{ x: 300, y: 440, w: 150, h: 48, axis: "x", baseDir: 1, speed: 68 }, { x: 510, y: 345, w: 55, h: 135, axis: "y", baseDir: -1, speed: 64 }, { x: 610, y: 430, w: 150, h: 48, axis: "x", baseDir: -1, speed: 70 }, { x: 430, y: 230, w: 55, h: 110, axis: "y", baseDir: 1, speed: 48 }]
  },
  {
    name: "Grand Thermopile Core", ambientTemp: 12, timeLimit: 120,
    hearths: [{ x: 330, y: 340 }, { x: 630, y: 340 }, { x: 480, y: 470 }],
    thermopiles: [{ x: 170, y: 220 }, { x: 375, y: 220 }, { x: 585, y: 220 }, { x: 790, y: 220 }],
    bellows: [{ x: 280, y: 525 }, { x: 480, y: 530 }, { x: 680, y: 525 }],
    levers: [{ x: 480, y: 270 }, { x: 510, y: 570 }, { x: 810, y: 515 }],
    vents: [{ x: 440, y: 420, w: 140, h: 50, direction: -1 }, { x: 250, y: 300, w: 70, h: 112, direction: 1 }, { x: 640, y: 300, w: 70, h: 112, direction: -1 }, { x: 820, y: 350, w: 70, h: 110, direction: 1 }, { x: 70, y: 360, w: 70, h: 110, direction: -1 }],
    conveyors: [{ x: 300, y: 435, w: 150, h: 48, axis: "x", baseDir: 1, speed: 74 }, { x: 510, y: 340, w: 56, h: 140, axis: "y", baseDir: -1, speed: 68 }, { x: 610, y: 435, w: 150, h: 48, axis: "x", baseDir: -1, speed: 72 }, { x: 420, y: 220, w: 50, h: 100, axis: "y", baseDir: 1, speed: 52 }, { x: 520, y: 220, w: 50, h: 100, axis: "y", baseDir: -1, speed: 52 }]
  }
];
const SAVE_KEY = "g1675_ember_thermopile_save";
const progression = {
  unlockedLevel: 1,
  bestStars: [0, 0, 0, 0, 0],
  lowestActivations: [null, null, null, null, null]
};
const embers = [];
const particles = [];
let emberSpawnTimer = 1.5;
let gameTime = 0;
let ashEmissionTimer = 0;
let sparkEmissionTimer = 0;
let cameraShake = 0;
let hitStopTimer = 0;
let hitStopFlash = 0;
let audioContext = null;
let audioMuted = false;
let windNoiseBuffer = null;
let draftSoundActive = false;
const WALLS = [
  { x: 24, y: 70, w: 912, h: 18 },
  { x: 24, y: 70, w: 18, h: 558 },
  { x: 918, y: 70, w: 18, h: 558 },
  { x: 24, y: 610, w: 420, h: 18 },
  { x: 516, y: 610, w: 420, h: 18 }
];

const gameState = window.gameState = {
  level: 1,
  levelName: LEVELS[0].name,
  activationCount: 0,
  totalActivations: 0,
  elapsedTime: 0,
  heatGradientTotal: 0,
  heatDeliveryCount: 0,
  chamberStars: 0,
  thermalLoss: false,
  failureReason: "",
  timeLimit: 0,
  screen: "title",
  manualTimer: 0,
  unlockedLevel: 1,
  audioMuted: false,
  conveyorDirection: 1,
  ambientTemp: 20,
  doorUnlocked: false,
  chamberCleared: false,
  player: { x: 95, y: 540, w: 22, h: 28, speed: 190, chillTimer: 0, facingX: 1, facingY: 0, heldEmber: null }
};

let nextHearthIndex = 0;
let restartTransition = 0;
let restartFade = 0;
let titlePulseTimer = 4;
let levelSelectReturnScreen = "title";

function loadLevel(levelNumber) {
  const stage = LEVELS[levelNumber - 1];
  if (!stage) throw new RangeError(`Unknown forge level: ${levelNumber}`);
  gameState.level = levelNumber;
  gameState.levelName = stage.name;
  gameState.ambientTemp = stage.ambientTemp;
  gameState.activationCount = 0;
  gameState.totalActivations = 0;
  gameState.elapsedTime = 0;
  gameState.heatGradientTotal = 0;
  gameState.heatDeliveryCount = 0;
  gameState.chamberStars = 0;
  gameState.thermalLoss = false;
  gameState.failureReason = "";
  gameState.timeLimit = stage.timeLimit || 0;
  gameState.conveyorDirection = 1;
  gameState.doorUnlocked = false;
  gameState.chamberCleared = false;
  gameState.levelTransitionTimer = 0;
  gameState.player.x = 95;
  gameState.player.y = 540;
  gameState.player.heldEmber = null;
  gameState.player.chillTimer = 0;
  blastDoor.x = 450;
  blastDoor.y = 577;
  blastDoor.openProgress = 0;
  hearths.length = 0;
  stage.hearths.forEach((point, index) => {
    const source = index === 0 ? hearth : { w: 76, h: 62 };
    Object.assign(source, point, { fuel: 12, maxFuel: 12 });
    hearths.push(source);
  });
  thermopiles = stage.thermopiles.map((node) => ({ ...node, w: 46, h: 58, charge: 0 }));
  bellows = stage.bellows.map((station) => ({ ...station, w: 52, h: 34, cooldown: 0, pulse: 0 }));
  forgeLevers = stage.levers.map((lever) => ({ ...lever, w: 24, h: 36, cooldown: 0, pull: 0 }));
  draftVents = stage.vents.map((vent, index) => ({ ...vent, phase: "idle", timer: 3 + index * 1.2, rattle: 0 }));
  conveyors = stage.conveyors.map((belt) => ({ ...belt }));
  embers.length = 0;
  particles.length = 0;
  emberSpawnTimer = 1.5;
  nextHearthIndex = 0;
}

function restartCurrentLevel() {
  if (restartTransition) return;
  restartTransition = 1;
}

function updateRestartTransition(dt) {
  if (restartTransition === 1) {
    restartFade = Math.min(1, restartFade + dt * 2.5);
    if (restartFade >= 1) {
      loadLevel(gameState.level);
      restartTransition = -1;
    }
  } else if (restartTransition === -1) {
    restartFade = Math.max(0, restartFade - dt * 2.5);
    if (restartFade === 0) restartTransition = 0;
  }
}

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) event.preventDefault();
  if (gameState.screen === "title" && key === "enter") startGame();
  else if (gameState.screen === "manual" && ["enter", " "].includes(key)) gameState.screen = "game";
  else if (gameState.screen === "controls" && key === "escape") gameState.screen = "title";
  else if (gameState.screen === "game" && key === "escape") {
    gameState.screen = "pause";
    keys.clear();
  } else if (gameState.screen === "pause" && key === "escape") gameState.screen = "game";
  else if (gameState.screen === "game" && !keys.has(key) && ["e", " "].includes(key)) interact();
  else if (gameState.screen === "game" && !keys.has(key) && key === "f") tossEmber();
  else if (gameState.screen === "game" && !keys.has(key) && key === "r") restartCurrentLevel();
  keys.add(key);
});
window.addEventListener("keyup", (event) => keys.delete(event.key.toLowerCase()));
window.addEventListener("blur", () => keys.clear());
canvas.addEventListener("pointerdown", handleCanvasPointer);
document.querySelectorAll("[data-game-key], [data-game-action]").forEach((button) => {
  const movementKey = button.dataset.gameKey;
  const action = button.dataset.gameAction;
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    if (gameState.screen !== "game") return;
    button.setPointerCapture(event.pointerId);
    if (movementKey) keys.add(movementKey);
    else if (action === "interact") interact();
    else if (action === "toss") tossEmber();
  });
  const release = () => {
    if (movementKey) keys.delete(movementKey);
  };
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("lostpointercapture", release);
});

function startGame(levelNumber) {
  loadLevel(levelNumber || gameState.level);
  gameState.screen = "manual";
  gameState.manualTimer = 15;
}

function handleCanvasPointer(event) {
  const bounds = canvas.getBoundingClientRect();
  const x = (event.clientX - bounds.left) * WIDTH / bounds.width;
  const y = (event.clientY - bounds.top) * HEIGHT / bounds.height;
  if (gameState.screen === "title") {
    if (x >= 360 && x <= 600 && y >= 340 && y <= 400) startGame();
    else if (x >= 300 && x <= 465 && y >= 425 && y <= 485) openLevelSelect("title");
    else if (x >= 495 && x <= 660 && y >= 425 && y <= 485) gameState.screen = "controls";
  } else if (gameState.screen === "levelSelect") {
    if (x < 350 && y < 120) {
      gameState.screen = levelSelectReturnScreen;
      return;
    }
    const levelIndex = Math.floor((y - 150) / 66);
    if (x >= 310 && x <= 650 && levelIndex >= 0 && levelIndex < gameState.unlockedLevel && levelIndex < LEVELS.length) {
      startGame(levelIndex + 1);
    }
  } else if (gameState.screen === "controls" && x < 350 && y < 120) {
    gameState.screen = "title";
  } else if (gameState.screen === "pause") {
    if (x >= 360 && x <= 600 && y >= 230 && y <= 288) gameState.screen = "game";
    else if (x >= 360 && x <= 600 && y >= 300 && y <= 358) {
      gameState.screen = "game";
      restartCurrentLevel();
    } else if (x >= 360 && x <= 600 && y >= 370 && y <= 428) {
      audioMuted = !audioMuted;
      gameState.audioMuted = audioMuted;
    } else if (x >= 360 && x <= 600 && y >= 440 && y <= 498) {
      openLevelSelect("pause");
    }
  } else if (gameState.screen === "manual" && y >= 515 && y <= 590) {
    gameState.screen = "game";
  }
}

function openLevelSelect(returnScreen) {
  levelSelectReturnScreen = returnScreen;
  gameState.screen = "levelSelect";
}

function triggerActivation() {
  gameState.activationCount++;
  gameState.totalActivations++;
  if (gameState.activationCount % 3 === 0) {
    gameState.conveyorDirection *= -1;
    playSound("clank");
    cameraShake = Math.max(cameraShake, 0.16);
    hitStopTimer = Math.max(hitStopTimer, 0.04);
    hitStopFlash = 0.08;
    conveyors.forEach((conveyor) => {
      for (let index = 0; index < 12; index++) {
        const along = (index + Math.random()) / 12;
        emitParticle({
          type: "steam",
          x: conveyor.x + (conveyor.axis === "x" ? along * conveyor.w : conveyor.w / 2),
          y: conveyor.y + (conveyor.axis === "y" ? along * conveyor.h : conveyor.h / 2),
          vx: (Math.random() - 0.5) * 24,
          vy: -24 - Math.random() * 35,
          size: 5 + Math.random() * 7,
          life: 0.65,
          maxLife: 0.65
        });
      }
    });
  }
}

function chargeThermopile(node, ember) {
  const deltaT = Math.max(0, ember.temp - gameState.ambientTemp);
  node.charge = Math.min(100, node.charge + deltaT * 0.65);
  gameState.heatGradientTotal += deltaT;
  gameState.heatDeliveryCount++;
  if (deltaT > 0) {
    triggerActivation();
    playSound("charge");
  }
  if (thermopiles.every((candidate) => candidate.charge >= 100)) unlockBlastDoor();
}

function unlockBlastDoor() {
  if (gameState.doorUnlocked) return;
  gameState.doorUnlocked = true;
  const averageGradient = gameState.heatDeliveryCount
    ? gameState.heatGradientTotal / gameState.heatDeliveryCount
    : 0;
  const efficientLimit = thermopiles.length * 2;
  if (gameState.totalActivations <= efficientLimit * 1.25 && averageGradient >= 65) {
    gameState.chamberStars = 3;
  } else if (gameState.totalActivations <= efficientLimit * 2 && averageGradient >= 40) {
    gameState.chamberStars = 2;
  } else {
    gameState.chamberStars = 1;
  }
  recordLevelResult();
}

function isValidSave(save) {
  return save && save.version === 1 &&
    Number.isInteger(save.unlockedLevel) && save.unlockedLevel >= 1 && save.unlockedLevel <= LEVELS.length &&
    Array.isArray(save.bestStars) && save.bestStars.length === LEVELS.length &&
    save.bestStars.every((stars) => Number.isInteger(stars) && stars >= 0 && stars <= 3) &&
    Array.isArray(save.lowestActivations) && save.lowestActivations.length === LEVELS.length &&
    save.lowestActivations.every((count) => count === null || Number.isInteger(count) && count >= 0);
}

function loadSavedProgress() {
  try {
    const stored = window.localStorage.getItem(SAVE_KEY);
    if (!stored) return;
    const save = JSON.parse(stored);
    if (!isValidSave(save)) {
      console.error("Forge save data is invalid; ignoring the damaged record.");
      return;
    }
    progression.unlockedLevel = save.unlockedLevel;
    progression.bestStars = save.bestStars;
    progression.lowestActivations = save.lowestActivations;
    gameState.unlockedLevel = progression.unlockedLevel;
  } catch (error) {
    console.error("Could not load forge progress:", error);
  }
}

function saveProgress() {
  const save = {
    version: 1,
    unlockedLevel: progression.unlockedLevel,
    bestStars: progression.bestStars,
    lowestActivations: progression.lowestActivations
  };
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch (error) {
    console.error("Could not save forge progress:", error);
  }
}

function recordLevelResult() {
  const index = gameState.level - 1;
  progression.bestStars[index] = Math.max(progression.bestStars[index], gameState.chamberStars);
  const previousBest = progression.lowestActivations[index];
  if (previousBest === null || gameState.totalActivations < previousBest) {
    progression.lowestActivations[index] = gameState.totalActivations;
  }
  progression.unlockedLevel = Math.max(progression.unlockedLevel, Math.min(LEVELS.length, gameState.level + 1));
  gameState.unlockedLevel = progression.unlockedLevel;
  saveProgress();
}

function getAudioContext() {
  const AudioContextType = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextType) return null;
  if (!audioContext) audioContext = new AudioContextType();
  if (audioContext.state === "suspended") {
    audioContext.resume().catch((error) => console.error("Could not resume forge audio:", error));
  }
  return audioContext;
}

function playTone(context, frequency, endFrequency, type, duration, volume, filterFrequency) {
  const now = context.currentTime;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, now);
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), now + duration);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  if (filterFrequency) {
    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(filterFrequency, now);
    oscillator.connect(filter);
    filter.connect(gain);
  } else {
    oscillator.connect(gain);
  }
  gain.connect(context.destination);
  oscillator.start(now);
  oscillator.stop(now + duration);
}

function playSound(name) {
  if (audioMuted) return;
  const context = getAudioContext();
  if (!context) return;
  if (name === "pickup") {
    playTone(context, 720, 1850, "triangle", 0.16, 0.085, 4200);
    playTone(context, 260, 110, "sawtooth", 0.12, 0.025, 1200);
  } else if (name === "bellows") {
    playTone(context, 145, 42, "triangle", 0.42, 0.12, 520);
  } else if (name === "charge") {
    playTone(context, 110, 220, "sine", 0.34, 0.075, 700);
    playTone(context, 165, 330, "triangle", 0.3, 0.04, 1100);
    playTone(context, 220, 440, "sine", 0.26, 0.025, 1700);
  } else if (name === "clank") {
    playTone(context, 92, 48, "sawtooth", 0.34, 0.15, 900);
    playTone(context, 615, 172, "square", 0.18, 0.045, 1600);
  } else if (name === "draft") {
    if (!windNoiseBuffer) {
      const length = Math.floor(context.sampleRate * 0.55);
      windNoiseBuffer = context.createBuffer(1, length, context.sampleRate);
      const data = windNoiseBuffer.getChannelData(0);
      for (let index = 0; index < length; index++) data[index] = (Math.random() * 2 - 1) * (1 - index / length);
    }
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    source.buffer = windNoiseBuffer;
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(780, context.currentTime);
    filter.frequency.exponentialRampToValueAtTime(180, context.currentTime + 0.45);
    gain.gain.setValueAtTime(0.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.1, context.currentTime + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.5);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(context.destination);
    source.start();
    source.stop(context.currentTime + 0.52);
  }
}

function emitParticle(particle) {
  if (particles.length >= 360) particles.shift();
  particles.push(particle);
}

function drawParticle(particle) {
  const opacity = Math.max(0, particle.life / particle.maxLife);
  if (particle.type === "steam") {
    ctx.strokeStyle = `rgba(224, 231, 226, ${opacity * 0.55})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size * (1.2 - opacity * 0.4), Math.PI * 0.15, Math.PI * 1.2);
    ctx.stroke();
  } else if (particle.type === "ash") {
    ctx.strokeStyle = `rgba(157, 190, 195, ${opacity * 0.65})`;
    ctx.lineWidth = particle.size;
    ctx.beginPath();
    ctx.moveTo(particle.x, particle.y);
    ctx.lineTo(particle.x - particle.vx * 0.04, particle.y - particle.vy * 0.04);
    ctx.stroke();
  } else {
    ctx.fillStyle = `rgba(255, ${130 + Math.floor(70 * opacity)}, 72, ${opacity})`;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size * opacity, 0, Math.PI * 2);
    ctx.fill();
  }
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function canMoveTo(x, y) {
  const player = gameState.player;
  const box = { x: x - player.w / 2, y: y - player.h / 2, w: player.w, h: player.h };
  const doorBox = {
    x: blastDoor.x,
    y: blastDoor.y - blastDoor.openProgress * (blastDoor.h + 12),
    w: blastDoor.w,
    h: blastDoor.h
  };
  return !WALLS.some((wall) => overlaps(box, wall)) && (gameState.doorUnlocked && blastDoor.openProgress >= 1 || !overlaps(box, doorBox));
}

function conveyorForce(box) {
  const force = { x: 0, y: 0 };
  conveyors.forEach((conveyor) => {
    if (!overlaps(box, conveyor)) return;
    const direction = conveyor.baseDir * gameState.conveyorDirection * conveyor.speed;
    force[conveyor.axis] += direction;
  });
  return force;
}

function canObjectMoveTo(object, x, y) {
  const box = { x: x - object.w / 2, y: y - object.h / 2, w: object.w, h: object.h };
  return !WALLS.some((wall) => overlaps(box, wall));
}

function updatePlayer(dt) {
  const player = gameState.player;
  let dx = Number(keys.has("d") || keys.has("arrowright")) - Number(keys.has("a") || keys.has("arrowleft"));
  let dy = Number(keys.has("s") || keys.has("arrowdown")) - Number(keys.has("w") || keys.has("arrowup"));
  if (dx && dy) {
    dx *= Math.SQRT1_2;
    dy *= Math.SQRT1_2;
  }
  if (dx || dy) {
    player.facingX = dx;
    player.facingY = dy;
  }
  const force = conveyorForce({ x: player.x - player.w / 2, y: player.y - player.h / 2, w: player.w, h: player.h });
  const movementSpeed = player.speed * (player.chillTimer > 0 ? 0.6 : 1);
  const nextX = player.x + (dx * movementSpeed + force.x) * dt;
  if (canMoveTo(nextX, player.y)) player.x = nextX;
  const nextY = player.y + (dy * movementSpeed + force.y) * dt;
  if (canMoveTo(player.x, nextY)) player.y = nextY;
}

function tossEmber() {
  const player = gameState.player;
  if (!player.heldEmber) return;
  const ember = player.heldEmber;
  ember.x = player.x + player.facingX * 20;
  ember.y = player.y + player.facingY * 20;
  ember.vx = player.facingX * 270;
  ember.vy = player.facingY * 270;
  ember.tossed = true;
  ember.zoneLock = null;
  embers.push(ember);
  player.heldEmber = null;
}

function transportTossedEmber(ember) {
  const itemBox = { x: ember.x - ember.w / 2, y: ember.y - ember.h / 2, w: ember.w, h: ember.h };
  const nodeIndex = thermopiles.findIndex((node) =>
    node.charge < 100 && overlaps(itemBox, { x: node.x - 27, y: node.y - 20, w: 54, h: 54 })
  );
  if (nodeIndex !== -1) {
    const node = thermopiles[nodeIndex];
    if (ember.temp > 85) {
      cameraShake = Math.max(cameraShake, 0.16);
      hitStopTimer = Math.max(hitStopTimer, 0.04);
      hitStopFlash = 0.08;
    }
    chargeThermopile(node, ember);
    return true;
  }
  const station = bellows.find((candidate) =>
    overlaps(itemBox, { x: candidate.x - 27, y: candidate.y - 20, w: 54, h: 48 })
  );
  if (station && ember.zoneLock !== station && station.cooldown <= 0) {
    ember.temp = ember.maxTemp;
    ember.vx *= 0.35;
    ember.vy *= 0.35;
    ember.zoneLock = station;
    station.pulse = 1;
    station.cooldown = 1.25;
    playSound("bellows");
    triggerActivation();
  } else if (ember.zoneLock && !bellows.some((candidate) =>
    overlaps(itemBox, { x: candidate.x - 27, y: candidate.y - 20, w: 54, h: 48 })
  )) {
    ember.zoneLock = null;
  }
  return false;
}

function spawnEmber() {
  if (!hearths.length) return;
  let source = null;
  for (let attempt = 0; attempt < hearths.length; attempt++) {
    const candidate = hearths[nextHearthIndex++ % hearths.length];
    if (candidate.fuel > 0) {
      source = candidate;
      break;
    }
  }
  if (!source) {
    triggerThermalLoss("Every cinder hearth has burned out.");
    return;
  }
  source.fuel--;
  embers.push({ x: source.x, y: source.y + 48, w: 14, h: 14, temp: 100, maxTemp: 100, decayRate: 6, baseDecayRate: 6 });
}

function triggerThermalLoss(reason) {
  if (gameState.thermalLoss) return;
  gameState.thermalLoss = true;
  gameState.failureReason = reason;
}

function isNear(a, b, distance) {
  return Math.hypot(a.x - b.x, a.y - b.y) <= distance;
}

function interact() {
  const player = gameState.player;
  const lever = forgeLevers.find((candidate) => isNear(player, candidate, 40));
  if (lever) {
    if (lever.cooldown > 0) return;
    lever.cooldown = 0.6;
    lever.pull = 1;
    triggerActivation();
    return;
  }
  if (player.heldEmber) {
    const node = thermopiles.find((candidate) => candidate.charge < 100 && isNear(player, candidate, 42));
    if (node) {
      chargeThermopile(node, player.heldEmber);
      player.heldEmber = null;
      return;
    }
    const station = bellows.find((candidate) => isNear(player, candidate, 42));
    if (station) {
      if (station.cooldown > 0) return;
      player.heldEmber.temp = player.heldEmber.maxTemp;
      station.cooldown = 1.25;
      station.pulse = 1;
      playSound("bellows");
      triggerActivation();
      return;
    }
    embers.push({
      ...player.heldEmber,
      x: player.x + 18,
      y: player.y + 3
    });
    player.heldEmber = null;
    return;
  }
  const station = bellows.find((candidate) => isNear(player, candidate, 42));
  if (station) {
    if (station.cooldown > 0) return;
    station.cooldown = 1.25;
    station.pulse = 1;
    playSound("bellows");
    triggerActivation();
    return;
  }
  const index = embers.findIndex((ember) => isNear(player, ember, 34));
  if (index !== -1) {
    player.heldEmber = embers.splice(index, 1)[0];
    playSound("pickup");
  }
}

function drawHearth(source) {
  ctx.fillStyle = "#181512";
  ctx.fillRect(source.x - 44, source.y - 29, 88, 76);
  ctx.fillStyle = "#77746b";
  ctx.fillRect(source.x - 40, source.y - 25, 80, 68);
  ctx.fillStyle = "#383b39";
  ctx.fillRect(source.x - 36, source.y - 21, 72, 60);
  drawRivets(source.x - 36, source.y - 21, 72, 60);
  ctx.fillStyle = "#211d1a";
  ctx.fillRect(source.x - 29, source.y - 13, 58, 46);
  ctx.fillStyle = "#663622";
  ctx.fillRect(source.x - 25, source.y + 14, 50, 16);
  ctx.shadowColor = "#ff6d2e";
  ctx.shadowBlur = 12 + Math.sin(gameTime * 8) * 3;
  for (let coal = 0; coal < 6; coal++) {
    ctx.fillStyle = coal % 2 ? "#e45b2a" : "#ff9b43";
    ctx.fillRect(source.x - 20 + coal * 8, source.y + 17 + (coal % 3) * 2, 6, 8);
  }
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "#9c9180";
  ctx.lineWidth = 2;
  for (let grate = -2; grate <= 2; grate++) {
    ctx.beginPath();
    ctx.moveTo(source.x + grate * 9, source.y + 13);
    ctx.lineTo(source.x + grate * 9, source.y + 34);
    ctx.stroke();
  }
  ctx.lineWidth = 1;
  ctx.fillStyle = "#713b27";
  ctx.beginPath();
  ctx.ellipse(source.x, source.y + 20, 23, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ef7335";
  ctx.beginPath();
  ctx.ellipse(source.x, source.y + 17, 15, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffc26b";
  ctx.beginPath();
  ctx.ellipse(source.x, source.y + 15, 7, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#d1b99b";
  ctx.font = "10px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("CINDER HEARTH", source.x, source.y - 32);
}

function drawThermopile(node, index) {
  if (gameState.screen === "title") {
    ctx.shadowColor = "#e9a365";
    ctx.shadowBlur = 7 + (Math.sin(gameTime * 2 + index) + 1) * 5;
  }
  ctx.fillStyle = "#141718";
  ctx.fillRect(node.x - 26, node.y + 23, 52, 36);
  ctx.fillStyle = "#72756f";
  ctx.fillRect(node.x - 20, node.y + 17, 40, 11);
  drawRivets(node.x - 20, node.y + 17, 40, 11);
  ctx.fillStyle = "#64452f";
  ctx.fillRect(node.x - 16, node.y - 7, 32, 34);
  ctx.fillStyle = "#b56b38";
  ctx.fillRect(node.x - 12, node.y - 12, 24, 39);
  ctx.fillStyle = "#784328";
  ctx.fillRect(node.x - 8, node.y - 9, 16, 33);
  ctx.strokeStyle = "#e3a15e";
  ctx.lineWidth = 2;
  for (let coil = 0; coil < 5; coil++) {
    ctx.beginPath();
    ctx.ellipse(node.x, node.y - 6 + coil * 6, 12, 3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.lineWidth = 1;
  ctx.fillStyle = "#d1a269";
  ctx.fillRect(node.x - 14, node.y - 13, 5, 43);
  ctx.fillRect(node.x + 9, node.y - 13, 5, 43);
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#5d6663";
  ctx.fillRect(node.x - 21, node.y + 25, 42, 8);
  ctx.fillStyle = "#c8b79e";
  ctx.textAlign = "center";
  ctx.font = "10px Trebuchet MS, sans-serif";
  ctx.fillText(`THERMOPILE ${index + 1}`, node.x, node.y - 21);
  ctx.fillStyle = "#131414";
  ctx.fillRect(node.x - 24, node.y + 37, 48, 7);
  ctx.fillStyle = node.charge >= 100 ? "#a8ce80" : "#e59a50";
  ctx.fillRect(node.x - 23, node.y + 38, 46 * node.charge / 100, 5);
  const tubeX = node.x + 17;
  const tubeY = node.y - 7;
  const tubeHeight = 34;
  ctx.fillStyle = "#182427";
  ctx.fillRect(tubeX - 1, tubeY - 1, 9, tubeHeight + 2);
  ctx.fillStyle = "#a9c2bd";
  ctx.fillRect(tubeX, tubeY, 7, tubeHeight);
  const chargeHeight = tubeHeight * node.charge / 100;
  ctx.fillStyle = node.charge >= 100 ? "#b9edaa" : "#efaa5c";
  ctx.fillRect(tubeX + 1, tubeY + tubeHeight - chargeHeight, 5, chargeHeight);
  ctx.strokeStyle = "#e1ded1";
  ctx.lineWidth = 1;
  ctx.strokeRect(tubeX, tubeY, 7, tubeHeight);
  ctx.lineWidth = 1;
  ctx.fillStyle = "#eee1cb";
  ctx.font = "9px Trebuchet MS, sans-serif";
  ctx.fillText(`${Math.floor(node.charge)}%`, node.x, node.y + 55);
}

function drawBellows(station) {
  const lift = station.pulse * 5;
  ctx.fillStyle = "#191b1a";
  ctx.fillRect(station.x - 29, station.y + 13, 58, 22);
  ctx.fillStyle = "#554c41";
  ctx.fillRect(station.x - 24, station.y - 7 - lift, 48, 21 + lift);
  for (let fold = 0; fold < 5; fold++) {
    ctx.fillStyle = fold % 2 ? "#765b43" : "#a07a54";
    ctx.fillRect(station.x - 20, station.y - 5 - lift + fold * 4, 40, 2);
  }
  ctx.fillStyle = "#c09261";
  ctx.fillRect(station.x - 25, station.y - 9 - lift, 50, 4);
  ctx.fillRect(station.x - 25, station.y + 12, 50, 4);
  ctx.fillStyle = "#323b3a";
  ctx.fillRect(station.x - 6, station.y - 20 - lift, 12, 14);
  ctx.fillStyle = "#d08c53";
  ctx.fillRect(station.x - 2, station.y - 19 - lift, 4, 9);
  ctx.fillStyle = "#d4c2aa";
  ctx.textAlign = "center";
  ctx.font = "9px Trebuchet MS, sans-serif";
  ctx.fillText(station.cooldown > 0 ? "AIRING" : "BELLOWS  [E]", station.x, station.y + 47);
}

function drawForgeLever(lever, index) {
  const pull = lever.pull;
  ctx.fillStyle = "#191b1a";
  ctx.fillRect(lever.x - 15, lever.y + 13, 30, 17);
  ctx.fillStyle = "#676a65";
  ctx.fillRect(lever.x - 11, lever.y - 7, 22, 23);
  ctx.fillStyle = "#a9a393";
  ctx.fillRect(lever.x - 8, lever.y - 4, 16, 3);
  ctx.fillStyle = "#392e25";
  ctx.fillRect(lever.x - 2, lever.y - 23, 4, 22);
  ctx.save();
  ctx.translate(lever.x, lever.y - 19);
  ctx.rotate(-0.65 + pull * 1.1);
  ctx.fillStyle = "#ad7544";
  ctx.fillRect(-3, -15, 6, 18);
  ctx.fillStyle = "#e0b375";
  ctx.beginPath();
  ctx.arc(0, -15, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = "#b9aa96";
  ctx.textAlign = "center";
  ctx.font = "9px Trebuchet MS, sans-serif";
  ctx.fillText(`PULSE LEVER ${index + 1}  [E]`, lever.x, lever.y + 40);
}

function drawDraftVent(vent) {
  const warning = vent.phase === "warning";
  const active = vent.phase === "active";
  const rattle = warning ? Math.sin(vent.rattle * 32) * 2 : 0;
  ctx.save();
  ctx.translate(rattle, 0);
  ctx.fillStyle = active ? "#365253" : "#1a1e1e";
  ctx.fillRect(vent.x, vent.y, vent.w, vent.h);
  ctx.strokeStyle = warning ? "#d28a55" : "#65706c";
  ctx.lineWidth = warning ? 2 : 1;
  ctx.strokeRect(vent.x + 1, vent.y + 1, vent.w - 2, vent.h - 2);
  const vertical = vent.h > vent.w;
  const count = vertical ? 6 : 8;
  for (let index = 0; index < count; index++) {
    ctx.fillStyle = warning ? (index % 2 ? "#bd7549" : "#6e6154") : "#46504d";
    if (vertical) {
      ctx.fillRect(vent.x + 8, vent.y + 7 + index * 16, vent.w - 16, 5);
    } else {
      ctx.fillRect(vent.x + 7 + index * 13, vent.y + 8, 5, vent.h - 16);
    }
  }
  if (warning || active) {
    ctx.textAlign = "center";
    ctx.fillStyle = warning ? "#f0b37b" : "#b9d1ce";
    ctx.font = "9px Trebuchet MS, sans-serif";
    ctx.fillText(warning ? "DRAFT INCOMING" : "COLD DRAFT", vent.x + vent.w / 2, vent.y + vent.h + 12);
  }
  ctx.restore();
}

function drawBlastDoor() {
  const y = blastDoor.y - blastDoor.openProgress * (blastDoor.h + 12);
  ctx.fillStyle = "#151818";
  ctx.fillRect(blastDoor.x - 6, 570, blastDoor.w + 12, 41);
  ctx.fillStyle = "#484f50";
  ctx.fillRect(blastDoor.x, y, blastDoor.w, blastDoor.h);
  ctx.fillStyle = "#777d7a";
  ctx.fillRect(blastDoor.x + 5, y + 4, blastDoor.w - 10, 4);
  ctx.fillStyle = "#272c2d";
  for (let bolt = 0; bolt < 3; bolt++) {
    ctx.fillRect(blastDoor.x + 10 + bolt * 20, y + 12, 3, 17);
  }
  ctx.fillStyle = gameState.doorUnlocked ? "#a4c57f" : "#c4653d";
  ctx.beginPath();
  ctx.arc(480, 573, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawConveyor(conveyor) {
  ctx.fillStyle = "#141819";
  ctx.fillRect(conveyor.x, conveyor.y, conveyor.w, conveyor.h);
  ctx.strokeStyle = "#59605d";
  ctx.lineWidth = 2;
  ctx.strokeRect(conveyor.x + 2, conveyor.y + 2, conveyor.w - 4, conveyor.h - 4);
  ctx.fillStyle = "#333a39";
  if (conveyor.axis === "x") {
    for (let x = conveyor.x + 8; x < conveyor.x + conveyor.w; x += 16) {
      ctx.fillRect(x, conveyor.y + 6, 3, conveyor.h - 12);
    }
  } else {
    for (let y = conveyor.y + 8; y < conveyor.y + conveyor.h; y += 16) {
      ctx.fillRect(conveyor.x + 6, y, conveyor.w - 12, 3);
    }
  }
  const direction = conveyor.baseDir * gameState.conveyorDirection;
  const spacing = 26;
  const travel = (gameTime * direction * conveyor.speed) % spacing;
  const offset = (travel + spacing) % spacing;
  ctx.strokeStyle = "#d18b53";
  ctx.lineWidth = 2;
  if (conveyor.axis === "x") {
    for (let x = conveyor.x + 7 + offset; x < conveyor.x + conveyor.w - 8; x += spacing) {
      drawChevron(x, conveyor.y + conveyor.h / 2, "x", direction);
    }
  } else {
    for (let y = conveyor.y + 7 + offset; y < conveyor.y + conveyor.h - 8; y += spacing) {
      drawChevron(conveyor.x + conveyor.w / 2, y, "y", direction);
    }
  }
  ctx.lineWidth = 1;
}

function drawChevron(x, y, axis, direction) {
  ctx.beginPath();
  if (axis === "x") {
    const tip = x + direction * 5;
    ctx.moveTo(tip - direction * 5, y - 5);
    ctx.lineTo(tip, y);
    ctx.lineTo(tip - direction * 5, y + 5);
  } else {
    const tip = y + direction * 5;
    ctx.moveTo(x - 5, tip - direction * 5);
    ctx.lineTo(x, tip);
    ctx.lineTo(x + 5, tip - direction * 5);
  }
  ctx.stroke();
}

function drawEmber(ember) {
  const heat = Math.max(0, Math.min(1, ember.temp / ember.maxTemp));
  const color = emberColor(heat);
  ctx.shadowColor = color;
  ctx.shadowBlur = 18;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(ember.x, ember.y, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = heat > 0.65 ? "#fff3b0" : "#ff5e1a";
  ctx.beginPath();
  ctx.arc(ember.x - 2, ember.y + 2, 3, 0, Math.PI * 2);
  ctx.fill();
}

function emberColor(heat) {
  const stops = [
    { at: 0, color: [104, 35, 29] },
    { at: 0.35, color: [255, 94, 26] },
    { at: 0.72, color: [255, 164, 54] },
    { at: 1, color: [255, 243, 176] }
  ];
  let lower = stops[0];
  let upper = stops[stops.length - 1];
  for (let index = 1; index < stops.length; index++) {
    if (heat <= stops[index].at) {
      lower = stops[index - 1];
      upper = stops[index];
      break;
    }
  }
  const amount = (heat - lower.at) / (upper.at - lower.at);
  const rgb = lower.color.map((channel, index) => Math.round(channel + (upper.color[index] - channel) * amount));
  return `rgb(${rgb.join(",")})`;
}

function drawRoom() {
  ctx.fillStyle = "#151718";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = "#292522";
  ctx.fillRect(42, 88, 876, 522);
  for (let row = 0, y = 90; y < 608; row++, y += 28) {
    const offset = row % 2 ? 24 : 0;
    for (let x = 44 - offset; x < 918; x += 48) {
      ctx.fillStyle = (row + Math.floor(x / 48)) % 3 ? "#302a26" : "#342c27";
      ctx.fillRect(x + 2, y + 2, 44, 24);
      ctx.strokeStyle = "#1c1b1a";
      ctx.strokeRect(x + 2, y + 2, 44, 24);
    }
  }
  WALLS.forEach((wall) => {
    ctx.fillStyle = "#111516";
    ctx.fillRect(wall.x, wall.y, wall.w, wall.h);
    ctx.fillStyle = "#59605f";
    ctx.fillRect(wall.x, wall.y, wall.w, 4);
    ctx.fillStyle = "#292e2d";
    ctx.fillRect(wall.x, wall.y + 4, wall.w, wall.h - 4);
  });
  hearths.forEach(drawHearth);
  thermopiles.forEach(drawThermopile);
  bellows.forEach(drawBellows);
  forgeLevers.forEach(drawForgeLever);
  draftVents.forEach(drawDraftVent);
  conveyors.forEach(drawConveyor);
  particles.forEach(drawParticle);
  embers.forEach(drawEmber);
  drawBlastDoor();
  ctx.fillStyle = "#cf8b45";
  ctx.font = "10px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(gameState.doorUnlocked ? "AUXILIARY EXIT" : "BLAST DOOR LOCKED", 480, 624);
}

function drawPlayer() {
  const player = gameState.player;
  const moving = ["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].some((key) => keys.has(key));
  const step = moving ? Math.sin(gameTime * 13) * 3 : 0;
  ctx.fillStyle = "#0008";
  ctx.beginPath();
  ctx.ellipse(player.x, player.y + 13, 14, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#7a3d27";
  ctx.fillRect(player.x - 10, player.y - 7, 20, 20);
  ctx.fillStyle = "#343332";
  ctx.fillRect(player.x - 11, player.y - 11, 22, 5);
  ctx.fillStyle = "#bf824b";
  ctx.fillRect(player.x - 8, player.y - 14, 16, 5);
  ctx.fillStyle = "#b76c3d";
  ctx.fillRect(player.x - 8, player.y - 15, 16, 11);
  ctx.fillStyle = "#dcb68a";
  ctx.fillRect(player.x - 5, player.y - 12, 3, 3);
  ctx.fillRect(player.x + 3, player.y - 12, 3, 3);
  ctx.fillStyle = "#29201c";
  ctx.fillRect(player.x - 8, player.y + 12 + step, 6, 5);
  ctx.fillRect(player.x + 2, player.y + 12 - step, 6, 5);
  ctx.fillStyle = "#806044";
  ctx.fillRect(player.x - 11, player.y - 2, 5, 8);
  if (player.heldEmber) {
    drawTemperatureGauge(player.heldEmber, player.x, player.y);
    const emberX = player.x + player.facingX * 17;
    const emberY = player.y - 5 + player.facingY * 13;
    ctx.strokeStyle = "#d5b078";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(player.x + player.facingX * 7, player.y - 1);
    ctx.lineTo(emberX - player.facingX * 3, emberY);
    ctx.moveTo(player.x + player.facingX * 7, player.y + 3);
    ctx.lineTo(emberX - player.facingX * 3, emberY + 2);
    ctx.stroke();
    ctx.lineWidth = 1;
    drawEmber({ ...player.heldEmber, x: emberX, y: emberY });
  }
}

function drawTemperatureGauge(ember, x, y) {
  const heat = Math.max(0, Math.min(1, ember.temp / ember.maxTemp));
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(31, 31, 29, 0.9)";
  ctx.beginPath();
  ctx.arc(x, y, 22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = emberColor(heat);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(x, y, 22, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * heat);
  ctx.stroke();
  ctx.lineCap = "butt";
  ctx.lineWidth = 1;
}

function drawRivets(x, y, w, h) {
  const points = [[x + 5, y + 5], [x + w - 5, y + 5], [x + 5, y + h - 5], [x + w - 5, y + h - 5]];
  points.forEach(([px, py]) => {
    ctx.fillStyle = "#25292a";
    ctx.beginPath();
    ctx.arc(px, py, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#c1b6a2";
    ctx.fillRect(px - 1, py - 1, 1, 1);
  });
}

function render() {
  const shake = Math.min(8, cameraShake * 50);
  const shakeX = shake * Math.sin(gameTime * 83);
  const shakeY = shake * Math.cos(gameTime * 67);
  ctx.save();
  ctx.translate(shakeX, shakeY);
  drawRoom();
  drawPlayer();
  drawForgeLighting();
  ctx.restore();
  drawHUD();
  if (hitStopFlash > 0) {
    ctx.fillStyle = `rgba(255, 232, 198, ${Math.min(0.16, hitStopFlash * 1.8)})`;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
  }
  if (gameState.chamberCleared) {
    ctx.fillStyle = "#090b0ddd";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.fillStyle = "#ffe1aa";
    ctx.textAlign = "center";
    ctx.font = "700 36px Trebuchet MS, sans-serif";
    ctx.fillText("CHAMBER CLEARED", WIDTH / 2, HEIGHT / 2 - 8);
    ctx.fillStyle = "#c8b7a3";
    ctx.font = "16px Trebuchet MS, sans-serif";
    ctx.fillText(gameState.level < LEVELS.length ? `Next chamber: ${LEVELS[gameState.level].name}` : "The forge is yours.", WIDTH / 2, HEIGHT / 2 + 25);
    ctx.fillStyle = "#efb874";
    ctx.font = "700 14px Trebuchet MS, sans-serif";
    ctx.fillText(`FORGE MASTER RATING  ${gameState.chamberStars} / 3  ·  ${gameState.totalActivations} ACTIONS  ·  ${Math.floor(gameState.elapsedTime)}s`, WIDTH / 2, HEIGHT / 2 + 55);
  }
  if (gameState.thermalLoss) {
    ctx.fillStyle = "#080a0dee";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.fillStyle = "#e8875c";
    ctx.textAlign = "center";
    ctx.font = "700 30px Trebuchet MS, sans-serif";
    ctx.fillText("TOTAL THERMAL LOSS", WIDTH / 2, HEIGHT / 2 - 16);
    ctx.fillStyle = "#d1c2b1";
    ctx.font = "15px Trebuchet MS, sans-serif";
    ctx.fillText(gameState.failureReason, WIDTH / 2, HEIGHT / 2 + 12);
    ctx.fillText("Press R to relight this chamber", WIDTH / 2, HEIGHT / 2 + 42);
  }
  if (restartFade > 0) {
    ctx.fillStyle = `rgba(3, 5, 6, ${restartFade})`;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
  }
  if (gameState.screen === "title") drawTitleScreen();
  else if (gameState.screen === "levelSelect") drawLevelSelectScreen();
  else if (gameState.screen === "controls") drawControlsScreen();
  else if (gameState.screen === "manual") drawManualScreen();
  else if (gameState.screen === "pause") drawPauseScreen();
}

function drawForgeLighting() {
  ctx.save();
  ctx.fillStyle = "rgba(4, 7, 9, 0.78)";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.globalCompositeOperation = "lighter";
  hearths.forEach((source) => addLight(source.x, source.y + 12, 210, "255, 112, 42", 0.72));
  thermopiles.forEach((node) => addLight(node.x, node.y + 4, 105, "226, 146, 78", 0.22 + node.charge / 500));
  const heldEmber = gameState.player.heldEmber;
  if (heldEmber) {
    const heat = Math.max(0, heldEmber.temp / heldEmber.maxTemp);
    addLight(gameState.player.x + 17, gameState.player.y - 7, 90 + heat * 115, "255, 196, 114", 0.25 + heat * 0.55);
  }
  ctx.restore();
}

function addLight(x, y, radius, rgb, intensity) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, `rgba(${rgb}, ${intensity})`);
  gradient.addColorStop(0.35, `rgba(${rgb}, ${intensity * 0.42})`);
  gradient.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawHUD() {
  ctx.fillStyle = "#101314";
  ctx.fillRect(42, 0, 876, 68);
  ctx.strokeStyle = "#383d3c";
  ctx.beginPath();
  ctx.moveTo(42, 68);
  ctx.lineTo(918, 68);
  ctx.stroke();
  ctx.textAlign = "left";
  ctx.fillStyle = "#e7d8c3";
  ctx.font = "700 14px Trebuchet MS, sans-serif";
  ctx.fillText(`0${gameState.level}  ${gameState.levelName.toUpperCase()}`, 58, 25);
  ctx.fillStyle = "#9c958b";
  ctx.font = "11px Trebuchet MS, sans-serif";
  ctx.fillText(`AMBIENT  ${gameState.ambientTemp}°C`, 58, 47);
  if (gameState.timeLimit) {
    const remaining = Math.max(0, Math.ceil(gameState.timeLimit - gameState.elapsedTime));
    ctx.fillStyle = remaining < 20 ? "#e98268" : "#b9a990";
    ctx.font = "10px Trebuchet MS, sans-serif";
    ctx.fillText(`SLAG LOCK  ${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")}`, 58, 63);
  }
  ctx.textAlign = "center";
  ctx.fillStyle = "#d6c3aa";
  ctx.font = "700 9px Trebuchet MS, sans-serif";
  ctx.fillText("FORGE PULSE", 480, 11);
  const activeBeat = gameState.activationCount % 3;
  for (let beat = 0; beat < 3; beat++) {
    const x = 444 + beat * 36;
    const warning = beat === 2 && activeBeat === 2;
    ctx.fillStyle = warning ? "#6d2924" : beat === activeBeat ? "#68472f" : "#252a29";
    ctx.fillRect(x - 13, 16, 26, 22);
    ctx.strokeStyle = warning ? "#f05c4f" : beat === activeBeat ? "#e1a15e" : "#56605c";
    ctx.lineWidth = warning ? 2 : 1;
    ctx.strokeRect(x - 13, 16, 26, 22);
    ctx.fillStyle = warning ? "#ff9c8b" : beat === activeBeat ? "#ffd28c" : "#99988f";
    ctx.font = "700 12px Trebuchet MS, sans-serif";
    ctx.fillRect(x - 5, 19, 10, 2);
    ctx.fillRect(x - 3, 17, 6, 2);
    ctx.fillRect(x - 2, 21, 4, 2);
    ctx.fillText(String(beat + 1), x, 35);
  }
  ctx.lineWidth = 1;
  const totalCharge = thermopiles.reduce((total, node) => total + node.charge, 0);
  const power = totalCharge / (thermopiles.length * 100);
  const segments = 12;
  const barX = 404;
  for (let segment = 0; segment < segments; segment++) {
    ctx.fillStyle = segment < Math.ceil(power * segments) ? "#c7884b" : "#29302e";
    ctx.fillRect(barX + segment * 13, 47, 10, 7);
  }
  ctx.fillStyle = "#a9a092";
  ctx.font = "8px Trebuchet MS, sans-serif";
  ctx.fillText(`DOOR VOLTAGE  ${Math.floor(power * 100)}%`, 480, 65);
  ctx.textAlign = "right";
  ctx.fillStyle = "#9c958b";
  ctx.font = "11px Trebuchet MS, sans-serif";
  const flow = gameState.conveyorDirection > 0 ? "FORWARD" : "REVERSED";
  ctx.fillText(`BELTS  ${flow}`, 902, 25);
  const ember = gameState.player.heldEmber;
  ctx.fillStyle = ember ? emberColor(Math.max(0, ember.temp / ember.maxTemp)) : "#777";
  ctx.fillText(ember ? `HELD EMBER  ${Math.ceil(ember.temp)}°C` : "HANDS FREE", 902, 47);
}

function drawMenuButton(x, y, width, height, label, detail) {
  ctx.fillStyle = "#191d1ddd";
  ctx.fillRect(x, y, width, height);
  ctx.strokeStyle = "#896344";
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, width, height);
  ctx.textAlign = "center";
  ctx.fillStyle = "#f0d7b6";
  ctx.font = "700 15px Trebuchet MS, sans-serif";
  ctx.fillText(label, x + width / 2, y + 23);
  if (detail) {
    ctx.fillStyle = "#a89a87";
    ctx.font = "10px Trebuchet MS, sans-serif";
    ctx.fillText(detail, x + width / 2, y + 39);
  }
}

function drawTitleScreen() {
  ctx.fillStyle = "rgba(5, 8, 9, 0.78)";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.textAlign = "center";
  ctx.fillStyle = "#d28a53";
  ctx.font = "700 12px Trebuchet MS, sans-serif";
  ctx.fillText("A FIVE-CHAMBER THERMAL EXPEDITION", WIDTH / 2, 170);
  ctx.fillStyle = "#f5ead9";
  ctx.font = "700 42px Trebuchet MS, sans-serif";
  ctx.fillText("G1675: EMBER", WIDTH / 2, 220);
  ctx.fillStyle = "#ef9a52";
  ctx.fillText("THERMOPILE", WIDTH / 2, 265);
  ctx.fillStyle = "#b9a998";
  ctx.font = "14px Trebuchet MS, sans-serif";
  ctx.fillText("Carry the heat. Master the pulse. Wake the forge.", WIDTH / 2, 298);
  ctx.shadowColor = "#ff8b38";
  ctx.shadowBlur = 24 + Math.sin(gameTime * 5) * 7;
  ctx.fillStyle = "#fff0a8";
  ctx.beginPath();
  ctx.arc(WIDTH / 2, 325, 7 + Math.sin(gameTime * 5) * 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  drawMenuButton(360, 350, 240, 48, "START FORGING", "Enter");
  drawMenuButton(300, 425, 165, 56, "LEVEL SELECT", `${gameState.unlockedLevel} / ${LEVELS.length} UNLOCKED`);
  drawMenuButton(495, 425, 165, 56, "CONTROLS", "WASD · E · F");
  ctx.fillStyle = "#81796f";
  ctx.font = "10px Trebuchet MS, sans-serif";
  ctx.fillText("A procedural canvas game · No downloads or external assets", WIDTH / 2, 555);
}

function drawLevelSelectScreen() {
  ctx.fillStyle = "rgba(5, 8, 9, 0.9)";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.textAlign = "center";
  ctx.fillStyle = "#f0d7b6";
  ctx.font = "700 28px Trebuchet MS, sans-serif";
  ctx.fillText("CHAMBER SELECT", WIDTH / 2, 110);
  for (let index = 0; index < LEVELS.length; index++) {
    const unlocked = index < gameState.unlockedLevel;
    const y = 150 + index * 66;
    const best = progression.bestStars[index];
    const lowest = progression.lowestActivations[index];
    const detail = unlocked
      ? best ? `BEST RATING ${best}/3 · LOWEST ${lowest} ACTIONS` : "READY TO ENTER"
      : "LOCKED · CLEAR PREVIOUS CHAMBER";
    drawMenuButton(310, y, 340, 52, `${String(index + 1).padStart(2, "0")}  ${LEVELS[index].name}`, detail);
    if (!unlocked) {
      ctx.fillStyle = "rgba(9, 11, 12, 0.38)";
      ctx.fillRect(310, y, 340, 52);
    }
  }
  ctx.fillStyle = "#cf9c6a";
  ctx.font = "12px Trebuchet MS, sans-serif";
  ctx.fillText("BACK", 105, 90);
}

function drawControlsScreen() {
  ctx.fillStyle = "rgba(5, 8, 9, 0.9)";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.textAlign = "center";
  ctx.fillStyle = "#f0d7b6";
  ctx.font = "700 30px Trebuchet MS, sans-serif";
  ctx.fillText("FORGE CONTROLS", WIDTH / 2, 175);
  ctx.fillStyle = "#d0c0ad";
  ctx.font = "16px Trebuchet MS, sans-serif";
  ctx.fillText("WASD / Arrow keys  ·  Move through the foundry", WIDTH / 2, 240);
  ctx.fillText("E / Space  ·  Pick up, charge, use a bellows or pull a lever", WIDTH / 2, 280);
  ctx.fillText("F  ·  Toss your held ember in the facing direction", WIDTH / 2, 320);
  ctx.fillText("R  ·  Restart the chamber  ·  Esc  ·  Pause", WIDTH / 2, 360);
  ctx.fillStyle = "#cf9c6a";
  ctx.font = "12px Trebuchet MS, sans-serif";
  ctx.fillText("← BACK", 105, 90);
}

function drawManualScreen() {
  ctx.fillStyle = "rgba(5, 8, 9, 0.93)";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.textAlign = "center";
  ctx.fillStyle = "#efb874";
  ctx.font = "700 11px Trebuchet MS, sans-serif";
  ctx.fillText("FIELD NOTES · 15 SECOND BRIEFING", WIDTH / 2, 105);
  ctx.fillStyle = "#f4e7d5";
  ctx.font = "700 30px Trebuchet MS, sans-serif";
  ctx.fillText("THE FORGE MANUAL", WIDTH / 2, 145);
  const rows = [
    { y: 205, title: "HARVEST HOT EMBERS", copy: "Pick up fresh cinders before their temperature falls.", color: "#f5a64f" },
    { y: 315, title: "EVERY THIRD ACTION FLIPS THE BELTS", copy: "Plan around the pulse; levers let you spend a beat on purpose.", color: "#d9b36f" },
    { y: 425, title: "DODGE THE CHARCOAL DRAFTS", copy: "Rattling grilles warn you before cold air drains heat and speed.", color: "#9bc5ca" }
  ];
  rows.forEach((row, index) => {
    ctx.fillStyle = "#171c1d";
    ctx.fillRect(190, row.y - 28, 580, 82);
    ctx.strokeStyle = "#4c4940";
    ctx.strokeRect(190, row.y - 28, 580, 82);
    ctx.fillStyle = row.color;
    ctx.beginPath();
    ctx.arc(230, row.y + 12, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#141617";
    ctx.font = "700 13px Trebuchet MS, sans-serif";
    ctx.fillText(String(index + 1), 230, row.y + 17);
    ctx.textAlign = "left";
    ctx.fillStyle = "#f0d7b6";
    ctx.font = "700 13px Trebuchet MS, sans-serif";
    ctx.fillText(row.title, 265, row.y + 4);
    ctx.fillStyle = "#ada395";
    ctx.font = "11px Trebuchet MS, sans-serif";
    ctx.fillText(row.copy, 265, row.y + 24);
    ctx.textAlign = "center";
    if (index === 0) {
      ctx.fillStyle = "#fff0a8";
      ctx.fillRect(684, row.y + 8, 28, 5);
      ctx.fillStyle = "#ef6e35";
      ctx.fillRect(684, row.y + 17, 18, 4);
    } else if (index === 1) {
      const offset = (gameTime * 34) % 42;
      ctx.strokeStyle = "#d18b53";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(680 + offset, row.y + 12);
      ctx.lineTo(690 + offset, row.y + 12);
      ctx.lineTo(684 + offset, row.y + 7);
      ctx.moveTo(690 + offset, row.y + 12);
      ctx.lineTo(684 + offset, row.y + 17);
      ctx.stroke();
      ctx.lineWidth = 1;
    } else {
      ctx.strokeStyle = "#9bc5ca";
      ctx.beginPath();
      ctx.moveTo(685, row.y + 22);
      ctx.bezierCurveTo(675, row.y + 5, 700, row.y + 3, 688, row.y - 8);
      ctx.stroke();
    }
  });
  drawMenuButton(380, 535, 200, 46, "ENTER CHAMBER", `${Math.ceil(gameState.manualTimer)}s`);
}

function drawPauseScreen() {
  ctx.fillStyle = "rgba(5, 8, 9, 0.9)";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.textAlign = "center";
  ctx.fillStyle = "#f0d7b6";
  ctx.font = "700 30px Trebuchet MS, sans-serif";
  ctx.fillText("FORGE PAUSED", WIDTH / 2, 185);
  drawMenuButton(360, 230, 240, 58, "RESUME", "Esc");
  drawMenuButton(360, 300, 240, 58, "RESTART CHAMBER", "R");
  drawMenuButton(360, 370, 240, 58, `SOUND  ${audioMuted ? "OFF" : "ON"}`, "Toggle procedural effects");
  drawMenuButton(360, 440, 240, 58, "CHAMBER SELECT", `${gameState.unlockedLevel} / ${LEVELS.length} UNLOCKED`);
}

function update(dt) {
  gameTime += dt;
  updateRestartTransition(dt);
  if (restartTransition !== 0) return;
  if (gameState.screen === "pause") return;
  if (gameState.screen === "game" && !gameState.chamberCleared) gameState.elapsedTime += dt;
  if (gameState.screen === "title") {
    titlePulseTimer -= dt;
    if (titlePulseTimer <= 0) {
      gameState.conveyorDirection *= -1;
      titlePulseTimer = 4;
    }
  }
  if (gameState.screen === "manual") {
    gameState.manualTimer = Math.max(0, gameState.manualTimer - dt);
    if (gameState.manualTimer === 0) gameState.screen = "game";
  }
  if (gameState.screen === "game" && gameState.timeLimit && gameState.elapsedTime >= gameState.timeLimit && !gameState.chamberCleared) {
    triggerThermalLoss("The chamber timer expired. The slag has locked the forge.");
    return;
  }
  if (gameState.thermalLoss) return;
  if (gameState.chamberCleared) {
    gameState.levelTransitionTimer -= dt;
    if (gameState.levelTransitionTimer <= 0 && gameState.level < LEVELS.length) loadLevel(gameState.level + 1);
    return;
  }
  const player = gameState.player;
  player.chillTimer = Math.max(0, player.chillTimer - dt);
  if (gameState.screen === "game") updatePlayer(dt);
  if (gameState.doorUnlocked) blastDoor.openProgress = Math.min(1, blastDoor.openProgress + dt / 1.5);
  if (gameState.doorUnlocked && gameState.player.y > 597 && Math.abs(gameState.player.x - 480) < 34) {
    gameState.chamberCleared = true;
    gameState.levelTransitionTimer = 2.2;
  }
  bellows.forEach((station) => {
    station.cooldown = Math.max(0, station.cooldown - dt);
    station.pulse = Math.max(0, station.pulse - dt * 2.5);
  });
  forgeLevers.forEach((lever) => {
    lever.cooldown = Math.max(0, lever.cooldown - dt);
    lever.pull = Math.max(0, lever.pull - dt * 3);
  });
  draftVents.forEach((vent) => {
    vent.timer -= dt;
    vent.rattle += dt;
    if (vent.timer > 0) return;
    if (vent.phase === "idle") {
      vent.phase = "warning";
      vent.timer = 1.1;
    } else if (vent.phase === "warning") {
      vent.phase = "active";
      vent.timer = 1.7;
    } else {
      vent.phase = "idle";
      vent.timer = 3.2;
    }
  });
  embers.forEach((ember) => { ember.temp -= ember.decayRate * dt; });
  for (let index = embers.length - 1; index >= 0; index--) {
    if (embers[index].temp <= 0) embers.splice(index, 1);
  }
  const playerBox = { x: player.x - player.w / 2, y: player.y - player.h / 2, w: player.w, h: player.h };
  const activeVent = draftVents.find((vent) => vent.phase === "active" && overlaps(playerBox, vent));
  if (activeVent) {
    player.chillTimer = 0.35;
    if (!draftSoundActive) playSound("draft");
    ashEmissionTimer -= dt;
    if (ashEmissionTimer <= 0) {
      emitParticle({
        type: "ash",
        x: activeVent.direction > 0 ? activeVent.x : activeVent.x + activeVent.w,
        y: activeVent.y + Math.random() * activeVent.h,
        vx: activeVent.direction * (100 + Math.random() * 80),
        vy: (Math.random() - 0.5) * 25,
        size: 1 + Math.random() * 2,
        life: 0.45,
        maxLife: 0.45
      });
      ashEmissionTimer = 0.025;
    }
  }
  draftSoundActive = Boolean(activeVent);
  if (player.heldEmber) {
    const baseRate = player.heldEmber.baseDecayRate || player.heldEmber.decayRate;
    player.heldEmber.temp -= baseRate * (activeVent ? 4.5 : 1) * dt;
    if (player.heldEmber.temp <= 0) player.heldEmber = null;
  }
  sparkEmissionTimer -= dt;
  if (sparkEmissionTimer <= 0) {
    const source = hearths[0];
    emitParticle({
      type: "spark",
      x: source.x + (Math.random() - 0.5) * 30,
      y: source.y + 13,
      vx: (Math.random() - 0.5) * 18,
      vy: -28 - Math.random() * 48,
      size: 1.2 + Math.random() * 1.8,
      life: 0.55,
      maxLife: 0.55
    });
    sparkEmissionTimer = 0.09;
  }
  particles.forEach((particle) => {
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.life -= dt;
  });
  for (let index = particles.length - 1; index >= 0; index--) {
    if (particles[index].life <= 0) particles.splice(index, 1);
  }
  embers.forEach((ember) => {
    const force = conveyorForce({ x: ember.x - ember.w / 2, y: ember.y - ember.h / 2, w: ember.w, h: ember.h });
    const nextX = ember.x + ((ember.vx || 0) + force.x) * dt;
    if (canObjectMoveTo(ember, nextX, ember.y)) ember.x = nextX;
    else ember.vx = 0;
    const nextY = ember.y + ((ember.vy || 0) + force.y) * dt;
    if (canObjectMoveTo(ember, ember.x, nextY)) ember.y = nextY;
    else ember.vy = 0;
    const friction = Math.pow(0.035, dt);
    ember.vx = (ember.vx || 0) * friction;
    ember.vy = (ember.vy || 0) * friction;
  });
  for (let index = embers.length - 1; index >= 0; index--) {
    if (embers[index].tossed && transportTossedEmber(embers[index])) embers.splice(index, 1);
  }
  emberSpawnTimer -= dt;
  if (emberSpawnTimer <= 0) {
    if (embers.length === 0 && !gameState.player.heldEmber) spawnEmber();
    emberSpawnTimer = 4;
  }
}

let previousTime = 0;
function gameLoop(timestamp) {
  const dt = previousTime === 0 ? 0 : Math.min((timestamp - previousTime) / 1000, 0.05);
  previousTime = timestamp;
  hitStopTimer = Math.max(0, hitStopTimer - dt);
  hitStopFlash = Math.max(0, hitStopFlash - dt);
  cameraShake = Math.max(0, cameraShake - dt);
  if (hitStopTimer === 0) update(dt);
  render();
  requestAnimationFrame(gameLoop);
}

loadSavedProgress();
loadLevel(1);
requestAnimationFrame(gameLoop);
