// Spiral and rim adapted from patch-gg/pixelfx, src/fx/arcane/portal.js.
// MIT, Patch and Hugo Duprez. See rooms/PIXELFX-LICENSE.txt.
const gateIsland=new Image();
gateIsland.src="rooms/sky/islands.png";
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
  if(!inView(1262,230,camera,260))return;
  const float=Math.round(Math.sin(t*1.7)*6);
  ctx.save();
  ctx.translate(1262,310);
  ctx.globalAlpha=.78;
  for(let i=0;i<6;i++){
    ctx.drawImage(puffArt[i%3],-205+38*i+Math.sin(t+i)*12,-257+33*(i%3),200,85);
  }
  ctx.globalAlpha=1;
  if(gateIsland.naturalWidth)ctx.drawImage(gateIsland,1032,500,504,518,-83,-298+float,166,169);
  ctx.fillStyle="#ecffff";
  for(let i=0;i<40;i++){
    const a=i*2.4+t;
    ctx.fillRect(Math.cos(a)*49,-((t*60+i*13)%168),3,4);
  }
  paintGate(t);
  ctx.drawImage(portal,-43,-60,90,115);
  ctx.restore();
}
function warpClouds(){
  if(reducedMotion.matches)return;
  roomVeil.animate([{opacity:1,background:"#c4ffff",clipPath:"circle(105%)"},
    {opacity:.82,background:"#67cbff",clipPath:"circle(80%)",offset:.35},
    {opacity:0,background:"#9483ff",clipPath:"circle(0%)"}],{duration:680,easing:"ease-in-out"});
}
