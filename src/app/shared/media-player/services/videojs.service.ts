import { MediaViewerItem } from '../../../core/shared/media-viewer-item.model';

export interface VideojsService {

  /**
   * Ensure the videojs language pack is loaded for the given language.
   */
  loadLanguage(language?: string): Promise<void>;

  /**
   * Return an instance of videojs player for video media
   */
  initAudioPlayer(element: HTMLElement, mediaItem: MediaViewerItem, language?: string): any;

  /**
   * Return an instance of videojs player for video media
   */
  initVideoPlayer(element: HTMLElement, mediaItem: MediaViewerItem, language?: string): any;
}
