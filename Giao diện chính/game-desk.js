const saveKey = "dang-minh-diaries.exploration.v1";
const expedition = { found: new Set(), rooms: new Set(), sound: false };
const discoveryCount = document.querySelector("#discovery-count");
const journalButton = document.querySelector("#open-journal");
const soundButton = document.querySelector("#sound-toggle");
const roomBack = document.querySelector("#room-back");
const archiveBody = document.querySelector("#entry-content");
const pageFlip = document.querySelector("#page-controls");
const previousPage = document.querySelector("#page-prev");
const nextPage = document.querySelector("#page-next");
const pageLabel = document.querySelector("#page-label");
const pagePicker = document.querySelector("#page-picker");
const roomVeil = document.querySelector("#room-veil");
let reading = null;
let archiveKind = "";
let soundContext;

try {
  const save = JSON.parse(localStorage.getItem(saveKey) || "{}");
  for (const name of save.found ?? []) {
    const ids = name === "mos" ? ["excel", "word"] : name === "awards" ? ["mistalent", "marketing", "ielts"] : [name];
    for (const id of ids) if (EXHIBITS[id]) expedition.found.add(id);
  }
  for (const name of save.rooms ?? []) if (ROOMS[name]) expedition.rooms.add(name);
} catch { /* A local-file browser can disable storage. */ }

function persistExpedition() {
  try {
    localStorage.setItem(saveKey, JSON.stringify({ found: [...expedition.found], rooms: [...expedition.rooms] }));
  } catch { /* Discovery still works for the current session. */ }
  discoveryCount.textContent = expedition.found.size + "/" + Object.keys(EXHIBITS).length;
}

function markDiscovery(type, id) {
  const set = expedition[type];
  if (set.has(id)) return false;
  set.add(id);
  persistExpedition();
  return true;
}

function chime(event) {
  if (!expedition.sound) return;
  try {
    soundContext ??= new AudioContext();
    if (soundContext.state === "suspended") soundContext.resume().catch(() => {});
    const notes = { door: [293.66, 392, 587.33], leave: [392, 293.66], found: [392, 523.25, 659.25, 783.99], page: [659.25], select: [523.25, 659.25] };
    for (const [index, hz] of (notes[event] || notes.select).entries()) {
      const oscillator = soundContext.createOscillator();
      const gain = soundContext.createGain();
      const start = soundContext.currentTime + index * 0.082;
      oscillator.type = "triangle";
      oscillator.frequency.value = hz;
      oscillator.connect(gain);
      gain.connect(soundContext.destination);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.08, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.19);
      oscillator.start(start);
      oscillator.stop(start + 0.2);
    }
  } catch { /* Audio is optional on browsers without Web Audio. */ }
}

function toggleSound() {
  expedition.sound = !expedition.sound;
  soundButton.setAttribute("aria-pressed", String(expedition.sound));
  soundButton.textContent = expedition.sound ? "Sound on" : "Sound off";
  if (expedition.sound) chime("select");
}

function node(tag, text, className) {
  const result = document.createElement(tag);
  if (text) result.textContent = text;
  if (className) result.className = className;
  return result;
}

function linkTo(label, url, className = "artifact-link") {
  const link = node("a", label, className);
  link.href = url;
  if (!url.startsWith("mailto:")) {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }
  return link;
}

function panelHeading(label, title) {
  const header = node("header", "", "artifact-heading");
  if (label) header.append(node("p", label, "artifact-kicker"));
  const heading = node("h2", title);
  heading.id = "entry-title";
  header.append(heading);
  return header;
}

function showArchive(kind) {
  archiveKind = kind;
  dialog.dataset.mode = kind;
  pageFlip.hidden = kind !== "chronicle" && (kind !== "reader" || EXHIBITS[reading.id].pages.length < 2);
  clearInputs();
  if (!dialog.open) dialog.showModal();
  archiveBody.scrollTop = 0;
}

function putImage(parent, url, fallback, label) {
  const figure = node("figure", "", "artifact-image");
  const img = node("img");
  img.alt = label;
  const original = fallback || url;
  const zoom = linkTo("View full size", original, "artifact-enlarge");
  img.addEventListener("error", () => {
    if (fallback && img.getAttribute("src") !== fallback) {
      img.src = fallback;
      return;
    }
    figure.replaceChildren(node("p", "The original image could not load."), zoom);
  });
  img.src = url;
  figure.append(img, zoom);
  parent.append(figure);
}

function addLinks(parent, items = []) {
  if (!items.length) return;
  const links = node("div", "", "artifact-links");
  for (const [label, url] of items) links.append(linkTo(label, url));
  parent.append(links);
}

