import {
  Component,
  Inject,
} from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { CrisLayoutBox } from '../../../../../core/layout/models/box.model';
import { Item } from '../../../../../core/shared/item.model';
import { AnnonaViewerComponent } from '../../../../../item-page/annona-viewer/annona-viewer.component';
import { CrisLayoutBoxModelComponent } from '../../../../models/cris-layout-box-component.model';

@Component({
  selector: 'ds-cris-layout-annona-viewer-box',
  templateUrl: './cris-layout-annona-viewer-box.component.html',
  standalone: true,
  imports: [AnnonaViewerComponent],
})
export class CrisLayoutAnnonaViewerBoxComponent extends CrisLayoutBoxModelComponent {

  constructor(
    protected translateService: TranslateService,
    @Inject('boxProvider') public boxProvider: CrisLayoutBox,
    @Inject('itemProvider') public itemProvider: Item,
  ) {
    super(translateService, boxProvider, itemProvider);
  }

}
