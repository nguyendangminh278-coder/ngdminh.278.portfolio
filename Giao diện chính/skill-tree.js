// A 300 × 270 pixel cutaway of the library. Each bough ends at a selectable skill.
const boughs=[[63,86],[237,86],[56,181],[244,181]];
function knowledgeTree(){
  const tree=node("canvas","","knowledge-tree");
  tree.width=300;tree.height=270;
  const c=tree.getContext("2d");
  const box=(ink,x,y,w,h)=>pixel(c,ink,x,y,w,h);
  let seed=434;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const leaf=["#170f31","#351952","#572873","#8946aa","#c06ed9","#fba8e2"];
  function crown(x,y,r){
    for(let j=0;j<5;j++){
      const width=Math.round(r*(1-j*.105));
      for(let k=-width;k<=width;k+=2){
        const height=Math.round(Math.sqrt(width*width-k*k)*.63);
        const cy=y-r*j*.07;
        box(leaf[j],x+k,cy-height,2,height*2+2);
        if(j>1 && random()>.4)box(leaf[j+1],x+k,cy-height-random()*3,2+random()*3,2);
      }
    }
    for(let n=0;n<r*1.1;n++){
      const px=x+(random()-.5)*1.7*r,py=y-r*.45+random()*r*.7;
      box(leaf[2+Math.floor(random()*4)],px,py,3,2);
    }
  }
  for(const [x,y,r] of [[81,82,68],[214,87,68],[154,64,76],[53,162,49],[253,166,43],[110,130,51],[202,123,44]]){
    for(let j=0;j<21;j++)crown(x+(random()-.5)*r*1.55,y+(random()-.5)*r,r*(.22+random()*.39));
  }
  const bark=["#170e25","#3c1835","#733645","#a55043","#ed9660"];
  function limb(points){
    for(let k=0;k<5;k++)for(let i=1;i<points.length;i++){
      const [x,y,r]=points[i-1], [nx,ny,nr]=points[i];
      for(let j=0;j<=75;j++){
        const t=j/75,w=r+(nr-r)*t,u=x+(nx-x)*t,v=y+(ny-y)*t;
        {
          const width=w*(1-k*.21);
          box(bark[k],u-width-w*k*.115,v-width,2*width+1,2*width+1);
        }
      }
    }
  }
  for(const sign of [-1,1]){
    limb([[150,208,18],[150+sign*28,236,13],[150+sign*78,246,3]]);
    limb([[150,199,13],[150+sign*39,196,10],[150+sign*70,169,6],[150+sign*100,163,2]]);
    limb([[150,169,19],[150+sign*32,135,13],[150+sign*42,96,8],[150+sign*86,79,4]]);
    limb([[150,124,10],[150+sign*25,77,7],[150+sign*18,58,3]]);
  }
  limb([[150,236,28],[155,189,22],[142,146,16],[155,113,12],[150,48,2]]);
  for(let j=0;j<38;j++)crown(150+(random()-.5)*128,21+random()*35,9+random()*18);
  for(const [x,y] of [[106,121],[190,118],[91,202],[210,208],[151,71],[23,115],[271,114]]){
    box("#39152d",x,y-17,1,17);box("#421c24",x-4,y-1,9,13);box("#fe914c",x-3,y,7,10);
    box("#fff5a0",x-2,y+2,5,6);box("#f0bb83",x-5,y,11,1);
  }
  for(const y of [156,178,200]){
    box("#241228",135,y-17,31,18);
    for(let x=137;x<164;x+=4){
      const height=8+Math.floor(random()*7);
      box(["#ffe289","#bf4d64","#8ebbc1","#9374e8"][Math.floor(random()*4)],x,y-height,3,height);
      box("#fff1a9",x,y-height+2,3,1);
    }
    box("#f4b564",130,y,40,2);
    box("#622344",130,y+2,40,3);
  }
  c.clearRect(0,248,300,22);
  for(let i=0;i<220;i++){
    const x=150+(random()-.5)*232;
    box(["#432059","#974297","#f8aaec","#ffdc90"][i%4],x,247+random()*10-Math.abs(x-150)*.04,3,2);
  }
  return tree;
}
