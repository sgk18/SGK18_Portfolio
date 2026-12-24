// Content for the homepage sections.

export interface StatItem {
  label: string;
  value: string;
  target: number | null;
  suffix?: string;
}

export const stats: StatItem[] = [
  { label: "Year Coding", value: "1+", target: 1, suffix: "+" },
  { label: "Projects Built", value: "10+", target: 10, suffix: "+" },
  { label: "Hackathons", value: "3", target: 3 },
  { label: "Cups of Coffee", value: "∞", target: null },
];

export const achievements = [
  "Co-author & Presenter — ICSDI 2026, Gulf University, Bahrain (Taylor & Francis proceedings)",
  "Student Coordinator — JAVAFEST 2026 (23 speakers, 4 tracks, about 650 people)",
  "Merged pull request — freeCodeCamp",
  "2,408th of 4,459 finalists — HackerRank Orchestrate",
  "Runner-Up — Frontend Frenzy, Xactitude IT Fest 2026",
  "1st Place — Mathematics Premier League (MPL), SEQUENCE 2026",
  "Participant — Madhava Mathematics Competition 2026",
  "3rd Prize — National Science Day Exhibition, CHRIST University",
  "Finisher — 24-Hour Solo Hackathon, CHRIST × Pod.ai (2026)",
];

export type Job = {
  title: string;
  company: string;
  location: string;
  dates: string;
  type: string;
  achievements: string[];
};

export const jobs: Job[] = [
  {
    title: "Open Source Contributor",
    company: "Social Winter of Code (SWOC)",
    location: "Remote",
    dates: "Nov 2026 – Present",
    type: "Open Source",
    achievements: [
      "Contributing to open-source projects with Git and GitHub.",
    ],
  },
  {
    title: "Product Engineering Intern",
    company: "SOCIO — Campus Event Platform (CHRIST Incubation and Consultancy Foundation)",
    location: "Bengaluru, India",
    dates: "Apr 2026 – Jun 2026",
    type: "Internship",
    achievements: [
      "Shipped the SOCIO mobile experience (PWA and Android app) from the first commit as lead contributor: 489 commits, 90% of the repository.",
      "Replaced manual event entry with real-time QR check-in that supports phone cameras and hardware scanners, with QR expiry and format validation.",
      "Built a push notification pipeline (OneSignal and Web Push) with admin broadcasts for web and Android.",
      "Delivered Google Wallet passes, a redesigned event pass, a role-based catering dashboard, XLSX exports and an AI assistant across 190 commits to the main platform.",
      "Fixed high-severity dependency vulnerabilities and stabilised the auth flow.",
    ],
  },
  {
    title: "Web Developer & Organising Committee Member",
    company: "Centre for Peace Praxis, CHRIST University",
    location: "Bengaluru, India",
    dates: "Jul 2025 – Present",
    type: "Part-time",
    achievements: [
      "Built and maintain the centre's official website as a responsive, Git-managed project.",
      "Help plan and run academic and peacebuilding events as a core committee member.",
      "Turn the committee's goals into web features that students and visitors can easily use.",
    ],
  },
];

export type Activity = {
  category: "Volunteer" | "Leadership";
  title: string;
  org: string;
  date: string;
  points: string[];
};

