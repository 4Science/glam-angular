import {
  ComponentFixture,
  TestBed,
  waitForAsync,
} from '@angular/core/testing';

import { Item } from '../../core/shared/item.model';
import { StorytellingOverlayComponent } from './storytelling-overlay.component';

describe('StorytellingOverlayComponent', () => {
  let component: StorytellingOverlayComponent;
  let fixture: ComponentFixture<StorytellingOverlayComponent>;

  const mockItem = Object.assign(new Item(), {
    id: 'test-item-id',
    uuid: 'test-item-uuid',
  });

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [StorytellingOverlayComponent],
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(StorytellingOverlayComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render SVG mask with proper attributes', () => {
    const compiled = fixture.nativeElement;
    const svg = compiled.querySelector('svg');
    expect(svg).toBeTruthy();
    expect(svg.getAttribute('viewbox')).toBe('0 0 100 100');
    expect(svg.getAttribute('width')).toBe('100%');
    expect(svg.getAttribute('height')).toBe('100%');
  });

  it('should render mask element', () => {
    const compiled = fixture.nativeElement;
    const mask = compiled.querySelector('mask');
    expect(mask).toBeTruthy();
    expect(mask.getAttribute('id')).toBe('mask');
  });

  it('should render book icon', () => {
    const compiled = fixture.nativeElement;
    const bookIcon = compiled.querySelector('.book-icon img');
    expect(bookIcon).toBeTruthy();
    expect(bookIcon.getAttribute('src')).toBe('assets/images/book-icon.svg');
    expect(bookIcon.getAttribute('alt')).toBe('Book icon');
  });

  it('should have transparent-overlay wrapper with correct classes', () => {
    const compiled = fixture.nativeElement;
    const overlay = compiled.querySelector('.transparent-overlay');
    expect(overlay).toBeTruthy();
    expect(overlay.classList.contains('h-100')).toBe(true);
    expect(overlay.classList.contains('w-100')).toBe(true);
    expect(overlay.classList.contains('d-flex')).toBe(true);
    expect(overlay.classList.contains('justify-content-center')).toBe(true);
    expect(overlay.classList.contains('align-items-center')).toBe(true);
  });

  it('should not have clickable class when item is not provided', () => {
    component.item = null;
    fixture.detectChanges();
    const compiled = fixture.nativeElement;
    const overlay = compiled.querySelector('.transparent-overlay');
    expect(overlay.classList.contains('clickable')).toBe(false);
    expect(overlay.getAttribute('role')).toBeNull();
    expect(overlay.getAttribute('tabindex')).toBeNull();
  });

  it('should have clickable class and attributes when item is provided', () => {
    component.item = mockItem;
    fixture.detectChanges();
    const compiled = fixture.nativeElement;
    const overlay = compiled.querySelector('.transparent-overlay');
    expect(overlay.classList.contains('clickable')).toBe(true);
    expect(overlay.getAttribute('role')).toBe('button');
    expect(overlay.getAttribute('tabindex')).toBe('0');
  });

  it('should open story viewer when clicked with item', () => {
    component.item = mockItem;
    spyOn(window, 'open');
    component.navigateToStory();
    expect(window.open).toHaveBeenCalled();
    const callArgs = (window.open as jasmine.Spy).calls.mostRecent().args;
    expect(callArgs[0]).toContain('iiif/annona/index.html');
    expect(callArgs[0]).toContain(`manifest=`);
    expect(callArgs[0]).toContain(`test-item-id`);
    expect(callArgs[0]).toContain('fullScreen=true');
    expect(callArgs[1]).toBe('_blank');
  });

  it('should not open story viewer when clicked without item', () => {
    spyOn(window, 'open');
    component.navigateToStory();
    expect(window.open).not.toHaveBeenCalled();
  });

  it('should trigger navigation on click event', () => {
    component.item = mockItem;
    fixture.detectChanges();
    spyOn(component, 'navigateToStory');
    const compiled = fixture.nativeElement;
    const overlay = compiled.querySelector('.transparent-overlay');
    overlay.click();
    expect(component.navigateToStory).toHaveBeenCalled();
  });

  it('should trigger navigation on enter key', () => {
    component.item = mockItem;
    fixture.detectChanges();
    spyOn(component, 'navigateToStory');
    const compiled = fixture.nativeElement;
    const overlay = compiled.querySelector('.transparent-overlay');
    const event = new KeyboardEvent('keyup', { key: 'Enter' });
    overlay.dispatchEvent(event);
    fixture.detectChanges();
    expect(component.navigateToStory).toHaveBeenCalled();
  });

  it('should trigger navigation on space key', () => {
    component.item = mockItem;
    fixture.detectChanges();
    spyOn(component, 'navigateToStory');
    const compiled = fixture.nativeElement;
    const overlay = compiled.querySelector('.transparent-overlay');
    const event = new KeyboardEvent('keyup', { key: ' ' });
    overlay.dispatchEvent(event);
    fixture.detectChanges();
    expect(component.navigateToStory).toHaveBeenCalled();
  });
});

