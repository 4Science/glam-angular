import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  Input,
  OnInit,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { RouterModule } from '@angular/router';
import {
  NgbTooltip,
  NgbTooltipModule,
} from '@ng-bootstrap/ng-bootstrap';
import { TranslateModule } from '@ngx-translate/core';
import { Observable } from 'rxjs';

import { APP_CONFIG } from '../../../config/app-config.interface';
import { TimelineViewOrientation } from '../../../config/timeline-config';
import { RemoteData } from '../../core/data/remote-data';
import { Bitstream } from '../../core/shared/bitstream.model';
import { DSpaceObject } from '../../core/shared/dspace-object.model';
import { Item } from '../../core/shared/item.model';
import { ViewMode } from '../../core/shared/view-mode.model';
import { getItemPageRoute } from '../../item-page/item-page-routing-paths';
import { ThemedThumbnailComponent } from '../../thumbnail/themed-thumbnail.component';
import { BtnDisabledDirective } from '../btn-disabled.directive';
import { hasValue } from '../empty.util';
import { SearchResult } from '../search/models/search-result.model';
import { BcDateLabelPipe } from '../utils/bc-date-label.pipe';
import {
  formatBCDateFromOffset,
  labelForNextMonth,
  monthYearLabel,
  parseBCDate,
} from './bc-date.utils';

interface TimelineItem {
  id: string;
  title: string;
  description: string;
  thumbnail?: Observable<Bitstream | RemoteData<Bitstream>>;
  // Day offsets from 0001-01-01 (0-based), supports BCE via parseBCDate
  start: number;
  end?: number;
  // date strings
  startDateString?: string;
  endDateString?: string;
  url?: string;
  // UI styling (assigned at runtime)
  colorHex?: string;
  shadowCss?: string;
  connectorColorHex?: string;
  authors?: string;
}

@Component({
  changeDetection: ChangeDetectionStrategy.Default,
  encapsulation: ViewEncapsulation.Emulated,
  selector: 'ds-object-timeline',
  styleUrls: ['./object-timeline.component.scss'],
  templateUrl: './object-timeline.component.html',
  standalone: true,
  imports: [CommonModule, BtnDisabledDirective, ThemedThumbnailComponent, TranslateModule, NgbTooltipModule, RouterModule, BcDateLabelPipe],
})

export class ObjectTimelineComponent implements OnInit, AfterViewInit {

  protected appConfig = inject(APP_CONFIG);

  /**
   * The view mode of this component
   */
  viewMode = ViewMode.Timeline;

  /**
   * Incoming objects from search (ignored for now in favor of mock data for the initial mock-up)
   */
  @Input() objects: SearchResult<DSpaceObject>[] | null = null;

  @Input() direction: TimelineViewOrientation = this.appConfig.timelineViewer.defaultViewOrientation || 'horizontal';

  /** All items in the timeline (sorted by start desc) */
  items: TimelineItem[] = [];

  /** All rows (groups and separators) */
  entries: (TimelineItem[] | 'separator' | 'back-in-time')[] = [];
  /** Per-row pixel heights aligned with entries */
  elementGroupsPxSize: number[] = [];
  /** Per-row group ranges aligned with entries (null for separators) */
  rowRanges: ({ start: number; end: number } | null)[] = [];

  /** Precomputed scale ticks per row (empty for separators) */
  rowScaleTicks: { topPx: number; label: string; major: boolean }[][] = [];

  /** Currently selected item to show details */
  selectedId: string | null = null;

  /**
   * Currently selected item
   */
  selectedItem: TimelineItem;

  /** Scroll container reference */
  @ViewChild('rows', { static: false }) rowsEl?: ElementRef<HTMLDivElement>;
  /** Track container reference */
  @ViewChild('track', { static: false }) trackEl?: ElementRef<HTMLDivElement>;

  /** Navigation state (top/bottom) */
  atTop = true;
  atBottom = true;

  /** Minimum visual height for interval bars, as a percent of the group height */
  private readonly MIN_INTERVAL_PERCENT = 15;
  /** Overall container height in px (represents dataset span) */
  readonly containerHeightOrWidthPx = 3000;
  /** Vertical padding inside lanes (must match SCSS .lane padding) */
  private readonly LANE_PADDING_PX = 24;
  /** Ensure each group row has at least this height so inner space > 0 */
  private readonly MIN_GROUP_HEIGHT_PX = 120;
  /** Optional minimum separator height for visibility */
  private readonly MIN_SEPARATOR_HEIGHT_PX = 16;
  /** Fixed horizontal separator width (mirrors vertical fixed height) */
  readonly H_SEPARATOR_WIDTH_PX = 48;
  /** Ensure each group column in horizontal mode has at least this width */
  private readonly MIN_GROUP_WIDTH_HORIZONTAL_PX = 160;

