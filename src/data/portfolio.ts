/* =====================================================================
   DATA — Single source of truth for the React + TypeScript Ink Portfolio
   Grounded strictly in Prit Patel's verified GitHub profile & this repo.
   ===================================================================== */

export interface InkColor {
  name: string;
  hex: string;
}

export interface StepItem {
  title: string;
  line: string;
  icon: 'talk' | 'sketch' | 'build' | 'launch';
}

export interface OssStat {
  val: string;
  em: string;
  label: string;
}

export interface OssContribution {
  repo: string;
  stars: string;
  badge: string;
  url: string;
  desc: string;
  category: string;
  date: string;
}

export interface ProjectMetric {
  label: string;
  value: string;
  note: string;
}

export interface ProjectDecision {
  title: string;
  chosen: string;
  over: string;
  why: string;
  tradeoff: string;
}

export interface ProjectImprovement {
  area: string;
  before: string;
  after: string;
  how: string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  name: string;
  year: string;
  category: 'AI & Agents' | 'Security' | 'Product' | 'Compilers';
  role: string;
  link: string;
  repo: string;
  line: string;
  summary: string;
  image: string;
  demo: boolean;
  stack: string[];
  problem: string;
  approach: string;
  architectureSteps: string[];
  improvements: ProjectImprovement[];
  edgeCases: string[];
  result: string;
  learned: string;
  metrics: ProjectMetric[];
  decisions: ProjectDecision[];
}

export interface ExperienceItem {
  id: string;
  period: string;
  role: string;
  company: string;
  type: 'Work' | 'Education';
  summary: string;
  highlights: string[];
  stack: string[];
}

export interface ProcessChapter {
  num: string;
  title: string;
  tagline: string;
  story: string;
  icon: StepItem['icon'];
  deliverables: string[];
  tools: string[];
  note: string;
}

export interface JourneyMilestone {
  year: string;
  title: string;
  detail: string;
  href?: string;
}

export const ME = {
  name: 'prit',
  fullName: 'Prit Patel',
  role: 'AI product builder & full-stack engineer',
  location: 'Anand, Gujarat',
  phone: '+91 6353769515',
  whatsapp: 'https://wa.me/916353769515',
  resumePdf: '/assets/Prit_Resume.pdf',
  resumeDrive: 'https://drive.google.com/file/d/1A5FbgmfZmK-kuUbTDt42ECnz_JsFM-WA/view?usp=sharing',
  headlineLead: 'I turn ',
  headlineItalic: '“what if”',
  headlineTrail: ' into live links.',
  subline:
    'AI product builder with a curious mind. Resilient backends, autonomous agents, and products that feel a little bit like play.',
  aboutHeading: 'Part builder, part bug-hunter, fully caffeinated.',
  about:
    'Final-year B.Tech CSE student at CHARUSAT University (9.71 / 10, graduating 2027) building agentic AI systems, security tooling, and production backends. Most days I’m either shipping zero-to-one products or reading unfamiliar codebases, reproducing real bugs, and sending upstream pull requests with tests. 400+ LeetCode problems solved, 34 upstream PRs merged across 9 public repos totaling 96.8k stars (42 external PRs total, plus 34 active PRs in review and 4 private advisories).',
  email: 'pritptl2412@gmail.com',
  instagram: 'https://www.instagram.com/prit__2412/',
  instagramHandle: '@prit__2412',
  github: 'https://github.com/pritpatel2412',
  linkedin: 'https://www.linkedin.com/in/prit-patel-904272307',
  leetcode: 'https://leetcode.com/u/prit__2412/',
};

export const MAIL_HREF = `mailto:${ME.email}?subject=${encodeURIComponent(`Hi ${ME.name} 👋`)}`;

export const SKILLS = [
  'Agentic AI & RAG',
  'FastAPI & Python',
  'TypeScript & Next.js',
  'Security Tooling',
  'Playwright Automation',
  'Developer Tools',
  'Open Source',
];

export const STEPS: StepItem[] = [
  {
    title: 'Talk',
    line: 'Start with the real bottleneck, the user flow, and the one thing that must work.',
    icon: 'talk',
  },
  {
    title: 'Sketch',
    line: 'Map the architecture, failure modes, and interface on paper before coding.',
    icon: 'sketch',
  },
  {
    title: 'Build',
    line: 'Ship resilient backends, clean frontends, and tests that catch regressions early.',
    icon: 'build',
  },
  {
    title: 'Launch',
    line: 'Deploy live, measure latency, fix real-world bugs, and keep improving in public.',
    icon: 'launch',
  },
];

