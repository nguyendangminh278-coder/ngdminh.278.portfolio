// Spiral and rim adapted from patch-gg/pixelfx, src/fx/arcane/portal.js.
// MIT, Patch and Hugo Duprez. See rooms/PIXELFX-LICENSE.txt.
const portal=document.createElement("canvas");
portal.width=50;portal.height=68;
const gateBrush=portal.getContext("2d");
let portalFrame=-1;
function paintGate(t){
  const frame=Math.floor(t*20)%48;
  if(frame===portalFrame)return;
  portalFrame=frame;
  const phase=frame*Math.PI/24;
  const palette=["#15133d","#312080","#524ac1","#307ddd","#31d3ee","#95fffc","#ffffff"];
  gateBrush.clearRect(0,0,50,68);
  for(let y=-33;y<34;y++)for(let x=-24;x<25;x++){
    const a=Math.atan2(y/29,x/20);
    const r=Math.hypot(y/29,x/20)/(1+.028*Math.cos(a*5-phase*2));
    if(r>1.1)continue;
    const z=-Math.log(Math.max(.021,r)), phi=3*a+6.5*z-3*phase;
    const crest=Math.pow(.5+.5*Math.cos(phi),10);
    const strength=r>.93?5+Math.sin(2*a-4*phase):3*r+crest*r*4;
    gateBrush.fillStyle=palette[Math.min(6,Math.floor(strength))];
    gateBrush.fillRect(x+25,y+34,1,1);
  }
}
function skyGate(ctx,t){
  if(!inView(1289,206,camera,140))return;
  paintGate(t);
  ctx.save();
  ctx.translate(1288,204);
  ctx.rotate(.11);
  ctx.globalCompositeOperation="screen";
  ctx.globalAlpha=.5;
  ctx.drawImage(portal,-43,-59,86,118);
  for(let i=0;i<25;i++){
    const a=i*2.4+t*1.5, r=1+Math.sin(i+t)*.17;
    pixel(ctx,"#cbfffd",Math.cos(a)*41*r,Math.sin(a)*56*r,3,3);
  }
  ctx.restore();
}
function warpClouds(){
  if(reducedMotion.matches)return;
  roomVeil.animate([{opacity:1,background:"#c4ffff",clipPath:"circle(105%)"},
    {opacity:.82,background:"#67cbff",clipPath:"circle(80%)",offset:.35},
    {opacity:0,background:"#9483ff",clipPath:"circle(0%)"}],{duration:680,easing:"ease-in-out"});
}

const koiPixels=[
 "o......ww.....",
 "wo....wwwo....",
 ".ww..owwrowww.",
 "..wooowwrowrwo",
 ".ww..owwrowww.",
 "wo....wwwo....",
 "o......ww....."
];
function swimKoi(ctx,t){
  for(let i=0;i<5;i++){
    const dir=i%2?-1:1;
    const a=dir*t*(.17+.013*i)+i*1.28+.4;
    const lane=dir*10+4*Math.sin(t+i);
    const x=750+(312+lane)*Math.cos(a),y=520+(157+lane)*Math.sin(a);
    if((y>600&&Math.abs(x-746)<63)||(y<465&&Math.abs(x-749)<109))continue;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(Math.atan2(dir*208*Math.cos(a),-dir*280*Math.sin(a)));
    ctx.scale(2.8,2.8);
    ctx.fillStyle="#062c7966";ctx.fillRect(-6,-.4,12,4);
    for(let col=0;col<14;col++){
      const wave=Math.round(Math.sin(t*8+col*.41)*Math.pow(1-col/14,2)*2);
      for(let row=0;row<7;row++){
        const c=koiPixels[row][col];
        if(c===".")continue;
        ctx.fillStyle=c==="o"?"#ff831f":c==="r"?"#ee3818":"#fffbe7";
        ctx.fillRect(col-7,wave+row-3,1.15,1.15);
      }
    }
    ctx.fillStyle="#422346";ctx.fillRect(4,-1,1,1);ctx.fillRect(4,1,1,1);
    ctx.fillStyle="#cdffffbd";ctx.fillRect(-10,-3,4,.6);ctx.fillRect(-9,4,4,.6);
    ctx.restore();
  }
  // The lilies float above the fish.
  for(const [x,y,r] of [[889,373,53],[492,476,34],[457,561,43],[1086,536,34],[979,632,43]]){
    ctx.save();ctx.beginPath();ctx.ellipse(x,y,r,r*.55,0,0,Math.PI*2);ctx.clip();
    ctx.drawImage(valleyWeather.landscape(terrain),0,0,worldWidth,worldHeight);ctx.restore();
  }
}

