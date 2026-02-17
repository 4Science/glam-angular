import { AsyncPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  Input,
  OnInit,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import {
  TranslateModule,
  TranslateService,
} from '@ngx-translate/core';
import { InfiniteScrollModule } from 'ngx-infinite-scroll';
import {
  BehaviorSubject,
  of,
  switchMap,
} from 'rxjs';
import {
  map,
  take,
  tap,
} from 'rxjs/operators';
import { DSpaceObject } from 'src/app/core/shared/dspace-object.model';

import { DSONameService } from '../../../core/breadcrumbs/dso-name.service';
import { SearchManager } from '../../../core/browse/search-manager';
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
import { NotificationsService } from '../../../shared/notifications/notifications.service';
import { PaginationComponentOptions } from '../../../shared/pagination/pagination-component-options.model';
import { PaginatedSearchOptions } from '../../../shared/search/models/paginated-search-options.model';

@Component({
  selector: 'ds-add-to-story-button',
  styleUrls: ['./add-to-story-button.component.scss'],
  templateUrl: './add-to-story-button.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DsSelectComponent,
    NgbDropdownModule,
    FormsModule,
    InfiniteScrollModule,
    TranslateModule,
    AsyncPipe,
    BtnDisabledDirective,
  ],
  standalone: true,
})
export class AddToStoryButtonComponent implements OnInit{

  /**
   * Variable to store all stories already loaded in the dropdown
   */
  stories: DSpaceObject[] = [];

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
   * The discovery config to use to load the sories
   * @private
   */
  private readonly discoveryConfig = 'stories';

  protected readonly searchManager = inject(SearchManager);
  protected readonly dsoNameService = inject(DSONameService);
  protected readonly itemDataService = inject(ItemDataService);
  protected readonly activatedRoute = inject(ActivatedRoute);
  protected readonly notificationService = inject(NotificationsService);
  protected readonly translateService = inject(TranslateService);
  protected readonly changeDetectorRef = inject(ChangeDetectorRef);

  @Input() object: DSpaceObject;


  ngOnInit() {
    this.pageOptions = new PaginationComponentOptions();
    this.loadStories();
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
      this.stories$.next([...this.stories, ...newStories]);
      this.isLoading = false;
    });
  }


  onScroll(event) {
    if (event.target.scrollTop + event.target.clientHeight >= event.target.scrollHeight) {
      if (!this.isLoading && !this.isLastPage) {
        this.pageOptions.currentPage++;
        this.loadStories();
      }
    }
  }

  addCanvasToStory(story: DSpaceObject) {
    this.isAddingCanvas = true;
    this.activatedRoute.queryParams.pipe(
      switchMap((params) => {
        this.currentlySelectedCanvasId = params.canvasId;
        if (story.allMetadataValues('glam.bitstream').includes(this.currentlySelectedCanvasId) || this.alreadyAddedCanvasIds.includes(this.currentlySelectedCanvasId)) {
          this.notificationService.warning(
            null,
            this.translateService.get('iiif.canvas.add.to.story.warning'),
          );
          this.isAddingCanvas = false;
          return of(null);
        }
        const canvasMetadata = Object.assign(new MetadataValue(), {
          value: this.dsoNameService.getName(this.object),
          authority: this.currentlySelectedCanvasId,
        });
        const patchOperation: MetadataPatchAddOperation = Object.assign(new MetadataPatchAddOperation('glam.bitstream', canvasMetadata));
        return this.itemDataService.patch(story as Item, [patchOperation.toOperation()]);
      }),
      getFirstCompletedRemoteData(),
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
