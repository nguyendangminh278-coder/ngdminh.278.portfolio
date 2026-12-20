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
  ["beginnings","market",0,"HSA Education","Sales",0,[60]],
  ["support","school",1.2,"HSA & HỌC IZ","Student Support & Content",1,[60,61,62]],
  ["manager","castle",2.65,"HỌC IZ","Operations Manager",3,[63]],
  ["pause","rest",-.35,"Rest Stop","A short break"],
  ["turning","mill",.12,"ABIT Education","Seeding Team Leader",4,[]],
  ["statistics","bureau",1,"City Statistics Office","Statistics Collaborator",5,[64]],
  ["derivatives","metal",1.83,"Stavian Industrial Metal","Derivatives Intern",6,[],"../assets/logos/stavian-industrial-metal.png"],
  ["current","lab",2.95,"FPT IS","Business Analyst Intern",7,[],"../assets/logos/fpt-is.svg"],
  ["future","gate",3.6,"Future","Towards South Korea"]
].map(([id,sprite,height,name,role,job,evidence,image],i)=>{
  const note=chapters[i][2];
  if(job===undefined)return {id,sprite,height,name,role,note};
  const [date,,text,links]=WORK_JOURNEY[job];
  const page=sourceWorkPage(role,date,text,evidence,links);
  if(image)page.image=image;
  return {id,sprite,height,name,role,note,pages:[page]};
});
const lastSky = skyStops.length-1;
for (const stop of skyStops) {
  EXHIBITS[stop.id] = { title:stop.name+" · "+stop.role, kind:"log", seal:"sun",
    pages:stop.pages || [{title:stop.name,text:stop.note}] };
}

