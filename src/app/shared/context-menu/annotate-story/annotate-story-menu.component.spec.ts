import {
  ComponentFixture,
  TestBed,
  waitForAsync,
} from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import {
  TranslateLoader,
  TranslateModule,
} from '@ngx-translate/core';
import { getTestScheduler } from 'jasmine-marbles';
import { of as observableOf } from 'rxjs';
import { TestScheduler } from 'rxjs/testing';

import { AuthorizationDataService } from '../../../core/data/feature-authorization/authorization-data.service';
import { DSpaceObject } from '../../../core/shared/dspace-object.model';
import { DSpaceObjectType } from '../../../core/shared/dspace-object-type.model';
import { Item } from '../../../core/shared/item.model';
import { TranslateLoaderMock } from '../../mocks/translate-loader.mock';
import { AnnotateStoryMenuComponent } from './annotate-story-menu.component';

describe('AnnotateStoryMenuComponent', () => {
  let component: AnnotateStoryMenuComponent;
  let componentAsAny: any;
  let fixture: ComponentFixture<AnnotateStoryMenuComponent>;
  let scheduler: TestScheduler;
  let dso: DSpaceObject;

  const authorizationDataServiceStub = jasmine.createSpyObj('authorizationDataService', {
    isAuthorized: jasmine.createSpy('isAuthorized'),
  });

  beforeEach(waitForAsync(() => {
    dso = Object.assign(new Item(), {
      id: 'test-item',
      metadata: {
        'dspace.entity.type': 'Story',
      },
      firstMetadataValue: () => 'Story',
      _links: {
        self: { href: 'test-item-selflink' },
      },
    });

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule.withRoutes([]),
        TranslateModule.forRoot({
          loader: {
            provide: TranslateLoader,
            useClass: TranslateLoaderMock,
          },
        }),
        AnnotateStoryMenuComponent,
      ],
      providers: [
        { provide: 'contextMenuObjectProvider', useValue: dso },
        { provide: 'contextMenuObjectTypeProvider', useValue: DSpaceObjectType.ITEM },
        { provide: AuthorizationDataService, useValue: authorizationDataServiceStub },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    scheduler = getTestScheduler();
    fixture = TestBed.createComponent(AnnotateStoryMenuComponent);
    component = fixture.componentInstance;
    component.contextMenuObject = dso;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('when the user is authorized and item is a story', () => {
    beforeEach(() => {
      (authorizationDataServiceStub.isAuthorized as jasmine.Spy).and.returnValue(observableOf(true));
      fixture.detectChanges();
    });
    it('should render a link', () => {
      const link = fixture.debugElement.query(By.css('a'));
      expect(link).not.toBeNull();
    });

  });

  describe('when the user is not authorized', () => {
    beforeEach(() => {
      (authorizationDataServiceStub.isAuthorized as jasmine.Spy).and.returnValue(observableOf(false));
      fixture.detectChanges();
    });
    it('should not render a link', () => {
      const link = fixture.debugElement.query(By.css('a'));
      expect(link).toBeNull();
    });

  });

  describe('when the item is not a story', () => {
    beforeEach(() => {
      component.contextMenuObject = new Item();
      fixture.detectChanges();
    });
    it('should not render a link', () => {
      const link = fixture.debugElement.query(By.css('a'));
      expect(link).toBeNull();
    });
  });
});
