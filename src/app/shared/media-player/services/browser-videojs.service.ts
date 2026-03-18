import 'videojs-hls-quality-selector';
import 'videojs-contrib-quality-levels';

import videojs from 'video.js';
import Wavesurfer from 'videojs-wavesurfer/dist/videojs.wavesurfer.js';

import { MediaViewerItem } from '../../../core/shared/media-viewer-item.model';
import { VideojsService } from './videojs.service';

export class BrowserVideojsService implements VideojsService {

  plugin = Wavesurfer;

  private loadedLanguages = new Set<string>();

  /**
   * The config object for audio player
   * @private
   */
  configAudio = {
    controls: true,
    bigPlayButton: false,
    autoplay: false,
    responsive: true,
    fluid: true,
    loop: false,
    plugins: {
      wavesurfer: {
        backend: 'MediaElement',
        debug: true,
        waveColor: 'green',
        progressColor: 'grey',
        cursorColor: 'grey',
        hideScrollbar: true,
        barHeight: 0.00002,
      },
    },
  };

  /**
   * The config object for video player
   * @private
   */
  configVideo = {
    controls: true,
    bigPlayButton: true,
    autoplay: false,
    loop: false,
    with: 600,
    height: 480,
    responsive: true,
    fluid: true,
  };

  /**
   * Ensure the videojs language pack is loaded for the given language.
   */
  async loadLanguage(language?: string): Promise<void> {
    const normalizedLanguage = this.normalizeLanguage(language);
    if (!normalizedLanguage || normalizedLanguage === 'en' || this.loadedLanguages.has(normalizedLanguage)) {
      return;
    }

    this.ensureVideojsGlobal();

    try {
      await import(`video.js/dist/lang/${normalizedLanguage}.js`);
      this.loadedLanguages.add(normalizedLanguage);
    } catch (error) {
      const baseLanguage = normalizedLanguage.split('-')[0];
      if (baseLanguage && baseLanguage !== normalizedLanguage && !this.loadedLanguages.has(baseLanguage)) {
        try {
          await import(`video.js/dist/lang/${baseLanguage}.js`);
          this.loadedLanguages.add(baseLanguage);
        } catch (fallbackError) {
          // Leave fallback to videojs default language.
        }
      }
    }
  }

  /**
   * Return an instance of videojs player for audio media
   */
  initAudioPlayer(element: HTMLElement, mediaItem: MediaViewerItem, language?: string): any {
    const audioOptions = language ? { ...this.configAudio, language: this.normalizeLanguage(language) } : this.configAudio;
    const audioPlayer: any = videojs(element, audioOptions, () => {
      audioPlayer.src({
        src: mediaItem?.manifestUrl,
        type: 'application/dash+xml',
        peaks: mediaItem?.bitstream?.firstMetadataValue('bitstream.audio.peaks'),
      });
    });

    return audioPlayer;
  }

  /**
   * Return an instance of videojs player for video media
   */
  initVideoPlayer(element: HTMLElement, mediaItem: MediaViewerItem, language?: string): any {
    const videoOptions = language ? { ...this.configVideo, language: this.normalizeLanguage(language) } : this.configVideo;
    const videoPlayer = videojs(element, videoOptions, () => {
      videoPlayer.src({ src: mediaItem?.manifestUrl, type: 'application/dash+xml' });
    });

    videoPlayer.ready(() => {
      if ((videoPlayer as any).hlsQualitySelector) {
        (videoPlayer as any).hlsQualitySelector();
      }
    });

    return videoPlayer;
  }

  private normalizeLanguage(language?: string): string {
    return language?.toLowerCase().replace('_', '-') || 'en';
  }

  private ensureVideojsGlobal(): void {
    const globalObject: any = typeof globalThis !== 'undefined' ? globalThis : window;
    if (!globalObject.videojs) {
      globalObject.videojs = videojs;
    }
  }

}