export const activities: Activity[] = [
  /* ── Leadership ──────────────────────────────────── */
  {
    category: "Leadership",
    title: "Student Coordinator — JAVAFEST 2026",
    org: "International symposium on Java and AI, CHRIST University",
    date: "Dec 2026",
    points: [
      "Coordinated a symposium with 23 speakers, 4 tracks and about 650 people.",
      "Planned the schedule and halls and designed the certificates.",
      "Briefed the volunteers and ran the Student League as overall coordinator.",
    ],
  },
  {
    category: "Leadership",
    title: "Vertical Head — DevZen",
    org: "Labyrinth — CS Club at CHRIST (Deemed to be University)",
    date: "Jul 2026 – Present",
    points: [
      "Co-led APP-O-THON: 39 teams of 4th-semester students built apps from ideas written by other teams, and 20 finalists demoed live to alumni judges.",
      "Taught CODE//SHIFT, an AI-assisted frontend session, to two BCA classes with three teammates.",
      "Lead the planning and execution of technical initiatives that foster innovation, collaboration, and hands-on learning across the student developer community.",
      "Coordinate workshops, coding competitions, hackathons, and developer-focused events while managing a team to deliver high-impact experiences.",
      "Drive community building, strategic planning, and industry collaborations to create opportunities for members to enhance their technical and leadership skills.",
      "Spearhead peer mentoring and hands-on developer tracks across modern engineering stacks.",
    ],
  },
  {
    category: "Leadership",
    title: "Marketing and Registration Subhead — Interface",
    org: "Christ University, Bangalore",
    date: "Jul 2026 – Aug 2026",
    points: [
      "Helped deliver INTERFACE '26, the Department of Computer Science's annual tech fest, which drew 400+ participants.",
      "Grew participation by reaching out to colleges and institutions.",
      "Managed participant registrations and communication from sign-up to event day.",
    ],
  },
  {
    category: "Leadership",
    title: "Guest Speaker & Workshop Facilitator",
    org: "CHRIST University — Junior Student Orientation Session",
    date: "Jun 2026",
    points: [
      "Co-facilitated \"Build Your Professional Identity from Day 1\" for junior students alongside Dhinesh Karthik, covering LinkedIn, GitHub, networking, and early career strategy.",
      "Guided students on leveraging projects and consistency to unlock internships from their first year of college.",
      "First public speaking engagement before a large audience — reinforced the value of stepping outside comfort zones.",
      "Strengthened communication, leadership, and peer-mentoring skills.",
    ],
  },

  /* ── Volunteer ───────────────────────────────────── */
  {
    category: "Volunteer",
    title: "Volunteer — Industry Delegate Host",
    org: "Industry-Academia Conclave '26, School of Sciences, CHRIST University",
    date: "2026",
    points: [
      "Primary point of contact for industry delegates, ensuring a seamless and welcoming experience throughout the day.",
      "Guided guests through knowledge tracks, networking sessions, and department-level panel discussions on graduate preparedness.",
      "Gained firsthand exposure to conversations between industry leaders and academic experts on future-ready skills.",
      "Strengthened professional communication and hospitality skills representing CHRIST University.",
    ],
  },
  {
    category: "Volunteer",
    title: "Moderator",
    org: "inbloom eSports — Science and Technology",
    date: "2025",
    points: [
      "Moderated and supervised online chess matches conducted on Chess.com, ensuring fair play and smooth execution of the tournament.",
      "Managed player coordination, handled disputes, monitored gameplay for fair play compliance, and supported round management for a large-scale event.",
      "Collaborated with the organising committee, contributing to event operations and gaining exposure to leadership roles within the esports ecosystem.",
    ],
  },
  {
    category: "Volunteer",
    title: "Volunteer — INTERFACE 2025",
    org: "Department of Computer Science, CHRIST University",
    date: "2025",
    points: [
      "Received a Certificate of Appreciation for contributions at INTERFACE 2025, organised by the Department of Computer Science.",
      "Coordinated event logistics with a team of peers, ensuring smooth execution across all sessions.",
      "Sharpened organisational and teamwork skills while contributing to a campus tech community initiative.",
    ],
  },
];

export type SkillCategory = {
  title: string;
  skills: { name: string; sprite: string }[];
};

