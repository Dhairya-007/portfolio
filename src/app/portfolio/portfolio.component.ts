import { NgClass, NgFor, NgIf, isPlatformBrowser } from '@angular/common';
import {
  Component,
  computed,
  ElementRef,
  ViewChild,
  Inject,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  signal,
} from '@angular/core';

type ProjectCategory = 'ai' | 'platform' | 'systems' | 'interactive';

interface Project {
  name: string;
  category: ProjectCategory;
  categoryLabel: string;
  blurb: string;
  stack: string[];
  metric?: string;
  code?: string;
  live?: string;
  /** Overrides the "Live demo" link text when the demo isn't a hosted page. */
  liveLabel?: string;
  featured?: boolean;
}

interface EditorFile {
  id: string;
  name: string;
  ext: 'tsx' | 'ts' | 'md' | 'json' | 'yaml' | 'log' | 'css';
  lang: string;
}

/** A package I publish and keep releasing. */
interface Library {
  name: string;
  registry: string;
  version: string;
  blurb: string;
  metric?: string;
  code: string;
  live?: string;
}

/** An upstream project, and how many of my pull requests it has merged. */
interface Upstream {
  repo: string;
  merged: number;
  note: string;
}

/** One row in the command palette. */
interface Command {
  label: string;
  hint: string;
  kind: 'Go to file' | 'Project' | 'Link' | 'Theme';
  /** Section id to scroll to. */
  section?: string;
  /** External address to open. */
  href?: string;
  /** Theme to apply. */
  theme?: ThemeId;
}

export type ThemeId = 'night' | 'storm' | 'day';

interface SkillGroup {
  title: string;
  items: string[];
  lead?: boolean;
}

interface Role {
  company: string;
  companySub?: string;
  title: string;
  period: string;
  location: string;
  bullets: string[];
  tech: string[];
}

@Component({
  selector: 'app-portfolio',
  templateUrl: './portfolio.component.html',
  styleUrls: ['./portfolio.component.css'],
  standalone: true,
  imports: [NgFor, NgIf, NgClass],
})
export class PortfolioComponent implements OnInit, OnDestroy {
  @ViewChild('paletteInput') paletteInputRef?: ElementRef<HTMLInputElement>;

  constructor(private elRef: ElementRef, @Inject(PLATFORM_ID) private platformId: Object) { }

  readonly currentYear: number = new Date().getFullYear();

  // ---------------------------------------------------------------- shell
  /**
   * The explorer tree. Each "file" is a section: the extension picks the icon
   * colour, and `lang` is what the status bar reports for the open file.
   */
  readonly files: EditorFile[] = [
    { id: 'home', name: 'home.tsx', ext: 'tsx', lang: 'TypeScript React' },
    { id: 'about', name: 'about.md', ext: 'md', lang: 'Markdown' },
    { id: 'experience', name: 'experience.ts', ext: 'ts', lang: 'TypeScript' },
    { id: 'projects', name: 'projects.json', ext: 'json', lang: 'JSON' },
    { id: 'opensource', name: 'open-source.md', ext: 'md', lang: 'Markdown' },
    { id: 'skills', name: 'skills.yaml', ext: 'yaml', lang: 'YAML' },
    { id: 'education', name: 'education.log', ext: 'log', lang: 'Log' },
    { id: 'contact', name: 'contact.css', ext: 'css', lang: 'CSS' },
  ];

  readonly activeSection = signal('home');
  readonly sidebarOpen = signal(true);

  /** The file the editor reports as open, derived from where the reader is. */
  readonly activeFile = computed<EditorFile>(
    () => this.files.find((f) => f.id === this.activeSection()) ?? this.files[0],
  );

  readonly menus = ['File', 'Edit', 'View', 'Go', 'Run', 'Terminal', 'Help'];

  /** Status-bar clock, so the window reads as live rather than a screenshot. */
  readonly clock = signal('');
  private clockTimer?: ReturnType<typeof setInterval>;

  // --------------------------------------------------------------- themes
  readonly themes: { id: ThemeId; name: string }[] = [
    { id: 'night', name: 'Tokyo Night' },
    { id: 'storm', name: 'Tokyo Night Storm' },
    { id: 'day', name: 'Tokyo Night Day' },
  ];
  readonly theme = signal<ThemeId>('night');
  readonly themeName = computed(
    () => this.themes.find((t) => t.id === this.theme())?.name ?? 'Tokyo Night',
  );
  private static readonly THEME_KEY = 'portfolio.theme';

