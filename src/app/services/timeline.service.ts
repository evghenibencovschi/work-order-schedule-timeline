import { Injectable } from '@angular/core';
import { Timescale, TimelineColumn, TimelineGeometry, WorkOrderDocument } from '../models';

const PX_PER_DAY: Record<Timescale, number> = {
  day: 113,
  week: 20,
  month: 6,
};

@Injectable({ providedIn: 'root' })
export class TimelineService {

  private static readonly EXPAND: Record<Timescale, number> = { day: 14, week: 8, month: 6 };

  buildGeometry(scale: Timescale, today: Date = new Date()): TimelineGeometry {
    const todayNorm = this.normalizeDate(today);
    const columns = this.buildColumns(scale, todayNorm);
    const pxPerDay = PX_PER_DAY[scale];
    const timelineStart = columns[0].start;
    const timelineEnd = this.columnEnd(scale, columns[columns.length - 1].start);
    const totalDays = this.daysDiff(timelineStart, timelineEnd) + 1;

    return { columns, pxPerDay, timelineStart, timelineEnd, totalWidth: totalDays * pxPerDay };
  }

  prependColumns(geo: TimelineGeometry, scale: Timescale): TimelineGeometry {
    const expand = TimelineService.EXPAND[scale];
    const newStart = new Date(geo.timelineStart);

    if (scale === 'day') newStart.setDate(newStart.getDate() - expand);
    else if (scale === 'week') newStart.setDate(newStart.getDate() - expand * 7);
    else newStart.setMonth(newStart.getMonth() - expand);

    const rangeEnd = new Date(geo.timelineStart);
    rangeEnd.setDate(rangeEnd.getDate() - 1);

    const newCols = this.buildColumnsInRange(scale, newStart, rangeEnd);
    const newTotalWidth = (this.daysDiff(newStart, geo.timelineEnd) + 1) * geo.pxPerDay;

    return { ...geo, columns: [...newCols, ...geo.columns], timelineStart: newStart, totalWidth: newTotalWidth };
  }

  appendColumns(geo: TimelineGeometry, scale: Timescale): TimelineGeometry {
    const expand = TimelineService.EXPAND[scale];
    const rangeStart = new Date(geo.timelineEnd);
    rangeStart.setDate(rangeStart.getDate() + 1);

    const rangeEnd = new Date(rangeStart);
    if (scale === 'day') rangeEnd.setDate(rangeEnd.getDate() + expand - 1);
    else if (scale === 'week') rangeEnd.setDate(rangeEnd.getDate() + expand * 7 - 1);
    else rangeEnd.setMonth(rangeEnd.getMonth() + expand - 1);

    const newCols = this.buildColumnsInRange(scale, rangeStart, rangeEnd);
    const newTimelineEnd = this.columnEnd(scale, newCols[newCols.length - 1].start);
    const newTotalWidth = (this.daysDiff(geo.timelineStart, newTimelineEnd) + 1) * geo.pxPerDay;

    return { ...geo, columns: [...geo.columns, ...newCols], timelineEnd: newTimelineEnd, totalWidth: newTotalWidth };
  }

  barPosition(
    order: WorkOrderDocument,
    geometry: TimelineGeometry
  ): { left: number; width: number } {
    const { pxPerDay, timelineStart, totalWidth } = geometry;
    const startDay = this.daysDiff(timelineStart, this.parseISODate(order.data.startDate));
    const endDay = this.daysDiff(timelineStart, this.parseISODate(order.data.endDate));

    const left = Math.max(0, startDay * pxPerDay);
    const right = Math.min(totalWidth, (endDay + 1) * pxPerDay);

    return { left, width: Math.max(0, right - left) };
  }

  daysDiff(from: Date, to: Date): number {
    const a = this.normalizeDate(from);
    const b = this.normalizeDate(to);
    return Math.round((b.getTime() - a.getTime()) / 86_400_000);
  }

  private buildColumns(scale: Timescale, today: Date): TimelineColumn[] {
    if (scale === 'day') return this.dayColumns(today);
    if (scale === 'week') return this.weekColumns(today);
    return this.monthColumns(today);
  }