export const skillCategories: SkillCategory[] = [
  {
    title: "Languages",
    skills: [
      { name: "TypeScript", sprite: "/sprites/stack/typescript.webp" },
      { name: "JavaScript", sprite: "/sprites/stack/javascript.webp" },
      { name: "Python", sprite: "/sprites/stack/python.webp" },
      { name: "Java", sprite: "/sprites/stack/java.webp" },
      { name: "Dart", sprite: "/sprites/stack/dart.webp" },
      { name: "SQL", sprite: "/sprites/stack/sql.webp" },
      { name: "PL/SQL", sprite: "/sprites/stack/plsql.webp" },
      { name: "C++", sprite: "/sprites/stack/cpp.webp" },
      { name: "Go", sprite: "/sprites/stack/go.webp" },
    ],
  },
  {
    title: "Frontend & Mobile",
    skills: [
      { name: "React", sprite: "/sprites/stack/react.webp" },
      { name: "Next.js", sprite: "/sprites/stack/nextjs.webp" },
      { name: "Flutter", sprite: "/sprites/stack/flutter.webp" },
      { name: "Capacitor", sprite: "/sprites/stack/capacitor.webp" },
      { name: "Tailwind CSS", sprite: "/sprites/stack/tailwindcss.webp" },
      { name: "Framer Motion", sprite: "/sprites/stack/framermotion.webp" },
      { name: "PWA", sprite: "/sprites/stack/pwa.webp" },
      { name: "Service Workers", sprite: "/sprites/stack/serviceworkers.webp" },
    ],
  },
  {
    title: "Backend & Infra",
    skills: [
      { name: "Node.js", sprite: "/sprites/stack/nodejs.webp" },
      { name: "Express", sprite: "/sprites/stack/express.webp" },
      { name: "PostgreSQL", sprite: "/sprites/stack/postgresql.webp" },
      { name: "Supabase", sprite: "/sprites/stack/supabase.webp" },
      { name: "Prisma", sprite: "/sprites/stack/prisma.webp" },
      { name: "Oracle DB", sprite: "/sprites/stack/oracledb.webp" },
      { name: "MongoDB", sprite: "/sprites/stack/mongodb.webp" },
      { name: "Valkey", sprite: "/sprites/stack/valkey.webp" },
      { name: "MySQL HeatWave", sprite: "/sprites/stack/mysqlheatwave.webp" },
      { name: "Docker", sprite: "/sprites/stack/docker.webp" },
      { name: "Neo4j", sprite: "/sprites/stack/neo4j.webp" },
    ],
  },
  {
    title: "Integrations & Tools",
    skills: [
      { name: "AWS", sprite: "/sprites/stack/aws.webp" },
      { name: "OCI", sprite: "/sprites/stack/oci.webp" },
      { name: "CI/CD", sprite: "/sprites/stack/cicd.webp" },
      { name: "FCM", sprite: "/sprites/stack/fcm.webp" },
      { name: "OneSignal", sprite: "/sprites/stack/onesignal.webp" },
      { name: "Google OAuth", sprite: "/sprites/stack/googleoauth.webp" },
      { name: "Resend", sprite: "/sprites/stack/resend.webp" },
      { name: "JWT / JOSE", sprite: "/sprites/stack/jwt.webp" },
      { name: "Git & GitHub", sprite: "/sprites/stack/gitgithub.webp" },
      { name: "Vercel", sprite: "/sprites/stack/vercel.webp" },
      { name: "Figma", sprite: "/sprites/stack/figma.webp" },
    ],
  },
];

export const certifications = [
  {
    name: "Oracle Data Platform 2025 Foundations Associate",
    issuer: "Oracle University",
    details: "Credential ID: 328494602OCI25DCFA · Valid through May 2028",
    iconName: "database"
  },
  {
    name: "Certificate of Participation in First Commit",
    issuer: "WeMakeDevs",
    details: "Credential ID: J8KH4-2TG34 · Issued Sep 2026 · AWS",
    iconName: "commit"
  },
  {
    name: "Graph Theory",
    issuer: "CHRIST University",
    details: "Academic certification covering graph algorithms and structures",
    iconName: "network"
  },
  {
    name: "HackerRank Python Basic",
    issuer: "HackerRank",
    details: "Verified proficiency in Python syntax, structures, and algorithms",
    iconName: "code"
  },
  {
    name: "HackerRank SQL Basic",
    issuer: "HackerRank",
    details: "Verified proficiency in simple queries, relationships, and aggregations",
    iconName: "database"
  },
  {
    name: "C Programming",
    issuer: "Infosys Springboard",
    details: "Foundational software development, memory management, and systems building in C",
    iconName: "terminal"
  },
  {
    name: "AI Prompt Engineering",
    issuer: "Microsoft",
    details: "Best practices in LLM reasoning, structural prompt design, and task validation",
    iconName: "brain"
  }
];
