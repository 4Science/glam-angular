import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { createSuccessfulRemoteDataObject } from '../../shared/remote-data.utils';
import { createPaginatedList } from '../../shared/testing/utils.test';
import { followLink } from '../../shared/utils/follow-link-config.model';
import {
  BitstreamDataService,
  MetadataFilter,
} from '../data/bitstream-data.service';
import { Bitstream } from '../shared/bitstream.model';
import { Item } from '../shared/item.model';
import { BitstreamImagesService } from './bitstream-images.service';

describe('BitstreamImagesService', () => {
  let service: BitstreamImagesService;
  let bitstreamDataService: jasmine.SpyObj<BitstreamDataService>;

  beforeEach(() => {
    const spy = jasmine.createSpyObj('BitstreamDataService', ['showableByItem', 'findPrimaryBitstreamByItemAndName']);
    TestBed.configureTestingModule({
      providers: [
        BitstreamImagesService,
        { provide: BitstreamDataService, useValue: spy },
      ],
    });
    service = TestBed.inject(BitstreamImagesService);
    bitstreamDataService = TestBed.inject(BitstreamDataService) as jasmine.SpyObj<BitstreamDataService>;
  });

  it('Should return a map of item UUIDs to image hrefs for original bundle', (done) => {
    const items = [{ uuid: 'item1' } as Item];
    const bitstream = { _links: { content: { href: 'image1.jpg' } }, format: of(createSuccessfulRemoteDataObject({ mimetype: 'image/jpeg' })) } as Bitstream;
    bitstreamDataService.showableByItem.and.returnValue(of(createSuccessfulRemoteDataObject(createPaginatedList([bitstream]))));

    service.getItemToImageMap(items).subscribe(result => {
      expect(result.get('item1')).toBe('image1.jpg');
      done();
    });
  });

  it('Should return a map of item UUIDs to image hrefs for non-original bundle', (done) => {
    const items = [{ uuid: 'item1' } as Item];
    const bitstream = { name: 'bitstream1', _links: { content: { href: 'image1.jpg' } }, format: of(createSuccessfulRemoteDataObject({ mimetype: 'image/jpeg' })) } as Bitstream;
    bitstreamDataService.findPrimaryBitstreamByItemAndName.and.returnValue(of(null));
    bitstreamDataService.showableByItem.and.returnValue(of(createSuccessfulRemoteDataObject(createPaginatedList([bitstream]))));

    service.getPrimaryBitstreamInNonOriginalBundleItemToImageMap(items, 'THUMBNAIL').subscribe(result => {
      expect(result.get('item1')).toBe('image1.jpg');
      done();
    });
  });

  it('Should handle empty items array correctly', (done) => {
    const items: Item[] = [];
    service.getItemToImageMap(items).subscribe(result => {
      expect(result.size).toBe(0);
      done();
    });
  });

  it('Should handle null bundle correctly', (done) => {
    const items = [{ uuid: 'item1' } as Item];
    const bitstream = { _links: { content: { href: 'image1.jpg' } }, format: of(createSuccessfulRemoteDataObject({ mimetype: 'image/jpeg' })) } as Bitstream;
    bitstreamDataService.showableByItem.and.returnValue(of(createSuccessfulRemoteDataObject(createPaginatedList([bitstream]))));

    service.getItemToImageMap(items, null).subscribe(result => {
      expect(result.get('item1')).toBe('image1.jpg');
      done();
    });
  });

  it('Should use primary bitstream if available', (done) => {
    const items = [{ uuid: 'item1' } as Item];

    const primaryBitstream = {
      uuid: 'primary-bitstream-uuid',
      name: 'primary-image',
      _links: { content: { href: 'primary.jpg' } },
      format: of(createSuccessfulRemoteDataObject({ mimetype: 'image/jpeg' })),
    } as Bitstream;

    const titleFilter: MetadataFilter = {
      metadataName: 'dc.title',
      metadataValue: `(${primaryBitstream.name}.*)`,
    };

    bitstreamDataService.findPrimaryBitstreamByItemAndName.and.returnValue(of(primaryBitstream));
    bitstreamDataService.showableByItem.and.returnValue(of(createSuccessfulRemoteDataObject(createPaginatedList([primaryBitstream]))));

    service.getPrimaryBitstreamInNonOriginalBundleItemToImageMap(items, 'BRANDED_PREVIEW').subscribe(() => {
      expect(bitstreamDataService.showableByItem).toHaveBeenCalledWith(
        'item1',
        'BRANDED_PREVIEW',
        [titleFilter],
        {},
        true,
        true,
        followLink('format'),
      );
      done();
    });
  });

  it('Should fallback to first image in original bundle if no primary is present', (done) => {
    const items = [{ uuid: 'item1' } as Item];

    const originalBitstream = {
      name: 'original-image',
      _links: { content: { href: 'fallback.jpg' } },
      format: of(createSuccessfulRemoteDataObject({ mimetype: 'image/png' })),
    } as Bitstream;

    bitstreamDataService.findPrimaryBitstreamByItemAndName.and.returnValue(of(null));
    bitstreamDataService.showableByItem.and.returnValue(of(createSuccessfulRemoteDataObject(createPaginatedList([originalBitstream]))));

    service.getPrimaryBitstreamInNonOriginalBundleItemToImageMap(items).subscribe(fallbackResult => {
      expect(fallbackResult.get('item1')).toBe('fallback.jpg');
      done();
    });
  });

  it('should escape parenthesis in bitstream titles when creating metadata filter', (done) => {
    const items = [{ uuid: 'item1' } as Item];

    const originalBitstream = {
      name: 'image(title)',
      _links: { content: { href: 'escaped.jpg' } },
      format: of(createSuccessfulRemoteDataObject({ mimetype: 'image/png' })),
    } as Bitstream;
    bitstreamDataService.findPrimaryBitstreamByItemAndName.and.returnValue(of(null));
    bitstreamDataService.showableByItem.and.returnValue(of(createSuccessfulRemoteDataObject(createPaginatedList([originalBitstream]))));

    service.getPrimaryBitstreamInNonOriginalBundleItemToImageMap(items).subscribe(() => {
      const expectedFilter: MetadataFilter = {
        metadataName: 'dc.title',
        metadataValue: '(image\\(title\\).*)',
      };
      expect(bitstreamDataService.showableByItem).toHaveBeenCalledWith(
        'item1',
        'BRANDED_PREVIEW',
        [expectedFilter],
        {},
        true,
        true,
        followLink('format'),
      );
      done();
    });
  });


});
