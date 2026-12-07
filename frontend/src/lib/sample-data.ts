import { AnalysisResponse } from "@/types/analysis";

export const SAMPLE_JOB_DESCRIPTIONS: { label: string; role: string; text: string }[] = [
  {
    label: "Frontend Engineer Intern",
    role: "React / TypeScript / Next.js",
    text: `We are seeking a Frontend Engineering Intern to join our Product Platform team.

Responsibilities:
- Build responsive, accessible web interfaces using React, Next.js, and TypeScript.
- Style modern component systems with Tailwind CSS and craft fluid micro-interactions with Motion / Framer Motion.
- Collaborate with backend engineers to integrate REST and GraphQL APIs and optimize Core Web Vitals.
- Write unit and integration tests with Jest / Playwright and participate in code reviews.

Requirements:
- Strong proficiency in TypeScript, React, Next.js (App Router), HTML5, and CSS3 / Tailwind CSS.
- Familiarity with state management, async data fetching, and Git workflows.
- Bonus: Experience with Motion animations, Figma design handoff, or CI/CD pipelines.`,
  },
  {
    label: "AI / LLM Engineering Intern",
    role: "Python / LangChain / FastAPI",
    text: `Looking for an AI Engineering Intern to build agentic document workflows and structured extraction pipelines.

Responsibilities:
- Develop multi-step LLM agent chains using LangChain, LangGraph, and Pydantic structured outputs.
- Build FastAPI endpoints for PDF parsing, semantic retrieval, and evaluation pipelines.
- Benchmark latency, token efficiency, and extraction accuracy across open-weight and hosted models.

Requirements:
- Solid Python foundation with experience in LangChain, FastAPI, Pydantic, and PyMuPDF.
- Understanding of prompt engineering, structured JSON output, and vector/web search APIs (Tavily, Pinecone).
- Experience with Docker, TypeScript/Next.js dashboards, and automated testing is a plus.`,
  },
  {
    label: "Backend Python Intern",
    role: "Python / FastAPI / PostgreSQL",
    text: `We are hiring a Backend Engineering Intern to build scalable APIs and data services.

Responsibilities:
- Design and maintain RESTful microservices using Python, FastAPI, and SQLAlchemy.
- Model relational schemas, optimize SQL queries, and manage migrations in PostgreSQL.
- Implement JWT authentication, rate limiting, background task queues, and automated Pytest suites.

Requirements:
- Strong knowledge of Python, FastAPI or Django, and relational databases (PostgreSQL / MySQL).
- Familiarity with Docker, Redis, Git workflows, and OpenAPI / Swagger documentation.
- Bonus: Experience deploying services on AWS, GCP, or Railway with CI/CD.`,
  },
  {
    label: "Full-Stack Software Intern",
    role: "Next.js / Node.js / PostgreSQL",
    text: `Join our engineering team as a Full-Stack Software Intern shipping end-to-end product features.

Responsibilities:
- Build full-stack web features across React/Next.js frontend views and Node.js/TypeScript backend routes.
- Integrate PostgreSQL/Prisma data models, authentication flows, and third-party webhook APIs.
- Debug production edge cases, write integration tests, and maintain clean TypeScript types end-to-end.

Requirements:
- Hands-on experience with TypeScript, React, Next.js, Node.js, and Tailwind CSS.
- Working knowledge of SQL/NoSQL databases, REST API design, and Git pull request workflows.
- Bonus: Experience with Docker, Redis, or cloud deployments (Vercel / AWS).`,
  },
  {
    label: "Java Spring Boot Intern",
    role: "Java / Spring Boot / MySQL",
    text: `Seeking a Java Backend Intern to contribute to enterprise-grade distributed services.

Responsibilities:
- Develop REST APIs and business services using Java 17+, Spring Boot, Spring Data JPA, and Hibernate.
- Write unit and integration tests using JUnit 5 and Mockito to maintain high code coverage.
- Collaborate on database indexing, exception handling, and microservice observability.

Requirements:
- Strong fundamentals in Core Java, OOP, Data Structures & Algorithms, and Spring Boot.
- Proficiency in SQL (MySQL / PostgreSQL), Maven or Gradle, and Git version control.
- Bonus: Exposure to Apache Kafka, Docker, or Spring Security.`,
  },
  {
    label: "Data Analyst Intern",
    role: "SQL / Python / Power BI / Excel",
    text: `We are looking for a Data Analyst Intern to turn product and business telemetry into actionable insights.

Responsibilities:
- Query, clean, and aggregate large multi-table datasets using SQL and Python (Pandas, NumPy).
- Build executive KPI dashboards and funnel visualizations in Power BI, Tableau, or Excel.
- Partner with product managers to design A/B test analyses and weekly metric reporting.

Requirements:
- Strong proficiency in SQL (joins, CTEs, window functions), Excel, and Python data analysis libraries.
- Experience creating interactive dashboards in Power BI or Tableau.
- Solid statistical reasoning and clear written/visual data storytelling skills.`,
  },
  {
    label: "Machine Learning Intern",
    role: "PyTorch / Scikit-Learn / NLP",
    text: `Join our Applied ML group as a Machine Learning Intern working on ranking, classification, and NLP models.

Responsibilities:
- Preprocess datasets, engineer features, and train supervised/unsupervised models in Python.
- Experiment with Scikit-Learn, PyTorch, and Hugging Face Transformers for text and tabular tasks.
- Track model evaluations (F1, ROC-AUC, precision/recall) and package inference pipelines via FastAPI.

Requirements:
- Experience with Python, NumPy, Pandas, Scikit-Learn, and PyTorch or TensorFlow.
- Solid understanding of ML fundamentals: cross-validation, regularization, embeddings, and evaluation metrics.
- Bonus: Familiarity with Weights & Biases, ONNX, or SQL feature stores.`,
  },
  {
    label: "DevOps & Cloud Intern",
    role: "Docker / Kubernetes / AWS / CI-CD",
    text: `We are seeking a DevOps & Cloud Infrastructure Intern to streamline deployments and reliability.

Responsibilities:
- Containerize applications with Docker and maintain multi-service local/staging environments.
- Build and optimize CI/CD pipelines using GitHub Actions for automated testing and deployment.
- Assist with cloud resource provisioning, monitoring, and log alerting across AWS or GCP.

Requirements:
- Comfortable with Linux CLI, Bash scripting, Git, and Docker container workflows.
- Foundational understanding of networking, CI/CD (GitHub Actions), and cloud services (AWS EC2/S3/IAM).
- Bonus: Exposure to Terraform, Kubernetes, Prometheus, or Grafana.`,
  },
  {
    label: "Product Manager Intern",
    role: "Product Strategy / Metrics / PRDs",
    text: `We are looking for a Product Manager Intern to partner with engineering and design on high-impact user features.

Responsibilities:
- Conduct user interviews, competitive benchmarking, and funnel analysis to identify customer pain points.
- Write crisp Product Requirements Documents (PRDs), user stories, and acceptance criteria for sprint planning.
- Define success metrics (activation, retention, conversion) and track feature launches using SQL or product analytics.

Requirements:
- Strong structured problem-solving, communication, and prioritization skills.
- Familiarity with wireframing (Figma), product analytics (Mixpanel / GA4 / Amplitude), and basic SQL.
- Bonus: Technical background or prior experience shipping student/hackathon products.`,
  },
  {
    label: "UI/UX Designer Intern",
    role: "Figma / Design Systems / User Research",
    text: `Join our Design team as a UI/UX Designer Intern crafting intuitive, accessible web and mobile experiences.

Responsibilities:
- Create user flows, low-fidelity wireframes, interactive prototypes, and high-fidelity UI screens in Figma.
- Contribute to our shared design system with reusable components, typography tokens, and WCAG accessibility states.
- Run usability testing sessions, synthesize qualitative feedback, and collaborate with frontend engineers on handoff.

Requirements:
- Strong portfolio demonstrating end-to-end UX process, visual hierarchy, and interaction design in Figma.
- Understanding of responsive layout grids, design systems, and WCAG contrast/accessibility standards.
- Bonus: Familiarity with Motion/prototyping micro-interactions, HTML/CSS, or Tailwind CSS.`,
  },
  {
    label: "Mobile App Developer Intern",
    role: "React Native / Flutter / Android",
    text: `Seeking a Mobile App Developer Intern to build smooth, reliable cross-platform mobile experiences.

Responsibilities:
- Implement responsive mobile screens, navigation flows, and offline caching in React Native or Flutter.
- Integrate RESTful APIs, push notifications, and native device capabilities (camera, biometrics, storage).
- Profile frame rates, fix platform-specific layout bugs on iOS and Android, and ship store-ready builds.

Requirements:
- Hands-on experience with React Native (TypeScript) or Flutter (Dart) / Kotlin.
- Understanding of mobile state management, async API integration, and Git workflows.
- Bonus: Published app on Play Store / App Store or familiarity with Firebase.`,
  },
  {
    label: "Cybersecurity Intern",
    role: "AppSec / OWASP / Network Security",
    text: `We are hiring a Cybersecurity Intern to help strengthen application and cloud security posture.

Responsibilities:
- Perform vulnerability assessments, dependency audits, and OWASP Top 10 web application testing.
- Triage security alerts, review authentication/authorization flows, and document remediation steps.
- Automate security checks in CI pipelines and assist with threat modeling for new features.

Requirements:
- Foundational understanding of networking (TCP/IP, HTTP/TLS), Linux, and OWASP Top 10 vulnerabilities.
- Familiarity with security tooling (Burp Suite, Nmap, Wireshark, or Trivy) and scripting in Python or Bash.
- Bonus: CTF participation, cloud IAM basics, or Security+ / CEH coursework.`,
  },
  {
    label: "QA & Test Automation Intern",
    role: "Playwright / Selenium / API Testing",
    text: `Join our Quality Engineering team as a QA & Test Automation Intern ensuring reliable software releases.

Responsibilities:
- Write end-to-end browser test suites using Playwright or Cypress and API regression tests in Postman/Pytest.
- Design test plans, edge-case matrices, and reproducible bug reports with logs and network traces.
- Integrate automated test runs into GitHub Actions CI workflows and monitor flaky test stability.

Requirements:
- Knowledge of web technologies (HTML/CSS/DOM, REST APIs, JSON) and TypeScript, JavaScript, or Python.
- Experience with Playwright, Cypress, Selenium, or API testing tools.
- Strong attention to detail and systematic debugging mindset.`,
  },
  {
    label: "Business Analyst Intern",
    role: "Requirements / SQL / Stakeholder Ops",
    text: `We are seeking a Business Analyst Intern to bridge business operations, data analysis, and product execution.

Responsibilities:
- Gather business requirements from stakeholders, map process workflows, and document functional specifications.
- Analyze operational KPIs using SQL and Excel/Google Sheets to identify bottlenecks and cost-saving opportunities.
- Prepare weekly executive decks and track project milestones across cross-functional teams.

Requirements:
- Strong analytical, documentation, and presentation skills (Excel/Sheets, SQL, PowerPoint/Slides).
- Familiarity with BI dashboards (Power BI / Tableau) and Agile/Jira workflows.
- Ability to translate ambiguous business questions into structured metrics and action plans.`,
  },
];

