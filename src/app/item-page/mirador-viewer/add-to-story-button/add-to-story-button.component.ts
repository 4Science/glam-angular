import {
  AsyncPipe,
  Location,
} from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  Input,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import {
  TranslateModule,
  TranslateService,
} from '@ngx-translate/core';
import { InfiniteScrollDirective } from 'ngx-infinite-scroll';
import {
  BehaviorSubject,
  Subscription,
  switchMap,
} from 'rxjs';
import {
  map,
  take,
  tap,
} from 'rxjs/operators';
import { DSpaceObject } from 'src/app/core/shared/dspace-object.model';

import { APP_CONFIG } from '../../../../config/app-config.interface';
import { DSONameService } from '../../../core/breadcrumbs/dso-name.service';
import { SearchManager } from '../../../core/browse/search-manager';
import { BitstreamDataService } from '../../../core/data/bitstream-data.service';
import { ItemDataService } from '../../../core/data/item-data.service';
import { MetadataPatchAddOperation } from '../../../core/data/object-updates/patch-operation-service/operations/metadata/metadata-patch-add-operation.model';
import { Item } from '../../../core/shared/item.model';
import { MetadataValue } from '../../../core/shared/metadata.models';
import {
  getFirstCompletedRemoteData,
  getPaginatedListPayload,
  getRemoteDataPayload,
} from '../../../core/shared/operators';
import { BtnDisabledDirective } from '../../../shared/btn-disabled.directive';
import { DsSelectComponent } from '../../../shared/ds-select/ds-select.component';
import { hasValue } from '../../../shared/empty.util';
import { NotificationsService } from '../../../shared/notifications/notifications.service';
import { PaginationComponentOptions } from '../../../shared/pagination/pagination-component-options.model';
import { PaginatedSearchOptions } from '../../../shared/search/models/paginated-search-options.model';
import { VarDirective } from '../../../shared/utils/var.directive';

@Component({
  selector: 'ds-add-to-story-button',
  styleUrls: ['./add-to-story-button.component.scss'],
  templateUrl: './add-to-story-button.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DsSelectComponent,
    NgbDropdownModule,
    FormsModule,
    InfiniteScrollDirective,
    TranslateModule,
    AsyncPipe,
    BtnDisabledDirective,
    VarDirective,
  ],
  standalone: true,
})

/**
 * Button component with infinite scroll dropdown, used to load stories and patch canvas information.
 */
export class AddToStoryButtonComponent implements OnInit, OnDestroy {

  /**
   * Subject to notify newly loaded stories
   */
  stories$: BehaviorSubject<DSpaceObject[]> = new BehaviorSubject([]);

  /**
   * Options for search request
   */
  paginatedSearchOptions: PaginatedSearchOptions;

  /**
   * Options for request pagination
   */
  pageOptions: PaginationComponentOptions;


  /**
   * Whether the dropdown is open
   */
  isSelectionOpen = false;

  /**
   * Whether the options are loading
   */
  isLoading = false;

  /**
   * Whether the canvas is currently being added to a story
   */
  isAddingCanvas = false;

  /**
   * Flag to see if we loaded the last page
   * @private
   */
  private isLastPage = false;

  /**
   * Local memory to see if canvas is already in the story.
   * We would need to reload the object otherwise.
   * @private
   */
  private alreadyAddedCanvasIds: string[] = [];

  /**
   * The canvas ID selected for the patch
   * @private
   */
  private currentlySelectedCanvasId: string;

  /**
   * The metadata where to store the canvas ID
   * @private
   */
  private canvasIdMetadata: string;

  /**
   * The metadata where to store the canvas name
   * @private
   */
  private canvasNameMetadata: string;

  /**
   * The metadata where to store the item name
   * @private
   */
  private relatedItemMetadata: string;

  /**
   * The discovery config to use to load the sories
   * @private
   */
  private readonly discoveryConfig = 'stories';

  /**
   * Subscription to detect canvasId changes
   * @private
   */
  private routeSub: Subscription;


  protected readonly searchManager = inject(SearchManager);
  protected readonly dsoNameService = inject(DSONameService);
  protected readonly itemDataService = inject(ItemDataService);
  protected readonly notificationService = inject(NotificationsService);
  protected readonly translateService = inject(TranslateService);
  protected readonly changeDetectorRef = inject(ChangeDetectorRef);
  protected readonly location = inject(Location);
  protected readonly bitstreamService = inject(BitstreamDataService);
  protected readonly appConfig = inject(APP_CONFIG);

  @Input() object: DSpaceObject;


