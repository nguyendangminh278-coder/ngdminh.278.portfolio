// Sprite atlas rectangles include the grass line used for the bridge anchors.
const skySprites = {
  market: ["islands",0,0,478,498,348],
  castle: ["islands",502,0,528,497,349],
  rest: ["islands",1040,0,496,499,346],
  lab: ["islands",510,500,514,514,336],
  gate: ["islands",1032,500,504,518,335],
  school: ["offices",106,0,687,436,323],
  mill: ["offices",973,0,710,436,323],
  bureau: ["offices",88,441,715,446,306],
  metal: ["offices",971,437,718,450,310]
};
const skyStops = [
  {id:"beginnings", sprite:"market", height:0, name:"HSA Education", role:"Sales",
    note:"Tôi bắt đầu từ tư vấn tuyển sinh, rồi tự bán sách ôn thi, tư vấn chọn sách và lo cả khâu giao hàng.",
    pages:[sourceWorkPage("Tư vấn tuyển sinh",WORK_JOURNEY[0][0],WORK_JOURNEY[0][2],[60])]},
  {id:"support", sprite:"school", height:1.2, name:"HSA & HỌC IZ", role:"Chăm sóc học viên & nội dung",
    note:"Tôi theo sát tiến độ học của từng bạn, làm nội dung TikTok và tổ chức các đợt thi thử với trung bình 2.000–3.000 thí sinh mỗi đợt.",
    pages:[sourceWorkPage("Chăm sóc học viên","02/2024 – 08/2024","Tại HSA, tôi sắp lịch học, theo dõi tiến độ và giải đáp thắc mắc của học viên.",[60]),
      sourceWorkPage("TikTok và các kỳ thi thử","12/2023 – 08/2024","Tôi xây dựng kênh TikTok về kỳ thi TSA cho HỌC IZ và phụ trách tổ chức, truyền thông cho các đợt thi thử HSA.",[61,62])]},
  {id:"manager", sprite:"castle", height:2.65, name:"HỌC IZ", role:"Quản lý vận hành",
    note:"Tại HỌC IZ, tôi quản lý đội ngũ 60 người phụ trách vận hành chương trình luyện thi TSA.",
    pages:[sourceWorkPage("Quản lý tại HỌC IZ",WORK_JOURNEY[3][0],WORK_JOURNEY[3][2],[63])]},
  {id:"pause", sprite:"rest", height:-.35, name:"Một khoảng nghỉ", role:"Dừng chân",
    note:"Sau thời gian quản lý ở HỌC IZ, tôi dành một khoảng lặng để nghỉ ngơi và nghĩ xem mình muốn học gì tiếp theo."},
  {id:"turning", sprite:"mill", height:.12, name:"ABIT Education", role:"Team Leader Seeding",
    note:"Tôi trở lại với công việc dẫn dắt nhóm seeding tại IE English Center.", pages:journeyPages(4,5)},
  {id:"statistics", sprite:"bureau", height:1, name:"Cục Thống kê Thành phố", role:"Cộng tác viên thống kê",
    note:"Tôi bắt đầu làm việc với số liệu thống kê và các báo cáo kinh doanh.",
    pages:[sourceWorkPage("Thống kê và báo cáo kinh doanh",WORK_JOURNEY[5][0],WORK_JOURNEY[5][2],[64])]},
  {id:"derivatives", sprite:"metal", height:1.83, name:"Stavian Industrial Metal", role:"Thực tập sinh Phái sinh",
    note:"Tôi tổng hợp tin thị trường, lập báo cáo định kỳ và nghiên cứu cách dự báo giá kim loại.",
    pages:[{...journeyPages(6,7)[0],title:"Phái sinh kim loại công nghiệp",text:"Tôi lập báo cáo thống kê và cập nhật thị trường cho phòng ban và ban lãnh đạo. Tôi cũng nghiên cứu mô hình dự báo giá trong giao dịch định lượng.",image:"../assets/logos/stavian-industrial-metal.png"}]},
  {id:"current", sprite:"lab", height:2.95, name:"FPT IS", role:"Thực tập sinh Phân tích nghiệp vụ",
    note:"Tôi tham gia dự án FPT IS × BIDV, làm việc với các sản phẩm kiểm thử tự động.",
    pages:[{...journeyPages(7,8)[0],title:"FPT IS × BIDV",image:"../assets/logos/fpt-is.svg"}]},
  {id:"future", sprite:"gate", height:3.6, name:"Future", role:"Hướng tới Hàn Quốc",
    note:"Bên kia cánh cổng là nơi tôi muốn đến để học tập, làm việc và xây dựng cuộc sống của mình."}
];
const lastSky = skyStops.length-1;
for (const stop of skyStops) {
  EXHIBITS[stop.id] = { title:stop.name+" · "+stop.role, kind:"log", seal:"sun",
    pages:stop.pages || [{title:stop.name,text:stop.note}] };
}

