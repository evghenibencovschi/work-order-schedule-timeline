// ─── Status ───────────────────────────────────────────────────────────────────

export type WorkOrderStatus = 'open' | 'in_progress' | 'complete' | 'blocked';

export const STATUS_LABELS: Record<WorkOrderStatus, string> = {
  open: 'Open',
  in_progress: 'In Progress',
  complete: 'Complete',
  blocked: 'Blocked',
};

// ─── Document types ───────────────────────────────────────────────────────────

export const DOC_TYPE = {
  WORK_CENTER: 'workCenter',
  WORK_ORDER: 'workOrder',
} as const;

export type DocType = (typeof DOC_TYPE)[keyof typeof DOC_TYPE];

// ─── WorkCenter ───────────────────────────────────────────────────────────────

export interface WorkCenterData {
  name: string;
}

export interface WorkCenterDocument {
  docId: string;
  docType: typeof DOC_TYPE.WORK_CENTER;
  data: WorkCenterData;
}

// ─── WorkOrder ────────────────────────────────────────────────────────────────

export interface WorkOrderData {
  name: string;
  workCenterId: string; // References WorkCenterDocument.docId
  status: WorkOrderStatus;
  startDate: string;    // ISO format e.g. "2025-01-15"
  endDate: string;      // ISO format
}

export interface WorkOrderDocument {
  docId: string;
  docType: typeof DOC_TYPE.WORK_ORDER;
  data: WorkOrderData;
}
