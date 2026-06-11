import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import { WorkOrderDocument } from '../models';
import { VirtualizationService } from '../services/virtualization.service';

function ngbToISO(d: NgbDateStruct): string {
  return `${d.year}-${String(d.month).padStart(2, '0')}-${String(d.day).padStart(2, '0')}`;
}

export function endAfterStartValidator(group: AbstractControl): ValidationErrors | null {
  const start = group.get('startDate')?.value as NgbDateStruct | null;
  const end = group.get('endDate')?.value as NgbDateStruct | null;
  if (!start || !end) return null;
  return ngbToISO(end) >= ngbToISO(start) ? null : { endBeforeStart: true };
}

export function overlapValidator(virtService: VirtualizationService): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const startRaw = group.get('startDate')?.value as NgbDateStruct | null;
    const endRaw = group.get('endDate')?.value as NgbDateStruct | null;
    const workCenterId = group.get('workCenterId')?.value as string | null;
    if (!startRaw || !endRaw || !workCenterId) return null;

    const startDate = ngbToISO(startRaw);
    const endDate = ngbToISO(endRaw);
    if (endDate < startDate) return null;

    const editOrder = group.get('editOrder')?.value as WorkOrderDocument | null | undefined;
    const hasOverlap = virtService.hasOverlap(
      { name: '', status: 'open', workCenterId, startDate, endDate },
      editOrder?.docId,
    );
    return hasOverlap ? { overlap: true } : null;
  };
}
