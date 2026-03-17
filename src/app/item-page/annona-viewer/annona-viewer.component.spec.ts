import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';

import { environment } from '../../../environments/environment';
import { Item } from '../../core/shared/item.model';
import { AnnonaViewerComponent } from './annona-viewer.component';

describe('AnnonaViewerComponent', () => {
  let component: AnnonaViewerComponent;

  const mockItem = {
    id: '12345',
  } as Item;

  function createComponent(platformId: string) {
    TestBed.configureTestingModule({
      imports: [
        AnnonaViewerComponent,
        TranslateModule.forRoot({}),
      ],
      providers: [
        { provide: PLATFORM_ID, useValue: platformId },
      ],
    });

    const fixture = TestBed.createComponent(AnnonaViewerComponent);
    component = fixture.componentInstance;
    component.item = mockItem;
    fixture.detectChanges();

    return fixture;
  }

  it('should create', () => {
    createComponent('browser');
    expect(component).toBeTruthy();
  });

  it('should set iframeViewerUrl in browser', () => {
    createComponent('browser');

    expect(component.iframeViewerUrl).toBeDefined();
    expect(component.iframeViewerUrl).toContain('iiif/annona/index.html');
    expect(component.iframeViewerUrl).toContain(mockItem.id);
    expect(component.iframeViewerUrl).toContain('manifest=');
  });

  it('should NOT set iframeViewerUrl on server', () => {
    createComponent('server');

    expect(component.iframeViewerUrl).toBeUndefined();
  });

  it('should build full viewer URL correctly', () => {
    createComponent('browser');

    const expectedManifest = `${environment.rest.baseUrl}/iiif/${mockItem.id}/manifest`;
    expect(component.iframeViewerUrl).toContain(expectedManifest);
    expect(component.iframeViewerUrl).toContain(environment.ui.nameSpace);
  });
});