  // ------------------------------------------------------ command palette
  readonly paletteOpen = signal(false);
  readonly paletteQuery = signal('');
  readonly paletteIndex = signal(0);

  /** Everything the palette can reach: sections, projects, links, themes. */
  private readonly commands = computed<Command[]>(() => [
    ...this.files.map(
      (f): Command => ({
        label: f.name,
        hint: f.lang,
        kind: 'Go to file',
        section: f.id,
      }),
    ),
    ...this.projects.map(
      (p): Command => ({
        label: p.name,
        hint: p.categoryLabel,
        kind: 'Project',
        href: p.live ?? p.code,
      }),
    ),
    { label: 'Download resume', hint: 'PDF', kind: 'Link', href: this.resume },
    { label: 'GitHub', hint: 'Dhairya-007', kind: 'Link', href: this.github },
    { label: 'LinkedIn', hint: 'dhairya-oza', kind: 'Link', href: this.linkedin },
    { label: 'Email', hint: this.email, kind: 'Link', href: 'mailto:' + this.email },
    ...this.themes.map(
      (t): Command => ({
        label: 'Theme: ' + t.name,
        hint: 'Colour theme',
        kind: 'Theme',
        theme: t.id,
      }),
    ),
  ]);

  /** Subsequence match, the way an editor's quick-open behaves. */
  readonly paletteResults = computed<Command[]>(() => {
    const q = this.paletteQuery().trim().toLowerCase();
    const all = this.commands();
    if (!q) return all.slice(0, 40);
    return all
      .filter((c) => PortfolioComponent.fuzzy(q, (c.label + ' ' + c.hint).toLowerCase()))
      .slice(0, 40);
  });

  private static fuzzy(needle: string, haystack: string): boolean {
    let i = 0;
    for (const ch of haystack) {
      if (ch === needle[i]) i++;
      if (i === needle.length) return true;
    }
    return i === needle.length;
  }

  private observer?: IntersectionObserver;

  // ------------------------------------------------------------- identity
  readonly role = 'Full Stack AI Engineer';
  readonly roleSub = 'Forward Deployed Engineer';
  readonly email = 'ozadhairya73@gmail.com';
  readonly phone = '+91 96388 78556';
  readonly phoneHref = 'tel:+919638878556';
  readonly github = 'https://github.com/Dhairya-007';
  readonly linkedin = 'https://www.linkedin.com/in/dhairya-oza-7723b2200/';
  readonly resume = 'assets/Dhairya-Oza-Resume.pdf';

  /**
   * Four numbers, each naming the system it came from. A figure nobody can
   * trace back to a thing I built is not worth the space.
   */
  readonly headlineMetrics = [
    {
      value: '99%',
      unit: '',
      label: 'of manual instrument setup gone: ~50 parameters pushed to 3 instrument families over BLE',
    },
    {
      value: '5 to 1',
      unit: '',
      label: 'legacy apps retired into SyncIT, on Android, iOS and Windows from one Flutter codebase',
    },
    {
      value: '696',
      unit: 'ms',
      label: 'p50 speech to speech on voiceagent, measured end to end against an 800 ms budget',
    },
    {
      value: '735',
      unit: 'tests',
      label: 'on datagrid-core, a headless grid engine published to npm with zero dependencies',
    },
  ];

