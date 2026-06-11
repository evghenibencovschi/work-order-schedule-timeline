import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { TimelineGeometry, TimelineColumn, Timescale } from '../../models';
import { TimelineDatePipe } from '../../pipes/timeline-date.pipe';

@Component({
  selector: 'app-timeline-header',
  standalone: true,
  templateUrl: './timeline-header.component.html',
  styleUrl: './timeline-header.component.scss',
  imports: [NgFor, NgIf, TimelineDatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimelineHeaderComponent {
  @Input({ required: true }) geometry!: TimelineGeometry;
  @Input({ required: true }) scale!: Timescale;

  get indicatorLabel(): string {
    switch (this.scale) {
      case 'day':   return 'Today';
      case 'week':  return 'Current week';
      case 'month': return 'Current month';
    }
  }

  colWidthPx(col: TimelineColumn): number {
    if (this.scale === 'day') return this.geometry.pxPerDay;
    if (this.scale === 'week') return 7 * this.geometry.pxPerDay;
    const d = col.start;
    return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() * this.geometry.pxPerDay;
  }
}