function renderReader() {
  const exhibit = EXHIBITS[reading.id];
  const entry = exhibit.pages[reading.page];
  const heading = panelHeading(exhibit.kind === "book" ? "Library · " + exhibit.title : exhibit.title, entry.title);
  heading.dataset.seal = exhibit.seal;
  const sheet = node("section", "", "artifact-sheet");
  if (entry.subtitle) sheet.append(node("p", entry.subtitle, "artifact-meta"));
  if (entry.text) sheet.append(node("p", entry.text, "artifact-text"));
  if (entry.list) {
    const list = node("ul", "", "artifact-list");
    for (const item of entry.list) list.append(node("li", item));
    sheet.append(list);
  }
  if (entry.tools) {
    const tools = node("ul", "", "artifact-tools");
    tools.setAttribute("aria-label", "Tools");
    for (const item of entry.tools) tools.append(node("li", item));
    sheet.append(tools);
  }
  if (entry.image) {
    const activeSlide = reading.slide ? entry.slides[reading.slide] : null;
    putImage(sheet, activeSlide?.local || activeSlide?.url || entry.image, activeSlide?.url || entry.fallback, entry.title);
  }
  if (entry.slides?.length > 1) {
    const slides = node("div", "", "subpages");
    const backward = node("button", "Previous slide", "artifact-link");
    const forward = node("button", "Next slide", "artifact-link");
    backward.type = forward.type = "button";
    backward.dataset.step = "-1";
    forward.dataset.step = "1";
    backward.disabled = reading.slide <= 0;
    forward.disabled = reading.slide >= entry.slides.length - 1;
    backward.addEventListener("click", () => shiftSlide(-1));
    forward.addEventListener("click", () => shiftSlide(1));
    slides.append(backward, node("span", (reading.slide + 1) + " / " + entry.slides.length), forward);
    sheet.append(slides);
  }
  if (entry.noteHtml) {
    const details = node("details", "", "archive-brief");
    const sourceText = new DOMParser().parseFromString(entry.noteHtml, "text/html").body.textContent;
    details.append(node("summary", "VIOD project brief"), node("p", sourceText.trim()));
    sheet.append(details);
  }
  if (entry.evidence?.length) {
    const details = node("details", "", "archive-brief");
    details.append(node("summary", "Original material"));
    for (const item of entry.evidence) putImage(details, item.url, item.fallback, item.label);
    sheet.append(details);
  }
  if(exhibit.kind==="post")contactBook(sheet,entry.links);
  else addLinks(sheet, entry.links);
  archiveBody.replaceChildren(heading, sheet);
  pagePicker.value = String(reading.page);
  pageLabel.textContent = (reading.page + 1) + " / " + exhibit.pages.length;
  previousPage.disabled = reading.page === 0;
  nextPage.disabled = reading.page === exhibit.pages.length - 1;
  pagePicker.hidden = exhibit.pages.length === 1;
}

function openExhibit(id,page=0) {
  const exhibit = EXHIBITS[id];
  if (!exhibit) return;
  const isNew = markDiscovery("found", id);
  if(exhibit.kind==="book"){reading=null;showMemories(id);chime("found");return;}
  reading = { id, page, slide: 0 };
  pagePicker.replaceChildren(...exhibit.pages.map((entry, page) => {
    const option = node("option", entry.title);
    option.value = String(page);
    return option;
  }));
  renderReader();
  showArchive("reader");
  chime(isNew ? "found" : "select");
}

function turnPage(offset) {
  if (archiveKind === "chronicle") return readChapter(reading.chapter + offset,offset);
  if (!reading) return;
  const next = reading.page + offset;
  if (next < 0 || next >= EXHIBITS[reading.id].pages.length) return;
  reading.page = next;
  reading.slide = 0;
  renderReader();
  archiveBody.scrollTop = 0;
  chime("page");
}

function shiftSlide(offset) {
  reading.slide += offset;
  renderReader();
  const target = archiveBody.querySelector('.subpages [data-step="' + offset + '"]:not(:disabled)') ?? archiveBody.querySelector(".subpages button:not(:disabled)");
  target?.focus({ preventScroll: true });
  chime("page");
}

