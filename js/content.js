// All copy comes from the resume and the projects' own READMEs. No invented numbers.
export const ME = {
  name: 'Sayon Upadhyay Dahal',
  role: 'Software engineering intern candidate, Summer 2027',
  email: 'sayonupadhyay1234@gmail.com',
  github: 'https://github.com/maybesayon',
  linkedin: 'https://linkedin.com/in/upasay',
};

const gh = 'https://github.com/maybesayon/';

export const ZONES = [
  {
    id: 'home', name: 'Home', title: "Namaste, I'm Sayon",
    body: [
      'I was born in Nepal and I am from Lalitpur. I study in Texas now, I want to work in New York, and Japan is the next dream.',
      'I build AI infrastructure and honest evaluations of LLM agents. This ride goes through all these places in one day.',
    ],
    bullets: [], links: [],
  },
  {
    id: 'goal', name: 'New York', title: 'New York is the goal',
    body: ['I am looking for a software engineering internship for Summer 2027, in AI/ML and backend systems. I am drawn to quant and AI teams in New York.'],
    bullets: [
      'GPA 3.8 in Computer Science, class of 2028',
      'Three internships, including automation for 8,000+ users with 99% uptime during live events',
      'I report negative results honestly: APEX\'s model scored 63.3% against a 70.3% baseline, and the app says so',
    ],
    links: [{ t: 'Email me', h: 'mailto:sayonupadhyay1234@gmail.com' }],
  },
  {
    id: 'education', name: 'Education', color: '#7fb8ff',
    kicker: '01 Education',
    title: 'University of North Texas',
    body: ['Denton, Texas. B.S. in Computer Science.'],
    bullets: [
      'GPA 3.8, August 2024 to May 2028',
      'Coursework: Data Structures & Algorithms (C++), Discrete Mathematics, Probability & Statistics, Calculus',
      'Data Streaming Engineer Foundations, Confluent (Sep 2026)',
      'Fundamentals of Machine Learning and Artificial Intelligence, AWS (Sep 2026)',
    ],
    links: [],
  },
  {
    id: 'experience', name: 'Experience', color: '#ffb454',
    kicker: '02 Work experience',
    title: 'Three internships in Kathmandu',
    body: ['Software development, testing and data work.'],
    bullets: [
      'Meraki Health Solutions (Dec 2023 to Feb 2024): Software Development Intern. Automated test suites, built test-first for a patient records platform, raised test coverage ~20%. Worked with product to prioritize defects, improving data integrity ~10%',
      'Advisory Center for International Education (Sep 2023 to Nov 2023): Software Development Intern. Python ETL pipelines on AWS (S3, Lambda) improved team efficiency ~25%. Optimized SQL queries behind dashboards, improving report generation ~20%',
      'KTM Live Entertainment (May 2023 to Aug 2023): Software Development Intern. Automated ticketing and check-in for 8,000+ users with 99% uptime during live events. Root-cause analysis and scripts cut incident resolution time 15%',
    ],
    links: [{ t: 'Résumé (PDF)', h: 'Sayon_Upadhyay_Dahal_Resume.pdf' }],
  },
  {
    id: 'research', name: 'Research', color: '#6ee7c8',
    kicker: '03 Independent research',
    title: 'How Much of LLM Trading-Agent Performance Survives Bias-Controlled Evaluation?',
    body: [
      'Independent research, February 2026 to present.',
      'There are no results yet, and none are claimed.',
    ],
    bullets: [
      'A Python evaluation harness that raises on out-of-order records instead of filtering silently. 83 synthetic-data tests, and the engine matches an independent implementation to 1e-12',
      'A six-strategy ablation ladder, and a three-condition protocol that measures how much apparent performance is training-data memorization',
      'Qwen3-14B on vLLM with pinned revisions, fixed seeds and every LLM call cached. Deflated Sharpe ratio, stationary bootstrap, factor-adjusted alpha',
    ],
    media: [
      { t: 'img', src: 'assets/research/paper-p1.jpg', cap: 'The pre-experiment manuscript (v2.0): frozen protocol and analysis plan. All result fields are marked placeholders.' },
    ],
    links: [
      { t: 'Read the paper (PDF)', h: gh + 'llm-trading-agent-research/blob/HEAD/paper/manuscript.pdf' },
      { t: 'Repository', h: gh + 'llm-trading-agent-research' },
    ],
  },
  {
    id: 'tollbooth', name: 'Tollbooth', color: '#ffb454',
    kicker: '04 Projects, open source AI infrastructure',
    title: 'Tollbooth',
    body: [
      'A transparent proxy that meters every OpenAI and Anthropic request by team, model and key, so you know where your LLM spend goes.',
      'Apps keep their SDKs and change only the base URL and key. Each request is logged with tokens, cost and latency. No prompt content is stored.',
    ],
    bullets: [
      'Per-team virtual keys stored as hashes, provider keys encrypted at rest',
      'SSE streams relayed unbuffered, with usage parsed across two providers. Upstream errors, mid-stream failures and client disconnects are still recorded',
      'Exact integer-nanodollar cost from config-driven pricing',
      'Role-based access for viewer, editor and admin, with an audit log of sign-ins and every change to keys, credentials and budgets',
      'Hard spend budgets return a provider-format 429 with Retry-After',
      'Stack: Python, FastAPI, SQLite/PostgreSQL, Docker, SSE',
    ],
    media: [
      { t: 'video', src: 'assets/tollbooth/launch.mp4', poster: 'assets/tollbooth/poster.jpg', cap: 'Launch video, 25 seconds. Every number comes from a seeded demo ledger of synthetic traffic, not real customer spend.' },
      { t: 'img', src: 'assets/tollbooth/dashboard.jpg', cap: 'Spend by team on the demo ledger: research made 2% of the requests and 38% of the bill.' },
      { t: 'img', src: 'assets/tollbooth/budgets.jpg', cap: 'Hard budgets refuse requests in the provider\'s own error format. The SDK raises a normal 429.' },
      { t: 'img', src: 'assets/tollbooth/routing.jpg', cap: 'Failover: the first provider returns 503, the next model answers, and the ledger records both attempts.' },
    ],
    links: [{ t: 'Repository', h: gh + 'tollbooth' }],
  },
  {
    id: 'blackout', name: 'Blackout', color: '#ff6b7a',
    kicker: '04 Projects, Atlassian Forge app, source private',
    title: 'Blackout: crash-test your organization before reality does',
    body: [
      'Organizational chaos engineering for Jira. It builds a dependency model of your people, work, documents and approvals, simulates losing any of them, shows what breaks, and retests a fix before anyone changes anything for real.',
      'The moment it is built around: a named backup is not enough if they cannot open the runbook.',
    ],
    bullets: [
      'Deterministic and explainable: plain TypeScript graph logic, no AI service, no external hosting',
      'Unknown stays unknown: access that could not be checked is shown as unverified, never assumed',
      'Simulations change nothing. A Jira issue is created only after an explicit confirmation',
      'The resilience score is a modeled indicator with documented weights, not a prediction',
    ],
    steps: [
      ['Model', 'Builds a dependency model of people, work, documents and approvals from Jira and Confluence.'],
      ['Confirm', 'You add what Jira cannot tell it: backups, required documents, alternative approvers.'],
      ['Lab', 'Pick anything as unavailable and see what is Blocked or Unverified, and why.'],
      ['Recovery', 'Try suggested fixes virtually, compare before and after, then create one Jira issue only after you confirm.'],
    ],
    links: [{ t: 'Ask me for a walkthrough', h: 'mailto:sayonupadhyay1234@gmail.com?subject=Blackout%20walkthrough' }],
  },
  {
    id: 'earlier', name: 'More projects', color: '#c9a0ff',
    kicker: '04 Projects, more work',
    title: 'APEX and CyberGuard AI',
    body: ['APEX is the one to read first: it reports its own negative result.'],
    bullets: [
      'APEX negative result: across 10 large-cap tickers the model\'s 63.3% walk-forward accuracy trailed a 70.3% majority-class baseline, so the Forecast screen shows a "No demonstrated skill" banner',
      'APEX: a multi-user stock analysis platform on Next.js, TypeScript, FastAPI and SQLAlchemy, with watchlists, a trade journal, RSI, MACD, Bollinger Bands and a strategy backtester',
      'APEX validation: leakage-free, with walk-forward splits, a label-horizon embargo and Platt calibration, benchmarked against a majority-class baseline',
      'CyberGuard AI: a scikit-learn MLPClassifier on 1,000 synthetic logs, 98% accuracy and 0.98 F1 on held-out synthetic data, not a real-traffic benchmark. Mapped to MITRE ATT&CK with LLM-written analyst summaries',
      'CyberGuard AI comparison: a Random Forest baseline against an MLP (64-32-16-1, Adam, early stopping), with 0-100 risk scores and Low to Critical levels',
    ],
    links: [
      { t: 'APEX repository', h: gh + 'apex' },
      { t: 'CyberGuard AI repository', h: gh + 'cyberguard-ai' },
    ],
  },
  {
    id: 'stack', name: 'Tech stack', color: '#8fd3ff',
    kicker: '05 Tech stack',
    title: 'What I build with',
    body: ['The languages and tools from my résumé.'],
    bullets: [
      'Languages: Python, TypeScript, JavaScript, SQL, C/C++, Bash',
      'AI and ML: LLM APIs (OpenAI, Anthropic), vLLM, agentic workflows, tool calling, evaluation harnesses, scikit-learn, LightGBM, Transformers, pandas, NumPy',
      'Backend and infra: FastAPI, REST APIs, SSE streaming, Next.js, SQLAlchemy, PostgreSQL, SQLite, Docker, AWS (S3, Lambda), Linux, Git',
      'Engineering practice: Pytest, test-driven development, fault injection, encryption at rest, RBAC, audit logging, leakage-free validation, reproducible builds, JIRA, Agile/Scrum',
      'Claude Code: agentic implementation, test generation and experiment execution, in a spec-driven workflow with human design, code review and result verification',
    ],
    links: [],
  },
  {
    id: 'contact', name: 'Contact', color: '#ffe9c7',
    kicker: 'Finish line, open to Summer 2027 internships',
    title: "Let's talk",
    body: ['I am open to software engineering internships for Summer 2027. Email is the best way to reach me.'],
    bullets: [],
    links: [
      { t: 'sayonupadhyay1234@gmail.com', h: 'mailto:sayonupadhyay1234@gmail.com' },
      { t: 'Résumé (PDF)', h: 'Sayon_Upadhyay_Dahal_Resume.pdf' },
      { t: 'GitHub', h: ME_GH() },
      { t: 'LinkedIn', h: 'https://linkedin.com/in/upasay' },
    ],
  },
];
function ME_GH() { return 'https://github.com/maybesayon'; }

// The course: a road running north from the start banner. Stations sit where the road is flat (derivative zero).
export const COURSE = {
  gap: 55, first: 60, sStart: -6, startBanner: 5,
  roadX: s => 9 * Math.cos(Math.PI * (s - 60) / 55),
  roadSlope: s => -9 * Math.PI / 55 * Math.sin(Math.PI * (s - 60) / 55),
};
ZONES.forEach((z, i) => { const s = COURSE.first + COURSE.gap * i; z.s = s; z.pos = [COURSE.roadX(s), -s]; });
COURSE.sEnd = COURSE.first + COURSE.gap * (ZONES.length - 1);