const skyImages={};
function skyImage(key) {
  if (!skyImages[key]) skyImages[key]=loadImage("rooms/sky/"+key+".png");
  return skyImages[key];
}
function enterSky(future=false) {
  if(!future) for(const key of ["sky","islands","offices"]) skyImage(key);
  prepareFlight();
  const start=future?lastSky:0;
  const sky=interior.sky={pos:start, target:start, index:-1, scene:null, direction:1};
  const ui=document.createElement("div");
  ui.className="sky-ui";
  ui.innerHTML=`
    <nav class="sky-route" aria-label="Các chặng My Work"></nav>
    <div class="sky-labels"></div>
    <div class="sky-loading" role="status" hidden></div>
    <section class="sky-caption">
      <button class="sky-cover" aria-label="Đọc nhật ký trên mây"></button>
      <div class="sky-text" aria-live="polite">
        <div class="sky-date"></div><h2></h2><p></p>
      </div>
      <div class="sky-actions">
        <button class="sky-prev" aria-label="Chặng trước">←</button>
        <button class="sky-inspect"></button>
        <button class="sky-next"></button>
      </div>
    </section>`;
  interiorMarkers.append(ui);
  sky.ui=ui;
  sky.loading=ui.querySelector(".sky-loading");
  sky.route=ui.querySelector(".sky-route");
  sky.prev=ui.querySelector(".sky-prev");
  sky.next=ui.querySelector(".sky-next");
  sky.inspect=ui.querySelector(".sky-inspect");
  sky.prev.onclick=()=>walkToSky(sky.index-1);
  sky.next.onclick=()=>walkToSky(sky.index===lastSky ? 0 : sky.index+1);
  sky.inspect.onclick=inspectSky;
  sky.cover=ui.querySelector(".sky-cover");
  sky.cover.onclick=()=>readChapter(sky.index);
  sky.buttons=skyStops.map(({name,role},i)=>{
    const title=chapters[i][0]+" · "+name+" · "+role;
    const dot=node("button");
    dot.append(relicIcon(i));
    dot.setAttribute("aria-label",title);
    dot.title=title;
    dot.onclick=()=>walkToSky(i);
    sky.route.append(dot);
    const flag=node("button",name,"sky-flag");
    flag.onclick=()=>sky.pos===i?inspectSky():walkToSky(i);
    flag.setAttribute("aria-label","Khám phá "+title);
    ui.querySelector(".sky-labels").append(flag);
    return {dot,flag};
  });
  sky.resize=new ResizeObserver(()=>sizeSky(sky));
  sky.resize.observe(ui);
  sky.resize.observe(sky.route);
  sky.resize.observe(document.querySelector(".map-top"));
  sky.resize.observe(ui.querySelector(".sky-caption"));
  sizeSky(sky);
  skyCaption(start);
  if(future) inspectSky();
}
function exitSky() {
  interior.sky.resize.disconnect();
  delete document.body.dataset.vista;
}
function sizeSky(sky) {
  const top=document.querySelector(".map-top").offsetHeight;
  sky.ui.style.setProperty("--hud",top+"px");
  sky.top=top+sky.route.offsetHeight+8;
  sky.bottom=sky.ui.querySelector(".sky-caption").offsetTop;
}
function walkToSky(index) {
  const sky=interior.sky;
  sky.inspectOnArrival=false;
  sky.target=Math.max(0,Math.min(lastSky,index));
  if(reducedMotion.matches) sky.pos=sky.target;
  map.focus({preventScroll:true});
}
function skyCaption(index) {
  const sky=interior.sky;
  const stop=skyStops[index];
  const ui=sky.ui;
  sky.index=index;
  const date=stop.pages?.[0]?.subtitle;
  sky.cover.replaceChildren(chapterArt(index));
  ui.querySelector(".sky-date").textContent="Chương 0"+(index+1)+"   ·   "+stop.role+(date?"   /   "+(index===1?"2023 – 2024":date):"");
  ui.querySelector("h2").textContent=chapters[index][0];
  ui.querySelector("p").textContent=chapters[index][1];
  sky.inspect.textContent=stop.id==="future"?"Qua cổng Future":stop.id==="pause"?"Ghé trạm nghỉ":"Mở sách";
  sky.next.textContent=index===lastSky?"Về đầu ↶":"Đi tiếp →";
  sky.prev.disabled=index===0;
  sky.buttons.forEach(({dot,flag},i)=>{
    dot.setAttribute("aria-current",i===index?"step":"false");
    flag.classList.toggle("here",i===index);
  });
  if(index===lastSky) skyImage("seoul");
  if(stop.id==="pause") skyImage("rest");
}
function moveSky(direction,dt) {
  const sky=interior.sky;
  if(sky.scene) return;
  const old=sky.pos;
  if(direction){
    sky.inspectOnArrival=false;
    sky.target=direction>0 ? Math.floor(old)+1 : Math.ceil(old)-1;
    sky.target=Math.max(0,Math.min(lastSky,sky.target));
  }
  const step=Math.min(Math.abs(sky.target-old),dt*(direction?1.04:1.42));
  sky.pos=step===Math.abs(sky.target-old)?sky.target:old+Math.sign(sky.target-old)*step;
  sky.walk=old!==sky.pos;
  if(sky.walk) sky.direction=Math.sign(sky.pos-old);
  if(sky.index!==Math.round(sky.pos)) skyCaption(Math.round(sky.pos));
  if(sky.pos===sky.target) {
    if(old!==sky.pos) chime("select");
    if(sky.inspectOnArrival) inspectSky();
  }
}
function inspectSky() {
  const sky=interior.sky;
  if(sky.scene) return closeVista();
  if(sky.pos!==sky.index) {
    walkToSky(sky.index);
    sky.inspectOnArrival=true;
    return;
  }
  sky.inspectOnArrival=false;
  sky.target=sky.index;
  const stop=skyStops[sky.index];
  if(stop.pages) return readChapter(sky.index);
  clearInputs();
  sky.scene=stop.id;
  document.body.dataset.vista=stop.id;
  markDiscovery("found",stop.id);
  const future=stop.id==="future";
  if(future) history.replaceState(null,"","#future");
  sky.ui.querySelector(".sky-date").textContent=future?"FUTURE HORIZON   ·   SEOUL":"HỌC IZ   /   SAU ĐỈNH ĐẦU TIÊN";
  sky.ui.querySelector("h2").textContent=future?"Hẹn gặp ở Hàn Quốc":"Nghỉ một chút giữa những tầng mây";
  sky.ui.querySelector("p").textContent=future?
    "Tôi muốn tìm một công việc để tích lũy kinh nghiệm thực tế, trau dồi tiếng Hàn và xây dựng hồ sơ học tập. Mục tiêu của tôi là đi du học, rồi sinh sống và làm việc tại Hàn Quốc.":stop.note;
  sky.inspect.textContent=future?"Trở lại cổng":"Tiếp tục hành trình";
  playThreshold();
  chime("found");
}
function closeVista() {
  const sky=interior.sky;
  const rest=sky.scene==="pause";
  sky.scene=null;
  delete document.body.dataset.vista;
  history.replaceState(null,"","#work");
  skyCaption(sky.index);
  if(rest) walkToSky(sky.index+1);
  playThreshold();
  map.focus({preventScroll:true});
}

