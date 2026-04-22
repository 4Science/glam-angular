import { PLATFORM_ID } from '@angular/core';
import {
  ComponentFixture,
  TestBed,
  waitForAsync,
} from '@angular/core/testing';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { of } from 'rxjs';

import { APP_CONFIG } from '../../../../config/app-config.interface';
import { SearchManager } from '../../../core/browse/search-manager';
import { buildPaginatedList } from '../../../core/data/paginated-list.model';
import { TopSectionTemplateType } from '../../../core/layout/models/section.model';
import { BitstreamImagesService } from '../../../core/services/bitstream-images.service';
import { Item } from '../../../core/shared/item.model';
import { PageInfo } from '../../../core/shared/page-info.model';
import { ItemSearchResult } from '../../object-collection/shared/item-search-result.model';
import { createSuccessfulRemoteDataObject } from '../../remote-data.utils';
import { PaginatedSearchOptions } from '../../search/models/paginated-search-options.model';
import { RouterStub } from '../../testing/router.stub';
import { SliderBrowseElementsComponent } from './slider-browse-elements.component';

describe('SliderBrowseElementsComponent', () => {
  let component: SliderBrowseElementsComponent;
  let fixture: ComponentFixture<SliderBrowseElementsComponent>;
  let bitstreamImagesService: jasmine.SpyObj<BitstreamImagesService>;

  const mockItem = Object.assign(new Item(), { uuid: 'test-uuid', bundles: of({}) });
  const mockSearchResult = Object.assign(new ItemSearchResult(), {
    hitHighlights: {},
    indexableObject: mockItem,
  });
  const mockResponse = createSuccessfulRemoteDataObject(buildPaginatedList(new PageInfo(), [mockSearchResult]));

  const mockSearchManager = {
    search: jasmine.createSpy('search').and.returnValue(of(mockResponse)),
  };

  const mockConfig = {
    browseBy: { showThumbnails: true, showMetrics: false },
  };

  beforeEach(waitForAsync(() => {
    bitstreamImagesService = jasmine.createSpyObj('BitstreamImagesService', ['getItemToImageMap']);
    bitstreamImagesService.getItemToImageMap.and.returnValue(of(new Map<string, string>()));

    TestBed.configureTestingModule({
      imports: [
        SliderBrowseElementsComponent,
        TranslateModule.forRoot({}),
      ],
      providers: [
        { provide: APP_CONFIG, useValue: mockConfig },
        { provide: SearchManager, useValue: mockSearchManager },
        { provide: Router, useValue: new RouterStub() },
        { provide: BitstreamImagesService, useValue: bitstreamImagesService },
        { provide: PLATFORM_ID, useValue: 'browser' },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SliderBrowseElementsComponent);
    component = fixture.componentInstance;
    component.topSection = {
      template: TopSectionTemplateType.SLIDER,
    } as any;
    component.paginatedSearchOptions = new PaginatedSearchOptions({});
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('bundle fallback', () => {
    it('should call getItemToImageMap with "ORIGINAL" when topSection.bundle is not set', (done) => {
      component.topSection = { template: TopSectionTemplateType.SLIDER } as any;
      fixture.detectChanges();

      component.itemToImageHrefMap$.subscribe(() => {
        expect(bitstreamImagesService.getItemToImageMap).toHaveBeenCalledWith(
          jasmine.any(Array),
          'ORIGINAL',
        );
        done();
      });
    });

    it('should call getItemToImageMap with the configured bundle when topSection.bundle is set', (done) => {
      component.topSection = { template: TopSectionTemplateType.SLIDER, bundle: 'BRANDED_PREVIEW' } as any;
      fixture.detectChanges();

      component.itemToImageHrefMap$.subscribe(() => {
        expect(bitstreamImagesService.getItemToImageMap).toHaveBeenCalledWith(
          jasmine.any(Array),
          'BRANDED_PREVIEW',
        );
        done();
      });
    });
  });
});