  // ------------------------------------------------------------ experience
  readonly roles: Role[] = [
    {
      company: 'Halma plc',
      companySub: 'Sensit Technologies',
      title: 'Software Engineer',
      period: 'July 2024 - Present',
      location: 'Ahmedabad, India',
      bullets: [
        'I built the <strong>LLM agent harness</strong> my team runs on now, plus the <strong>n8n</strong> automation round it. Then I pushed <strong>BMAD</strong> and <strong>GSD</strong> into how we write our specs, review code and cut releases. I didn\'t expect it to stick. And it did.',
        'I proposed a <strong>.NET MAUI</strong> config app and built it with our firmware team. It writes about <strong>50 parameters</strong> to <strong>3 instrument families</strong> over <strong>BLE</strong>. That\'s <strong>over 99%</strong> of the manual setup gone, and nobody\'s typing those numbers by hand any more.',
        'I\'m the primary developer on <strong>SyncIT</strong>. It\'s Sensit\'s next-generation instrument platform for Android, iOS and Windows, and I carried it from a proof of concept all the way to a production <strong>Flutter</strong> MVP with <strong>25 to 30 people</strong> spread across India, the USA and Italy. <strong>5 old apps</strong> went into it. They\'re all retired now.',
        'Our users are gas technicians standing in a field with no signal. They can\'t wait for a sync. So I architected an offline-first <strong>ObjectBox</strong> layer with two-way cloud sync that reconciles itself, and I pulled <strong>30 to 35%</strong> more performance out of schema and query work while I was in there.',
        'On the web side I wrote the <strong>NestJS</strong> APIs behind our <strong>Angular</strong> platform. <strong>Kafka</strong> streams the sensor volume. <strong>Redis</strong> caches it. <strong>BullMQ</strong> queues the slow parts, and the real-time <strong>HighCharts</strong> wind-rose plots on top are mine too.',
        'I set up our <strong>Melos</strong> monorepo. Two product variants on one shared core, plus a log-parsing SDK, and the <strong>BLE, Wi-Fi, LAN and serial</strong> transport modules underneath it are all mine.',
        'I containerise with <strong>Docker</strong> and deploy on <strong>Kubernetes</strong>. I own our release pipeline. Build, version, package, ship, on every platform, and when it breaks at midnight it\'s mine to fix.',
        'I built a <strong>React Native</strong> <strong>BLE</strong> client that cut our dev effort <strong>40%</strong>, and I got a legacy UWP app\'s LiteDB queries up to <strong>75% faster</strong>. That one wasn\'t glamorous.',
        'I work with product managers and QA in the USA and firmware engineers in Italy. I mentor the juniors on my team. Our task board\'s in <strong>Wrike</strong>, and I run it.',
      ],
      tech: [
        'LLM Agents',
        'n8n',
        'BMAD / GSD',
        'Flutter',
        'Dart',
        'Melos',
        'NestJS',
        'Angular',
        'Apache Kafka',
        'Redis',
        'BullMQ',
        'PostgreSQL',
        'ObjectBox',
        'Docker',
        'Kubernetes',
        '.NET MAUI',
        'React Native',
        'Azure DevOps',
      ],
    },
    {
      company: 'Halma plc',
      title: 'Software Engineer Intern',
      period: 'Jan 2024 - June 2024',
      location: 'Ahmedabad, India',
      bullets: [
        'I built <strong>.NET MAUI</strong> apps for Android and iOS that talk to IoT gas-detection hardware over <strong>BLE</strong> and pull the field data off it.',
        'I added offline-first cloud sync with conflict resolution, because a technician in a basement hasn\'t got a signal and still has a job to finish.',
        'I drew the wireframes with our product managers. Industrial-safety users don\'t want a pretty app. They want the number, so that\'s what I designed for.',
      ],
      tech: ['.NET MAUI', 'C#', 'BLE Protocol', 'SQLite', 'LiteDB', 'PostgreSQL', 'IoT', 'UI/UX'],
    },
    {
      company: 'Barclays',
      title: 'Business Analyst (BA4) Intern',
      period: 'May 2023 - July 2023',
      location: 'Pune, India',
      bullets: [
        'I built a <strong>Java</strong> and <strong>Selenium WebDriver</strong> test framework, and raised coverage on our critical workflows by <strong>90%</strong>.',
        'Then I wired it into <strong>Jenkins</strong> so it ran on every commit. Standups, sprints, retros, the usual.',
      ],
      tech: ['Java', 'Selenium WebDriver', 'Jenkins', 'CI/CD', 'Agile'],
    },
  ];

  // --------------------------------------------------------------- skills
  readonly skillGroups: SkillGroup[] = [
    {
      title: 'AI & LLM Systems',
      lead: true,
      items: [
        'Claude API',
        'OpenAI API',
        'Agent Harnesses',
        'Tool Calling',
        'RAG',
        'Hybrid Retrieval',
        'Vector Search',
        'Evaluation & Tracing',
        'Streaming STT / TTS',
        'Prompt Engineering',
        'n8n',
        'BMAD / GSD',
      ],
    },
    {
      title: 'Backend & Platform',
      items: [
        'NestJS',
        'Node.js',
        'Next.js',
        'Express',
        'Python',
        'FastAPI',
        'REST APIs',
        'Microservices',
        'Apache Kafka',
        'Redis',
        'BullMQ',
      ],
    },
    {
      title: 'Frontend',
      items: ['Angular', 'React', 'Next.js', 'TypeScript', 'Three.js', 'RxJS', 'Signals', 'SSR'],
    },
    {
      title: 'Cross-Platform & Device',
      items: [
        'Flutter',
        'Dart',
        'Melos',
        'React Native',
        '.NET MAUI',
        'BLE',
        'Wi-Fi / LAN',
        'Serial',
        'IoT',
      ],
    },
    {
      title: 'Data',
      items: [
        'PostgreSQL',
        'MongoDB',
        'MySQL',
        'SQL Server',
        'ObjectBox',
        'SQLite',
        'Prisma',
        'SQL',
      ],
    },
    {
      title: 'Infrastructure',
      items: [
        'Docker',
        'Kubernetes',
        'Azure DevOps',
        'AWS',
        'Azure',
        'Jenkins',
        'CI/CD',
        'Git',
        'Netlify',
      ],
    },
    {
      title: 'Languages',
      items: ['Python', 'TypeScript', 'JavaScript', 'Dart', 'Java', 'C#', 'Rust', 'C', 'C++', 'SQL'],
    },
  ];

