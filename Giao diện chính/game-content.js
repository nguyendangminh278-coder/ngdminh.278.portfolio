const STAVIAN_REPORTS = [
  ["Báo cáo mô phỏng", "https://nguyendangminh278-coder.github.io/sim-report-stavian/?tab=doc-anh"],
  ["Tin thị trường", "https://radiant-light-2785.github.io/stavian/"]
];
const WORK_JOURNEY = [
  ["6/2023 – 2/2024", "HSA Education", "Bắt đầu với tư vấn tuyển sinh rồi làm sales độc lập."],
  ["2/2024 – 8/2024", "HSA Education", "Phụ trách chăm sóc khách hàng và trao đổi với học viên."],
  ["12/2023 – 8/2024", "HSA Education", "Làm nội dung TikTok và phụ trách sự kiện thi thử."],
  ["8/2024 – 8/2025", "HSA Education", "Quản lý vận hành luyện TSA, hợp tác với HUST. Quy mô nhóm 60 người trong tổng số 250 nhân sự."],
  ["12/2025 – 3/2026", "ABIT Education", "Team Leader Seeding tại IE English Center."],
  ["3/2026 – 6/2026", "Cục Thống kê Thành phố", "Cộng tác thống kê và báo cáo kinh doanh."],
  ["06/2026 – 09/2026", "Stavian Industrial Metal", "Thực tập Phái sinh. Làm báo cáo thống kê, theo dõi tin thị trường và nghiên cứu Quant Trading theo hướng dự đoán giá.", STAVIAN_REPORTS],
  ["Từ 09/2026", "FPT IS", "Thực tập Phân tích nghiệp vụ ở dự án FPT IS × BIDV, làm việc với sản phẩm test automation."]
];
const LEGACY_WORK_EVIDENCE = "https://raw.githubusercontent.com/nguyendangminh278-coder/ngdminh.278.portfolio/ab17b0438227cdd0be5436186f2a8060550bcdae/Work/anh/";
const visualWorkflow = [56, 57].map((n) => ({
  title: "Visual Story " + (n - 55),
  image: "rooms/archive/workflow-" + n + ".png",
  fallback: "https://raw.githubusercontent.com/nguyendangminh278-coder/ngdminh.278.portfolio/bf25e6cb0791219f27e8d4d1c6898ea380e82e25/Work/" + n + ".png"
}));

function makeProject(item) {
  const links = (item.links ?? []).map(({ label, url }) => [label, url]);
  if (item.proposal) links.push(["Proposal", item.proposal]);
  const slides = (archiveDecks[item.base] || []).map((slide) => typeof slide === "string" ? { url: slide } : slide);
  return {
    title: item.title,
    subtitle: slides.length > 1 ? slides.length + " trang" : "",
    image: archivePreview(item.imagePath),
    fallback: item.imagePath,
    slides,
    noteHtml: item.proposalText,
    links
  };
}

function assetCard(item, title) {
  return { title, image: archivePreview(item.imagePath), fallback: item.imagePath, links: item.url && item.url !== "#" ? [["Mở tài nguyên", item.url]] : [] };
}

function sourceWorkPage(title, subtitle, note, pages = [], links = []) {
  return {
    title, subtitle, text: note, links,
    evidence: pages.map((page) => {
      const url = LEGACY_WORK_EVIDENCE + page + ".png";
      return { url: archivePreview(url), fallback: url, label: "Tư liệu " + page };
    })
  };
}

function journeyPages(start, end) {
  return WORK_JOURNEY.slice(start, end).map(([date, title, text, links]) => ({ title, subtitle: date, text, links }));
}

