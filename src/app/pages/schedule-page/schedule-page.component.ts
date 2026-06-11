import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, AfterViewInit, OnDestroy, NgZone, ElementRef, ViewChild } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { WorkOrderService } from '../../services/work-order.service';
import { TimelineService } from '../../services/timeline.service';
import { VirtualizationService } from '../../services/virtualization.service';
import { Timescale, TimelineColumn, TimelineGeometry, WorkOrderData, WorkOrderDocument } from '../../models';
import { TimelineHeaderComponent } from '../../components/timeline-header/timeline-header.component';
import { TimescaleSelectorComponent } from '../../components/timescale-selector/timescale-selector.component';
import { WorkOrderBarComponent } from '../../components/work-order-bar/work-order-bar.component';
import { WorkOrderPanelComponent, PanelContext } from '../../components/work-order-panel/work-order-panel.component';

@Component({
  selector: 'app-schedule-page',
  standalone: true,
  templateUrl: './schedule-page.component.html',
  styleUrl: './schedule-page.component.scss',
  imports: [NgFor, NgIf, TimelineHeaderComponent, TimescaleSelectorComponent, WorkOrderBarComponent, WorkOrderPanelComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SchedulePageComponent implements AfterViewInit, OnDestroy {
  private readonly workOrderService = inject(WorkOrderService);
  private readonly timelineService = inject(TimelineService);
  private readonly virtService = inject(VirtualizationService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly ngZone = inject(NgZone);

  @ViewChild('scrollContainer') private scrollContainer!: ElementRef<HTMLDivElement>;

  private static readonly CENTER_COL_WIDTH = 382;
  private expanding = false;
  private rafPending = false;

  scale: Timescale = 'day';
  geometry: TimelineGeometry = this.timelineService.buildGeometry(this.scale);
  visibleOrdersMap = new Map<string, WorkOrderDocument[]>();

  readonly workCenters = this.workOrderService.workCenters;

  // Ghost-bar state
  hoveredCenterId: string | null = null;
  ghostBar: { left: number; width: number } | null = null;

  // Ghost-bar RAF throttle
  private rafGhostId: number | null = null;
  private pendingGhostMove: { clientX: number; container: HTMLElement; centerId: string; target: HTMLElement } | null = null;
  private lastGhostColTs = -1;

  // Panel state
  panelOpen = false;
  panelMode: 'create' | 'edit' = 'create';
  panelContext?: PanelContext;
  editingOrder?: WorkOrderDocument;

  private readonly _sub = this.workOrderService.workOrders$
    .pipe(takeUntilDestroyed())
    .subscribe(() => {
      this.updateVisibleOrders();
      this.cdr.markForCheck();
    });

  get todayLineLeft(): number {
    if (this.scale === 'day') {
      const today = new Date();
      const days = this.timelineService.daysDiff(this.geometry.timelineStart, today);
      const px = days * this.geometry.pxPerDay;
      return Math.max(0, Math.min(px, this.geometry.totalWidth));
    }
    const currentCol = this.geometry.columns.find(col => col.isToday);
    if (!currentCol) return 0;
    const days = this.timelineService.daysDiff(this.geometry.timelineStart, currentCol.start);
    return Math.max(0, days * this.geometry.pxPerDay);
  }

  ngAfterViewInit(): void {
    const el = this.scrollContainer.nativeElement;
    this.ngZone.runOutsideAngular(() => {
      el.addEventListener('mousemove', this.onOutsideMouseMove, { passive: true });
      el.addEventListener('mouseleave', this.onOutsideMouseLeave);
    });
    setTimeout(() => {
      this.scrollToToday();
      this.updateVisibleOrders();
      this.cdr.markForCheck();
    });
  }

  onScaleChange(scale: Timescale): void {
    this.scale = scale;
    this.geometry = this.timelineService.buildGeometry(scale);
    this.updateVisibleOrders();
    setTimeout(() => this.scrollToToday());
  }

  onScroll(): void {
    if (this.expanding) return;
    const el = this.scrollContainer.nativeElement;
    const threshold = 300;

    if (el.scrollLeft < threshold) {
      this.expanding = true;
      const newGeo = this.timelineService.prependColumns(this.geometry, this.scale);
      const addedWidth = newGeo.totalWidth - this.geometry.totalWidth;
      this.geometry = newGeo;
      this.cdr.detectChanges();
      el.scrollLeft += addedWidth;
      this.expanding = false;
    }

    if (el.scrollLeft + el.clientWidth > el.scrollWidth - threshold) {
      this.expanding = true;
      this.geometry = this.timelineService.appendColumns(this.geometry, this.scale);
      this.expanding = false;
    }

    if (!this.rafPending) {
      this.rafPending = true;
      requestAnimationFrame(() => {
        this.updateVisibleOrders();
        this.cdr.markForCheck();
        this.rafPending = false;
      });
    }
  }

  scrollToToday(): void {
    const el = this.scrollContainer?.nativeElement;
    if (!el) return;
    const todayAbsLeft = SchedulePageComponent.CENTER_COL_WIDTH + this.todayLineLeft;
    el.scrollLeft = todayAbsLeft - el.clientWidth / 2;
  }

  onTimelineClick(event: MouseEvent, centerId: string): void {
    const target = event.target as HTMLElement;
    if (target.closest('.bar')) return;

    const container = event.currentTarget as HTMLElement;
    const offsetX = event.clientX - container.getBoundingClientRect().left;
    const days = Math.floor(offsetX / this.geometry.pxPerDay);

    const ts = this.geometry.timelineStart;
    const clicked = new Date(ts.getFullYear(), ts.getMonth(), ts.getDate() + days);
    const iso = `${clicked.getFullYear()}-${String(clicked.getMonth() + 1).padStart(2, '0')}-${String(clicked.getDate()).padStart(2, '0')}`;

    this.panelContext = { workCenterId: centerId, date: iso };
    this.panelMode = 'create';
    this.panelOpen = true;
  }

  onBarEdit(order: WorkOrderDocument): void {
    this.editingOrder = order;
    this.panelMode = 'edit';
    this.panelOpen = true;
  }

  onBarDelete(docId: string): void {
    this.workOrderService.delete(docId);
  }

  closePanel(): void {
    this.panelOpen = false;
    this.editingOrder = undefined;
  }

  onPanelSave(data: WorkOrderData): void {
    if (this.panelMode === 'edit' && this.editingOrder) {
      this.workOrderService.update(this.editingOrder.docId, data);
    } else {
      this.workOrderService.create(data);
    }
    this.closePanel();
  }

  ngOnDestroy(): void {
    const el = this.scrollContainer?.nativeElement;
    if (el) {
      el.removeEventListener('mousemove', this.onOutsideMouseMove);
      el.removeEventListener('mouseleave', this.onOutsideMouseLeave);
    }
    if (this.rafGhostId !== null) cancelAnimationFrame(this.rafGhostId);
  }

  private readonly onOutsideMouseMove = (event: MouseEvent): void => {
    const rowEl = (event.target as HTMLElement).closest<HTMLElement>('.timeline-row-area');

    if (!rowEl || (event.target as HTMLElement).closest('.bar')) {
      if (this.rafGhostId !== null) {
        cancelAnimationFrame(this.rafGhostId);
        this.rafGhostId = null;
      }
      this.pendingGhostMove = null;
      if (this.hoveredCenterId !== null || this.ghostBar !== null) {
        this.hoveredCenterId = null;
        this.ghostBar = null;
        this.lastGhostColTs = -1;
        this.cdr.detectChanges();
      }
      return;
    }

    const centerId = rowEl.dataset['centerId'];
    if (!centerId) return;

    this.pendingGhostMove = { clientX: event.clientX, container: rowEl, centerId, target: event.target as HTMLElement };
    if (this.rafGhostId !== null) return;

    this.rafGhostId = requestAnimationFrame(() => {
      this.rafGhostId = null;
      const p = this.pendingGhostMove;
      this.pendingGhostMove = null;
      if (!p) return;

      const offsetX = p.clientX - p.container.getBoundingClientRect().left;
      const col = this.findColumnAt(offsetX);
      const colTs = col ? col.start.getTime() : -1;

      if (p.centerId === this.hoveredCenterId && colTs === this.lastGhostColTs) return;

      this.hoveredCenterId = p.centerId;
      this.lastGhostColTs = colTs;
      this.ghostBar = col ? {
        left: this.timelineService.daysDiff(this.geometry.timelineStart, col.start) * this.geometry.pxPerDay,
        width: this.colWidthPx(col),
      } : null;
      this.cdr.detectChanges();
    });
  };

  private readonly onOutsideMouseLeave = (): void => {
    if (this.rafGhostId !== null) {
      cancelAnimationFrame(this.rafGhostId);
      this.rafGhostId = null;
    }
    this.pendingGhostMove = null;
    if (this.hoveredCenterId !== null || this.ghostBar !== null) {
      this.hoveredCenterId = null;
      this.ghostBar = null;
      this.lastGhostColTs = -1;
      this.cdr.detectChanges();
    }
  };

  colWidthPx(col: TimelineColumn): number {
    if (this.scale === 'day') return this.geometry.pxPerDay;
    if (this.scale === 'week') return 7 * this.geometry.pxPerDay;
    const d = col.start;
    return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() * this.geometry.pxPerDay;
  }

  ordersForCenter(centerId: string): WorkOrderDocument[] {
    return this.visibleOrdersMap.get(centerId) ?? [];
  }

  trackByOrderId(_: number, o: WorkOrderDocument): string {
    return o.docId;
  }

  private findColumnAt(offsetX: number): TimelineColumn | null {
    if (offsetX < 0) return null;
    if (this.scale === 'day') {
      return this.geometry.columns[Math.floor(offsetX / this.geometry.pxPerDay)] ?? null;
    }
    if (this.scale === 'week') {
      return this.geometry.columns[Math.floor(offsetX / (7 * this.geometry.pxPerDay))] ?? null;
    }
    let x = 0;
    for (const col of this.geometry.columns) {
      const w = this.colWidthPx(col);
      if (offsetX < x + w) return col;
      x += w;
    }
    return null;
  }

  private updateVisibleOrders(): void {
    const el = this.scrollContainer?.nativeElement;
    const scrollLeft = el?.scrollLeft ?? 0;
    const containerWidth = el?.clientWidth ?? window.innerWidth;
    const win = this.virtService.computeRenderWindow(scrollLeft, containerWidth, this.geometry);
    const filtered = this.virtService.queryVisible(win.windowStartISO, win.windowEndISO);
    const map = new Map<string, WorkOrderDocument[]>();
    for (const o of filtered) {
      const bucket = map.get(o.data.workCenterId) ?? [];
      bucket.push(o);
      map.set(o.data.workCenterId, bucket);
    }
    this.visibleOrdersMap = map;
  }
}