const skyImages={};
function skyImage(key) {
  if (!skyImages[key]) skyImages[key]=loadImage("rooms/sky/"+key+".webp");
  return skyImages[key];
}
function enterSky(future=false) {
  if(!future) for(const key of ["sky","islands","offices"]) skyImage(key);
  const start=future?lastSky:0;
  const sky=interior.sky={pos:start, target:start, index:-1, scene:null, direction:1};
  const ui=document.createElement("div");
  ui.className="sky-ui";
  ui.innerHTML=`
    <nav class="sky-route" aria-label="Career stops"></nav>
    <div class="sky-labels"></div>
    <div class="sky-loading" role="status" hidden></div>
    <section class="sky-caption">
      <button class="sky-cover" aria-label="Read the Sky Journal"></button>
      <div class="sky-text" aria-live="polite">
        <div class="sky-date"></div><h2></h2><p></p>
      </div>
      <div class="sky-actions">
        <button class="sky-prev" aria-label="Previous stop">←</button>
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
  sky.next.onclick=()=>walkToSky(sky.index+1);
  sky.inspect.onclick=inspectSky;
  sky.cover=ui.querySelector(".sky-cover");
  sky.cover.onclick=inspectSky;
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
    flag.setAttribute("aria-label","Explore "+title);
    ui.querySelector(".sky-labels").append(flag);
    return {dot,flag};
  });
  sky.resize=new ResizeObserver(()=>sizeSky(sky));
  sky.resize.observe(ui);
  sky.resize.observe(sky.route);
  sky.resize.observe(document.querySelector(".map-top"));
  sky.resize.observe(ui.querySelector(".sky-caption"));
  sky.returns=[-1,lastSky+1].map(n=>{
    const flag=node("button",n<0?"← Main hall":"Return tower →","sky-flag return-flag");
    flag.onclick=()=>walkToSky(n);
    ui.querySelector(".sky-labels").append(flag);
    return flag;
  });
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
  sky.target=Math.max(-1,Math.min(lastSky+1,index));
  if(reducedMotion.matches && index>=0 && index<=lastSky) sky.pos=sky.target;
  map.focus({preventScroll:true});
}
function skyCaption(index) {
  const sky=interior.sky;
  const stop=skyStops[index];
  const ui=sky.ui;
  sky.index=index;
  const date=stop.pages?.[0]?.subtitle;
  sky.cover.replaceChildren(chapterArt(index));
  ui.querySelector(".sky-date").textContent="Chapter 0"+(index+1)+"   ·   "+stop.role+(date?"   /   "+(index===1?"2023 – 2024":date):"");
  ui.querySelector("h2").textContent=chapters[index][0];
  ui.querySelector("p").textContent=chapters[index][1];
  sky.inspect.textContent=stop.id==="future"?"E · Future":stop.id==="pause"?"E · Take a break":"E · Read book";
  sky.next.textContent=index===lastSky?"Tower →":"Onward →";
  sky.prev.textContent=index===0?"← Hall":"←";
  sky.prev.setAttribute("aria-label",index===0?"Return to main hall":"Previous stop");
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
    sky.target=Math.max(-1,Math.min(lastSky+1,sky.target));
  }
  const step=Math.min(Math.abs(sky.target-old),dt*(direction?1.04:1.42));
  sky.pos=step===Math.abs(sky.target-old)?sky.target:old+Math.sign(sky.target-old)*step;
  sky.walk=old!==sky.pos;
  if(sky.walk) sky.direction=Math.sign(sky.pos-old);
  if(sky.pos<=-1 || sky.pos>=lastSky+1){leaveRoom();return;}
  const index=Math.max(0,Math.min(lastSky,Math.round(sky.pos)));
  if(sky.index!==index)skyCaption(index);
  if(sky.pos===sky.target) {
    if(old!==sky.pos) chime("select");
    if(sky.inspectOnArrival) inspectSky();
  }
}
function inspectSky() {
  const sky=interior.sky;
  if(sky.scene) return closeVista();
  if(sky.pos<0 || sky.pos>lastSky)return;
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
  if(future) history.replaceState(history.state,"","#future");
  sky.ui.querySelector(".sky-date").textContent=future?"FUTURE HORIZON   ·   SEOUL":"HỌC IZ   /   AFTER THE FIRST CLIMB";
  sky.ui.querySelector("h2").textContent=future?"See You in Seoul":"A pause above the clouds";
  sky.ui.querySelector("p").textContent=future?chapters[lastSky].slice(2,4).join(" "):chapters[3].slice(2,4).join(" ");
  sky.inspect.textContent=future?"Back to gate":"Continue";
  playThreshold();
  chime("found");
}
function closeVista() {
  const sky=interior.sky;
  const rest=sky.scene==="pause";
  sky.scene=null;
  delete document.body.dataset.vista;
  history.replaceState(history.state,"","#work");
  skyCaption(sky.index);
  if(rest) walkToSky(sky.index+1);
  playThreshold();
  map.focus({preventScroll:true});
}

// Path height is shared by the planks and the actor's feet.
function skyGround(position) {
  if(position<0)return position*1.15;
  if(position>lastSky)return skyStops[lastSky].height-(position-lastSky)*1.35;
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
    const text=pending.some(img=>img.complete)?"Scene unavailable. Reload to try again.":"Loading the sky…";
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
  const bias=Math.min(.06*w, distance*.22);
  const cx=w/2+bias*(Math.max(0,1-focus)-Math.max(0,focus-lastSky+1))*-1;
  const average=skyGround(pos);
  const xAt=t=>cx+(t-pos)*distance;
  const yAt=t=>sky.top+span*.60-(skyGround(t)-1.62)*climb*.66+average*climb*.34-skyGround(t)*climb*.34;
  for(let i=-1;i<=lastSky;i++){
    if(xAt(i)>w || xAt(i+1)<0) continue;
    const a=i+(i<0 ? .17 : .22),b=i+(i===lastSky ? .83 : .78);
    skyBridge(xAt(a),xAt(b),t=>yAt(a+t*(b-a)),size/245);
  }
  for(const [j,i] of [-1,lastSky+1].entries()){
    const x=xAt(i),y=yAt(i),flag=sky.returns[j];
    flag.hidden=x<-10 || x>w+10;
    if(x<-size || x>w+size)continue;
    // The valley tower shares the gold-roofed castle silhouette.
    const [key,sx,sy,sw,sh,ground]=skySprites[j?"castle":"gate"];
    const k=size*.84/sw;
    canvas.drawImage(skyImage(key),sx,sy,sw,sh,x-sw*k/2,y-ground*k,sw*k,sh*k);
    flag.style.setProperty("--island-x",x+"px");
    flag.style.top=Math.max(sky.top+4,y-ground*k-38)+"px";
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
