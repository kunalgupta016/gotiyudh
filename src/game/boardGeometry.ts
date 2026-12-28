import type { BoardNode, NodeId } from './types';

/**
 * Exact 21 intersections from the reference board image.
 * Coordinates are in [-3, +3] grid units where:
 *  - +y is top (Red side: A1..A9)
 *  - 0 is middle row (ML, C, MR)
 *  - -y is bottom (Blue side: B1..B9)
 */
export const BOARD_NODES: Record<NodeId, BoardNode> = {
  // Red outer row
  A1: { id: 'A1', x: -3, y: 3, initialOwner: 'red' },
  A2: { id: 'A2', x: 0, y: 3, initialOwner: 'red' },
  A3: { id: 'A3', x: 3, y: 3, initialOwner: 'red' },
  // Red second row
  A6: { id: 'A6', x: -2, y: 2, initialOwner: 'red' },
  A5: { id: 'A5', x: 0, y: 2, initialOwner: 'red' },
  A4: { id: 'A4', x: 2, y: 2, initialOwner: 'red' },
  // Red inner row
  A7: { id: 'A7', x: -1, y: 1, initialOwner: 'red' },
  A8: { id: 'A8', x: 0, y: 1, initialOwner: 'red' },
  A9: { id: 'A9', x: 1, y: 1, initialOwner: 'red' },

  // Middle row (starts empty)
  ML: { id: 'ML', x: -3, y: 0, initialOwner: null },
  C: { id: 'C', x: 0, y: 0, initialOwner: null },
  MR: { id: 'MR', x: 3, y: 0, initialOwner: null },

  // Blue inner row
  B7: { id: 'B7', x: -1, y: -1, initialOwner: 'blue' },
  B8: { id: 'B8', x: 0, y: -1, initialOwner: 'blue' },
  B9: { id: 'B9', x: 1, y: -1, initialOwner: 'blue' },
  // Blue second row
  B6: { id: 'B6', x: -2, y: -2, initialOwner: 'blue' },
  B5: { id: 'B5', x: 0, y: -2, initialOwner: 'blue' },
  B4: { id: 'B4', x: 2, y: -2, initialOwner: 'blue' },
  // Blue outer row
  B1: { id: 'B1', x: -3, y: -3, initialOwner: 'blue' },
  B2: { id: 'B2', x: 0, y: -3, initialOwner: 'blue' },
  B3: { id: 'B3', x: 3, y: -3, initialOwner: 'blue' },
};

export const NODE_IDS = Object.keys(BOARD_NODES) as NodeId[];

/**
 * Exact line connections (edges) from the reference image.
 * Never invent extra connections.
 */
export const BOARD_EDGES: ReadonlyArray<readonly [NodeId, NodeId]> = [
  // Horizontal lines
  ['A1', 'A2'],
  ['A2', 'A3'],
  ['A6', 'A5'],
  ['A5', 'A4'],
  ['A7', 'A8'],
  ['A8', 'A9'],
  ['ML', 'C'],
  ['C', 'MR'],
  ['B7', 'B8'],
  ['B8', 'B9'],
  ['B6', 'B5'],
  ['B5', 'B4'],
  ['B1', 'B2'],
  ['B2', 'B3'],

  // Vertical lines (left outer, center, right outer)
  ['A1', 'ML'],
  ['ML', 'B1'],
  ['A2', 'A5'],
  ['A5', 'A8'],
  ['A8', 'C'],
  ['C', 'B8'],
  ['B8', 'B5'],
  ['B5', 'B2'],
  ['A3', 'MR'],
  ['MR', 'B3'],

  // Main diagonals
  ['A1', 'A6'],
  ['A6', 'A7'],
  ['A7', 'C'],
  ['C', 'B9'],
  ['B9', 'B4'],
  ['B4', 'B3'],

  ['A3', 'A4'],
  ['A4', 'A9'],
  ['A9', 'C'],
  ['C', 'B7'],
  ['B7', 'B6'],
  ['B6', 'B1'],
];

/**
 * Continuous straight-line segments for 3D board engraving/inlay rendering.
 * Each entry is [startNodeId, endNodeId] spanning the full collinear line.
 */
export const CONTINUOUS_BOARD_LINES: ReadonlyArray<readonly [NodeId, NodeId]> = [
  // 7 horizontal lines
  ['A1', 'A3'],
  ['A6', 'A4'],
  ['A7', 'A9'],
  ['ML', 'MR'],
  ['B7', 'B9'],
  ['B6', 'B4'],
  ['B1', 'B3'],
  // 3 vertical lines
  ['A1', 'B1'],
  ['A2', 'B2'],
  ['A3', 'B3'],
  // 2 main diagonal lines
  ['A1', 'B3'],
  ['A3', 'B1'],
];

export const ADJACENCY: Record<NodeId, NodeId[]> = (() => {
  const map = {} as Record<NodeId, NodeId[]>;
  for (const id of NODE_IDS) {
    map[id] = [];
  }
  for (const [u, v] of BOARD_EDGES) {
    map[u].push(v);
    map[v].push(u);
  }
  return map;
})();

export interface JumpTarget {
  over: NodeId;
  to: NodeId;
}

/**
 * Precomputed valid straight-line capture jumps from each node.
 * A jump (from -> over -> to) is valid iff:
 *   1. (from, over) is a board edge
 *   2. (over, to) is a board edge
 *   3. from -> over -> to is collinear in the same direction (cross === 0 && dot > 0)
 */
export const STRAIGHT_JUMPS: Record<NodeId, JumpTarget[]> = (() => {
  const map = {} as Record<NodeId, JumpTarget[]>;
  for (const from of NODE_IDS) {
    const jumps: JumpTarget[] = [];
    const pFrom = BOARD_NODES[from];
    for (const over of ADJACENCY[from]) {
      const pOver = BOARD_NODES[over];
      const v1x = pOver.x - pFrom.x;
      const v1y = pOver.y - pFrom.y;
      for (const to of ADJACENCY[over]) {
        if (to === from) continue;
        const pTo = BOARD_NODES[to];
        const v2x = pTo.x - pOver.x;
        const v2y = pTo.y - pOver.y;
        const cross = v1x * v2y - v1y * v2x;
        const dot = v1x * v2x + v1y * v2y;
        if (cross === 0 && dot > 0) {
          jumps.push({ over, to });
        }
      }
    }
    map[from] = jumps;
  }
  return map;
})();
