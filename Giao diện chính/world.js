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
const routeAliases = { "layout-1": "", "layout-2": "about", "layout-3": "projects", "layout-4": "work", "layout-5": "skills", "layout-6": "certificates", "layout-7": "contact" };
const worldWidth = 1536, worldHeight = 1024;
const terrain = loadImage("rooms/pixel/wisteria.webp");
let terrainReady = false;
const avatar = loadImage("rpg_map_layers/village/assets/player.png");
const paths = {
  about: [[412,342],[400,310],[356,272]],
  projects: [[751,287],[793,231],[805,196]],
  work: [[1141,361],[1214,299],[1283,262]],
  skills: [[459,699],[254,864]],
  certificates: [[1045,696],[1080,767],[1145,798],[1217,759]],
  contact: [[745,757],[745,564]],
  tea: [[786,231],[640,233]]
};

const landmarks = Object.entries(paths).filter(([id]) => id !== "tea").map(([id, path]) => {
  const [x,y] = path.at(-1);
  return {id,x,y,radius:66,marker:createMarker(id)};
});
const player = { x: 745, y: 757, facing: 1, dx: 0, dy: -1, walk: 0, seated: false };
const teaSeat = { x: 640, y: 233, radius: 54, id: "tea", marker: document.createElement("button") };
teaSeat.marker.className = "marker tea-marker";
teaSeat.marker.type = "button";
teaSeat.marker.textContent = "Tea";
teaSeat.marker.hidden = true;
teaSeat.marker.addEventListener("click", () => {
  if (player.seated || Math.hypot(player.x - teaSeat.x, player.y - teaSeat.y) <= teaSeat.radius) toggleSeat();
  else status.textContent = "Walk over to the tea table by the guild.";
});
markers.append(teaSeat.marker);
const pen={id:"sheep",x:467,y:315,radius:75,marker:document.createElement("button")};
pen.marker.type="button";
pen.marker.className="feed-sheep";
pen.marker.hidden=true;
pen.marker.textContent="Feed sheep";
pen.marker.onclick=feedSheep;
markers.append(pen.marker);
const mapPoints = [...landmarks, teaSeat,pen];
let standingPosition;
const camera = { x: 0, y: 0, width: worldWidth / 2, height: worldHeight };
let frameTime, region, activeDestination, returnDoor;
function crossThreshold(){
  for(const door of landmarks){
    const gap=Math.hypot(player.x-door.x,player.y-door.y);
    if(returnDoor===door.id){
      if(gap>41)returnDoor=null;
      else continue;
    }
    if(gap<=(door.id==='certificates'?40:30)){ enterRoom(door.id); return; }
  }
}

function loadImage(path) {
  const image = new Image();
  image.src = path;
  return image;
}

function createMarker(id) {
  const button = document.createElement("button");
  button.className = "marker";
  button.type = "button";
  const plaque = document.createElement('span');
  plaque.textContent = destinationName[id];
  button.append(plaque);
  button.hidden = true;
  button.setAttribute("aria-label", "Enter " + destinationName[id]);
  button.dataset.door = id;
  if(id==="about")button.title="Home · Guildhall";
  if(id==="contact")button.title="Strategy HQ · Mystic Sanctuary · Creative Studio";
  button.addEventListener("click", () => enterRoom(id, { atDoor: true }));
  markers.append(button);
  return button;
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

// The circular path is projected into the same perspective as the island.
function canWalk(x,y) {
  // Use the same pixel grid as the route planner for edge collisions.
  x = Math.round(x);
  y = Math.round(y);
  const radius = Math.hypot((x-750)/451, (y-510)/(y>510?248:222));
  if (Math.abs(radius-1) <= .075) return true;
  return Object.values(paths).some(path => nearRoute(x,y,path,path===paths.certificates ? 32 : 19));
}

function resizeCamera() {
  const { clientWidth: width, clientHeight: height } = screen;
  if (!width || !height) return;
  const aspect = width / height;
  const wide = wideCamera.getAttribute("aria-pressed") === "true";
  const visibleHeight = wide ? 1024 : 630;
  camera.width = wide ? Math.min(1536,1024*aspect) : Math.min(visibleHeight*aspect,1150);
  camera.height = camera.width / aspect;
  const resolution = Math.min(1, 1600 / width, 1200 / height);
  map.width = Math.max(1, Math.round(width * resolution));
  map.height = Math.max(1, Math.round(height * resolution));
  canvas.imageSmoothingEnabled = false;
  positionCamera();
  if (interior?.id === "certificates") resizeGallery();
}

function positionCamera() {
  function follow(center, size, extent) {
    if (size >= extent) return (extent-size)/2;
    return Math.round(Math.min(extent-size,Math.max(0,center-size/2)));
  }
  camera.x = follow(player.x,camera.width,worldWidth);
  camera.y = follow(wideCamera.getAttribute("aria-pressed")==="true" && camera.height>=805 ? Math.max(489,Math.min(512,player.y-camera.height/2+110)) : player.y-65,camera.height,worldHeight);
}

function readRoute() {
  const hash = location.hash.slice(1);
  const id = routeAliases[hash] ?? hash;
  const target = roomForHash(id);
  if (waitForRoom(target,readRoute)) return;
  if (id === "work-book") {
    enterRoom("work", { deep:true });
    readChapter(0);
  } else if (id === "future") {
    enterRoom("work", { deep:true, future:true });
  } else if (id === "my-story" || id === "my-workflow") {
    enterRoom("about", { deep: true, exhibit: id === "my-story" ? "story" : "workflow" });
  } else if (trophies.some(t => t.id === id && t.award)) {
    enterRoom("certificates", { deep: true, exhibit: id });
  } else if (id === "work" && interior?.sky?.scene) {
    closeVista();
  } else if (ROOMS[id]) {
    if (interior?.id !== id) enterRoom(id, { deep: true });
  } else if (interior) leaveRoom(false);
}

dialog.addEventListener("close", () => {
  if (!dialog.open && location.hash === "#work-book") history.replaceState(history.state,"","#work");
  if (!dialog.open && interior?.upper && trophies.some(t => t.award && location.hash === "#" + t.id)) {
    history.replaceState(history.state, "", "#certificates");
  }
  if (!dialog.open) map.focus({ preventScroll: true });
});
window.addEventListener("hashchange", () => {
  if (terrainReady) readRoute();
});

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
  teaSeat.marker.textContent = player.seated ? "Stand up" : "Tea";
}

