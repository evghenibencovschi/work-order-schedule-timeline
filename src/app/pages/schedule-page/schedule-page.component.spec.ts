import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { SchedulePageComponent } from './schedule-page.component';
import { WorkOrderService } from '../../services/work-order.service';
import { DOC_TYPE, WorkOrderDocument } from '../../models';

function makeOrder(): WorkOrderDocument {
  return {
    docId: 'x',
    docType: DOC_TYPE.WORK_ORDER,
    data: {
      name: 'Test',
      status: 'open',
      workCenterId: 'wc-1',
      startDate: '2026-06-08',
      endDate: '2026-06-15',
    },
  };
}

describe('SchedulePageComponent', () => {
  let component: SchedulePageComponent;
  let fixture: ComponentFixture<SchedulePageComponent>;
  let workOrderService: WorkOrderService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SchedulePageComponent],
      providers: [provideNoopAnimations()],
    }).compileComponents();

    fixture = TestBed.createComponent(SchedulePageComponent);
    component = fixture.componentInstance;
    workOrderService = TestBed.inject(WorkOrderService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should expose work centers from service', () => {
    expect(component.workCenters.length).toBeGreaterThan(0);
  });

  it('panelOpen starts as false', () => {
    expect(component.panelOpen).toBeFalse();
  });

  it('closePanel resets panelOpen and editingOrder', () => {
    component.panelOpen = true;
    (component as any).editingOrder = makeOrder();
    component.closePanel();
    expect(component.panelOpen).toBeFalse();
    expect((component as any).editingOrder).toBeUndefined();
  });

  it('onBarEdit opens panel in edit mode with the order', () => {
    const order = makeOrder();
    component.onBarEdit(order);
    expect(component.panelOpen).toBeTrue();
    expect(component.panelMode).toBe('edit');
    expect((component as any).editingOrder).toBe(order);
  });

  it('onBarDelete delegates to service.delete', () => {
    spyOn(workOrderService, 'delete');
    component.onBarDelete('some-id');
    expect(workOrderService.delete).toHaveBeenCalledWith('some-id');
  });

  it('onPanelSave calls create in create mode', () => {
    spyOn(workOrderService, 'create').and.callThrough();
    component.panelMode = 'create';
    component.onPanelSave(makeOrder().data);
    expect(workOrderService.create).toHaveBeenCalled();
  });

  it('onPanelSave calls update in edit mode', () => {
    spyOn(workOrderService, 'update').and.callThrough();
    component.panelMode = 'edit';
    (component as any).editingOrder = makeOrder();
    component.onPanelSave(makeOrder().data);
    expect(workOrderService.update).toHaveBeenCalledWith('x', jasmine.any(Object));
  });

  it('onPanelSave closes the panel', () => {
    component.panelOpen = true;
    component.panelMode = 'create';
    component.onPanelSave(makeOrder().data);
    expect(component.panelOpen).toBeFalse();
  });

  it('ordersForCenter returns orders from visibleOrdersMap', () => {
    const order = makeOrder();
    component.visibleOrdersMap = new Map([['wc-1', [order]]]);
    const result = component.ordersForCenter('wc-1');
    expect(result.length).toBe(1);
    expect(result[0].docId).toBe('x');
  });
});