  // ------------------------------------------------------------- projects
  readonly projectFilters = [
    { key: 'all', label: 'All' },
    { key: 'ai', label: 'AI & LLM Systems' },
    { key: 'platform', label: 'Platforms & Libraries' },
    { key: 'systems', label: 'Systems & Tooling' },
    { key: 'interactive', label: 'Games & Interactive' },
  ];

  readonly activeFilter = signal('all');

  readonly projects: Project[] = [
    {
      name: 'voiceagent',
      category: 'ai',
      categoryLabel: 'AI & LLM Systems',
      blurb:
        'I wanted to know how low I could push voice latency on a laptop CPU. 696 ms p50, speech in to speech out, against an 800 ms budget. Whisper does the transcription. It takes real calls over Twilio. It handles you cutting it off mid-sentence, and it traces every turn for me. There\'s no API key and no network in the default setup.',
      stack: ['Python', 'Twilio', 'Whisper', 'WebSockets', 'Streaming'],
      metric: '696 ms p50 against an 800 ms budget',
      code: 'https://github.com/Dhairya-007/voiceagent',
      live: 'https://github.com/Dhairya-007/voiceagent/blob/main/demo/demo.mp4',
      liveLabel: 'Watch a call',
      featured: true,
    },
    {
      name: 'agent-harness',
      category: 'ai',
      categoryLabel: 'AI & LLM Systems',
      blurb:
        'The agent loop is the easy part. This is the rest of it. I validate every tool input before it runs, gate the dangerous ones behind an approval, budget the context so stale output gets dropped, and run a verification pass that can send Claude back to try again. 39 tests, and it doesn\'t touch the network.',
      stack: ['TypeScript', 'Zod', 'Anthropic SDK'],
      metric: '39 tests · no network',
      code: 'https://github.com/Dhairya-007/agent-harness',
      featured: true,
    },
    {
      name: 'rag-service',
      category: 'ai',
      categoryLabel: 'AI & LLM Systems',
      blurb:
        'Grounded document Q&A. I fused BM25 and dense retrieval by rank, put a NestJS API in front and a Next.js UI on top. Retrieval\'s a tool my model calls as often as it needs, not a prompt prefix. If your answer cites nothing, I reject it and I send it back. 52 tests.',
      stack: ['NestJS', 'Next.js', 'TypeScript', 'Vector Search'],
      metric: '52 tests',
      code: 'https://github.com/Dhairya-007/rag-service',
      featured: true,
    },
    {
      name: 'datagrid-core',
      category: 'platform',
      categoryLabel: 'Platforms & Libraries',
      blurb:
        'I got tired of grid libraries that want a licence key. So I wrote you the engine and left the drawing alone: frozen columns, multi-column sort, grouping with subtotals, tree rows, virtual scroll, range select, inline edit with undo, CSV out. No framework, no DOM, nothing in the dependency list. It\'s on npm. 735 tests, 0 runtime dependencies.',
      stack: ['TypeScript', 'npm', 'Zero deps'],
      metric: '735 tests',
      code: 'https://github.com/Dhairya-007/datagrid-core',
      live: 'https://dhairya-007.github.io/datagrid-core/',
      featured: true,
    },
    {
      name: 'opensast',
      category: 'systems',
      categoryLabel: 'Systems & Tooling',
      blurb:
        'SonarQube Community Edition won\'t ship the security engines. So I bolted them on. Point it at a repo. It\'ll work out which languages are in there, run Semgrep, gitleaks, Trivy, OSV and Checkov, dedupe the lot and hand you 1 dashboard.',
      stack: ['Rust', 'SonarQube', 'Semgrep', 'Trivy', 'Docker'],
      metric: '5 engines, one report',
      code: 'https://github.com/Dhairya-007/opensast',
      featured: true,
    },
    {
      name: 'Lights Out',
      category: 'interactive',
      categoryLabel: 'Games & Interactive',
      blurb:
        'I compile a Formula 1 race into a 3D replay you can open in a browser. Circuits, broadcast graphics, onboard multiview, real engine audio, team radio. It finds the story of the race on its own. My overtake detector took false passes at Monaco 2025 from 72 down to 12. I\'m still tuning it.',
      stack: ['Python', 'NumPy', 'Three.js', 'Web Audio', 'pytest'],
      metric: 'false passes 72 → 12',
      code: 'https://github.com/Dhairya-007/lights-out',
      live: 'https://dhairya-007.github.io/lights-out/',
      featured: true,
    },
    {
      name: 'toolbay',
      category: 'platform',
      categoryLabel: 'Platforms & Libraries',
      blurb:
        '100 tools. Not one uploads your files. Image, video, maths and developer work, running on your own machine, in a browser tab or as a desktop app. Chrome, Edge, Safari, whatever you\'ve got. You can go and verify that yourself.',
      stack: ['TypeScript', 'WebAssembly', 'Desktop', 'PWA'],
      metric: '100 tools, zero uploads',
      code: 'https://github.com/Dhairya-007/toolbay',
    },
    {
      name: 'lattice',
      category: 'platform',
      categoryLabel: 'Platforms & Libraries',
      blurb:
        'The same grid problem, solved again for Flutter. Sorting, filtering, grouping, aggregation, frozen columns, virtualization, editing. It\'s MIT. There\'s no paid tier waiting for you.',
      stack: ['Dart', 'Flutter'],
      code: 'https://github.com/Dhairya-007/lattice',
    },
    {
      name: 'Citrine Growth',
      category: 'platform',
      categoryLabel: 'Platforms & Libraries',
      blurb:
        'A marketing site and a full admin panel I built for a digital agency. It\'s light and dark throughout, with a typed Prisma data layer and my NestJS API behind it. 2 themes, 1 codebase.',
      stack: ['Next.js 14', 'NestJS', 'Prisma', 'PostgreSQL'],
      metric: 'full admin panel',
      code: 'https://github.com/Dhairya-007/citrine-growth',
    },
    {
      name: 'Billber',
      category: 'platform',
      categoryLabel: 'Platforms & Libraries',
      blurb:
        'Splitting a dinner bill shouldn\'t need an account. Mine does it in 3 taps, offline, with no server anywhere. React and Vite under it. I keep your money in integers so it never drifts, cut the balances down to the shortest list of who owes whom, and pack your whole group into a link you can send.',
      stack: ['React', 'TypeScript', 'Vite', 'PWA'],
      metric: 'offline-first',
      code: 'https://github.com/Dhairya-007/billber',
    },
    {
      name: 'Scrawl',
      category: 'platform',
      categoryLabel: 'Platforms & Libraries',
      blurb:
        'Draw, guess, argue. I wrote an authoritative game server that hides what you shouldn\'t see, a drawing protocol that stays in sync, and 3 modes to play. It\'s 1 Node process and a static bundle. You can host it yourself.',
      stack: ['TypeScript', 'Node.js', 'WebSockets', 'Canvas'],
      metric: '3 game modes',
      code: 'https://github.com/Dhairya-007/scrawl',
    },
    {
      name: 'Siddheshwari Investment',
      category: 'platform',
      categoryLabel: 'Platforms & Libraries',
      blurb:
        'A site I built for an investment firm. 10 sections, tuned for load time and for old browsers. It\'s been running ever since.',
      stack: ['Angular', 'TypeScript', 'Netlify'],
      live: 'https://siddheshwariinvestment.netlify.app/',
    },
    {
      name: 'This portfolio',
      category: 'systems',
      categoryLabel: 'Systems & Tooling',
      blurb:
        'The thing you\'re reading, drawn as a VS Code window. Angular 20, zoneless, server-rendered and prerendered so every word is there before my JavaScript loads. All my state is signals. Netlify serves it. Under zoneless a plain field just silently never re-renders.',
      stack: ['Angular 20', 'SSR', 'Signals', 'Netlify'],
      code: 'https://github.com/Dhairya-007/portfolio',
      live: 'https://dhairyaoza007.netlify.app/',
    },
    {
      name: 'DSA',
      category: 'systems',
      categoryLabel: 'Systems & Tooling',
      blurb:
        'Where I keep my data structures and algorithms practice. They\'re the fundamentals, and I keep them sharp.',
      stack: ['Java'],
      code: 'https://github.com/Dhairya-007/DSA',
    },
    {
      name: 'Detonate the Bomb',
      category: 'interactive',
      categoryLabel: 'Games & Interactive',
      blurb:
        '50 levels I hand-built for you, a timer, scoring and progression. All of it client side. There\'s no backend at all.',
      stack: ['Next.js', 'TypeScript', 'CSS3'],
      metric: '50 levels',
      code: 'https://github.com/Dhairya-007/detonator',
      live: 'https://detonatebomb.netlify.app/',
    },
    {
      name: 'Roshni',
      category: 'interactive',
      categoryLabel: 'Games & Interactive',
      blurb:
        'A river gone dark and 108 diyas waiting. You light one, and the flame finds the next. I wrote it for Diwali, to be opened on your phone and handed to somebody.',
      stack: ['JavaScript', 'Canvas'],
      metric: '108 diyas',
      code: 'https://github.com/Dhairya-007/roshni',
      live: 'https://dhairya-007.github.io/roshni/',
    },
    {
      name: 'Ludo Katta',
      category: 'interactive',
      categoryLabel: 'Games & Interactive',
      blurb:
        '4 colours, 16 ghoda, 1 argument. I gave my computer opponents a scoring function, so they count the squares behind them before they step into your range. It\'s a pure SVG board. Nothing to download.',
      stack: ['React', 'Vite', 'SVG'],
      metric: 'scoring AI',
      code: 'https://github.com/Dhairya-007/ludo-katta',
    },
    {
      name: 'Saap Sidi',
      category: 'interactive',
      categoryLabel: 'Games & Interactive',
      blurb:
        'Snakes and ladders the way we actually played it at home. I drew the snakes by hand. Your dice rolls in 3D instead of flashing a number at you.',
      stack: ['React', 'Vite', 'SVG'],
      code: 'https://github.com/Dhairya-007/saap-sidi',
    },
    {
      name: 'Amdavad Business',
      category: 'interactive',
      categoryLabel: 'Games & Interactive',
      blurb:
        'A desi Ahmedabad property board game. Buy, trade and bankrupt your friends across the city. It\'s frontend only, and it\'s mine.',
      stack: ['React', 'Vite'],
      code: 'https://github.com/Dhairya-007/amdavad-business',
    },
  ];

