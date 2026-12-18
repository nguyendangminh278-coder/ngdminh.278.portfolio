// The story and its keepsakes share the original Work Journey evidence.
const chapters = [
  ["Tiệm sách nhỏ", "Gói một cuốn sách, gửi đi một mùa thi.",
   "Tôi bắt đầu ở HSA bằng việc tư vấn tuyển sinh. Mỗi bạn tìm đến với một câu hỏi khác nhau. Đến khi tự bán sách, tôi vừa giúp các bạn chọn tài liệu ôn thi, vừa lo chuyện đóng gói và giao hàng.",
   "Từ tháng 12/2023 đến tháng 2/2024, tôi còn tuyển thêm người cùng bán sách. Lợi nhuận cá nhân đạt 40%.",
   "Bán sách độc lập", "50 triệu đồng / tháng", "Sổ đơn hàng"],
  ["Sau ống kính", "Một chiếc điện thoại và cả lớp học ở bên kia màn hình.",
   "Ở HSA, tôi sắp lịch học, theo dõi tiến độ và giải đáp thắc mắc của học viên. Với kênh TikTok của HỌC IZ, tôi thử kể chuyện ôn thi TSA bằng những video ngắn.",
   "Đến mùa thi thử HSA, tôi phụ trách từ lên kế hoạch đến truyền thông. Mỗi đợt có trung bình 2.000–3.000 thí sinh.",
   "Kênh TikTok", "7.365 người theo dõi", "Lịch học", "Kênh TikTok", "Thi thử"],
  ["Đỉnh HỌC IZ", "Từ một lịch học đến lịch làm việc của cả đội.",
   "Trước đây tôi theo sát từng học viên. Khi quản lý đội ngũ 60 người ở HỌC IZ, tôi còn phải nối lịch của đội học thuật, tư vấn và vận hành để các lớp luyện thi TSA chạy đúng kế hoạch.",
   "Tôi phụ trách cả chiến dịch tuyển sinh và cộng đồng ôn thi. So với năm học 2023–2024, số học viên và doanh thu đều tăng gấp đôi.",
   "Đội vận hành", "60 thành viên", "Cộng đồng TSA"],
  ["Một nhịp nghỉ", "Đến đây, mình dừng lại một chút nhé.",
   "Sau một năm quản lý ở HỌC IZ, tôi dành thời gian nghỉ ngơi. Giữa hai công việc, cuối cùng cũng có chỗ cho một câu hỏi.",
   "Nếu được bắt đầu học một điều mới, tôi sẽ chọn gì?",
   "Trạm nghỉ", "Giữa hai mùa thi"],
  ["Lại cùng một đội", "Tháng mười hai, tôi trở lại với công việc nhóm.",
   "Tôi đến ABIT Education và nhận vai trò Team Leader Seeding tại IE English Center.",
   "Lần này, công việc của tôi xoay quanh những cuộc trò chuyện về việc học tiếng Anh. Sau khoảng nghỉ, tôi lại có một nhóm để cùng làm việc.",
   "IE English Center", "Team Leader Seeding"],
  ["Sau những con số", "Một báo cáo bắt đầu từ nhiều lần hỏi lại.",
   "Doanh nghiệp nào đã gửi báo cáo? Phiếu nào còn thiếu? Tôi theo dõi tiến độ kê khai, liên hệ với từng đơn vị và kiểm tra dữ liệu trước khi tổng hợp.",
   "Khi những bước ấy cứ lặp lại, tôi tự làm một trang web để tự động hóa một phần công việc thống kê doanh nghiệp.",
   "Công cụ tự xây dựng", "Web thống kê doanh nghiệp", "Giao diện web"],
  ["Nhịp giá kim loại", "Hôm nay, điều gì làm giá kim loại thay đổi?",
   "Ở Stavian Industrial Metal, tôi theo dõi tin thị trường và lập báo cáo thống kê định kỳ cho phòng ban và ban lãnh đạo.",
   "Từ những bảng giá đã qua, tôi bắt đầu tìm hiểu giao dịch định lượng và nghiên cứu cách dùng mô hình để dự báo giá kim loại.",
   "Phái sinh", "Báo cáo và tin thị trường"],
  ["Thử rồi thử lại", "Từ tự động hóa việc của mình đến kiểm thử phần mềm.",
   "Tại FPT IS, tôi tham gia dự án cùng BIDV với vai trò thực tập sinh Phân tích nghiệp vụ. Nhóm của tôi làm các sản phẩm kiểm thử tự động.",
   "Tôi đang học cách nhìn một yêu cầu từ phía người dùng, rồi đặt câu hỏi làm sao để kiểm tra phần mềm đã làm đúng điều họ cần.",
   "Dự án đang tham gia", "FPT IS × BIDV"],
  ["Hẹn ở Seoul", "Phía bên kia cánh cổng vẫn còn những trang trắng.",
   "Tôi muốn tìm một công việc để tích lũy kinh nghiệm thực tế. Song song với công việc, tôi sẽ trau dồi tiếng Hàn và xây dựng hồ sơ học tập.",
   "Đích đến tôi chọn là Hàn Quốc. Tôi muốn đi du học, rồi ở lại sinh sống và làm việc tại đó.",
   "Dự định", "Du học tại Hàn Quốc"]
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
  left.append(node("div","Minh  ✦  Nhật ký trên mây","running-title"),chapterArt(i),node("p",line,"speech"));
  right.append(node("div","Chương 0"+(i+1)+(date?"   /   "+date:""),"folio"),titleNode,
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
      const back=node("button","← Về trang sách");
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
    const jump=node("button",i===3?"Ghé trạm nghỉ":"Qua cổng Future","memory");
    jump.onclick=()=>{
      dialog.close();
      const sky=interior.sky;
      sky.scene=null;
      delete document.body.dataset.vista;
      history.replaceState(null,"","#work");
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
