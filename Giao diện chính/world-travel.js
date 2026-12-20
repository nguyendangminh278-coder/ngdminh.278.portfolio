const destinationButtons = [...document.querySelectorAll("[data-travel]")];
const destinationName = Object.fromEntries(destinationButtons.map((button) => [button.dataset.travel, button.textContent]));
const NAV_STEP = 6;
let navigationGrid;
let journey = null;
let restingCat = null;

function openSegment(ax, ay, bx, by) {
  let x = Math.round(ax), y = Math.round(ay);
  const endX = Math.round(bx), endY = Math.round(by);
  const dx = bx - ax, dy = by - ay;
  const sx = Math.sign(dx), sy = Math.sign(dy);
  const intervalX = sx ? 1 / Math.abs(dx) : Infinity;
  const intervalY = sy ? 1 / Math.abs(dy) : Infinity;
  let crossX = sx ? (x + sx * 0.5 - ax) / dx : Infinity;
  let crossY = sy ? (y + sy * 0.5 - ay) / dy : Infinity;
  while (x !== endX || y !== endY) {
    const tx = x === endX ? Infinity : crossX;
    const ty = y === endY ? Infinity : crossY;
    if (Math.abs(tx - ty) < 1e-9) {
      if (!canWalk(x + sx, y) || !canWalk(x, y + sy)) return false;
      x += sx;
      y += sy;
      crossX += intervalX;
      crossY += intervalY;
    } else if (tx < ty) {
      x += sx;
      crossX += intervalX;
    } else {
      y += sy;
      crossY += intervalY;
    }
    if (!canWalk(x, y)) return false;
  }
  return canWalk(endX, endY);
}

function buildNavigation() {
  const cols = Math.floor(worldWidth / NAV_STEP);
  const rows = Math.floor(worldHeight / NAV_STEP);
  const ground = new Uint8Array(cols * rows);
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      ground[row * cols + col] = Number(canWalk(col * NAV_STEP, row * NAV_STEP));
    }
  }
  return { cols, rows, ground };
}

function findJourney(destination) {
  navigationGrid ??= buildNavigation();
  const { cols, rows, ground } = navigationGrid;
  const originCol = Math.round(player.x / NAV_STEP);
  const originRow = Math.round(player.y / NAV_STEP);
  let origin = -1;
  let distance = Infinity;
  for (let row = Math.max(0, originRow - 4); row <= Math.min(rows - 1, originRow + 4); row += 1) {
    for (let col = Math.max(0, originCol - 4); col <= Math.min(cols - 1, originCol + 4); col += 1) {
      const x = col * NAV_STEP, y = row * NAV_STEP;
      const cell = row * cols + col;
      const gap = Math.hypot(x - player.x, y - player.y);
      if (ground[cell] && gap < distance && openSegment(player.x, player.y, x, y)) {
        origin = cell;
        distance = gap;
      }
    }
  }
  if (origin === -1) return null;
  const previous = new Int32Array(ground.length).fill(-1);
  const queue = new Int32Array(ground.length);
  queue[0] = origin;
  previous[origin] = origin;
  let read = 0, write = 1, chosen = -1;
  const directions = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  while (read < write) {
    const index = queue[read++];
    const row = Math.floor(index / cols), col = index % cols;
    const x = col * NAV_STEP, y = row * NAV_STEP;
    if (Math.hypot(x - destination.x, y - destination.y) <= Math.min(24, destination.radius - 10)) {
      chosen = index;
      break;
    }
    for (const [dc, dr] of directions) {
      const nextCol = col + dc, nextRow = row + dr;
      if (nextCol < 0 || nextRow < 0 || nextCol >= cols || nextRow >= rows) continue;
      const next = nextRow * cols + nextCol;
      if (previous[next] !== -1 || !ground[next] || !openSegment(x, y, nextCol * NAV_STEP, nextRow * NAV_STEP)) continue;
      previous[next] = index;
      queue[write++] = next;
    }
  }
  if (chosen === -1) return null;
  const nodes = [];
  for (let cell = chosen;; cell = previous[cell]) {
    nodes.push({ x: (cell % cols) * NAV_STEP, y: Math.floor(cell / cols) * NAV_STEP });
    if (cell === origin) break;
  }
  nodes.reverse();
  const path = [];
  let at = player;
  for (let index = 0; index < nodes.length;) {
    let next = index;
    for (let candidate = Math.min(index + 24, nodes.length - 1); candidate > index; candidate -= 1) {
      if (!openSegment(at.x, at.y, nodes[candidate].x, nodes[candidate].y)) continue;
      next = candidate;
      break;
    }
    at = nodes[next];
    path.push(at);
    index = next + 1;
  }
  return path;
}

function updateDestinations() {
  for (const button of destinationButtons) {
    const id = button.dataset.travel;
    const isHere = interior?.id === id || (!interior && nearestLandmark()?.id === id);
    if (isHere) button.setAttribute("aria-current", "location");
    else button.removeAttribute("aria-current");
    button.toggleAttribute("data-walking", journey?.id === id);
  }
}

function cancelJourney() {
  if (!journey) return;
  journey = null;
  player.walk = 0;
  updateDestinations();
}

function startJourney(id) {
  const destination = landmarks.find((place) => place.id === id);
  if (!destination || interior?.id === id) return;
  prepareRoom(id);
  if (interior) leaveRoom(false);
  if (player.seated) toggleSeat();
  clearInputs();
  cancelJourney();
  restingCat = null;
  const path = findJourney(destination);
  if (!path) return;
  journey = {
    id, path,
    cat: { x: player.x, y: player.y, dx: 0, dy: 1, index: 0, distance: 0, moving: false },
    runner: { index: 0, distance: 0 }
  };
  updateDestinations();
  map.focus({ preventScroll: true });
}

function advanceRoute(actor, cursor, path, budget) {
  let advanced = 0;
  while (cursor.index < path.length && budget > 0) {
    const next = path[cursor.index];
    const dx = next.x - actor.x, dy = next.y - actor.y;
    const gap = Math.hypot(dx, dy);
    if (gap > 0.05) {
      actor.dx = dx;
      actor.dy = dy;
      const step = Math.min(budget, gap);
      actor.x += dx * step / gap;
      actor.y += dy * step / gap;
      advanced += step;
      budget -= step;
    }
    if (gap <= 0.05 || Math.hypot(next.x - actor.x, next.y - actor.y) <= 0.05) {
      actor.x = next.x;
      actor.y = next.y;
      cursor.index += 1;
    }
  }
  cursor.distance += advanced;
  return advanced;
}

function followJourney(dt) {
  const { cat, runner, path } = journey;
  const leadAllowance = Math.max(0, runner.distance + 118 - cat.distance);
  cat.moving = advanceRoute(cat, cat, path, Math.min(650 * dt, leadAllowance)) > 0;
  const catAtDoor = cat.index === path.length;
  const followingRoom = Math.max(0, cat.distance - runner.distance - (catAtDoor ? 0 : 62));
  if (advanceRoute(player, runner, path, Math.min(490 * dt, followingRoom + (catAtDoor ? 0.1 : 0)))) {
    player.walk += dt;
    if (Math.abs(player.dx) > Math.abs(player.dy)) player.facing = Math.sign(player.dx);
  } else player.walk = 0;
  if (catAtDoor) {
    cat.dx = player.x - cat.x;
    cat.dy = player.y - cat.y;
    cat.moving = false;
  }
  if (runner.index === path.length) {
    const id=journey.id;
    cancelJourney();
    enterRoom(id);
  }
}

for (const button of destinationButtons) {
  button.addEventListener("click", () => startJourney(button.dataset.travel));
}
