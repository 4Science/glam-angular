import {
  AsyncPipe,
  isPlatformBrowser,
} from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Inject,
  Input,
  isDevMode,
  OnInit,
  PLATFORM_ID,
} from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

import { Item } from '../../core/shared/item.model';
import { SafeUrlPipe } from '../../shared/utils/safe-url-pipe';
import {
  getAnnonaManifestUrl,
  getAnnonaViewerUrl,
} from './annona.utils';

@Component({
  selector: 'ds-annona-viewer',
  styleUrls: ['./annona-viewer.component.scss'],
  templateUrl: './annona-viewer.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TranslateModule,
    AsyncPipe,
    SafeUrlPipe,
  ],
  standalone: true,
})
export class AnnonaViewerComponent implements OnInit {

  @Input() item: Item;

  /**
   * The url for the iframe.
   */
  iframeViewerUrl: string;

  /**
   * Whether the app is in prod mode
   */
  isProd: boolean;


  constructor(
    @Inject(PLATFORM_ID) private platformId: any,
  ) {
    this.isProd = !isDevMode();
  }

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      const manifestUrl = getAnnonaManifestUrl(this.item.id);
      this.iframeViewerUrl = getAnnonaViewerUrl(manifestUrl);
    }
  }
}
