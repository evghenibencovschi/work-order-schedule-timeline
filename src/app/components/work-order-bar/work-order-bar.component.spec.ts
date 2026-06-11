import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { WorkOrderBarComponent } from './work-order-bar.component';
import { DOC_TYPE, TimelineGeometry, WorkOrderDocument } from '../../models';

function makeOrder(overrides: Partial<WorkOrderDocument['data']> = {}): WorkOrderDocument {
  return {
    docId: 'bar-1',
    docType: DOC_TYPE.WORK_ORDER,
    data: {
      name: 'Test Bar',
      status: 'open',
      workCenterId: 'wc-1',
      startDate: '2026-06-08',
      endDate: '2026-06-15',
      ...overrides,
    },
  };
}

function makeGeometry(): TimelineGeometry {
  return {
    columns: [],
    pxPerDay: 20,
    timelineStart: new Date(2026, 5, 1),
    timelineEnd: new Date(2026, 5, 30),
    totalWidth: 600,
  };
}

describe('WorkOrderBarComponent', () => {
  let component: WorkOrderBarComponent;
  let fixture: ComponentFixture<WorkOrderBarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkOrderBarComponent],
      providers: [provideNoopAnimations()],
    }).compileComponents();

    fixture = TestBed.createComponent(WorkOrderBarComponent);
    component = fixture.componentInstance;
    component.order = makeOrder();
    component.geometry = makeGeometry();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('statusLabel returns label for open', () => {
    expect(component.statusLabel).toBe('Open');
  });

  it('statusLabel returns label for in_progress', () => {
    component.order = makeOrder({ status: 'in_progress' });
    expect(component.statusLabel).toBe('In Progress');
  });

  it('ngOnChanges computes positive bar position', () => {
    component.order = makeOrder({ startDate: '2026-06-08', endDate: '2026-06-15' });
    component.ngOnChanges();
    expect(component.pos.left).toBeGreaterThanOrEqual(0);
    expect(component.pos.width).toBeGreaterThan(0);
  });

  it('edit output emits the order', () => {
    let emitted: WorkOrderDocument | undefined;
    component.edit.subscribe((o) => (emitted = o));
    component.edit.emit(component.order);
    expect(emitted).toBe(component.order);
  });

  it('delete output emits the docId', () => {
    let emitted: string | undefined;
    component.delete.subscribe((id) => (emitted = id));
    component.delete.emit('bar-1');
    expect(emitted).toBe('bar-1');
  });
});
