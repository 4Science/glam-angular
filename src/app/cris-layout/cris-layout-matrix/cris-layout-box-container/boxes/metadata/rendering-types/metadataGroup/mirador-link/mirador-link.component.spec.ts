/**
 * The contents of this file are subject to the license and copyright
 * detailed in the LICENSE and NOTICE files at the root of the source
 * tree and available online at
 *
 * http://www.dspace.org/license/
 */
import { NO_ERRORS_SCHEMA } from '@angular/core';
import {
  ComponentFixture,
  TestBed,
  waitForAsync,
} from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { Router } from '@angular/router';
import {
  TranslateLoader,
  TranslateModule,
} from '@ngx-translate/core';
import { of } from 'rxjs';

import { CRIS_FIELD_RENDERING_MAP } from '../../../../../../../../../config/app-config.interface';
import { ItemDataService } from '../../../../../../../../core/data/item-data.service';
import {
  LayoutField,
  LayoutFieldType,
} from '../../../../../../../../core/layout/models/box.model';
import { Item } from '../../../../../../../../core/shared/item.model';
import { MetadataValue } from '../../../../../../../../core/shared/metadata.models';
import { TranslateLoaderMock } from '../../../../../../../../shared/mocks/translate-loader.mock';
import { LoadMoreService } from '../../../../../../../services/load-more.service';
import { layoutBoxesMap } from '../../metadata-box-rendering-map';
import { MiradorLinkComponent } from './mirador-link.component';

