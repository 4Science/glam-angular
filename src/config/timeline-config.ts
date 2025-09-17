import { Config } from './config.interface';

export type TimelineViewOrientation = 'vertical' | 'horizontal';

export class TimelineConfig implements Config {

  /**
   * The metadata field which holds the start date value for the timeline
   */
  startDateMetadataField?: string;

  /**
   * The metadata field which holds the end date value for the timeline
   */
  endDateMetadataField?: string;

  /**
   * The metadata field which holds the issued date value for the timeline
   */
  issuedDateMetadataField?: string;

  /**
   * The default orientation of the timeline view
   */
  defaultViewOrientation?: TimelineViewOrientation = 'horizontal';

  /**
   * Include the timeline view mode in the list of view modes provided in a search results page
   */
  enableSearchViewMode?: boolean = false;

  /**
   * A list of colors to be used for the interval items in the timeline
   */
  intervalItemsColors?: string[];

  /**
   * A list of colors to be used for dot (point) items in the timeline
   */
  dotItemsColors?: string[];

  /**
   * A list of metadata fields to be used to represent the authors of an item in the timeline
   */
  authorMetadata?: string[];

}
