import {
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';

import { APP_CONFIG } from '../../../config/app-config.interface';
import { environment } from '../../../environments/environment.test';
import { ThemedThumbnailComponent } from '../../thumbnail/themed-thumbnail.component';
import { ObjectTimelineComponent } from './object-timeline.component';

describe('ObjectTimeline', () => {
  let component: ObjectTimelineComponent;
  let fixture: ComponentFixture<ObjectTimelineComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ObjectTimelineComponent],
      providers: [
        { provide: APP_CONFIG, useValue: environment },
      ],
    }).overrideComponent(ObjectTimelineComponent, {
      remove: {
        imports: [ThemedThumbnailComponent],
      },
    })
      .compileComponents();

    fixture = TestBed.createComponent(ObjectTimelineComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
