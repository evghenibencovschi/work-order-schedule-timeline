import { TestBed } from '@angular/core/testing';
import { TimelineService } from './timeline.service';
import { TimelineGeometry, WorkOrderDocument } from '../models';
import { DOC_TYPE } from '../models';

// Fixed reference date: Monday June 8, 2026
const TODAY = new Date(2026, 5, 8); // month is 0-indexed

function makeOrder(
  id: string,
  workCenterId: string,
  startDate: string,
  endDate: string
): WorkOrderDocument {
  return {
    docId: id,
    docType: DOC_TYPE.WORK_ORDER,
    data: { name: id, workCenterId, status: 'open', startDate, endDate },
  };
}

describe('TimelineService', () => {
  let service: TimelineService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TimelineService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  // ─── daysDiff ───────────────────────────────────────────────────────────────

  describe('daysDiff()', () => {
    it('should return 0 for same date', () => {
      expect(service.daysDiff(new Date(2026, 5, 8), new Date(2026, 5, 8))).toBe(0);
    });

    it('should return positive for later date', () => {
      expect(service.daysDiff(new Date(2026, 5, 1), new Date(2026, 5, 8))).toBe(7);
    });

    it('should return negative for earlier date', () => {
      expect(service.daysDiff(new Date(2026, 5, 8), new Date(2026, 5, 1))).toBe(-7);
    });
  });

  // ─── buildGeometry — day ────────────────────────────────────────────────────

  describe('buildGeometry() — day scale', () => {
    let geo: TimelineGeometry;

    beforeEach(() => {
      geo = service.buildGeometry('day', TODAY);
    });

    it('should produce 29 columns (±14 days)', () => {
      expect(geo.columns.length).toBe(29);
    });

    it('should set pxPerDay to 113', () => {
      expect(geo.pxPerDay).toBe(113);
    });

    it('should set timelineStart to May 25 2026', () => {
      expect(geo.timelineStart).toEqual(new Date(2026, 4, 25)); // May = 4
    });

    it('should set timelineEnd to June 22 2026', () => {
      expect(geo.timelineEnd).toEqual(new Date(2026, 5, 22));
    });

    it('should set totalWidth to 29 * 113 = 3277', () => {
      expect(geo.totalWidth).toBe(3277);
    });

    it('should mark today column (index 14) as isToday', () => {
      expect(geo.columns[14].isToday).toBeTrue();
    });

    it('should not mark other columns as isToday', () => {
      const others = geo.columns.filter((_, i) => i !== 14);
      expect(others.every((c) => !c.isToday)).toBeTrue();
    });
  });

  // ─── buildGeometry — week ───────────────────────────────────────────────────

  describe('buildGeometry() — week scale', () => {
    let geo: TimelineGeometry;

    beforeEach(() => {
      geo = service.buildGeometry('week', TODAY);
    });

    // rangeStart = Apr 8 (Wed) → startOfWeek = Apr 6 (Mon)
    // rangeEnd   = Aug 8 (Sat)
    // Weeks: Apr 6, 13, 20, 27; May 4, 11, 18, 25; Jun 1, 8, 15, 22, 29;
    //        Jul 6, 13, 20, 27; Aug 3 → 18 total
    it('should produce 18 columns (weeks from Apr 6 to Aug 3)', () => {
      expect(geo.columns.length).toBe(18);
    });

    it('should set pxPerDay to 20', () => {
      expect(geo.pxPerDay).toBe(20);
    });

    it('should set timelineStart to Monday Apr 6 2026', () => {
      expect(geo.timelineStart).toEqual(new Date(2026, 3, 6)); // Apr = 3
    });

    it('should set timelineEnd to Sunday Aug 9 2026 (last column Aug 3 + 6)', () => {
      expect(geo.timelineEnd).toEqual(new Date(2026, 7, 9)); // Aug = 7
    });

    it('should mark the week of Jun 8 (index 9) as isToday', () => {
      expect(geo.columns[9].isToday).toBeTrue();
      expect(geo.columns[9].start).toEqual(new Date(2026, 5, 8));
    });

    it('should not mark other week columns as isToday', () => {
      const others = geo.columns.filter((_, i) => i !== 9);
      expect(others.every((c) => !c.isToday)).toBeTrue();
    });
  });

  // ─── buildGeometry — month ──────────────────────────────────────────────────

  describe('buildGeometry() — month scale', () => {
    let geo: TimelineGeometry;

    beforeEach(() => {
      geo = service.buildGeometry('month', TODAY);
    });

    // rangeStart = Dec 8, 2025 → first column = Dec 1, 2025
    // rangeEnd   = Dec 8, 2026 → last column  = Dec 1, 2026
    // 13 columns: Dec 2025 … Dec 2026
    it('should produce 13 columns', () => {
      expect(geo.columns.length).toBe(13);
    });

    it('should set pxPerDay to 6', () => {
      expect(geo.pxPerDay).toBe(6);
    });

    it('should set timelineStart to Dec 1 2025', () => {
      expect(geo.timelineStart).toEqual(new Date(2025, 11, 1)); // Dec = 11
    });

    it('should set timelineEnd to Dec 31 2026', () => {
      expect(geo.timelineEnd).toEqual(new Date(2026, 11, 31));
    });

    it('should mark June 2026 column (index 6) as isToday', () => {
      expect(geo.columns[6].isToday).toBeTrue();
      expect(geo.columns[6].start).toEqual(new Date(2026, 5, 1));
    });

    it('should not mark other month columns as isToday', () => {
      const others = geo.columns.filter((_, i) => i !== 6);
      expect(others.every((c) => !c.isToday)).toBeTrue();
    });
  });

  // ─── barPosition ────────────────────────────────────────────────────────────

  describe('barPosition()', () => {
    // Use day geometry for precise pixel assertions
    // timelineStart = May 25, totalWidth = 3277, pxPerDay = 113
    let geo: TimelineGeometry;

    beforeEach(() => {
      geo = service.buildGeometry('day', TODAY);
    });

    it('should compute correct left and width for an order within the timeline', () => {
      // Jun 8 – Jun 14: daysDiff(May 25, Jun 8) = 14 → left = 14*113 = 1582
      //                 daysDiff(May 25, Jun 14) = 20 → right = 21*113 = 2373 → width = 791
      const order = makeOrder('o1', 'wc-1', '2026-06-08', '2026-06-14');
      const pos = service.barPosition(order, geo);
      expect(pos.left).toBe(1582);
      expect(pos.width).toBe(791);
    });

    it('should clamp left to 0 when order starts before the timeline', () => {
      // May 1 – Jun 5: rawLeft = -24*113 < 0 → 0; rawRight = 12*113 = 1356
      const order = makeOrder('o2', 'wc-1', '2026-05-01', '2026-06-05');
      const pos = service.barPosition(order, geo);
      expect(pos.left).toBe(0);
      expect(pos.width).toBe(1356);
    });

    it('should clamp right to totalWidth when order ends after the timeline', () => {
      // Jun 18 – Jul 10: rawLeft = 24*113 = 2712; rawRight = 47*113 = 5311 → 3277
      const order = makeOrder('o3', 'wc-1', '2026-06-18', '2026-07-10');
      const pos = service.barPosition(order, geo);
      expect(pos.left).toBe(2712);
      expect(pos.width).toBe(565);
    });

    it('should return width 0 when order is entirely outside the timeline', () => {
      const order = makeOrder('o4', 'wc-1', '2024-01-01', '2024-01-10');
      const pos = service.barPosition(order, geo);
      expect(pos.width).toBe(0);
    });
  });

});
