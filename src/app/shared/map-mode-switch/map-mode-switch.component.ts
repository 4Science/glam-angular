import {
  Component,
  OnInit,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { TranslateModule } from '@ngx-translate/core';

import { environment } from '../../../environments/environment';
import { ViewMode } from '../../core/shared/view-mode.model';
import { BrowserOnlyPipe } from '../utils/browser-only.pipe';
import { ViewModeSwitchComponent } from '../view-mode-switch/view-mode-switch.component';

@Component({
  selector: 'ds-map-mode-switch',
  templateUrl: './map-mode-switch.component.html',
  standalone: true,
  imports: [RouterLink, TranslateModule, BrowserOnlyPipe, NgbTooltipModule],
})
export class MapModeSwitchComponent extends ViewModeSwitchComponent implements OnInit {

  mapModeList: ViewMode[] = [];

  ngOnInit() {
    super.ngOnInit();
    this.viewModeList = [];
    if (environment.geospatialMapViewer.enableSearchViewMode) {
      this.viewModeList.push(ViewMode.GeospatialMap);
    }
    if (environment.timelineViewer.enableSearchViewMode) {
      this.viewModeList.push(ViewMode.Timeline);
    }

    this.sub = this.searchService.getMapModes().subscribe((viewModes: ViewMode[]) => {
      this.mapModeList = viewModes;
    });
  }

  toggleMapMode(viewMode: ViewMode) {
    this.searchService.toggleMapMode(viewMode, this.getSearchLinkParts());
  }


}
