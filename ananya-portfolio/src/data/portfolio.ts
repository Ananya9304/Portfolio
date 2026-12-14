// ============================================================
//  ALL PORTFOLIO CONTENT LIVES HERE — edit this file first.
// ============================================================

export type MoveName = "water" | "volt" | "wind" | "flame";

export type Technique = {
  move: MoveName;
  kanji: string;
  name: string;
  role: string;
  color: string;
  /** Path inside /public, e.g. "/characters/water.png". Empty = built-in silhouette. */
  img: string;
  /** Character sprite sheet for this move (rows = moves, cols = wind-up/strike/finish). Falls back to a silhouette until the files exist. */
  sprite?: { src: string; meta: string };
  skills: string[];
};

export type Project = {
  rank: string;
  name: string;
  date: string;
  color: string;
  stack: string[];
  points: string[];
  link: string;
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
  {
    move: "water",
    kanji: "水",
    name: "Tide Cut",
    role: "Frontend",
    color: "#3aa0ff",
    img: "",
    sprite: { src: "/characters/water/sheet.webp", meta: "/characters/water/sheet.json" },
    skills: ["React.js", "Next.js", "TypeScript", "Tailwind CSS", "HTML5", "CSS3"],
  },
  {
    move: "volt",
    kanji: "雷",
    name: "Storm Step",
    role: "Backend & APIs",
    color: "#ffd400",
    img: "",
    sprite: { src: "/characters/volt/sheet.webp", meta: "/characters/volt/sheet.json" },
    skills: ["Node.js", "Express.js", "REST API design", "Microservices", "Better-Auth OAuth"],
  },
  {
    move: "wind",
    kanji: "風",
    name: "Gale Edge",
    role: "Data & DevOps",
    color: "#4fd99a",
    img: "",
    sprite: { src: "/characters/wind/sheet.webp", meta: "/characters/wind/sheet.json" },
    skills: ["MongoDB", "Redis", "Kafka", "Docker", "Docker Compose", "Git"],
  },
  {
    move: "flame",
    kanji: "炎",
    name: "Ember Arc",
    role: "Languages & CS core",
    color: "#ff7a1a",
    img: "",
    sprite: { src: "/characters/flame/sheet.webp", meta: "/characters/flame/sheet.json" },
    skills: ["C++", "Python", "JavaScript", "DSA", "OOP", "System design"],
  },
];

export const PROJECTS: Project[] = [
  {
    rank: "S-rank mission",
    name: "CEditor — Code Editor",
    date: "Jan 2026 – Mar 2026",
    color: "#3aa0ff",
    stack: ["Next.js", "Docker", "Kafka", "Redis", "MongoDB", "System design"],
    points: [
      "Microservices architecture with circuit breakers, so one failing service doesn't take the system down.",
      "Write-through caching: data persists to MongoDB first, then Redis, so reads are served from cache.",
      "Docker Compose + Kafka for event-driven communication, Better-Auth OAuth and XSS sanitization for secure real-time editing.",
    ],
    link: "https://github.com/Ananya9304", // replace with the repo or live URL
  },
  {
    rank: "A-rank mission",
    name: "AI Resume Analyzer",
    date: "Oct 2025 – Nov 2025",
    color: "#ff7a1a",
    stack: ["React.js", "React Router", "Puter.js", "AI APIs"],
    points: [
      "Full-stack AI web app with authentication and cloud storage via the Puter.js API.",
      "PDF-to-image conversion plus AI feedback that returns structured scores and suggestions.",
      "Reusable modular UI components, deployed on Puter with user data management.",
    ],
    link: "https://github.com/Ananya9304", // replace with the repo or live URL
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