const slimes=[["#69ef92","#198572"],["#ff8cbc","#ad4178"],["#76dcff","#3765af"]];
function slimePose(t,i){
  // After a short chase the last friend leapfrogs the other two.
  const round=Math.floor(t/9), beat=t%9, slot=(i+round)%3;
  const clock=Math.min(6.6,Math.max(0,beat-slot*.16))/.66;
  const u=Math.min(1,clock%1/.77);
  const jump=Math.max(0,Math.min(1,(beat-7)/1.2));
  const stride=(round*10+Math.floor(clock)+u)*.122;
  const center=.65+stride;
  const gap=56/Math.hypot(451*Math.sin(center),240*Math.cos(center));
  const angle=center+(slot-1+(slot===2?-2:1)*jump)*gap;
  const bounce=4*jump*(1-jump);
  const hop=4*u*(1-u)+bounce*(slot===2?4.9:.48);
  return [750+451*Math.cos(angle),510+(Math.sin(angle)>0?248:222)*Math.sin(angle),hop,beat>8.18&&beat<8.88];
}
function puddleParade(ctx,t){
  slimes.forEach(([jelly,shade],i)=>{
    const [x,y,hop,cheer]=slimePose(t,i);
    if(!inView(x,y,camera,130))return;
    ctx.save();
    ctx.translate(Math.round(x),Math.round(y));
    pixel(ctx,"#712b445e",-15,0,30,5);
    ctx.translate(0,-Math.round(hop*18));
    const stretch=Math.min(1,hop);
    ctx.scale(.95-stretch*.17,.74+stretch*.24);
    if(cheer){
      pixel(ctx,"#ff6895",-7,-51,5,5);pixel(ctx,"#ff6895",2,-51,5,5);
      pixel(ctx,"#ff6895",-6,-47,12,4);pixel(ctx,"#ff6895",-3,-44,6,4);
    }
    const fill=(c,x,y,w,h)=>pixel(ctx,c,x,y,w,h);
    const edge="#312141";
    const rows=[7,11,14,16,17,18,18,15];
    for(const [row,width] of rows.entries()) fill(edge,-width,row*4-31,width*2,6);
    for(const [row,width] of rows.entries()){
      fill(row>4?shade:jelly,2-width,row*4-29,2*width-4,4);
    }
    fill(edge,-13,1,26,2);
    fill(jelly,-10,-9,20,6);
    fill("#fffad7",-9,-23,6,3);
    fill("#fffad7",-12,-20,3,4);
    for(const k of [-1,1]){
      fill(edge,k*6-1,-14,3,Math.sin(t*3+i)>.97?2:6);
      fill("#ff929a",k*10-2,-8,4,2);
    }
    fill(edge,-2,-8,4,2);
    ctx.restore();
  });
}

let fedAt=-Infinity;
function feedSheep(){
  if(performance.now()-fedAt<3000)return;
  fedAt=performance.now();
  pen.marker.textContent="Happy sheep!";
  pen.marker.classList.add('happy');
  pen.marker.setAttribute("aria-live","polite");
  chime("found");
  setTimeout(()=>{pen.marker.textContent="Feed sheep";pen.marker.classList.remove("happy");},3000);
}
function drawFeeding(ctx,time){
  const elapsed=(time-fedAt)/1000;
  if(elapsed<0 || elapsed>3)return;
  const still=reducedMotion.matches;
  ctx.save();
  for(const [i,x] of [437,478].entries()){
    const t=Math.max(0,elapsed-.2*i);
    const u=still?1:Math.min(1,t/.52);
    const y=i?250:261;
    if(t<1.6){
      const xx=x-38*(1-u),yy=y+45*(1-u)-Math.sin(u*Math.PI)*50;
      pixel(ctx,"#633422",xx-5,yy-5,13,11);
      pixel(ctx,"#ff9833",xx-4,yy-4,11,8);
      pixel(ctx,"#ffd86c",xx+1,yy-3,5,2);
      pixel(ctx,"#50de54",xx-7,yy-10,5,7);
      pixel(ctx,"#bbef69",xx-2,yy-12,4,8);
    }
    if(t<.5)continue;
    const h=y-43-(still?0:(t-.5)*23);
    ctx.globalAlpha=Math.min(1,(3-elapsed)*2);
    const rows=["0110110","1221221","1322221","1222221","0122210","0012100","0001000"];
    rows.forEach((row,b)=>[...row].forEach((c,a)=>{
      if(c!=="0")pixel(ctx,["","#51223d","#ff5282","#fff5dd"][c],x+a*3,h+b*3,3,3);
    }));
  }
  ctx.restore();
}
