import { isPlatformBrowser } from '@angular/common';
import {
  Inject,
  Pipe,
  PipeTransform,
  PLATFORM_ID,
} from '@angular/core';

@Pipe({
  name: 'dsCountLines',
  standalone: true,
})
/**
 * Pipe for counting lines of a string
 */
export class CountLinesPipe implements PipeTransform {
  constructor(@Inject(PLATFORM_ID) protected platformId: string) {
  }
  /**
   * @param {string} value String to be used for calculations
   * @param {HTMLElement} elem element containing the string
   * @param elemWidth width of the element needed to trigger change in the pipe and to calculate space
   * @param maxLines
   * @returns {number} of lines
   */
  transform(value: string, elem: HTMLElement, elemWidth: number, maxLines: number): number {
    if (isPlatformBrowser(this.platformId)) {
      const fontSize = parseInt(getComputedStyle(elem).fontSize.replace('px', ''), 10);
      const currentLines = parseInt((String((value.length * fontSize) / elemWidth)), 10);
      if (!isNaN(currentLines)) {
        return currentLines;
      }
    }
    return maxLines;
  }
}
