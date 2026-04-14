import {
  ChangeDetectorRef,
  Component,
} from '@angular/core';
import {
  fakeAsync,
  TestBed,
  tick,
} from '@angular/core/testing';
import {
  EMPTY,
  of,
} from 'rxjs';

import { SearchManager } from '../../core/browse/search-manager';
import { BitstreamDataService } from '../../core/data/bitstream-data.service';
import { buildPaginatedList } from '../../core/data/paginated-list.model';
import { BitstreamImagesService } from '../../core/services/bitstream-images.service';
import {
  NativeWindowRef,
  NativeWindowService,
} from '../../core/services/window.service';
import { Item } from '../../core/shared/item.model';
import { PageInfo } from '../../core/shared/page-info.model';
import {
  createFailedRemoteDataObject$,
  createSuccessfulRemoteDataObject$,
} from '../remote-data.utils';
import { SearchObjects } from '../search/models/search-objects.model';
import { SliderComponent } from './slider.component';

/** Minimal concrete subclass used only in tests */
@Component({ template: '', standalone: true })
class TestSliderComponent extends SliderComponent {}

const makeItem = (id: string): Item => {
  const item = new Item();
  (item as any).id = id;
  (item as any).uuid = id;
  return item;
};

const makeSearchObjects = (
  items: Item[],
  totalElements = items.length,
  totalPages = 1,
): SearchObjects<Item> => {
  const pageInfo = new PageInfo({
    elementsPerPage: items.length,
    totalElements,
    totalPages,
    currentPage: 1,
  });
  const searchResults = items.map((item) => ({ indexableObject: item } as any));
  const paginatedList = buildPaginatedList(pageInfo, searchResults);
  return Object.assign(new SearchObjects<Item>(), paginatedList);
};

