import { Injectable } from '@angular/core';
import { TimelineGeometry, WorkOrderData, WorkOrderDocument } from '../models';
import { IntervalTree } from './interval-tree';
import { WorkOrderService } from './work-order.service';

@Injectable({ providedIn: 'root' })
export class VirtualizationService {
  private static readonly CENTER_COL = 382;

  private readonly tree = new IntervalTree();

  constructor(wo: WorkOrderService) {
    wo.workOrders$.subscribe(orders => this.tree.build(orders));
  }

  computeRenderWindow(
    scrollLeft: number,
    containerWidth: number,
    geo: TimelineGeometry
  ): { windowStartISO: string; windowEndISO: string } {
    const CENTER_COL = VirtualizationService.CENTER_COL;
    const visLeftPx = Math.max(0, scrollLeft - CENTER_COL);
    const visRightPx = scrollLeft + containerWidth - CENTER_COL;
    const visRange = visRightPx - visLeftPx;
    const winLeftPx = Math.max(0, visLeftPx - 2 * visRange);
    const winRightPx = Math.min(geo.totalWidth, visRightPx + 2 * visRange);
    const windowStart = this.addDays(geo.timelineStart, Math.floor(winLeftPx / geo.pxPerDay));
    const windowEnd = this.addDays(geo.timelineStart, Math.ceil(winRightPx / geo.pxPerDay));
    return { windowStartISO: this.toISO(windowStart), windowEndISO: this.toISO(windowEnd) };
  }

  queryVisible(windowStartISO: string, windowEndISO: string): WorkOrderDocument[] {
    return this.tree.query(windowStartISO, windowEndISO);
  }

  hasOverlap(data: WorkOrderData, ignoreId?: string): boolean {
    const candidates = this.tree.query(data.startDate, data.endDate);
    return candidates.some(
      c =>
        c.data.workCenterId === data.workCenterId &&
        c.docId !== ignoreId &&
        c.data.startDate <= data.endDate &&
        c.data.endDate >= data.startDate
    );
  }

  private addDays(date: Date, n: number): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
  }

  private toISO(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }
}
