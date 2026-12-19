import { NgClass, NgFor, NgIf, isPlatformBrowser } from '@angular/common';
import {
  Component,
  computed,
  ElementRef,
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
    { id: 'skills', name: 'skills.yaml', ext: 'yaml', lang: 'YAML' },
    { id: 'education', name: 'education.log', ext: 'log', lang: 'Log' },
    { id: 'contact', name: 'contact.css', ext: 'css', lang: 'CSS' },
  ];

  readonly navSections = this.files;
  readonly activeSection = signal('home');
  readonly menuOpen = signal(false);
  readonly sidebarOpen = signal(true);

  /** The file the editor reports as open, derived from where the reader is. */
  readonly activeFile = computed<EditorFile>(
    () => this.files.find((f) => f.id === this.activeSection()) ?? this.files[0],
  );

  readonly menus = ['File', 'Edit', 'View', 'Go', 'Run', 'Terminal', 'Help'];

  /** Status-bar clock, so the window reads as live rather than a screenshot. */
  readonly clock = signal('');
  private clockTimer?: ReturnType<typeof setInterval>;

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

  /** Four numbers that carry the whole pitch, each traceable to real work. */
  readonly headlineMetrics = [
    { value: '99%', unit: '', label: 'of manual instrument configuration eliminated in production' },
    { value: '5', unit: 'apps', label: 'retired and consolidated into one platform I lead' },
    { value: '25-30', unit: 'engineers', label: 'across India, the USA and Italy on the same release' },
    { value: '696', unit: 'ms', label: 'p50 end-to-end latency on a streaming voice agent' },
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
        'Built a custom <strong>LLM agent harness</strong> and <strong>n8n</strong> automation now used daily by the engineering team, and integrated agentic frameworks (<strong>BMAD</strong>, <strong>GSD</strong>) into the delivery workflow, across the specification, review and release paths.',
        'Proposed and shipped a <strong>.NET MAUI</strong> configuration application with the firmware team that writes ~50 parameters to 3 instrument families over BLE, <strong>eliminating over 99% of manual configuration effort</strong> in production.',
        '<strong>Primary developer of SyncIT</strong>, Sensit’s next-generation instrument platform for Android, iOS and Windows. Took it from proof of concept to a production <strong>Flutter</strong> MVP with a <strong>25-30 person team across India, the USA and Italy</strong>, retiring <strong>5 legacy applications</strong> into SyncIT Lite and Plus.',
        'Work directly against the deployed reality: gas-detection instruments in the field, technicians with no connectivity. Architected an offline-first <strong>ObjectBox</strong> layer with bidirectional cloud sync and automatic reconciliation, and improved app performance <strong>30-35%</strong> through schema and query optimization.',
        'Engineered <strong>NestJS</strong> REST APIs behind an Angular platform with <strong>Kafka</strong> streaming, <strong>Redis</strong> caching and <strong>BullMQ</strong> queues for high-volume sensor data; built real-time <strong>HighCharts</strong> wind-rose plots and correction dashboards.',
        'Structured a <strong>Melos monorepo</strong> with two product variants on a shared core and a log-parsing SDK; built the <strong>BLE, Wi-Fi, LAN and serial</strong> transport modules for log download, parsing, visualization, firmware update and multi-format export.',
        'Containerized services with <strong>Docker</strong> on <strong>Kubernetes</strong> with CI/CD, and own SyncIT’s full release pipeline end to end: build generation, versioning, packaging and distribution on every platform.',
        'Built a <strong>React Native</strong> BLE client that cut development effort <strong>40%</strong> through a shared codebase; refactored a legacy UWP application and optimized LiteDB queries for up to <strong>75% faster</strong> load times.',
        'Partner with USA-based product managers, firmware engineers and QA on scope and rollout, mentor juniors, and run team task distribution in <strong>Wrike</strong>.',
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
        'Built <strong>.NET MAUI</strong> applications for Android and iOS with <strong>BLE instrument communication</strong>, interfacing with IoT gas-detection hardware for field data collection.',
        'Implemented <strong>offline-first cloud sync with conflict resolution</strong> so field technicians could keep working with no connectivity at all.',
        'Produced <strong>wireframes and UI/UX designs</strong> with product managers, aligning technical specification with what industrial-safety users do on site.',
      ],
      tech: ['.NET MAUI', 'C#', 'BLE Protocol', 'SQLite', 'LiteDB', 'PostgreSQL', 'IoT', 'UI/UX'],
    },
    {
      company: 'Barclays',
      title: 'Business Analyst (BA4) Intern',
      period: 'May 2023 - July 2023',
      location: 'Pune, India',
      bullets: [
        'Built a <strong>Java</strong> and <strong>Selenium WebDriver</strong> test framework that raised coverage across critical workflows by <strong>90%</strong>.',
        'Integrated it with <strong>Jenkins</strong> CI/CD to run on every commit, inside an Agile team with sprint planning, standups and retrospectives.',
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
        'A low-latency streaming voice agent for telephony: speech in, transcript, LLM, speech out. Handles being interrupted mid-sentence, takes real calls over Twilio Media Streams, and records a per-turn latency trace for every exchange. The default configuration needs no API key and no network.',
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
        'A typed agent harness for Claude. The loop is the easy part. This is the rest: tool inputs validated before they run, approval gates over parsed arguments, a context budget that clears stale tool output, and a verification pass that can send the model back for another attempt.',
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
        'Grounded document Q&A. Hybrid BM25 and dense retrieval fused by rank, behind a NestJS API with a Next.js UI. Retrieval is a tool the model calls repeatedly rather than a prompt prefix, and an answer that cites nothing is rejected and sent back.',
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
        'A headless data grid engine for TypeScript that draws nothing at all. Frozen columns, multi-column sorting, grouping with subtotals, tree rows, virtual scrolling, range selection, inline editing with undo and CSV export, with no framework, no DOM and no licence key. Published on npm with zero dependencies.',
      stack: ['TypeScript', 'npm', 'Zero deps'],
      metric: '729 tests',
      code: 'https://github.com/Dhairya-007/datagrid-core',
      live: 'https://dhairya-007.github.io/datagrid-core/',
      featured: true,
    },
    {
      name: 'opensast',
      category: 'systems',
      categoryLabel: 'Systems & Tooling',
      blurb:
        'Automated static analysis on top of SonarQube Community Edition, adding the security engines Community Edition does not ship. Point it at a repository: it detects the languages present, runs Semgrep, gitleaks, Trivy, OSV and Checkov, and merges everything into one deduplicated dashboard.',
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
        'A Python pipeline that compiles a Formula 1 race into a shareable 3D browser replay: 3D circuits, broadcast graphics, onboard multiview, real engine sound and team radio, with the race story found automatically. Tuning the overtake detector cut false passes at the 2025 Monaco GP from 72 to 12.',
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
        'A hundred image, video, maths and developer tools that run entirely on your own machine, in a browser tab or as a desktop app. No server, no account, no watermark, no file size limit, and the privacy claim is verifiable rather than asserted.',
      stack: ['TypeScript', 'WebAssembly', 'Desktop', 'PWA'],
      metric: '100 tools, zero uploads',
      code: 'https://github.com/Dhairya-007/toolbay',
    },
    {
      name: 'lattice',
      category: 'platform',
      categoryLabel: 'Platforms & Libraries',
      blurb:
        'The same grid problem solved for Flutter: sorting, filtering, grouping, aggregation, frozen columns, virtualization and editing, open source and MIT, with no licence key and no paid tier.',
      stack: ['Dart', 'Flutter'],
      code: 'https://github.com/Dhairya-007/lattice',
    },
    {
      name: 'Citrine Growth',
      category: 'platform',
      categoryLabel: 'Platforms & Libraries',
      blurb:
        'A digital agency platform: marketing site plus a full admin panel, dual light and dark theming throughout, and a typed Prisma data layer behind a NestJS API.',
      stack: ['Next.js 14', 'NestJS', 'Prisma', 'PostgreSQL'],
      metric: 'full admin panel',
      code: 'https://github.com/Dhairya-007/citrine-growth',
    },
    {
      name: 'Billber',
      category: 'platform',
      categoryLabel: 'Platforms & Libraries',
      blurb:
        'Split shared expenses in three taps. No account, no server, works offline. Integer-only money logic, balances reduced to the shortest list of who pays whom, and sharing through a read-only link with the whole group packed inside it.',
      stack: ['React', 'TypeScript', 'Vite', 'PWA'],
      metric: 'offline-first',
      code: 'https://github.com/Dhairya-007/billber',
    },
    {
      name: 'Scrawl',
      category: 'platform',
      categoryLabel: 'Platforms & Libraries',
      blurb:
        'A self-hostable multiplayer drawing-and-guessing game: an authoritative real-time game server with per-player information hiding, a drawing protocol that stays in sync, and three game modes. One Node process and a static bundle.',
      stack: ['TypeScript', 'Node.js', 'WebSockets', 'Canvas'],
      metric: '3 game modes',
      code: 'https://github.com/Dhairya-007/scrawl',
    },
    {
      name: 'Siddheshwari Investment',
      category: 'platform',
      categoryLabel: 'Platforms & Libraries',
      blurb:
        'A client site for an investment firm: ten content sections, tuned for load performance and cross-browser support, shipped and still running.',
      stack: ['Angular', 'TypeScript', 'Netlify'],
      live: 'https://siddheshwariinvestment.netlify.app/',
    },
    {
      name: 'This portfolio',
      category: 'systems',
      categoryLabel: 'Systems & Tooling',
      blurb:
        'The site you are reading, built as a VS Code window. Angular 20 on zoneless change detection, server-side rendered and prerendered so every word is readable before any JavaScript runs. All state is signals, because plain fields silently never re-render under zoneless.',
      stack: ['Angular 20', 'SSR', 'Signals', 'Netlify'],
      code: 'https://github.com/Dhairya-007/portfolio',
      live: 'https://dhairyaoza007.netlify.app/',
    },
    {
      name: 'DSA',
      category: 'systems',
      categoryLabel: 'Systems & Tooling',
      blurb: 'Where the data structures and algorithms practice lives. The fundamentals, kept sharp.',
      stack: ['Java'],
      code: 'https://github.com/Dhairya-007/DSA',
    },
    {
      name: 'Detonate the Bomb',
      category: 'interactive',
      categoryLabel: 'Games & Interactive',
      blurb:
        'A browser puzzle game: 50 hand-built levels, instruction-driven gameplay, a timer system, scoring and level progression, all client-side with no backend.',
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
        'A river gone dark and a hundred and eight diyas waiting: light one and the flame finds the next. A small browser piece about Diwali, written to be opened on a phone and handed to someone.',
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
        'Four colours, sixteen ghoda, one argument. Classic ludo in the browser with computer opponents that hunt you. They count the squares behind them before stepping into your range. Pure SVG board, nothing to download.',
      stack: ['React', 'Vite', 'SVG'],
      metric: 'scoring AI',
      code: 'https://github.com/Dhairya-007/ludo-katta',
    },
    {
      name: 'Saap Sidi',
      category: 'interactive',
      categoryLabel: 'Games & Interactive',
      blurb:
        'Snakes and ladders the way it gets played at home, with hand-drawn SVG snakes and a 3D dice that rolls instead of flashing a number.',
      stack: ['React', 'Vite', 'SVG'],
      code: 'https://github.com/Dhairya-007/saap-sidi',
    },
    {
      name: 'Amdavad Business',
      category: 'interactive',
      categoryLabel: 'Games & Interactive',
      blurb:
        'A desi Ahmedabad property board game. Buy, trade and bankrupt your friends across the city. Frontend only.',
      stack: ['React', 'Vite'],
      code: 'https://github.com/Dhairya-007/amdavad-business',
    },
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
    if (event.key === 'Escape') this.menuOpen.set(false);
  };

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  scrollToSection(id: string): void {
    this.menuOpen.set(false);
    if (!isPlatformBrowser(this.platformId)) return;
    if (window.innerWidth <= 860) this.sidebarOpen.set(false);
    const el = this.elRef.nativeElement.querySelector(`#${id}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