function interact() {
  if (dialog.open) return;
  if (interior) {
    interiorInteraction();
    return;
  }
  const point = player.seated ? teaSeat : nearestLandmark();
  if(point===pen) feedSheep();
  else if (point === teaSeat) toggleSeat();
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
  if (!terrainReady || loadingRoom || dialog.open || event.ctrlKey || event.metaKey || event.altKey) return;
  const direction = movementKeys[event.code] ?? event.key;
  if (arrowKeys.includes(direction)) {
    if(event.repeat && !keyboard.has(event.code || event.key))return;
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
  else if (event.code === "Escape" && interior?.sky?.scene) closeVista();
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
    teaSeat.marker.textContent = "Tea";
  }
  const distance = 265 * dt / Math.hypot(dx, dy);
  const steps = Math.max(1, Math.ceil(distance / 3));
  const oldX = player.x;
  const oldY = player.y;
  for (let i = 0; i < steps; i += 1) {
    const x = player.x + dx * distance / steps;
    const y = player.y + dy * distance / steps;
    if (canWalk(x,y)) {
      player.x=x;
      player.y=y;
      continue;
    }
    // Slide around a bend when the player holds a single arrow.
    const stride=distance/steps;
    const direction=Math.atan2(dy,dx);
    for (const offset of [0.4,-0.4,0.8,-0.8,1.15,-1.15,1.4,-1.4]) {
      const nx=player.x+Math.cos(direction+offset)*stride;
      const ny=player.y+Math.sin(direction+offset)*stride;
      if (canWalk(nx,ny)) { player.x=nx; player.y=ny; break; }
    }
  }
  if (dx) player.facing = Math.sign(dx);
  player.dx = dx;
  player.dy = dy;
  player.walk = oldX !== player.x || oldY !== player.y ? player.walk + dt : 0;
  crossThreshold();
}

