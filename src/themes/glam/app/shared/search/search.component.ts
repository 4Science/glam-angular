import {
  AsyncPipe,
  NgIf,
  NgTemplateOutlet,
} from '@angular/common';
import {
  Component,
  inject,
  Input,
  OnInit,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { TranslateModule } from '@ngx-translate/core';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { Observable } from 'rxjs';
import {
  distinctUntilChanged,
  map,
} from 'rxjs/operators';

import { ViewMode } from '../../../../../app/core/shared/view-mode.model';
import { MapModeSwitchComponent } from '../../../../../app/shared/map-mode-switch/map-mode-switch.component';
import { ObjectTimelineComponent } from '../../../../../app/shared/object-timeline/object-timeline.component';
import { ItemExportModalLauncherComponent } from '../../../../../app/shared/search/item-export/item-export-modal-launcher/item-export-modal-launcher.component';
import { SearchComponent as BaseComponent } from '../../../../../app/shared/search/search.component';
import { SearchChartsComponent } from '../../../../../app/shared/search/search-charts/search-charts.component';
import { SearchLabelsComponent } from '../../../../../app/shared/search/search-labels/search-labels.component';
import { ThemedSearchResultsComponent } from '../../../../../app/shared/search/search-results/themed-search-results.component';
import { ThemedSearchSidebarComponent } from '../../../../../app/shared/search/search-sidebar/themed-search-sidebar.component';
import { ThemedSearchFormComponent } from '../../../../../app/shared/search-form/themed-search-form.component';
import { PageWithSidebarComponent } from '../../../../../app/shared/sidebar/page-with-sidebar.component';
import { ViewModeSwitchComponent } from '../../../../../app/shared/view-mode-switch/view-mode-switch.component';

@Component({
  selector: 'ds-themed-search',
  styleUrls: ['./search.component.scss'],
  templateUrl: './search.component.html',
  standalone: true,
  imports: [
    SearchChartsComponent,
    AsyncPipe,
    PageWithSidebarComponent,
    ViewModeSwitchComponent,
    TranslateModule,
    ThemedSearchResultsComponent,
    ThemedSearchSidebarComponent,
    NgIf,
    NgbTooltipModule,
    ThemedSearchFormComponent,
    ItemExportModalLauncherComponent,
    SearchLabelsComponent,
    NgTemplateOutlet,
    ObjectTimelineComponent,
    NgxSkeletonLoaderModule,
    MapModeSwitchComponent,
  ],
})

/**
 * This component renders a sidebar, a search input bar and the search results.
 */
export class SearchComponent extends BaseComponent implements OnInit  {

  protected readonly viewModeEnum = ViewMode;

  route = inject(ActivatedRoute);

  /**
   * Emits the current view mode
   */
  currentMode$: Observable<ViewMode>;

  /**
   * Emits the current map mode
   */
  currentMapModes$: Observable<ViewMode[]>;

  /**
   * Whether to show the map mode switch
   */
  @Input() showMapModes = true;

  ngOnInit() {
    super.ngOnInit();
    this.currentMapModes$ = this.service.getMapModes();
    this.currentMode$ = this.route
      .queryParams
      .pipe(
        map((params) => params.map),
        distinctUntilChanged(),
      );
  }
}
