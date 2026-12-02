const map = document.querySelector("#map");
const screen = map.parentElement;
const canvas = map.getContext("2d", { alpha: false });
const markers = document.querySelector("#markers");
const status = document.querySelector("#map-status");
const regionName = document.querySelector("#zone-name");
const dialog = document.querySelector("#portfolio-dialog");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const wideCamera = document.querySelector("#wide-camera");
const touchLayout = matchMedia("(pointer: coarse)");
const movementKeys = { KeyA: "ArrowLeft", KeyD: "ArrowRight", KeyW: "ArrowUp", KeyS: "ArrowDown" };
const arrowKeys = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];
const keyboard = new Map();
const touches = new Map();
const titles = { village: "Làng Khởi Đầu", trail: "Đường nối", adventure: "Đường Phiêu Lưu" };
const entries = { about: "about", project: "projects", work: "work", skill: "skills", cer: "certificates", contact: "contact" };
const routeAliases = { "layout-1": "", "layout-2": "about", "layout-3": "projects", "layout-4": "work", "layout-5": "skills", "layout-6": "certificates", "layout-7": "contact" };
const trailStart = WORLD.village.width;
const trailWidth = 128;
const adventureStart = trailStart + trailWidth;
const worldWidth = adventureStart + WORLD.adventure.width;
const worldHeight = WORLD.village.height;
const adventureRoad = [
  [0, 537, 579], [75, 535, 575], [115, 536, 575], [185, 533, 579],
  [225, 531, 578], [260, 525, 571], [300, 516, 557], [335, 495, 533],
  [370, 486, 523], [418, 476, 514], [458, 467, 504], [500, 464, 498], [556, 451, 498],
  [610, 450, 490], [700, 453, 491], [820, 450, 497], [900, 452, 501],
  [950, 455, 511], [980, 465, 515], [1020, 472, 522], [1060, 484, 535],
  [1100, 493, 541], [1180, 494, 535], [1260, 491, 536], [1300, 474, 518], [1340, 462, 512], [1390, 474, 515]
];
const teaApproach = [[728, 532], [716, 502], [698, 475], [701, 447], [730, 445], [809, 445], [809, 428]];
const galleryApproach = [[1025, 730], [980, 737], [948, 750], [926, 761], [859, 757], [811, 757], [738, 766], [638, 769]];
const postApproach = [[1025, 731], [1051, 738], [1086, 757], [1136, 774], [1210, 774], [1268, 769], [1319, 765]];
const roomDoors = { about: [490, 648], cer: [638, 769], contact: [1319, 765] };
const aboutApproach = [[760, 628], [746, 669], [710, 695], [673, 719], [640, 729], [606, 739], [541, 741], [506, 710], [490, 648]];
const eastJunction = [[1070, 464], [1069, 506], [1030, 547], [1006, 615], [998, 685], [1025, 731]];
const areas = Object.entries(WORLD).map(([id, info]) => ({
  id,
  info,
  offset: id === "village" ? 0 : adventureStart,
  mask: atob(info.walkData),
  image: loadImage("rpg_map_layers/" + id + "/assets/scene.png")
}));
const trail = loadImage("rpg_map_layers/trail.png");
const trailRepairs = loadImage("rpg_map_layers/terrain-polish.png");
const terrain = document.createElement("canvas");
terrain.width = worldWidth / 2;
terrain.height = Math.floor(worldHeight / 2);
const terrainContext = terrain.getContext("2d", { alpha: false });
terrainContext.imageSmoothingEnabled = false;
let terrainReady = false;
Promise.all([...areas.map(({ image }) => image), trail, trailRepairs].map((image) => image.decode())).then(() => {
  for (const { image, offset } of areas) terrainContext.drawImage(image, offset / 2, 0);
  terrainContext.drawImage(trail, trailStart / 2, 0);
  terrainContext.drawImage(trailRepairs, 0, 0);
  if (effectWaterMask.naturalWidth) tintWaterBase(terrainContext);
  else effectWaterMask.addEventListener("load", () => tintWaterBase(terrainContext), { once: true });
  terrainReady = true;
}).catch(() => {
  status.textContent = "Không tải được địa hình. Hãy mở lại bản đồ.";
});
const avatar = loadImage("rpg_map_layers/village/assets/player.png");
const landmarks = areas.flatMap(({ info, offset }) => info.hotspots.map((point) => ({
  id: entries[point.id],
  x: (roomDoors[point.id]?.[0] ?? point.position[0]) + offset,
  y: roomDoors[point.id]?.[1] ?? point.position[1],
  radius: point.radius,
  marker: createMarker(entries[point.id])
})));
const player = { x: WORLD.village.spawn[0], y: WORLD.village.spawn[1], facing: 1, dx: 0, dy: 1, walk: 0, seated: false };
const teaSeat = { x: 809, y: 433, radius: 76, id: "tea", marker: document.createElement("button") };
teaSeat.marker.className = "marker tea-marker";
teaSeat.marker.type = "button";
teaSeat.marker.textContent = "Bàn trà";
teaSeat.marker.hidden = true;
teaSeat.marker.addEventListener("click", () => {
  if (player.seated || Math.hypot(player.x - teaSeat.x, player.y - teaSeat.y) <= teaSeat.radius) toggleSeat();
  else status.textContent = "Đi đến gần bàn trà ở sân My Project.";
});
markers.append(teaSeat.marker);
const mapPoints = [...landmarks, teaSeat];
let standingPosition;
const camera = { x: 0, y: 0, width: worldWidth / 2, height: worldHeight };
let frameTime, region, activeDestination;

