import { ADJACENCY, BOARD_NODES, NODE_IDS, STRAIGHT_JUMPS } from './boardGeometry';
import type { GameState, MoveOption, NodeId, Piece, Team } from './types';

export function createInitialPieces(): Piece[] {
  const pieces: Piece[] = [];
  let redIdx = 1;
  let blueIdx = 1;

  for (const id of NODE_IDS) {
    const owner = BOARD_NODES[id].initialOwner;
    if (owner === 'red') {
      pieces.push({ id: `red-${redIdx++}`, team: 'red', nodeId: id, captured: false });
    } else if (owner === 'blue') {
      pieces.push({ id: `blue-${blueIdx++}`, team: 'blue', nodeId: id, captured: false });
    }
  }
  return pieces;
}

export function createInitialGameState(startingTurn: Team = 'red'): GameState {
  return {
    pieces: createInitialPieces(),
    currentTurn: startingTurn,
    selectedNodeId: null,
    activeMultiCaptureNodeId: null,
    winner: null,
    turnCount: 1,
    lastMove: null,
    capturesInCurrentTurn: 0,
  };
}

export function getPieceAt(pieces: readonly Piece[], nodeId: NodeId): Piece | null {
  for (const piece of pieces) {
    if (!piece.captured && piece.nodeId === nodeId) {
      return piece;
    }
  }
  return null;
}

export function getRemainingCount(pieces: readonly Piece[], team: Team): number {
  let count = 0;
  for (const piece of pieces) {
    if (!piece.captured && piece.team === team) {
      count++;
    }
  }
  return count;
}

export function getOpponent(team: Team): Team {
  return team === 'red' ? 'blue' : 'red';
}

export function getCaptureMovesForNode(state: GameState, nodeId: NodeId): MoveOption[] {
  if (state.winner) return [];
  const piece = getPieceAt(state.pieces, nodeId);
  if (!piece || piece.team !== state.currentTurn) return [];

  if (state.activeMultiCaptureNodeId !== null && state.activeMultiCaptureNodeId !== nodeId) {
    return [];
  }

  const opponent = getOpponent(state.currentTurn);
  const moves: MoveOption[] = [];

  for (const jump of STRAIGHT_JUMPS[nodeId]) {
    const overPiece = getPieceAt(state.pieces, jump.over);
    if (!overPiece || overPiece.team !== opponent) continue;

    const toPiece = getPieceAt(state.pieces, jump.to);
    if (toPiece !== null) continue;

    moves.push({
      type: 'capture',
      from: nodeId,
      to: jump.to,
      capturedNodeId: jump.over,
      capturedPieceId: overPiece.id,
    });
  }

  return moves;
}

export function getNormalMovesForNode(state: GameState, nodeId: NodeId): MoveOption[] {
  if (state.winner) return [];
  if (state.activeMultiCaptureNodeId !== null) return [];

  const piece = getPieceAt(state.pieces, nodeId);
  if (!piece || piece.team !== state.currentTurn) return [];

  const moves: MoveOption[] = [];
  for (const neighbor of ADJACENCY[nodeId]) {
    if (getPieceAt(state.pieces, neighbor) === null) {
      moves.push({
        type: 'normal',
        from: nodeId,
        to: neighbor,
      });
    }
  }
  return moves;
}

export function getValidMovesForNode(state: GameState, nodeId: NodeId): MoveOption[] {
  return [...getNormalMovesForNode(state, nodeId), ...getCaptureMovesForNode(state, nodeId)];
}

export function selectNode(state: GameState, nodeId: NodeId): GameState {
  if (state.winner) return state;

  if (state.activeMultiCaptureNodeId !== null) {
    // During multi-capture, only the active piece remains selected
    return state;
  }

  const piece = getPieceAt(state.pieces, nodeId);
  if (!piece || piece.team !== state.currentTurn) {
    return state;
  }

  return {
    ...state,
    selectedNodeId: state.selectedNodeId === nodeId ? null : nodeId,
  };
}

export function executeMove(
  state: GameState,
  toNodeId: NodeId
): { nextState: GameState; move: MoveOption | null } {
  if (state.winner || !state.selectedNodeId) {
    return { nextState: state, move: null };
  }

  const validMoves = getValidMovesForNode(state, state.selectedNodeId);
  const chosenMove = validMoves.find((m) => m.to === toNodeId);
  if (!chosenMove) {
    return { nextState: state, move: null };
  }

  const updatedPieces = state.pieces.map((p) => {
    if (!p.captured && p.nodeId === chosenMove.from) {
      return { ...p, nodeId: chosenMove.to };
    }
    if (chosenMove.type === 'capture' && p.id === chosenMove.capturedPieceId) {
      return { ...p, captured: true };
    }
    return p;
  });

  const moveRecord = {
    turnNumber: state.turnCount,
    team: state.currentTurn,
    type: chosenMove.type,
    from: chosenMove.from,
    to: chosenMove.to,
    capturedNodeId: chosenMove.capturedNodeId,
  };

  if (chosenMove.type === 'normal') {
    return {
      move: chosenMove,
      nextState: {
        ...state,
        pieces: updatedPieces,
        currentTurn: getOpponent(state.currentTurn),
        selectedNodeId: null,
        activeMultiCaptureNodeId: null,
        turnCount: state.turnCount + 1,
        lastMove: moveRecord,
        capturesInCurrentTurn: 0,
      },
    };
  }

  // Capture move
  const opponent = getOpponent(state.currentTurn);
  const opponentRemaining = getRemainingCount(updatedPieces, opponent);

  if (opponentRemaining === 0) {
    return {
      move: chosenMove,
      nextState: {
        ...state,
        pieces: updatedPieces,
        selectedNodeId: null,
        activeMultiCaptureNodeId: null,
        winner: state.currentTurn,
        lastMove: moveRecord,
        capturesInCurrentTurn: state.capturesInCurrentTurn + 1,
      },
    };
  }

  // Check if the same piece can chain another capture
  const intermediateState: GameState = {
    ...state,
    pieces: updatedPieces,
    selectedNodeId: chosenMove.to,
    activeMultiCaptureNodeId: chosenMove.to,
    lastMove: moveRecord,
    capturesInCurrentTurn: state.capturesInCurrentTurn + 1,
  };

  const followUpCaptures = getCaptureMovesForNode(intermediateState, chosenMove.to);
  if (followUpCaptures.length > 0) {
    return {
      move: chosenMove,
      nextState: intermediateState,
    };
  }

  // No further captures available: switch turn automatically
  return {
    move: chosenMove,
    nextState: {
      ...intermediateState,
      currentTurn: opponent,
      selectedNodeId: null,
      activeMultiCaptureNodeId: null,
      turnCount: state.turnCount + 1,
      capturesInCurrentTurn: 0,
    },
  };
}

export function endTurn(state: GameState): GameState {
  if (state.winner || state.activeMultiCaptureNodeId === null) {
    return state;
  }
  return {
    ...state,
    currentTurn: getOpponent(state.currentTurn),
    selectedNodeId: null,
    activeMultiCaptureNodeId: null,
    turnCount: state.turnCount + 1,
    capturesInCurrentTurn: 0,
  };
}
