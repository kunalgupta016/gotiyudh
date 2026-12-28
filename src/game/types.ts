export type Team = 'red' | 'blue';

export type NodeId =
  | 'A1'
  | 'A2'
  | 'A3'
  | 'A4'
  | 'A5'
  | 'A6'
  | 'A7'
  | 'A8'
  | 'A9'
  | 'ML'
  | 'C'
  | 'MR'
  | 'B1'
  | 'B2'
  | 'B3'
  | 'B4'
  | 'B5'
  | 'B6'
  | 'B7'
  | 'B8'
  | 'B9';

export interface BoardNode {
  id: NodeId;
  x: number; // -3 to +3 in board grid units
  y: number; // -3 to +3 in board grid units (A is +y, B is -y)
  initialOwner: Team | null;
}

export interface Piece {
  id: string;
  team: Team;
  nodeId: NodeId;
  captured: boolean;
}

export type MoveType = 'normal' | 'capture';

export interface MoveOption {
  type: MoveType;
  from: NodeId;
  to: NodeId;
  capturedNodeId?: NodeId;
  capturedPieceId?: string;
}

export interface MoveRecord {
  turnNumber: number;
  team: Team;
  type: MoveType;
  from: NodeId;
  to: NodeId;
  capturedNodeId?: NodeId;
}

export interface GameState {
  pieces: Piece[];
  currentTurn: Team;
  selectedNodeId: NodeId | null;
  activeMultiCaptureNodeId: NodeId | null;
  winner: Team | null;
  turnCount: number;
  lastMove: MoveRecord | null;
  capturesInCurrentTurn: number;
}
