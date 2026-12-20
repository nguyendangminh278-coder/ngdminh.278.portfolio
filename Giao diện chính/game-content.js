const STAVIAN_REPORTS = [
  ["Simulation report", "https://nguyendangminh278-coder.github.io/sim-report-stavian/?tab=doc-anh"],
  ["Market news", "https://radiant-light-2785.github.io/stavian/"]
];
const WORK_JOURNEY = [
  ["6/2023 – 2/2024", "HSA Education", "I started in admissions advising and then worked in independent sales."],
  ["2/2024 – 8/2024", "HSA Education", "I handled customer service and student communication."],
  ["12/2023 – 8/2024", "HSA Education & HỌC IZ", "I created TikTok content and organized mock exams."],
  ["8/2024 – 8/2025", "HỌC IZ School", "I managed TSA preparation in collaboration with HUST, leading 60 people in an organization of 250."],
  ["12/2025 – 3/2026", "ABIT Education", "Seeding Team Leader at IE English Center."],
  ["3/2026 – 6/2026", "City Statistics Office", "I worked on statistics and business reports."],
  ["06/2026 – 09/2026", "Stavian Industrial Metal", "Derivatives internship. I prepared statistical reports, followed market news and researched predictive models for quantitative trading.", STAVIAN_REPORTS],
  ["Since 09/2026", "FPT IS", "Business Analyst Intern on the FPT IS × BIDV project, working on test automation products."]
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
    subtitle: slides.length > 1 ? slides.length + " slides" : "",
    image: archivePreview(item.imagePath),
    fallback: item.imagePath,
    slides,
    noteHtml: item.proposalText && `VIOD assignment
Research one of the ten listed companies below. Prepare a deck of up to ten slides and conclude with an overall assessment.

1. Introduce the company, major shareholders and state, private and foreign ownership where relevant.
2. Describe the management model and major departments.
3. Describe the board, its proportion of independent directors and any distinctive features.
4. Identify sustainability and ESG disclosures and the standards used, if any.
5. Summarize key topics and decisions from the 2025 annual general meeting.

` + item.proposalText.slice(item.proposalText.indexOf("1. Tổng Công ty")) ,
    links
  };
}

function assetCard(item, title) {
  return { title, image: archivePreview(item.imagePath), fallback: item.imagePath, links: item.url && item.url !== "#" ? [["Open resource", item.url]] : [] };
}

function sourceWorkPage(title, subtitle, note, pages = [], links = []) {
  return {
    title, subtitle, text: note, links,
    evidence: pages.map((page) => {
      const url = LEGACY_WORK_EVIDENCE + page + ".png";
      return { url: archivePreview(url), fallback: url, label: "Source " + page };
    })
  };
}

function journeyPages(start, end) {
  return WORK_JOURNEY.slice(start, end).map(([date, title, text, links]) => ({ title, subtitle: date, text, links }));
}