describe('SliderComponent', () => {
  let component: TestSliderComponent;

  let searchManagerSpy: jasmine.SpyObj<SearchManager>;
  let bitstreamImagesServiceSpy: jasmine.SpyObj<BitstreamImagesService>;
  let bitstreamDataServiceSpy: jasmine.SpyObj<BitstreamDataService>;
  let cdrSpy: jasmine.SpyObj<ChangeDetectorRef>;

  const mockImageMap = new Map<string, string>([['item-1', 'http://example.com/img1.jpg']]);

  beforeEach(() => {
    searchManagerSpy = jasmine.createSpyObj('SearchManager', ['search']);
    bitstreamImagesServiceSpy = jasmine.createSpyObj('BitstreamImagesService', [
      'getItemToImageMap',
      'getPrimaryBitstreamInNonOriginalBundleItemToImageMap',
    ]);
    bitstreamDataServiceSpy = jasmine.createSpyObj('BitstreamDataService', ['findAllByItemAndBundleName']);
    cdrSpy = jasmine.createSpyObj('ChangeDetectorRef', ['detectChanges']);

    const defaultItems = [makeItem('item-1'), makeItem('item-2')];
    searchManagerSpy.search.and.returnValue(createSuccessfulRemoteDataObject$(makeSearchObjects(defaultItems, 2, 1)));
    bitstreamImagesServiceSpy.getItemToImageMap.and.returnValue(of(mockImageMap));
    bitstreamImagesServiceSpy.getPrimaryBitstreamInNonOriginalBundleItemToImageMap.and.returnValue(of(mockImageMap));

    TestBed.configureTestingModule({
      imports: [TestSliderComponent],
      providers: [
        { provide: BitstreamDataService, useValue: bitstreamDataServiceSpy },
        { provide: BitstreamImagesService, useValue: bitstreamImagesServiceSpy },
        { provide: ChangeDetectorRef, useValue: cdrSpy },
        { provide: SearchManager, useValue: searchManagerSpy },
        { provide: NativeWindowService, useValue: {} },
        { provide: NativeWindowRef, useValue: {} },
      ],
    });

    const fixture = TestBed.createComponent(TestSliderComponent);
    component = fixture.componentInstance;
    component.discoveryConfiguration = 'test-config';
  });

  describe('ngOnInit', () => {
    it('should set isBrowser to true in browser platform', () => {
      component.ngOnInit();
      expect(component.isBrowser).toBeTrue();
    });

    it('should set initLoading$ to false after items are loaded', fakeAsync(() => {
      component.ngOnInit();
      tick();
      expect(component.initLoading$.getValue()).toBeFalse();
    }));

    it('should set itemsImagesLoading$ to false after images are loaded', fakeAsync(() => {
      component.ngOnInit();
      tick();
      expect(component.itemsImagesLoading$.getValue()).toBeFalse();
    }));

    it('should populate itemList with items from the search result', fakeAsync(() => {
      component.ngOnInit();
      tick();
      expect(component.itemList.length).toBe(2);
    }));

    it('should update totalItems and totalPages', fakeAsync(() => {
      component.ngOnInit();
      tick();
      expect(component.totalItems).toBe(2);
      expect(component.totalPages).toBe(1);
    }));

    it('should emit itemsUpdated with the loaded items', fakeAsync(() => {
      spyOn(component.itemsUpdated, 'emit');
      component.ngOnInit();
      tick();
      expect(component.itemsUpdated.emit).toHaveBeenCalledWith(component.itemList);
    }));

    it('should update itemToImageHrefMap$ with the image map', fakeAsync(() => {
      component.ngOnInit();
      tick();
      expect(component.itemToImageHrefMap$.getValue().get('item-1')).toBe('http://example.com/img1.jpg');
    }));

    it('should call getItemToImageMap when bundle is not set', fakeAsync(() => {
      component.bundle = undefined;
      component.ngOnInit();
      tick();
      expect(bitstreamImagesServiceSpy.getItemToImageMap).toHaveBeenCalled();
    }));

    it('should call getItemToImageMap when bundle is ORIGINAL', fakeAsync(() => {
      component.bundle = 'ORIGINAL';
      component.ngOnInit();
      tick();
      expect(bitstreamImagesServiceSpy.getItemToImageMap).toHaveBeenCalled();
    }));

    it('should call getPrimaryBitstreamInNonOriginalBundleItemToImageMap when a non-ORIGINAL bundle is set', fakeAsync(() => {
      component.bundle = 'THUMBNAIL';
      component.ngOnInit();
      tick();
      expect(bitstreamImagesServiceSpy.getPrimaryBitstreamInNonOriginalBundleItemToImageMap).toHaveBeenCalled();
    }));

    it('should set hasMoreToLoad to false when all items fit in one page', fakeAsync(() => {
      component.ngOnInit();
      tick();
      expect(component.hasMoreToLoad).toBeFalse();
    }));

    it('should set hasMoreToLoad to true when there are more items than loaded', fakeAsync(() => {
      const items = [makeItem('item-1'), makeItem('item-2')];
      searchManagerSpy.search.and.returnValue(createSuccessfulRemoteDataObject$(makeSearchObjects(items, 10, 3)));
      component.ngOnInit();
      tick();
      expect(component.hasMoreToLoad).toBeTrue();
    }));

    it('should not update image map when search returns no results', fakeAsync(() => {
      searchManagerSpy.search.and.returnValue(EMPTY);
      component.ngOnInit();
      tick();
      expect(bitstreamImagesServiceSpy.getItemToImageMap).not.toHaveBeenCalled();
    }));
  });

  describe('previousPage', () => {
    it('should decrement currentPage when currentPage > 1', () => {
      component.currentPage = 3;
      component.previousPage();
      expect(component.currentPage).toBe(2);
    });

    it('should not decrement currentPage when currentPage is 1', () => {
      component.currentPage = 1;
      component.previousPage();
      expect(component.currentPage).toBe(1);
    });
  });

  describe('nextPage', () => {
    beforeEach(fakeAsync(() => {
      component.ngOnInit();
      tick();
    }));

    it('should not increment currentPage when already on the last page', () => {
      component.totalPages = 1;
      component.currentPage = 1;
      component.nextPage();
      expect(component.currentPage).toBe(1);
    });

    it('should increment currentPage without fetching when there is nothing more to load', () => {
      component.totalPages = 3;
      component.currentPage = 1;
      component.hasMoreToLoad = false;
      component.nextPage();
      expect(component.currentPage).toBe(2);
      // search should only have been called once during ngOnInit
      expect(searchManagerSpy.search).toHaveBeenCalledTimes(1);
    });

    it('should fetch more items and increment currentPage when hasMoreToLoad is true', fakeAsync(() => {
      component.totalPages = 3;
      component.currentPage = 1;
      component.hasMoreToLoad = true;
      component.nextPage();
      tick();
      expect(component.currentPage).toBe(2);
      // search called once during ngOnInit, once during nextPage
      expect(searchManagerSpy.search).toHaveBeenCalledTimes(2);
    }));
  });

  describe('changePage', () => {
    beforeEach(fakeAsync(() => {
      component.ngOnInit();
      tick();
    }));

    it('should simply set currentPage when moving to a page <= currentPage', () => {
      component.currentPage = 3;
      component.changePage(2);
      expect(component.currentPage).toBe(2);
      // search should only have been called once during ngOnInit
      expect(searchManagerSpy.search).toHaveBeenCalledTimes(1);
    });

    it('should set currentPage and fetch more items when moving forward and hasMoreToLoad', fakeAsync(() => {
      component.currentPage = 1;
      component.hasMoreToLoad = true;
      component.changePage(2);
      tick();
      expect(component.currentPage).toBe(2);
      expect(searchManagerSpy.search).toHaveBeenCalledTimes(2);
    }));

    it('should only update currentPage when moving forward but hasMoreToLoad is false', () => {
      component.currentPage = 1;
      component.hasMoreToLoad = false;
      component.changePage(2);
      expect(component.currentPage).toBe(2);
      expect(searchManagerSpy.search).toHaveBeenCalledTimes(1);
    });
  });

  describe('retrieveMoreItems', () => {
    beforeEach(fakeAsync(() => {
      component.ngOnInit();
      tick();
    }));

    it('should append new items to itemList', fakeAsync(() => {
      const extraItems = [makeItem('item-3'), makeItem('item-4')];
      searchManagerSpy.search.and.returnValue(createSuccessfulRemoteDataObject$(makeSearchObjects(extraItems, 4, 2)));
      const initialLength = component.itemList.length;
      component.retrieveMoreItems(2);
      tick();
      expect(component.itemList.length).toBe(initialLength + 2);
    }));

    it('should emit itemsUpdated after appending new items', fakeAsync(() => {
      const extraItems = [makeItem('item-3')];
      searchManagerSpy.search.and.returnValue(createSuccessfulRemoteDataObject$(makeSearchObjects(extraItems, 3, 2)));
      spyOn(component.itemsUpdated, 'emit');
      component.retrieveMoreItems(2);
      tick();
      expect(component.itemsUpdated.emit).toHaveBeenCalled();
    }));

    it('should update hasMoreToLoad correctly', fakeAsync(() => {
      // still has more items to load
      const extraItems = [makeItem('item-3')];
      searchManagerSpy.search.and.returnValue(createSuccessfulRemoteDataObject$(makeSearchObjects(extraItems, 10, 5)));
      component.retrieveMoreItems(2);
      tick();
      expect(component.hasMoreToLoad).toBeTrue();
    }));
  });

  describe('retrieveItems', () => {
    it('should call searchManager.search with correct pagination', fakeAsync(() => {
      component.discoveryConfiguration = 'my-config';
      component.numberOfItems = 5;
      component.retrieveItems(2).subscribe();
      tick();
      expect(searchManagerSpy.search).toHaveBeenCalled();
      const callArgs = searchManagerSpy.search.calls.mostRecent().args[0] as any;
      expect(callArgs.pagination.pageSize).toBe(5);
      expect(callArgs.pagination.currentPage).toBe(2);
    }));

    it('should return null when search fails', fakeAsync(() => {
      searchManagerSpy.search.and.returnValue(createFailedRemoteDataObject$('error'));
      let result: any;
      component.retrieveItems().subscribe((r) => (result = r));
      tick();
      expect(result).toBeNull();
    }));

    it('should use ASC sort direction when sortOrder is asc', fakeAsync(() => {
      component.sortOrder = 'asc';
      component.retrieveItems().subscribe();
      tick();
      const callArgs = searchManagerSpy.search.calls.mostRecent().args[0] as any;
      expect(callArgs.sort.direction).toBe('ASC');
    }));

    it('should use DESC sort direction when sortOrder is desc', fakeAsync(() => {
      component.sortOrder = 'desc';
      component.retrieveItems().subscribe();
      tick();
      const callArgs = searchManagerSpy.search.calls.mostRecent().args[0] as any;
      expect(callArgs.sort.direction).toBe('DESC');
    }));
  });
});

