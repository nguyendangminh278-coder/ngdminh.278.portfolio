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
    ctx.drawImage(valleyWeather.landscape(terrain),0,0);ctx.restore();
  }
}

const slimes=[
  ["#69ef92","#198572",.13],["#ff8cbc","#ad4178",1.05],
  ["#76dcff","#3765af",2.9],["#da99ff","#7b45a2",4.7]
];
function slimePose(t,i){
  const period=.68+i*.06;
  const clock=t/period;
  const u=clock%1;
  const progress=Math.min(1,u/.76);
  const angle=slimes[i][2]+(i%2?1:-1)*(Math.floor(clock)+progress)*Math.PI/27;
  return [750+451*Math.cos(angle),510+(Math.sin(angle)>0?248:222)*Math.sin(angle),4*progress*(1-progress)];
}
function puddleParade(ctx,t){
  slimes.forEach(([jelly,shade],i)=>{
    const [x,y,hop]=slimePose(t,i);
    if(!inView(x,y,camera,50)||Math.hypot(x-player.x,y-player.y)<38)return;
    ctx.save();
    ctx.translate(Math.round(x),Math.round(y));
    pixel(ctx,"#712b445e",-16,0,32,6);
    ctx.translate(0,-Math.round(hop*19));
    ctx.scale(1.15-hop*.23,.84+hop*.28);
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