  // ---------------------------------------------------------- open source
  /** Counts come from the GitHub search API, merged pull requests only. */
  readonly upstreamMerged = 161;
  readonly upstreamOpen = 15;

  readonly libraries: Library[] = [
    {
      name: 'datagrid-core',
      registry: 'npm',
      version: '0.2.0',
      blurb:
        'I got tired of grid libraries that want a licence key. So I wrote you the engine and left the drawing alone. Frozen columns, multi-column sort, grouping with subtotals, tree rows, virtual scroll, range select, inline edit with undo, CSV out. All of it under 735 tests, and I keep it that way.',
      metric: '735 tests, 0 dependencies',
      code: 'https://github.com/Dhairya-007/datagrid-core',
      live: 'https://dhairya-007.github.io/datagrid-core/',
    },
    {
      name: 'lattice_core',
      registry: 'pub.dev',
      version: '0.5.0',
      blurb:
        'I solved the same grid problem again, this time for Flutter. My Dart one. Sorting, filtering, grouping, aggregation, frozen columns, virtualization, editing. It\'s MIT. There\'s no paid tier waiting for you.',
      metric: 'published on pub.dev',
      code: 'https://github.com/Dhairya-007/lattice',
    },
    {
      name: 'lattice_flutter',
      registry: 'pub.dev',
      version: '0.2.0',
      blurb:
        'I wrote the widgets over that engine. Virtualized rows, frozen panes, a filter row, group headers that stay put while you scroll, inline editing. The theme follows whatever Material theme your app already has, light or dark. You\'ll need Flutter 3.47 or newer.',
      metric: 'light and dark, no licence key',
      code: 'https://github.com/Dhairya-007/lattice',
    },
    {
      name: 'opensast',
      registry: 'Docker',
      version: '0.2.1',
      blurb:
        'SonarQube Community Edition won\'t ship the security engines. So I bolted them on. You\'ll get 1 dashboard. Semgrep, gitleaks, Trivy, OSV, Checkov and Trufflehog, all deduplicated into it, and it\'ll write you a CycloneDX or SPDX SBOM too.',
      metric: '6 engines, 1 report',
      code: 'https://github.com/Dhairya-007/opensast',
    },
    {
      name: 'toolbay',
      registry: 'web + desktop',
      version: '100 tools',
      blurb:
        '100 tools. Not one uploads your files. Image, video, maths and developer work, all of it running on your own machine, in a Chrome tab or as a desktop app.',
      metric: 'no server, no account',
      code: 'https://github.com/Dhairya-007/toolbay',
    },
    {
      name: 'agent-harness',
      registry: 'TypeScript',
      version: 'MIT',
      blurb:
        'I validate every tool input before it runs. I gate the dangerous ones behind an approval, budget the context so stale output gets dropped, and run a verification pass that can send Claude back to try again. It\'s the boring half. Nobody writes it. I use mine daily.',
      metric: '39 tests, no network',
      code: 'https://github.com/Dhairya-007/agent-harness',
    },
  ];