function loadImage(path) {
  const image = new Image();
  image.src = path;
  return image;
}

function createMarker(id) {
  const button = document.createElement("button");
  button.className = "marker";
  button.type = "button";
  button.textContent = "✦";
  button.hidden = true;
  button.setAttribute("aria-label", "Vào " + destinationName[id]);
  button.dataset.door = id;
  button.addEventListener("click", () => enterRoom(id, { atDoor: true }));
  markers.append(button);
  return button;
}

function roadBounds(x) {
  if (x >= trailStart && x < adventureStart) {
    const portion = (x - trailStart) / trailWidth;
    const y = WORLD.village.portal[1] + (WORLD.adventure.portal[1] - WORLD.village.portal[1]) * portion;
    const halfWidth = 22 - portion * 2;
    return [y - halfWidth, y + halfWidth];
  }
  const localX = x - adventureStart;
  if (localX < 0 || localX > adventureRoad.at(-1)[0]) return null;
  const next = adventureRoad.findIndex(([end]) => localX <= end);
  if (next <= 0) return adventureRoad[0].slice(1);
  const [left, top, bottom] = adventureRoad[next - 1];
  const [right, nextTop, nextBottom] = adventureRoad[next];
  const portion = (localX - left) / (right - left);
  return [top + (nextTop - top) * portion, bottom + (nextBottom - bottom) * portion];
}

const terraceLane = [...galleryApproach].reverse().concat(postApproach.slice(1));
const homeLane = [...aboutApproach].reverse();

function walkingLane(x, y) {
  const localX = x - adventureStart;
  const terrace = y >= 701 && y <= 805 && localX >= 638 && localX <= 1319;
  const home = x >= 490 && x <= 753 && y >= 651 && y <= 757;
  if (!terrace && !home) return roadBounds(x);
  const points = terrace ? terraceLane : homeLane;
  const position = terrace ? localX : x;
  const index = Math.max(1, points.findIndex(([px]) => px >= position));
  const [ax, ay] = points[index - 1], [bx, by] = points[index];
  const center = ay + (by - ay) * (position - ax) / (bx - ax);
  return [center - 13, center + 13];
}

function nearRoute(x, y, route, radius) {
  for (let i = 1; i < route.length; i += 1) {
    const [ax, ay] = route[i - 1];
    const [bx, by] = route[i];
    const dx = bx - ax, dy = by - ay;
    const offset = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    if (Math.hypot(x - ax - offset * dx, y - ay - offset * dy) <= radius) return true;
  }
  return false;
}

