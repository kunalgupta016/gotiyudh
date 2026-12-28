import { BOARD_NODES } from '../game/boardGeometry';
import type { NodeId } from '../game/types';

export const BOARD_GRID_SCALE = 0.86;
export const BOARD_SURFACE_Y = 0.24; // Top surface of the 3D wooden board

export function nodeToWorldPos(nodeId: NodeId): [number, number, number] {
  const n = BOARD_NODES[nodeId];
  return [n.x * BOARD_GRID_SCALE, BOARD_SURFACE_Y, -n.y * BOARD_GRID_SCALE];
}
