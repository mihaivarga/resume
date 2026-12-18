import {
  ChangeDetectionStrategy,
  Component,
  Input,
} from '@angular/core';
import { ExperienceEntry } from '../resume.data';

@Component({
  selector: 'app-experience',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      id="experience-part"
      class="pb-4 mt-4 first:mt-0"
    >
      <section class="break-inside-avoid">
        <h2 class="mb-3 pb-2 border-b border-gray-300 dark:border-gray-600 text-xl font-black tracking-widest text-gray-800 dark:text-gray-100 print:font-normal">
          {{ heading.toUpperCase() }}
        </h2>
        <button type="button" class="plus-control expand-all" [attr.aria-expanded]="allOpen"
                (click)="toggleAll(timeline)">{{ allOpen ? collapse : expand }}</button>
        <div class="timeline" #timeline>
          @for (entry of entries; track entry.company) {
            <details (toggle)="syncState(timeline)">
              <summary>
                <span class="dates"><span class="period">{{ entry.period }}</span> <small>{{ entry.duration }}</small></span>
                <span class="position"><strong>{{ entry.company }}</strong> <span class="job-title">{{ entry.title }}</span></span>
                <span class="toggle" aria-hidden="true"></span>
              </summary>
              <div class="job-description">
                <ul>
                  @for (bullet of entry.bullets; track bullet) {
                    <li>{{ bullet }}</li>
                  }
                </ul>
                <p>{{ entry.stack }}</p>
              </div>
            </details>
          }
        </div>

        <!-- Keep all entries in the compact print and PDF layout. -->
        @for (entry of entries; track entry.company) {
          <section class="job-print mb-2 break-inside-avoid pb-2">
            <header>
              <h3 class="font-semibold text-gray-800 dark:text-gray-100 text-md leading-snugish">
                {{ entry.title }}
              </h3>
              <p class="text-sm leading-normal text-gray-500 dark:text-gray-400">
                {{ entry.period }} ({{ entry.duration }}) |
                <span class="font-medium text-gray-700 dark:text-gray-300">{{ entry.company }}</span>
              </p>
              <p class="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{{ entry.stack }}</p>
            </header>

            <div class="exp-details print:!max-h-[none] print:!opacity-100">
              <ul class="pl-3 mt-2 font-normal text-gray-700 dark:text-gray-300 text-md leading-snugish">
                @for (bullet of entry.bullets; track bullet) {
                  <li>
                    <span class="text-gray-500 dark:text-gray-400 select-none">&rsaquo;</span>
                    {{ bullet }}
                  </li>
                }
              </ul>
            </div>
          </section>
        }
      </section>
    </section>
  `,
})
export class ExperienceComponent {
  @Input() expand = '';
  @Input() collapse = '';
  allOpen = false;

  toggleAll(timeline: HTMLElement): void {
    const open = !this.allOpen;
    timeline.querySelectorAll('details').forEach(row => row.open = open);
    this.allOpen = open;
  }

  syncState(timeline: HTMLElement): void {
    this.allOpen = !timeline.querySelector('details:not([open])');
  }

  @Input() heading = 'EXPERIENCE';
  @Input() entries: ExperienceEntry[] = [];
}
