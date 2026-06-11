import { Pipe, PipeTransform } from '@angular/core';
import { TimelineColumn, Timescale } from '../models';

@Pipe({
  name: 'timelineDate',
  standalone: true,
})
export class TimelineDatePipe implements PipeTransform {
  transform(column: TimelineColumn, scale: Timescale): string {
    const d = column.start;
    switch (scale) {
      case 'day': {
        const monthDay = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        const weekday = d.toLocaleDateString('en-US', { weekday: 'short' });
        return `${monthDay} (${weekday})`;
      }
      case 'week': {
        const end = new Date(d);
        end.setDate(d.getDate() + 6);
        const fmt = (date: Date) => date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        return `${fmt(d)} - ${fmt(end)}`;
      }
      case 'month':
        return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    }
  }
}
