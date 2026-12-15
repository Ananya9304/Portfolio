// ============================================================
//  ALL PORTFOLIO CONTENT LIVES HERE — edit this file first.
// ============================================================

export type MoveName = "water" | "volt" | "wind" | "flame";

/** A skill group, shown as one hanging scroll in Techniques. */
export type Technique = {
  title: string;
  kanji: string;
  /** Which move row of the water swordsman's sprite sheet plays before this scroll unrolls. */
  row: number;
  skills: string[];
};

/** Section-intro characters. Sprite sheets: rows = moves, cols = wind-up/strike/finish (falls back to a silhouette until the files exist). */
export const CHARACTERS: Record<MoveName, { sprite: { src: string; meta: string } }> = {
  water: { sprite: { src: "/characters/water/sheet.webp", meta: "/characters/water/sheet.json" } },
  volt: { sprite: { src: "/characters/volt/sheet.webp", meta: "/characters/volt/sheet.json" } },
  wind: { sprite: { src: "/characters/wind/sheet.webp", meta: "/characters/wind/sheet.json" } },
  flame: { sprite: { src: "/characters/flame/sheet.webp", meta: "/characters/flame/sheet.json" } },
};

export type Project = {
  name: string;
  tagline: string;
  highlights: string[];
  stack: string[];
  /** GitHub repo (or profile) URL. */
  link: string;
  /** Live site, if any — shows a "Live ↗" button. */
  live?: string;
};

export const PROFILE = {
  name: "Ananya Ghosh",
  role: "Full Stack Developer · MERN",
  place: "West Bengal, India",
  tagline:
    "I architect and ship scalable, microservices-based web apps — with Docker, Kafka and Redis doing the heavy lifting behind a clean React front.",
  email: "ghoshanu984@gmail.com",
  /** Put your PDF in /public and set e.g. "/Ananya_Ghosh_Resume.pdf" */
  resume: "",
  links: [
    { label: "GitHub", url: "https://github.com/Ananya9304" },
    { label: "LinkedIn", url: "https://linkedin.com/in/ananya-ghosh" },
    { label: "LeetCode", url: "https://leetcode.com/Ananyag9" },
  ],
};

export const TECHNIQUES: Technique[] = [
  { title: "Programming Languages", kanji: "言", row: 0, skills: ["C++", "Python", "JavaScript", "TypeScript"] },
  {
    title: "Full Stack",
    kanji: "築",
    row: 1,
    skills: ["React.js", "Next.js", "HTML5", "CSS3", "Tailwind CSS", "Node.js", "Express.js", "REST API Design"],
  },
  { title: "Database & DevOps Tools", kanji: "蔵", row: 2, skills: ["MongoDB", "Redis", "Docker", "Git"] },
  { title: "Concepts", kanji: "理", row: 3, skills: ["OOP", "Data Structures & Algorithms (DSA)", "Microservice Architecture"] },
];

export const PROJECTS: Project[] = [
  {
    name: "CEditor — Code Editor",
    tagline: "A real-time code editor built on microservices",
    highlights: ["Circuit-breaker microservices", "Write-through cache: MongoDB → Redis", "Kafka events · OAuth · XSS-safe"],
    stack: ["Next.js", "Docker", "Kafka", "Redis", "MongoDB"],
    link: "https://github.com/sayanChaterjee/browser-editor",
  },
  {
    name: "AI Resume Analyzer",
    tagline: "Upload a resume, get AI scores & suggestions",
    highlights: ["PDF → image → AI analysis", "Structured scores & tips", "Auth + cloud storage with Puter.js"],
    stack: ["React", "React Router", "Puter.js", "AI APIs"],
    link: "https://github.com/Ananya9304/ai-resume-analyzer",
  },
];

export const LEADERSHIP = [
  { title: "Frontend Lead", org: "Google Developer Groups on Campus, KGEC", text: "Leading frontend initiatives and running web-technology workshops for the campus developer community." },
  { title: "Coordinator", org: "Developers Community, KGEC", text: "Helped organise the Binary hackathon — event coordination and participant management." },
  { title: "Coordinator", org: "Coding Club", text: "Organised coding and web-dev contests for 100+ students: problem-setting, judging and results." },
];

export const ACHIEVEMENTS = [
  { title: "Smart India Hackathon 2025 — National Finalist", text: "Team Cosmos, ISRO (Department of Space) problem statement on time-series analysis." },
  { title: "GeeksforGeeks Web Development Certification", text: "Structured full-stack course with hands-on frontend and backend projects." },
];

export const JOURNEY = [
  { year: "Class XII", title: "Army Public School, Barrackpore", text: "CBSE — 95.4%" },
  { year: "2023", title: "B.Tech CSE begins", text: "Kalyani Government Engineering College" },
  { year: "2025", title: "SIH national finalist", text: "First AI project shipped; GDG frontend lead" },
  { year: "2027", title: "Graduation", text: "B.Tech CSE · SGPA 8.5 so far" },
];
