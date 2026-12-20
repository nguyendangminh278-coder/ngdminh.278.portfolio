// Each pedestal has its own discovery, including the two MOS score reports.
const linkedInProfile = "https://www.linkedin.com/in/nguy%E1%BB%85n-%C4%91%C4%83ng-minh-428874286/";
const trophies = [
  ["claude", "Claude", "AI Fluency: Framework & Foundations", "Claude Academy"],
  ["google", "Google", "Introduction to Generative AI", "Google Cloud"],
  ["ibm-ai", "IBM AI", "Artificial Intelligence Fundamentals", "IBM SkillsBuild"],
  ["openai", "OpenAI", "AI Foundations", "OpenAI Academy"],
  ["deloitte", "Deloitte", "Data Analytics Job Simulation", "Deloitte Australia · Forage"],
  ["agile", "Agile", "Agile Explorer", "IBM SkillsBuild"],
  ["pwc", "PwC", "Technology Consulting Job Simulation", "PwC US · Forage"],
  ["cbap", "CBAP", "Introduction to CBAP", "Simplilearn"],
  ["excel", "Excel", "MOS · Microsoft Excel 2019", "Microsoft", "../layout6/Portlio/Result6977585354.jpg"],
  ["word", "Word", "MOS · Microsoft Word 2019", "Microsoft", "../layout6/Portlio/Result54675731235.jpg"],
  ["marketing", "Content", "Content Marketing", "Tomorrow Marketers", "../layout6/Portlio/TM.png"],
  ["ielts", "IELTS", "IELTS Academic", "British Council", "../layout6/8873c142b2616e3f3770.jpg"],
  ["korean", "Tiếng Hàn", "Tiếng Hàn Level 1", "Văn phòng đại diện Phòng Giáo dục Hàn Quốc tại Việt Nam · 60 giờ", "rooms/credentials/korean.jpg"],
  ["mistalent", "Top 10", "Top 10 MISTalent", "MIS Talent 2025 · E-Mastery", "../layout6/Portlio/Mistalent.png"],
  ["z-final", "1st Runner-up", "1st Runner-up | Z Marketer S6", "Trẻ người nonstop · Biti’s Hunter", "rooms/credentials/z-final.jpg"],
  ["z-hack", "Runner-up", "Runner-up Hackathon Round | Z Marketer S6", "Á quân · Trẻ người nonstop", "rooms/credentials/z-hack.png"],
  ["scrum","Scrum","Scrum Fundamentals Certified","SCRUMstudy · No. 1218567 · Issued December 18, 2026"],
  ["pendo-pm","Product","Product Management Basics","Pendo / Mind the Product · Exam passed · 96.7%", "rooms/credentials/pmo.png"],
  ["pendo-analytics","Analytics","Product Analytics","Pendo / Mind the Product · Exam passed · 89.1%", "rooms/credentials/pmo.png"],
  ["atlassian","Cloud","Atlassian Cloud Fundamentals","Atlassian · ACH-820 exam passed · 20/20", "rooms/credentials/pmo.png"]
].map(([id, label, title, subtitle, image], index) => {
  const award = index >= 13 && index < 16;
  const page = { image: image || "rooms/credentials/" + id + ".png" };
  if(id==="scrum")page.links=[["Original certificate","https://c46e136a583f7e334124-ac22991740ab4ff17e21daf2ed577041.ssl.cf1.rackcdn.com/Certificate/ScrumFundamentalsCertified-DangMinhNguyen-1218567-20261218.pdf"]];
  if(index>=17)page.text="Exam result recorded on December 19, 2026. No individual credential was available at the time.";
  if (award) page.links = [...(page.links || []), ["LinkedIn của Minh", linkedInProfile]];
  if (id.startsWith("z-")) page.links.push(["Z Marketer trên LinkedIn", "https://www.linkedin.com/company/z-marketer-contest"]);
  EXHIBITS[id] = { title: award ? "Giải thưởng · " + label : "Chứng chỉ · " + label, kind: "gallery", seal: award ? "sun" : "teal", pages: [{ ...page, title, subtitle }] };
  return { id, label, award };
});