export const PROCESS_CHAPTERS: ProcessChapter[] = [
  {
    num: '01',
    title: 'Talk',
    tagline: 'Find the one sharp problem hiding under five vague ideas.',
    story:
      'Before opening an editor, I ask what breaks today, who feels the friction, and what “actually done” looks like in real life. On StayChat AI, that meant separating what Gemini should classify from what deterministic Python must decide — so production stays predictable.',
    icon: 'talk',
    deliverables: [
      'Plain-English problem brief & edge-case list',
      'Clear non-goals so scope never balloons',
      'Success metric you can actually measure',
    ],
    tools: ['Notebooks', 'Whiteboard', 'User Flows', 'QA Logs'],
    note: 'Rule #1: if I cannot explain the feature in two sentences, I do not understand it yet.',
  },
  {
    num: '02',
    title: 'Sketch',
    tagline: 'Draw the messy version on paper before it costs engineering time.',
    story:
      'I map data paths, fallback chains, privacy boundaries, and failure modes right on dotted paper. With Blip, sketching the capture pipeline early led straight to RAM-only screenshots and a local redactor sitting in front of every Groq call.',
    icon: 'sketch',
    deliverables: [
      'End-to-end architecture & fallback diagram',
      'Security & privacy guardrails mapped early',
      'Clickable rough flow or API schema draft',
    ],
    tools: ['Dotted Paper', 'System Diagrams', 'API Contracts', 'Threat Modeling'],
    note: 'Five minutes sketching saves five hours untangling a brittle pipeline.',
  },
  {
    num: '03',
    title: 'Build',
    tagline: 'Write boring, fast, testable code — then make the UI feel alive.',
    story:
      'I ship thin vertical slices end to end: strict TypeScript on the front, typed Python/FastAPI or Node on the back, Redis caches and Celery queues where latency matters. Every weird bug I hit turns into a regression test — the same habit behind 34 merged upstream OSS PRs.',
    icon: 'build',
    deliverables: [
      'Strict TypeScript + Python/FastAPI implementation',
      'Deterministic guardrails, retries & fallbacks',
      'Focused tests around real failure boundaries',
    ],
    tools: ['Python', 'FastAPI', 'TypeScript', 'React', 'Redis', 'Playwright'],
    note: 'Make it correct first. Then make it 30× faster (ask Blip’s capture tick: 204 ms → 6 ms).',
  },
  {
    num: '04',
    title: 'Launch',
    tagline: 'Real users, real latency charts, real fixes shipped in public.',
    story:
      'A repo sitting locally is a draft; a live link is a product. I deploy, profile real bottlenecks, triage bugs by priority tier, and write down what I would change next — turning every launch into sharper instincts for the next build.',
    icon: 'launch',
    deliverables: [
      'Live deployment with real telemetry & profiling',
      'Bug triage matrix with clear reproduction notes',
      'Clean README, docs & open-source polish',
    ],
    tools: ['Vercel', 'AWS EC2', 'GitHub Actions', 'Profiling', 'Open Source'],
    note: 'Ship small, measure honestly, fix fast, keep building things people enjoy touching.',
  },
];

export const JOURNEY_MILESTONES: JourneyMilestone[] = [
  {
    year: '2023',
    title: '100 / 100 in Maths → B.Tech CSE at CHARUSAT',
    detail: 'Graduated higher secondary with a perfect 100 in Mathematics and started Computer Science Engineering (holding 9.71 / 10 CGPA).',
  },
  {
    year: '2025',
    title: 'KemLang — my first programming language',
    detail: 'Wanted beginners to learn loops and logic in Gujarati. Built a handwritten recursive-descent parser, CLI, playground, and VS Code extension.',
    href: '/projects/kemlang',
  },
  {
    year: '2025',
    title: 'Kyren & CodeGuard — AI meets real workflows',
    detail: 'Shipped an AI learning OS with 30 fps in-browser MediaPipe proctoring (ProctorX) and a PR security reviewer with AST taint checks.',
    href: '/projects/kyren',
  },
  {
    year: '2026',
    title: 'RedForge, SearchMind & 3 roles across AI & full-stack',
    detail: 'Built RedForge from scratch, shipped SearchMind API (two-tier Redis cache + Brave/SerpAPI failover), trained GANs at Elevance Skills, and joined StayChat AI.',
    href: '/experience',
  },
  {
    year: '2026',
    title: '34 upstream PRs merged across 96.8k+ GitHub stars',
    detail: 'Read unfamiliar upstream codebases — cognee (34.4k★), OpenMausBot (33.9k★, 14 PRs), LEANN (13.9k★), MoviePilot (12.4k★), parsedatetime (3 PRs), aiometadata, crossnote, agent-trace (7 PRs) & kernel-ai-assistant (3 PRs) — and shipped tested fixes.',
    href: '/experience#exp-oss',
  },
  {
    year: '2026',
    title: 'Blip v1.0.1 — a tiny workday buddy',
    detail: 'Built a privacy-first Windows desktop pixel pet solo for the OpenUI Buildathon, cutting capture tick p95 from 204 ms → 6 ms.',
    href: '/projects/blip',
  },
];

export const OSS_STATS: OssStat[] = [
  { val: '34', em: '', label: 'Upstream PRs merged' },
  { val: '34', em: '', label: 'Active PRs in review' },
  { val: '4', em: '', label: 'Private security advisories' },
  { val: '96.8k', em: '', label: 'Combined repo stars' },
];

