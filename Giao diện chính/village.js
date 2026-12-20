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

// Replace the four painted koi with water samples from the same bend.
const koiBeds=[[523,495,-.45,488,601],[1005,494,.43,1041,600],[617,774,.34,487,614],[882,785,-.38,1041,615]];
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
  for(const [x,y,rotation,sx,sy] of koiBeds){
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(rotation);
    ctx.beginPath();ctx.ellipse(0,0,32,12,0,0,Math.PI*2);ctx.clip();
    ctx.drawImage(terrain,sx-18,sy-9,36,18,-33,-13,66,26);
    ctx.restore();
  }
  for(let i=0;i<5;i++){
    const dir=i%2?-1:1;
    const a=dir*t*(.17+.013*i)+i*1.28+.4;
    const lane=dir*10+4*Math.sin(t+i);
    const x=761+(280+lane)*Math.cos(a),y=596+(208+lane)*Math.sin(a);
    if((y>715&&Math.abs(x-767)<74)||(y<485&&Math.abs(x-762)<128))continue;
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
  for(const [x,y,r] of [[489,534,20],[1023,535,22],[495,686,20],[1040,668,20],[595,424,32],[949,433,32],[483,547,33],[525,713,29],[984,735,28],[1044,552,32],[657,803,19]]){
    ctx.save();ctx.beginPath();ctx.ellipse(x,y,r,r*.55,0,0,Math.PI*2);ctx.clip();
    ctx.drawImage(terrain,0,0);ctx.restore();
  }
}