  /** Max number of authors to show in card */
  private readonly MAX_AUTHORS = 2;

  readonly MAX_ITEM_GROUP_SIZE = 8; // max items per group before forcing a new group

  /**
   * The metadata to be used for the start date if non is present in the appConfig
   * @private
   */
  private readonly FALLBACK_METADATA = 'dc.date.issued';

  /** Dataset px per day (offset unit) */
  private pxPerUnit = 0;
  private datasetStart = 0;
  private datasetEnd = 0;

  // Cursor overlay (horizontal mode)
  cursorActive = false;
  cursorLabel = '';
  cursorOverSeparator = false;
  cursorGroupIndex: number | null = null; // active group under cursor
  cursorLocalX = 0; // x within the active group

  // Flag to indicate timeline dataset has been initialized
  datasetInitialized = false;

  intervalColors = this.appConfig.timelineViewer.intervalItemsColors || [];
  dotColors = this.appConfig.timelineViewer.dotItemsColors || [];

  intervalShadowColors = this.calculateShadowColors(this.intervalColors, 0.12);
  dotShadowColors = this.calculateShadowColors(this.dotColors, 0.15);

  ngOnInit(): void {
    this.items = this.mapItemsToTimeline();
    this.assignColorsToItems();

    this.items.sort((a, b) => b.start - a.start);
    this.buildEntriesWithProportions();
    this.calculateAndSaveScaleTicks();
    // Mark dataset as initialized after building entries and ticks
    this.datasetInitialized = true;
  }