  private dayColumns(today: Date): TimelineColumn[] {
    const columns: TimelineColumn[] = [];
    const cur = new Date(today);
    cur.setDate(cur.getDate() - 14);
    const end = new Date(today);
    end.setDate(end.getDate() + 14);

    while (cur <= end) {
      columns.push({
        start: new Date(cur),
        label: cur.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
        isToday: this.sameDay(cur, today),
      });
      cur.setDate(cur.getDate() + 1);
    }
    return columns;
  }

  private weekColumns(today: Date): TimelineColumn[] {
    const columns: TimelineColumn[] = [];
    const rangeStart = new Date(today);
    rangeStart.setMonth(rangeStart.getMonth() - 2);
    const rangeEnd = new Date(today);
    rangeEnd.setMonth(rangeEnd.getMonth() + 2);

    const cur = this.startOfWeek(rangeStart);
    while (cur <= rangeEnd) {
      const weekEnd = new Date(cur);
      weekEnd.setDate(cur.getDate() + 6);
      columns.push({
        start: new Date(cur),
        label: this.weekLabel(cur, weekEnd),
        isToday: today >= cur && today <= weekEnd,
      });
      cur.setDate(cur.getDate() + 7);
    }
    return columns;
  }

  private monthColumns(today: Date): TimelineColumn[] {
    const columns: TimelineColumn[] = [];
    const rangeStart = new Date(today);
    rangeStart.setMonth(rangeStart.getMonth() - 6);
    const rangeEnd = new Date(today);
    rangeEnd.setMonth(rangeEnd.getMonth() + 6);

    const cur = new Date(rangeStart.getFullYear(), rangeStart.getMonth(), 1);
    const end = new Date(rangeEnd.getFullYear(), rangeEnd.getMonth(), 1);

    while (cur <= end) {
      columns.push({
        start: new Date(cur),
        label: cur.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        isToday: cur.getFullYear() === today.getFullYear() && cur.getMonth() === today.getMonth(),
      });
      cur.setMonth(cur.getMonth() + 1);
    }
    return columns;
  }

  private buildColumnsInRange(scale: Timescale, from: Date, to: Date): TimelineColumn[] {
    const today = this.normalizeDate(new Date());
    const columns: TimelineColumn[] = [];
    const cur = new Date(from);

    if (scale === 'day') {
      while (cur <= to) {
        columns.push({
          start: new Date(cur),
          label: cur.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
          isToday: this.sameDay(cur, today),
        });
        cur.setDate(cur.getDate() + 1);
      }
    } else if (scale === 'week') {
      while (cur <= to) {
        const weekEnd = new Date(cur);
        weekEnd.setDate(cur.getDate() + 6);
        columns.push({
          start: new Date(cur),
          label: this.weekLabel(cur, weekEnd),
          isToday: today >= cur && today <= weekEnd,
        });
        cur.setDate(cur.getDate() + 7);
      }
    } else {
      const endMonth = new Date(to.getFullYear(), to.getMonth(), 1);
      while (cur <= endMonth) {
        columns.push({
          start: new Date(cur),
          label: cur.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
          isToday: cur.getFullYear() === today.getFullYear() && cur.getMonth() === today.getMonth(),
        });
        cur.setMonth(cur.getMonth() + 1);
      }
    }

    return columns;
  }

  private startOfWeek(date: Date): Date {
    const d = new Date(date);
    const day = d.getDay();
    d.setDate(d.getDate() + (day === 0 ? -6 : 1 - day));
    d.setHours(0, 0, 0, 0);
    return d;
  }

  private columnEnd(scale: Timescale, lastColStart: Date): Date {
    const end = new Date(lastColStart);
    if (scale === 'week') {
      end.setDate(end.getDate() + 6);
    } else if (scale === 'month') {
      end.setMonth(end.getMonth() + 1);
      end.setDate(0); // last day of current month
    }
    return end;
  }

  private normalizeDate(d: Date): Date {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  private parseISODate(iso: string): Date {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  private sameDay(a: Date, b: Date): boolean {
    return a.getFullYear() === b.getFullYear() &&
           a.getMonth() === b.getMonth() &&
           a.getDate() === b.getDate();
  }

  private weekLabel(start: Date, end: Date): string {
    const fmt = (d: Date) =>
      d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return `${fmt(start)} – ${fmt(end)}`;
  }
}
