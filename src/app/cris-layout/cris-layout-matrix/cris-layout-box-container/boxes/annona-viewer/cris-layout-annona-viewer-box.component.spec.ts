import { NO_ERRORS_SCHEMA } from '@angular/core';
import {
  ComponentFixture,
  TestBed,
  waitForAsync,
} from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  TranslateLoader,
  TranslateModule,
} from '@ngx-translate/core';

import { CrisLayoutBox } from '../../../../../core/layout/models/box.model';
import { Item } from '../../../../../core/shared/item.model';
import { AnnonaViewerComponent } from '../../../../../item-page/annona-viewer/annona-viewer.component';
import { TranslateLoaderMock } from '../../../../../shared/mocks/translate-loader.mock';
import { CrisLayoutAnnonaViewerBoxComponent } from './cris-layout-annona-viewer-box.component';

describe('CrisLayoutAnnonaViewerBoxComponent', () => {
  let component: CrisLayoutAnnonaViewerBoxComponent;
  let fixture: ComponentFixture<CrisLayoutAnnonaViewerBoxComponent>;

  const testItem = Object.assign(new Item(), {
    type: 'item',
    entityType: 'Story',
    metadata: {
      'dc.title': [{
        'value': 'test item title',
        'language': null,
        'authority': null,
        'confidence': -1,
        'place': 0,
      }],
      'glam.bitstream.canvasid': [{
        'value': '12345',
        'language': null,
        'authority': null,
        'confidence': 0,
        'place': 0,
        'securityLevel': 0,
      }],
    },
    uuid: 'test-item-uuid',
  });

  const testBox = Object.assign(new CrisLayoutBox(), {
    'id': 1,
    'shortname': 'storytelling',
    'header': 'Annona Viewer',
    'entityType': 'Story',
    'collapsed': false,
    'minor': false,
    'style': null,
    'security': 0,
    'boxType': 'ANNONA',
    'maxColumns': null,
    'configuration': null,
    'metadataSecurityFields': [],
    'container': false,
  });

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslateModule.forRoot({
          loader: {
            provide: TranslateLoader,
            useClass: TranslateLoaderMock,
          },
        }),
        CrisLayoutAnnonaViewerBoxComponent,
      ],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        { provide: 'boxProvider', useValue: testBox },
        { provide: 'itemProvider', useValue: testItem },
      ],
    }).overrideComponent(CrisLayoutAnnonaViewerBoxComponent, { remove: { imports: [AnnonaViewerComponent] } }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CrisLayoutAnnonaViewerBoxComponent);
    component = fixture.componentInstance;
    component.box = testBox;
    component.item = testItem;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the Annona viewer', () => {
    const annonaViewer = fixture.debugElement.query(By.css('ds-annona-viewer')).nativeElement;
    expect(annonaViewer).toBeTruthy();
  });
});
