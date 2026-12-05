
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const gameState = window.gameState = {
  level: 1,
  activationCount: 0,
  conveyorDirection: 1,
  ambientTemp: 20,
  doorUnlocked: false
};

let previousTime = 0;
let elapsedTime = 0;

function update(dt) {
  elapsedTime += dt;
}

function render() {
  ctx.fillStyle = "#201b18";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#f0e2d0";
  ctx.textAlign = "center";
  ctx.font = "700 30px Trebuchet MS, sans-serif";
  ctx.fillText("THE FOUNDRY", canvas.width / 2, canvas.height / 2 - 12);
  ctx.fillStyle = "#b9a18b";
  ctx.font = "16px Trebuchet MS, sans-serif";
  ctx.fillText("A thermodynamic experiment begins...", canvas.width / 2, canvas.height / 2 + 22);
}

function gameLoop(timestamp) {
  const dt = previousTime === 0 ? 0 : Math.min((timestamp - previousTime) / 1000, 0.05);
  previousTime = timestamp;
  update(dt);
  render();
  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
