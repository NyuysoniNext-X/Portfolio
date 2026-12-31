import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  NgZone,
  OnDestroy,
  Renderer2,
  ViewChild,
  inject,
  signal,
} from '@angular/core';

interface PortfolioSection {
  id: string;
  label: string;
}

interface SkillGroup {
  number: string;
  name: string;
  stage: string;
  note: string;
  skills: string[];
}

interface PortfolioProject {
  number: string;
  name: string;
  category: string;
  status: string;
  summary: string;
  problem: string;
  focus: string;
  visual: string;
  previewLabel: string;
  tone: string;
  featured?: boolean;
  technologies?: string[];
  live?: string;
  liveLabel?: string;
  github?: string;
  highlights?: string[];
  architecture?: string[];
}

interface JourneyItem {
  kind: string;
  when: string;
  title: string;
  detail: string;
}

interface ChatMessage {
  sender: 'visitor' | 'guide';
  text: string;
}

interface CursorParticle {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  rotation: number;
  homeRotation: number;
  angularVelocity: number;
  length: number;
  thickness: number;
  warm: boolean;
}

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements AfterViewInit, OnDestroy {
  @ViewChild('mouseTracker', { static: true })
  private readonly mouseTracker!: ElementRef<HTMLCanvasElement>;

  private readonly ngZone = inject(NgZone);
  private readonly renderer = inject(Renderer2);
  private readonly cursorParticles: CursorParticle[] = [];
  private mouseTrackerContext?: CanvasRenderingContext2D;
  private pointerX = 0;
  private pointerY = 0;
  private pointerActive = false;
  private mouseTrackerFrame?: number;
  private previousFrameTime = 0;
  private pixelRatio = 1;
  private readonly repulsionRadius = 210;
  protected readonly menuOpen = signal(false);
  protected readonly activeSection = signal('top');
  protected readonly emailCopied = signal(false);
  protected readonly chatOpen = signal(false);
  protected readonly chatInput = signal('');
  protected readonly selectedProject = signal<PortfolioProject | null>(null);
  protected readonly chatMessages = signal<ChatMessage[]>([
    {
      sender: 'guide',
      text: 'Hi! I’m the portfolio guide. Ask me about Leelen’s projects, tools, studies, or areas he’s exploring.',
    },
  ]);
  protected readonly suggestedQuestions = [
    'What has he built?',
    'What tools does he use?',
    'What is he learning?',
  ];

  protected readonly sections: PortfolioSection[] = [
    { id: 'about', label: 'About' },
    { id: 'expertise', label: 'Expertise' },
    { id: 'work', label: 'Work' },
    { id: 'journey', label: 'Journey' },
    { id: 'perspective', label: 'Perspective' },
    { id: 'future', label: 'Direction' },
  ];

  protected readonly skillGroups: SkillGroup[] = [
    {
      number: '01',
      name: 'Frontend',
      stage: 'PROJECT PRACTICE',
      note: 'Building component-driven, responsive and accessible interfaces.',
      skills: ['HTML5', 'CSS3', 'JavaScript', 'TypeScript', 'Angular', 'React', 'Next.js', 'Tailwind CSS', 'Responsive Design'],
    },
    {
      number: '02',
      name: 'Backend & data',
      stage: 'PROJECT PRACTICE',
      note: 'Connecting applications to APIs, managed content and relational data.',
      skills: ['Node.js', 'REST APIs', 'PostgreSQL', 'Supabase', 'Sanity CMS', 'GROQ'],
    },
    {
      number: '03',
      name: 'Programming & systems',
      stage: 'FOUNDATIONS',
      note: 'Learning how software, infrastructure and operating systems fit together.',
      skills: ['C', 'C++', 'Python', 'TCP/IP', 'Operating Systems', 'System Design', 'Git / GitHub'],
    },
    {
      number: '04',
      name: 'Security',
      stage: 'EXPLORING',
      note: 'An active area of learning and a future specialization.',
      skills: ['Web Application Security', 'Penetration Testing', 'Cybersecurity', 'Security Automation'],
    },
  ];

  protected readonly projects: PortfolioProject[] = [
    {
      number: '01',
      name: 'PhotoGal',
      category: 'CONTENT PLATFORM',
      status: 'COMPLETED · LIVE',
      summary: 'A high-performance Angular photography gallery powered by a decoupled Sanity CMS.',
      problem: 'A growing image collection needed remote content management without redeploying the app for every update.',
      focus: 'Custom Sanity schemas, GROQ queries, lazy-loaded grids and CDN-backed asset transformations for responsive image delivery.',
      visual: 'gallery',
      previewLabel: 'PHOTOGRAPHY / GALLERY',
      tone: 'olive',
      featured: true,
      technologies: ['Angular 22', 'TypeScript', 'Sanity CMS', 'GROQ', 'Vercel'],
      live: 'https://photogal-eight.vercel.app',
      github: 'https://github.com/NyuysoniNext-X/Photogal',
      highlights: ['Decoupled content and presentation', 'Responsive lazy-loaded image grids', 'CDN-backed media delivery'],
      architecture: ['Angular standalone components render the gallery and application state.', 'Sanity Studio manages media and schema-driven content.', 'GROQ fetches structured content; Vercel handles CI/CD deployment.'],
    },
    {
      number: '02',
      name: 'ReKollect',
      category: 'CIRCULAR ECONOMY',
      status: 'COMPLETED',
      summary: 'A civic waste-collection prototype connecting households with local collection agents.',
      problem: 'Pickup requests and collector assignments needed a clear, persistent coordination workflow.',
      focus: 'Zone-based dispatch, Supabase ticket persistence, assignments and real-time fulfillment state transitions.',
      visual: 'collect',
      previewLabel: 'COMMUNITY / COLLECTION',
      tone: 'sage',
      technologies: ['HTML', 'CSS', 'JavaScript', 'Supabase'],
      github: 'https://github.com/NyuysoniNext-X/Re-Kollect',
      highlights: ['Persistent pickup tickets', 'Collector assignment workflow', 'Supabase real-time state'],
      architecture: ['Vanilla JavaScript manages the client-side request and status experience.', 'Supabase stores pickup tickets, assignments and status transitions.', 'Zone information organizes collection requests and agent dispatch.'],
    },
    {
      number: '03',
      name: 'DreamLeague',
      category: 'SPORTS / COMMUNITY',
      status: 'COMPLETED · LIVE',
      summary: 'A multi-tenant platform for youth and faculty football league administration.',
      problem: 'Fixtures, standings, discipline and match results require consistent workflows and role-controlled access.',
      focus: 'Fixture generation, live standings, disciplinary tracking and Supabase RLS policies separating public reads from protected writes.',
      visual: 'football',
      previewLabel: 'YOUTH FOOTBALL / FIXTURES',
      tone: 'green',
      technologies: ['React', 'TypeScript', 'Supabase', 'PostgreSQL', 'Vercel'],
      live: 'https://dreamleaguefootball.vercel.app',
      highlights: ['Multi-tenant league isolation', 'Authentication and role controls', 'PostgreSQL row-level security'],
      architecture: ['React and TypeScript provide league administration and public views.', 'Supabase Authentication identifies users and administrative roles.', 'PostgreSQL RLS policies restrict protected writes while public read access remains available.'],
    },
    {
      number: '04',
      name: 'MamaCare',
      category: 'HEALTH / FOLLOW-UP',
      status: 'BUILT',
      summary: 'A full-stack antenatal care coordination and automated reminder platform.',
      problem: 'Maternal follow-up requires dependable visit schedules and structured communication between patients and healthcare personnel.',
      focus: 'RESTful scheduling APIs, follow-up triggers, appointment lifecycles and structured maternal health records.',
      visual: 'care',
      previewLabel: 'ANTENATAL / FOLLOW-UP',
      tone: 'sand',
      technologies: ['Angular 22', 'TypeScript', 'Node.js', 'REST API'],
      github: 'https://github.com/NyuysoniNext-X/MamaCare-Net',
      highlights: ['Visit scheduling workflows', 'Structured maternal records', 'Automated follow-up triggers'],
      architecture: ['Angular components present patient and personnel workflows.', 'A Node.js REST API manages visit and appointment state.', 'Schedule and follow-up data support automated reminder and status lifecycles.'],
    },
    {
      number: '05',
      name: 'GraceValley',
      category: 'AGRICULTURE / INFORMATION',
      status: 'DEPLOYED',
      summary: 'A bilingual English and French Angular platform for GraceValley Farm & Agriculture.',
      problem: 'Farm information, crop stories and bilingual updates needed a clear, responsive public experience.',
      focus: 'Standalone Angular components, server-side rendering, localized content, Sanity news and static product and gallery assets.',
      visual: 'agriculture',
      previewLabel: 'AGRICULTURE / EN · FR',
      tone: 'field',
      technologies: ['Angular 22', 'TypeScript', 'Sanity CMS', 'i18n', 'Vercel'],
      live: 'https://gracevalley-five.vercel.app',
      highlights: ['English and French content', 'Server-side rendering and hydration', 'Bilingual Sanity news content'],
      architecture: ['Standalone Angular components serve home, farm, products, news and contact experiences.', 'Sanity Studio manages bilingual news and planned structured content.', 'SSR and static assets support resilient multilingual public pages.'],
    },
    {
      number: '06',
      name: 'J-Store',
      category: 'COMMERCE / MARKETPLACE',
      status: 'PRE-LAUNCH · LIVE PREVIEW',
      summary: 'A multi-role e-commerce marketplace designed for Cameroon.',
      problem: 'Customers, sellers, admins, delivery agents and partners need coordinated workflows across one marketplace.',
      focus: 'XAF pricing, local payments, carts and checkout, seller verification, inventory, wallets, delivery tracking and role dashboards.',
      visual: 'store',
      previewLabel: 'CAMEROON / MARKETPLACE',
      tone: 'clay',
      technologies: ['React', 'TypeScript', 'TanStack', 'Supabase', 'Tailwind CSS', 'Vercel'],
      live: 'https://j-store-tau.vercel.app',
      liveLabel: 'View live reference',
      highlights: ['Five coordinated role experiences', 'Cameroon-specific commerce workflows', 'XAF and local payment support'],
      architecture: ['React and TanStack provide routing and marketplace state across role dashboards.', 'Supabase services manage accounts, products, orders and operational records.', 'The product scope covers checkout, verification, inventory, wallets and delivery.'],
    },
    {
      number: '07',
      name: 'muZic',
      category: 'PERSONAL PROJECT',
      status: 'COMPLETED · LIVE',
      summary: 'A Next.js music player that imports tracks and keeps an offline-capable personal library on the device.',
      problem: 'A music collection needed to remain usable outside a cloud library while preserving browser-side playback preferences.',
      focus: 'Server-assisted imports, IndexedDB metadata and audio storage, Web Storage preferences, playlists and a caching service worker.',
      visual: 'music',
      previewLabel: 'MUSIC / MEDIA EXPERIENCE',
      tone: 'violet',
      live: 'https://muzic-kohl.vercel.app',
      github: 'https://github.com/NyuysoniNext-X/muZic',
      technologies: ['Next.js', 'TypeScript', 'IndexedDB', 'Web Storage', 'Service Worker', 'Vercel'],
      highlights: ['Browser-backed offline library', 'Server-assisted URL imports', 'Cached app resources'],
      architecture: ['Next.js provides the player interface and server API routes.', 'IndexedDB stores available audio and metadata; Web Storage preserves playback preferences.', 'A service worker caches app resources, with network access still required for import and search.'],
    },
  ];

  protected readonly journey: JourneyItem[] = [
    {
      kind: 'BUILDING',
      when: 'Ongoing',
      title: 'Learning through projects',
      detail: 'Architecting and deploying applications across Angular, React, Node.js, Supabase, Sanity CMS and browser-first storage.',
    },
    {
      kind: 'EDUCATION',
      when: '2025 — 2029',
      title: 'B.Eng Computer Engineering — Network Engineering',
      detail: 'Faculty of Engineering and Technology, University of Buea.',
    },
    {
      kind: 'COMMUNITY',
      when: '4–5 December 2026',
      title: 'DEVFEST 2026',
      detail: 'Attended the developer community event.',
    },
    {
      kind: 'TRAINING',
      when: '27 July 2026',
      title: 'AI training programme',
      detail: 'Attended an AI training programme; shared here as a learning experience, not a certification.',
    },
    {
      kind: 'PROGRAM',
      when: '8 April 2026',
      title: 'RESW (Renewable Energies Seminar and Workshop)',
      detail: 'Renewable energy program.',
    },
    {
      kind: 'COMMUNITY',
      when: '6 December 2025',
      title: 'DEVFEST 2025',
      detail: 'Attended the developer community event.',
    },
  ];

  private sectionObserver?: IntersectionObserver;
  private lastFocusedElement: HTMLElement | null = null;

  ngAfterViewInit(): void {
    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches
    ) {
      this.mouseTrackerContext = this.mouseTracker.nativeElement.getContext('2d') ?? undefined;

      if (this.mouseTrackerContext) {
        this.resizeMouseTracker();
        this.ngZone.runOutsideAngular(() => {
          window.addEventListener('pointermove', this.onPointerMove, { passive: true });
          window.addEventListener('pointerdown', this.onPointerDown, { passive: true });
          window.addEventListener('pointerleave', this.releasePointer);
          window.addEventListener('blur', this.releasePointer);
          window.addEventListener('resize', this.resizeMouseTracker, { passive: true });
        });
      } else {
        console.error('Could not initialize the mouse ripple canvas.');
      }
    }

    if (typeof IntersectionObserver === 'undefined') {
      return;
    }

    this.sectionObserver = new IntersectionObserver(
      (entries) => {
        const visibleSections = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        const currentSection = visibleSections[0]?.target.id;

        if (currentSection) {
          this.activeSection.set(currentSection);
        }
      },
      { rootMargin: '-18% 0px -65% 0px', threshold: [0, 0.25, 0.6] },
    );

    document.querySelectorAll('main section[id]').forEach((section) => {
      this.sectionObserver?.observe(section);
    });
  }

  ngOnDestroy(): void {
    this.sectionObserver?.disconnect();
    if (typeof window !== 'undefined') {
      window.removeEventListener('pointermove', this.onPointerMove);
      window.removeEventListener('pointerdown', this.onPointerDown);
      window.removeEventListener('pointerleave', this.releasePointer);
      window.removeEventListener('blur', this.releasePointer);
      window.removeEventListener('resize', this.resizeMouseTracker);
    }

    if (this.mouseTrackerFrame !== undefined) {
      window.cancelAnimationFrame(this.mouseTrackerFrame);
    }
  }

  private readonly onPointerMove = (event: PointerEvent): void => {
    if (event.pointerType !== 'mouse') {
      return;
    }

    this.pointerX = event.clientX;
    this.pointerY = event.clientY;
    this.pointerActive = true;
    this.showMouseTracker();
    this.scheduleParticleFrame();
  };

  private readonly onPointerDown = (event: PointerEvent): void => {
    if (event.pointerType !== 'mouse' || event.button !== 0) {
      return;
    }

    this.pointerX = event.clientX;
    this.pointerY = event.clientY;
    this.pointerActive = true;

    for (const particle of this.cursorParticles) {
      const deltaX = particle.x - this.pointerX;
      const deltaY = particle.y - this.pointerY;
      const distance = Math.hypot(deltaX, deltaY);
      const influence = Math.max(0, 1 - distance / (this.repulsionRadius * 1.5));

      if (influence === 0) {
        continue;
      }

      const directionX = distance > 0.01 ? deltaX / distance : 1;
      const directionY = distance > 0.01 ? deltaY / distance : 0;
      const impulse = influence * 260;
      particle.velocityX += directionX * impulse;
      particle.velocityY += directionY * impulse;
    }

    this.showMouseTracker();
    this.scheduleParticleFrame();
  };

  private readonly releasePointer = (): void => {
    this.pointerActive = false;
    this.scheduleParticleFrame();
  };

  private showMouseTracker(): void {
    const canvas = this.mouseTracker.nativeElement;
    if (!canvas.classList.contains('is-visible')) {
      this.renderer.addClass(canvas, 'is-visible');
    }
  }

  private readonly resizeMouseTracker = (): void => {
    const canvas = this.mouseTracker.nativeElement;
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(window.innerWidth * this.pixelRatio);
    canvas.height = Math.round(window.innerHeight * this.pixelRatio);
    this.mouseTrackerContext?.setTransform(this.pixelRatio, 0, 0, this.pixelRatio, 0, 0);
    this.createCursorParticles();

    if (this.pointerActive) {
      this.scheduleParticleFrame();
    }
  };

  private createCursorParticles(): void {
    this.cursorParticles.length = 0;
    const spacing = Math.max(
      22,
      Math.min(64, Math.sqrt((window.innerWidth * window.innerHeight) / 1700)),
    );

    for (let y = spacing / 2, row = 0; y < window.innerHeight; y += spacing, row += 1) {
      for (let x = spacing / 2, column = 0; x < window.innerWidth; x += spacing, column += 1) {
        const seed = Math.sin((column + 1) * 12.9898 + (row + 1) * 78.233);
        const variation = (seed + 1) / 2;
        const homeX = x + Math.sin(seed * 9) * 2;
        const homeY = y + Math.cos(seed * 7) * 2;

        this.cursorParticles.push({
          homeX,
          homeY,
          x: homeX,
          y: homeY,
          velocityX: 0,
          velocityY: 0,
          rotation: (variation - 0.5) * 0.3,
          homeRotation: (variation - 0.5) * 0.3,
          angularVelocity: 0,
          length: 5 + variation * 3,
          thickness: 1.8 + variation * 0.8,
          warm: variation > 0.9,
        });
      }
    }
  }

  private readonly scheduleParticleFrame = (): void => {
    if (this.mouseTrackerFrame === undefined && this.mouseTrackerContext) {
      this.mouseTrackerFrame = window.requestAnimationFrame(this.animateCursorParticles);
    }
  };

  private readonly animateCursorParticles = (time: number): void => {
    this.mouseTrackerFrame = undefined;
    const context = this.mouseTrackerContext;

    if (!context) {
      return;
    }

    const canvas = this.mouseTracker.nativeElement;
    const elapsed = this.previousFrameTime === 0 ? 1 / 60 : Math.min((time - this.previousFrameTime) / 1000, 0.034);
    this.previousFrameTime = time;
    context.clearRect(0, 0, canvas.width / this.pixelRatio, canvas.height / this.pixelRatio);

    const damping = Math.exp(-8.5 * elapsed);
    let unsettled = false;

    for (const particle of this.cursorParticles) {
      let accelerationX = (particle.homeX - particle.x) * 58;
      let accelerationY = (particle.homeY - particle.y) * 58;
      let pointerDistance = Number.POSITIVE_INFINITY;

      if (this.pointerActive) {
        const deltaX = particle.x - this.pointerX;
        const deltaY = particle.y - this.pointerY;
        pointerDistance = Math.hypot(deltaX, deltaY);

        if (pointerDistance < this.repulsionRadius) {
          const influence = (1 - pointerDistance / this.repulsionRadius) ** 2;
          const directionX = pointerDistance > 0.01 ? deltaX / pointerDistance : 1;
          const directionY = pointerDistance > 0.01 ? deltaY / pointerDistance : 0;
          const repulsion = influence * 3800;
          accelerationX += directionX * repulsion;
          accelerationY += directionY * repulsion;
        }
      }

      particle.velocityX = (particle.velocityX + accelerationX * elapsed) * damping;
      particle.velocityY = (particle.velocityY + accelerationY * elapsed) * damping;
      particle.x += particle.velocityX * elapsed;
      particle.y += particle.velocityY * elapsed;

      const targetRotation =
        this.pointerActive && pointerDistance < this.repulsionRadius * 1.5
          ? Math.atan2(this.pointerY - particle.y, this.pointerX - particle.x)
          : particle.homeRotation;
      const rotationDelta = Math.atan2(
        Math.sin(targetRotation - particle.rotation),
        Math.cos(targetRotation - particle.rotation),
      );
      particle.angularVelocity =
        (particle.angularVelocity + (rotationDelta * 46 - particle.angularVelocity * 10) * elapsed) * damping;
      particle.rotation += particle.angularVelocity * elapsed;

      if (
        Math.abs(particle.velocityX) > 0.5 ||
        Math.abs(particle.velocityY) > 0.5 ||
        Math.abs(rotationDelta) > 0.015 ||
        Math.abs(particle.angularVelocity) > 0.03
      ) {
        unsettled = true;
      }

      this.drawCursorParticle(context, particle, pointerDistance);
    }

    if (unsettled) {
      this.mouseTrackerFrame = window.requestAnimationFrame(this.animateCursorParticles);
    } else if (!this.pointerActive) {
      this.previousFrameTime = 0;
      context.clearRect(0, 0, canvas.width / this.pixelRatio, canvas.height / this.pixelRatio);
      this.renderer.removeClass(canvas, 'is-visible');
    }
  };

  private drawCursorParticle(context: CanvasRenderingContext2D, particle: CursorParticle, pointerDistance: number): void {
    const homeDistance = Math.hypot(particle.x - particle.homeX, particle.y - particle.homeY);
    const speed = Math.hypot(particle.velocityX, particle.velocityY);
    const proximity = this.pointerActive
      ? Math.max(0, 1 - pointerDistance / (this.repulsionRadius * 1.8))
      : 0;
    const motion = Math.min(1, homeDistance / 28 + speed / 220);
    const opacity = Math.min(0.45, proximity * 0.4 + motion * 0.22);

    if (opacity < 0.015) {
      return;
    }

    context.fillStyle = particle.warm
      ? `rgba(247, 243, 232, ${opacity})`
      : `rgba(110, 145, 255, ${opacity})`;
    context.beginPath();
    context.ellipse(
      particle.x,
      particle.y,
      particle.length / 2,
      particle.thickness / 2,
      particle.rotation,
      0,
      Math.PI * 2,
    );
    context.fill();
  };

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }

  protected openProject(project: PortfolioProject): void {
    this.lastFocusedElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    this.selectedProject.set(project);
    document.body.classList.add('project-modal-open');
    window.setTimeout(() => {
      document.querySelector<HTMLElement>('.project-modal-close')?.focus();
    });
  }

  protected closeProject(): void {
    this.selectedProject.set(null);
    document.body.classList.remove('project-modal-open');
    this.lastFocusedElement?.focus();
    this.lastFocusedElement = null;
  }

  protected trapModalFocus(event: Event): void {
    if (!(event instanceof KeyboardEvent) || event.key !== 'Tab') {
      return;
    }

    const modal = event.currentTarget;
    if (!(modal instanceof HTMLElement)) {
      return;
    }

    const focusable = Array.from(
      modal.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((element) => element.offsetParent !== null || element === document.activeElement);

    if (focusable.length === 0) {
      event.preventDefault();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;

    if (event.shiftKey && (active === first || !modal.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || !modal.contains(active))) {
      event.preventDefault();
      first.focus();
    }
  }

  @HostListener('document:keydown.escape')
  protected handleEscape(): void {
    if (this.selectedProject()) {
      this.closeProject();
    } else if (this.menuOpen()) {
      this.closeMenu();
    }
  }

  protected toggleChat(): void {
    this.chatOpen.update((open) => !open);
    if (this.chatOpen()) {
      window.setTimeout(() => {
        document.getElementById('portfolio-question')?.focus();
      });
    }
  }

  protected updateChatInput(event: Event): void {
    const target = event.target;
    if (target instanceof HTMLInputElement) {
      this.chatInput.set(target.value);
    }
  }

  protected sendChatMessage(event?: Event, suggestedQuestion?: string): void {
    event?.preventDefault();
    const question = (suggestedQuestion ?? this.chatInput()).trim();

    if (!question) {
      return;
    }

    this.chatMessages.update((messages) => [
      ...messages,
      { sender: 'visitor', text: question },
      { sender: 'guide', text: this.getGuideResponse(question) },
    ]);
    this.chatInput.set('');
    window.setTimeout(() => {
      const log = document.querySelector<HTMLElement>('.chat-log');
      log?.scrollTo({ top: log.scrollHeight, behavior: 'smooth' });
    });
  }

  private getGuideResponse(question: string): string {
    const text = question.toLowerCase();

    if (/\b(hi|hello|hey|greetings)\b/.test(text)) {
      return 'Hello! You can ask me about projects, technologies, studies, or future interests.';
    }

    if (/\b(project|built|work|portfolio|photogal|rekollect|dreamleague|mamacare|gracevalley|j-store|muzic)\b/.test(text)) {
      if (text.includes('photogal')) {
        return 'PhotoGal is a completed, live photography gallery built with Angular 22 and TypeScript. Sanity CMS, GROQ, lazy-loaded grids and CDN asset transformations support remote content and performance.';
      }
      if (text.includes('rekollect')) {
        return 'ReKollect is a completed civic waste-collection logistics prototype using HTML, CSS, JavaScript and Supabase for pickup tickets, collector assignments and fulfillment state.';
      }
      if (text.includes('dreamleague')) {
        return 'DreamLeague is a completed, deployed multi-tenant football platform. It uses React, TypeScript and Supabase PostgreSQL for fixtures, standings, discipline and role-controlled access.';
      }
      if (text.includes('mamacare')) {
        return 'MamaCare is a built full-stack antenatal care platform pairing Angular with Node.js REST APIs for visit schedules, follow-up triggers and maternal health records.';
      }
      if (text.includes('gracevalley')) {
        return 'GraceValley is a deployed bilingual Angular website for a Cameroon farm, with English and French content, SSR, static assets and Sanity-based news.';
      }
      if (text.includes('j-store')) {
        return 'J-Store is a pre-launch, multi-role Cameroonian marketplace covering storefront, seller operations, payments, inventory, wallets, delivery tracking and role dashboards.';
      }
      if (text.includes('muzic')) {
        return 'muZic is a completed local-first music player for importing tracks and keeping a personal library on the device, without a cloud account or database.';
      }
      return 'The portfolio features PhotoGal, ReKollect, DreamLeague, MamaCare, GraceValley, J-Store, and muZic. They range from completed projects to prototypes and concepts. Scroll to Selected Work to explore each one.';
    }

    if (/\b(tool|stack|technology|technologies|code|program|language|framework|angular|react|typescript|python|node|supabase|sanity)\b/.test(text)) {
      return 'His project toolkit includes HTML, CSS, JavaScript, TypeScript, Angular, React, Node.js, Supabase, and Sanity CMS. He is also learning C, C++, Python, and computer networking. The Expertise section separates project practice from exploration.';
    }

    if (/\b(study|studying|education|university|degree|school|buea)\b/.test(text)) {
      return 'Leelen is studying for a B.Eng in Computer Engineering, focused on Network Engineering, at the Faculty of Engineering and Technology, University of Buea (2025–2029).';
    }

    if (/\b(security|cyber|penetration|future|learning|explor|interest|direction)\b/.test(text)) {
      return 'He is actively learning about cybersecurity, especially web application security and penetration testing, as possible future specializations. He presents these as areas of learning—not professional security credentials.';
    }

    if (/\b(contact|email|reach|message|hire|opportunit)\b/.test(text)) {
      return 'You can reach Leelen at nyuysonileelen@gmail.com, or use the email link in the Contact section.';
    }

    if (/\b(cv|resume|résumé)\b/.test(text)) {
      return 'There is a downloadable CV near the top of the page. It is a draft based on the details currently provided.';
    }

    return 'I don’t have that detail in the portfolio yet. Try asking about a project, his tools, studies, or security interests—or email Leelen at nyuysonileelen@gmail.com.';
  }

  protected async copyEmail(): Promise<void> {
    try {
      await navigator.clipboard.writeText('nyuysonileelen@gmail.com');
      this.emailCopied.set(true);
      window.setTimeout(() => this.emailCopied.set(false), 2200);
    } catch {
      window.location.href = 'mailto:nyuysonileelen@gmail.com';
    }
  }
}
