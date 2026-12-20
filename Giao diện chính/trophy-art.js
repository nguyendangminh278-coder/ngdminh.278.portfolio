// The sprite origin is the centre of the pedestal at floor level.
const trophyStyles = {
  pmo: ["#ffffdc","#fdac42","#9f3b32","#402249"],
  chip: ["#c8ffff","#36d7e2","#116587","#142345"],
  crystal: ["#f7deff","#c48aff","#7436bc","#421956"],
  excel: ["#e2ffed","#49d795","#0b825e","#093b3c"],
  word: ["#e9f7ff","#60baff","#235dc4","#1a2759"],
  marketing: ["#fff4c4","#ff8161","#cc3b52","#571d42"],
  flag: ["#fff7ab","#ffbf43","#b65621","#492539"],
  mistalent: ["#f4ffff","#b4e2ff","#6589c9","#293361"],
  "z-final": ["#ffef99","#ffad26","#ae4d1c","#48202a"],
  "z-hack": ["#d7fff3","#68deb3","#248685","#133847"]
};
function trophyStyle(id) {
  if (["scrum","atlassian","pendo-pm","pendo-analytics"].includes(id)) return "pmo";
  if (["claude","google","ibm-ai","openai"].includes(id)) return "chip";
  if (["agile","pwc","deloitte","cbap"].includes(id)) return "crystal";
  return ["ielts","korean"].includes(id) ? "flag" : id;
}
function insignia(rect,style,id) {
  const [light,body,dark,ink]=trophyStyles[style];
  if(style==="pmo"){
    if(id==="scrum"){
      for(let i=0;i<12;i++)rect("#105289",Math.cos(i*.524)*9-3,Math.sin(i*.524)*9-29,6,6);
      rect("#75bc52",-7,-33,14,14);
      for(const [x,y] of [[-5,-26],[-3,-24],[-1,-26],[1,-28],[3,-30]])rect(light,x,y,3,3);
      return;
    }
    if(id==="atlassian"){
      rect("#3278b1",-14,-29,28,10);rect("#3278b1",-8,-37,16,14);
      rect("#fffef5",-12,-28,24,7);rect("#fffef5",-6,-35,12,10);return;
    }
    if(id==="pendo-analytics"){
      for(let i=0;i<3;i++)rect(["#68ffee","#db55a2","#f5f0ff"][i],-10+i*7,-27-i*5,6,10+i*5);
      return;
    }
    rect(ink,-10,-37,20,22);
    rect(light,-8,-35,16,18);
    rect(dark,-5,-39,10,6);
    for(let n=0;n<3;n++){
      rect("#278670",-6,-30+n*5,3,3);
      rect(body,-1,-30+n*5,7,2);
    }
  } else if (style==="chip") {
    // A smiling processor with gold pins and a pair of antennae.
    for (let i=-7;i<=7;i+=4) {
      rect("#ffc458",i,-37,2,22);
      rect("#ffc458",-13,i-26,26,2);
    }
    rect(ink,-11,-35,22,18);
    rect(body,-10,-34,20,16);
    rect(light,-9,-34,17,2);
    rect(dark,-8,-31,16,11);
    rect(ink,-7,-30,14,9);
    for (const x of [-5,3]) rect(light,x,-28,2,4);
    rect("#54ffd9",-2,-24,4,1);
    rect(light,0,-40,1,4);
    rect("#ffcb65",-1,-41,3,3);
  } else if(style==="crystal") {
    for (const [x,h] of [[-9,8],[-2,14],[5,20]]) {
      rect(ink,x-1,-20-h,7,h+2);
      rect(body,x,-19-h,5,h);
      rect(light,x,-19-h,5,2);
      rect(dark,x+3,-16-h,2,h-3);
    }
    for(let i=0;i<5;i++) rect("#ffdb73",i*4-11,-30-i*2,4,2);
    rect("#fff4a9",-11,-21,23,2);
  } else if(style==="word" || style==="excel") {
    rect(ink,-10,-37,21,19);
    rect(light,-9,-36,19,17);
    for(let y=-33;y<=-22;y+=4) rect(dark,-6,y,15,2);
    if (style==="excel") for(const x of [3,6]) rect(dark,x,-33,1,13);
    rect(ink,-15,-34,17,17);
    rect(dark,-14,-33,15,15);
    rect(body,-14,-33,15,2);
    const glyph=style==="word" ? ["10001","10001","10101","10101","01010"] :
      ["10001","01010","00100","01010","10001"];
    glyph.forEach((row,y)=>[...row].forEach((bit,x)=>{
      if(bit==="1") rect(light,-12+2*x,-30+2*y,2,2);
    }));
  } else if(style==="marketing") {
    for(let i=0;i<6;i++){
      rect(ink,-9+3*i,-30-i,4,10+2*i);
      rect(body,-9+3*i,-29-i,3,8+2*i);
      rect(light,-9+3*i,-29-i,3,2);
    }
    rect(ink,8,-37,5,24);
    rect("#ffd06c",8,-36,3,22);
    rect(ink,-14,-31,7,12);
    rect(light,-13,-30,5,9);
    for(const y of [-34,-27,-20]) rect("#ffe780",15,y,4,2);
  } else if(style==="flag") {
    // Language pennant on a brass pole.
    rect(ink,-14,-40,3,31);
    rect(body,-13,-40,1,31);
    rect(light,-14,-40,3,3);
    rect(ink,-12,-38,27,18);
    const korean=id==="korean";
    rect(korean?"#fff":"#163783",-11,-37,25,16);
    if(korean) {
      for(const x of [-9,8]) for(const y of [-35,-26]){
        rect("#161c38",x,y,3,1);
        rect("#161c38",x+1,y+2,3,1);
      }
      rect("#dc2441",-2,-33,7,4);
      rect("#dc2441",-3,-32,9,3);
      rect("#1449a4",-2,-29,7,4);
      rect("#1449a4",-3,-29,9,3);
      rect("#dc2441",-2,-30,4,3);
      rect("#1449a4",2,-31,3,3);
    } else {
      for(let i=0;i<12;i++){
        for(const y of [-37+i,-24-i]){
          rect("#fff",-11+2*i,y,2,3);
          rect("#ec2443",-11+2*i,y+1,2,1);
        }
      }
      rect("#fff",-1,-37,6,16);
      rect("#fff",-11,-32,25,6);
      rect("#ed2144",0,-37,4,16);
      rect("#ed2144",-11,-31,25,4);
    }
  } else {
    for (const f of [-1,1]) {
      for(let i=0;i<5;i++){
        const x=f*(14+i);
        rect(body,x-1,-20-i*2,2,3);
        rect(light,x+(f<0?-3:0),-20-i*2,4,1);
      }
    }
    rect(light,-1,-30,3,9);
    rect(light,-4,-27,9,3);
    if(style==="z-final"){
      for(const x of [-7,0,7]) rect(light,x-1,-41,3,6);
      rect(body,-8,-38,17,3);
    }
  }
}

