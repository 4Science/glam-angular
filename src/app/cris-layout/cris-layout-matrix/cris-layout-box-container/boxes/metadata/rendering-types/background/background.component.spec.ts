import {
  ComponentFixture,
  TestBed,
  waitForAsync,
} from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { TranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';

import { RemoteDataBuildService } from '../../../../../../../core/cache/builders/remote-data-build.service';
import { ObjectCacheService } from '../../../../../../../core/cache/object-cache.service';
import { BitstreamFormatDataService } from '../../../../../../../core/data/bitstream-format-data.service';
import { DSOChangeAnalyzer } from '../../../../../../../core/data/dso-change-analyzer.service';
import { PaginatedList } from '../../../../../../../core/data/paginated-list.model';
import { LayoutField } from '../../../../../../../core/layout/models/box.model';
import { Bitstream } from '../../../../../../../core/shared/bitstream.model';
import { HALEndpointService } from '../../../../../../../core/shared/hal-endpoint.service';
import { Item } from '../../../../../../../core/shared/item.model';
import { UUIDService } from '../../../../../../../core/shared/uuid.service';
import { getMockObjectCacheService } from '../../../../../../../shared/mocks/object-cache.service.mock';
import { getMockRemoteDataBuildService } from '../../../../../../../shared/mocks/remote-data-build.service.mock';
import { getMockUUIDService } from '../../../../../../../shared/mocks/uuid.service.mock';
import { NotificationsService } from '../../../../../../../shared/notifications/notifications.service';
import { HALEndpointServiceStub } from '../../../../../../../shared/testing/hal-endpoint-service.stub';
import { FieldRenderingType } from '../field-rendering-type';
import { BackgroundComponent } from './background.component';


describe('BackgroundComponent ', () => {
  let component: BackgroundComponent;
  let fixture: ComponentFixture<BackgroundComponent>;

  const mockField: LayoutField = {
    metadata: '',
    label: 'Files',
    rendering: FieldRenderingType.ADVANCEDATTACHMENT,
    fieldType: 'BITSTREAM',
    style: null,
    styleLabel: 'test-style-label',
    styleValue: 'test-style-value',
    labelAsHeading: false,
    valuesInline: true,
    bitstream: {
      bundle: 'ORIGINAL',
      metadataField: null,
      metadataValue: null,
    },
  };

  const testItem = Object.assign(new Item(), {
    type: 'item',
    entityType: 'Publication',
    metadata: {
      'dc.title': [{
        'value': 'test item title',
        'language': null,
        'authority': null,
        'confidence': -1,
        'place': 0,
      }],
      'dspace.iiif.enabled': [{
        'value': 'true',
        'language': null,
        'authority': null,
        'confidence': 0,
        'place': 0,
        'securityLevel': 0,
      }],
    },
    uuid: 'test-item-uuid',
  });

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [BackgroundComponent],
      providers: [
        { provide: 'fieldProvider', useValue: mockField },
        { provide: 'itemProvider', useValue: testItem },
        { provide: 'renderingSubTypeProvider', useValue: '' },
        { provide: 'tabNameProvider', useValue: '' },
        { provide: ObjectCacheService, useValue: getMockObjectCacheService() },
        { provide: UUIDService, useValue: getMockUUIDService() },
        { provide: RemoteDataBuildService, useValue: getMockRemoteDataBuildService() },
        { provide: HALEndpointService, useValue: new HALEndpointServiceStub('workspaceitems') },
        { provide: DSOChangeAnalyzer, useValue: {} },
        { provide: BitstreamFormatDataService, useValue: {} },
        { provide: NotificationsService, useValue: {} },
        { provide: TranslateService, useValue: {} },
        provideMockStore({ core: { auth: { loading: false } } } as any),
      ],
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BackgroundComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should be created', () => {
    expect(component).toBeTruthy();
  });

  it('should set background image and styles when bitstreams are retrieved', () => {
    const mockBitstream = {
      _links: { content: { href: 'http://example.com/image.jpg' } },
      firstMetadataValue: jasmine.createSpy('firstMetadataValue').and.returnValue('top'),
    } as any;

    spyOn(component, 'getBitstreamsByItem').and.returnValue(of({ page: [mockBitstream] } as PaginatedList<Bitstream>));
    const element = document.createElement('div');
    element.className = 'bitstream-background-container';
    document.body.appendChild(element);

    component.retrieveBitstreams();

    expect(element.style.backgroundImage).toBe('url("http://example.com/image.jpg")');
    expect(element.style.backgroundSize).toBe('cover');
    expect(element.style.backgroundRepeat).toBe('no-repeat');
    expect(['0%', 'top']).toContain(element.style.backgroundPositionY);
    expect(element.style.minHeight).toBe('350px');

    document.body.removeChild(element);
  });

  it('should handle missing bitstream-background-container element gracefully', () => {
    spyOn(component, 'getBitstreamsByItem').and.returnValue(of({ page: [] } as PaginatedList<Bitstream>));

    expect(() => component.retrieveBitstreams()).not.toThrow();
  });

  it('should add storytelling overlay when element has story-image class', () => {
    const mockBitstream = {
      _links: { content: { href: 'http://example.com/image.jpg' } },
      firstMetadataValue: jasmine.createSpy('firstMetadataValue').and.returnValue('center'),
    } as any;

    spyOn(component, 'getBitstreamsByItem').and.returnValue(of({ page: [mockBitstream] } as PaginatedList<Bitstream>));

    const element = document.createElement('div');
    element.className = 'bitstream-background-container story-image';
    document.body.appendChild(element);

    component.retrieveBitstreams();

    const overlay = element.querySelector('ds-storytelling-overlay');
    expect(overlay).toBeTruthy();

    document.body.removeChild(element);
  });

  it('should not add storytelling overlay when element does not have story-image class', () => {
    const mockBitstream = {
      _links: { content: { href: 'http://example.com/image.jpg' } },
      firstMetadataValue: jasmine.createSpy('firstMetadataValue').and.returnValue('center'),
    } as any;

    spyOn(component, 'getBitstreamsByItem').and.returnValue(of({ page: [mockBitstream] } as PaginatedList<Bitstream>));

    const element = document.createElement('div');
    element.className = 'bitstream-background-container';
    document.body.appendChild(element);

    component.retrieveBitstreams();

    const overlay = element.querySelector('ds-storytelling-overlay');
    expect(overlay).toBeFalsy();

    document.body.removeChild(element);
  });

});
