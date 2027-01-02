export type DreamCategory = 'oss' | 'companies' | 'countries' | 'startups' | 'quests';

export type DreamStatus = 'done' | 'active' | 'dream';

export interface DreamItem {
  id: string;
  category: DreamCategory;
  status: DreamStatus;
  tag: string;
  title: string;
  note: string;
  year: string;
  tilt: number;
  stamp: string;
  /** Optional photo from public/assets/work/ or custom gradient swatch */
  image?: string;
  accent: string;
  swatch: string;
  /** Visitor-added idea stored only in localStorage */
  custom?: boolean;
}

export const DREAM_CATEGORIES: { id: 'all' | DreamCategory; label: string; short: string; color: string }[] = [
  { id: 'all', label: 'All pins', short: 'All', color: '#e8553d' },
  { id: 'oss', label: 'GSoC & OSS', short: 'OSS', color: '#1f6f54' },
  { id: 'companies', label: 'Dream teams', short: 'Teams', color: '#2343c4' },
  { id: 'countries', label: 'Countries', short: 'Places', color: '#d98a4a' },
  { id: 'startups', label: 'Startup bets', short: 'Startups', color: '#ff2d95' },
  { id: 'quests', label: '3 AM quests', short: 'Quests', color: '#7a4f9e' },
];