function canWalk(worldX, worldY) {
  const x = Math.round(worldX);
  const y = Math.round(worldY);
  if (x < 0 || y < 0 || x >= worldWidth || y >= worldHeight) return false;
  if (x >= trailStart && x < adventureStart) {
    const progress = (x - trailStart) / trailWidth;
    const center = WORLD.village.portal[1] + (WORLD.adventure.portal[1] - WORLD.village.portal[1]) * progress;
    return Math.abs(y - center) <= 22 - 2 * progress;
  }
  const area = x < trailStart ? areas[0] : areas[1];
  const localX = x - area.offset;
  const index = y * area.info.width + localX;
  const onMask = Boolean(area.mask.charCodeAt(index >> 3) & (128 >> (index & 7)));
  if (area.id === "village") {
    if (x >= 1490 && y < 584) return false;
    if (x >= 684 && x <= 857 && y >= 742) return false;
    if (x >= 467 && x <= 785 && y >= 624 && y <= 758 && nearRoute(x, y, aboutApproach, 18)) return true;
    if (x >= 680 && x <= 832 && y >= 410 && y <= 550 && nearRoute(x, y, teaApproach, 23)) return true;
    if (x >= 594 && x <= 692 && y >= 482 && y <= 553) return false;
    return onMask;
  }
  if ((localX <= 140 && y < 517) || (localX >= 947 && localX <= 1100 && y >= 752 && !nearRoute(localX, y, galleryApproach, 16) && !nearRoute(localX, y, postApproach, 16))) return false;
  if (localX > 556 && localX <= 1390) {
    const [top, bottom] = roadBounds(x);
    if (y >= top && y <= bottom) return true;
  }
  if (localX >= 960 && localX <= 1115 && y >= 465 && y <= 748 && nearRoute(localX, y, eastJunction, 20)) return true;
  if (localX >= 600 && localX <= 1350 && y >= 710 && y <= 797 &&
      (nearRoute(localX, y, galleryApproach, 16) || nearRoute(localX, y, postApproach, 16))) return true;
  if (localX > 556 || y < 450 || y > 594 || (localX < 68 && y < 530)) return onMask;
  const workSteps = localX >= 399 && localX <= 511 && y <= 477 && onMask;
  const [top, bottom] = roadBounds(x);
  const linksToRestOfMap = localX >= 510 && onMask;
  return workSteps || linksToRestOfMap || (localX < 68 && y <= 541 && onMask) || (y >= top && y <= bottom);
}

function resizeCamera() {
  const { clientWidth: width, clientHeight: height } = screen;
  if (!width || !height) return;
  const aspect = width / height;
  const normal = aspect < 1.32 || touchLayout.matches
    ? Math.min(worldWidth / 2, Math.max(475, 895 * aspect))
    : worldWidth / 2;
  const isWide = wideCamera.getAttribute("aria-pressed") === "true";
  camera.width = Math.min(worldWidth, worldHeight * aspect, normal * (isWide ? 1.16 : 0.88));
  camera.height = camera.width / aspect;
  const resolution = Math.min(1, 980 / width, 960 / height);
  map.width = Math.max(1, Math.round(width * resolution));
  map.height = Math.max(1, Math.round(height * resolution));
  canvas.imageSmoothingEnabled = false;
  positionCamera();
}

function positionCamera() {
  const projectWeight = Math.max(0, 1 - Math.hypot((player.x - 1008) / 338, (player.y - 501) / 235));
  const focusY = player.y - 148 * projectWeight;
  const focusX = player.x + (1010 - player.x) * projectWeight * 0.24;
  camera.x = Math.round(Math.min(worldWidth - camera.width, Math.max(0, focusX - camera.width / 2)));
  camera.y = camera.height >= worldHeight
    ? Math.round((worldHeight - camera.height) / 2)
    : Math.round(Math.min(worldHeight - camera.height, Math.max(0, focusY - camera.height / 2)));
}

function readRoute() {
  const hash = location.hash.slice(1);
  const id = routeAliases[hash] ?? hash;
  if (id === "my-story" || id === "my-workflow") {
    enterRoom("about", { deep: true, exhibit: id === "my-story" ? "story" : "workflow" });
  } else if (ROOMS[id]) {
    if (interior?.id !== id) enterRoom(id, { deep: true });
  } else if (interior) leaveRoom(false);
}

dialog.addEventListener("close", () => {
  if (!dialog.open) map.focus({ preventScroll: true });
});
window.addEventListener("hashchange", readRoute);

function nearestLandmark() {
  let nearest = null;
  let minDistance = Infinity;
  for (const point of mapPoints) {
    const distance = Math.hypot(player.x - point.x, player.y - point.y);
    if (distance <= point.radius && distance < minDistance) {
      nearest = point;
      minDistance = distance;
    }
  }
  return nearest;
}

function toggleSeat() {
  clearInputs();
  if (player.seated) {
    player.x = standingPosition.x;
    player.y = standingPosition.y;
    player.seated = false;
  } else {
    standingPosition = { x: player.x, y: player.y };
    player.x = teaSeat.x;
    player.y = teaSeat.y;
    player.facing = -1;
    player.walk = 0;
    player.seated = true;
  }
  teaSeat.marker.textContent = player.seated ? "Đứng dậy" : "Bàn trà";
}

