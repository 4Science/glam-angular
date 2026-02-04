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
import {
  Observable,
  of,
} from 'rxjs';

import { environment } from '../../../environments/environment';
import { Item } from '../../core/shared/item.model';
import { SafeUrlPipe } from '../../shared/utils/safe-url-pipe';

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

  @Input() object: Item;

  /**
   * The url for the iframe.
   */
  iframeViewerUrl$: Observable<string>;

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
    if (isPlatformBrowser(this.platformId)){
      this.iframeViewerUrl$ = of( `${environment.ui.nameSpace}${environment.ui.nameSpace.length > 1 ? '/' : ''}iiif/annona/index.html?manifest=${this.getManifestUrl()}`);
    }
  }

  getManifestUrl(): string{
    return `${environment.rest.baseUrl}/api/storytelling/${this.object.id}/manifest`;
  }
}
