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
  canvas.restore();
}
