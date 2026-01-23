import {
  AsyncPipe,
  isPlatformBrowser,
} from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Inject,
  Input, OnInit,
  PLATFORM_ID,
} from '@angular/core';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { TranslateModule } from '@ngx-translate/core';

import {
  APP_CONFIG,
  AppConfig,
} from '../../../config/app-config.interface';

import {
  NativeWindowRef,
  NativeWindowService,
} from '../../core/services/window.service';
import { Item } from '../../core/shared/item.model';
import { SafeUrlPipe } from '../../shared/utils/safe-url-pipe';
import { Observable, of } from "rxjs";
import { environment } from "../../../environments/environment";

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


  constructor(
    @Inject(PLATFORM_ID) private platformId: any,
  ) {

  }

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)){
      // TODO: implement logic to pass manifest URL to Annona viewer via search params of the iframe URL
      this.iframeViewerUrl$ = of( `${environment.ui.nameSpace}${environment.ui.nameSpace.length > 1 ? '/' : ''}iiif/annona/index.html`)
    }
  }
}
