export type Timescale = 'day' | 'week' | 'month';

export interface TimelineColumn {
  start: Date;
  label: string;
  isToday: boolean;
}

export interface TimelineGeometry {
  columns: TimelineColumn[];
  pxPerDay: number;
  timelineStart: Date;
  timelineEnd: Date;
  totalWidth: number;
}
