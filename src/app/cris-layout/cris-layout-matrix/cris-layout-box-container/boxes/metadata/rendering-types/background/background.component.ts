import {
  Component,
  ComponentRef,
  Inject,
  OnInit,
  ViewContainerRef,
} from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import {
  map,
  take,
} from 'rxjs/operators';

import { BitstreamDataService } from '../../../../../../../core/data/bitstream-data.service';
import { FindListOptions } from '../../../../../../../core/data/find-list-options.model';
import { PaginatedList } from '../../../../../../../core/data/paginated-list.model';
import { LayoutField } from '../../../../../../../core/layout/models/box.model';
import { Bitstream } from '../../../../../../../core/shared/bitstream.model';
import { Item } from '../../../../../../../core/shared/item.model';
import { StorytellingOverlayComponent } from '../../../../../../../shared/storytelling-overlay/storytelling-overlay.component';
import { BitstreamRenderingModelComponent } from '../bitstream-rendering-model';


@Component({
  selector: 'ds-background',
  templateUrl: './background.component.html',
  styleUrls: ['./background.component.scss'],
  standalone: true,
})
/**
 * The component for displaying a background image from the primary bitstream.
 * The element that should display the background must have the bitstream-background-container class.
 */
export class BackgroundComponent extends BitstreamRenderingModelComponent implements OnInit {

  /**
   * Pagination configuration object
   */
  pageOptions: FindListOptions;

  constructor(
    @Inject('fieldProvider') public fieldProvider: LayoutField,
    @Inject('itemProvider') public itemProvider: Item,
    @Inject('renderingSubTypeProvider') public renderingSubTypeProvider: string,
    @Inject('tabNameProvider') public tabNameProvider: string,
    protected bitstreamDataService: BitstreamDataService,
    protected translateService: TranslateService,
    private viewContainerRef: ViewContainerRef,
  ) {
    super(fieldProvider, itemProvider, renderingSubTypeProvider, tabNameProvider, bitstreamDataService, translateService);
  }

  /**
  * On init download attachment
  */
  ngOnInit() {
    this.initPageOptions();
    this.retrieveBitstreams();
  }

  /**
   * Retrieve the bitstream to show
   */
  retrieveBitstreams(): void {
    this.getBitstreamsByItem(this.pageOptions).pipe(
      map((bitstreamList: PaginatedList<Bitstream>) => {
        return bitstreamList.page;
      }),
      take(1),
    ).subscribe((bitstreams: Bitstream[]) => {
      const element: HTMLElement = document.getElementsByClassName('bitstream-background-container')[0] as HTMLElement;
      if (element) {
        element.style.backgroundImage = `url(${bitstreams[0]?._links.content.href})`;
        element.style.backgroundSize = 'cover';
        element.style.backgroundRepeat = 'no-repeat';
        element.style.backgroundPositionY = bitstreams[0]?.firstMetadataValue('bitstream.cover-image.y-position') || 'center';
        element.style.minHeight = '350px';

        if (this.isStorytelling(element)) {
          this.addStorytellingOverlay(element);
        }
      }
    });
  }

  /**
   * Check if the component is in storytelling mode
   * @param element The background container element
   * @returns true if in storytelling mode
   */
  private isStorytelling(element: HTMLElement): boolean {
    if (element.classList.contains('story-image')) {
      return true;
    }
    return false;
  }

  /**
   * Add the storytelling overlay
   * @param element The background container element
   */
  private addStorytellingOverlay(element: HTMLElement): void {
    const componentRef: ComponentRef<StorytellingOverlayComponent> =
      this.viewContainerRef.createComponent(StorytellingOverlayComponent);

    componentRef.instance.item = this.item;
    componentRef.instance.borderRadius = false;
    componentRef.changeDetectorRef.detectChanges();

    element.style.position = 'relative';

    element.appendChild(componentRef.location.nativeElement);
  }

  /**
   * Init page option for one element only
   * @protected
   */
  protected initPageOptions(): void {
    this.pageOptions = Object.assign(new FindListOptions(), {
      elementsPerPage: 1,
      currentPage: 1,
    });
  }
}
