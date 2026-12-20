// Each path is recorded on a 384 × 256 grid, from the entrance to the threshold.
const districts={
  about:{
    banner:"Under the cherry tree",
    stops:[
      ["story","Home","My Story",[[192,218],[189,191],[152,174],[117,161],[102,141]]],
      ["workflow","Guildhall","My Workflow",[[192,218],[189,191],[227,174],[257,161],[279,141]]]
    ]
  },
  contact:{
    banner:"Where should we meet?",
    stops:[
      ["letter","Strategy HQ","PM · PO · BA",[[192,218],[159,182],[143,160],[92,145],[72,124]]],
      ["tarot","Mystic Sanctuary","Tarot",[[192,218],[153,186],[144,152],[157,137],[192,126],[192,101]]],
      ["radio","Creative Studio","Marketing · Media",[[192,218],[227,182],[241,160],[293,145],[314,124]]]
    ]
  }
};
function enterDistrict(){
  const room=interior,zone=room.zone=districts[room.id];
  room.actor.y=218;
  const wrap=node("section","","district");
  const landscape=node("div","","landscape");
  const title=node("h2",zone.banner);
  const menu=node("div","","district-menu");
  for(const [i,[key,name,sub,path]] of zone.stops.entries()){
    const [x,y]=path.at(-1);
    const door=node("button",name,"district-door");
    door.style.left=x/3.84+"%";door.style.top=y/2.56+"%";
    door.onclick=()=>choosePath(i);
    const tab=node("button","","district-tab");
    tab.append(relicIcon([5,8,1][i]),node("strong",name),node("small",sub));
    tab.onclick=door.onclick;
    tab.setAttribute("aria-label",EXHIBITS[key].title);
    menu.append(tab);landscape.append(door);
  }
  wrap.append(title,landscape,menu);
  interiorMarkers.append(wrap);
  room.landscape=landscape;
  room.menu=menu;
  room.current=-1;
  room.trail=[];
  room.walked=[];
}
function choosePath(index){
  const room=interior;
  const [key,,,path]=room.zone.stops[index];
  if(room.current===index&&!room.trail.length)return openExhibit(key);
  if(room.trail.length)return;
  const a=room.actor;
  const route=room.walked.slice().reverse();
  if(route.length && Math.hypot(a.x-route[0][0],a.y-route[0][1])<1)route.shift();
  room.trail=route.concat(path.slice(1));
  room.current=index;
  room.walked=[];
  for(const [i,tab] of [...room.menu.children].entries())tab.setAttribute("aria-pressed",String(index===i));
  map.focus({preventScroll:true});
}
function walkDistrict(dx,dy,dt){
  const r=interior,a=r.actor;
  a.step=0;
  if(dx||dy){
    if(dy>0){leaveRoom();return;}
    const pick=dx<0?0:dx>0?r.zone.stops.length-1:1;
    if(r.current!==pick||!r.trail.length)choosePath(pick);
    clearInputs();
  }
  if(!r.trail.length)return;
  const [x,y]=r.trail[0];
  a.dx=x-a.x;a.dy=y-a.y;
  const dist=Math.hypot(a.dx,a.dy),n=reducedMotion.matches?1:Math.min(1,dt*205/(dist||1));
  a.x+=a.dx*n;a.y+=a.dy*n;a.step=1;
  if(n>=1){
    r.trail.shift();
    const path=r.zone.stops[r.current][3];
    if(r.trail.length<path.length-1)r.walked=path.slice(0,path.length-r.trail.length);
    if(!r.trail.length){a.step=0;a.dy=-1;a.dx=0;openExhibit(r.zone.stops[r.current][0]);}
  }
}
function drawDistrict(time){
  const r=interior,rect=r.landscape.getBoundingClientRect(),scale=map.width/screen.clientWidth;
  canvas.setTransform(1,0,0,1,0,0);
  const img=roomImages[r.room.asset];
  const scaleBG=Math.max(map.width/img.width,map.height/img.height);
  const w=img.width*scaleBG,h=img.height*scaleBG;
  canvas.drawImage(img,(map.width-w)/2,(map.height-h)/2,w,h);
  pixel(canvas,"#151127d9",0,0,map.width,map.height);
  canvas.setTransform(scale*rect.width/384,0,0,map.height/screen.clientHeight*rect.height/256,rect.left*scale,rect.top*map.height/screen.clientHeight);
  canvas.drawImage(img,0,0,384,256);
  const t=reducedMotion.matches?0:time*.001;
  if(r.id==="about")for(let i=0;i<27;i++){
    const u=(i*.437+t*.115)%1;
    pixel(canvas,"#ffb3c7",100+variation(i,8)*150+Math.sin(i+t*1.5)*9+u*25,37+135*u,2,1);
  }
  if(r.id==="contact"){
    for(let i=0;i<18;i++){
      const u=(i*.38+t*1.7)%1;
      pixel(canvas,"#ccffffbb",192+Math.cos(i)*15*(1+u*.24),143+u*u*15,1,2);
    }
  }
  for(let j=0;j<28;j++){
    const u=(j*.362+t*.12)%1;
    if(u>.08&&u<.82)pixel(canvas,"#fff4b0ce",(j*53)%372+5*Math.sin(6*u+j),185-u*125,1.2,1.2);
  }
  drawHero(canvas,r.actor,time);
}
