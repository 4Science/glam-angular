import {
  ChangeDetectorRef,
  NO_ERRORS_SCHEMA,
} from '@angular/core';
import {
  ComponentFixture,
  TestBed,
  waitForAsync,
} from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { ViewMode } from 'src/app/core/shared/view-mode.model';

import { APP_CONFIG } from '../../../config/app-config.interface';
import { SearchManager } from '../../core/browse/search-manager';
import { buildPaginatedList } from '../../core/data/paginated-list.model';
import {
  LayoutModeEnum,
  TopSectionTemplateType,
} from '../../core/layout/models/section.model';
import { Item } from '../../core/shared/item.model';
import { PageInfo } from '../../core/shared/page-info.model';
import { ItemSearchResult } from '../object-collection/shared/item-search-result.model';
import { createSuccessfulRemoteDataObject } from '../remote-data.utils';
import { PaginatedSearchOptions } from '../search/models/paginated-search-options.model';
import { RouterStub } from '../testing/router.stub';
import { BrowseMostElementsComponent } from './browse-most-elements.component';
import { ThemedDefaultBrowseElementsComponent } from './default-browse-elements/themed-default-browse-elements.component';

describe('BrowseMostElementsComponent', () => {
  let component: BrowseMostElementsComponent;
  let fixture: ComponentFixture<BrowseMostElementsComponent>;

  const mockResultObject: ItemSearchResult = new ItemSearchResult();
  mockResultObject.hitHighlights = {};

  mockResultObject.indexableObject = Object.assign(new Item(), {
    bundles: of({}),
    metadata: {
      'dc.title': [
        {
          language: 'en_US',
          value: 'This is just another title',
        },
      ],
      'dc.type': [
        {
          language: null,
          value: 'Article',
        },
      ],
      'dc.contributor.author': [
        {
          language: 'en_US',
          value: 'Smith, Donald',
        },
      ],
      'dc.date.issued': [
        {
          language: null,
          value: '2015-06-26',
        },
      ],
    },
  });
  const mockResponse = createSuccessfulRemoteDataObject(buildPaginatedList(new PageInfo(), [mockResultObject]));

  const mockSearchService = {
    search: jasmine.createSpy('search').and.returnValue(of(mockResponse)), // Replace with your desired response
  };

  const mockConfig = {
    browseBy: {
      showThumbnails: true,
    },
  };

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [BrowseMostElementsComponent],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        { provide: APP_CONFIG, useValue: mockConfig },
        { provide: SearchManager, useValue: mockSearchService },
        { provide: Router, useValue: new RouterStub() },
        ChangeDetectorRef,
      ],
    }).overrideComponent(BrowseMostElementsComponent, { remove: { imports: [ThemedDefaultBrowseElementsComponent] } })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BrowseMostElementsComponent);
    component = fixture.componentInstance;
    component.topSection = {
      template: TopSectionTemplateType.DEFAULT,
    } as any;
    fixture.detectChanges();
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('when the templateType is DEFAULT', () => {
    beforeEach(() => {
      component.topSection = {
        template: TopSectionTemplateType.DEFAULT,
      } as any;
      fixture.detectChanges();
    });

    it('should display ds-themed-default-browse-elements', () => {
      const defaultElement = fixture.debugElement.query(By.css('ds-default-browse-elements'));
      expect(defaultElement).toBeTruthy();
    });

    it('should not display ds-themed-images-browse-elements', () => {
      const imageElement = fixture.debugElement.query(By.css('ds-images-browse-elements'));
      expect(imageElement).toBeNull();
    });
  });

  describe('when the templateType is not recognized', () => {
    beforeEach(() => {
      component.topSection = {
        template: 'not recognized' as any,
      } as any;
      fixture.detectChanges();
    });

    it('should display ds-themed-default-browse-elements', () => {
      const defaultElement = fixture.debugElement.query(By.css('ds-default-browse-elements'));
      expect(defaultElement).toBeTruthy();
    });
  });

  describe('ngOnChanges', () => {
    const mockPaginatedSearchOptions: PaginatedSearchOptions = {
      configuration: 'test-configuration',
    } as PaginatedSearchOptions;

    beforeEach(() => {
      component.paginatedSearchOptions = mockPaginatedSearchOptions;
    });

    it('should set query params and call detectChanges', () => {
      const cdrSpy = spyOn(
        (component as any).changeDetectorRef,
        'detectChanges',
      );

      component.topSection = {
        defaultLayoutMode: LayoutModeEnum.LIST,
      } as any;

      component.ngOnChanges();

      expect(component.searchQueryParams).toEqual({
        configuration: 'test-configuration',
        view: ViewMode.ListElement,
      });

      expect(cdrSpy).toHaveBeenCalled();
    });

    it('should set GridElement view when defaultLayoutMode is not LIST', () => {
      component.topSection = {
        defaultLayoutMode: LayoutModeEnum.CARD,
      } as any;

      component.ngOnChanges();

      expect(component.searchQueryParams?.view).toBe(ViewMode.GridElement);
    });
  });

});
