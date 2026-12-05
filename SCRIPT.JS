
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const keys = new Set();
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
  player: { x: 95, y: 540, w: 22, h: 28, speed: 190 }
};

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) event.preventDefault();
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
}

function render() {
  drawRoom();
  drawPlayer();
}

function update(dt) {
  updatePlayer(dt);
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