  readonly upstream: Upstream[] = [
    { repo: 'apache/camel', merged: 130, note: 'header metadata, doclint, flaky concurrency tests, CI' },
    { repo: 'simolus3/drift', merged: 5, note: 'Dart persistence' },
    { repo: 'apache/superset', merged: 4, note: 'release tooling and DAOs' },
    { repo: 'python/typeshed', merged: 4, note: 'type stubs' },
    { repo: 'python/peps', merged: 3, note: 'enhancement proposals' },
    { repo: 'netty/netty', merged: 2, note: 'async networking' },
    { repo: 'micronaut-projects/micronaut-core', merged: 2, note: 'JVM framework' },
    { repo: 'python/cpython', merged: 1, note: 'the language itself' },
    { repo: 'elastic/elasticsearch', merged: 1, note: 'search engine' },
    { repo: 'quarkusio/quarkus', merged: 1, note: 'JVM framework' },
    { repo: 'home-assistant/core', merged: 1, note: 'home automation' },
    { repo: 'apache/apisix', merged: 1, note: 'API gateway' },
    { repo: 'apache/libcloud', merged: 1, note: 'cloud abstraction' },
    { repo: 'apache/iceberg-python', merged: 1, note: 'table format' },
    { repo: 'more-itertools/more-itertools', merged: 1, note: 'Python iterables' },
    { repo: 'dart-lang/shelf', merged: 1, note: 'Dart web middleware' },
    { repo: 'dart-lang/native', merged: 1, note: 'Dart FFI' },
    { repo: 'dart-lang/tools', merged: 1, note: 'Dart tooling' },
  ];

