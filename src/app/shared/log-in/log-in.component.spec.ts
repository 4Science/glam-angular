import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
} from '@angular/core';
import {
  ComponentFixture,
  fakeAsync,
  inject,
  TestBed,
  tick,
  waitForAsync,
} from '@angular/core/testing';
import {
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { By } from '@angular/platform-browser';
import {
  ActivatedRoute,
  provideRouter,
} from '@angular/router';
import { provideMockStore } from '@ngrx/store/testing';
import { TranslateModule } from '@ngx-translate/core';
import { of } from 'rxjs';
import { AuthMethodType } from 'src/app/core/auth/models/auth.method-type';

import { environment } from '../../../environments/environment';
import { AuthService } from '../../core/auth/auth.service';
import { AuthorizationDataService } from '../../core/data/feature-authorization/authorization-data.service';
import { HardRedirectService } from '../../core/services/hard-redirect.service';
import { NativeWindowService } from '../../core/services/window.service';
import { ThemedLoadingComponent } from '../loading/themed-loading.component';
import { NativeWindowMockFactory } from '../mocks/mock-native-window-ref';
import { getMockThemeService } from '../mocks/theme-service.mock';
import { ActivatedRouteStub } from '../testing/active-router.stub';
import {
  authMethodsMock,
  AuthServiceStub,
} from '../testing/auth-service.stub';
import { createTestComponent } from '../testing/utils.test';
import { ThemeService } from '../theme-support/theme.service';
import { LogInContainerComponent } from './container/log-in-container.component';
import { LogInComponent } from './log-in.component';

describe('LogInComponent', () => {

  let component: LogInComponent;
  let fixture: ComponentFixture<LogInComponent>;
  const initialState = {
    core: {
      auth: {
        authenticated: false,
        loaded: false,
        loading: false,
        authMethods: authMethodsMock,
      },
    },
  };
  let hardRedirectService: HardRedirectService;

  let authorizationService: AuthorizationDataService;

  beforeEach(waitForAsync(() => {
    hardRedirectService = jasmine.createSpyObj('hardRedirectService', {
      redirect: {},
      getCurrentRoute: {},
    });
    authorizationService = jasmine.createSpyObj('authorizationService', {
      isAuthorized: of(true),
    });

    // refine the test module by declaring the test component
    void TestBed.configureTestingModule({
      imports: [
        FormsModule,
        ReactiveFormsModule,
        TranslateModule.forRoot(),
        TestComponent,
      ],
      providers: [
        { provide: AuthService, useClass: AuthServiceStub },
        { provide: NativeWindowService, useFactory: NativeWindowMockFactory },
        // { provide: Router, useValue: new RouterStub() },
        { provide: ActivatedRoute, useValue: new ActivatedRouteStub() },
        { provide: HardRedirectService, useValue: hardRedirectService },
        { provide: AuthorizationDataService, useValue: authorizationService },
        provideMockStore(Object.assign({}, { initialState })),
        { provide: ThemeService, useValue: getMockThemeService() },
        provideRouter([]),
        LogInComponent,
      ],
      schemas: [
        CUSTOM_ELEMENTS_SCHEMA,
      ],
    })
      .overrideComponent(LogInComponent, { remove: { imports: [ThemedLoadingComponent, LogInContainerComponent] } }).compileComponents();

  }));

  describe('', () => {
    let testComp: TestComponent;
    let testFixture: ComponentFixture<TestComponent>;

    // synchronous beforeEach
    beforeEach(() => {
      const html = `<ds-log-in [isStandalonePage]="isStandalonePage"> </ds-log-in>`;

      testFixture = createTestComponent(html, TestComponent) as ComponentFixture<TestComponent>;
      testComp = testFixture.componentInstance;
    });

    afterEach(() => {
      testFixture.destroy();
    });

    it('should create LogInComponent', inject([LogInComponent], (app: LogInComponent) => {

      expect(app).toBeDefined();

    }));
  });

  describe('when disableStandardLogin is true', () => {
    beforeEach(() => {
      environment.auth.disableStandardLogin = true;
      fixture = TestBed.createComponent(LogInComponent);
      component = fixture.componentInstance;

      fixture.detectChanges();
    });

    afterEach(() => {
      fixture.destroy();
      component = null;
    });

    it('should render a log-in container component for each auth method available', () => {
      const loginContainers = fixture.debugElement.queryAll(By.css('ds-log-in-container'));
      expect(loginContainers.length).toBe(2);

    });

    it('returns only password method when backdoor is enabled', () => {
      const authMethods = [
        { authMethodType: AuthMethodType.Password, position: 1 },
        { authMethodType: AuthMethodType.Ip, position: 2 },
        { authMethodType: AuthMethodType.Shibboleth, position: 3 },
      ];
      const isBackdoor = true;
      component.excludedAuthMethod = undefined;
      const result = component.filterAndSortAuthMethods(authMethods, isBackdoor);
      expect(result).toEqual([{ authMethodType: AuthMethodType.Password, position: 1 }]);
    });

    it('does not exclude password method when standard login is disabled', () => {
      const authMethods = [
        { authMethodType: AuthMethodType.Password, position: 1 },
        { authMethodType: AuthMethodType.Shibboleth, position: 2 },
      ];
      component.excludedAuthMethod = undefined;
      const result = component.filterAndSortAuthMethods(authMethods, false, true);
      expect(result).toEqual([
        { authMethodType: AuthMethodType.Password, position: 1 },
        { authMethodType: AuthMethodType.Shibboleth, position: 2 },
      ]);
    });

    it('excludes methods based on excludedAuthMethod input', () => {
      const authMethods = [
        { authMethodType: AuthMethodType.Password, position: 1 },
        { authMethodType: AuthMethodType.Ip, position: 2 },
        { authMethodType: AuthMethodType.Shibboleth, position: 3 },
      ];
      const isBackdoor = false;
      component.excludedAuthMethod = AuthMethodType.Ip;
      const result = component.filterAndSortAuthMethods(authMethods, isBackdoor);
      expect(result).toEqual([
        { authMethodType: AuthMethodType.Shibboleth, position: 3 },
      ]);
    });

    it('sorts methods by position', () => {
      const authMethods = [
        { authMethodType: AuthMethodType.Password, position: 2 },
        { authMethodType: AuthMethodType.Shibboleth, position: 1 },
      ];
      const isBackdoor = false;
      component.excludedAuthMethod = undefined;
      const result = component.filterAndSortAuthMethods(authMethods, isBackdoor);
      expect(result).toEqual([
        { authMethodType: AuthMethodType.Shibboleth, position: 1 },
      ]);
    });

    it('should show divider if backdoor is disabled', (done) => {
      component.canForgot$ = of(true);
      component.canRegister$ = of(true);
      fixture.detectChanges();

      component.canShowDivider$.subscribe((showDivider) => {
        expect(showDivider).toBeTrue();
        done();
      });
    });

  });

  describe('when disableStandardLogin is false', () => {
    beforeEach(() => {
      environment.auth.disableStandardLogin = false;
      fixture = TestBed.createComponent(LogInComponent);
      component = fixture.componentInstance;

      fixture.detectChanges();
    });

    afterEach(() => {
      fixture.destroy();
      component = null;
    });

    it('should render a log-in container component for each auth method available', () => {
      const loginContainers = fixture.debugElement.queryAll(By.css('ds-log-in-container'));
      expect(loginContainers.length).toBe(1);

    });

    it('returns only password method when backdoor is enabled', () => {
      const authMethods = [
        { authMethodType: AuthMethodType.Password, position: 1 },
        { authMethodType: AuthMethodType.Ip, position: 2 },
        { authMethodType: AuthMethodType.Shibboleth, position: 3 },
      ];
      const isBackdoor = true;
      component.excludedAuthMethod = undefined;
      const result = component.filterAndSortAuthMethods(authMethods, isBackdoor);
      expect(result).toEqual([{ authMethodType: AuthMethodType.Password, position: 1 }]);
    });

    it('does not exclude password method when isPasswordLoginEnabledForAdminsOnly is disabled', () => {
      const authMethods = [
        { authMethodType: AuthMethodType.Password, position: 1 },
        { authMethodType: AuthMethodType.Shibboleth, position: 2 },
      ];
      component.excludedAuthMethod = undefined;
      const result = component.filterAndSortAuthMethods(authMethods, false, false);
      expect(result).toEqual([
        { authMethodType: AuthMethodType.Password, position: 1 },
        { authMethodType: AuthMethodType.Shibboleth, position: 2 },
      ]);
    });

    it('excludes methods based on excludedAuthMethod input', () => {
      const authMethods = [
        { authMethodType: AuthMethodType.Password, position: 1 },
        { authMethodType: AuthMethodType.Ip, position: 2 },
        { authMethodType: AuthMethodType.Shibboleth, position: 3 },
      ];
      const isBackdoor = false;
      component.excludedAuthMethod = AuthMethodType.Ip;
      const result = component.filterAndSortAuthMethods(authMethods, isBackdoor, false);
      expect(result).toEqual([
        { authMethodType: AuthMethodType.Password, position: 1 },
        { authMethodType: AuthMethodType.Shibboleth, position: 3 },
      ]);
    });

    it('sorts methods by position', () => {
      const authMethods = [
        { authMethodType: AuthMethodType.Password, position: 2 },
        { authMethodType: AuthMethodType.Shibboleth, position: 1 },
      ];
      const isBackdoor = false;
      component.excludedAuthMethod = undefined;
      const result = component.filterAndSortAuthMethods(authMethods, isBackdoor, false);
      expect(result).toEqual([
        { authMethodType: AuthMethodType.Shibboleth, position: 1 },
        { authMethodType: AuthMethodType.Password, position: 2 },
      ]);
    });

    it('should not show divider if backdoor is enabled (no emission)', fakeAsync(() => {
      component.canForgot$ = of(true);
      component.canRegister$ = of(true);
      fixture.detectChanges();


      let emitted = false;
      component.canShowDivider$.subscribe(() => { emitted = true; });

      tick();
      expect(emitted).toBeFalse();
    }));
  });

});

// declare a test component
@Component({
  selector: 'ds-test-cmp',
  template: ``,
  standalone: true,
  imports: [
    FormsModule,
    ReactiveFormsModule,
  ],
})
class TestComponent {

  isStandalonePage = true;

}
