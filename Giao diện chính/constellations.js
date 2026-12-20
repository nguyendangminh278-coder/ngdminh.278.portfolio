const schoolYears=[
  ["2016 – 2019","Quang Trung Secondary School"],
  ["2018 – 2019","The city-level Physics team"],
  ["2020 – 2023","Lam Son High School for the Gifted"],
  ["2022 – 2023","Joining Lam Son Chess Club"],
  ["2023 – 2027","National Economics University (NEU) · Business Analysis"]
];
function schoolArt(i){
  const art=node("div","","school-scene");
  art.style.backgroundPosition=(i%3)*50+"% "+Math.floor(i/3)*100+"%";
  return art;
}
function showMemories(id){
  const workflow=id==="workflow";
  const exhibit=EXHIBITS[id],pages=exhibit.pages;
  const heading=panelHeading(workflow?"From HSA Education to FPT IS":"Home · Life journey",exhibit.title);
  const path=node("section","","star-trail");
  const strip=node("div","","star-strip");
  const deck=node("div","","constellations");
  const steps=workflow?pages.slice(2).map(p=>[p.subtitle,p.title,p.text,p.links]):schoolYears;
  const dots=node("nav","","star-dots");

  const scrollToStar=i=>{
    const target=strip.children[(i+steps.length)%steps.length];
    strip.scrollTo({left:target.offsetLeft-(strip.clientWidth-target.clientWidth)/2,behavior:reducedMotion.matches?"instant":"smooth"});
  };
  steps.forEach(([date,title,text,links],i)=>{
    const star=node("section","","star");
    const art=workflow?chapterArt([0,1,1,2,4,5,6,7][i]):schoolArt(i);
    star.append(art,node("small",date),node("h3",title));
    if(text)star.append(node("p",text));
    if(links)addLinks(star,links);
    strip.append(star);
    const dot=node("button","✦");
    dot.title=title+" · "+date;
    dot.setAttribute("aria-label",dot.title);
    dot.onclick=()=>scrollToStar(i);
    dots.append(dot);
  });
  const prev=node("button","←"), next=node("button","→");
  prev.setAttribute("aria-label","Earlier memory");
  next.setAttribute("aria-label","Later memory");
  let index=0;
  function sync(){
    const center=strip.scrollLeft+strip.clientWidth/2;
    let gap=Infinity;
    [...strip.children].forEach((item,i)=>{
      const d=Math.abs(item.offsetLeft+item.clientWidth/2-center);
      if(d<gap){gap=d;index=i;}
    });
    [...dots.children].forEach((dot,i)=>dot.setAttribute("aria-current",String(i===index)));
    [...strip.children].forEach((s,i)=>s.classList.toggle("bright",i===index));

  }
  strip.onscroll=sync;
  prev.onclick=()=>scrollToStar(index-1);
  next.onclick=()=>scrollToStar(index+1);
  const controls=node("div","","trail-controls");
  controls.append(prev,dots,next);
  const play=node("button","","play-stars");
  let timer;
  function playback(run){
    clearInterval(timer);
    timer=run?setInterval(()=>{
      if(!document.hidden)scrollToStar(index+1);
    },7000):null;
    play.textContent=run?"Ⅱ Pause":"▶ Play";
  }
  play.onclick=()=>playback(!timer);
  if(workflow){

    path.append(play);
    playback(!reducedMotion.matches);
    for(const action of ["pointerdown","wheel","keydown"])strip.addEventListener(action,()=>playback(false));
    controls.addEventListener("click",()=>playback(false));
  }
  const sources=node("section","","originals");
  for(const p of pages.filter(p=>p.image)){
    const link=linkTo(p.title,p.image,"source-photo");
    const img=node("img");img.src=p.image;img.alt="";
    link.prepend(img);sources.append(link);
  }
  path.append(strip,controls);
  deck.append(heading,path,node("h3","Original photos & notes"),sources);
  archiveBody.replaceChildren(deck);
  showArchive("stars");
  requestAnimationFrame(sync);
  const keyboard=e=>{
    if(e.key==="ArrowRight"||e.key==="ArrowLeft"){
      playback(false);e.preventDefault();scrollToStar(index+(e.key==="ArrowRight"?1:-1));
    }
  };
  document.addEventListener("keydown",keyboard);
  dialog.addEventListener("close",()=>{clearInterval(timer);document.removeEventListener("keydown",keyboard);},{once:true});
}
