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
import { DomSanitizer } from '@angular/platform-browser';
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
    private sanitizer: DomSanitizer,
    @Inject(APP_CONFIG) private appConfig: AppConfig,
    @Inject(PLATFORM_ID) private platformId: any,
    @Inject(NativeWindowService) protected _window: NativeWindowRef,
  ) {

  }

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)){
      this.iframeViewerUrl$ = of(`${environment.ui.nameSpace}${environment.ui.nameSpace.length > 1 ? '/' : ''}` + `iiif/annona/index.html`)
    }
  }
}
