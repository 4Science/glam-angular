import { Location } from '@angular/common';
import {
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { of } from 'rxjs';

import { APP_CONFIG } from '../../../../config/app-config.interface';
import { environment } from '../../../../environments/environment';
import { DSONameService } from '../../../core/breadcrumbs/dso-name.service';
import { SearchManager } from '../../../core/browse/search-manager';
import { BitstreamDataService } from '../../../core/data/bitstream-data.service';
import { ItemDataService } from '../../../core/data/item-data.service';
import { Bitstream } from '../../../core/shared/bitstream.model';
import { MetadataValue } from '../../../core/shared/metadata.models';
import { NotificationsService } from '../../../shared/notifications/notifications.service';
import {
  createFailedRemoteDataObject$,
  createSuccessfulRemoteDataObject$,
} from '../../../shared/remote-data.utils';
import { createPaginatedList } from '../../../shared/testing/utils.test';
import { AddToStoryButtonComponent } from './add-to-story-button.component';

describe('AddToStoryButtonComponent', () => {
  let component: AddToStoryButtonComponent;
  let fixture: ComponentFixture<AddToStoryButtonComponent>;

  let searchManagerSpy: jasmine.SpyObj<SearchManager>;
  let dsoNameServiceSpy: jasmine.SpyObj<DSONameService>;
  let itemDataServiceSpy: jasmine.SpyObj<ItemDataService>;
  let notificationsSpy: jasmine.SpyObj<NotificationsService>;
  let locationSpy: jasmine.SpyObj<Location>;

  const mockStory = {
    uuid: 'story-1',
    allMetadataValues: jasmine.createSpy().and.returnValue([]),
  } as any;


  const mockObject = {
    uuid: 'canvas-1',
    firstMetadataValue: jasmine.createSpy().and.returnValue([]),
  } as any;

  const mockSearchResponse = {
    pageInfo: {
      currentPage: 1,
      totalPages: 2,
    },
  };

  const mockRemoteData = {
    hasSucceeded: true,
    payload: {
      page: mockSearchResponse,
    },
  };

  const mockBitstreamDataService = {
    findById() {
      return createSuccessfulRemoteDataObject$(createPaginatedList([new Bitstream()]));
    },
  };

  beforeEach(async () => {
    searchManagerSpy = jasmine.createSpyObj('SearchManager', ['search']);
    dsoNameServiceSpy = jasmine.createSpyObj('DSONameService', ['getName']);
    itemDataServiceSpy = jasmine.createSpyObj('ItemDataService', ['patch']);
    notificationsSpy = jasmine.createSpyObj('NotificationsService', ['success', 'error', 'warning']);
    locationSpy = jasmine.createSpyObj('Location', ['path']);

    searchManagerSpy.search.and.returnValue(of({} as any));
    locationSpy.path.and.returnValue('/items/test-item?canvasId=canvas-123');

    await TestBed.configureTestingModule({
      imports: [
        AddToStoryButtonComponent,
        TranslateModule.forRoot({}),
      ],
      providers: [
        { provide: SearchManager, useValue: searchManagerSpy },
        { provide: DSONameService, useValue: dsoNameServiceSpy },
        { provide: ItemDataService, useValue: itemDataServiceSpy },
        { provide: NotificationsService, useValue: notificationsSpy },
        { provide: BitstreamDataService, useValue: mockBitstreamDataService },
        { provide: APP_CONFIG, useValue: environment },
        { provide: Location, useValue: locationSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AddToStoryButtonComponent);
    component = fixture.componentInstance;
    component.object = mockObject;

    dsoNameServiceSpy.getName.and.returnValue('Test Name');

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load stories on init', () => {
    searchManagerSpy.search.and.returnValue(of({
      ...mockRemoteData,
      payload: {
        ...mockRemoteData.payload,
        page: mockSearchResponse,
      },
    } as any));

    component.ngOnInit();

    expect(searchManagerSpy.search).toHaveBeenCalled();
  });

  it('should NOT load if already loading', () => {
    component.isLoading = true;
    fixture.detectChanges();
    searchManagerSpy.search.calls.reset();

    component.loadStories();

    expect(searchManagerSpy.search).not.toHaveBeenCalled();
  });

  it('should increment page on scroll bottom', () => {
    spyOn(component, 'loadStories');

    component.isLoading = false;
    (component as any)._isLastPage = false;
    fixture.detectChanges();


    const event = {
      target: {
        scrollTop: 100,
        clientHeight: 100,
        scrollHeight: 200,
      },
    };

    component.onScroll(event);

    expect(component.pageOptions.currentPage).toBe(2);
    expect(component.loadStories).toHaveBeenCalled();
  });

  it('should add canvas successfully', () => {
    mockStory.allMetadataValues.and.returnValue([]);
    itemDataServiceSpy.patch.and.returnValue(createSuccessfulRemoteDataObject$(mockStory));
    fixture.detectChanges();

    component.addCanvasToStory(mockStory);

    expect(itemDataServiceSpy.patch).toHaveBeenCalled();
    expect(notificationsSpy.success).toHaveBeenCalled();
  });

  it('should handle patch failure', () => {
    mockStory.allMetadataValues.and.returnValue([]);
    itemDataServiceSpy.patch.and.returnValue(createFailedRemoteDataObject$('error'));
    fixture.detectChanges();

    component.addCanvasToStory(mockStory);

    expect(notificationsSpy.error).toHaveBeenCalled();
  });

  it('should toggle selection', () => {
    component.isSelectionOpen = false;

    component.toggleSelection();

    expect(component.isSelectionOpen).toBeTrue();
  });

  it('should NOT add canvas if already present in metadata', () => {
    const metadata = new MetadataValue();
    metadata.value = 'canvas-123';
    mockStory.allMetadataValues.and.returnValue(['canvas-123']);

    component.addCanvasToStory(mockStory);

    expect(itemDataServiceSpy.patch).not.toHaveBeenCalled();
    expect(notificationsSpy.warning).toHaveBeenCalled();
  });

  it('should NOT add canvas if already added locally', () => {
    mockStory.allMetadataValues.and.returnValue([]);

    (component as any).alreadyAddedCanvasIds = ['canvas-123'];

    component.addCanvasToStory(mockStory);

    expect(itemDataServiceSpy.patch).not.toHaveBeenCalled();
    expect(notificationsSpy.warning).toHaveBeenCalled();
  });


});
