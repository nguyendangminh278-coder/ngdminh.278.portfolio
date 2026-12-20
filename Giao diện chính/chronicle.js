// The story and its keepsakes share the original Work Journey evidence.
const chapters = [
  ["The Little Bookshop","One parcel at a time, a new exam season began.",
   "I started at HSA, advising students on admissions. Each student came with a different question. When I began selling books on my own, I helped them choose study guides, packed the orders and arranged deliveries.",
   "From December 2023 to February 2024, I also recruited people to sell books with me. My personal profit margin was 40%.",
   "Independent sales","VND 50 million in monthly revenue","Order log"],
  ["Behind the Lens","A phone on a tripod and a classroom on the other side.",
   "At HSA I scheduled classes, tracked progress and answered students’ questions. On HỌC IZ’s TikTok channel, I turned TSA exam preparation into short videos.",
   "For HSA mock exams, I handled planning and communications. Each session drew an average of 2,000–3,000 students.",
   "TikTok","7,365 followers","Class schedule","TikTok","Mock exams"],
  ["HỌC IZ Summit","From one class schedule to a whole team’s calendar.",
   "I used to follow each student’s progress. Managing a team of 60 at HỌC IZ meant bringing academic, admissions and operations schedules together to keep TSA classes running on time.",
   "I also managed recruitment campaigns and the exam prep community. Enrollment and revenue both doubled compared with 2023–2024.",
   "Operations team","60 members","TSA community"],
  ["A Quiet Pause","Let’s stop here for a moment.",
   "After a year of managing operations at HỌC IZ, I took a break. Between jobs I finally had time to ask myself a question.",
   "If I could start learning something new, what would I choose?",
   "Rest stop","Between exam seasons"],
  ["Back Together","In December, I returned to teamwork.",
   "I joined ABIT Education as the Seeding Team Leader at IE English Center.",
   "This time, my work revolved around conversations about learning English. After my break, I had a team to work with again.",
   "IE English Center","Seeding Team Leader"],
  ["Behind the Numbers","A report starts with a lot of follow-up questions.",
   "Which businesses had submitted their reports? Which forms were incomplete? I tracked submissions, contacted companies and checked the data before compiling it.",
   "As the same steps kept coming up, I built a website to automate part of the business statistics workflow.",
   "My own tool","Business reporting website","Website preview"],
  ["Metal Markets","What moved metal prices today?",
   "At Stavian Industrial Metal I followed market news and prepared regular statistical reports for the department and senior management.",
   "Looking back through price tables led me to quantitative trading and research into predictive models for metal prices.",
   "Derivatives","Reports and market news"],
  ["Test, Then Retest","From automating my own work to testing software.",
   "At FPT IS I joined a project with BIDV as a Business Analyst Intern. Our team works on test automation products.",
   "I’m learning to look at a requirement from the user’s perspective and ask how to test whether the software does what they need.",
   "Current project","FPT IS × BIDV"],
  ["See You in Seoul","Beyond this gate, a few pages are still blank.",
   "I want to find a job where I can gain practical experience. Alongside work, I plan to improve my Korean and build my academic profile.",
   "South Korea is my destination. I hope to study there, then stay to live and work.",
   "Future plans","Study in South Korea"]
];

