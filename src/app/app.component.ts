import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  OnInit,
  afterNextRender,
  inject,
  signal,
  computed,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { fromEvent } from 'rxjs';
import { inject as injectAnalytics } from '@vercel/analytics';
import { injectSpeedInsights } from '@vercel/speed-insights';
import { HeroComponent } from './components/hero.component';
import { SummaryComponent } from './components/summary.component';
import { SkillsComponent } from './components/skills.component';
import { ExperienceComponent } from './components/experience.component';
import { EducationComponent } from './components/education.component';
import { ContactComponent } from './components/contact.component';
import { Language, languages, localizedResume } from './localization';

@Component({
  selector: 'app-root',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    HeroComponent,
    SummaryComponent,
    SkillsComponent,
    ExperienceComponent,
    EducationComponent,
    ContactComponent,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  host: {
    '(document:keydown.escape)': 'closeMenu()',
    '(window:hashchange)': 'openFragment()',
    '(window:resize)': 'onResize()',
  },
})
export class AppComponent implements OnInit {
  readonly languages = languages;
  readonly language = signal<Language>('en');
  readonly resume = computed(() => localizedResume(this.language()));
  get labels() { return this.resume().labels; }
  get profile() { return this.resume().profile; }
  get summary() { return this.resume().summary; }
  get titleParts() { return this.resume().titleParts; }
  get competencies() { return this.resume().competencies; }
  get skillGroups() { return this.resume().skillGroups; }
  get experience() { return this.resume().experience; }
  get education() { return this.resume().education; }
  get contact() { return this.resume().contact; }
  get navLinks() { return this.resume().navLinks; }

  selectLanguage(value: Language): void {
    if (languages.includes(value)) location.assign('/' + value + location.hash);
  }

  changeLanguage(value: Language): void {
    if (!languages.includes(value)) return;
    this.language.set(value);
    document.documentElement.lang = value;
    localStorage.setItem('language', value);
  }


  isDark       = signal(false);
  isMenuOpen   = signal(false);
  activeSection = signal<string>('home-part');
  scrollProgress = signal<number>(0);
  showTop = signal(false);
  navScrolled  = signal<boolean>(false);

  private readonly menuButton = viewChild.required<ElementRef<HTMLButtonElement>>('menuButton');
  private readonly closeButton = viewChild.required<ElementRef<HTMLButtonElement>>('closeButton');
  private selectedAtEnd?: string;
  private readonly destroyRef     = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      this.initRevealObserver();
      this.openFragment();
      this.updateActiveSection();
    });
  }

  ngOnInit(): void {
    if (!['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) {
      injectAnalytics();
      injectSpeedInsights();
    }
    const saved = location.pathname.split('/')[1] || localStorage.getItem('language');
    this.changeLanguage(languages.find(code => code === saved) ?? 'en');
    this.initDarkMode();
    this.initScrollListener();
  }

  toggleDarkMode(): void {
    this.setDark(!this.isDark());
    localStorage.setItem('theme', this.isDark() ? 'dark' : 'light');
  }

  toggleMenu(): void {
    if (this.isMenuOpen()) return this.closeMenu();
    this.isMenuOpen.set(true);
    requestAnimationFrame(() => {
      if (this.isMenuOpen()) this.closeButton().nativeElement.focus({preventScroll: true});
    });
  }

  keepMenuFocus(event: Event): void {
    const menu = event.currentTarget as HTMLElement;
    const controls = menu.querySelectorAll<HTMLElement>('button, a[href]');
    const first = controls[0];
    const last = controls[controls.length - 1];
    const backwards = (event as KeyboardEvent).shiftKey;
    if (event.target === (backwards ? first : last)) {
      event.preventDefault();
      (backwards ? last : first).focus();
    }
  }

  closeMenu(): void {
    if (!this.isMenuOpen()) return;
    this.isMenuOpen.set(false);
    this.menuButton().nativeElement.focus({preventScroll: true});
  }

  onResize(): void {
    if (window.innerWidth >= 768) this.isMenuOpen.set(false);
    this.updateActiveSection();
  }

  openFragment(): void {
    const id = location.hash.slice(1);
    if (this.navLinks.some(link => link.anchor === id)) this.goTo(id);
  }

  printPage(): void {
    window.print();
  }

  downloadCV(): void {
    const link = document.createElement('a');
    link.href = '/assets/cv-' + this.language() + '.pdf';
    link.download = 'Mihai-Simion-Varga-CV-' + this.language().toUpperCase() + '.pdf';
    link.click();
  }

  backToTop(): void {
    window.scrollTo({top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    document.querySelector<HTMLElement>('.brand')?.focus({preventScroll: true});
  }

  goTo(section: string): void {
    this.closeMenu();
    const target = document.getElementById(section);
    if (!target) return;
    // Layout offsets exclude the reveal animation's temporary translation.
    let position = 0;
    for (let el: HTMLElement | null = target; el; el = el.offsetParent as HTMLElement | null) {
      position += el.offsetTop + (el.offsetParent?.clientTop ?? 0);
    }
    const header = document.querySelector('app-root > header')?.clientHeight ?? 0;
    const top = position - header;
    const limit = document.documentElement.scrollHeight - window.innerHeight;
    this.selectedAtEnd = top >= limit - 2 ? section : undefined;
    window.scrollTo({top: section === 'home-part' ? 0 : top, behavior: 'instant'});
    this.activeSection.set(section);
  }

  // ── Private ───────────────────────────────────────────────

  private initScrollListener(): void {
    fromEvent(window, 'scroll')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        const scrollTop  = window.scrollY;
        const docHeight  = document.documentElement.scrollHeight - window.innerHeight;
        this.scrollProgress.set(docHeight > 0 ? (scrollTop / docHeight) * 100 : 0);
        this.showTop.set(scrollTop >= 550);
        this.navScrolled.set(scrollTop > 50);
        this.updateActiveSection();
      });
  }

  private initRevealObserver(): void {
    const observer = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); }),
      { threshold: 0.08 },
    );
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
  }

  private updateActiveSection(): void {
    const marker = Math.max(100, window.innerHeight * 0.25);
    let active = 'home-part';
    let nearest = -Infinity;
    for (const { anchor } of this.navLinks) {
      const top = document.getElementById(anchor)?.getBoundingClientRect().top;
      if (top !== undefined && top <= marker && top > nearest) {
        nearest = top;
        active = anchor;
      }
    }
    const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    if (!atEnd) this.selectedAtEnd = undefined;
    this.activeSection.set(atEnd ? this.selectedAtEnd ?? 'contact-part' : active);
  }

  private initDarkMode(): void {
    this.setDark(localStorage.getItem('theme') === 'dark');
  }

  private setDark(dark: boolean): void {
    document.documentElement.classList.add('theme-transitioning');
    this.isDark.set(dark);
    document.documentElement.classList.toggle('dark', dark);
    setTimeout(() => document.documentElement.classList.remove('theme-transitioning'), 400);
  }
}