  ngOnInit() {
    this.canvasIdMetadata = this.appConfig.storytelling.canvasIdMetadata;
    this.canvasNameMetadata = this.appConfig.storytelling.canvasNameMetadata;
    this.relatedItemMetadata = this.appConfig.storytelling.relatedItemMetadata;
    this.pageOptions = new PaginationComponentOptions();
    this.loadStories();
  }

  ngOnDestroy() {
    if (hasValue(this.routeSub)) {
      this.routeSub.unsubscribe();
    }
  }

  toggleSelection() {
    this.isSelectionOpen = !this.isSelectionOpen;
  }

  loadStories() {
    if (this.isLoading || this.isLastPage) {
      return;
    }

    this.isLoading = true;

    const options = new PaginatedSearchOptions({
      configuration: this.discoveryConfig,
      pagination: this.pageOptions,
      projection: 'default',
    });

    this.searchManager.search(options).pipe(
      getFirstCompletedRemoteData(),
      getRemoteDataPayload(),
      tap((response) => {
        this.isLastPage = response.pageInfo.currentPage >= response.pageInfo.totalPages;
      }),
      getPaginatedListPayload(),
      map(results => results.map(r => r.indexableObject)),
      take(1),
    ).subscribe(newStories => {
      this.stories$.next([...this.stories$.value, ...newStories]);
      this.isLoading = false;
    });
  }


  onScroll(event) {
    // offset to fix issues with zooming in or out in the browser
    const offset = 60;
    if (event.target.scrollTop + event.target.clientHeight + offset >= event.target.scrollHeight) {
      if (!this.isLoading && !this.isLastPage) {
        this.pageOptions = Object.assign(new PaginationComponentOptions(), this.pageOptions, {
          currentPage: (this.pageOptions.currentPage + 1),
        });
        this.loadStories();
      }
    }
  }

  addCanvasToStory(story: DSpaceObject) {
    this.isAddingCanvas = true;
    const path = this.location.path();
    const queryParamsIndex = path.indexOf('?');
    if (queryParamsIndex !== -1) {
      const queryString = path.substring(queryParamsIndex + 1);
      const params = new URLSearchParams(queryString);
      this.currentlySelectedCanvasId = params.get('canvasId');
    }
    const values = story.allMetadataValues(this.canvasIdMetadata);

    if (values.includes(this.currentlySelectedCanvasId) || this.alreadyAddedCanvasIds.includes(this.currentlySelectedCanvasId)) {
      this.notificationService.warning(
        null,
        this.translateService.get('iiif.canvas.add.to.story.warning'),
      );
      this.isAddingCanvas = false;
      return;
    }

    const bitstream$ = this.bitstreamService.findById(this.currentlySelectedCanvasId);

    const canvasIdMetadata = Object.assign(new MetadataValue(), {
      value: this.currentlySelectedCanvasId,
    });
    const relatedItemMetadata = Object.assign(new MetadataValue(), {
      value: this.dsoNameService.getName(this.object),
      authority: this.object.uuid,
    });
    const patchOperations: MetadataPatchAddOperation[] = [
      Object.assign(new MetadataPatchAddOperation(this.canvasIdMetadata, canvasIdMetadata)),
      Object.assign(new MetadataPatchAddOperation(this.relatedItemMetadata, relatedItemMetadata)),
    ];

    bitstream$.pipe(
      getFirstCompletedRemoteData(),
      getRemoteDataPayload(),
      switchMap((bitstream) => {
        const bitstreamNameMetadata = Object.assign(new MetadataValue(), {
          value: this.dsoNameService.getName(bitstream),
        });
        patchOperations.push(
          Object.assign(new MetadataPatchAddOperation(this.canvasNameMetadata, bitstreamNameMetadata)),
        );
        return this.itemDataService.patch(story as Item, patchOperations.map(op => op.toOperation()))
          .pipe(getFirstCompletedRemoteData());
      }),
      take(1),
    ).subscribe((rd) => {
      if (rd.hasSucceeded) {
        this.notificationService.success(
          null,
          this.translateService.get('iiif.canvas.add.to.story.success', { storyName: this.dsoNameService.getName(story) }),
        );
        this.alreadyAddedCanvasIds.push(this.currentlySelectedCanvasId);
      } else {
        this.notificationService.error(
          null,
          this.translateService.get('iiif.canvas.add.to.story.error'),
        );
      }
      this.currentlySelectedCanvasId = null;
      this.isAddingCanvas = false;
      this.changeDetectorRef.detectChanges();
    });
  }
}
