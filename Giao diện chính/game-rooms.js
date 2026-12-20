const ROOM_WIDTH = 384;
const ROOM_HEIGHT = 256;
const ROOM_EXIT = { x: 192, y: 238 };
const ROOMS = {
  about: {
    name:"Home & Guildhall", asset:"orchard",props:districts.about.stops.map(([id])=>({id}))
  },
  projects: {
    name: "Quest Guild", asset: "guild", color: "#201725", floor: 119,
    props: [
      { id: "repositories" },
      { id: "group", x: 70, y: 153, shape: "papers" },
      { id: "personal", x: 157, y: 146, shape: "case" },
      { id: "media", x: 232, y: 146, shape: "radio" },
      { id: "sites", x: 311, y: 153, shape: "map" },
      { id: "analysis", x: 291, y: 201, shape: "crystal" }
    ]
  },
  work: {
    name: "Sky Journey", props: skyStops
  },
  skills: {
    name: "Skill Shrine", asset: "skills", color: "#151027", floor: 120,
    props: [
      { id: "systems", x: 90, y: 153, shape: "crystal" },
      { id: "creator", x: 192, y: 146, shape: "radio" },
      { id: "leader", x: 291, y: 153, shape: "compass" }
    ]
  },
  certificates: {
    name: "Trophy Hall", asset: "gallery", color: "#201421",
    props: trophies
  },
  contact: {
    name: "Contact Square", asset:"crossroads",props:districts.contact.stops.map(([id])=>({id}))
  }
};
const sealColors = {
  moon: ["#55528e", "#a0b9ff", "#e1e5ff"],
  sun: ["#ac6030", "#f8b863", "#ffed9d"],
  rose: ["#8e425f", "#e789a1", "#ffe0bd"],
  teal: ["#286b6d", "#78c8b7", "#c1fff0"]
};
const roomImages = Object.fromEntries(Object.values(ROOMS).filter(room => room.asset).map(({ asset }) => {
  const img = new Image();
  if (["orchard","crossroads"].includes(asset)) img.dataset.src="rooms/pixel/"+asset+".webp";
  else img.src="rooms/"+asset+".png";
  return [asset, img];
}));
const relicBooks = new Image();
relicBooks.src = "rooms/relic-books.png";
const explorerSheets = new Image();
explorerSheets.src = "rooms/explorer-sheet.png";
const furnitureSheets = new Image();
furnitureSheets.src = "rooms/furniture-sheet.png";
const furnitureSlots = { book: 0, case: 1, radio: 2, map: 3, crystal: 4, frame: 5, papers: 6, compass: 7 };
const interiorMarkers = document.querySelector("#interior-markers");
let interior = null;

function enterRoom(id, options = {}) {
  const room = ROOMS[id];
  if (!room) return;
  if (waitForRoom(id, () => enterRoom(id,options))) return;
  if (interior?.sky) exitSky();
  if (dialog.open && !options.exhibit) dialog.close();
  cancelJourney();
  restingCat = null;
  if (player.seated) toggleSeat();
  if (options.deep || options.atDoor) {
    const door = landmarks.find((point) => point.id === id);
    if (door) {
      for (const [x, y] of [[door.x, door.y], [door.x, door.y + 15], [door.x + 20, door.y], [door.x - 20, door.y], [door.x, door.y + 36]]) {
        if (!canWalk(x, y)) continue;
        player.x = x;
        player.y = y;
        break;
      }
    }
  }
  clearInputs();
  interior = {
    id, room, actor: { x: 192, y: 213, dx: 0, dy: -1, step: 0 },
    props: (id==="skills" || id==="projects" || districts[id] || id === "certificates" || id === "work" ? [] : room.props).map((prop) => ({ ...prop, marker: document.createElement("button") }))
  };
  markDiscovery("rooms", id);
  for (const point of mapPoints) point.marker.hidden = true;
  interiorMarkers.replaceChildren();
  for (const prop of interior.props) {
    prop.marker.type = "button";
    prop.marker.className = "relic-marker";
    prop.marker.textContent = EXHIBITS[prop.id].title;
    prop.marker.setAttribute("aria-label", EXHIBITS[prop.id].title);
    prop.marker.addEventListener("click", () => {
      if (interior?.id === id) openExhibit(prop.id);
    });
    interiorMarkers.append(prop.marker);
  }
  roomBack.hidden = false;
  document.body.dataset.room = id;
  regionName.textContent = room.name;
  if(id==="projects")enterGuild();
  if(id==="skills")enterShrine();
  if (districts[id]) enterDistrict();
  if (id === "work") enterSky(options.future);
  if (id === "certificates") displayGallery(trophies.some(t => t.id === options.exhibit && t.award));
  updateDestinations();
  status.textContent = interior.sky ? "Use arrows to walk and E to explore." : "Choose an item or approach it and press E.";
  if (!options.deep) {
    // Keep one valley entry below the current room, even after several Exit clicks.
    const method = history.state?.roomSlot ? "replaceState" : "pushState";
    history[method]({roomSlot:true}, "", "#" + id);
  }
  if(id==="work" && !options.deep) warpClouds(); else playThreshold();
  resizeCamera();
  chime("door");
  map.focus({ preventScroll: true });
  if (options.exhibit && EXHIBITS[options.exhibit]) openExhibit(options.exhibit);
}