function draw(time) {
  canvas.setTransform(1, 0, 0, 1, 0, 0);
  canvas.fillStyle = "#0b2630";
  canvas.fillRect(0, 0, map.width, map.height);
  const scaleX = map.width / camera.width;
  const scaleY = map.height / camera.height;
  canvas.setTransform(scaleX, 0, 0, scaleY, -camera.x * scaleX, -camera.y * scaleY);
  if (terrainReady) {
    if (camera.width > worldWidth) {
      canvas.save();
      canvas.globalAlpha=.35;
      canvas.scale(-1,1);
      canvas.drawImage(terrain,0,0,worldWidth,worldHeight);
      canvas.drawImage(terrain,-2*worldWidth,0,worldWidth,worldHeight);
      canvas.restore();
    }
    canvas.drawImage(valleyWeather.landscape(terrain), 0, 0, worldWidth, worldHeight);
    swimKoi(canvas,reducedMotion.matches?0:time/1000);
    drawWorldEffects(canvas, time, camera, worldWidth, worldHeight, !reducedMotion.matches);
    skyGate(canvas,reducedMotion.matches?0:time/1000);
    puddleParade(canvas,reducedMotion.matches?0:time/1000);
    drawGuideCat(canvas, time);
    valleyWeather.draw(canvas, reducedMotion.matches ? 0 : time/1000);
    drawFeeding(canvas,time);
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

const signPosition = {
  sheep:[466,244],about:[295,181],projects:[806,106],work:[1288,111],
  contact:[745,424],certificates:[1310,634],skills:[182,585]
};
function placeMarkers(near) {
  const navFloor = document.querySelector('.map-top').offsetHeight + (touchLayout.matches || screen.clientWidth<=680 ? 60 : 23);
  const scaleX = screen.clientWidth / camera.width;
  const scaleY = screen.clientHeight / camera.height;
  for (const point of mapPoints) {
    const [sx,sy]=signPosition[point.id] || [point.x-40,point.y-20];
    const x = Math.round((sx - camera.x) * scaleX);
    const raw = Math.round((sy - camera.y) * scaleY);
    const y = raw > 0 ? Math.max(navFloor,raw) : raw;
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
  if (journey) return "Follow the cat · " + destinationName[journey.id];
  if(near===pen)return 'E · Feed the sheep';
  if (near === teaSeat) return player.seated ? "E or arrow keys · Stand up" : "E · Sit for tea";
  if (near) return destinationName[near.id] || "Tea table";
  return "Follow a path to enter, or pick a destination.";
}

function frame(time) {
  const dt = Math.min(0.05, (time - (frameTime ?? time)) / 1000);
  frameTime = time;
  if (!loadingRoom) updatePlayer(dt);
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
  if (!region) {
    region = "island";
    regionName.textContent = "Valley Village";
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
new ResizeObserver(([entry])=>document.body.style.setProperty("--nav-height",Math.ceil(entry.target.offsetHeight+6)+"px")).observe(document.querySelector(".map-top"));
touchLayout.addEventListener("change", resizeCamera);
document.querySelector("#room-back").addEventListener("click", () => leaveRoom());
resizeCamera();
// The initial meter only waits for visible layers. Prepare other rooms in the
// background, reusing the same decodes if the player reaches a door early.
const bootTemplate=document.getElementById("boot").cloneNode(true);
const layerLoads=new Map(), roomLoads=new Map();
let loadingRoom=null;

function roomForHash(id){
  if(id==="work-book" || id==="future")return "work";
  if(id==="my-story" || id==="my-workflow")return "about";
  return id;
}
async function decodeLayer(img){
  if(!img.src)img.src=img.dataset.src;
  try { await img.decode(); }
  catch (error) {
    if (!/^https?:/.test(img.src)) throw error;
    const retry=new URL(img.src);
    retry.searchParams.set("retry",Date.now());
    img.src=retry.href;
    await img.decode();
  }
}
function prepareRoom(id){
  if(!Object.hasOwn(ROOMS,id))return;
  if(roomLoads.has(id))return roomLoads.get(id);
  const art=id==="work" ? ["sky","islands","offices","chapters","rest","seoul"].map(skyImage)
    : id==="about" ? [roomImages.orchard,loadImage("rooms/pixel/school.webp"),skyImage("chapters")]
    : id==="contact" ? [roomImages.crossroads] : [];
  if(!art.length)return;
  const layers=art.map(img=>{
    if(!layerLoads.has(img))layerLoads.set(img,decodeLayer(img));
    return layerLoads.get(img);
  });
  const state={layers,ready:false};
  Promise.all(layers).then(()=>{state.ready=true;},()=>{ /* Report on entry. */ });
  roomLoads.set(id,state);
  return state;
}
async function showProgress(boot,pending,name){
  const meter=boot.querySelector("progress"), message=boot.querySelector("strong");
  let loaded=0;
  message.textContent="Loading "+name+" · 0%";
  const results=await Promise.allSettled(pending.map(async ready=>{
    await ready;
    meter.value=Math.floor(100*++loaded/pending.length);
    message.textContent="Loading "+name+" · "+meter.value+"%";
  }));
  if(results.some(item=>item.status==="rejected")){
    message.textContent="A layer could not load. Check your connection.";
    boot.querySelector("button").hidden=false;
    return false;
  }
  return true;
}
function waitForRoom(id,enter){
  if(loadingRoom){
    loadingRoom.remove();
    loadingRoom=null;
  }
  const state=prepareRoom(id);
  if(!state || state.ready)return false;
  clearInputs();
  const boot=loadingRoom=bootTemplate.cloneNode(true);
  document.body.prepend(boot);
  showProgress(boot,state.layers,ROOMS[id].name).then(ok=>{
    if(!ok || boot!==loadingRoom)return;
    loadingRoom=null;
    boot.remove();
    enter();
  });
  return true;
}
document.addEventListener("DOMContentLoaded", async () => {
  const boot=document.getElementById("boot");
  const art=[terrain,avatar,explorerSheets,relicBooks,furnitureSheets,...Object.values(roomImages).filter(img=>img.src)];
  const hash=location.hash.slice(1);
  const initial=prepareRoom(roomForHash(routeAliases[hash]??hash));
  const pending=[document.fonts.load("14px Bungee"),...art.map(decodeLayer),...(initial?.layers??[])];
  if(!await showProgress(boot,pending,"the valley"))return;
  terrainReady=true;
  boot.classList.add("ready");
  // Keep the final 100% visible while the first frame is painted.
  readRoute();
  requestAnimationFrame(frame);
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  if(!reducedMotion.matches)await boot.animate([{opacity:1},{opacity:1,offset:.45},{opacity:0}],{duration:380}).finished;
  boot.remove();
  for(const id of ["about","contact","work"])prepareRoom(id);
}, {once:true});
