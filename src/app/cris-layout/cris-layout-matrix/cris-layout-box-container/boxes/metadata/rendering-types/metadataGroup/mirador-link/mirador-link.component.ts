/**
 * The contents of this file are subject to the license and copyright
 * detailed in the LICENSE and NOTICE files at the root of the source
 * tree and available online at
 *
 * http://www.dspace.org/license/
 */
import {
  Component,
  Inject,
  OnInit,
} from '@angular/core';
import { Router } from '@angular/router';
import {
  TranslateModule,
  TranslateService,
} from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';

import { ItemDataService } from '../../../../../../../../core/data/item-data.service';
import {
  LayoutField,
  LayoutFieldType,
} from '../../../../../../../../core/layout/models/box.model';
import { Item } from '../../../../../../../../core/shared/item.model';
import { MetadataValue } from '../../../../../../../../core/shared/metadata.models';
import { Metadata } from '../../../../../../../../core/shared/metadata.utils';
import { getFirstSucceededRemoteDataPayload } from '../../../../../../../../core/shared/operators';
import { getItemViewerPath } from '../../../../../../../../item-page/item-page-routing-paths';
import {
  hasValue,
  isNotEmpty,
} from '../../../../../../../../shared/empty.util';
import { LoadMoreService } from '../../../../../../../services/load-more.service';
import { MetadataRenderComponent } from '../../../row/metadata-container/metadata-render/metadata-render.component';
import { MetadataGroupComponent } from '../metadata-group.component';

/**
 * Represents a single link entry rendered by the MIRADOR_LINK component
 */
export interface MiradorEntry {
  metadataValue: MetadataValue,
  element: LayoutField
}

/**
 * This component renders the MIRADOR_LINK metadata group field.
 * It extends MetadataGroupComponent and handles a METADATAGROUP containing glam.item metadata,
 * displaying them as links that open the IIIF viewer (Mirador) with the canvas ID from the authority.
 *
 * glam.item: authority = item UUID (target item), value = item title
 * glam.bitstream: authority = bitstream UUID (canvas ID), value = bitstream title
 *
 * The openMiradorViewer method validates the authority is a valid UUID,
 * fetches the target item, and navigates to the IIIF viewer with the canvas ID.
 */
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'ds-mirador-link',
  templateUrl: './mirador-link.component.html',
  styleUrls: ['./mirador-link.component.scss'],
  standalone: true,
  imports: [TranslateModule, MetadataRenderComponent],
})
export class MiradorLinkComponent extends MetadataGroupComponent implements OnInit {


  entries: MiradorEntry[];

  /**
   * The prefix used for box field label's i18n key
   */
  readonly fieldI18nPrefix = 'layout.field.label';

  constructor(
    @Inject('fieldProvider') public fieldProvider: LayoutField,
    @Inject('itemProvider') public itemProvider: Item,
    @Inject('renderingSubTypeProvider') public renderingSubTypeProvider: string,
    @Inject('tabNameProvider') public tabNameProvider: string,
    protected itemService: ItemDataService,
    protected router: Router,
    protected translateService: TranslateService,
    protected loadMoreService: LoadMoreService,
  ) {
    super(fieldProvider, itemProvider, renderingSubTypeProvider, tabNameProvider, translateService, loadMoreService);
  }

  ngOnInit(): void {
    if (this.field.fieldType !== LayoutFieldType.METADATAGROUP.toString()
      || !hasValue(this.field.metadataGroup)
      || !hasValue(this.field.metadataGroup.elements)) {
      return;
    }

    this.entries = this.field.metadataGroup.elements.map((element: LayoutField) => {
      const metadataList = this.item.findMetadataSortedByPlace(element.metadata);
      if (isNotEmpty(metadataList)) {
        return metadataList.map(metadataValue => ({ element, metadataValue } as MiradorEntry));
      }
      return [];
    }).reduce((prev, current) => prev.concat(current));
  }

  async openMiradorViewer(metadataValue: MetadataValue) {
    const metadatagroup = this.item.firstMetadata(this.fieldProvider.metadata);
    if (Metadata.hasValidAuthority(metadatagroup?.authority)) {
      const item =
        await firstValueFrom(
          this.itemService.findByIdWithProjections(metadatagroup?.authority, ['preventMetadataSecurity'], true, false).pipe(
            getFirstSucceededRemoteDataPayload(),
          ),
        );
      if (!hasValue(item)) {
        console.error('openMiradorViewer: item not found for authority', metadatagroup?.authority);
        return;
      }
      await this.router.navigate([getItemViewerPath(item, 'iiif')], { queryParams: { canvasId: metadataValue.authority } });
    }
  }

}
