import {
  Component,
  OnInit,
} from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

import {
  getAnnonaManifestUrl,
  getAnnonaViewerUrl,
} from '../../../../../../../item-page/annona-viewer/annona.utils';
import { ComcolPageHeaderComponent } from '../../../../../../../shared/comcol/comcol-page-header/comcol-page-header.component';
import { RenderingTypeValueModelComponent } from '../rendering-type-value.model';

/**
 * This component renders the heading metadata fields
 */
@Component({
  selector: 'ds-heading-row',
  templateUrl: './heading.component.html',
  styleUrls: ['./heading.component.scss'],
  standalone: true,
  imports: [ComcolPageHeaderComponent, TranslateModule],
})
export class HeadingComponent extends RenderingTypeValueModelComponent implements OnInit {
  storyViewerLink: string;
  readonly storyEntityType: string = 'Story';

  ngOnInit() {
    if (this.storyEntityType === this.item?.entityType) {
      this.storyViewerLink = getAnnonaViewerUrl(getAnnonaManifestUrl(this.item.id), null, true);
    }
  }
}
