import { AsyncPipe } from '@angular/common';
import {
  ChangeDetectionStrategy, ChangeDetectorRef,
  Component,
  inject,
  Input,
  OnInit,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { InfiniteScrollModule } from 'ngx-infinite-scroll';
import { BehaviorSubject, of, switchMap } from 'rxjs';
import {
  catchError,
  map,
  take,
  tap,
} from 'rxjs/operators';
import { DSpaceObject } from 'src/app/core/shared/dspace-object.model';

import { DSONameService } from '../../../core/breadcrumbs/dso-name.service';
import { SearchManager } from '../../../core/browse/search-manager';
import {
  getFirstCompletedRemoteData,
  getPaginatedListPayload,
  getRemoteDataPayload,
} from '../../../core/shared/operators';
import { DsSelectComponent } from '../../../shared/ds-select/ds-select.component';
import { PaginationComponentOptions } from '../../../shared/pagination/pagination-component-options.model';
import { PaginatedSearchOptions } from '../../../shared/search/models/paginated-search-options.model';
import { ItemTemplateDataService } from "../../../core/data/item-template-data.service";
import { RouteService } from "../../../core/services/route.service";
import {
  MetadataPatchOperationService
} from "../../../core/data/object-updates/patch-operation-service/metadata-patch-operation.service";
import {
  MetadataPatchAddOperation
} from "../../../core/data/object-updates/patch-operation-service/operations/metadata/metadata-patch-add-operation.model";
import { Metadata } from "../../../core/shared/metadata.utils";
import { MetadataValue } from "../../../core/shared/metadata.models";
import { ItemDataService } from "../../../core/data/item-data.service";
import { ActivatedRoute } from "@angular/router";
import { Item } from "../../../core/shared/item.model";
import { NotificationsService } from "../../../shared/notifications/notifications.service";
import { BtnDisabledDirective } from "../../../shared/btn-disabled.directive";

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

  stories: DSpaceObject[] = [];
  stories$: BehaviorSubject<DSpaceObject[]> = new BehaviorSubject([]);
  paginatedSearchOptions: PaginatedSearchOptions;
  pageOptions: PaginationComponentOptions;
  isSelectionOpen = false;
  isLoading = false;
  isAddingCanvas = false;

  private _isLastPage = false;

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
    if (this.isLoading || this._isLastPage) {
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
        this._isLastPage = response.pageInfo.currentPage >= response.pageInfo.totalPages;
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
      if (!this.isLoading && !this._isLastPage) {
        this.pageOptions.currentPage++;
        this.loadStories();
      }
    }
  }

  addCanvasToStory(story: DSpaceObject) {
    this.isAddingCanvas = true;
    this.activatedRoute.queryParams.pipe(
      switchMap((params) => {
        const canvasId = params['canvasId'];
        const canvasMetadata = Object.assign(new MetadataValue(), {
          value: this.dsoNameService.getName(this.object),
          authority: canvasId
        })
        const patchOperation: MetadataPatchAddOperation = Object.assign(new MetadataPatchAddOperation('iiif.canvas.id', canvasMetadata))
        return this.itemDataService.patch(story as Item, [patchOperation.toOperation()])
      }),
      getFirstCompletedRemoteData(),
      take(1),
    ).subscribe((rd) => {
      if (rd.hasSucceeded) {
        this.notificationService.success(
          null,
          this.translateService.get('iiid.canvas.add.to.story.success', {storyName: this.dsoNameService.getName(story)})
        );

      } else {
        this.notificationService.error(
          null,
          this.translateService.get('iiid.canvas.add.to.story.error')
        );
      }
      this.isAddingCanvas = false;
      this.changeDetectorRef.detectChanges();
    })
  }
}