function journalMap() {
  const chart = node("canvas", "", "journal-map");
  chart.width = 720;
  chart.height = Math.round(chart.width * worldHeight / worldWidth);
  chart.setAttribute("role", "img");
  chart.setAttribute("aria-label", "Your location and six destinations");
  const paint = chart.getContext("2d");
  paint.imageSmoothingEnabled = false;
  paint.fillStyle = "#0b2630";
  paint.fillRect(0, 0, chart.width, chart.height);
  if (terrainReady) paint.drawImage(terrain, 0, 0, chart.width, chart.height);
  paint.fillStyle = "#0b263036";
  paint.fillRect(0, 0, chart.width, chart.height);
  const markerAt = (x, y, color) => {
    const px = Math.round(x * chart.width / worldWidth);
    const py = Math.round(y * chart.height / worldHeight);
    paint.fillStyle = "#071b24";
    paint.fillRect(px - 5, py - 5, 11, 11);
    paint.fillStyle = color;
    paint.fillRect(px - 3, py - 3, 7, 7);
  };
  for (const place of landmarks) markerAt(place.x, place.y, expedition.rooms.has(place.id) ? "#87ced4" : "#a9ced2");
  markerAt(player.x, player.y, "#e8f9f8");
  return chart;
}


function openJournal() {
  reading = null;
  const total = Object.keys(EXHIBITS).length;
  const message = expedition.found.size === total
    ? "You found every keepsake across all six destinations."
    : "Choose a destination or walk through a doorway to explore.";
  const heading = panelHeading("Dang Minh Diaries", "Discovery Journal");
  const note = node("p", message, "journal-intro");
  const sections = node("ul", "", "journal-rooms");
  for (const [id, room] of Object.entries(ROOMS)) {
    const totalHere = room.props.filter((p) => expedition.found.has(p.id)).length;
    const item = node("li", "", "journal-room");
    const label = node("strong", room.name);
    const progress = node("span", totalHere + "/" + room.props.length, "journal-progress");
    const clues = node("ul", "", "room-discoveries");
    for (const prop of room.props) {
      const found = expedition.found.has(prop.id);
      clues.append(node("li", found ? EXHIBITS[prop.id].title : "Undiscovered", found ? "item-found" : ""));
    }
    const isHere = interior?.id === id;
    const pin = node("button", isHere ? "You are here" : "Go here", "artifact-link");
    pin.type = "button";
    pin.disabled = isHere;
    pin.addEventListener("click", () => {
      dialog.close();
      startJourney(id);
    });
    item.append(label, progress, clues, pin);
    sections.append(item);
  }
  archiveBody.replaceChildren(heading, note, journalMap(), sections);
  showArchive("journal");
  chime("select");
}

persistExpedition();
journalButton.addEventListener("click", openJournal);
soundButton.addEventListener("click", toggleSound);
previousPage.addEventListener("click", () => turnPage(-1));
nextPage.addEventListener("click", () => turnPage(1));
pagePicker.addEventListener("change", () => turnPage(Number(pagePicker.value) - (reading.chapter ?? reading.page)));
document.addEventListener("keydown", (event) => {
  if (!dialog.open || !["reader","chronicle"].includes(archiveKind) || event.target === pagePicker || event.metaKey || event.altKey || event.ctrlKey) return;
  const offset = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
  if (!offset) return;
  event.preventDefault();
  turnPage(offset);
});

function contactBook(sheet,links){
  const icons={
    "linkedin.com":["in","#1269ac"],"facebook.com":["f","#316aec"],
    "zalo.me":["Z","#1887e7"],"youtube.com":["▶","#c43140"],
    "instagram.com":["◎","#b34287"],"tiktok.com":["♪","#161525"],
    "mail":["✉","#b75632"]
  };
  const list=node("div","","artifact-links contacts");
  for(const [label,url] of links){
    const [symbol,ink]=icons[Object.keys(icons).find(k=>url.includes(k))] || ["↗","#604381"];
    const text=url.replace(/^mailto:/,"");
    const address=decodeURIComponent(text).replace(/^https:\/\/(www\.|web\.)?/,"");
    const row=node("div","","contact-address");
    const link=linkTo("",url,"channel");
    const icon=node("span",symbol);
    icon.style.backgroundColor=ink;
    icon.setAttribute("aria-hidden","true");
    const name=node("strong",label);
    name.append(node("small",address));
    link.append(icon,name);
    const copy=node("button","Copy","copy-channel");
    copy.setAttribute("aria-label","Copy "+label);
    copy.onclick=async()=>{
      try {await navigator.clipboard.writeText(text);}
      catch {
        const field=node("textarea");
        field.value=text;row.append(field);field.select();
        if(!document.execCommand("copy")){copy.textContent="Select";return;}
        field.remove();
      }
      copy.textContent="Copied!";
      setTimeout(()=>copy.textContent="Copy",1700);
    };
    row.append(link,copy);list.append(row);
  }
  sheet.append(list);
}