function displayGallery(upper, pmo=false) {
  const room = interior;
  room.upper = upper;
  room.pmo = pmo;
  room.actor = { x:192, y:upper ? 194 : 215, dx:0, dy:-1, step:0 };
  regionName.textContent = upper ? "Tầng 2 · Giải thưởng" : "Tầng 1 · Chứng chỉ";
  interiorMarkers.replaceChildren();
  room.props = [];
  const group = (title, indices, x, y, width, columns, color) => {
    const sign = document.createElement("span");
    sign.className = "gallery-sign";
    sign.textContent = title;
    place(sign, x, y - (upper ? 69 : 48));
    indices.forEach((index, i) => {
      const {id,label} = trophies[index];
      const marker = document.createElement("button");
      marker.type = "button";
      marker.className = upper ? "gallery-cup prize" : "gallery-cup";
      marker.textContent = label;
      marker.setAttribute("aria-label", EXHIBITS[id].pages[0].title);
      marker.title = EXHIBITS[id].pages[0].title;
      marker.addEventListener("click", () => openExhibit(id));
      const px = x + ((i % columns) - (columns - 1) / 2) * width;
      const py = y + Math.floor(i / columns) * 54;
      place(marker, px, py);
      room.props.push({ id, x:px, y:py, marker, color });
    });
  };
  function place(element, x, y) {
    element.style.left = x / 384 * 100 + "%";
    element.style.top = y / 256 * 100 + "%";
    interiorMarkers.append(element);
  }
  if(pmo){
    regionName.textContent="PMO · Product & delivery";
    group("Scrum & Cloud",[16,19],89,142,65,2,"#367f91");
    group("Product exams",[17,18],295,142,65,2,"#8d5269");
  } else if (upper) {
    group("MISTalent", [13], 78, 155, 0, 1, "#4480a2");
    group("Z Marketer S6", [14], 192, 135, 0, 1, "#ae3649");
    group("Z Marketer S6 · Hackathon", [15], 306, 155, 0, 1, "#528576");
  } else {
    group("Trí tuệ nhân tạo", [0,1,2,3], 89, 105, 58, 2, "#276d81");
    group("Phân tích nghiệp vụ", [4,5,6,7], 295, 105, 58, 2, "#7d518d");
    group("MOS", [8,9], 67, 225, 49, 2, "#33659e");
    group("Marketing", [10], 139, 225, 0, 1, "#b84b53");
    group("Ngoại ngữ", [11,12], 295, 225, 62, 2, "#387357");
  }
  if(!upper){
    const wing=node("button",pmo?"← Gallery":"PMO →","gallery-stairs pmo-wing");
    wing.onclick=()=>{clearInputs();displayGallery(false,!pmo);playThreshold();};
    place(wing,192,154);
  }
  const stairs = document.createElement("button");
  stairs.className = "gallery-stairs";
  stairs.textContent = upper ? "↓ Chứng chỉ" : "↑ Giải thưởng";
  stairs.onclick = changeFloor;
  place(stairs,192,upper ? 232 : 56);
  resizeGallery();
}
function changeFloor() {
  clearInputs();
  playThreshold();
  chime("door");
  displayGallery(!interior.upper);
  map.focus({preventScroll:true});
}
function atStairs() {
  const {x,y} = interior.actor;
  return Math.abs(x-192) <= 25 && (interior.upper ? y >= 210 : y <= 101);
}
function resizeGallery() {
  const top = document.querySelector(".map-top").getBoundingClientRect().bottom + 6;
  const bottom = document.querySelector(".map-controls").getBoundingClientRect().top - 6;
  const width = Math.min(screen.clientWidth, (bottom-top)*1.5);
  const height = Math.min(Math.max(width/1.5, Math.min(460,width*1.1)), bottom-top);
  const left = (screen.clientWidth-width)/2;
  const y = top + (bottom-top-height)/2;
  Object.assign(interiorMarkers.style,{width:width+"px", height:height+"px", left:left+"px", top:y+"px"});
}
function galleryFree(x,y) {
  return (interior.upper || !byRail(x,y)) && x>=21 && x<=363 && y>=52 && y<245 &&
    (y>= (interior.upper ? 115 : 76) || (!interior.upper && Math.abs(x-192)<22)) &&
    !interior.props.some(p => Math.abs(p.x-x)<15 && y>p.y-22 && y<p.y+2);
}
function galleryMove(dx,dy,dt) {
  const a = interior.actor;
  a.step = 0;
  if (!dx && !dy) return;
  const speed = dt*108/Math.hypot(dx,dy);
  if (dx && galleryFree(a.x+speed*dx,a.y)) { a.x+=speed*dx; a.step=1; }
  if (dy && galleryFree(a.x,a.y+speed*dy)) { a.y+=speed*dy; a.step=1; }
  a.dx=dx; a.dy=dy;
  if (atStairs() && (interior.upper ? a.y>=233 : a.y<=61)) changeFloor();
  else if (!interior.upper && nearRoomExit() && a.y>=240) leaveRoom();
}

