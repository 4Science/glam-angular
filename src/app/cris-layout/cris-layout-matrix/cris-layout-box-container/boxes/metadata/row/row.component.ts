import {
  NgFor,
  UpperCasePipe,
} from '@angular/common';
import {
  Component,
  Input,
  OnInit,
} from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

import {
  CrisLayoutBox,
  LayoutField,
  MetadataBoxCell,
  MetadataBoxRow,
} from '../../../../../../core/layout/models/box.model';
import { Item } from '../../../../../../core/shared/item.model';
import {
  getAnnonaManifestUrl,
  getAnnonaViewerUrl,
} from '../../../../../../item-page/annona-viewer/annona.utils';
import { MetadataContainerComponent } from './metadata-container/metadata-container.component';

/**
 * This component renders the rows of metadata boxes
 */
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: '[ds-row]',
  templateUrl: './row.component.html',
  styleUrls: ['./row.component.scss'],
  standalone: true,
  imports: [NgFor, MetadataContainerComponent, TranslateModule, UpperCasePipe],
})
export class RowComponent implements OnInit {

  /**
   * Current DSpace Item
   */
  @Input() item: Item;
  /**
   * Current layout box
   */
  @Input() box: CrisLayoutBox;
  /**
   * Current row configuration
   */
  @Input() row: MetadataBoxRow;

  storyViewerLink: string;
  readonly storyEntityType: string = 'Story';

  ngOnInit() {
    if (this.storyEntityType === this.item?.entityType) {
      this.storyViewerLink = getAnnonaViewerUrl(getAnnonaManifestUrl(this.item.id), null, true);
    }
  }

  trackUpdate(index, field: LayoutField) {
    return field && field.metadata;
  }

  trackCellUpdate(index, cell: MetadataBoxCell) {
    return cell && cell.fields;
  }

}
