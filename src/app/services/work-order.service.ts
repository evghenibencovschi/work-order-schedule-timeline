import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { DOC_TYPE, WorkCenterDocument, WorkOrderData, WorkOrderDocument } from '../models';
import { SEED_WORK_CENTERS, SEED_WORK_ORDERS } from './seed-data';

@Injectable({ providedIn: 'root' })
export class WorkOrderService {
  private static readonly STORAGE_KEY = 'wos.workOrders.v1';

  readonly workCenters: WorkCenterDocument[] = SEED_WORK_CENTERS;

  private readonly _workOrders$ = new BehaviorSubject<WorkOrderDocument[]>(
    this.loadFromStorage()
  );
  readonly workOrders$ = this._workOrders$.asObservable();

  private loadFromStorage(): WorkOrderDocument[] {
    try {
      const raw = localStorage.getItem(WorkOrderService.STORAGE_KEY);
      return raw ? (JSON.parse(raw) as WorkOrderDocument[]) : SEED_WORK_ORDERS;
    } catch {
      return SEED_WORK_ORDERS;
    }
  }

  private persist(orders: WorkOrderDocument[]): void {
    localStorage.setItem(WorkOrderService.STORAGE_KEY, JSON.stringify(orders));
  }

  create(data: WorkOrderData): WorkOrderDocument {
    const doc: WorkOrderDocument = {
      docId: crypto.randomUUID(),
      docType: DOC_TYPE.WORK_ORDER,
      data,
    };
    const next = [...this._workOrders$.value, doc];
    this._workOrders$.next(next);
    this.persist(next);
    return doc;
  }

  update(docId: string, data: WorkOrderData): void {
    const next = this._workOrders$.value.map((o) =>
      o.docId === docId ? { ...o, data } : o
    );
    this._workOrders$.next(next);
    this.persist(next);
  }

  delete(docId: string): void {
    const next = this._workOrders$.value.filter((o) => o.docId !== docId);
    this._workOrders$.next(next);
    this.persist(next);
  }
}
