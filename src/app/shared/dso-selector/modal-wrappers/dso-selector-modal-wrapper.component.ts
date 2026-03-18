import {
  FocusTrap,
  FocusTrapFactory,
} from '@angular/cdk/a11y';
import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  inject,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import {
  ActivatedRoute,
  ActivatedRouteSnapshot,
} from '@angular/router';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

import { SortOptions } from '../../../core/cache/models/sort-options.model';
import { RemoteData } from '../../../core/data/remote-data';
import { DSpaceObject } from '../../../core/shared/dspace-object.model';
import { DSpaceObjectType } from '../../../core/shared/dspace-object-type.model';
import {
  hasValue,
  isNotEmpty,
} from '../../empty.util';

export enum SelectorActionType {
  CREATE = 'create',
  EDIT = 'edit',
  EXPORT_METADATA_CSV = 'export-metadata-csv',
  EXPORT_METADATA_XLS = 'export-metadata-xls',
  IMPORT_BATCH = 'import-batch',
  SET_SCOPE = 'set-scope',
  EXPORT_BATCH = 'export-batch',
  IMPORT_ITEM = 'import-item',
  EXPORT_ITEM = 'export-item'
}

/**
 * Abstract base class that represents a wrapper for modal content used to select a DSpace Object
 */
@Component({
  selector: 'ds-dso-selector-modal',
  template: '',
  standalone: true,
})
export abstract class DSOSelectorModalWrapperComponent implements OnInit, AfterViewInit, OnDestroy {

  /**
   * The discovery configuration.
   */
  @Input() configuration = 'default';

  /**
   * The current page's DSO
   */
  @Input() dsoRD: RemoteData<DSpaceObject>;

  /**
   * Representing if component should emit value of selected entries or navigate
   */
  @Input() emitOnly = false;

  /**
   * Optional header to display above the selection list
   * Supports i18n keys
   */
  @Input() header: string;

  /**
   * The type of the DSO that's being edited, created or exported
   */
  objectType: DSpaceObjectType;

  /**
   * The types of DSO that can be selected from this list
   */
  selectorTypes: DSpaceObjectType[];

  /**
   * The type of action to perform
   */
  action: SelectorActionType;

  /**
   * Default DSO ordering
   */
  defaultSort: SortOptions;

  /**
   * Event emitted when a DSO entry is selected if emitOnly is set to true
   */
  @Output() select: EventEmitter<DSpaceObject> = new EventEmitter<DSpaceObject>();

  /**
   * Focus trap instance for managing focus within the modal
   */
  private focusTrap: FocusTrap | null = null;

  /**
   * Injected dependencies for focus trapping
   */
  private focusTrapFactory = inject(FocusTrapFactory);
  private elementRef = inject(ElementRef);

  constructor(
    protected activeModal: NgbActiveModal,
    protected route: ActivatedRoute,
  ) {
  }

  /**
   * Get de current page's DSO based on the selectorType
   */
  ngOnInit(): void {
    const matchingRoute = this.findRouteData(
      (route: ActivatedRouteSnapshot) => hasValue(route.data.dso),
      this.route.root.snapshot,
    );
    if (hasValue(matchingRoute)) {
      this.dsoRD = matchingRoute.data.dso;
    }
  }

  /**
   * Set up focus trap after view initialization
   */
  ngAfterViewInit(): void {
    // Find the modal element by traversing up the DOM tree
    const modalElement = this.findModalElement();
    if (modalElement) {
      this.focusTrap = this.focusTrapFactory.create(modalElement);
      this.focusTrap.focusInitialElement();
      // Also make underlying elements inert
      this.setBackgroundElementsInert(true);
    }
  }

  /**
   * Clean up focus trap when component is destroyed
   */
  ngOnDestroy(): void {
    if (this.focusTrap) {
      this.focusTrap.destroy();
      // Restore background elements
      this.setBackgroundElementsInert(false);
    }
  }

  /**
   * Find the modal element in the DOM tree
   */
  private findModalElement(): HTMLElement | null {
    let element = this.elementRef.nativeElement;
    while (element && element.parentElement) {
      if (element.classList.contains('modal-content') ||
          element.classList.contains('modal') ||
          element.closest('.modal-content')) {
        const modalElement = element.closest('.modal-content') || element.closest('.modal') || element;
        return modalElement as HTMLElement;
      }
      element = element.parentElement;
    }
    return null;
  }

  /**
   * Set background elements as inert to prevent focus navigation
   */
  private setBackgroundElementsInert(inert: boolean): void {
    const body = document.body;

    if (inert) {
      // Find all focusable elements outside the modal and make them inert
      const focusableElements = body.querySelectorAll(
        'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );

      focusableElements.forEach(el => {
        const element = el as HTMLElement;
        if (!this.isElementInModal(element)) {
          element.setAttribute('data-original-tabindex', element.getAttribute('tabindex') || '');
          element.setAttribute('tabindex', '-1');
          element.setAttribute('aria-hidden', 'true');
        }
      });
    } else {
      // Restore original tabindex and aria-hidden attributes
      const inertElements = body.querySelectorAll('[data-original-tabindex]');
      inertElements.forEach(el => {
        const element = el as HTMLElement;
        const originalTabindex = element.getAttribute('data-original-tabindex');
        element.removeAttribute('data-original-tabindex');
        element.removeAttribute('aria-hidden');

        if (originalTabindex) {
          element.setAttribute('tabindex', originalTabindex);
        } else {
          element.removeAttribute('tabindex');
        }
      });
    }
  }

  /**
   * Check if an element is inside the modal
   */
  private isElementInModal(element: Element): boolean {
    return !!element.closest('.modal-content') || !!element.closest('.modal');
  }

  findRouteData(predicate: (value: ActivatedRouteSnapshot, index?: number, obj?: ActivatedRouteSnapshot[]) => unknown, ...routes: ActivatedRouteSnapshot[]) {
    const result = routes.find(predicate);
    if (hasValue(result)) {
      return result;
    } else {
      const nextLevelRoutes = routes
        .map((route: ActivatedRouteSnapshot) => route.children)
        .reduce((combined: ActivatedRouteSnapshot[], current: ActivatedRouteSnapshot[]) => [...combined, ...current]);
      if (isNotEmpty(nextLevelRoutes)) {
        return this.findRouteData(predicate, ...nextLevelRoutes);
      } else {
        return undefined;
      }
    }
  }

  /**
   * Method called when an object has been selected
   * @param dso The selected DSpaceObject
   */
  selectObject(dso: DSpaceObject) {
    this.close();
    if (this.emitOnly) {
      this.select.emit(dso);
    } else {
      this.navigate(dso);
    }
  }

  /**
   * Navigate to a page based on the DSpaceObject provided
   * @param dso The DSpaceObject which can be used to calculate the page to navigate to
   */
  abstract navigate(dso: DSpaceObject);

  /**
   * Close the modal
   */
  close() {
    this.activeModal.close();
  }
}
