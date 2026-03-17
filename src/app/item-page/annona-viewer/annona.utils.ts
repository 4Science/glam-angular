import { environment } from '../../../environments/environment';

/**
 * Gets the current language from the document's lang attribute.
 *
 * @returns The current language code (e.g., 'en', 'it')
 */
export const getCurrentLanguage = (): string => {
  return document.documentElement.lang || 'en';
};

/**
 * Builds the URL for the Annona IIIF viewer iframe.
 *
 * @param manifestUrl The URL of the IIIF manifest
 * @param language Optional language code. If not provided, uses the current document language
 * @param fullScreen Optional boolean to enable fullscreen mode
 * @returns The complete URL for the Annona viewer iframe with manifest and language parameters
 */
export const getAnnonaViewerUrl = (manifestUrl: string, language?: string, fullScreen?: boolean): string => {
  const nameSpace = environment.ui.nameSpace;
  const basePath = nameSpace.length > 1 ? `${nameSpace}/` : nameSpace;
  const lang = language || getCurrentLanguage();
  let url = `${basePath}iiif/annona/index.html?manifest=${manifestUrl}&lang=${lang}`;

  if (fullScreen === true) {
    url += '&fullScreen=true';
  }

  return url;
};

/**
 * Generates the IIIF manifest URL for a given item ID.
 *
 * @param itemId The UUID of the item
 * @returns The complete URL to the IIIF manifest endpoint
 */
export const getAnnonaManifestUrl = (itemId: string): string => {
  return `${environment.rest.baseUrl}/iiif/${itemId}/manifest`;
};

