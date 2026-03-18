import {
  AsyncPipe,
  NgFor,
  NgIf,
} from '@angular/common';
import { Component } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { PieChartModule } from '@swimlane/ngx-charts';

import { fadeIn } from '../../../shared/animations/fade';
import { ChartSeries } from '../../models/chart-series';
import { AbstractChartComponent } from '../abstract-chart/abstract-chart.component';

@Component({
  selector: 'ds-pie-chart',
  styleUrls: ['./pie-chart.component.scss'],
  templateUrl: './pie-chart.component.html',
  animations: [fadeIn],
  standalone: true,
  imports: [PieChartModule, AsyncPipe, NgIf, NgFor, TranslateModule],
})
export class PieChartComponent extends AbstractChartComponent {
  /**
   * flag to show/hide Labels on  Chart.
   */
  showLabels = true;

  /**
   * Calculate percentage for accessibility table
   * @param item Current chart item
   * @param data All chart data
   * @returns Percentage as a rounded number
   */
  calculatePercentage(item: ChartSeries, data: ChartSeries[]): number {
    const total = data.reduce((sum, dataItem) => sum + Number(dataItem.value), 0);
    return Math.round((Number(item.value) / total) * 100);
  }
}
