import { AsyncPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  Input,
  OnInit,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { TranslateModule } from '@ngx-translate/core';
import { InfiniteScrollModule } from 'ngx-infinite-scroll';
import { BehaviorSubject, switchMap } from 'rxjs';
import {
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

  private _isLastPage = false;

  private readonly discoveryConfig = 'stories';
  protected readonly searchManager = inject(SearchManager);
  protected readonly dsoNameService = inject(DSONameService);
  protected readonly itemDataService = inject(ItemDataService);
  protected readonly activatedRoute = inject(ActivatedRoute);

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
    this.activatedRoute.queryParams.pipe(
      switchMap((params) => {
        const canvasId = params['canvasId'];
        console.log('caaa', canvasId)
        const canvasMetadata = Object.assign(new MetadataValue(), {
          value: this.dsoNameService.getName(this.object),
          authority: canvasId
        })
        const patchOperation: MetadataPatchAddOperation = Object.assign(new MetadataPatchAddOperation('iiif.canvas.id', canvasMetadata))
        return this.itemDataService.patch(story as Item, [patchOperation.toOperation()])
      }),
      take(1),
      getFirstCompletedRemoteData(),
    ).subscribe((rd) => {
      console.log('rd', rd);
    })
  }
}