function leaveRoom(animate = true) {
  if (!interior) return;
  returnDoor=interior.id;
  if (interior.id === "work") exitSky();
  interiorMarkers.removeAttribute("style");
  interior = null;
  interiorMarkers.replaceChildren();
  delete document.body.dataset.room;
  roomBack.hidden = true;
  region = undefined;
  activeDestination = undefined;
  updateDestinations();
  clearInputs();
  if (dialog.open) dialog.close();
  if (location.hash) history.replaceState(history.state, "", location.pathname + location.search);
  resizeCamera();
  if (animate) playThreshold();
  chime("leave");
  if (!dialog.open) map.focus({ preventScroll: true });
}

function playThreshold() {
  if (reducedMotion.matches) return;
  roomVeil.getAnimations().forEach((animation) => animation.cancel());
  roomVeil.animate([{ opacity: 0.96 }, { opacity: 0 }], { duration: 360, easing: "ease-out" });
}

function nearestRelic() {
  let chosen = null;
  let distance = Infinity;
  for (const prop of interior.props) {
    const next = Math.hypot(interior.actor.x - prop.x, interior.actor.y - prop.y - 6);
    if (next > 30 || next >= distance) continue;
    chosen = prop;
    distance = next;
  }
  return chosen;
}

function interiorInteraction() {
  if(interior.panel)return interior.panel.querySelector(".posting")?.click();
  if (interior.zone) return choosePath(Math.max(0,interior.current));
  if (interior.sky) return inspectSky();
  if (interior.id === "certificates" && atStairs()) return changeFloor();
  const prop = nearestRelic();
  if (prop) openExhibit(prop.id);
  else if (nearRoomExit()) leaveRoom();
}

function nearRoomExit() {
  return Math.abs(interior.actor.x - ROOM_EXIT.x) <= 26 && interior.actor.y >= 223;
}

function walkInside(x, y) {
  if (x < 29 || x > 355 || y < interior.room.floor || y > 241) return false;
  if ((x < 51 || x > 333) && y > 204) return false;
  return !interior.props.some((prop) => Math.abs(x - prop.x) < 18 && y > prop.y - 12 && y < prop.y + 4);
}

function moveInRoom(dx, dy, dt) {
  if(interior.panel)return navigatePanel(dx,dy);
  if (interior.zone) return walkDistrict(dx,dy,dt);
  if (interior.sky) return moveSky(dx || -dy,dt);
  if (interior.id === "certificates") return galleryMove(dx,dy,dt);
  const actor = interior.actor;
  if (!dx && !dy) {
    actor.step = 0;
    return;
  }
  const force = 102 * dt / Math.hypot(dx, dy);
  const x = actor.x + dx * force;
  const y = actor.y + dy * force;
  if (dy > 0 && y >= 240 && nearRoomExit()) {
    leaveRoom();
    return;
  }
  actor.step = 0;
  if (dx && walkInside(x, actor.y)) {
    actor.x = x;
    actor.step = 1;
  }
  if (dy && walkInside(actor.x, y)) {
    actor.y = y;
    actor.step = 1;
  }
  actor.dx = dx;
  actor.dy = dy;
}

function pixel(context, color, x, y, width, height) {
  context.fillStyle = color;
  context.fillRect(Math.round(x), Math.round(y), width, height);
}

function explorerFrame(context, x, y, width, height, dx, dy, walking, time) {
  if (!explorerSheets.naturalWidth) return false;
  const side = Math.abs(dx) > Math.abs(dy);
  const column = side ? (dx < 0 ? 3 : 1) : (dy < 0 ? 2 : 0);
  const stride = [1, 0, 2, 0];
  const frame = walking && !reducedMotion.matches ? stride[Math.floor(time / 100) % stride.length] : 0;
  context.drawImage(explorerSheets, column * 32, frame * 46, 32, 46, Math.round(x - width / 2), Math.round(y - height + 2), width, height);
  return true;
}

function drawHero(context, actor, time) {
  pixel(context, "#1a151988", actor.x - 12, actor.y - 2, 24, 5);
  if (explorerFrame(context, actor.x, actor.y, 31, 44, actor.dx, actor.dy, actor.step, time)) return;
  if (avatar.naturalWidth) context.drawImage(avatar, actor.x - 12, actor.y - 37, 24, 38);
}