  readonly visibleProjects = computed(() => {
    const filter = this.activeFilter();
    if (filter === 'all') return this.projects;
    return this.projects.filter((p) => p.category === filter);
  });

  setFilter(key: string): void {
    this.activeFilter.set(key);
  }

  // ------------------------------------------------- education & recognition
  readonly education = {
    degree: 'B.Tech, Computer Science and Engineering',
    school: 'Sardar Vallabhbhai National Institute of Technology, Surat',
    period: '2020 - 2024',
    detail: 'CGPA 9.19 / 10 · ranked 5th of 135',
    prior: [
      { label: 'Class XII', school: 'Sheth Shree I. N. Patel Swaminarayan Vidhyalay', detail: '2019 · 80%' },
      { label: 'Class X', school: 'Shree Vidhyanagar High School', detail: '2017 · 96%' },
    ],
  };

  readonly recognition = [
    {
      title: 'JEE Main 2020',
      detail: 'All India Rank 8,886',
      note: '99.22 percentile among 1.1 million candidates',
    },
    {
      title: 'JEE Advanced 2020',
      detail: 'All India Rank ~10,000',
      note: '95+ percentile among 1.6 lakh candidates',
    },
    {
      title: 'Academic standing',
      detail: 'Ranked 5th of 135',
      note: 'B.Tech CSE, SVNIT Surat, 9.19/10 CGPA',
    },
    {
      title: 'Community',
      detail: 'ACM NIT Surat, Executive',
      note: 'MLSA NIT Surat, Junior Developer',
    },
  ];

  // ------------------------------------------------------------- lifecycle
  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.observeSections();
    window.addEventListener('keydown', this.onKeydown);

    this.restoreTheme();
    this.tickClock();
    this.clockTimer = setInterval(() => this.tickClock(), 30_000);

