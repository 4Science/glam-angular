import {
  Component,
  Input,
} from '@angular/core';

import { Item } from '../../core/shared/item.model';
import {
  getAnnonaManifestUrl,
  getAnnonaViewerUrl,
} from '../../item-page/annona-viewer/annona.utils';

/**
 * Component that displays a storytelling overlay with an SVG mask and book icon.
 * Used to create a visual effect where the background image is visible through a circular cutout.
 * Can optionally be made clickable to navigate to the story viewer.
 */
@Component({
  selector: 'ds-storytelling-overlay',
  templateUrl: './storytelling-overlay.component.html',
  styleUrls: ['./storytelling-overlay.component.scss'],
  standalone: true,
})
export class StorytellingOverlayComponent {
  /**
   * Optional item to make the overlay clickable and navigate to story viewer
   */
  @Input() item?: Item;

  /**
   * Whether to apply border radius to the overlay rect elements. Default is true.
   */
  @Input() borderRadius = true;

  /**
   * Navigate to the story viewer for the given item
   */
  navigateToStory(): void {
    if (this.item) {
      const manifestUrl = getAnnonaManifestUrl(this.item.id);
      const viewerUrl = getAnnonaViewerUrl(manifestUrl, undefined, true);
      window.open(viewerUrl, '_blank');
    }
  }
}

