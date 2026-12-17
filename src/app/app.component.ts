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
import { ViewportScroller } from '@angular/common';
import { inject as injectAnalytics } from '@vercel/analytics';
import { injectSpeedInsights } from '@vercel/speed-insights';
import { HeroComponent } from './components/hero.component';
import { SummaryComponent } from './components/summary.component';
import { SkillsComponent } from './components/skills.component';
import { ExperienceComponent } from './components/experience.component';
import { EducationComponent } from './components/education.component';
import { ContactComponent } from './components/contact.component';
import { Language, languages, localizedResume } from './localization';
import { PdfService } from './services/pdf.service';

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

  changeLanguage(value: Language): void {
    if (!languages.includes(value)) return;
    this.language.set(value);
    document.documentElement.lang = value;
    localStorage.setItem('language', value);
  }

  readonly resumePage = viewChild.required<ElementRef<HTMLElement>>('resumePage');

  isDark       = signal(false);
  isMenuOpen   = signal(false);
  activeSection = signal<string>('home-part');
  scrollProgress = signal<number>(0);
  navScrolled  = signal<boolean>(false);
  pdfBusy      = signal(false);

  private readonly pdfService     = inject(PdfService);
  private readonly scroller       = inject(ViewportScroller);
  private readonly destroyRef     = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      this.initRevealObserver();
      this.updateActiveSection();
    });
  }

  ngOnInit(): void {
    injectAnalytics();
    injectSpeedInsights();
    const saved = localStorage.getItem('language');
    this.changeLanguage(languages.find(code => code === saved) ?? 'en');
    this.initDarkMode();
    this.initScrollListener();
  }

  toggleDarkMode(): void {
    this.setDark(!this.isDark());
    localStorage.setItem('theme', this.isDark() ? 'dark' : 'light');
  }

  toggleMenu(): void {
    this.isMenuOpen.update(v => !v);
  }

  printPage(): void {
    window.print();
  }

  async downloadCV(): Promise<void> {
    if (this.pdfBusy()) return;
    this.pdfBusy.set(true);
    try {
      const fileName = `${this.profile.name.replace(/\s+/g, '-')}-CV.pdf`;
      await this.pdfService.download(this.resumePage().nativeElement, fileName);
    } catch (err) {
      console.error('PDF generation failed:', err);
    } finally {
      this.pdfBusy.set(false);
    }
  }

  goTo(section: string): void {
    this.isMenuOpen.set(false);
    if (section === 'home-part') {
      this.scroller.scrollToPosition([0, 0]);
      this.activeSection.set('home-part');
      return;
    }
    this.scroller.setOffset([0, document.querySelector('app-root > header')?.clientHeight ?? 0]);
    this.scroller.scrollToAnchor(section);
  }

  // ── Private ───────────────────────────────────────────────

  private initScrollListener(): void {
    fromEvent(window, 'scroll')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        const scrollTop  = window.scrollY;
        const docHeight  = document.documentElement.scrollHeight - window.innerHeight;
        this.scrollProgress.set(docHeight > 0 ? (scrollTop / docHeight) * 100 : 0);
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
    this.activeSection.set(atEnd ? 'contact-part' : active);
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