describe('MiradorLinkComponent', () => {
  /**
   * Test data setup:
   * - glamItemValue: Represents the target item metadata (authority = item UUID)
   * - glamBitstreamValue: Represents the bitstream metadata with canvas ID (authority = bitstream UUID)
   *
   * The component renders entries from METADATAGROUP field:
   * - Elements with rendering != 'mirador' are displayed via ds-metadata-render
   * - Elements with rendering == 'mirador' are displayed as buttons to open IIIF viewer
   */
  let component: MiradorLinkComponent;
  let fixture: ComponentFixture<MiradorLinkComponent>;

  const glamItemValue = Object.assign(new MetadataValue(), {
    value: 'Related Artwork Title',
    language: null,
    authority: '12345678-1234-1234-1234-123456789012',
    confidence: -1,
    place: 0,
  });

  const glamBitstreamValue = Object.assign(new MetadataValue(), {
    value: 'Annotated Canvas Title',
    language: null,
    authority: '87654321-4321-4321-4321-210987654321',
    confidence: -1,
    place: 0,
  });

  const testItem = Object.assign(new Item(), {
    type: 'item',
    id: 'annotation-item-uuid',
    metadata: {
      'glam.item': [glamItemValue],
      'glam.bitstream': [glamBitstreamValue],
    },
    entityType: 'Annotation',
  });

  const mockField: LayoutField = {
    metadata: 'glam.item',
    label: 'Mirador Link',
    rendering: 'miradorlink',
    fieldType: LayoutFieldType.METADATAGROUP,
    style: null,
    styleLabel: null,
    styleValue: null,
    labelAsHeading: false,
    valuesInline: false,
    metadataGroup: {
      leading: 'glam.item',
      elements: [
        { metadata: 'glam.item', label: 'Related Item', rendering: 'authority' } as LayoutField,
        { metadata: 'glam.bitstream', label: 'Annotated Image', rendering: 'mirador' } as LayoutField,
      ],
    },
  };

  const mockItemService = {
    findByIdWithProjections: () => of(null),
  };

  const mockLoadMoreService = {
    getResults: () => of({}),
  };

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot({
        loader: {
          provide: TranslateLoader,
          useClass: TranslateLoaderMock,
        },
      }), BrowserAnimationsModule, MiradorLinkComponent],
      providers: [
        { provide: 'fieldProvider', useValue: mockField },
        { provide: 'itemProvider', useValue: testItem },
        { provide: 'renderingSubTypeProvider', useValue: '' },
        { provide: 'tabNameProvider', useValue: '' },
        { provide: CRIS_FIELD_RENDERING_MAP, useValue: layoutBoxesMap },
        { provide: ItemDataService, useValue: mockItemService },
        { provide: Router, useValue: { navigate: () => Promise.resolve(true) } },
        { provide: LoadMoreService, useValue: mockLoadMoreService },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MiradorLinkComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('with both glam.item and glam.bitstream metadata', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should render two entries', () => {
      expect(component.entries.length).toBe(2);
    });

    it('should have one metadata render entry and one mirador button', () => {
      const metadataRender = fixture.debugElement.queryAll(By.css('ds-metadata-render'));
      const miradorButton = fixture.debugElement.queryAll(By.css('button.btn-outline-primary'));
      expect(metadataRender.length).toBe(1);
      expect(miradorButton.length).toBe(1);
    });

    it('should render glam.item entry with ds-metadata-render', () => {
      const metadataRender = fixture.debugElement.queryAll(By.css('ds-metadata-render'));
      expect(metadataRender.length).toBe(1);
    });

    it('should render glam.bitstream as mirador button', () => {
      const miradorButton = fixture.debugElement.queryAll(By.css('button.btn-outline-primary'));
      expect(miradorButton.length).toBe(1);
      expect(miradorButton[0].nativeElement.textContent).toContain('mirador');
    });
  });

  describe('with only glam.item metadata', () => {
    beforeEach(() => {
      const itemWithoutBitstream = Object.assign(new Item(), {
        ...testItem,
        metadata: {
          'glam.item': [glamItemValue],
        },
      });
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        imports: [TranslateModule.forRoot({
          loader: {
            provide: TranslateLoader,
            useClass: TranslateLoaderMock,
          },
        }), BrowserAnimationsModule, MiradorLinkComponent],
        providers: [
          { provide: 'fieldProvider', useValue: mockField },
          { provide: 'itemProvider', useValue: itemWithoutBitstream },
          { provide: 'renderingSubTypeProvider', useValue: '' },
          { provide: 'tabNameProvider', useValue: '' },
          { provide: CRIS_FIELD_RENDERING_MAP, useValue: layoutBoxesMap },
          { provide: ItemDataService, useValue: mockItemService },
          { provide: Router, useValue: { navigate: () => Promise.resolve(true) } },
          { provide: LoadMoreService, useValue: mockLoadMoreService },
        ],
        schemas: [NO_ERRORS_SCHEMA],
      }).compileComponents();
      fixture = TestBed.createComponent(MiradorLinkComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should render only one metadata render entry', () => {
      const metadataRender = fixture.debugElement.queryAll(By.css('ds-metadata-render'));
      const miradorButton = fixture.debugElement.queryAll(By.css('button.btn-outline-primary'));
      expect(metadataRender.length).toBe(1);
      expect(miradorButton.length).toBe(0);
    });
  });

  describe('with no metadata', () => {
    beforeEach(() => {
      const emptyItem = Object.assign(new Item(), {
        ...testItem,
        metadata: {},
      });
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        imports: [TranslateModule.forRoot({
          loader: {
            provide: TranslateLoader,
            useClass: TranslateLoaderMock,
          },
        }), BrowserAnimationsModule, MiradorLinkComponent],
        providers: [
          { provide: 'fieldProvider', useValue: mockField },
          { provide: 'itemProvider', useValue: emptyItem },
          { provide: 'renderingSubTypeProvider', useValue: '' },
          { provide: 'tabNameProvider', useValue: '' },
          { provide: CRIS_FIELD_RENDERING_MAP, useValue: layoutBoxesMap },
          { provide: ItemDataService, useValue: mockItemService },
          { provide: Router, useValue: { navigate: () => Promise.resolve(true) } },
          { provide: LoadMoreService, useValue: mockLoadMoreService },
        ],
        schemas: [NO_ERRORS_SCHEMA],
      }).compileComponents();
      fixture = TestBed.createComponent(MiradorLinkComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('should render no entries', () => {
      const metadataRender = fixture.debugElement.queryAll(By.css('ds-metadata-render'));
      const miradorButton = fixture.debugElement.queryAll(By.css('button.btn-outline-primary'));
      expect(metadataRender.length).toBe(0);
      expect(miradorButton.length).toBe(0);
    });
  });
});