function interact() {
  if (dialog.open) return;
  if (interior) {
    interiorInteraction();
    return;
  }
  const point = player.seated ? teaSeat : nearestLandmark();
  if (point === teaSeat) toggleSeat();
  else if (point) enterRoom(point.id);
}

function clearInputs() {
  keyboard.clear();
  touches.clear();
}

function held(key) {
  for (const direction of keyboard.values()) if (direction === key) return true;
  for (const direction of touches.values()) if (direction === key) return true;
  return false;
}

window.addEventListener("keydown", (event) => {
  if (dialog.open || event.ctrlKey || event.metaKey || event.altKey) return;
  const direction = movementKeys[event.code] ?? event.key;
  if (arrowKeys.includes(direction)) {
    event.preventDefault();
    cancelJourney();
    keyboard.set(event.code || event.key, direction);
    return;
  }
  if (event.repeat) return;
  if (event.code === "KeyJ") {
    event.preventDefault();
    openJournal();
  } else if (event.code === "KeyM") toggleSound();
  else if (event.code === "Escape" && interior) leaveRoom();
  else if (event.code === "KeyE" || (event.code === "Enter" && event.target === map)) {
    event.preventDefault();
    interact();
  }
});
window.addEventListener("keyup", (event) => keyboard.delete(event.code || event.key));
window.addEventListener("blur", clearInputs);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) clearInputs();
});
for (const control of document.querySelectorAll("[data-key]")) {
  control.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    control.setPointerCapture(event.pointerId);
    cancelJourney();
    touches.set(event.pointerId, control.dataset.key);
  });
  for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) {
    control.addEventListener(event, (gesture) => touches.delete(gesture.pointerId));
  }
}
document.querySelector("#interact").addEventListener("click", interact);

function updatePlayer(dt) {
  const dx = Number(held("ArrowRight")) - Number(held("ArrowLeft"));
  const dy = Number(held("ArrowDown")) - Number(held("ArrowUp"));
  if (interior) {
    if (!dialog.open) moveInRoom(dx, dy, dt);
    return;
  }
  if (journey && !dialog.open && !dx && !dy) {
    followJourney(dt);
    return;
  }
  if (!(dx || dy) || dialog.open) {
    player.walk = 0;
    return;
  }
  if (player.seated) {
    player.x = standingPosition.x;
    player.y = standingPosition.y;
    player.seated = false;
    teaSeat.marker.textContent = "Bàn trà";
  }
  const distance = 265 * dt / Math.hypot(dx, dy);
  const steps = Math.max(1, Math.ceil(distance / 3));
  const oldX = player.x;
  const oldY = player.y;
  for (let i = 0; i < steps; i += 1) {
    const x = player.x + dx * distance / steps;
    const y = player.y + dy * distance / steps;
    const bounds = dx && !dy ? walkingLane(Math.round(x), player.y) : null;
    const crossing = bounds && x >= trailStart && x < adventureStart && player.y >= 536;
    const guidedLane = bounds && (x >= adventureStart + 545 || player.y >= 651) && player.y >= bounds[0] - 20 && player.y <= bounds[1] + 23;
    const centered = (!crossing && !guidedLane) || (player.y >= bounds[0] + 1 && player.y <= bounds[1] - 1);
    if (dx && centered && canWalk(x, player.y)) player.x = x;
    else if (bounds) {
      const [top, bottom] = bounds;
      const target = Math.max(top + 1, Math.min(bottom - 1, player.y));
      if (Math.abs(target - player.y) <= (crossing || guidedLane ? 31 : 12)) {
        const rise = Math.max(-3, Math.min(3, target - player.y));
        if (canWalk(x, player.y + rise)) {
          player.y += rise;
          player.x = x;
        } else if (canWalk(player.x, player.y + rise)) player.y += rise;
      }
    }
    if (dy && canWalk(player.x, y)) player.y = y;
    else if (dy && !dx) {
      const side = [-2, 2, -4, 4, -6, 6, -8, 8].find((offset) => canWalk(player.x + offset, y));
      if (side) {
        const laneX = player.x + Math.sign(side) * Math.min(2, Math.abs(side));
        if (canWalk(laneX, y)) {
          player.x = laneX;
          player.y = y;
        } else if (canWalk(laneX, player.y)) player.x = laneX;
      }
    }
  }
  if (dx) player.facing = Math.sign(dx);
  player.dx = dx;
  player.dy = dy;
  player.walk = oldX !== player.x || oldY !== player.y ? player.walk + dt : 0;
}

