// Each path is recorded on a 384 × 256 grid, from the entrance to the threshold.
const districts={
  about:{
    banner:"Under the cherry tree",
    stops:[
      ["story","Home","My Story"],
      ["workflow","Guildhall","My Workflow"]
    ]
  },
  contact:{
    banner:"Where should we meet?",
    stops:[
      ["letter","Strategy HQ","PM · PO · BA"],
      ["tarot","Mystic Sanctuary","Tarot"],
      ["radio","Creative Studio","Marketing · Media"]
    ]
  }
};
function enterDistrict(){
  const r=interior;
  r.zone=districts[r.id];
  r.actor.y=218;
  r.current=-1;

  r.nodes=[];
  r.edges=[];
  // A connected footpath graph lets both taps and movement keys use the same paths.
  function point(x,y){
    let n=r.nodes.find(p=>p.x===x && p.y===y);
    if(!n){n={x,y,links:[]};r.nodes.push(n);}
    return n;
  }
  function connect(a,b){
    if(a.links.includes(b))return;
    a.links.push(b);b.links.push(a);r.edges.push([a,b]);
  }
  const center=point(192,194);
  r.exit=point(192,244);
  connect(center,r.exit);
  const paths=r.id==="about" ?
    [[[153,172],[117,161],[102,141]],[[227,174],[257,161],[279,141]]] :
    [[[159,181],[143,160],[92,145],[72,124]],[[159,181],[143,160],[156,133],[192,121],[192,101]],[[227,181],[241,160],[293,145],[314,124]]];
  const wrap=node("section","","district");
  const menu=node("div","","district-menu");
  r.doors=paths.map((points,i)=>{
    let prev=center;
    for(const [x,y] of points){
      const next=point(x,y); connect(prev,next);prev=next;
    }
    const [id,name,sub]=r.zone.stops[i];
    const door=node("button",name,"district-door");
    const tab=node("button",sub,"district-tab");
    tab.setAttribute("aria-label",EXHIBITS[id].title);
    door.onclick=tab.onclick=()=>choosePath(i);
    wrap.append(door);menu.append(tab);
    return {door,tab,end:prev,id};
  });

  wrap.append(menu);
  interiorMarkers.append(wrap);
  r.edge=r.edges[0];r.trail=[];
  status.textContent="Walk to a door or choose a sign.";
}
function choosePath(index){
  const r=interior,a=r.actor,goal=r.doors[index];
  if(Math.hypot(goal.end.x-a.x,goal.end.y-a.y)<4)return openExhibit(goal.id);
  const queue=r.edge.slice().sort((b,c)=>Math.hypot(a.x-b.x,a.y-b.y)-Math.hypot(a.x-c.x,a.y-c.y)).map(n=>[n]),seen=new Set(r.edge);
  for(const path of queue){
    const last=path.at(-1);
    if(last===goal.end){r.trail=path;break;}
    for(const n of last.links)if(!seen.has(n)){seen.add(n);queue.push([...path,n]);}
  }
  r.current=index;
  clearInputs();map.focus({preventScroll:true});
}
function walkDistrict(dx,dy,dt){
  const r=interior,a=r.actor;
  a.step=0;
  const manual=dx||dy;
  if(manual)r.trail=[];
  let budget=dt*(manual?94:164);
  while(budget>0){
    const at=r.edge.find(n=>n.x===a.x && n.y===a.y);
    const score=n=>(dx*(n.x-a.x)+dy*(n.y-a.y))/Math.hypot(n.x-a.x,n.y-a.y);
    const options=at?at.links:r.edge;
    const n=manual ? (dx && !dy && r.edge.includes(r.exit) && !at ? r.nodes[0] : options.filter(o=>score(o)>.12).sort((b,c)=>score(c)-score(b))[0]) : r.trail[0];
    if(!n)break;
    if(at && at!==n)r.edge=[at,n];
    const x=n.x-a.x,y=n.y-a.y,dist=Math.hypot(x,y);
    if(dist){a.dx=x;a.dy=y;a.step=1;}
    if(dist>budget){a.x+=x*budget/dist;a.y+=y*budget/dist;break;}
    budget-=dist;a.x=n.x;a.y=n.y;
    if(!manual)r.trail.shift();
    if(n===r.exit){leaveRoom();return;}
    const i=r.doors.findIndex(d=>d.end===n);
    if(i>=0){
      a.step=0;r.current=i;r.trail=[];
      openExhibit(r.doors[i].id);return;
    }
  }
}
function drawDistrict(time){
  const r=interior,w=screen.clientWidth,h=screen.clientHeight;
  const img=roomImages[r.room.asset];
  const scale=Math.max(w/384,h/256);
  const left=Math.max(w-384*scale,Math.min(0,w/2-r.actor.x*scale));
  const top=Math.max(h-256*scale,Math.min(0,h*.77-r.actor.y*scale));
  canvas.setTransform(map.width/w*scale,0,0,map.height/h*scale,left*map.width/w,top*map.height/h);
  canvas.drawImage(img,0,0,384,256);
  for(const {door,end} of r.doors){
    door.style.left=left+end.x*scale+"px";
    door.style.top=top+(end.y-36)*scale+"px";
  }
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
  canvas.save();canvas.translate(r.actor.x,r.actor.y);canvas.scale(.68,.68);
  drawHero(canvas,{...r.actor,x:0,y:0},time);canvas.restore();
}