export const OSS: OssContribution[] = [
  {
    repo: 'topoteretes/cognee',
    stars: '34.4k ★',
    badge: 'PR #3457',
    url: 'https://github.com/topoteretes/cognee/pull/3457',
    desc: 'fix(graph) — added missing is_empty method to NeptuneGraphDB.',
    category: 'Graph Memory',
    date: 'Jul 2026',
  },
  {
    repo: 'milind-soni/OpenMausBot',
    stars: '33.9k ★',
    badge: '14 PRs merged',
    url: 'https://github.com/milind-soni/OpenMausBot/pull/11356',
    desc: 'IPv6/metadata SSRF guards (#11353, #11354, #11356), pictures spawn fix (#11274), MCP tool budget protection (#11202), OAuth renewal (#10507), failover restore & secret redaction.',
    category: 'AI Agents & Security',
    date: 'Jan 2027',
  },
  {
    repo: 'StarTrail-org/LEANN',
    stars: '13.9k ★',
    badge: '2 PRs merged',
    url: 'https://github.com/StarTrail-org/LEANN/pull/379',
    desc: 'Made OpenAI & MLX embedding progress bars conditional on build mode + README fixes.',
    category: 'Vector Search',
    date: 'Jun 2026',
  },
  {
    repo: 'jxxghp/MoviePilot',
    stars: '12.4k ★',
    badge: '2 PRs merged',
    url: 'https://github.com/jxxghp/MoviePilot/pull/8064',
    desc: 'Blocked unauthorized public agent inference (#7996) + qBittorrent priority=0 readback check (#8064).',
    category: 'Auth & Reliability',
    date: 'Dec 2026',
  },
  {
    repo: 'bear/parsedatetime',
    stars: '713 ★',
    badge: '3 PRs merged',
    url: 'https://github.com/bear/parsedatetime/pull/605',
    desc: 'Fixed quadratic whitespace backtracking (#605), numeric week-modifier off-by-one (#387), and signed year offsets (#386).',
    category: 'Date Parsing',
    date: 'Dec 2026',
  },
  {
    repo: 'cedya77/aiometadata',
    stars: '621 ★',
    badge: 'PR #1003',
    url: 'https://github.com/cedya77/aiometadata/pull/1003',
    desc: 'fix(jellyfin) — kept unreleased watchlist films in upcoming metadata responses.',
    category: 'Media Metadata',
    date: 'Dec 2026',
  },
  {
    repo: 'shd101wyy/crossnote',
    stars: '578 ★',
    badge: 'PR #726',
    url: 'https://github.com/shd101wyy/crossnote/pull/726',
    desc: 'fix(ebook) — awaited cleanup of downloaded images inside finally before resolving export.',
    category: 'Reliability',
    date: 'Dec 2026',
  },
  {
    repo: 'Siddhant-K-code/agent-trace',
    stars: '322 ★',
    badge: '7 PRs merged',
    url: 'https://github.com/Siddhant-K-code/agent-trace/pull/1076',
    desc: 'UTC ISO & duration validation (#1076, #1077, #1078) + SendGrid, Vault & AWS ASIA* secret redaction and URI path matching.',
    category: 'AI Security',
    date: 'Jan 2027',
  },
  {
    repo: 'NickMonrad/kernel-ai-assistant',
    stars: '40 ★',
    badge: '3 PRs merged',
    url: 'https://github.com/NickMonrad/kernel-ai-assistant/pull/3355',
    desc: 'Stripped leaked [System:] tags (#3355), accepted reminder alias keys (#3353), and excluded untitled chats from search (#3154).',
    category: 'Memory & Search',
    date: 'Jan 2027',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'blip',
    slug: 'blip',
    name: 'Blip',
    year: '2026',
    category: 'Product',
    role: 'Solo Creator & Designer',
    link: 'https://meetblip.vercel.app',
    repo: 'https://github.com/pritpatel2412/Blip',
    line: 'Your tiny workday buddy — a local-first Windows pixel pet that grows with your focus.',
    summary:
      'Built solo for the OpenUI Buildathon (v1.0.1, MIT), Blip is a privacy-first Windows 11 desktop companion in Electron, TypeScript, React, SQLite, Win32, and Groq (Llama 3.x) that tracks active focus, detects drift from daily goals, and writes a nightly recap.',
    image: '/assets/work/blip.jpg',
    demo: false,
    stack: ['Electron', 'TypeScript', 'React', 'SQLite', 'Win32', 'Windows OCR', 'Groq (Llama 3.x)'],
    problem:
      'Productivity trackers either spy on your machine with cloud-uploaded screenshots or nag you with rigid pomodoro timers that break deep work. On Windows, naive WASM OCR loops also spike CPU and stutter the UI.',
    approach:
      'Engineered an offline-first desktop runtime with RAM-only capture buffers, a pre-capture blocklist guard, a local PII/secret redactor before every Groq call, OS safeStorage API key encryption, and a persistent Win32 foreground-window detector feeding indexed SQLite tables.',
    architectureSteps: [
      'Win32 Window Detector',
      'Blocklist Guard',
      'RAM-only Screenshot',
      'Native Windows OCR',
      'Local Redactor',
      'Groq (Llama 3.x)',
      'Indexed SQLite',
    ],
    improvements: [
      {
        area: 'Busy capture tick (p95)',
        before: '204 ms',
        after: '6 ms',
        how: 'Replaced in-process WASM Tesseract OCR with native Windows OCR and switched from spawning checks per tick to a persistent Win32 foreground detector (own benchmark, one laptop).',
      },
      {
        area: 'Dashboard long task (p95)',
        before: '1,005 ms',
        after: '56 ms',
        how: 'Added targeted SQLite indexes on timeline/session query paths and trimmed synchronous UI aggregation during state refreshes (own benchmark, one laptop).',
      },
      {
        area: 'Screenshot privacy',
        before: 'Disk temp files',
        after: 'RAM-only + pre-guard',
        how: 'Blocked sensitive apps before capture, kept image buffers strictly in memory (zero disk writes), and ran a local redactor ahead of every LLM call.',
      },
    ],
    edgeCases: [
      'Full offline mode: pet reactions, window tracking, and timeline storage continue cleanly without network or Groq API keys.',
      'Pre-capture blocklist prevents password managers, banking tabs, or excluded apps from ever entering OCR memory.',
      'API keys are encrypted via Electron safeStorage rather than plaintext JSON config files.',
    ],
    result:
      'Shipped Blip v1.0.1 solo under MIT license with 34× faster capture ticks (204 ms → 6 ms p95) and 18× shorter dashboard main-thread blocks (1,005 ms → 56 ms p95) — zero cloud tracking required.',
    learned:
      'Native OS primitives (Win32 + Windows OCR) routinely crush bundled WASM libraries by an order of magnitude on desktop hardware — and privacy constraints force cleaner pipeline boundaries.',
    metrics: [
      { label: 'Capture Tick p95', value: '204 → 6ms', note: 'Native Windows OCR + Win32' },
      { label: 'Dashboard Long Task', value: '1005 → 56ms', note: 'Indexed SQLite queries' },
      { label: 'Privacy Guarantee', value: 'RAM-only', note: 'Zero screenshots on disk' },
    ],
    decisions: [
      {
        title: 'OCR Runtime',
        chosen: 'Native Windows OCR + persistent Win32 detector',
        over: 'WASM Tesseract.js inside Electron',
        why: 'Eliminates heavy WASM CPU spikes and drops busy capture tick p95 from 204 ms to 6 ms.',
        tradeoff: 'Ties native OCR optimizations to Windows 11 rather than shipping a single cross-platform binary.',
      },
      {
        title: 'LLM Data Boundary',
        chosen: 'Pre-capture blocklist + local text redactor',
        over: 'Sending raw screen text straight to cloud LLM',
        why: 'Ensures sensitive windows never enter OCR and credentials are scrubbed before leaving the device.',
        tradeoff: 'Slightly lower recall on redacted snippets in exchange for strict privacy by design.',
      },
    ],
  },
  {
    id: 'searchmind',
    slug: 'searchmind',
    name: 'SearchMind API',
    year: '2026',
    category: 'AI & Agents',
    role: 'Backend Architect',
    link: 'https://search-mind-api.vercel.app',
    repo: 'https://github.com/pritpatel2412/SearchMind-API',
    line: 'Open-source Tavily alternative for AI agents with parallel JS extraction & deep research.',
    summary:
      'AI-native web search and extraction API (Python, Redis, Celery, Playwright, Claude API, LangChain/LangGraph) built with provider failover, JS rendering, two-tier caching, and a typed Python SDK.',
    image: '/assets/work/searchmind.jpg',
    demo: false,
    stack: ['Python', 'FastAPI', 'Redis', 'Celery', 'Playwright', 'Claude API', 'LangGraph'],
    problem:
      'Standard search APIs return bloated HTML, navbars, and tracker scripts designed for human eyes — burning LLM token budgets and adding multi-second latency inside autonomous agent tool-calling loops.',
    approach:
      'Engineered an automatic provider failover layer (Brave Search primary → SerpAPI fallback), a three-stage extraction chain (trafilatura → readability → raw-text), Playwright rendering for JS-heavy SPAs, and a two-tier Redis cache keyed by SHA-256 normalized queries with Celery pre-fetching.',
    architectureSteps: [
      'Typed Python SDK',
      'Redis Two-Tier Cache',
      'Brave → SerpAPI Failover',
      'Playwright (JS Sites)',
      'trafilatura → readability',
      'Claude Relevance Score',
      'Clean Markdown / JSON',
    ],
    improvements: [
      {
        area: 'Cache hit efficiency',
        before: '18% (exact string)',
        after: '64% (normalized hash)',
        how: 'Introduced SHA-256 normalized query keys + two-tier Redis TTLs (search 1h, extract 24h, crawl 12h) with Celery worker pre-fetching.',
      },
      {
        area: 'Agent context payload',
        before: 'Raw HTML documents',
        after: '−74% tokens',
        how: 'Stripped scripts, navigation chrome, and boilerplate via trafilatura → readability fallback before sending content to downstream LLMs.',
      },
      {
        area: 'Upstream reliability',
        before: 'Single search vendor',
        after: 'Automatic failover',
        how: 'Added automatic failover from Brave Search to SerpAPI plus Claude relevance scoring to keep synthesis consistent.',
      },
    ],
    edgeCases: [
      'Dynamic SPAs where static HTTP returns empty shells transparently escalate to pooled Playwright JS rendering.',
      'When trafilatura misses sparse pages, extraction gracefully degrades to readability and then clean raw text.',
      'Per-endpoint TTL separation keeps volatile search results fresh (1h) without needlessly re-scraping static docs (24h).',
    ],
    result:
      'Delivers <240 ms P95 cached chunk latency, 64% cache hit ratio, and 74% token savings — packaged with a typed Python SDK and drop-in LangChain / LangGraph tool wrappers.',
    learned:
      'Agentic consumers care about information density and deterministic failure behavior, not visuals. Layered fallback chains beat betting on any single scraper or search provider.',
    metrics: [
      { label: 'P95 Chunk Latency', value: '< 240ms', note: 'Cached live extractions' },
      { label: 'Cache Hit Ratio', value: '64%', note: 'Two-tier Redis + SHA-256' },
      { label: 'Token Savings', value: '74%', note: 'Distilled Markdown vs HTML' },
    ],
    decisions: [
      {
        title: 'Extraction Chain',
        chosen: 'trafilatura → readability → raw-text + selective Playwright',
        over: 'Launching headless Chrome on every URL',
        why: 'Headless browsers consume ~10× RAM and add >1s latency; fast DOM pruning handles static pages cleanly.',
        tradeoff: 'Requires maintaining failover heuristics to detect JS-gated shells that need Playwright.',
      },
      {
        title: 'Cache Key Design',
        chosen: 'SHA-256 normalized keys + tiered TTLs (1h/12h/24h)',
        over: 'Uniform exact-string TTL cache',
        why: 'LLM agents paraphrase identical lookups; normalization lifted hit rate from 18% to 64%.',
        tradeoff: 'Slightly higher staleness risk on rapidly breaking news inside the 1-hour search window.',
      },
    ],
  },
  {
    id: 'redforge',
    slug: 'redforge',
    name: 'RedForge',
    year: '2026',
    category: 'Security',
    role: 'Lead Architect',
    link: 'https://redforgex.vercel.app',
    repo: 'https://github.com/pritpatel2412/RedForge',
    line: 'Autonomous security orchestration running 11 parallel HTTP probes & attack-chain analysis.',
    summary:
      'Built from scratch at Horizon Tech X, RedForge is an autonomous web security orchestration platform performing real HTTP probing (not simulations) across 11 parallel modules with AST payload matching and AI attack-chain correlation.',
    image: '/assets/work/redforge.jpg',
    demo: false,
    stack: ['Python', 'FastAPI', 'Asyncio', 'Redis Streams', 'Docker', 'PostgreSQL', 'React', 'TypeScript'],
    problem:
      'Traditional web scanners emit thousands of uncontextualized, noisy alerts with catastrophic false-positive rates, while sequential probing cannot keep pace with continuous deployment velocity.',
    approach:
      'Architected an event-driven asyncio worker mesh backed by Redis Streams. Reconnaissance feeds endpoints through an AST token matcher before running 11 parallel HTTP probing modules and deterministic sandbox verification.',
    architectureSteps: [
      'FastAPI Gateway',
      'Redis Streams Queue',
      'Asyncio Worker Mesh',
      '11 Parallel HTTP Probes',
      'AST Payload Validation',
      'Attack-Chain Correlation',
      'Postgres Audit Store',
    ],
    improvements: [
      {
        area: 'Scan throughput',
        before: 'Sequential HTTP probes',
        after: '4.2× faster',
        how: 'Replaced sequential request loops with non-blocking asyncio loops coordinated via Redis Streams under strict backpressure.',
      },
      {
        area: 'Memory under load',
        before: 'Celery worker processes',
        after: '−75% RAM',
        how: 'Moved I/O-bound probing (90% socket wait) off heavyweight multiprocessing workers onto lightweight green-thread coroutines.',
      },
      {
        area: 'Alert signal quality',
        before: 'Regex heuristic alerts',
        after: '−38% false positives',
        how: 'Swapped regex matching for a custom AST token stream matcher plus deterministic replay proofs in sandboxed containers.',
      },
    ],
    edgeCases: [
      'Strict per-host rate limiting and backpressure prevent accidental self-inflicted DoS against target servers.',
      'Deterministic socket teardown ensures aborted probes never linger or disguise network noise as anomalies.',
      'AST validation avoids catastrophic regex backtracking on malformed HTML/JS payloads.',
    ],
    result:
      'Completed full-suite probing 4.2× faster across 1,200 test endpoints, reduced triage overhead by 38%, and held 1,200 concurrent non-blocking sockets stable under load.',
    learned:
      'Offensive/defensive automation succeeds or fails on socket hygiene and backpressure. Deterministic replay proofs eliminate alert fatigue far better than probabilistic risk scores.',
    metrics: [
      { label: 'Scan Acceleration', value: '4.2×', note: 'Across 1,200 endpoints' },
      { label: 'False-Positive Drop', value: '38%', note: 'Deterministic verification' },
      { label: 'Concurrency', value: '1,200', note: 'Non-blocking sockets' },
    ],
    decisions: [
      {
        title: 'Concurrency Model',
        chosen: 'Asyncio event loops + Redis Streams',
        over: 'Celery multiprocessing pool',
        why: 'Network wait accounts for ~90% of cycle time; coroutines used 75% less RAM under 1,000+ active connections.',
        tradeoff: 'CPU-heavy parsing steps must stay short or be offloaded so they never block the event loop.',
      },
      {
        title: 'Verification Strategy',
        chosen: 'Deterministic replay proofs',
        over: 'Heuristic confidence percentages',
        why: 'Security engineers trust reproducible exploit graphs over opaque numerical scores.',
        tradeoff: 'Adds ~65 ms replay stage per verified candidate finding.',
      },
    ],
  },
  {
    id: 'codeguard',
    slug: 'codeguard',
    name: 'CodeGuard',
    year: '2025',
    category: 'Security',
    role: 'Creator & Lead Developer',
    link: 'https://trycodeguard.vercel.app',
    repo: 'https://github.com/pritpatel2412/CodeGuard',
    line: 'AI PR security review with Policy-as-Prompt rules, taint checks & auto-fix PRs.',
    summary:
      'Automated pull-request risk analysis and DevSecOps security reviewer combining Policy-as-Prompt rules (.codeguard.yml), cross-file AST taint checks, GPT-4o reasoning, and auto-generated remediation PRs.',
    image: '/assets/work/codeguard.jpg',
    demo: false,
    stack: ['TypeScript', 'Node.js', 'React', 'AST', 'GitHub REST API', 'Webhooks'],
    problem:
      'DevSecOps checks land either too early (noisy IDE squiggles) or too late (post-deploy incidents), leaving pull requests without fast, repo-aware security enforcement.',
    approach:
      'Listens to GitHub PR webhooks, fetches only changed file trees via the GitHub Trees API (zero full repo clones), resolves imported sibling files for cross-file taint checks, applies .codeguard.yml Policy-as-Prompt rules, and opens actionable inline fix diffs.',
    architectureSteps: [
      'GitHub PR Webhook',
      'Trees API Selective Fetch',
      'Unified Diff + AST Expand',
      'Cross-File Taint Check',
      '.codeguard.yml Rules',
      'Auto-Fix PR / Inline Diff',
    ],
    improvements: [
      {
        area: 'PR scan turnaround',
        before: 'Full-repo clone in CI',
        after: '< 6 seconds',
        how: 'Replaced gigabyte repo clones with targeted GitHub Trees API fetches and selective unified diff chunking with AST expansion.',
      },
      {
        area: 'Remediation UX',
        before: 'Generic warning text',
        after: 'One-click inline diffs',
        how: 'Generated minimal concrete patch diffs mapped directly to PR hunks instead of abstract security reminders.',
      },
    ],
    edgeCases: [
      'Resolves sibling imports beyond isolated diff hunks so auth/input regressions crossing two files are still caught.',
      'Policy-as-Prompt (.codeguard.yml) lets teams encode custom invariants without writing fragile AST visitor plugins.',
    ],
    result:
      'Delivered <6 second PR scan turnaround and 92% review precision with automated remediation suggestions directly inside GitHub workflows.',
    learned:
      'Developers scroll past paragraphs of security theory. If a finding cannot be accepted as a clean minimal diff, teams mute the bot.',
    metrics: [
      { label: 'PR Scan Turnaround', value: '< 6s', note: 'Trees API + AST expansion' },
      { label: 'Review Precision', value: '92%', note: 'Minimal false blocks' },
      { label: 'GitHub Stars', value: '7 ★', note: 'Open source repository' },
    ],
    decisions: [
      {
        title: 'Diff Fetching',
        chosen: 'GitHub Trees API + selective diff chunking',
        over: 'Full git clone on every PR event',
        why: 'Avoids multi-second I/O overhead on large repos and keeps checks inside CI patience limits (<6s).',
        tradeoff: 'Requires recursive import fetches when tracing deep cross-module taint paths.',
      },
    ],
  },
  {
    id: 'kyren',
    slug: 'kyren',
    name: 'Kyren',
    year: '2025',
    category: 'AI & Agents',
    role: 'Full-Stack & AI Engineer',
    link: 'https://kyren.vercel.app/',
    repo: 'https://github.com/Vandan-726/Kyren',
    line: 'AI learning OS with PaperX exams, 30 fps MediaPipe proctoring & multilingual voice.',
    summary:
      'AI-native learning platform (Next.js 14, TypeScript, Supabase, Qdrant, LangChain, TensorFlow.js, MediaPipe, WebRTC) turning any topic, YouTube playlist, or syllabus image into structured courses, proctored PaperX exams, and a RAG doubt assistant.',
    image: '/assets/work/kyren.jpg',
    demo: false,
    stack: ['Next.js 14', 'TypeScript', 'Supabase', 'Qdrant', 'LangChain', 'TensorFlow.js', 'MediaPipe'],
    problem:
      'Students drown in unstructured videos and scattered notes with no syllabus taxonomy, realistic exam simulation, or privacy-respecting online proctoring.',
    approach:
      'Built a multi-stage LLM course pipeline (plan → lessons → enrichment → quizzes), a client-side ProctorX engine on TensorFlow.js + MediaPipe running at 30 fps in-browser, and a LangChain + Qdrant RAG tutor accepting typed questions or photos of handwritten notes via OCR/vision.',
    architectureSteps: [
      'Topic / YouTube / Syllabus OCR',
      'Plan → Lessons → Quizzes',
      'Qdrant Vector Index',
      'RAG Doubt Assistant',
      'MediaPipe 30 fps ProctorX',
      'Trust Score & Instant Eval',
    ],
    improvements: [
      {
        area: 'Proctoring latency & egress',
        before: 'Cloud video streaming',
        after: '< 30 ms local (0 egress)',
        how: 'Moved face-tracking inference onto client-side WebAssembly MediaPipe + TensorFlow.js running at 30 fps entirely inside the browser.',
      },
      {
        area: 'Course generation speed',
        before: 'Manual syllabus assembly',
        after: '< 18s parse / < 60s course',
        how: 'Split generation into parallelizable plan → lessons → enrichment → quiz stages with structured outputs.',
      },
    ],
    edgeCases: [
      'ProctorX flags missing faces, multiple faces, and tab switches in real time to compute an auditable exam trust score.',
      'Doubt assistant accepts photos of handwritten notes via OCR + vision, grounded directly against Qdrant course chunks to curb hallucinations.',
    ],
    result:
      'Adopted across 1,200+ evaluated student test sessions with 94% grading correlation against instructor benchmarks and zero server-side video storage.',
    learned:
      'On-device ML solves both unit economics and privacy simultaneously — streaming webcam frames to a server is rarely worth the bandwidth or user distrust.',
    metrics: [
      { label: 'Syllabus Parse', value: '< 18s', note: 'PDF / YouTube / image' },
      { label: 'ProctorX Frame Rate', value: '30 fps', note: 'On-device MediaPipe WASM' },
      { label: 'Grading Accuracy', value: '94%', note: 'Vs instructor benchmarks' },
    ],
    decisions: [
      {
        title: 'Proctoring Inference',
        chosen: 'On-device TensorFlow.js + MediaPipe WASM',
        over: 'Continuous server-side video streaming',
        why: 'Cuts bandwidth cost to zero, stays under 30 ms latency, and keeps student video completely local.',
        tradeoff: 'Older low-end laptops experience slightly higher browser CPU usage during long exams.',
      },
    ],
  },
  {
    id: 'kemlang',
    slug: 'kemlang',
    name: 'KemLang',
    year: '2025',
    category: 'Compilers',
    role: 'Language Author',
    link: 'https://kemlang.vercel.app/',
    repo: 'https://github.com/pritpatel2412/kemlang',
    line: 'A Gujarati-inspired programming language with its own interpreter, CLI & web playground.',
    summary:
      'Culturally rooted Gujarati programming language with conversational keywords (sharu, lakho, samaapt), a handwritten recursive-descent AST parser, interpreter, CLI, Monaco web playground, and VS Code extension.',
    image: '/assets/work/kemlang.jpg',
    demo: false,
    stack: ['Python', 'FastAPI', 'TypeScript', 'React', 'Monaco Editor', 'AST'],
    problem:
      'Programming syntax is almost exclusively English-first, creating unnecessary early mental friction for native Gujarati students learning variables, loops, and functions for the first time.',
    approach:
      'Defined clean grammar rules mirroring conversational Gujarati idioms and implemented a handwritten lexer + recursive-descent AST parser preserving full compiler fundamentals (scoping, call stacks, exact column tracking) inside a zero-setup browser playground.',
    architectureSteps: [
      'Source Code (Gujarati)',
      'Lexer & Token Stream',
      'Recursive-Descent Parser',
      'Intermediate AST',
      'Scoped Interpreter',
      'Column-Exact Diagnostics',
    ],
    improvements: [
      {
        area: 'Client-side AST parse',
        before: 'Server roundtrip',
        after: '12 ms local',
        how: 'Executed lightweight AST parsing directly in the web playground for instant keystroke feedback.',
      },
      {
        area: 'Beginner error clarity',
        before: 'Generic grammar tracebacks',
        after: 'Gujarati column hints',
        how: 'Handwrote parser rules instead of generated tables so every syntax mistake returns an empathetic line/column message.',
      },
    ],
    edgeCases: [
      'Handles nested scoping, control flow, and malformed expressions with exact column highlights instead of crashing the playground.',
      'VS Code extension bundles syntax highlighting so learners can graduate seamlessly from web playground to local files.',
    ],
    result:
      'Earned 8 stars on GitHub, 500+ VS Code toolchain installs, and ~12 ms client-side AST parsing speed.',
    learned:
      'Compiler theory clicks fast when you handwrite every stage from lexer to AST. Parser ergonomics matter more than clever grammar tricks for first-time coders.',
    metrics: [
      { label: 'AST Parse Speed', value: '12ms', note: 'Client-side playground' },
      { label: 'VS Code Installs', value: '500+', note: 'Extension marketplace' },
      { label: 'GitHub Stars', value: '8 ★', note: 'Open source repository' },
    ],
    decisions: [
      {
        title: 'Parser Architecture',
        chosen: 'Handwritten recursive-descent parser',
        over: 'Generated Lex/Yacc or ANTLR tables',
        why: 'Gives full control over friendly Gujarati-aware syntax errors and exact column highlighting.',
        tradeoff: 'More boilerplate than a grammar generator when adding brand-new operator precedence levels.',
      },
    ],
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: 'staychat',
    period: 'Jun 2026 – Present',
    role: 'AI Developer Intern',
    company: 'StayChat AI',
    type: 'Work',
    summary:
      'Building WhatsApp-native hotel booking agents end to end — deterministic guardrails, personalization, compliant ID verification, and the full Guest Journey.',
    highlights: [
      'Designed the guardrail layer: Gemini only classifies and deterministic Python makes the final decision, keeping LLM output predictable in production.',
      'Built the personalization engine and led a full-system human-in-the-loop QA audit with priority-tiered bug reports and structured fix prompts.',
      'Designed a UIDAI- and DPDP Act-compliant ID-verification flow and WhatsApp STOP opt-out suppression across a 34-template message-journey registry.',
      'Now building the Guest Journey feature (inquiry to post-checkout lifecycle) across the AI bot and backend.',
    ],
    stack: ['Python', 'Gemini', 'LangChain', 'FastAPI', 'WhatsApp API', 'Guardrails'],
  },
  {
    id: 'elevance',
    period: 'May 2026 – Jul 2026',
    role: 'Data Science Intern',
    company: 'Elevance Skills',
    type: 'Work',
    summary:
      'Built local generative-AI pipelines — a memory-aware Stable Diffusion web app and a self-attention conditional GAN trained with CLIP embeddings.',
    highlights: [
      'Built a Gradio text-to-image app on Stable Diffusion 1.5/2.1 with attention slicing and CPU offloading for local GPU memory.',
      'Built a conditional GAN (PyTorch, self-attention) generating flowers from text using CLIP embeddings on Oxford-102.',
    ],
    stack: ['PyTorch', 'Stable Diffusion', 'CLIP', 'Gradio', 'GAN', 'Python'],
  },
  {
    id: 'horizon',
    period: 'Apr 2026 – Jun 2026',
    role: 'Full Stack Developer',
    company: 'Horizon Tech X',
    type: 'Work',
    summary:
      'Built RedForge from scratch and shipped production backend services across multiple company web products.',
    highlights: [
      'Architected RedForge — an autonomous security orchestration platform running 11 parallel HTTP probing modules.',
      'Delivered resilient FastAPI + PostgreSQL APIs and responsive React frontends end to end.',
    ],
    stack: ['Python', 'FastAPI', 'PostgreSQL', 'React', 'TypeScript'],
  },
  {
    id: 'charusat',
    period: '2023 – 2027',
    role: 'B.Tech in Computer Science & Engineering',
    company: 'CHARUSAT University (CSPIT)',
    type: 'Education',
    summary:
      'Maintaining a 9.71 / 10 CGPA (after scoring 100/100 in Higher Secondary Mathematics) while shipping open-source tools and solving 400+ LeetCode problems.',
    highlights: [
      'CGPA: 9.71 / 10 · Higher Secondary (Science): 100 / 100 in Mathematics.',
      '400+ LeetCode problems solved across graphs, dynamic programming, and systems algorithms.',
      'Certifications: IBM Cybersecurity & DevOps Essentials, ML Essentials, GfG 160 Days of Problem Solving.',
    ],
    stack: ['Algorithms', 'Compilers', 'Distributed Systems', 'AI/ML'],
  },
];

