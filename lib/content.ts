import {
  BrainCircuit,
  Cloud,
  Code2,
  Database,
  Gauge,
  Layers3,
  Network,
  ShieldCheck,
  Workflow
} from "lucide-react";

export const profile = {
  name: "Ron Quah",
  initials: "RQ",
  role: "Software Engineer",
  headline: "I study computer science at NUS and have interned at Google, Shopee and Binance.",
  location: "Singapore",
  email: "e1156664@u.nus.edu",
  phone: "+65 9100 7628",
  linkedin: "https://www.linkedin.com/in/ron-quah-950922262",
  github: "https://github.com/salads-source",
  cvPath: "/Ron_Quah_Tech_Resume.pdf"
};

export const navItems = [
  { label: "Experience", href: "#experience" },
  { label: "Projects", href: "#projects" },
  { label: "Skills", href: "#skills" },
  { label: "Contact", href: "#contact" }
];

export const heroStats = [
  { label: "Engineer effort reduced", value: "60%" },
  { label: "Task instances supported daily", value: "1M+" },
  { label: "Manual review time reduced", value: "40%" }
];

export const about = [
  "Computer Science student at the National University of Singapore, building agent platforms, backend infrastructure, data products, and production web systems.",
  "Recent work spans multi-agent orchestration, Kafka and ClickHouse log ingestion, Spring Boot services, Redis-backed fault tolerance, Spark and Presto data-quality tooling, and React/Next.js applications."
];

export const experience = [
  {
    company: "Google",
    role: "Software Engineer Intern",
    location: "Singapore",
    date: "May 2026 - August 2026",
    stack: ["Python", "RPC", "Agent Development Kit"],
    bullets: ["Built agents that draft documentation updates for human review, cutting engineering effort by 60%."]
  },
  {
    company: "Shopee",
    role: "Backend Engineer Intern, Data Platform",
    location: "Singapore",
    date: "December 2025 - April 2026",
    stack: ["Spring", "Kafka", "Redis", "Grafana", "ClickHouse", "Kubernetes"],
    bullets: ["Built a Kafka and ClickHouse pipeline for logs from over 1 million task instances a day. Cut memory use in the data quality service by 30%."]
  },
  {
    company: "Binance",
    role: "Software Engineer Intern, Global KYC",
    location: "Singapore",
    date: "May 2025 - November 2025",
    stack: ["Spring", "MySQL", "Kafka", "Redis", "TestNG"],
    bullets: ["Built a document verification service that cut manual review time by 40%."]
  },
  {
    company: "Reform DAO",
    role: "Junior Developer",
    location: "Remote",
    date: "November 2024 - May 2025",
    stack: ["React", "Express.js", "Tailwind", "JavaScript", "TanStack Query", "TanStack Table"],
    bullets: ["Built airdrop features for up to 3,000 users with React and Express.js."]
  },
  {
    company: "Classpoint",
    role: "Frontend Developer Intern",
    location: "Singapore",
    date: "July 2024 - September 2024",
    stack: ["React", "Next.js", "Tailwind", "JavaScript"],
    bullets: ["Shipped 10+ pages in React and Next.js and reduced the initial bundle size with lazy loading."]
  },
];

export const projects = [
  {
    title: "Distributed log storage",
    context: "Shopee Data Platform",
    description: "I mapped Kafka partitions to ClickHouse shards and chose sort keys for time-range queries.",
    impact: "The pipeline handled logs from over a million task instances a day.",
    icon: Database,
    control: { label: "Layer spacing", start: 0.88, steps: 100 },
    visual: "log-pipeline"
  },
  {
    title: "Documentation agents",
    context: "Google",
    description: "I tested how agents used internal tools and checked their proposed edits against reference examples.",
    impact: "I also made internal tools available to agents across 80+ engineering teams.",
    icon: BrainCircuit,
    control: { label: "Route", start: 0.25, steps: 4 },
    visual: "agent-orchestration"
  },
  {
    title: "Document verification",
    context: "Binance Global KYC",
    description: "I used Redis to hold records during Kafka outages so the service could replay them after recovery.",
    impact: "The service combined OCR with local compliance rules and cut manual review time by 40%.",
    icon: ShieldCheck,
    control: { label: "Character", start: 0, steps: 2 },
    visual: "kyc-pipeline"
  },
  {
    title: "Data quality dashboard",
    context: "Shopee Data Platform",
    description: "I built a dashboard for setting CPU, memory and concurrency limits on Spark and Presto workloads.",
    impact: "The dashboard checked ownership before allowing changes.",
    icon: Cloud,
    control: { label: "Rotation", start: 0.5, steps: 100 },
    visual: "data-quality"
  }
] as const;

export const skillGroups = [
  {
    label: "Languages",
    icon: Code2,
    items: ["Python", "JavaScript", "Java", "Go", "TypeScript", "HTML/CSS", "SQL"]
  },
  {
    label: "Frameworks",
    icon: Layers3,
    items: ["React", "Next.js", "Spring Boot", "Express.js", "TensorFlow", "PyTorch"]
  },
  {
    label: "Data & Infra",
    icon: Network,
    items: ["Apache Kafka", "Apache Spark", "Redis", "Firebase", "PostgreSQL", "MySQL", "MongoDB", "ClickHouse", "Grafana", "GCP", "AWS"]
  },
  {
    label: "Developer Tools",
    icon: Workflow,
    items: ["VS Code", "Docker", "GitHub", "Jest"]
  },
  {
    label: "Systems & Platforms",
    icon: Gauge,
    items: ["RPC", "Agent Development Kit", "Microservices", "Observability", "Fault tolerance", "RAG workflows"]
  }
];

export const education = {
  school: "National University of Singapore",
  degree: "Bachelor of Computer Science",
  date: "August 2023 - May 2027"
};
