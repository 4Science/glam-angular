import { Config } from './config.interface';

export interface StorytellingConfig extends Config {
  canvasIdMetadata: string
  canvasNameMetadata: string
  relatedItemMetadata: string
}
