import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { Timescale } from '../../models';

@Component({
  selector: 'app-timescale-selector',
  standalone: true,
  templateUrl: './timescale-selector.component.html',
  styleUrl: './timescale-selector.component.scss',
  imports: [FormsModule, NgSelectModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimescaleSelectorComponent {
  @Input() value: Timescale = 'day';
  @Output() scaleChange = new EventEmitter<Timescale>();
  @Output() today = new EventEmitter<void>();

  readonly options: { label: string; value: Timescale }[] = [
    { label: 'Day',   value: 'day' },
    { label: 'Week',  value: 'week' },
    { label: 'Month', value: 'month' },
  ];

  select(scale: Timescale): void {
    if (scale !== this.value) {
      this.scaleChange.emit(scale);
    }
  }
}
