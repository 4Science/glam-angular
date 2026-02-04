import { AsyncPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { TranslateModule } from '@ngx-translate/core';
import { InfiniteScrollModule } from 'ngx-infinite-scroll';
import { BehaviorSubject } from 'rxjs';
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

  private readonly discoveryConfig = 'storytellingConfig';
  protected readonly searchManager = inject(SearchManager);
  protected readonly dsoNameService = inject(DSONameService);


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
}
