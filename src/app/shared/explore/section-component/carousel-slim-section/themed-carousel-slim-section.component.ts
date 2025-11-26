import {
  Component,
  Input,
} from '@angular/core';

import { CarouselSection } from '../../../../core/layout/models/section.model';
import { ThemedComponent } from '../../../theme-support/themed.component';
import { CarouselSlimSectionComponent } from './carousel-slim-section.component';

@Component({
  selector: 'ds-carousel-slim-section',
  styleUrls: [],
  templateUrl: '../../../theme-support/themed.component.html',
  standalone: true,
  imports: [CarouselSlimSectionComponent],
})
export class ThemedCarouselSlimSectionComponent extends ThemedComponent<CarouselSlimSectionComponent> {

  @Input()
    sectionId: string;

  @Input()
    carouselSection: CarouselSection;

  protected inAndOutputNames: (keyof CarouselSlimSectionComponent & keyof this)[] = ['sectionId', 'carouselSection'];

  protected getComponentName(): string {
    return 'CarouselSectionComponent';
  }

  protected importThemedComponent(themeName: string): Promise<any> {
    return import(`../../../../../themes/${themeName}/app/shared/explore/section-component/carousel-section/carousel-section.component`);
  }

  protected importUnthemedComponent(): Promise<any> {
    return import(`./carousel-slim-section.component`);
  }

}
