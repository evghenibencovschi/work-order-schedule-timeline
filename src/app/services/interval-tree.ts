import { WorkOrderDocument } from '../models';

interface TreeNode {
  order: WorkOrderDocument;
  maxEndISO: string;
  left: TreeNode | null;
  right: TreeNode | null;
}

export class IntervalTree {
  private root: TreeNode | null = null;

  build(orders: WorkOrderDocument[]): void {
    const sorted = [...orders].sort((a, b) =>
      a.data.startDate < b.data.startDate ? -1 : a.data.startDate > b.data.startDate ? 1 : 0
    );
    this.root = this.buildFromSorted(sorted, 0, sorted.length - 1);
  }

  private buildFromSorted(arr: WorkOrderDocument[], lo: number, hi: number): TreeNode | null {
    if (lo > hi) return null;
    const mid = (lo + hi) >> 1;
    const order = arr[mid];
    const left = this.buildFromSorted(arr, lo, mid - 1);
    const right = this.buildFromSorted(arr, mid + 1, hi);
    const maxEndISO = [
      order.data.endDate,
      left?.maxEndISO,
      right?.maxEndISO,
    ].filter((v): v is string => v !== undefined).reduce((a, b) => (a > b ? a : b));
    return { order, maxEndISO, left, right };
  }

  query(windowStartISO: string, windowEndISO: string): WorkOrderDocument[] {
    const result: WorkOrderDocument[] = [];
    this.searchNode(this.root, windowStartISO, windowEndISO, result);
    return result;
  }

  private searchNode(
    node: TreeNode | null,
    winStart: string,
    winEnd: string,
    result: WorkOrderDocument[]
  ): void {
    if (node === null) return;
    if (node.maxEndISO < winStart) return;
    this.searchNode(node.left, winStart, winEnd, result);
    if (node.order.data.startDate <= winEnd) {
      if (node.order.data.endDate >= winStart) {
        result.push(node.order);
      }
      this.searchNode(node.right, winStart, winEnd, result);
    }
  }
}
