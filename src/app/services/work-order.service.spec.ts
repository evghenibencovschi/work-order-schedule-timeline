import { TestBed } from '@angular/core/testing';
import { WorkOrderService } from './work-order.service';
import { WorkOrderData } from '../models';
import { SEED_WORK_ORDERS } from './seed-data';

const STORAGE_KEY = 'wos.workOrders.v1';

const sampleData = (): WorkOrderData => ({
  name: 'Test Order',
  workCenterId: 'wc-1',
  status: 'open',
  startDate: '2026-06-10',
  endDate: '2026-06-17',
});

describe('WorkOrderService', () => {
  let service: WorkOrderService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(WorkOrderService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should load seed data when localStorage is empty', (done) => {
    service.workOrders$.subscribe((orders) => {
      expect(orders.length).toBe(SEED_WORK_ORDERS.length);
      done();
    });
  });

  it('should load from localStorage when present', () => {
    const stored = [
      {
        docId: 'stored-1',
        docType: 'workOrder' as const,
        data: sampleData(),
      },
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const freshService = TestBed.inject(WorkOrderService);

    let result: typeof stored | undefined;
    freshService.workOrders$.subscribe((orders) => {
      result = orders as typeof stored;
    });
    expect(result!.length).toBe(1);
    expect(result![0].docId).toBe('stored-1');
  });

  it('should expose workCenters', () => {
    expect(service.workCenters.length).toBe(20);
  });

  describe('create()', () => {
    it('should add an order and emit updated list', (done) => {
      const before = service['_workOrders$'].value.length;
      service.create(sampleData());

      service.workOrders$.subscribe((orders) => {
        expect(orders.length).toBe(before + 1);
        done();
      });
    });

    it('should assign a unique docId', () => {
      const doc1 = service.create(sampleData());
      const doc2 = service.create(sampleData());
      expect(doc1.docId).not.toBe(doc2.docId);
    });

    it('should persist to localStorage', () => {
      service.create(sampleData());
      const raw = localStorage.getItem(STORAGE_KEY);
      expect(raw).not.toBeNull();
      const parsed = JSON.parse(raw!);
      expect(parsed.some((o: { data: { name: string } }) => o.data.name === 'Test Order')).toBeTrue();
    });
  });

  describe('update()', () => {
    it('should change the data of the target order', (done) => {
      const doc = service.create(sampleData());
      service.update(doc.docId, { ...sampleData(), name: 'Updated Order' });

      service.workOrders$.subscribe((orders) => {
        const updated = orders.find((o) => o.docId === doc.docId);
        expect(updated?.data.name).toBe('Updated Order');
        done();
      });
    });

    it('should not affect other orders', () => {
      const doc1 = service.create(sampleData());
      const doc2 = service.create({ ...sampleData(), name: 'Other Order' });
      service.update(doc1.docId, { ...sampleData(), name: 'Changed' });

      const orders = service['_workOrders$'].value;
      const other = orders.find((o) => o.docId === doc2.docId);
      expect(other?.data.name).toBe('Other Order');
    });

    it('should persist update to localStorage', () => {
      const doc = service.create(sampleData());
      service.update(doc.docId, { ...sampleData(), name: 'Persisted Update' });

      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = JSON.parse(raw!);
      const found = parsed.find((o: { docId: string }) => o.docId === doc.docId);
      expect(found.data.name).toBe('Persisted Update');
    });
  });

  describe('delete()', () => {
    it('should remove the order from the list', (done) => {
      const doc = service.create(sampleData());
      service.delete(doc.docId);

      service.workOrders$.subscribe((orders) => {
        expect(orders.find((o) => o.docId === doc.docId)).toBeUndefined();
        done();
      });
    });

    it('should persist deletion to localStorage', () => {
      const doc = service.create(sampleData());
      service.delete(doc.docId);

      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = JSON.parse(raw!);
      expect(parsed.find((o: { docId: string }) => o.docId === doc.docId)).toBeUndefined();
    });

    it('should not affect other orders when deleting', () => {
      const doc1 = service.create(sampleData());
      const doc2 = service.create({ ...sampleData(), name: 'Keep Me' });
      service.delete(doc1.docId);

      const orders = service['_workOrders$'].value;
      expect(orders.find((o) => o.docId === doc2.docId)).toBeDefined();
    });
  });
});