function draw(time) {
  canvas.setTransform(1, 0, 0, 1, 0, 0);
  canvas.fillStyle = "#0b2630";
  canvas.fillRect(0, 0, map.width, map.height);
  const scaleX = map.width / camera.width;
  const scaleY = map.height / camera.height;
  canvas.setTransform(scaleX, 0, 0, scaleY, -camera.x * scaleX, -camera.y * scaleY);
  if (terrainReady) {
    canvas.drawImage(terrain, 0, 0, worldWidth, worldHeight);
    drawWorldEffects(canvas, time, camera, worldWidth, worldHeight, !reducedMotion.matches);
    drawGuideCat(canvas, time);
  }
  const x = Math.round(player.x);
  const y = Math.round(player.y);
  canvas.fillStyle = "#151b2494";
  canvas.fillRect(x - 15, y - 3, 30, 6);
  canvas.fillRect(x - 11, y - 5, 22, 10);
  if (!player.seated && explorerFrame(canvas, x, y, 66, 95, player.dx, player.dy, player.walk, time)) return;
  if (!avatar.naturalWidth) return;
  const bounce = player.walk && !reducedMotion.matches ? Math.floor(player.walk * 12) % 2 * 2 : 0;
  canvas.save();
  canvas.translate(x, y - bounce);
  canvas.scale(player.facing, 1);
  if (player.seated) {
    const torso = avatar.height - 23;
    canvas.drawImage(avatar, 0, 0, avatar.width, torso, -Math.round(avatar.width / 2), 2 - torso, avatar.width, torso);
    canvas.fillStyle = "#2b2530";
    canvas.fillRect(-9, -1, 26, 7);
    canvas.fillRect(10, 5, 11, 5);
    canvas.fillStyle = "#756554";
    canvas.fillRect(10, 5, 8, 2);
  } else canvas.drawImage(avatar, -Math.round(avatar.width / 2), 5 - avatar.height);
  canvas.restore();
}

function placeMarkers(near) {
  const scaleX = screen.clientWidth / camera.width;
  const scaleY = screen.clientHeight / camera.height;
  for (const point of mapPoints) {
    const x = Math.round((point.x - camera.x) * scaleX) + (point === teaSeat ? 43 : 0);
    const y = Math.round((point.y - camera.y) * scaleY) + (point === teaSeat ? 9 : 0);
    const visible = x >= 18 && x <= screen.clientWidth - 18 && y >= 18 && y <= screen.clientHeight - 18;
    point.marker.hidden = !visible;
    if (visible) {
      point.marker.style.transform = "translate(" + x + "px," + y + "px) translate(-50%,-50%)";
      point.marker.classList.toggle("near", point === near);
      point.marker.classList.toggle("pinned", point.id === journey?.id);
    }
  }
}

function overworldPrompt(near) {
  if (journey) return "Đi theo mèo · " + destinationName[journey.id];
  if (near === teaSeat) return player.seated ? "E hoặc phím mũi tên · Đứng dậy" : "E · Ngồi uống trà";
  if (near) return "E · Vào " + ROOMS[near.id].name;
  return "Đi theo lối mòn. Đến gần cửa rồi nhấn E.";
}

function frame(time) {
  const dt = Math.min(0.05, (time - (frameTime ?? time)) / 1000);
  frameTime = time;
  updatePlayer(dt);
  if (interior) {
    renderRoom(time);
    requestAnimationFrame(frame);
    return;
  }
  positionCamera();
  const near = nearestLandmark();
  if (activeDestination !== near?.id) {
    activeDestination = near?.id;
    updateDestinations();
  }
  const nextRegion = player.x < trailStart ? "village" : player.x < adventureStart ? "trail" : "adventure";
  if (nextRegion !== region) {
    region = nextRegion;
    regionName.textContent = titles[region];
  }
  const prompt = overworldPrompt(near);
  if (terrainReady && status.textContent !== prompt) status.textContent = prompt;
  draw(time);
  placeMarkers(near);
  requestAnimationFrame(frame);
}

wideCamera.addEventListener("click", () => {
  const wide = wideCamera.getAttribute("aria-pressed") === "true";
  wideCamera.setAttribute("aria-pressed", String(!wide));
  resizeCamera();
  map.focus({ preventScroll: true });
});

new ResizeObserver(resizeCamera).observe(screen);
touchLayout.addEventListener("change", resizeCamera);
document.querySelector("#room-back").addEventListener("click", () => leaveRoom());
resizeCamera();
document.addEventListener("DOMContentLoaded", () => {
  readRoute();
  requestAnimationFrame(frame);
}, { once: true });
