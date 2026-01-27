import { HttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';

import { LocationService } from './location.service';

describe('LocationService', () => {
  let service: LocationService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: HttpClient, useValue: {} },
      ],
    });
    service = TestBed.inject(LocationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('Test utility methods', () => {
    it('isCoordinateString() should validate coordinate strings correctly', () => {
      expect(service.isDecimalCoordinateString(null)).toBeFalse();             // invalid pattern
      expect(service.isDecimalCoordinateString(undefined)).toBeFalse();        // invalid pattern
      expect(service.isDecimalCoordinateString('qwerty')).toBeFalse();         // invalid pattern
      expect(service.isDecimalCoordinateString('45')).toBeFalse();             // invalid pattern, wrong array size
      expect(service.isDecimalCoordinateString('45,')).toBeFalse();            // invalid pattern, wrong array size
      expect(service.isDecimalCoordinateString(',45')).toBeFalse();            // invalid pattern, wrong array size
      expect(service.isDecimalCoordinateString('45,45')).toBeTrue();
      expect(service.isDecimalCoordinateString('45,45,')).toBeFalse();         // invalid pattern, wrong array size
      expect(service.isDecimalCoordinateString('45,45,45')).toBeFalse();       // invalid pattern, wrong array size
      expect(service.isDecimalCoordinateString('.0,.0')).toBeFalse();          // valid numbers, but invalid pattern
      expect(service.isDecimalCoordinateString('45.000,45.000')).toBeTrue();
      expect(service.isDecimalCoordinateString('45.000, 45.000')).toBeTrue();  // it contains a space but it can be trimmed
      expect(service.isDecimalCoordinateString('200,200')).toBeTrue();         // invalid numbers, but valid pattern
    });

    it('isValidCoordinateString() should validate coordinate strings and check for their values correctly', () => {
      expect(service.isValidCoordinateString('45,45')).toBeTrue();
      expect(service.isValidCoordinateString('200,200')).toBeFalse();    // valid pattern, invalid numbers
    });

    it('should validate coordinate pairs correctly', () => {
      expect(service.isValidDecimalCoordinatePair(0, 0)).toBeTrue();
      expect(service.isValidDecimalCoordinatePair(45, 45)).toBeTrue();
      expect(service.isValidDecimalCoordinatePair(-45, -45)).toBeTrue();
      expect(service.isValidDecimalCoordinatePair(200, 0)).toBeFalse();
      expect(service.isValidDecimalCoordinatePair(0, 200)).toBeFalse();
      expect(service.isValidDecimalCoordinatePair(-200, 0)).toBeFalse();
      expect(service.isValidDecimalCoordinatePair(0, -200)).toBeFalse();
      expect(service.isValidDecimalCoordinatePair(NaN, 0)).toBeFalse();
      expect(service.isValidDecimalCoordinatePair(0, NaN)).toBeFalse();
    });
  });

  describe('sexagesimalToDecimal', () => {
    it('should convert valid DMS coordinates to decimal (N, W)', () => {
      const dms = "40° 26' 46\" N, 79° 58' 56\" W";
      const result = service.sexagesimalToDecimal(dms);
      expect(result.latitude).toBeCloseTo(40.446111, 6);
      expect(result.longitude).toBeCloseTo(-79.982222, 6);
    });
    it('should convert valid DMS coordinates to decimal (S, E)', () => {
      const dms = "33° 51' 31\" S, 151° 12' 51\" E";
      const result = service.sexagesimalToDecimal(dms);
      expect(result.latitude).toBeCloseTo(-33.858611, 6);
      expect(result.longitude).toBeCloseTo(151.214167, 6);
    });
    it('should return null for invalid DMS string', () => {
      expect(service.sexagesimalToDecimal('invalid string')).toBeNull();
      expect(service.sexagesimalToDecimal('')).toBeNull();
      expect(service.sexagesimalToDecimal('40° 26\' 46\" N')).toBeNull(); // missing longitude
    });
    it('should handle missing direction gracefully', () => {
      // Should return positive values if no direction is present
      const dms = "40° 26' 46\", 79° 58' 56\"";
      const result = service.sexagesimalToDecimal(dms);
      expect(result.latitude).toBeCloseTo(40.446111, 6);
      expect(result.longitude).toBeCloseTo(79.982222, 6);
    });
  });
});
