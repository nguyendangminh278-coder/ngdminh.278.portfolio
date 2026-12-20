const questIcons=[7,2,0,1,8,5];
function guildFrame(title,css){
  const panel=node("section","","guild-panel "+css);
  panel.append(node("h2",title));
  interiorMarkers.append(panel);
  interior.panel=panel;
  interior.focus=0;
  return panel;
}
function enterGuild(){
  const panel=guildFrame("Quest Board","quests");
  const tabs=node("div","","guild-tabs");
  const board=node("div","","postings");
  const jobs=interior.room.props;
  function select(i){
    interior.focus=i;
    [...tabs.children].forEach((btn,n)=>btn.setAttribute("aria-pressed",String(n===i)));
    const id=jobs[i].id;
    board.replaceChildren();
    EXHIBITS[id].pages.forEach((item,j)=>{
      const card=node("button","","posting");
      const poster=node("div","","poster");
      poster.append(relicIcon((j+questIcons[i])%9));
      if(item.image){
        const img=node("img");
        img.alt="";img.src=item.image;
        img.decode().then(()=>poster.replaceChildren(img)).catch(()=>{
          // Keep the quest badge when the full archive is unavailable.
        });
      }
      if(id==="repositories"){
        poster.classList.add("repo-cover");
        poster.append(node("span",item.text));
      }
      const count=item.slides?.length;
      card.append(node("small","Quest "+String(j+1).padStart(2,"0")+(count?" · "+count+" slides":"")),poster,
        node("strong",item.title),node("span","View quest  →"));
      card.onclick=()=>{card.classList.add("visited");openExhibit(id,j);};
      board.append(card);
    });
    board.scrollTop=0;
  }
  jobs.forEach(({id},i)=>{
    const tab=node("button");
    tab.append(relicIcon(questIcons[i]),node("span",EXHIBITS[id].title),node("small",String(EXHIBITS[id].pages.length)));
    tab.onclick=()=>select(i);
    tabs.append(tab);
  });
  const back=node("button","← Main hall","hall-button");
  back.onclick=()=>leaveRoom();
  panel.append(tabs,board,back);
  select(0);
}
function navigatePanel(dx,dy){
  if(!(dx||dy))return;
  const tabs=interior.panel.querySelectorAll(".guild-tabs button");
  const next=(interior.focus+(dx||dy)+tabs.length)%tabs.length;
  tabs[next].click();tabs[next].focus();
  clearInputs();
}
function drawPanel(){
  const img=roomImages[interior.room.asset];
  const w=map.width,h=map.height;
  canvas.setTransform(1,0,0,1,0,0);
  const scale=Math.max(w/img.width,h/img.height);
  canvas.drawImage(img,(w-img.width*scale)/2,(h-img.height*scale)/2,img.width*scale,img.height*scale);
  pixel(canvas,"#20122c70",0,0,w,h);
}

function enterShrine(){
  const panel=guildFrame("Tree of Knowledge","shrine");
  const tabs=node("div","","guild-tabs");
  const pane=node("section","","skill-pane");
  pane.setAttribute("aria-live","polite");
  const skills=interior.room.props.flatMap(({id})=>EXHIBITS[id].pages.map(page=>({id,page})));
  const seen=new Set();
  function equip(i){
    const {id,page}=skills[i];
    interior.focus=i;
    [...tabs.children].forEach((btn,j)=>btn.setAttribute("aria-pressed",String(i===j)));
    seen.add(i);
    if(skills.every((skill,j)=>skill.id!==id || seen.has(j)))markDiscovery("found",id);

    const info=node("div","","skill-info");
    const list=node("ul");
    page.list.forEach(name=>list.append(node("li",name)));
    info.append(node("h3",page.title),list);
    if(page.tools){
      const tools=node("div","","toolbelt");
      page.tools.forEach(name=>tools.append(node("span",name)));
      info.append(node("h4","Toolkit"),tools);
    }
    pane.replaceChildren(info);
    pane.scrollTop=0;
  }
  skills.forEach(({page},i)=>{
    const tab=node("button");
    tab.append(relicIcon([5,1,2,4][i]),node("span",["Analysis","Creative","Leadership","Soft skills"][i]));
    tab.style.left=boughs[i][0]/3+"%";
    tab.style.top=boughs[i][1]/2.7+"%";
    tab.setAttribute("aria-label",page.title);
    tab.onclick=()=>{equip(i);chime("select");};
    tabs.append(tab);
  });
  const tree=node("div","","grove");
  tree.append(knowledgeTree(),tabs);
  const back=node("button","← Main hall","hall-button");
  back.onclick=()=>leaveRoom();
  panel.append(tree,pane,back);
  equip(0);
}
