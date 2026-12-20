// Hanoi time works offline too. Never ask the visitor for a location.
const valleyWeather = (() => {
  const toggle = document.querySelector("#weather-toggle");
  const menu = document.querySelector("#weather");
  const choices = menu.querySelectorAll("[data-season]");
  const labels = {
    spring: "Spring · Petals on the breeze",
    summer: "Summer · Golden sunshine",
    autumn: "Autumn · Falling leaves",
    winter: "Winter · Snowfall"
  };
  let selection = "auto", season, observation, rain, darkness, twilight;
  let painted, cachedSeason;

  function update() {
    const clock = new Date(Date.now() + 7 * 3600000);
    const hour = clock.getUTCHours() + clock.getUTCMinutes()/60;
    const temp = observation?.temperature_2m;
    const code = observation?.weather_code;
    const automatic = selection === "auto";
    const calendar = ["winter","spring","summer","autumn"][Math.floor(((clock.getUTCMonth()+1)%12)/3)];
    const snowy = temp <= 10 || (code >= 71 && code <= 77) || code === 85 || code === 86;
    season = !automatic ? selection : snowy ? "winter" : temp == null ? calendar :
      temp <= 22 ? (calendar === "autumn" ? "autumn" : "spring") : temp >= 29 ? "summer" :
      calendar === "winter" ? "spring" : calendar;
    const wet = code >= 51 && !snowy;
    rain = automatic && wet;
    const dusk = Math.abs(hour-12);
    darkness = automatic ? Math.min(1, Math.max(0, (dusk-5.5)/1.5)) : 0;
    twilight = automatic ? Math.max(0,1-Math.abs(dusk-5.6)/1.4) : 0;
    const stamp = clock.toISOString().slice(11,16);
    const condition = code>=95 ? "Storm" : code>=71 && code<=77 || code===85 || code===86 ? "Snow" :
      code>=51 ? "Rain" : code>=45 ? "Fog" : code>=2 ? "Cloudy" : "Clear";
    const actual = temp == null ? "Offline" : Math.round(temp)+"°C · "+condition;
    toggle.textContent = "Hanoi  "+stamp+"  ·  "+actual+(!automatic ? "  /  "+selection : "");
    toggle.setAttribute("aria-label","Weather and seasons · "+toggle.textContent);
    menu.querySelector("h2").textContent = "Hanoi · " + stamp;
    menu.querySelector("#forecast").textContent = temp == null ? "Using the local calendar" :
      temp + "°C · " + (wet ? "Rain" : temp <= 10 ? "Cold" : temp <= 22 ? "Cool" : temp < 29 ? "Warm" : "Hot");
    menu.querySelector("#season-note").textContent = (automatic ? "" : "Preview · ") +
      (rain ? "Rain over the valley" : labels[season]);
    for (const el of choices) el.setAttribute("aria-pressed", String(el.dataset.season === selection));
  }

  async function refresh() {
    if (location.protocol === "file:" || document.hidden) return;
    const timer = new AbortController();
    const stop = setTimeout(() => timer.abort(), 6000);
    try {
      const response = await fetch("https://api.open-meteo.com/v1/forecast?latitude=21.0285&longitude=105.8542&current=temperature_2m,weather_code", {signal:timer.signal,referrerPolicy:"no-referrer"});
      if (!response.ok) throw Error("Unavailable");
      const {current} = await response.json();
      observation = Number.isFinite(current?.temperature_2m) ? current : null;
    } catch {
      observation = null;
    } finally {
      clearTimeout(stop);
      update();
    }
  }

  for (const el of choices) el.addEventListener("click", () => {
    selection = el.dataset.season;
    update();
    menu.hidePopover();
  });
  menu.addEventListener("toggle", update);
  new MutationObserver(() => {
    if (document.body.dataset.room) menu.hidePopover();
  }).observe(document.body,{attributes:true,attributeFilter:["data-room"]});
  update();
  refresh();
  setInterval(update, 10000);
  setInterval(refresh, 900000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { update(); refresh(); } });

  // Recolour foliage once per season, leaving paths, roofs and water intact.
  function landscape(image) {
    if (season === "summer") return image;
    if (cachedSeason === season) return painted;
    cachedSeason = season;
    painted = document.createElement("canvas");
    painted.width = image.naturalWidth;
    painted.height = image.naturalHeight;
    const brush = painted.getContext("2d");
    brush.drawImage(image,0,0);
    let frame;
    try {
      frame = brush.getImageData(0,0,painted.width,painted.height);
    } catch {
      // Some browsers isolate each file URL when launched from disk.
      brush.filter = {winter:"saturate(48%) brightness(115%)",autumn:"sepia(38%)",spring:"saturate(115%)"}[season];
      brush.drawImage(image,0,0);
      return painted;
    }
    const d = frame.data;
    for (let i=0;i<d.length;i+=4) {
      const r=d[i],g=d[i+1],b=d[i+2];
      const amount=Math.min(1,(g-r*.91)/24,(g-b)/32);
      if (amount <= 0) continue;
      const tone = season==="winter" ? [g*1.23+19,g*1.19+32,g*1.08+56] :
        season==="autumn" ? [g*1.42,g*.73+5,b*.6+7] :
        g>153 && r>89 ? [g*1.4,g*.84+10,g] : [r,g*1.05,b*1.13];
      for (let c=0;c<3;c++) d[i+c]+=(tone[c]-d[i+c])*amount;
    }
    brush.putImageData(frame,0,0);
    return painted;
  }

  function draw(ctx,t) {
    ctx.save();
    function tint(color) {
      ctx.fillStyle=color;
      ctx.fillRect(camera.x,camera.y,camera.width,camera.height);
    }
    if (rain) tint("#20396252");
    else if (season==="winter") tint("#a9dcff35");
    else if (season==="autumn") tint("#fd731b16");
    if (twilight) tint("rgba(255,115,48,"+twilight*.18+")");
    if (darkness) {
      tint("rgba(10,17,72,"+darkness*.56+")");
      ctx.globalCompositeOperation="lighter";
      const gate=ctx.createRadialGradient(1288,204,26,1288,204,100);
      gate.addColorStop(0,"rgba(48,210,255,"+darkness*.66+")");
      gate.addColorStop(1,"rgba(68,155,255,0)");
      ctx.fillStyle=gate;
      ctx.fillRect(1188,104,200,200);
      for(const [i,[x,y]] of flameLights.entries()){
        if(!inView(x,y,camera,90)) continue;
        const light = ctx.createRadialGradient(x,y,2,x,y,72+Math.sin(t*3+i)*4);
        light.addColorStop(0,"rgba(255,180,48,"+darkness*.94+")");
        light.addColorStop(.28,"rgba(243,117,36,"+darkness*.37+")");
        light.addColorStop(1,"rgba(180,63,15,0)");
        ctx.fillStyle=light;
        ctx.fillRect(x-78,y-78,156,156);
      }
      ctx.globalCompositeOperation="source-over";
    }
    const snow = season==="winter", leaves = season==="autumn" && !rain;
    const count = rain ? 390 : snow ? 320 : leaves ? 96 : 52;
    for(let i=0;i<count;i++){
      const depth=.5+variation(i,47);
      const drift=rain ? 88 : snow ? 18 : leaves ? 38 : 8;
      const speed=rain ? 390 : snow ? 43 : leaves ? 34 : 6;
      const x=Math.floor((variation(i,35)*1600+t*drift*depth+(rain?0:22*Math.sin(t+i*5)))%1600)-24;
      const y=Math.floor((variation(i*173+103,19)*1060+t*speed*depth)%1060)-14;
      if(!inView(x,y,camera))continue;
      if(rain){
        ctx.fillStyle="#c6e9ff88";
        ctx.fillRect(x,y,2,7*depth);ctx.fillRect(x+2,y+7*depth,2,6*depth);
      }else if(snow){
        ctx.fillStyle=depth>1?"#fffdf5":"#edfcffab";
        ctx.fillRect(x,y,3,3);
        if(depth>1.2){ctx.fillRect(x-2,y+1,7,2);ctx.fillRect(x+1,y-2,2,7);}
      }else if(leaves){
        ctx.fillStyle=i%2?"#ffb839":"#df5124";
        ctx.fillRect(x,y,6,4);
        ctx.fillRect(x+Math.round(Math.sin(t*4+i)*4),y-2,5,3);
        ctx.fillStyle="#ffdb69";ctx.fillRect(x+2,y,3,2);
      }else if(Math.sin(t*2+i)>.3){
        ctx.fillStyle="#fff9aba1";ctx.fillRect(x-2,y-2,6,6);
        ctx.fillStyle="#fffddd";ctx.fillRect(x,y,3,3);
      }
    }
    ctx.restore();
  }
  return {landscape,draw,get season(){return season;}};
})();
