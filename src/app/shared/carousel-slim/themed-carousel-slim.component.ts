import {
  Component,
  Input,
} from '@angular/core';

import { ItemSearchResult } from '../object-collection/shared/item-search-result.model';
import { ThemedComponent } from '../theme-support/themed.component';
import { CarouselSlimComponent } from './carousel-slim.component';
import { CarouselSlimOptions } from './carousel-slim-options.model';

/**
 * Themed wrapper for CarouselSlimComponent
 */
@Component({
  selector: 'ds-carousel-slim',
  styleUrls: [],
  templateUrl: '../theme-support/themed.component.html',
  standalone: true,
  imports: [CarouselSlimComponent],
})
export class ThemedCarouselSlimComponent extends ThemedComponent<CarouselSlimComponent> {

  @Input() items: ItemSearchResult[];

  @Input() carouselOptions: CarouselSlimOptions;

  protected inAndOutputNames: (keyof CarouselSlimComponent & keyof this)[] = ['items', 'carouselOptions'];

  protected getComponentName(): string {
    return 'CarouselSlimComponent';
  }

  protected importThemedComponent(themeName: string): Promise<any> {
    return import(`../../../themes/${themeName}/app/carousel/carousel-slim.component`);
  }

  protected importUnthemedComponent(): Promise<any> {
    return import(`./carousel-slim.component`);
  }
}
