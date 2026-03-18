import { NO_ERRORS_SCHEMA } from '@angular/core';
import {
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import {
  TranslateModule,
  TranslateService,
} from '@ngx-translate/core';
import { of as observableOf } from 'rxjs';

import { AuthorizationDataService } from '../../../../../../../../../../../core/data/feature-authorization/authorization-data.service';
import { FeatureID } from '../../../../../../../../../../../core/data/feature-authorization/feature-id';
import { buildPaginatedList } from '../../../../../../../../../../../core/data/paginated-list.model';
import { Bitstream } from '../../../../../../../../../../../core/shared/bitstream.model';
import { Item } from '../../../../../../../../../../../core/shared/item.model';
import { MetadataValue } from '../../../../../../../../../../../core/shared/metadata.models';
import { PageInfo } from '../../../../../../../../../../../core/shared/page-info.model';
import { createRelationshipsObservable } from '../../../../../../../../../../../item-page/simple/item-types/shared/item.component.spec';
import { MockBitstream1 } from '../../../../../../../../../../../shared/mocks/item.mock';
import { NotificationsService } from '../../../../../../../../../../../shared/notifications/notifications.service';
import { createSuccessfulRemoteDataObject$ } from '../../../../../../../../../../../shared/remote-data.utils';
import { AuthorizationDataServiceStub } from '../../../../../../../../../../../shared/testing/authorization-service.stub';
import { NotificationsServiceStub } from '../../../../../../../../../../../shared/testing/notifications-service.stub';
import { IIIFToolbarComponent } from './iiif-toolbar.component';

describe('IiifToolbarComponent', () => {
  let component: IIIFToolbarComponent;
  let fixture: ComponentFixture<IIIFToolbarComponent>;

  let translateService: TranslateService;
  let authorizationService: AuthorizationDataService;

  const mockBitstream: Bitstream = MockBitstream1;

  const mockItem: Item = Object.assign(new Item(), {
    bundles: createSuccessfulRemoteDataObject$(buildPaginatedList(new PageInfo(), [])),
    metadata: {
      'publicationissue.issueNumber': [
        {
          language: 'en_US',
          value: '1234',
        },
      ],
      'creativework.datePublished': [
        {
          language: 'en_US',
          value: '2018',
        },
      ],
      'dc.description': [
        {
          language: 'en_US',
          value: 'desc',
        },
      ],
      'creativework.keywords': [
        {
          language: 'en_US',
          value: 'keyword',
        },
      ],
    },
    relationships: createRelationshipsObservable(),
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule.withRoutes([]), TranslateModule.forRoot(), IIIFToolbarComponent],
      providers: [
        { provide: NotificationsService, useValue: NotificationsServiceStub },
        { provide: AuthorizationDataService, useClass: AuthorizationDataServiceStub },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(IIIFToolbarComponent);
    component = fixture.componentInstance;
    component.item = mockItem;
    component.bitstream = mockBitstream;
    component.getObjectUrl = () => 'https://test-url.com';

    authorizationService = TestBed.inject(AuthorizationDataService);
    translateService = (component as any).translate;

    spyOn(authorizationService, 'isAuthorized').and.returnValue(observableOf(true));
    spyOn(translateService, 'get').and.returnValue(observableOf('translated-message'));

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should get canvasId from metadata', () => {
    component.bitstream = Object.assign(new Bitstream(), mockBitstream, {
      metadata: {
        'bitstream.iiif.canvasid': [
          Object.assign(new MetadataValue(), {
            language: null,
            value: 'testCanvasId',
            authority: 'someAuthority',
          }),
        ],
      },
    });
    const expectedQueryParams = {
      canvasId: 'testCanvasId',
    };
    component.ngOnInit();
    expect(component.queryParams).toEqual(expectedQueryParams);
  });

  it('should get canvasId from uuid', () => {
    const expectedQueryParams = {
      canvasId: mockBitstream.uuid,
    };
    component.ngOnInit();
    expect(component.queryParams).toEqual(expectedQueryParams);
  });

  it('should use CanView authorization feature for IIIF/Mirador functionality', () => {
    const objectUrl = 'https://test-url.com';
    component.getObjectUrl = () => objectUrl;

    component.ngOnInit();

    expect(authorizationService.isAuthorized).toHaveBeenCalledWith(FeatureID.CanView, objectUrl);
  });

  it('should not use CanDownload authorization feature', () => {
    component.ngOnInit();

    expect(authorizationService.isAuthorized).not.toHaveBeenCalledWith(
      FeatureID.CanDownload,
      jasmine.any(String),
    );
  });
});
