import { VideojsService } from './videojs.service';

export class ServerVideojsService implements VideojsService {

  /**
   * Return an instance of videojs player for video media
   */
  initAudioPlayer(_element?: HTMLElement, _mediaItem?: any, _language?: string): any {
    return null;
  }

  /**
   * Return an instance of videojs player for video media
   */
  initVideoPlayer(_element?: HTMLElement, _mediaItem?: any, _language?: string): any {
    return null;
  }

  loadLanguage(_language?: string): Promise<void> {
    return Promise.resolve();
  }
}
