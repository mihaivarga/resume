import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { languages, localizedResume } from './localization';
import { EXPERIENCE, PROFILE } from './resume.data';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should expose profile data', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.profile.name).toEqual('Mihai Simion Varga');
  });

  it('should render the name in the hero', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('app-hero')?.textContent).toContain('Mihai Simion Varga');
  });

  it('keeps every job title and its full list of descriptions in each language', () => {
    for (const language of languages) {
      const resume = localizedResume(language);
      expect(resume.profile.title).toBe(PROFILE.title);
      expect(resume.experience.length).toBe(EXPERIENCE.length);
      resume.experience.forEach((job, index) => {
        expect(job.title).toBe(EXPERIENCE[index].title);
        expect(job.bullets.length).toBe(EXPERIENCE[index].bullets.length);
        expect(job.duration).toBeTruthy();
      });
    }
  });

  it('closes the mobile menu with Escape', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    fixture.componentInstance.toggleMenu();
    fixture.detectChanges();
    const menu = fixture.nativeElement.querySelector('#mobile-menu');
    expect(menu.hasAttribute('inert')).toBeFalse();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(menu.hasAttribute('inert')).toBeTrue();
  });
});