export const INK_PALETTE: InkColor[] = [
  { name: 'blue-black', hex: '#1b2560' },
  { name: 'cobalt', hex: '#2343c4' },
  { name: 'tomato', hex: '#ff5a36' },
  { name: 'emerald', hex: '#1f6f54' },
];

export const POINTS = {
  pen: {
    width: 384,
    height: 388,
    nibTip: { x: 4.8, y: 381.6 },
    axisAngleFromVerticalDeg: 44.5,
    axisAngleDeg: -45.5,
  },
  bottle: {
    width: 318,
    height: 375,
    mouth: { cx: 155.9, cy: 82.1, rx: 48.0, ry: 14.5 },
  },
};

export const ICONS: Record<StepItem['icon'], string[]> = {
  talk: [
    'M20 18 L50 18',
    'M20 27 L40 27',
    'M8 10 Q8 4 14 4 L56 4 Q62 4 62 10 L62 34 Q62 40 56 40 L28 40 L16 52 L18 40 L14 40 Q8 40 8 34 Z',
  ],
  sketch: [
    'M10 50 L14 36 L46 4 L58 16 L26 48 Z',
    'M40 10 L52 22',
    'M34 57 C44 50 54 60 66 52',
  ],
  build: [
    'M10 8 L60 8 L60 42 L10 42 Z',
    'M3 50 L67 50',
    'M26 18 L18 25 L26 32',
    'M44 18 L52 25 L44 32',
    'M38 16 L32 34',
  ],
  launch: [
    'M35 4 C48 14 50 30 44 42 L26 42 C20 30 22 14 35 4 Z',
    'M40 22 A5 5 0 1 1 30 22 A5 5 0 1 1 40 22',
    'M26 34 L16 44 L26 44',
    'M44 34 L54 44 L44 44',
    'M30 48 L28 56',
    'M35 48 L35 58',
    'M40 48 L42 56',
  ],
};