// Pixel art in the same 384 × 256 coordinate system as the other interiors.
function paintCup(p,time,selected) {
  canvas.save();
  canvas.translate(p.x,p.y);
  const aspect = Math.min(1.44,1.5*interiorMarkers.offsetHeight/interiorMarkers.offsetWidth);
  if (interior.upper) canvas.scale(1.55,1.55);
  canvas.scale(Math.sqrt(aspect),1/Math.sqrt(aspect));
  const rect = (color,x,y,w,h) => pixel(canvas,color,x,y,w,h);
  const style=trophyStyle(p.id);
  const [rim,gold,shade,edge]=trophyStyles[style];
  rect("#24132988",-16,-4,34,7);
  rect(edge,-15,-15,30,15);
  rect(shade,-14,-11,28,9);
  rect(p.color,-13,-14,26,10);
  rect("#291933",-11,-13,22,8);
  rect(rim,-6,-4,12,3);
  rect("#c36217",-5,-3,10,1);
  for (const flip of [-1,1]) {
    canvas.save();
    canvas.scale(flip,1);
    rect(edge,8,-33,9,9);
    rect(edge,6,-28,9,7);
    rect(gold,9,-32,7,6);
    rect(gold,8,-27,6,5);
    rect(edge,9,-30,5,4);
    rect(rim,11,-32,4,1);
    rect(rim,14,-31,1,3);
    canvas.restore();
  }
  rect(edge,-4,-20,8,12);
  rect(edge,-8,-12,16,5);
  rect(shade,-7,-11,14,3);
  rect(gold,-5,-12,10,3);
  rect(gold,-2,-20,4,10);
  rect(rim,-2,-15,2,5);
  for (const [w,y,h] of [[10,-35,10],[9,-25,3],[7,-22,3],[5,-19,2]]) {
    rect(edge,-w-1,y,2*w+2,h+1);
    rect(shade,-w,y,2*w,h);
    rect(gold,-w+1,y,2*w-4,h);
    rect(rim,-w+2,y,2,h);
  }
  rect(edge,-9,-37,18,5);
  rect(rim,-10,-35,20,3);
  rect("#893a1e",-8,-35,16,2);
  rect("#fffcbb",-9,-32,13,1);
  rect("#fffdda",-7,-31,3,5);
  rect("#ffda61",0,-25,5,3);
  rect(rim,2,-26,1,5);
  insignia(rect,style,p.id);
  const seen=expedition.found.has(p.id);
  if(seen) rect("#a4ffe2",-2,-4,4,3);
  if(selected || (!seen && !reducedMotion.matches && Math.sin(time/320+p.x)>0.24)){
    rect("#ffffde",12,-39,1,7);
    rect("#fff6aa",10,-36,5,1);
    rect("#fff6aa",-17,-20,2,2);
  }
  canvas.restore();
}
function galleryBackdrop(upper) {
  const img = roomImages.gallery;
  if (!img.naturalWidth) return;
  const wall = upper ? 94 : 62;
  canvas.drawImage(img,0,0,384,115,0,0,384,wall);
  canvas.drawImage(img,0,115,384,141,0,wall,384,256-wall);
  // Walnut and brass rails around a crimson runner.
  const rect=(color,x,y,w,h)=>pixel(canvas,color,x,y,w,h);
  rect("#34182a66",0,wall,384,256-wall);
  for (let i=0;i<2;i++){
    const x=i?226:18;
    rect("#49213288",x,wall+4,140,241-wall);
    rect("#e2aa5c",x,wall+4,140,1);
    rect("#e2aa5c",x,245,140,1);
  }
  rect("#461931",165,wall,54,256-wall);
  rect("#a63747",168,wall,48,256-wall);
  for (const x of [169,213]) rect("#e9ae55",x,wall,2,256-wall);
  for(let y=wall+10;y<255;y+=14) {
    rect("#cd5450",191,y,2,6);
    rect("#cd5450",189,y+2,6,2);
  }
  const start=upper?211:42;
  for(let i=0;i<8;i++){
    const x=172-i, y=start+i*6;
    rect("#361c29",x-3,y,390-x*2,6);
    rect("#c18252",x,y,384-2*x,4);
    rect("#ffdd8f",x,y,384-2*x,1);
    rect("#8a2c43",x+7,y,370-2*x,5);
    rect("#e56f50",x+7,y,370-2*x,1);
  }
}
function renderGallery(time) {
  const {actor,props,upper}=interior;
  const {offsetLeft:x,offsetTop:y,offsetWidth:w,offsetHeight:h}=interiorMarkers;
  const sx=map.width/screen.clientWidth, sy=map.height/screen.clientHeight;
  canvas.setTransform(1,0,0,1,0,0);
  pixel(canvas,"#170f1c",0,0,map.width,map.height);
  canvas.setTransform(w*sx/384,0,0,h*sy/256,x*sx,y*sy);
  galleryBackdrop(upper);
  if(!upper) drawRails();
  const near=nearestRelic();
  const hero=()=> {
    canvas.save();
    canvas.translate(actor.x,actor.y);
    canvas.scale(.72,.72*w/1.5/h);
    drawHero(canvas,{...actor,x:0,y:0},time);
    canvas.restore();
  };
  let shown=false;
  for (const p of props) {
    if (!shown && p.y>actor.y) { hero(); shown=true; }
    paintCup(p,time,near===p || p.marker.matches(":hover,:focus-visible"));
    p.marker.classList.toggle("selected",near===p);
    p.marker.classList.toggle("seen",expedition.found.has(p.id));
  }
  if(!shown) hero();
  const prompt = atStairs() ? (upper ? "E · Xuống tầng 1" : "E · Lên tầng 2") :
    near ? "E · "+EXHIBITS[near.id].pages[0].title : "Chọn cúp để xem hoặc đi đến cầu thang.";
  if(status.textContent!==prompt) status.textContent=prompt;
}
