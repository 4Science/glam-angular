import { Component } from '@angular/core';

import { BcDateLabelPipe } from '../../../../../../../shared/utils/bc-date-label.pipe';
import { RenderingTypeValueModelComponent } from '../rendering-type-value.model';

/**
 * This component renders date metadata fields with B.C. support
 */
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'span[ds-bc-date]',
  templateUrl: './bc-date.component.html',
  styleUrls: ['./bc-date.component.scss'],
  standalone: true,
  imports: [BcDateLabelPipe],
})
export class BcDateComponent extends RenderingTypeValueModelComponent {

}