  calculateShadowColors(colors: string[], alpha: number = 0.15): string[] {
    const hexToRgba = (hex: string, a: number): string => {
      if (!hex) {
        return `rgba(0,0,0,${a})`;
      }
      const h = hex.trim().replace(/^#/, '');
      let r = 0, g = 0, b = 0;
      if (h.length === 3) {
        r = parseInt(h[0] + h[0], 16);
        g = parseInt(h[1] + h[1], 16);
        b = parseInt(h[2] + h[2], 16);
      } else if (h.length >= 6) {
        r = parseInt(h.substring(0, 2), 16);
        g = parseInt(h.substring(2, 4), 16);
        b = parseInt(h.substring(4, 6), 16);
      }
      return `rgba(${r},${g},${b},${a})`;
    };

    return (colors || []).map((c) => `0 0 0 3px ${hexToRgba(c, alpha)}`);
  }

  assignColorsToItems(): void {
    // Prepare palettes with fallbacks
    const fallback = ['#8C54FF'];
    const intervalPalette = (this.intervalColors && this.intervalColors.length) ? this.intervalColors
      : (this.dotColors && this.dotColors.length) ? this.dotColors : fallback;
    const dotPalette = (this.dotColors && this.dotColors.length) ? this.dotColors
      : (this.intervalColors && this.intervalColors.length) ? this.intervalColors : fallback;

    // Ensure shadow palettes exist for each palette
    const intervalShadows = (this.intervalShadowColors && this.intervalShadowColors.length)
      ? this.intervalShadowColors
      : this.calculateShadowColors(intervalPalette, 0.12);
    const dotShadows = (this.dotShadowColors && this.dotShadowColors.length)
      ? this.dotShadowColors
      : this.calculateShadowColors(dotPalette, 0.15);

    // Assign per-item color + shadow by sequence index
    for (let i = 0; i < this.items.length; i++) {
      const it = this.items[i];
      const isInterval = it.end !== undefined;
      if (isInterval) {
        const color = intervalPalette[i % intervalPalette.length];
        const shadow = intervalShadows[i % intervalShadows.length];
        it.colorHex = color;
        it.shadowCss = shadow;
        it.connectorColorHex = color;
      } else {
        const color = dotPalette[i % dotPalette.length];
        const shadow = dotShadows[i % dotShadows.length];
        it.colorHex = color;
        it.shadowCss = shadow;
        it.connectorColorHex = color;
      }
    }
  }

  private calculateAndSaveScaleTicks(): void {
    // Show only two labels for the whole dataset: start and end (end labeled as next month)
    const groupIndexes = this.entries
      .map((e, i) => (e === 'separator' || e === 'back-in-time') ? -1 : i)
      .filter((i) => i >= 0);

    if (groupIndexes.length === 0) {
      this.rowScaleTicks = [];
      return;
    }

    const firstGroupIndex = groupIndexes[0];
    const lastGroupIndex = groupIndexes[groupIndexes.length - 1];

    const startLabel = monthYearLabel(this.datasetStart);
    const endLabel = labelForNextMonth(this.datasetEnd);

    this.rowScaleTicks = this.entries.map((entry, index) => {
      if (entry === 'separator' || entry === 'back-in-time') {
        return [];
      }
      const rowH = this.elementGroupsPxSize[index] ?? 0;
      const inner = Math.max(0, rowH - 2 * this.LANE_PADDING_PX);
      if (inner <= 0) {
        return [];
      }
      const ticks: { topPx: number; label: string; major: boolean }[] = [];

      const additionalGapIfHorizontal = this.direction === 'horizontal' ? 8 : 0;

      const startTop = Math.round(this.LANE_PADDING_PX - additionalGapIfHorizontal);
      const endTop = Math.round(this.LANE_PADDING_PX + inner - additionalGapIfHorizontal);

      if (firstGroupIndex === lastGroupIndex && index === firstGroupIndex) {
        // Single group: show both labels in this group
        ticks.push({ topPx: startTop, label: startLabel, major: true });
        ticks.push({ topPx: endTop, label: endLabel, major: true });
      } else if (index === firstGroupIndex) {
        ticks.push({ topPx: startTop, label: startLabel, major: true });
      } else if (index === lastGroupIndex) {
        ticks.push({ topPx: endTop, label: endLabel, major: true });
      }

      return ticks;
    });
  }

  private buildEntriesWithProportions(): void {
    // Build groups by overlap and ignore any separators returned
    const groupsOnly = this.groupByContemporary(this.items);

    if (groupsOnly.length === 0) {
      this.entries = [];
      this.elementGroupsPxSize = [];
      this.rowRanges = [];
      this.pxPerUnit = 0;
      this.datasetStart = 0;
      this.datasetEnd = 0;
      return;
    }

    const limitedGroupsOnly: { groups: TimelineItem[], separator: 'separator' | 'back-in-time' }[] = [];
    for (const group of groupsOnly) {
      if (group.length <= this.MAX_ITEM_GROUP_SIZE) {
        limitedGroupsOnly.push({ groups: group, separator: 'separator' });
      } else {
        // Split into subgroups of max size
        for (let i = 0; i < group.length; i += this.MAX_ITEM_GROUP_SIZE) {
          const sub = group.slice(i, i + this.MAX_ITEM_GROUP_SIZE);
          limitedGroupsOnly.push({
            groups: sub,
            separator: i + this.MAX_ITEM_GROUP_SIZE < group.length ? 'back-in-time' : 'separator',
          });
        }
      }
    }

    // Compute ranges per group (in day offsets)
    const ranges = limitedGroupsOnly
      .map(g => g.groups)
      .map((arr) => {
        let min = Infinity;
        let max = -Infinity;
        for (const it of arr) {
          const s = it.start;
          const e = (it.end ?? it.start);
          min = Math.min(min, Math.min(s, e));
          max = Math.max(max, Math.max(s, e));
        }
        if (!isFinite(min) || !isFinite(max)) {
          min = 0;
          max = 0;
        }
        return { start: min, end: max };
      });

    // Dataset range and scale
    this.datasetStart = Math.min(...ranges.map(r => r.start));
    this.datasetEnd = Math.max(...ranges.map(r => r.end));
    const span = Math.max(1, this.datasetEnd - this.datasetStart);
    this.pxPerUnit = this.containerHeightOrWidthPx / span;

    // Interleave groups and separators, computing heights/widths
    const newEntries: (TimelineItem[] | 'separator' | 'back-in-time')[] = [];
    const heights: number[] = [];
    const rowRanges: ({ start: number; end: number } | null)[] = [];

    for (let i = 0; i < limitedGroupsOnly.length; i++) {
      const gItems = limitedGroupsOnly[i].groups;
      const r = ranges[i];
      const gUnits = Math.max(0, r.end - r.start);
      const gPxRaw = Math.ceil(gUnits * this.pxPerUnit);
      let gPx = Math.max(this.MIN_GROUP_HEIGHT_PX, gPxRaw);
      if (this.direction === 'horizontal') {
        gPx = Math.max(gPx, this.MIN_GROUP_WIDTH_HORIZONTAL_PX);
      }

      newEntries.push(gItems);
      heights.push(gPx);
      rowRanges.push(r);

      if (i < limitedGroupsOnly.length - 1) {
        const next = ranges[i + 1];
        const gapUnits = Math.max(0, next.start - r.end);
        const gapPxRaw = Math.ceil(gapUnits * this.pxPerUnit);
        const gapPx = Math.max(this.MIN_SEPARATOR_HEIGHT_PX, gapPxRaw);
        newEntries.push(limitedGroupsOnly[i].separator);
        heights.push(gapPx);
        rowRanges.push(null);
      }
    }

    this.entries = newEntries;
    this.elementGroupsPxSize = heights;
    this.rowRanges = rowRanges;
  }

  ngAfterViewInit(): void {
    // Initialize nav state once view is ready
    queueMicrotask(() => this.updateNavState());
  }

  onArrowUp(): void {
    const el = this.rowsEl?.nativeElement;
    if (!el) {
      return;
    }
    el.scrollBy({ top: -el.clientHeight, left: 0 });
    this.updateNavStateSoon();
  }

  onArrowDown(): void {
    const el = this.rowsEl?.nativeElement;
    if (!el) {
      return;
    }
    el.scrollBy({ top: el.clientHeight, left: 0 });
    this.updateNavStateSoon();
  }

  // Horizontal navigation (added)
  onArrowLeft(): void {
    if (this.direction !== 'horizontal') {
      return;
    }
    const el = this.rowsEl?.nativeElement;
    if (!el) {
      return;
    }
    // scroll to start
    el.scrollBy({ left: -el.scrollWidth, top: 0 });
    this.updateNavStateSoon();
  }

  onArrowRight(): void {
    if (this.direction !== 'horizontal') {
      return;
    }
    const el = this.rowsEl?.nativeElement;
    if (!el) {
      return;
    }
    //scroll to end
    el.scrollBy({ left: el.scrollWidth, top: 0 });
    this.updateNavStateSoon();
  }

  onScroll(): void {
    this.updateNavState();
  }

  // Mouse hover for cursor overlay in horizontal mode
  onMouseEnter(): void {
    if (this.direction === 'horizontal') {
      this.cursorActive = true;
    }
  }

  onMouseLeave(): void {
    if (this.direction === 'horizontal') {
      this.cursorActive = false;
      this.cursorGroupIndex = null;
      this.cursorOverSeparator = false;
    }
  }

  onMouseMove(event: MouseEvent): void {
    if (this.direction !== 'horizontal') {
      return;
    }
    const el = this.trackEl?.nativeElement;
    if (!el) {
      return;
    }
    const rect = el.getBoundingClientRect();
    const xInView = event.clientX - rect.left; // within visible viewport
    const contentX = Math.max(0, Math.min(el.scrollWidth, xInView + el.scrollLeft));

    const hit = this.cursorHit(contentX);
    this.cursorOverSeparator = hit.inSeparator;
    if (hit.inSeparator) {
      this.cursorGroupIndex = null;
      return;
    }
    this.cursorGroupIndex = hit.groupIndex ?? null;
    this.cursorLocalX = hit.localX ?? 0;
    if (hasValue(hit.dateOffset)) {
      this.cursorLabel = monthYearLabel(hit.dateOffset);
    }
  }

  private cursorHit(contentX: number): {
    dateOffset: number | null;
    inSeparator: boolean;
    groupIndex?: number;
    localX?: number
  } {
    // Map content X (including scrolled area) to dataset day offset within a group; hide over separators
    let acc = 0;

    for (let i = 0; i < this.entries.length; i++) {
      const entry = this.entries[i];
      const isSep = entry === 'separator' || entry === 'back-in-time';
      const w = isSep ? this.H_SEPARATOR_WIDTH_PX : (this.elementGroupsPxSize[i] || 0);
      const nextAcc = acc + w;

      if (contentX < nextAcc) {
        if (isSep) {
          return { dateOffset: null, inSeparator: true };
        }
        // Inside a group: invert padding mapping using that group's start/end only
        const range = this.rowRanges[i];
        if (!range) {
          return { dateOffset: null, inSeparator: false, groupIndex: i, localX: 0 };
        }
        const groupWidth = w;
        const inner = Math.max(0, groupWidth - 2 * this.LANE_PADDING_PX);
        const localX = Math.max(0, Math.min(groupWidth, contentX - acc));
        let frac: number;
        if (inner <= 0 || localX <= this.LANE_PADDING_PX) {
          frac = 0;
        } else if (localX >= groupWidth - this.LANE_PADDING_PX) {
          frac = 1;
        } else {
          frac = (localX - this.LANE_PADDING_PX) / inner;
        }
        const t = Math.round(range.start + frac * (range.end - range.start));
        return { dateOffset: t, inSeparator: false, groupIndex: i, localX };
      }

      acc = nextAcc;
    }

    // Past the end: clamp to dataset end
    return { dateOffset: this.datasetEnd, inSeparator: false };
  }

  onWheel(_event: WheelEvent): void {
    // Simple: let the browser handle scrolling; just update nav state soon
    this.updateNavStateSoon();
  }

  select(item: TimelineItem): void {
    this.selectedId = this.selectedId === item.id ? null : item.id;
  }

  selectItem(item: TimelineItem, tooltip: NgbTooltip): void {
    this.selectedItem = item;
    tooltip.toggle();
  }

  isSelected(item: TimelineItem): boolean {
    return this.selectedId === item.id;
  }

  private updateNavState(): void {
    const el = this.rowsEl?.nativeElement;
    if (!el) {
      this.atTop = true;
      this.atBottom = true;
      return;
    }
    if (this.direction === 'vertical') {
      const scrollTop = Math.round(el.scrollTop);
      const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
      this.atTop = scrollTop <= 0;
      this.atBottom = scrollTop >= maxScroll - 1;
    } else {
      const scrollLeft = Math.round(el.scrollLeft);
      const maxScrollX = Math.max(0, el.scrollWidth - el.clientWidth);
      this.atTop = scrollLeft <= 0;      // reuse flags for start
      this.atBottom = scrollLeft >= maxScrollX - 1; // reuse flags for end
    }
  }

  private updateNavStateSoon(): void {
    // Wait a tick for scroll to apply
    setTimeout(() => this.updateNavState());
  }

  trackEntry(index: number, entry: TimelineItem[] | 'separator' | 'back-in-time'): string {
    if (entry === 'separator' || entry === 'back-in-time') {
      return `sep-${index}`;
    }
    const first = entry[0];
    return first ? this.dayKey(first.start) : `row-${index}`;
  }

  trackItem(_: number, it: TimelineItem): string {
    return it.id;
  }

  // Side assignment: alternate items to left/right by index for a balanced layout
  leftItems(entry: TimelineItem[]): TimelineItem[] {
    return entry.filter((_, i) => i % 2 === 0);
  }

  rightItems(entry: TimelineItem[]): TimelineItem[] {
    return entry.filter((_, i) => i % 2 === 1);
  }

  // Pixel-based top for items within a group row (using day offsets)
  computeTopPxAt(index: number, it: TimelineItem): number {
    const range = this.rowRanges[index];
    if (!range) {
      return 0;
    }
    const rowH = this.elementGroupsPxSize[index] ?? 0;
    const inner = Math.max(0, rowH - 2 * this.LANE_PADDING_PX);
    const span = Math.max(1, range.end - range.start);
    const s = it.start;
    const clamped = Math.max(range.start, Math.min(range.end, s));
    const frac = (clamped - range.start) / span;
    return Math.round(this.LANE_PADDING_PX + frac * inner);
  }

  // Pixel-based height for interval bars within a group row
  computeHeightPxAt(index: number, it: TimelineItem): number {
    if (it.end === undefined) {
      return 0;
    }
    const range = this.rowRanges[index];
    if (!range) {
      return 0;
    }
    const rowH = this.elementGroupsPxSize[index] ?? 0;
    const inner = Math.max(0, rowH - 2 * this.LANE_PADDING_PX);
    const span = Math.max(1, range.end - range.start);
    const s = it.start;
    const e = it.end;
    const clampedS = Math.max(range.start, Math.min(range.end, s));
    const clampedE = Math.max(range.start, Math.min(range.end, e));
    const fracHeight = Math.max(0, (clampedE - clampedS) / span);
    const raw = fracHeight * inner;
    const available = inner - (this.computeTopPxAt(index, it) - this.LANE_PADDING_PX);
    const minPx = Math.max(6, Math.round((this.MIN_INTERVAL_PERCENT / 100) * inner));
    return Math.round(Math.max(minPx, Math.min(raw, available)));
  }

  // Pixel-based top for where the card should be anchored: for points at the dot, for intervals at the bar center
  computeCardTopPxAt(index: number, it: TimelineItem): number {
    const top = this.computeTopPxAt(index, it);
    if (it.end === undefined) {
      return top;
    }
    const h = this.computeHeightPxAt(index, it);
    return top + Math.round(h / 2);
  }

  // Horizontal helpers reuse vertical math where dimension semantics swap
  computeLeftPxAt(index: number, it: TimelineItem): number {
    return this.computeTopPxAt(index, it);
  }

  computeWidthPxAt(index: number, it: TimelineItem): number {
    return this.computeHeightPxAt(index, it);
  }

  private dayKey(offset: number): string {
    return formatBCDateFromOffset(offset) ?? `day-${offset}`;
  }

  // Group items into clusters where their day-based ranges overlap at least one day.
  groupByContemporary(items: TimelineItem[]): TimelineItem[][] {
    interface Norm {
      item: TimelineItem;
      startDay: number;
      endDay: number;
    }

    interface GroupMeta {
      items: TimelineItem[];
      startDay: number;
      endDay: number;
    }

    const norm: Norm[] = items.map((it) => {
      const s = it.start;
      const e = it.end !== undefined ? it.end : s;
      const startDay = Math.min(s, e);
      const endDay = Math.max(s, e);
      return { item: it, startDay, endDay };
    }).sort((a, b) => a.startDay - b.startDay || a.endDay - b.endDay);

    const groups: GroupMeta[] = [];
    if (norm.length === 0) {
      return [];
    }

    let curr: GroupMeta = { items: [], startDay: norm[0].startDay, endDay: norm[0].endDay };
    curr.items.push(norm[0].item);

    for (let i = 1; i < norm.length; i++) {
      const n = norm[i];
      if (n.startDay <= curr.endDay) {
        // Overlaps current group
        curr.items.push(n.item);
        curr.endDay = Math.max(curr.endDay, n.endDay);
        curr.startDay = Math.min(curr.startDay, n.startDay);
      } else {
        // Finalize current group (sort by start date ascending for internal order)
        curr.items.sort((a, b) => a.start - b.start);
        groups.push(curr);
        // Start a new group
        curr = { items: [n.item], startDay: n.startDay, endDay: n.endDay };
      }
    }

    // Push the last group
    curr.items.sort((a, b) => a.start - b.start);
    groups.push(curr);

    return groups.map(g => g.items);
  }

  private mapItemsToTimeline(): TimelineItem[] {
    if (!this.objects || this.objects.length === 0) {
      return [];
    }
    return this.objects.map((object) => {
      const dso = object.indexableObject;

      const startStr = this.appConfig.timelineViewer.startDateMetadataField
        ? dso.firstMetadataValue(this.appConfig.timelineViewer.startDateMetadataField)
        : undefined;
      const issuedStr = this.appConfig.timelineViewer.issuedDateMetadataField
        ? dso.firstMetadataValue(this.appConfig.timelineViewer.issuedDateMetadataField)
        : undefined;
      let endStr = this.appConfig.timelineViewer.endDateMetadataField
        ? dso.firstMetadataValue(this.appConfig.timelineViewer.endDateMetadataField)
        : undefined;

      const startOffset = this.getItemStartOffset(startStr, issuedStr, dso.firstMetadataValue(this.FALLBACK_METADATA));
      let endOffset = hasValue(endStr) ? parseBCDate(endStr) ?? undefined : undefined;

      if (startOffset === endOffset) {
        endOffset = undefined; // treat equal start/end as a point in time
        endStr = undefined;
      }

      let authors = dso.allMetadataValues(this.appConfig.searchResult.authorMetadata);
      if (authors.length > this.MAX_AUTHORS) {
        authors = authors.slice(0, this.MAX_AUTHORS);
        authors.push('et al.');
      }

      return {
        id: dso.uuid,
        title: dso.firstMetadataValue('dc.title'),
        description: dso.firstMetadataValue('dc.description.abstract'),
        thumbnail: (dso as Item).thumbnail,
        start: startOffset as number,
        startDateString: startStr || issuedStr,
        url: getItemPageRoute(dso as Item),
        end: endOffset,
        endDateString: endStr,
        authors: authors.join(', '),
      } as TimelineItem;
    }).filter(timeline => hasValue(timeline.start));
  }

  private getItemStartOffset(startStr?: string, issuedStr?: string, fallbackStr?: string): number | undefined {
    const tryParse = (s?: string) => hasValue(s) ? parseBCDate(s!) : null;
    return (tryParse(startStr) ?? tryParse(issuedStr) ?? tryParse(fallbackStr) ?? undefined) as number | undefined;
  }
}