const publicRepo = "https://github.com/nguyendangminh278-coder/";
const repositoryProjects=[
  ["hmda-2024-big-data-final-project","HMDA 2024","Benchmarking Pandas and PySpark for data analysis and prediction."],
  ["DataMining","Data Mining","Notebooks for cleaning data, exploring promotions and explaining forecasts."],
  ["HOCIZ","HỌC IZ School","Class information and learning resources for TSA students."],
  ["LOP","TSA Class Manager","Class management with Google Apps Script."],
  ["XTTN-HUST","HUST Admissions","A calculator for the 2026 talent admission route."],
  ["FIS-ROADMAP-3M","FIS Roadmap","A shared three-month business analysis roadmap with Firebase sync."],
  ["planner","Weekly Planner","A pastel calendar with nested tasks and Firebase sync."],
  ["foreign","Language Notebook","Vocabulary and grammar notes organized by topic."],
  ["takenote","HAN Study","A bilingual dashboard for university coursework."],
  ["Base","BaseCRM","A strategy and go-to-market report."],
  ["doanhnghiep","Business Directory","A directory of companies."],
  ["quanliteam-ABIT","ABIT Team Dashboard","A dashboard for coordinating team activities."],
  ["IE","LiM_E IELTS Prep","IELTS practice and mock exams."],
  ["teacher-day-3d-adventure","Teacher’s Day Adventure","A pixel adventure for Vietnamese Teachers’ Day."],
  ["8.3","University Wrapped","A mobile adaptation of the original Canva design."],
  ["flower","Hoa Kiều Linh","A flower landing page with a dark visual theme."],
  ["tutien","Sword Formation","An interactive sword formation."],
  ["SuperAgentoMagicalExpialidocious","GDGoC Hackathon","The team’s 2026 proposal draft."],
  ["ngdminh.278.portfolio","Dang Minh Diaries","The code and artwork behind this village."]
].map(([repo,title,text])=>({title,text,subtitle:"GitHub · "+repo,links:[["View on GitHub",publicRepo+repo]]}));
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
    title: "Team Projects", seal: "sun", kind: "archive",
    pages: portfolioData.projects.group.map(makeProject)
  },
  personal: {
    title: "Solo Projects", seal: "moon", kind: "archive",
    pages: portfolioData.projects.individual.map(makeProject)
  },
  media: {
    title: "Social Media", seal: "rose", kind: "archive",
    pages: Object.entries(portfolioData.socialMedia).flatMap(([channel, items]) => items.map((item, i) => assetCard(item, channel[0].toUpperCase() + channel.slice(1) + (items.length > 1 ? " · " + (i + 1) : ""))))
  },
  sites: {
    title: "Websites", seal: "teal", kind: "archive",
    pages: portfolioData.websites.map((item) => ({ title: item.title, text: item.desc, subtitle: item.pill, links: [["Visit website", item.l7Url || item.url]] }))
  },
  analysis: {
    title: "Data Analysis", seal: "teal", kind: "archive",
    pages: [
      ...portfolioData.businessAnalysis.filter((item) => item.url !== "#").map((item) => ({ title: item.title, text: "Business analysis project file (.pbix).", links: [["Open Power BI folder", item.url]] })),
      { title: "Stavian", text: "Simulation report and metal market data.", links: STAVIAN_REPORTS }
    ]
  },
  repositories:{title:"GitHub",seal:"moon",kind:"archive",pages:repositoryProjects},
  systems: {
    title: "Business Analysis", seal: "teal", kind: "skill",
    pages: [{ title: "Business Analysis", list: ["Process analysis and modeling (BPMN)", "Wireframes and prototypes", "System requirements documentation", "Management information systems (MIS)", "Cross-functional planning and coordination"], tools: ["Figma", "Draw.io", "Odoo", "Zoho"] }]
  },
  creator: {
    title: "Creative Studio", seal: "rose", kind: "skill",
    pages: [{ title: "Content Creator", list: ["Copywriting", "Social media, advertising and SEO content", "Scheduling and brand consistency", "Audience research and insights"], tools: ["Canva", "Meta", "TikTok Studio", "YouTube Studio"] }]
  },
  leader: {
    title: "Team Leadership", seal: "sun", kind: "skill",
    pages: [
      { title: "Leadership Skills", list: ["Team leadership and coordination", "Planning and delegation", "Clear communication and listening", "People and operations management"] },
      { title: "Soft Skills", list: ["Time management", "Working under pressure", "Adaptability", "Workplace communication", "Problem solving"] }
    ]
  },
  letter: {
    title:"Strategy HQ",seal:"teal",kind:"post",
    pages:[{title:"PM · PO · BA",text:"Hiring for project management, product ownership or business analysis? Connect with me on LinkedIn.",links:[
      ["Message on LinkedIn","https://www.linkedin.com/in/nguy%E1%BB%85n-%C4%91%C4%83ng-minh-428874286/"],
      ["Email","mailto:nguyendang.minh.2785@gmail.com"],["Work Zalo","https://zalo.me/0819472550"]]}]
  },
  tarot: {
    title:"Mystic Sanctuary",seal:"moon",kind:"post",
    pages:[{title:"Tarot readings",text:"For a tarot reading, send me a message on my personal Facebook account.",links:[
      ["Message on Facebook","https://web.facebook.com/dminh2785"],["Instagram","https://www.instagram.com/rinteru_d/"]]}]
  },
  radio: {
    title:"Creative Studio",seal:"rose",kind:"post",
    pages:[{title:"Creative work",text:"For marketing, media or content projects, reach me on my work Zalo.",links:[
      ["Work Zalo","https://zalo.me/0819472550"],["LiMiE","https://web.facebook.com/LiMiE.onthidaihoc"],
      ["YouTube · TSA","https://www.youtube.com/@tailieuonthiTSA"],["TikTok","https://www.tiktok.com/@limiedemo1"]]}]
  }
};

EXHIBITS.group.pages.push(
  {title:"FPT IS × BIDV",text:"I documented business flows and requirements and worked on testing for BIDV’s card system."},
  {title:"HSA Online Mock Exams",text:"I led a team of five running online mock exams for 2,000–3,000 students each month."}
);
EXHIBITS.sites.pages.push({title:"HỌC IZ · TSA",text:"Class schedules and study information for students.",links:[["Open school site","https://nguyendangminh278-coder.github.io/HOCIZ/"]]});
for(const [i,repo] of ["reader-bandosao-tuvi","prompt_and_html_collection_by_LiMiE","Student-survey"].entries()){
  EXHIBITS.sites.pages[i].links.push(["GitHub",publicRepo+repo]);
}
EXHIBITS.analysis.pages[1].links=[...STAVIAN_REPORTS,["GitHub",publicRepo+"sim-report-stavian"]];

const channels=EXHIBITS.media.pages.filter(p=>p.links[0]?.[1].includes("youtube.com"));
channels[0].title="YouTube · TSA Exam Prep";
channels[1].title="YouTube · HỌC IZ School";