// Miniature pixel item art for the map, book and chapter controls.
const relics = [
  ["..########..",".#yyyyyyyw#.",".#wrrrrrrr#.",".#rryyyyrr#.",".#rrryyrrr#.",".#rrrrrrrr#.",".#wwwwwwww#.",".##########."],
  ["...######...","..#wwwwww#..","###bbbbbb###","#ccbb##bbbc#","#cb#cwcb#bc#","#cbb#cc#bbc#","#bbbbbbbbbb#","############"],
  [".....yy.....","y...yyyy...y","yy..yyyy..yy","yyyyyyyyyyyy",".yyryyyyryy.",".yyyyyyyyyy.",".oooooooooo.",".yyyyyyyyyy."],
  ["..w..w......","...w..w.....",".wwwwwwww...",".ooooooooow.",".wwwwwwww.w.",".wwwwwwwww..","..cccccc....","yyyyyyyyyy.."],
  ["..wwwwwwww..",".wccccccccw.","wccwwwwwwccw","wccccccccccw","wccwwwwccccw",".wccccccccw.","..wwwcwwww..","....ww......"],
  [".........yy.","......cc.yy.","......cc.yy.","...gg.cc.yy.","rr.gg.cc.yy.","rr.gg.cc.yy.","rr.gg.cc.yy.","wwwwwwwwwww."],
  ["..yyyyyyyy..",".ywwwwwwwwy.","ywoooooooowy","yoyyooyyyyoy","yoyyoyyooooy","yoooooyyyoyy",".yyyyyyyyyy.","..oooooooo.."],
  [".....cc.....",".wwwwwwwwww.",".wbbbbbbbbw.",".wbggbbggbw.",".wbggbbggbw.",".wbbbbbbbbw.",".wwwwwwwwww.","....cccc...."],
  [".....yy.....","....yyyy....","...yywwyy...","yyyywwwwyyyy",".yyywwwwyyy.","...yyyyyy...","..yyy..yyy..","..yy....yy.."]
];
function relicIcon(i) {
  const colors={"#":"#43243d",y:"#ffcf47",r:"#ff5870",w:"#fff6d5",b:"#45428a",c:"#67e7ff",g:"#66f1a3",o:"#dc712c"};
  const icon=node("canvas","","relic-icon");
  icon.width=12; icon.height=8;
  icon.setAttribute("aria-hidden","true");
  const ctx=icon.getContext("2d");
  relics[i].forEach((line,y)=>[...line].forEach((key,x)=>{
    if(colors[key]) {ctx.fillStyle=colors[key];ctx.fillRect(x,y,1,1);}
  }));
  return icon;
}
function chapterArt(i){
  const image=node("div","","chapter-art");
  image.style.backgroundPosition=(i%3)*50+"% "+Math.floor(i/3)*50+"%";
  image.setAttribute("aria-hidden","true");
  return image;
}
function readChapter(i,step=0){
  if(i<0 || i>lastSky) return;
  const stop=skyStops[i];
  const [title,line,first,second,label,stat,...captions]=chapters[i];
  markDiscovery("found",stop.id);
  reading={id:stop.id,chapter:i};
  const spread=node("div","","spread");
  let swipe;
  spread.addEventListener("touchstart",event=>{
    swipe=event.touches.length===1?event.touches[0]:null;
  },{passive:true});
  spread.addEventListener("touchend",event=>{
    if(!swipe) return;
    const dx=event.changedTouches[0].clientX-swipe.clientX;
    const dy=event.changedTouches[0].clientY-swipe.clientY;
    swipe=null;
    if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)*2) turnPage(dx<0?1:-1);
  },{passive:true});
  const left=node("section","","leaf painted");
  const right=node("section","","leaf written");
  const titleNode=node("h2",title);
  titleNode.id="entry-title";
  const date=i===1?"12/2023 – 08/2024":stop.pages?.[0].subtitle;
  left.append(node("div","Minh  ✦  Sky Journal","running-title"),chapterArt(i),node("p",line,"speech"));
  right.append(node("div","Chapter 0"+(i+1)+(date?"   /   "+date:""),"folio"),titleNode,
    node("strong",stop.name+" · "+stop.role,"byline"),node("p",first),node("p",second));
  const prize=node("div","","prize");
  const detail=node("div");
  detail.append(node("small",label),node("strong",stat));
  prize.append(relicIcon(i),detail);
  right.append(prize);
  const shelf=node("div","","keepsakes");
  const sources=(stop.pages||[]).flatMap(p=>p.evidence||[]);
  sources.forEach(({url,fallback},n)=>{
    const button=node("button",captions[n],"memory");
    const img=node("img");
    img.src=url;img.alt="";
    button.prepend(img);
    button.onclick=()=>{
      const view=node("div","","memory-view");
      const back=node("button","← Back to book");
      back.onclick=()=>{readChapter(i);archiveBody.querySelectorAll(".memory")[n].focus();};
      const heading=node("h2",captions[n]);heading.id="entry-title";
      view.append(heading,back);
      putImage(view,url,fallback,captions[n]);
      archiveBody.replaceChildren(view);
      archiveBody.scrollTop=0;
      back.focus();
    };
    shelf.append(button);
  });
  for(const page of stop.pages||[]){
    if(page.image){
      const logo=node("img","","publisher");
      logo.src=page.image;logo.alt=stop.name;
      shelf.append(logo);
    }
    if(page.links) addLinks(shelf,page.links);
  }
  if(i===lastSky || i===3){
    const jump=node("button",i===3?"Take a break":"Enter Future","memory");
    jump.onclick=()=>{
      dialog.close();
      const sky=interior.sky;
      sky.scene=null;
      delete document.body.dataset.vista;
      history.replaceState(history.state,"","#work");
      sky.pos=sky.target=i;
      skyCaption(i);
      inspectSky();
    };
    shelf.append(jump);
  }
  right.append(shelf);
  spread.append(left,right);
  archiveBody.replaceChildren(spread);
  pagePicker.replaceChildren(...chapters.map(([name],j)=>new Option((j+1)+" · "+name,j)));
  pagePicker.value=String(i);
  pagePicker.hidden=false;
  previousPage.disabled=i===0;
  nextPage.disabled=i===lastSky;
  pageLabel.textContent="0"+(i+1)+" / 09";
  showArchive("chronicle");
  if(step && !reducedMotion.matches){
    (step>0?right:left).animate([{transform:"perspective(1200px) rotateY("+(step>0?-72:72)+"deg)",filter:"brightness(.68)"},{transform:"none",filter:"none"}],{duration:320,easing:"ease-out"});
  }
  chime(step?"page":"found");
}