// Path height is shared by the planks and the actor's feet.
function skyGround(position) {
  const i=Math.floor(position);
  const t=Math.max(0,Math.min(1,(position-i-.23)/.54));
  const a=skyStops[i].height,b=skyStops[Math.min(i+1,lastSky)].height;
  return a+(b-a)*t-.15*Math.sin(Math.PI*t);
}
function skyBridge(left,right,yAt,unit) {
  const count=24;
  const step=(right-left)/count;
  for(let i=0;i<count;i++){
    const x=left+i*step;
    const y=yAt((i+.5)/count);
    const rise=Math.abs(yAt((i+1)/count)-yAt(i/count));
    pixel(canvas,"#482635",x,y-unit*2,Math.ceil(step)+1,Math.ceil(8*unit+rise));
    pixel(canvas,i%3?"#ac5930":"#914127",x+1,y-unit*2,Math.ceil(step)-1,5*unit+rise);
    pixel(canvas,"#ffcc71",x,y-unit*3,Math.ceil(step),3*unit);
    if(i%4===0){
      pixel(canvas,"#512533",x,y-17*unit,4*unit,19*unit);
      pixel(canvas,"#ffbf59",x,y-18*unit,4*unit,4*unit);
    }
    pixel(canvas,"#7c422a",x,y-14*unit,Math.ceil(step)+1,2*unit+rise);
  }
}
function skyBackdrop(image,w,h,progress) {
  if(!image.naturalWidth) return;
  const scale=Math.max(w/image.width,h/image.height);
  const sw=w/scale,sh=h/scale;
  canvas.drawImage(image,(image.width-sw)*progress,(image.height-sh)*.52,sw,sh,0,0,w,h);
}
function skyHero(x,y,size,dx,dy,moving,time) {
  pixel(canvas,"#311c354f",x-size*.29,y-2,size*.58,size*.1);
  explorerFrame(canvas,x,y,size*.7,size,dx,dy,moving,time);
}
function paintSky(time) {
  const sky=interior.sky;
  const w=screen.clientWidth,h=screen.clientHeight;
  canvas.setTransform(map.width/w,0,0,map.height/h,0,0);
  pixel(canvas,"#68bee5",0,0,w,h);
  if(reducedMotion.matches) time=0;
  const future=sky.scene==="future";
  const keys=sky.scene ? [future?"seoul":"rest"] : ["sky","islands","offices"];
  const pending=keys.map(skyImage).filter(img=>!img.naturalWidth);
  sky.loading.hidden=!pending.length;
  if(pending.length){
    const text=pending.some(img=>img.complete)?"Không tải được cảnh. Hãy tải lại trang.":"Đang tải cảnh trên mây…";
    if(sky.loading.textContent!==text) sky.loading.textContent=text;
  }
  if(sky.scene){
    const pic=skyImages[keys[0]];
    if(!pic.naturalWidth) return;
    const frameH=sky.bottom+24;
    const anchor=future ? .34 : .66;
    pixel(canvas,"#142440",0,0,w,h);
    const scale=Math.max(w/(pic.width||1),frameH/(pic.height||1));
    const imgW=pic.width*scale,imgH=pic.height*scale;
    const left=(w-imgW)*anchor,top=(frameH-imgH)*.52;
    canvas.drawImage(pic,left,top,imgW,imgH);
    if(top+imgH<h){
      const fade=canvas.createLinearGradient(0,sky.bottom-30,0,top+imgH);
      fade.addColorStop(0,"#14244000");
      fade.addColorStop(1,"#142440");
      canvas.fillStyle=fade;
      canvas.fillRect(0,sky.bottom-30,w,h);
    }
    const x=left+(future ? .30 : .62)*imgW;
    const y=top+(future ? .68 : .655)*imgH;
    skyHero(x,y,Math.min(frameH*.18,100),0,-1,false,time);
    for(let i=1;i<=40;i++){
      const t=(time/9000+i*.317)%1;
      pixel(canvas,"#ffc7de",((i*.781+t*.21)%1)*w,t*frameH,4,2);
    }
    return;
  }
  const pos=sky.pos;
  skyBackdrop(skyImage("sky"),w,h,.28+.44*pos/lastSky);
  const span=Math.max(112,sky.bottom-sky.top);
  paintFlight(time,w,sky.top,span,pos);
  const size=Math.min(315,Math.max(w*.207,205),span*.54);
  const distance=Math.min(Math.max(245,w*.32),size*1.64);
  const climb=Math.min(span*.12,size*.31);
  const focus=Math.max(0,Math.min(lastSky,pos));
  const bias=Math.min(.23*w, distance*.73);
  const cx=w/2+bias*(Math.max(0,1-focus)-Math.max(0,focus-lastSky+1))*-1;
  const average=skyGround(pos);
  const xAt=t=>cx+(t-pos)*distance;
  const yAt=t=>sky.top+span*.60-(skyGround(t)-1.62)*climb*.66+average*climb*.34-skyGround(t)*climb*.34;
  for(let i=0;i<lastSky;i++){
    if(xAt(i)>w || xAt(i+1)<0) continue;
    skyBridge(xAt(i+.22),xAt(i+.78),t=>yAt(i+.22+t*.56),size/245);
  }
  for(const [i,stop] of skyStops.entries()){
    const x=xAt(i),y=yAt(i);
    const flag=sky.buttons[i].flag;
    flag.hidden=x<5 || x>w-5;
    if(x< -size || x>w+size) continue;
    const [key,sx,sy,sw,sh,ground]=skySprites[stop.sprite];
    const img=skyImage(key);
    const scale=size/sw;
    const top=y-ground*scale;
    if(img.naturalWidth) canvas.drawImage(img,sx,sy,sw,sh,x-size/2,top,size,sh*scale);
    const labelY=Math.max(sky.top+4,top-40);
    flag.style.setProperty("--island-x",x+"px");
    flag.style.top=labelY+"px";
    if(stop.id==="future"){
      for(let j=0;j<22;j++){
        const angle=j*2.4+time/800;
        const radius=(.104+.025*Math.sin(j+time/500))*size;
        pixel(canvas,"#e5ffff",x+Math.cos(angle)*radius-size*.02,y-size*.26+Math.sin(angle)*radius,3,3);
      }
    }
    if(stop.sprite==="rest"){
      for(let j=0;j<25;j++){
        const drop=(time/850+j*.261)%1;
        pixel(canvas,"#c8ffffaa",x+size*(.14+.06*(j%5)/5),y+size*(.05+drop*.18),2,6);
      }
    }
  }
  skyHero(cx,yAt(pos),size*.27,sky.direction,0,sky.walk,time);
}