const EXHIBITS = {
  story: {
    title: "My Story", seal: "moon", kind: "book", pages: ["Role in Life", "My Family", "Life Journey", "My Hobby", "My Personality"].map(
      (title, i) => ({ title, image: "../Story/" + (49 + i) + ".png" })
    )
  },
  workflow: {
    title: "My Workflow", seal: "sun", kind: "book",
    pages: [...visualWorkflow, ...journeyPages(0, WORK_JOURNEY.length)]
  },
  group: {
    title: "Hồ sơ dự án nhóm", seal: "sun", kind: "archive",
    pages: portfolioData.projects.group.map(makeProject)
  },
  personal: {
    title: "Hồ sơ dự án cá nhân", seal: "moon", kind: "archive",
    pages: portfolioData.projects.individual.map(makeProject)
  },
  media: {
    title: "Trạm truyền thông", seal: "rose", kind: "archive",
    pages: Object.entries(portfolioData.socialMedia).flatMap(([channel, items]) => items.map((item, i) => assetCard(item, channel[0].toUpperCase() + channel.slice(1) + (items.length > 1 ? " · " + (i + 1) : ""))))
  },
  sites: {
    title: "Bản đồ website", seal: "teal", kind: "archive",
    pages: portfolioData.websites.map((item) => ({ title: item.title, text: item.desc, subtitle: item.pill, links: [["Ghé website", item.l7Url || item.url]] }))
  },
  analysis: {
    title: "Bàn phân tích", seal: "teal", kind: "archive",
    pages: [
      ...portfolioData.businessAnalysis.filter((item) => item.url !== "#").map((item) => ({ title: item.title, text: "Tệp Power BI (.pbix) của dự án phân tích kinh doanh.", links: [["Mở thư mục Power BI", item.url]] })),
      { title: "Stavian", text: "Báo cáo mô phỏng và dữ liệu thị trường kim loại.", links: STAVIAN_REPORTS }
    ]
  },
  beginnings: {
    title: "Sổ công việc đầu tiên", seal: "sun", kind: "log",
    pages: [
      ...journeyPages(0, 3),
      sourceWorkPage("HỌC IZ SCHOOL", "2/2024 – 8/2024", "CSR & Content Creator.", [60, 61, 62]),
      sourceWorkPage("HỌC IZ SCHOOL", "8/2024 – 8/2025", "Department Manager. Nhóm 60 người trong tổng số 250 nhân sự.", [63])
    ]
  },
  turning: {
    title: "Biên bản dự án", seal: "rose", kind: "log",
    pages: [journeyPages(4, 5)[0], sourceWorkPage("Cục Thống kê Thành phố", "3/2026 – 7/2026", "Dự án thống kê và báo cáo kinh doanh, theo mục My Work.", [64])]
  },
  current: {
    title: "Sổ thực tập", seal: "teal", kind: "log",
    pages: journeyPages(6, 8)
  },
  systems: {
    title: "Bàn phân tích nghiệp vụ", seal: "teal", kind: "skill",
    pages: [{ title: "Business Analysis", list: ["Phân tích và mô hình hóa quy trình (BPMN)", "Wireframe và prototype", "Tài liệu yêu cầu hệ thống", "Hệ thống thông tin quản lý (MIS)", "Lập kế hoạch và điều phối giữa các bộ phận"], tools: ["Figma", "Draw.io", "Odoo", "Zoho"] }]
  },
  creator: {
    title: "Bàn sáng tạo", seal: "rose", kind: "skill",
    pages: [{ title: "Content Creator", list: ["Viết nội dung", "Nội dung mạng xã hội, quảng cáo và SEO", "Lập lịch và giữ nhất quán thương hiệu", "Nghiên cứu đối tượng và tìm insight"], tools: ["Canva", "Meta", "TikTok Studio", "YouTube Studio"] }]
  },
  leader: {
    title: "La bàn điều phối", seal: "sun", kind: "skill",
    pages: [
      { title: "Leadership Skills", list: ["Dẫn dắt và điều phối nhóm", "Lập kế hoạch và phân công", "Giao tiếp rõ ràng và lắng nghe", "Quản lý nhân sự và vận hành"] },
      { title: "Soft Skills", list: ["Quản lý thời gian", "Làm việc dưới áp lực", "Thích ứng", "Giao tiếp trong công việc", "Giải quyết vấn đề"] }
    ]
  },
  awards: {
    title: "Tủ chứng nhận", seal: "sun", kind: "gallery",
    pages: portfolioData.certificates.filter((entry) => entry.type !== "duo").map((item) => assetCard(item, item.alt === "New Certificate" ? "Chứng chỉ bổ sung" : item.alt.replace(/^Certificate /, "")))
  },
  mos: {
    title: "Hộp hồ sơ MOS", seal: "teal", kind: "gallery",
    pages: portfolioData.certificates.flatMap((item) => item.images ?? []).map((item) => assetCard(item, item.alt.replace("Result", "· Kết quả")))
  },
  letter: {
    title: "Bàn viết thư", seal: "sun", kind: "post",
    pages: [{ title: "Gửi lời nhắn cho Minh", text: "Nếu bạn muốn trao đổi về công việc hoặc dự án, hãy chọn một địa chỉ liên hệ.", links: [
      ["Email", "mailto:nguyendang.minh.2785@gmail.com"],
      ["LinkedIn", "https://www.linkedin.com/in/nguy%E1%BB%85n-%C4%91%C4%83ng-minh-428874286/"],
      ["Zalo cho công việc", "https://zalo.me/0819472550"],
      ["Zalo cá nhân", "https://zalo.me/0912421336"]
    ] }]
  },
  radio: {
    title: "Đài tín hiệu", seal: "teal", kind: "post",
    pages: [{ title: "Theo dõi và kết nối", links: [
      ["Facebook cá nhân", "https://web.facebook.com/dminh2785"], ["LiMiE", "https://web.facebook.com/LiMiE.onthidaihoc"],
      ["Instagram", "https://www.instagram.com/rinteru_d/"], ["TikTok", "https://www.tiktok.com/@limiedemo1"]
    ] }]
  }
};