    // The sidebar starts closed on a narrow screen, where it would cover
    // the content it is meant to navigate.
    this.sidebarOpen.set(window.innerWidth > 860);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    if (this.clockTimer) clearInterval(this.clockTimer);
    if (isPlatformBrowser(this.platformId)) {
      window.removeEventListener('keydown', this.onKeydown);
    }
  }

  private tickClock(): void {
    this.clock.set(
      new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
    );
  }

  /** The short label drawn in the file-type badge beside each explorer entry. */
  iconFor(ext: string): string {
    const labels: Record<string, string> = {
      tsx: 'TS',
      ts: 'TS',
      md: 'MD',
      json: '{}',
      yaml: 'YM',
      log: 'LG',
      css: '#',
    };
    return labels[ext] ?? '•';
  }

  toggleSidebar(): void {
    this.sidebarOpen.update((open) => !open);
  }

  /** Tracks which section the reader is in, to light the right nav link. */
  private observeSections(): void {
    if (typeof IntersectionObserver === 'undefined') return;

    this.observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) this.activeSection.set(visible.target.id);
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: [0, 0.25, 0.5, 1] },
    );

    for (const section of this.files) {
      const el = this.elRef.nativeElement.querySelector(`#${section.id}`);
      if (el) this.observer.observe(el);
    }
  }

  private onKeydown = (event: KeyboardEvent): void => {
    const mod = event.metaKey || event.ctrlKey;

    // Quick open, on the bindings the editor itself uses.
    if (mod && (event.key === 'k' || event.key === 'p')) {
      event.preventDefault();
      this.openPalette();
      return;
    }

    // Toggle the explorer, as VS Code does.
    if (mod && event.key === 'b') {
      event.preventDefault();
      this.toggleSidebar();
      return;
    }

    if (!this.paletteOpen()) {
      if (event.key === 'Escape' && window.innerWidth <= 860) this.sidebarOpen.set(false);
      return;
    }

    switch (event.key) {
      case 'Escape':
        event.preventDefault();
        this.closePalette();
        break;
      case 'ArrowDown':
        event.preventDefault();
        this.movePalette(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.movePalette(-1);
        break;
      case 'Enter': {
        event.preventDefault();
        const hit = this.paletteResults()[this.paletteIndex()];
        if (hit) this.runCommand(hit);
        break;
      }
    }
  };

  // ------------------------------------------------------ command palette
  openPalette(): void {
    this.paletteQuery.set('');
    this.paletteIndex.set(0);
    this.paletteOpen.set(true);
    if (!isPlatformBrowser(this.platformId)) return;
    // The input is created by the *ngIf above, so it only exists once change
    // detection has run for this signal write.
    setTimeout(() => this.paletteInputRef?.nativeElement.focus(), 0);
  }

  closePalette(): void {
    this.paletteOpen.set(false);
  }

  onPaletteInput(value: string): void {
    this.paletteQuery.set(value);
    this.paletteIndex.set(0);
  }

  private movePalette(delta: number): void {
    const total = this.paletteResults().length;
    if (!total) return;
    this.paletteIndex.set((this.paletteIndex() + delta + total) % total);
  }

  runCommand(command: Command): void {
    this.closePalette();
    if (command.theme) {
      this.setTheme(command.theme);
      return;
    }
    if (command.section) {
      this.scrollToSection(command.section);
      return;
    }
    if (command.href && isPlatformBrowser(this.platformId)) {
      const external = !command.href.startsWith('mailto:');
      window.open(command.href, external ? '_blank' : '_self', 'noopener');
    }
  }

  // --------------------------------------------------------------- themes
  setTheme(id: ThemeId): void {
    this.theme.set(id);
    if (!isPlatformBrowser(this.platformId)) return;
    document.documentElement.setAttribute('data-theme', id);
    try {
      localStorage.setItem(PortfolioComponent.THEME_KEY, id);
    } catch {
      /* private browsing: the theme simply will not persist */
    }
  }

  cycleTheme(): void {
    const order = this.themes.map((t) => t.id);
    this.setTheme(order[(order.indexOf(this.theme()) + 1) % order.length]);
  }

  private restoreTheme(): void {
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(PortfolioComponent.THEME_KEY);
    } catch {
      /* ignore */
    }
    const id = this.themes.find((t) => t.id === stored)?.id ?? 'night';
    this.setTheme(id);
  }

  scrollToSection(id: string): void {
    if (!isPlatformBrowser(this.platformId)) return;
    if (window.innerWidth <= 860) this.sidebarOpen.set(false);
    const el = this.elRef.nativeElement.querySelector(`#${id}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