export const INITIAL_DREAMS: DreamItem[] = [
  // GSoC & Open Source
  {
    id: 'oss-18-prs',
    category: 'oss',
    status: 'done',
    tag: 'OSS · SHIPPED',
    title: '34 upstream PRs merged across 96.8k+ stars',
    note: 'Upstream fixes with tests in cognee, OpenMausBot (14 PRs), LEANN, MoviePilot, parsedatetime (3), aiometadata, crossnote, agent-trace (7) & kernel-ai-assistant (3).',
    year: '2026',
    tilt: -2.4,
    stamp: 'SHIPPED',
    image: '/assets/work/codeguard.jpg',
    accent: '#1f6f54',
    swatch: 'linear-gradient(135deg, #103227, #1f6f54)',
  },
  {
    id: 'oss-gsoc',
    category: 'oss',
    status: 'active',
    tag: 'GSoC · TARGET',
    title: 'Google Summer of Code contributor',
    note: 'Draft an airtight proposal, land pre-application PRs, and ship a real core module.',
    year: 'NEXT',
    tilt: 1.9,
    stamp: 'IN FLIGHT',
    accent: '#1f6f54',
    swatch: 'linear-gradient(135deg, #14364a, #1e7f84)',
  },
  {
    id: 'oss-1k-stars',
    category: 'oss',
    status: 'dream',
    tag: 'OSS · DREAM',
    title: 'Launch a 1,000-star dev tool',
    note: 'Build one sharp CLI or agent utility devs genuinely star, fork, and rely on.',
    year: 'BUCKET',
    tilt: -1.4,
    stamp: 'STARRED',
    accent: '#1f6f54',
    swatch: 'linear-gradient(135deg, #272219, #b88424)',
  },
  {
    id: 'oss-conf-talk',
    category: 'oss',
    status: 'dream',
    tag: 'STAGE · DREAM',
    title: 'First international conf talk',
    note: 'Live-demo an agentic tool on stage — bonus points if the conference Wi-Fi behaves.',
    year: 'BUCKET',
    tilt: 2.6,
    stamp: 'BOOK IT',
    accent: '#1f6f54',
    swatch: 'linear-gradient(135deg, #1a1f36, #4b3f72)',
  },

  // Dream Companies
  {
    id: 'co-frontier',
    category: 'companies',
    status: 'dream',
    tag: 'TEAM · DREAM',
    title: 'Anthropic / OpenAI / DeepMind',
    note: 'Agentic systems, eval harnesses, and reliability where frontier models meet users.',
    year: 'DREAM',
    tilt: 1.6,
    stamp: 'AIM HIGH',
    accent: '#2343c4',
    swatch: 'linear-gradient(135deg, #12172e, #2343c4)',
  },
  {
    id: 'co-craft',
    category: 'companies',
    status: 'dream',
    tag: 'TEAM · DREAM',
    title: 'Vercel / Linear / Stripe',
    note: 'Craft-obsessed engineering teams where 10 ms latency and crisp UI actually matter.',
    year: 'DREAM',
    tilt: -2.1,
    stamp: 'CRAFT',
    accent: '#2343c4',
    swatch: 'linear-gradient(135deg, #111318, #30364a)',
  },
  {
    id: 'co-infra',
    category: 'companies',
    status: 'dream',
    tag: 'TEAM · DREAM',
    title: 'Google / Cloudflare Systems',
    note: 'Edge compute, distributed pipelines, and developer infrastructure at internet scale.',
    year: 'DREAM',
    tilt: 2.2,
    stamp: 'SCALE',
    accent: '#2343c4',
    swatch: 'linear-gradient(135deg, #0d2f4f, #2880a4)',
  },

  // Countries to Visit
  {
    id: 'trip-japan',
    category: 'countries',
    status: 'dream',
    tag: 'JP · 35.6°N',
    title: 'Tokyo & Kyoto, Japan',
    note: 'Midnight ramen, stationery shops in Ginza, quiet shrines, and bullet trains.',
    year: 'TRIP',
    tilt: -2.8,
    stamp: 'STAMPED',
    accent: '#d98a4a',
    swatch: 'linear-gradient(135deg, #2a1826, #c9584a)',
  },
  {
    id: 'trip-swiss',
    category: 'countries',
    status: 'dream',
    tag: 'CH · 46.8°N',
    title: 'Zurich & Swiss Alps',
    note: 'Alpine rail windows, cold mountain air, and sketching system diagrams on paper.',
    year: 'TRIP',
    tilt: 1.8,
    stamp: 'ALPS',
    accent: '#d98a4a',
    swatch: 'linear-gradient(135deg, #16324f, #4c86a8)',
  },
  {
    id: 'trip-sf',
    category: 'countries',
    status: 'dream',
    tag: 'US · 37.7°N',
    title: 'San Francisco, USA',
    note: 'Builder meetups, late-night hackathons, Golden Gate fog, and demo-day sparks.',
    year: 'TRIP',
    tilt: -1.6,
    stamp: 'AIRMAIL',
    accent: '#d98a4a',
    swatch: 'linear-gradient(135deg, #3b2421, #e86f3d)',
  },
  {
    id: 'trip-iceland',
    category: 'countries',
    status: 'dream',
    tag: 'IS · 64.1°N',
    title: 'Reykjavik, Iceland',
    note: 'Northern lights overhead, zero Slack notifications, full mental reset.',
    year: 'TRIP',
    tilt: 2.3,
    stamp: 'NORTH',
    accent: '#d98a4a',
    swatch: 'linear-gradient(135deg, #0b192c, #1c6e68)',
  },

  // Startup Ideas
  {
    id: 'st-redforge',
    category: 'startups',
    status: 'active',
    tag: 'LAB · ACTIVE',
    title: 'RedForge Cloud',
    note: 'Continuous autonomous API pentesting built for small teams that ship every day.',
    year: '2026',
    tilt: -1.9,
    stamp: 'BUILDING',
    image: '/assets/work/redforge.jpg',
    accent: '#ff2d95',
    swatch: 'linear-gradient(135deg, #2b0f1d, #b82820)',
  },
  {
    id: 'st-searchmind',
    category: 'startups',
    status: 'active',
    tag: 'LAB · ACTIVE',
    title: 'SearchMind v2 API',
    note: 'Citation-verified, cached web search built specifically for AI agents & RAG loops.',
    year: 'NEXT',
    tilt: 2.1,
    stamp: 'IDEA',
    image: '/assets/work/searchmind.jpg',
    accent: '#ff2d95',
    swatch: 'linear-gradient(135deg, #26160f, #c9582a)',
  },
  {
    id: 'st-local-ai',
    category: 'startups',
    status: 'dream',
    tag: 'IDEA · SEED',
    title: 'RAM-only AI desktop sidekick',
    note: 'Zero-upload local privacy copilots evolving from what started inside Blip.',
    year: 'BUCKET',
    tilt: -2.2,
    stamp: 'PRIVATE',
    image: '/assets/work/blip.jpg',
    accent: '#ff2d95',
    swatch: 'linear-gradient(135deg, #1d1633, #5f4799)',
  },

  // 3 AM Side-Quests
  {
    id: 'q-kemlang',
    category: 'quests',
    status: 'done',
    tag: 'QUEST · DONE',
    title: 'Write a Gujarati coding language',
    note: 'KemLang: recursive-descent parser, CLI, live playground, and VS Code extension.',
    year: '2025',
    tilt: 1.5,
    stamp: 'DONE',
    image: '/assets/work/kemlang.jpg',
    accent: '#7a4f9e',
    swatch: 'linear-gradient(135deg, #1e1836, #7a4f9e)',
  },
  {
    id: 'q-maths',
    category: 'quests',
    status: 'done',
    tag: 'QUEST · DONE',
    title: '100/100 Maths → 9.71 CSE',
    note: 'Holding 9.71 / 10 CGPA at CHARUSAT University (graduating 2027) while shipping live.',
    year: '2023–27',
    tilt: -1.8,
    stamp: 'VERIFIED',
    image: '/assets/work/kyren.jpg',
    accent: '#7a4f9e',
    swatch: 'linear-gradient(135deg, #13203b, #3055a6)',
  },
  {
    id: 'q-hardware',
    category: 'quests',
    status: 'dream',
    tag: '3 AM · HARDWARE',
    title: 'Physical CI + Spotify desk knob',
    note: 'Tiny e-ink build ticker with a weighted brass rotary knob wired to the turntable.',
    year: '3 AM',
    tilt: 2.5,
    stamp: 'SOMEDAY',
    accent: '#7a4f9e',
    swatch: 'linear-gradient(135deg, #251d14, #8c6a38)',
  },
  {
    id: 'q-webtoys',
    category: 'quests',
    status: 'dream',
    tag: '3 AM · PLAY',
    title: '12 tactile web toys in 12 months',
    note: 'Small weird software that feels like stationery, neon glass, or folding paper.',
    year: '3 AM',
    tilt: -2.0,
    stamp: 'PLAY',
    accent: '#7a4f9e',
    swatch: 'linear-gradient(135deg, #16261f, #39755a)',
  },
];

export const DREAMS_STORAGE_KEY = 'ink_portfolio_dreams_state_v1';

export interface DreamsPersistedState {
  hearts: Record<string, number>;
  heartedIds: string[];
  checkedIds: string[];
  offsets: Record<string, { x: number; y: number }>;
  customDreams: DreamItem[];
}

export function loadDreamsState(): DreamsPersistedState {
  try {
    const raw = localStorage.getItem(DREAMS_STORAGE_KEY);
    if (!raw) return { hearts: {}, heartedIds: [], checkedIds: [], offsets: {}, customDreams: [] };
    const parsed = JSON.parse(raw) as Partial<DreamsPersistedState>;
    return {
      hearts: parsed.hearts ?? {},
      heartedIds: parsed.heartedIds ?? [],
      checkedIds: parsed.checkedIds ?? [],
      offsets: parsed.offsets ?? {},
      customDreams: Array.isArray(parsed.customDreams) ? parsed.customDreams : [],
    };
  } catch {
    return { hearts: {}, heartedIds: [], checkedIds: [], offsets: {}, customDreams: [] };
  }
}

export function saveDreamsState(state: DreamsPersistedState): void {
  try {
    localStorage.setItem(DREAMS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}
