import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  HostBinding,
  HostListener,
  inject,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { NgIf } from '@angular/common';
import { animate, style, transition, trigger } from '@angular/animations';
import { NgbDateStruct, NgbInputDatepicker } from '@ng-bootstrap/ng-bootstrap';
import { NgSelectModule } from '@ng-select/ng-select';
import { WorkCenterDocument, WorkOrderData, WorkOrderDocument, WorkOrderStatus } from '../../models';
import { WorkOrderService } from '../../services/work-order.service';
import { VirtualizationService } from '../../services/virtualization.service';
import { endAfterStartValidator, overlapValidator } from '../../validators/work-order.validators';

export interface PanelContext {
  workCenterId: string;
  date: string; // ISO YYYY-MM-DD
}

@Component({
  selector: 'app-work-order-panel',
  standalone: true,
  templateUrl: './work-order-panel.component.html',
  styleUrl: './work-order-panel.component.scss',
  imports: [ReactiveFormsModule, NgIf, NgSelectModule, NgbInputDatepicker],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [
    trigger('slideIn', [
      transition(':enter', [
        style({ transform: 'translateX(100%)' }),
        animate('220ms ease-out'),
      ]),
      transition(':leave', [
        animate('180ms ease-in', style({ transform: 'translateX(100%)' })),
      ]),
    ]),
  ],
})
export class WorkOrderPanelComponent implements OnChanges {
  private readonly workOrderService = inject(WorkOrderService);
  private readonly virtService = inject(VirtualizationService);

  @HostBinding('@slideIn') readonly slideAnim = true;

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.cancel.emit();
  }

  @Input() mode: 'create' | 'edit' = 'create';
  @Input() context?: PanelContext;
  @Input() editOrder?: WorkOrderDocument;

  @Output() save = new EventEmitter<WorkOrderData>();
  @Output() cancel = new EventEmitter<void>();

  readonly workCenters: WorkCenterDocument[] = this.workOrderService.workCenters;

  readonly statusOptions: { value: WorkOrderStatus; label: string }[] = [
    { value: 'open', label: 'Open' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'complete', label: 'Complete' },
    { value: 'blocked', label: 'Blocked' },
  ];

  readonly form = new FormGroup(
    {
      name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      status: new FormControl<WorkOrderStatus>('open', { nonNullable: true }),
      workCenterId: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      startDate: new FormControl<NgbDateStruct | null>(null, [Validators.required]),
      endDate: new FormControl<NgbDateStruct | null>(null, [Validators.required]),
      editOrder: new FormControl<WorkOrderDocument | null>(null),
    },
    { validators: [endAfterStartValidator, overlapValidator(this.virtService)] }
  );

  ngOnChanges(changes: SimpleChanges): void {
    if (this.mode === 'create' && this.context && (changes['context'] || changes['mode'])) {
      this.form.reset({ status: 'open', name: '', workCenterId: '', editOrder: null });
      this.form.patchValue({
        workCenterId: this.context.workCenterId,
        startDate: this.isoToNgb(this.context.date),
        endDate: this.isoToNgb(this.shiftISODate(this.context.date, 7)),
      });
    }
    if (this.mode === 'edit' && this.editOrder && (changes['editOrder'] || changes['mode'])) {
      const d = this.editOrder.data;
      this.form.reset();
      this.form.patchValue({
        name: d.name,
        status: d.status,
        workCenterId: d.workCenterId,
        startDate: this.isoToNgb(d.startDate),
        endDate: this.isoToNgb(d.endDate),
        editOrder: this.editOrder,
      });
    }
  }

  onSubmit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    const raw = this.form.getRawValue();
    this.save.emit({
      name: raw.name,
      status: raw.status,
      workCenterId: raw.workCenterId,
      startDate: this.ngbToISO(raw.startDate!),
      endDate: this.ngbToISO(raw.endDate!),
    });
  }

  private isoToNgb(iso: string): NgbDateStruct {
    const [y, m, d] = iso.split('-').map(Number);
    return { year: y, month: m, day: d };
  }

  private ngbToISO(ngb: NgbDateStruct): string {
    return `${ngb.year}-${String(ngb.month).padStart(2, '0')}-${String(ngb.day).padStart(2, '0')}`;
  }

  private shiftISODate(iso: string, days: number): string {
    const [y, m, d] = iso.split('-').map(Number);
    const shifted = new Date(y, m - 1, d + days);
    return `${shifted.getFullYear()}-${String(shifted.getMonth() + 1).padStart(2, '0')}-${String(shifted.getDate()).padStart(2, '0')}`;
  }
}