// Both collision tests and rendering share the same openings onto the aisle.
const galleryRails = [
  [20,62,157,62], [227,62,364,62],
  [20,179,157,179], [227,179,364,179],
  [20,245,157,245], [227,245,364,245],
  [20,62,20,245], [364,62,364,245],
  [157,62,157,107], [227,62,227,107],
  [157,139,157,179], [227,139,227,179],
  [157,179,157,212], [227,179,227,199],
  [227,223,227,245],
  [68,179,68,209], [111,62,111,108], [111,135,111,179]
];
function byRail(x,y) {
  return galleryRails.some(([x1,y1,x2,y2])=>x>=x1-3 && x<=x2+3 && y>=y1-3 && y<=y2+3);
}
function drawRails() {
  for(const [x,y,endX,endY] of galleryRails){
    const across=endX>x;
    const length=across?endX-x:endY-y;
    const spans=Math.ceil(length/24);
    for(let i=0;i<spans;i++) {
      for(let j=0;j<length/spans;j++){
        const d=i*length/spans+j;
        const px=across?x+d:x;
        const py=(across?y:y+d)-7+Math.sin(j*spans*Math.PI/length)*3;
        pixel(canvas,"#321831",px-1,py,3,3);
        pixel(canvas,"#bc4d52",px,py,2,2);
        pixel(canvas,"#ff975f",px,py,1,1);
      }
    }
    for(let i=0;i<=spans;i++){
      const px=x+(endX-x)*i/spans, py=y+(endY-y)*i/spans;
      pixel(canvas,"#391e26",px-3,py-2,7,3);
      pixel(canvas,"#713521",px-2,py-10,5,10);
      pixel(canvas,"#ffd675",px-1,py-9,2,8);
      pixel(canvas,"#f49a3e",px-2,py-11,5,4);
      pixel(canvas,"#ffefa9",px-1,py-12,3,3);
    }
  }
}
