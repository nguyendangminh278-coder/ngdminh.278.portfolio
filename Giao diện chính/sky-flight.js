// Small offscreen renderer. The map composites the dragon between cloud banks.
let dragonFrame,flightStarted=false;
async function prepareFlight(){
  if(flightStarted || location.protocol==="file:") return;
  flightStarted=true;
  try{
    const [THREE,{GLTFLoader}]=await Promise.all([
      import("three"),import("../assets/vendor/three/examples/jsm/loaders/GLTFLoader.js")
    ]);
    const {scene:dragon}=await new GLTFLoader().loadAsync("../assets/3d/water-dragon.glb");
    const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power",preserveDrawingBuffer:true});
    renderer.setSize(140,140,false);
    const stage=new THREE.Scene();
    const camera=new THREE.OrthographicCamera(-1.9,1.9,1.9,-1.9,.1,20);
    camera.position.set(-4,1,4);
    camera.lookAt(0,0,0);
    const sun=new THREE.DirectionalLight(0xfff1c2,2.2);
    sun.position.set(-2,5,4);
    stage.add(dragon,sun,new THREE.HemisphereLight(0xebffff,0x9f82c9,2));
    const fins=[-1,1].map(sign=>{
      const joint=new THREE.Group();
      joint.position.set(sign*.35,-.05,.09);
      dragon.add(joint);
      const name=sign<0?"FinLeft":"FinRight";
      for(const part of [name,name+"Tip"]){
        const mesh=dragon.getObjectByName(part);
        if(mesh) joint.attach(mesh);
      }
      return {joint,sign};
    });
    const tail=["Tail","TailFin"].map(name=>{
      const positions=dragon.getObjectByName(name).geometry.attributes.position;
      return {positions,base:positions.array.slice()};
    });
    let last=-1;
    dragonFrame=t=>{
      if(last<0 || Math.abs(t-last)>.04){
        last=t;
        dragon.rotation.set(.34+.08*Math.sin(3*t),.16*Math.cos(2*t),-.35);
        for(const {joint,sign} of fins) joint.rotation.z=sign*Math.sin(7*t)*.52;
        for(const {positions,base} of tail){
          for(let n=0;n<base.length;n+=3){
            const strength=Math.max(0,-base[n+1]-.38);
            positions.array[n]=base[n]+strength*.25*Math.sin(t*5+base[n+1]*3);
            positions.array[n+2]=base[n+2]+strength*.19*Math.cos(t*5+base[n+1]*3);
          }
          positions.needsUpdate=true;
        }
        renderer.render(stage,camera);
      }
      return renderer.domElement;
    };
  }catch(e){console.warn("Dùng rồng pixel khi thiếu WebGL.",e.message);}
}

function cloudPuff(seed){
  const sheet=document.createElement("canvas");
  sheet.width=110;sheet.height=40;
  const ctx=sheet.getContext("2d");
  const lobes=[[16,27,8],[26,23,12],[39,19,16],[54,22,12],[68,20,14],[82,26,9],[96,29,5]];
  for(const [offset,color] of [[4,"#b4c4ff"],[2,"#ecdbff"],[0,"#fff6ec"],[-1,"#ffffff"]]){
    ctx.fillStyle=color;
    for(const [x,y,r] of lobes){
      const shift=Math.round(Math.sin(x*seed)*r*.24);
      for(let j=-r;j<=r;j++){
        const dy=y+j+offset+shift;
        if(dy>30+offset)break;
        const dx=Math.floor(Math.sqrt(r*r-j*j));
        ctx.fillRect(x-dx,dy,dx*2,1);
      }
    }
    ctx.fillRect(3+offset,29+offset,100-2*offset,2);
    ctx.fillRect(19,32+offset,34,1);
  }
  return sheet;
}
const puffArt=[1,2,3].map(cloudPuff);
function paintFlight(time,w,top,span,pos){
  const t=time*.001;
  canvas.save();
  canvas.imageSmoothingEnabled=false;
  for(let i=0;i<10;i++){
    const s=Math.min(w*.003,2.6)*(.56+.14*(i%4));
    const cycle=w+120*s;
    const x=((i*.377*cycle+t*(6+i*1.8)-pos*(10+i*5))%cycle+cycle)%cycle-110*s;
    const y=top+span*((i*.29+.04)%1)-18*s;
    canvas.globalAlpha=.4+.08*(i%4);
    canvas.drawImage(puffArt[i%3],x,y,110*s,40*s);
  }
  const size=Math.min(128,span*.28,w*.195);
  const angle=t*.215-.86;
  const x=w*(.5+.41*Math.sin(angle));
  const y=top+span*(span<320?.075:.14)+Math.sin(t*1.7)*size*.16;
  canvas.globalAlpha=1;
  canvas.translate(x,y);
  canvas.scale(Math.cos(angle)<0?-1:1,1);
  for(let n=1;n<=6;n++){
    const p=(t*.75+n/6)%1;
    canvas.strokeStyle="#f9ffff";
    canvas.globalAlpha=.9-p*.85;
    canvas.beginPath();
    canvas.arc(-size*(.3+p*.87),size*(.22-p*.27+Math.sin(n+t)*.09),2+n%3,0,Math.PI*2);
    canvas.stroke();
  }
  canvas.globalAlpha=1;
  if(dragonFrame) canvas.drawImage(dragonFrame(t),-size/2,-size/2,size,size);
  else{
    // Offline fallback when file URLs cannot load WebGL modules.
    canvas.scale(size/32,size/32);
    for(let i=14;i>0;i--){
      const r=1+(14-i)*.14;
      const py=Math.sin(i*.46-t*4)*2+i*.18;
      pixel(canvas,"#173255",-i-r,py-r-1,r*2+2,r*2+3);
      pixel(canvas,"#49e2db",-i-r+1,py-r,r*2,r*2);
      pixel(canvas,"#fff6cc",-i-r+1,py+r,r*2,1);
    }
    const face=["..y.....y....","..yy...yy....","...bybbybb...","..bcccccccb..",".bchhccccccb.","bbccccccbbcb.","bcccccccbwcb.",".bcccccbbbbbb","..bcccchhhhbb","...bhhhhhhhb.","....bbbbbbb.."];
    const palette={y:"#fcb347",b:"#212449",c:"#48d8d6",h:"#fff6c2",w:"#fff"};
    face.forEach((row,j)=>[...row].forEach((c,i)=>{if(palette[c])pixel(canvas,palette[c],i-2,j-8,1,1);}));
  }
  canvas.restore();
}
