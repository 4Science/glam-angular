import {
  inject,
  Pipe,
  PipeTransform,
} from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

/**
 * dsBCDateLabel pipe
 *
 * Input: a date string in the form YYYY, YYYY-MM, or YYYY-MM-DD (supports negative for BCE)
 * Output: user-friendly label like "Dec 1 1000" and appends " B.C." if the input is negative (BCE)
 *
 * Rules:
 *  - No fallbacks for missing month or day: display only the provided parts
 *  - Examples:
 *    '2025-09-11'   => 'Sep 11, 2025'
 *    '2025-12'      => 'Dec, 2025'
 *    '2025'         => '2025'
 *    '-0044-03-15'  => 'Mar 15, 44 B.C.'
 *    '-2000'        => '2000 B.C.'
 */
@Pipe({
  name: 'dsBCDateLabel',
  standalone: true,
})
export class BcDateLabelPipe implements PipeTransform {

  private translateService = inject(TranslateService);

  private readonly months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  private readonly i18nMonths = this.months.map(month => this.translateService.instant(`date.short-months.${month}`));
  private readonly bceSuffix = this.translateService.instant('date.bce-suffix');

  private appendBce(label: string, negative: boolean): string {
    return negative ? `${label} ${this.bceSuffix}` : label;
  }

  transform(value: string | null | undefined): string {
    if (value === null || value === undefined) {
      return '';
    }
    const raw = String(value).trim();
    if (!raw) {
      return '';
    }

    const negative = raw.startsWith('-');
    const s = negative ? raw.slice(1) : raw;

    const parts = s.split('-');
    if (parts.length !== 1 && parts.length !== 2 && parts.length !== 3) {
      return raw; // fallback for unexpected format
    }

    const toInt = (str: string) => {
      const n = parseInt(str, 10);
      return Number.isFinite(n) ? n : NaN;
    };

    const year = toInt(parts[0]);
    if (!Number.isFinite(year)) {
      return raw; // invalid year
    }

    // Only year provided: show year only
    if (parts.length === 1) {
      return this.appendBce(`${Math.abs(year)}`, negative);
    }

    // Year and month provided: validate month and show Month Year
    const month = toInt(parts[1]);
    if (!Number.isFinite(month) || month < 1 || month > 12) {
      return raw; // invalid month
    }

    if (parts.length === 2) {
      return this.appendBce(`${this.i18nMonths[month - 1]}, ${Math.abs(year)}`, negative);
    }

    // Year, month and day provided: validate day and show Month Day Year
    const day = toInt(parts[2]);
    if (!Number.isFinite(day) || day < 1 || day > 31) {
      return raw; // invalid day
    }

    return this.appendBce(`${this.i18nMonths[month - 1]} ${day}, ${Math.abs(year)}`, negative);
  }
}
