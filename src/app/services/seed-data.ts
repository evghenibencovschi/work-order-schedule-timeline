import { DOC_TYPE, WorkCenterDocument, WorkOrderDocument, WorkOrderStatus } from '../models';

function daysFromToday(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

export const SEED_WORK_CENTERS: WorkCenterDocument[] = [
  { docId: 'wc-1',  docType: DOC_TYPE.WORK_CENTER, data: { name: 'Extrusion Line A' } },
  { docId: 'wc-2',  docType: DOC_TYPE.WORK_CENTER, data: { name: 'Extrusion Line B' } },
  { docId: 'wc-3',  docType: DOC_TYPE.WORK_CENTER, data: { name: 'CNC Machine 1' } },
  { docId: 'wc-4',  docType: DOC_TYPE.WORK_CENTER, data: { name: 'CNC Machine 2' } },
  { docId: 'wc-5',  docType: DOC_TYPE.WORK_CENTER, data: { name: 'CNC Machine 3' } },
  { docId: 'wc-6',  docType: DOC_TYPE.WORK_CENTER, data: { name: 'Assembly Station Alpha' } },
  { docId: 'wc-7',  docType: DOC_TYPE.WORK_CENTER, data: { name: 'Assembly Station Beta' } },
  { docId: 'wc-8',  docType: DOC_TYPE.WORK_CENTER, data: { name: 'Quality Control' } },
  { docId: 'wc-9',  docType: DOC_TYPE.WORK_CENTER, data: { name: 'Packaging Line 1' } },
  { docId: 'wc-10', docType: DOC_TYPE.WORK_CENTER, data: { name: 'Packaging Line 2' } },
  { docId: 'wc-11', docType: DOC_TYPE.WORK_CENTER, data: { name: 'Welding Bay 1' } },
  { docId: 'wc-12', docType: DOC_TYPE.WORK_CENTER, data: { name: 'Welding Bay 2' } },
  { docId: 'wc-13', docType: DOC_TYPE.WORK_CENTER, data: { name: 'Paint Booth' } },
  { docId: 'wc-14', docType: DOC_TYPE.WORK_CENTER, data: { name: 'Heat Treatment' } },
  { docId: 'wc-15', docType: DOC_TYPE.WORK_CENTER, data: { name: 'Press Shop' } },
  { docId: 'wc-16', docType: DOC_TYPE.WORK_CENTER, data: { name: 'Grinding Station' } },
  { docId: 'wc-17', docType: DOC_TYPE.WORK_CENTER, data: { name: 'Injection Molding 1' } },
  { docId: 'wc-18', docType: DOC_TYPE.WORK_CENTER, data: { name: 'Injection Molding 2' } },
  { docId: 'wc-19', docType: DOC_TYPE.WORK_CENTER, data: { name: 'Laser Cutting' } },
  { docId: 'wc-20', docType: DOC_TYPE.WORK_CENTER, data: { name: 'Final Inspection' } },
];

// Generates 25 non-overlapping orders per work center, duration 50–79 days each.
// Uses deterministic arithmetic (no Math.random) so the data is stable across page reloads.
function generateSeedOrders(): WorkOrderDocument[] {
  const statuses: WorkOrderStatus[] = ['open', 'in_progress', 'complete', 'blocked'];
  const orders: WorkOrderDocument[] = [];

  for (let ci = 0; ci < SEED_WORK_CENTERS.length; ci++) {
    const centerId = SEED_WORK_CENTERS[ci].docId;
    const centerName = SEED_WORK_CENTERS[ci].data.name;
    // Stagger the start of each center slightly so bars don't all begin on the same day
    let cursor = -250 + ci * 2;

    for (let oi = 0; oi < 25; oi++) {
      const duration = 50 + ((ci * 3 + oi * 7) % 30); // 50–79 days
      const gap      = 1 + ((ci * 7 + oi * 3) % 14);  // 1–14 days (ensures no overlap)

      orders.push({
        docId: `wo-${ci * 25 + oi + 1}`,
        docType: DOC_TYPE.WORK_ORDER,
        data: {
          name: `${centerName} – Job ${oi + 1}`,
          workCenterId: centerId,
          status: statuses[(ci + oi) % statuses.length],
          startDate: daysFromToday(cursor),
          endDate:   daysFromToday(cursor + duration),
        },
      });

      cursor += duration + gap + 1;
    }
  }

  return orders;
}

export const SEED_WORK_ORDERS: WorkOrderDocument[] = generateSeedOrders();
