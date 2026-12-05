
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const keys = new Set();
const hearth = { x: 480, y: 337, w: 76, h: 62 };
const thermopiles = [
  { x: 206, y: 250, w: 46, h: 58, charge: 0 },
  { x: 754, y: 250, w: 46, h: 58, charge: 0 }
];
const embers = [];
let emberSpawnTimer = 1.5;
const WALLS = [
  { x: 24, y: 70, w: 912, h: 18 },
  { x: 24, y: 70, w: 18, h: 558 },
  { x: 918, y: 70, w: 18, h: 558 },
  { x: 24, y: 610, w: 420, h: 18 },
  { x: 516, y: 610, w: 420, h: 18 }
];

const gameState = window.gameState = {
  level: 1,
  activationCount: 0,
  conveyorDirection: 1,
  ambientTemp: 20,
  doorUnlocked: false,
  player: { x: 95, y: 540, w: 22, h: 28, speed: 190, heldEmber: null }
};

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) event.preventDefault();
  if (!keys.has(key) && ["e", " "].includes(key)) interact();
  keys.add(key);
});
window.addEventListener("keyup", (event) => keys.delete(event.key.toLowerCase()));
window.addEventListener("blur", () => keys.clear());

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function canMoveTo(x, y) {
  const player = gameState.player;
  const box = { x: x - player.w / 2, y: y - player.h / 2, w: player.w, h: player.h };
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
  const nextX = player.x + dx * player.speed * dt;
  if (canMoveTo(nextX, player.y)) player.x = nextX;
  const nextY = player.y + dy * player.speed * dt;
  if (canMoveTo(player.x, nextY)) player.y = nextY;
}

function spawnEmber() {
  embers.push({ x: hearth.x, y: hearth.y + 48, w: 14, h: 14, temp: 100, maxTemp: 100, decayRate: 6 });
}

function isNear(a, b, distance) {
  return Math.hypot(a.x - b.x, a.y - b.y) <= distance;
}

function interact() {
  const player = gameState.player;
  if (player.heldEmber) {
    const node = thermopiles.find((candidate) => candidate.charge < 100 && isNear(player, candidate, 42));
    if (node) {
      const deltaT = Math.max(0, player.heldEmber.temp - gameState.ambientTemp);
      node.charge = Math.min(100, node.charge + deltaT * 0.65);
      player.heldEmber = null;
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
  const index = embers.findIndex((ember) => isNear(player, ember, 34));
  if (index !== -1) player.heldEmber = embers.splice(index, 1)[0];
}

function drawHearth() {
  ctx.fillStyle = "#181512";
  ctx.fillRect(hearth.x - 42, hearth.y - 27, 84, 72);
  ctx.fillStyle = "#56514b";
  ctx.fillRect(hearth.x - 38, hearth.y - 22, 76, 62);
  ctx.fillStyle = "#272321";
  ctx.fillRect(hearth.x - 29, hearth.y - 13, 58, 46);
  ctx.fillStyle = "#713b27";
  ctx.beginPath();
  ctx.ellipse(hearth.x, hearth.y + 20, 23, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ef7335";
  ctx.beginPath();
  ctx.ellipse(hearth.x, hearth.y + 17, 15, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffc26b";
  ctx.beginPath();
  ctx.ellipse(hearth.x, hearth.y + 15, 7, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#d1b99b";
  ctx.font = "10px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("CINDER HEARTH", hearth.x, hearth.y - 32);
}

function drawThermopile(node, index) {
  ctx.fillStyle = "#141718";
  ctx.fillRect(node.x - 25, node.y + 23, 50, 36);
  ctx.fillStyle = "#8b5a35";
  ctx.fillRect(node.x - 16, node.y - 7, 32, 34);
  ctx.fillStyle = "#d1a269";
  ctx.fillRect(node.x - 11, node.y - 13, 6, 43);
  ctx.fillRect(node.x + 5, node.y - 13, 6, 43);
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
  ctx.fillStyle = "#eee1cb";
  ctx.font = "9px Trebuchet MS, sans-serif";
  ctx.fillText(`${Math.floor(node.charge)}%`, node.x, node.y + 55);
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
  drawHearth();
  thermopiles.forEach(drawThermopile);
  embers.forEach(drawEmber);
  ctx.fillStyle = "#797c76";
  ctx.fillRect(441, 587, 78, 23);
  ctx.fillStyle = "#cf8b45";
  ctx.font = "10px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("EXIT", 480, 603);
}

function drawPlayer() {
  const player = gameState.player;
  ctx.fillStyle = "#0008";
  ctx.beginPath();
  ctx.ellipse(player.x, player.y + 13, 14, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#7a3d27";
  ctx.fillRect(player.x - 10, player.y - 7, 20, 20);
  ctx.fillStyle = "#b76c3d";
  ctx.fillRect(player.x - 8, player.y - 15, 16, 11);
  ctx.fillStyle = "#dcb68a";
  ctx.fillRect(player.x - 5, player.y - 12, 3, 3);
  ctx.fillRect(player.x + 3, player.y - 12, 3, 3);
  ctx.fillStyle = "#29201c";
  ctx.fillRect(player.x - 8, player.y + 12, 6, 5);
  ctx.fillRect(player.x + 2, player.y + 12, 6, 5);
  if (player.heldEmber) drawEmber({ ...player.heldEmber, x: player.x + 17, y: player.y - 7 });
}

function render() {
  drawRoom();
  drawPlayer();
}

function update(dt) {
  updatePlayer(dt);
  embers.forEach((ember) => { ember.temp -= ember.decayRate * dt; });
  for (let index = embers.length - 1; index >= 0; index--) {
    if (embers[index].temp <= 0) embers.splice(index, 1);
  }
  if (gameState.player.heldEmber) {
    gameState.player.heldEmber.temp -= gameState.player.heldEmber.decayRate * dt;
    if (gameState.player.heldEmber.temp <= 0) gameState.player.heldEmber = null;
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
  update(dt);
  render();
  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
