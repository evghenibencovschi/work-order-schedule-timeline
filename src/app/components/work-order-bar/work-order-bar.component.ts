import { ChangeDetectionStrategy, Component, EventEmitter, inject, Input, OnChanges, Output } from '@angular/core';
import {
  NgbDropdown,
  NgbDropdownItem,
  NgbDropdownMenu,
  NgbDropdownToggle,
} from '@ng-bootstrap/ng-bootstrap';
import { WorkOrderDocument, TimelineGeometry, STATUS_LABELS } from '../../models';
import { TimelineService } from '../../services/timeline.service';

@Component({
  selector: 'app-work-order-bar',
  standalone: true,
  templateUrl: './work-order-bar.component.html',
  styleUrl: './work-order-bar.component.scss',
  imports: [NgbDropdown, NgbDropdownToggle, NgbDropdownMenu, NgbDropdownItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkOrderBarComponent implements OnChanges {
  private readonly timelineService = inject(TimelineService);

  @Input({ required: true }) order!: WorkOrderDocument;
  @Input({ required: true }) geometry!: TimelineGeometry;

  @Output() edit = new EventEmitter<WorkOrderDocument>();
  @Output() delete = new EventEmitter<string>();

  pos = { left: 0, width: 0 };

  ngOnChanges(): void {
    this.pos = this.timelineService.barPosition(this.order, this.geometry);
  }

  get statusLabel(): string {
    return STATUS_LABELS[this.order.data.status];
  }
}
