import {
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import {
  of,
  throwError,
} from 'rxjs';

import {
  LocationErrorCodes,
  LocationPlace,
  LocationService,
} from '../../core/services/location.service';
import { OpenStreetMapComponent } from './open-street-map.component';
//
describe('OpenStreetMapComponent', () => {
  let component: OpenStreetMapComponent;
  let fixture: ComponentFixture<OpenStreetMapComponent>;

  const locationService = jasmine.createSpyObj('locationService', {
    findPlaceCoordinates: jasmine.createSpy('findPlaceCoordinates'),
    findPlaceAndDecimalCoordinates: jasmine.createSpy('findPlaceAndDecimalCoordinates'),
    searchByCoordinates: jasmine.createSpy('searchByCoordinates'),
    isValidDecimalCoordinatePair: jasmine.createSpy('isValidDecimalCoordinatePair'),
    isDecimalCoordinateString: jasmine.createSpy('isDecimalCoordinateString'),
    isSexagesimalCoordinateString: jasmine.createSpy('isSexagesimalCoordinateString'),
    isValidCoordinateString: jasmine.createSpy('isValidCoordinateString'),
    parseCoordinates: jasmine.createSpy('parseCoordinates'),
    sexagesimalToDecimal: jasmine.createSpy('sexagesimalToDecimal'),
  });

  const coordinates = '52.520008,13.404954';
  const address = '10178 Berlin, Germania';
  const place: LocationPlace = {
    coordinates: {
      latitude: 52.520008,
      longitude: 13.404954,
    },
    displayName: '10178 Berlin, Germania',
  };

  const errPlace: LocationPlace = {
    coordinates: {
      latitude: 52.520008,
      longitude: 13.404954,
    },
  };

  const placeOnlyCoordinates: LocationPlace = {
    coordinates: {
      latitude: 52.520008,
      longitude: 13.404954,
    },
  };
  const placeWithAddress: LocationPlace = {
    displayName: '10178 Berlin, Germania',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslateModule.forRoot(),
        OpenStreetMapComponent,
      ],
      providers: [
        { provide: LocationService, useValue: locationService },
      ],
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(OpenStreetMapComponent);
    component = fixture.componentInstance;

  });

  describe('when coordinates are given', () => {
    beforeEach(() => {
      component.coordinates = coordinates;
      locationService.isDecimalCoordinateString.and.returnValue(true);
      locationService.isValidCoordinateString.and.returnValue(true);
      locationService.parseCoordinates.and.returnValue(place.coordinates);
    });

    describe('and they are found', () => {
      beforeEach(() => {
        locationService.searchByCoordinates.and.returnValue(of(place.displayName));
        fixture.detectChanges();
      });

      it('should create the component', () => {
        expect(component).toBeTruthy();
      });

      it('should init the place object', () => {
        expect(component.place.value).toEqual(place);
      });
    });

    describe('and they are not found', () => {
      beforeEach(() => {

        locationService.searchByCoordinates.and.callFake(() => {
          return throwError(() => new Error('Fake error'));
        });
        fixture.detectChanges();
      });

      it('should create the component', () => {
        expect(component).toBeTruthy();
      });

      it('should init the place object', () => {
        expect(component.place.value).toEqual(errPlace);
      });
    });
  });

  describe('when address is given', () => {
    beforeEach(() => {
      component.coordinates = address;
      locationService.isDecimalCoordinateString.and.returnValue(false);
      locationService.isSexagesimalCoordinateString.and.returnValue(false);
    });

    describe('and exists', () => {
      beforeEach(() => {
        locationService.findPlaceCoordinates.and.returnValue(of(placeOnlyCoordinates));
        locationService.findPlaceAndDecimalCoordinates.and.returnValue(of(place));
        fixture.detectChanges();
      });

      it('should create the component', () => {
        expect(component).toBeTruthy();
      });

      it('should init the place object', () => {
        expect(component.place.value).toEqual(place);
      });
    });

    describe('and is not found', () => {
      beforeEach(() => {

        locationService.findPlaceCoordinates.and.callFake(() => {
          return throwError(() => new Error(LocationErrorCodes.API_ERROR));
        });
        locationService.findPlaceAndDecimalCoordinates.and.callFake(() => {
          return throwError(() => new Error(LocationErrorCodes.API_ERROR));
        });
        fixture.detectChanges();
      });

      it('should create the component', () => {
        expect(component).toBeTruthy();
      });

      it('should init the place object', () => {
        expect(component.invalidLocationErrorCode.value).toBe(LocationErrorCodes.API_ERROR);
      });
    });
  });

  describe('handleSexagesimalCoordinates', () => {
    const dms = "40° 26' 46\" N, 79° 58' 56\" W";
    const decimalCoords = { latitude: 40.44611111111111, longitude: -79.98222222222222 };

    beforeEach(() => {
      locationService.sexagesimalToDecimal.and.returnValue(decimalCoords);
      locationService.isValidDecimalCoordinatePair.and.returnValue(true);
      locationService.searchByCoordinates.and.returnValue(of('Test Place'));
    });

    it('should convert DMS to decimal and set the place if valid', () => {
      (component as any).handleSexagesimalCoordinates(dms);
      expect(locationService.sexagesimalToDecimal).toHaveBeenCalledWith(dms);
      expect(locationService.isValidDecimalCoordinatePair).toHaveBeenCalledWith(decimalCoords.latitude, decimalCoords.longitude);
      expect(locationService.searchByCoordinates).toHaveBeenCalledWith(decimalCoords);
      expect(component.place.value).toEqual({ coordinates: decimalCoords, displayName: 'Test Place' });
    });

    it('should set error if conversion returns null', () => {
      locationService.sexagesimalToDecimal.and.returnValue(null);
      (component as any).handleSexagesimalCoordinates(dms);
      expect(component.invalidLocationErrorCode.value).toBe(LocationErrorCodes.INVALID_COORDINATES);
    });

    it('should set error if coordinates are invalid', () => {
      locationService.isValidDecimalCoordinatePair.and.returnValue(false);
      (component as any).handleSexagesimalCoordinates(dms);
      expect(component.invalidLocationErrorCode.value).toBe(LocationErrorCodes.INVALID_COORDINATES);
    });

    it('should set error if searchByCoordinates throws', () => {
      locationService.searchByCoordinates.and.returnValue(throwError(() => new Error('Fake error')));
      (component as any).handleSexagesimalCoordinates(dms);
      expect(component.invalidLocationErrorCode.value).toBe('Fake error');
    });
  });

});
