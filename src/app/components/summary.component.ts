import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
  selector: 'app-summary',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      id="summary-part"
      class="pb-4 mt-0 first:mt-0"
    >
      <section class="break-inside-avoid">
        <h2 class="mb-3 pb-2 border-b border-gray-300 dark:border-gray-600 text-xl font-bold tracking-widest text-gray-700 dark:text-gray-200 print:font-normal">
          {{ heading.toUpperCase() }}
        </h2>
        <section class="mb-2 break-inside-avoid">
          <p class="summary-copy mt-2 leading-normal text-gray-700 dark:text-gray-300 text-md">{{ body }}</p>
          <p class="summary-copy mt-3 leading-normal text-gray-700 dark:text-gray-300 text-md">{{ approach }} <span class="summary-continuation">{{ leadership }}</span></p>
          <p class="print-competencies mt-3 leading-normal text-gray-700 dark:text-gray-300 text-md">
            <span class="font-semibold text-gray-800 dark:text-gray-100">{{ core }}:</span>
            {{ coreCompetencies }}
          </p>
          <p class="primary-stack mt-1 leading-normal text-gray-700 dark:text-gray-300 text-md">
            <span class="font-semibold text-gray-800 dark:text-gray-100">{{ primary }}:</span>
            {{ primaryStack }}
          </p>
        </section>
      </section>
    </section>
  `,
})
export class SummaryComponent {
  @Input() heading = 'SUMMARY';
  @Input() body = '';
  @Input() approach = '';
  @Input() leadership = '';
  @Input() primary = '';
  @Input() core = '';
  @Input() coreCompetencies = '';
  @Input() primaryStack = '';
}
