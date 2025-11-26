import {
  AsyncPipe,
  NgIf,
} from '@angular/common';
import {
  Component,
  Input,
  OnInit,
} from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

import { SortDirection } from '../../../../core/cache/models/sort-options.model';
import { CarouselSection } from '../../../../core/layout/models/section.model';
import { CarouselOptions } from '../../../carousel/carousel-options.model';
import { ThemedLoadingComponent } from '../../../loading/themed-loading.component';
import { ThemedCarouselSlimComponent } from '../../../carousel-slim/themed-carousel-slim.component';

/**
 * Component representing the Carousel component section.
 */
@Component({
  selector: 'ds-base-carousel-slim-section',
  templateUrl: './carousel-slim-section.component.html',
  styleUrls: ['./carousel-slim-section.component.scss'],
  providers: [],
  standalone: true,
  imports: [
    ThemedCarouselSlimComponent,
    AsyncPipe,
    TranslateModule,
    ThemedLoadingComponent,
    NgIf,
  ],
})
export class CarouselSlimSectionComponent implements OnInit {
  /**
   * The id of the current section.
   */
  @Input()
    sectionId: string;

  /**
   * Carousel section configurations.
   */
  @Input()
    carouselSection: CarouselSection;

  /**
   * Carousel options
   */
  carouselOptions: CarouselOptions;

  /**
   * The sort direction used for the search
   */
  @Input() sortOrder = 'desc';
  /**
   * The sort field used for the search
   */
  @Input() sortField = 'lastModified';

  /**
   * default value for field sorting
   */
  DEFAULT_SORT_FIELD = 'lastModified';


  ngOnInit() {
    this.carouselOptions = {
      description: this.carouselSection.description,
      link: this.carouselSection.link,
      title: this.carouselSection.title,
      keepAspectRatio: this.carouselSection.keepAspectRatio ?? false,
      carouselHeightPx: this.carouselSection.carouselHeightPx ?? 400,
      aspectRatio: this.carouselSection.aspectRatio ?? 5,
      fitWidth: this.carouselSection.fitWidth ?? false,
      fitHeight: this.carouselSection.fitHeight ?? false,
      targetBlank: this.carouselSection.targetBlank ?? true,
      captionStyle: this.carouselSection.captionStyle,
      titleStyle: this.carouselSection.titleStyle,
      bundle: this.carouselSection.bundle,
      discoveryConfiguration: this.carouselSection.discoveryConfigurationName,
      order: this.carouselSection.order,
      sortField: this.carouselSection.sortField ?? this.DEFAULT_SORT_FIELD,
      sortDirection:  this.carouselSection.order && this.carouselSection.order.toUpperCase() === 'ASC' ? SortDirection.ASC : SortDirection.DESC,
      numberOfItems: this.carouselSection.numberOfItems &&  this.carouselSection.numberOfItems  > 0 ? this.carouselSection.numberOfItems : 20,
      showBlurryBackdrop: this.carouselSection.showBlurryBackdrop ?? false,
    };
  }

}