function drawRelic(context, prop, time, highlighted) {
  const { x, y, shape } = prop;
  const [, middle, bright] = sealColors[EXHIBITS[prop.id].seal];
  const motion = reducedMotion.matches ? 0 : Math.round(Math.sin(time / 420 + x * 0.05) * 3);
  const slot = furnitureSlots[shape];
  const size = shape === "book" ? 55 : 58;
  const height = Math.round(size * 60 / 64);
  pixel(context, "#1f151c75", x - 22, y - 1, 44, 6);
  if (furnitureSheets.naturalWidth) {
    context.drawImage(furnitureSheets, slot % 4 * 64, Math.floor(slot / 4) * 60, 64, 60, Math.round(x - size / 2), y - height + 3, size, height);
  }
  if (shape === "book" && relicBooks.naturalWidth) {
    const index = prop.id === "story" ? 0 : 1;
    context.drawImage(relicBooks, index * 52, 0, 52, 44, x - 25, y - 72 + motion, 50, 43);
  }
  if (!expedition.found.has(prop.id)) {
    const twinkle = reducedMotion.matches ? 1 : Math.floor(time / 450 + x) % 4;
    const glowY = shape === "book" ? -63 : -50;
    pixel(context, middle, x - 7 + twinkle * 3, y + glowY - twinkle, 2, 2);
    pixel(context, bright, x + 19 - twinkle, y + glowY + 8 - twinkle * 2, 2, 2);
  }
  if (highlighted) {
    pixel(context, "#87ced4", x - 25, y + 6, 10, 2);
    pixel(context, "#87ced4", x + 16, y + 6, 10, 2);
  }
}

function renderRoom(time) {
  if(interior.panel)return drawPanel();
  if (interior.zone) return drawDistrict(time);
  if (interior.sky) return paintSky(time);
  if (interior.id === "certificates") return renderGallery(time);
  const { room, actor, props } = interior;
  const scale = Math.max(map.width / ROOM_WIDTH, map.height / ROOM_HEIGHT);
  const renderedW = ROOM_WIDTH * scale;
  const renderedH = ROOM_HEIGHT * scale;
  const ox = Math.round(Math.max(map.width - renderedW, Math.min(0, map.width / 2 - actor.x * scale)));
  const oy = Math.round(Math.max(map.height - renderedH, Math.min(0, map.height * 0.66 - actor.y * scale)));
  canvas.setTransform(1, 0, 0, 1, 0, 0);
  pixel(canvas, room.color, 0, 0, map.width, map.height);
  canvas.setTransform(scale, 0, 0, scale, ox, oy);
  const img = roomImages[room.asset];
  if (img.naturalWidth) canvas.drawImage(img, 0, 0, ROOM_WIDTH, ROOM_HEIGHT);
  else pixel(canvas, room.color, 0, 0, ROOM_WIDTH, ROOM_HEIGHT);
  if (!reducedMotion.matches) {
    for (let i = 0; i < 25; i += 1) {
      const x = (i * 63 + time / (150 + i * 12)) % 340 + 22;
      const y = 55 + (i * 29 + Math.sin(time / 1200 + i) * 8) % 145;
      if (Math.sin(time / 810 + i) > 0.25) pixel(canvas, "#ffd6a674", x, y, 1, 1);
    }
  }
  const near = nearestRelic();
  let drewPlayer = false;
  for (const prop of [...props].sort((a, b) => a.y - b.y)) {
    if (!drewPlayer && actor.y < prop.y) {
      drawHero(canvas, actor, time);
      drewPlayer = true;
    }
    drawRelic(canvas, prop, time, near === prop);
    const fx = (ox + scale * prop.x) * screen.clientWidth / map.width;
    const fy = (oy + scale * (prop.y + 13)) * screen.clientHeight / map.height;
    prop.marker.style.left = fx + "px";
    prop.marker.style.top = fy + "px";
    prop.marker.hidden = fx < 12 || fx > screen.clientWidth - 12;
    prop.marker.classList.toggle("close-to-relic", near === prop);
    prop.marker.classList.toggle("relic-found", expedition.found.has(prop.id));
  }
  if (!drewPlayer) drawHero(canvas, actor, time);
  if (nearRoomExit()) {
    pixel(canvas, "#f2b56a", 187, 245, 10, 1);
    pixel(canvas, "#f2b56a", 190, 247, 4, 1);
  }
  const prompt = near ? "E · " + EXHIBITS[near.id].title : nearRoomExit() ? "E or ↓ · Exit" : "Choose an item or approach it and press E.";
  if (status.textContent !== prompt) status.textContent = prompt;
}