export const DEMO_ANALYSIS_RESULT: AnalysisResponse = {
  is_demo: true,
  search_query: "Frontend React TypeScript Next.js Internship",
  raw_text: `AARAV SHARMA
aarav.sharma@example.edu | +91 98765 43210 | Bengaluru, India

EDUCATION
B.Tech in Computer Science & Engineering, RV College of Engineering (2026)

SKILLS
TypeScript, React, Next.js, JavaScript, Tailwind CSS, Python, FastAPI, Git, PostgreSQL, REST APIs, Figma

EXPERIENCE
Software Engineering Intern — NovaPulse Labs (May 2025 – Aug 2025)
- Built dashboard pages in React and integrated backend endpoints.
- Helped improve page loading speed and fixed UI bugs reported by QA.
- Worked with designers to implement responsive layouts for mobile users.

PROJECTS
CampusConnect Event Portal
- Created a student event registration portal using Next.js and PostgreSQL.
- Added user login and admin event management tables.`,
  profile: {
    name: "Aarav Sharma",
    email: "aarav.sharma@example.edu",
    phone: "+91 98765 43210",
    skills: [
      "TypeScript",
      "React",
      "Next.js",
      "JavaScript",
      "Tailwind CSS",
      "Python",
      "FastAPI",
      "Git",
      "PostgreSQL",
      "REST APIs",
      "Figma",
    ],
    education: [
      {
        institution: "RV College of Engineering",
        degree: "B.Tech in Computer Science & Engineering",
        graduation_year: "2026",
      },
    ],
    experience: [
      {
        company: "NovaPulse Labs",
        title: "Software Engineering Intern",
        start_date: "May 2025",
        end_date: "Aug 2025",
        responsibilities: [
          "Built dashboard pages in React and integrated backend endpoints.",
          "Helped improve page loading speed and fixed UI bugs reported by QA.",
          "Worked with designers to implement responsive layouts for mobile users.",
        ],
      },
    ],
  },
  analysis: {
    ats_score: 82,
    strengths: [
      "Strong core stack overlap with TypeScript, React, Next.js, and Tailwind CSS explicitly demonstrated in both internship work and projects.",
      "Clean, single-column academic and internship chronology with clear graduation timeline (2026) suitable for ATS parsers.",
      "Practical cross-functional collaboration with design (Figma) and backend REST API integration.",
    ],
    weaknesses: [
      "Experience bullets lack quantified performance or adoption metrics (e.g., LCP reduction %, bug resolution volume, or user count).",
      "Missing explicit mention of Motion/Framer Motion, GraphQL, and automated testing tools (Jest / Playwright) listed in the target JD.",
      "No GitHub, live portfolio, or deployed project links included in the contact header.",
    ],
    suggestions: [
      "Quantify frontend optimizations with concrete Core Web Vitals numbers (e.g., reduced LCP by 34% via dynamic imports and image optimization).",
      "Add a concise testing & animation line item mentioning Playwright/Jest coverage and Motion micro-interactions where applicable.",
      "Include clickable GitHub and portfolio URLs alongside email and phone in the header for instant recruiter verification.",
    ],
  },
  gap_analysis: {
    matching_skills: [
      "TypeScript",
      "React",
      "Next.js",
      "Tailwind CSS",
      "REST APIs",
      "Git",
      "Figma",
    ],
    missing_skills: [
      "Motion / Framer Motion",
      "Playwright / Jest Testing",
      "GraphQL",
      "Core Web Vitals Optimization",
      "CI/CD Pipelines",
    ],
    learning_priority: [
      "Playwright / Jest Testing",
      "Motion / Framer Motion",
      "Core Web Vitals Optimization",
      "GraphQL",
      "CI/CD Pipelines",
    ],
    overall_gap_assessment:
      "Strong foundational alignment across the core Next.js, TypeScript, and Tailwind CSS stack; closing gaps in automated frontend testing, Motion animation primitives, and GraphQL will move this profile into the top decile.",
  },
  improvement: {
    improved_bullets: [
      {
        original: "Built dashboard pages in React and integrated backend endpoints.",
        improved:
          "Architected 6 modular analytics dashboard views in React and TypeScript, integrating paginated REST endpoints with optimistic UI updates to cut perceived data-load latency by 35%.",
      },
      {
        original: "Helped improve page loading speed and fixed UI bugs reported by QA.",
        improved:
          "Improved Largest Contentful Paint (LCP) from 3.1s to 1.8s via route-level code splitting and asset memoization while resolving 25+ cross-browser UI defects prior to release.",
      },
      {
        original: "Worked with designers to implement responsive layouts for mobile users.",
        improved:
          "Partnered with product designers in Figma to ship an accessible, mobile-first Tailwind CSS component library achieving WCAG AA contrast compliance across 12+ viewports.",
      },
    ],
    overall_feedback: [
      "Your technical foundation matches the core frontend stack well, and your internship experience gives you credible production context.",
      "Shift each bullet from passive task descriptions ('Helped improve', 'Worked with') to outcome-driven engineering statements backed by metrics, architecture choices, and user impact.",
      "Adding automated testing exposure and live demo links will substantially raise recruiter confidence and ATS keyword coverage.",
    ],
  },
  ranked_jobs: [
    {
      title: "Frontend React & Next.js Engineering Intern",
      company: "Linearity Cloud",
      score: 88,
      matching_skills: ["React", "Next.js", "TypeScript", "Tailwind CSS"],
      application_link: "https://wellfound.com/jobs",
    },
    {
      title: "Product UI / TypeScript Intern",
      company: "StackCraft Labs",
      score: 81,
      matching_skills: ["TypeScript", "React", "Figma", "REST APIs"],
      application_link: "https://internshala.com/internships",
    },
    {
      title: "Full-Stack Next.js & Python Intern",
      company: "Veloce AI",
      score: 76,
      matching_skills: ["Next.js", "Python", "FastAPI", "PostgreSQL"],
      application_link: "https://www.linkedin.com/jobs",
    },
    {
      title: "Web Platform & Design Systems Intern",
      company: "PrismGrid",
      score: 72,
      matching_skills: ["React", "Tailwind CSS", "Git", "Figma"],
      application_link: "https://wellfound.com/jobs",
    },
    {
      title: "Frontend Developer Intern (Next.js)",
      company: "CloudScale Studio",
      score: 69,
      matching_skills: ["Next.js", "JavaScript", "REST APIs"],
      application_link: "https://internshala.com/internships",
    },
    {
      title: "Software Engineering Intern — UI",
      company: "MetricFlow",
      score: 64,
      matching_skills: ["TypeScript", "React", "Git"],
      application_link: "https://www.linkedin.com/jobs",
    },
  ],
};
