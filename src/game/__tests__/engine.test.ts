import { describe, expect, it } from 'vitest';
import { ADJACENCY, BOARD_NODES, NODE_IDS } from '../boardGeometry';
import {
  createInitialGameState,
  endTurn,
  executeMove,
  getPieceAt,
  getRemainingCount,
  getValidMovesForNode,
  selectNode,
} from '../engine';
import type { GameState, NodeId, Piece } from '../types';

function makeCustomState(
  redNodes: NodeId[],
  blueNodes: NodeId[],
  currentTurn: 'red' | 'blue' = 'red'
): GameState {
  const pieces: Piece[] = [
    ...redNodes.map((nodeId, i) => ({
      id: `red-${i + 1}`,
      team: 'red' as const,
      nodeId,
      captured: false,
    })),
    ...blueNodes.map((nodeId, i) => ({
      id: `blue-${i + 1}`,
      team: 'blue' as const,
      nodeId,
      captured: false,
    })),
  ];
  return {
    pieces,
    currentTurn,
    selectedNodeId: null,
    activeMultiCaptureNodeId: null,
    winner: null,
    turnCount: 1,
    lastMove: null,
    capturesInCurrentTurn: 0,
  };
}

describe('Goti Yudh Game Engine', () => {
  it('sets up exact initial positions with 9 pieces per team and 3 empty middle intersections', () => {
    const state = createInitialGameState();
    expect(NODE_IDS).toHaveLength(21);
    expect(getRemainingCount(state.pieces, 'red')).toBe(9);
    expect(getRemainingCount(state.pieces, 'blue')).toBe(9);

    const redNodes: NodeId[] = ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'A9'];
    const blueNodes: NodeId[] = ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B9'];
    const emptyNodes: NodeId[] = ['ML', 'C', 'MR'];

    for (const id of redNodes) {
      expect(getPieceAt(state.pieces, id)?.team).toBe('red');
    }
    for (const id of blueNodes) {
      expect(getPieceAt(state.pieces, id)?.team).toBe('blue');
    }
    for (const id of emptyNodes) {
      expect(getPieceAt(state.pieces, id)).toBeNull();
    }
  });

  it('preserves exact reference board connections and does not invent extra edges', () => {
    // ML only connects to A1, C, B1 (never A6 or B6)
    expect(ADJACENCY.ML.slice().sort()).toEqual(['A1', 'B1', 'C']);
    expect(ADJACENCY.MR.slice().sort()).toEqual(['A3', 'B3', 'C']);
    // C connects to A7, A8, A9, ML, MR, B7, B8, B9 (8 neighbors)
    expect(ADJACENCY.C.slice().sort()).toEqual(['A7', 'A8', 'A9', 'B7', 'B8', 'B9', 'ML', 'MR']);
    // A6 connects only to A1, A5, A7 (never B6 or ML)
    expect(ADJACENCY.A6.slice().sort()).toEqual(['A1', 'A5', 'A7']);
    // A4 connects only to A3, A5, A9 (never B4 or MR)
    expect(ADJACENCY.A4.slice().sort()).toEqual(['A3', 'A5', 'A9']);
    // Verify symmetry of all edges
    for (const id of NODE_IDS) {
      for (const n of ADJACENCY[id]) {
        expect(ADJACENCY[n]).toContain(id);
      }
      expect(BOARD_NODES[id]).toBeDefined();
    }
  });

  it('allows only connected empty intersections for normal movement (no skipping, no occupied)', () => {
    const state = createInitialGameState('red');
    // A7 can move to C (only empty adjacent intersection); A6, A8 are occupied
    const a7Moves = getValidMovesForNode(state, 'A7');
    expect(a7Moves).toEqual([{ type: 'normal', from: 'A7', to: 'C' }]);

    // A1 can move to ML (empty), while A2 and A5 are completely blocked at start
    expect(getValidMovesForNode(state, 'A1')).toEqual([{ type: 'normal', from: 'A1', to: 'ML' }]);
    expect(getValidMovesForNode(state, 'A2')).toEqual([]);
    expect(getValidMovesForNode(state, 'A5')).toEqual([]);

    // A6 cannot skip A7 to C
    expect(getValidMovesForNode(state, 'A6')).toEqual([]);

    // A9 can move only to C
    expect(getValidMovesForNode(state, 'A9')).toEqual([{ type: 'normal', from: 'A9', to: 'C' }]);
  });

  it('executes a valid single capture and removes the opponent piece', () => {
    let state = makeCustomState(['A7'], ['C'], 'red');
    state = selectNode(state, 'A7');
    const valid = getValidMovesForNode(state, 'A7');
    const captureMove = valid.find((m) => m.type === 'capture');
    expect(captureMove).toEqual({
      type: 'capture',
      from: 'A7',
      to: 'B9',
      capturedNodeId: 'C',
      capturedPieceId: 'blue-1',
    });

    // Add a second blue piece so game doesn't end immediately
    state = makeCustomState(['A7'], ['C', 'B1'], 'red');
    state = selectNode(state, 'A7');
    const { nextState, move } = executeMove(state, 'B9');
    expect(move?.type).toBe('capture');
    expect(getPieceAt(nextState.pieces, 'A7')).toBeNull();
    expect(getPieceAt(nextState.pieces, 'C')).toBeNull();
    expect(getPieceAt(nextState.pieces, 'B9')?.team).toBe('red');
    expect(getRemainingCount(nextState.pieces, 'blue')).toBe(1);
    expect(nextState.currentTurn).toBe('blue');
  });

  it('forbids capture when landing point is occupied', () => {
    const state = makeCustomState(['A7', 'B9'], ['C'], 'red');
    const moves = getValidMovesForNode(state, 'A7');
    expect(moves.some((m) => m.type === 'capture')).toBe(false);
  });

  it('supports multiple captures in one turn without switching turns prematurely', () => {
    // Red at A7 jumps over Blue at C -> lands on B9, then jumps over Blue at B4 -> lands on B3
    let state = makeCustomState(['A7'], ['C', 'B4', 'B1'], 'red');
    state = selectNode(state, 'A7');

    // First capture: A7 -> B9 (over C)
    const step1 = executeMove(state, 'B9');
    expect(step1.move?.type).toBe('capture');
    expect(step1.nextState.currentTurn).toBe('red'); // Still Red's turn!
    expect(step1.nextState.activeMultiCaptureNodeId).toBe('B9');
    expect(step1.nextState.selectedNodeId).toBe('B9');

    // Only follow-up capture is allowed during chain (no normal moves)
    const followUps = getValidMovesForNode(step1.nextState, 'B9');
    expect(followUps).toEqual([
      {
        type: 'capture',
        from: 'B9',
        to: 'B3',
        capturedNodeId: 'B4',
        capturedPieceId: 'blue-2',
      },
    ]);

    // Second capture: B9 -> B3 (over B4)
    const step2 = executeMove(step1.nextState, 'B3');
    expect(step2.move?.type).toBe('capture');
    expect(getRemainingCount(step2.nextState.pieces, 'blue')).toBe(1);
    expect(step2.nextState.currentTurn).toBe('blue'); // No more captures, turn switches
    expect(step2.nextState.activeMultiCaptureNodeId).toBeNull();
  });

  it('treats capturing as optional (can choose normal move or stop multi-capture)', () => {
    // Red at A8 has a capture over C to B8, AND normal moves to A7, A9
    let state = makeCustomState(['A8'], ['C', 'B1'], 'red');
    state = selectNode(state, 'A8');
    const moves = getValidMovesForNode(state, 'A8');
    expect(moves.some((m) => m.type === 'capture' && m.to === 'B8')).toBe(true);
    expect(moves.some((m) => m.type === 'normal' && m.to === 'A7')).toBe(true);

    // Player chooses normal move instead of capture
    const normalRes = executeMove(state, 'A7');
    expect(normalRes.move?.type).toBe('normal');
    expect(normalRes.nextState.currentTurn).toBe('blue');
    expect(getRemainingCount(normalRes.nextState.pieces, 'blue')).toBe(2);

    // Or player does first capture in a chain and chooses to end turn early
    let chainState = makeCustomState(['A7'], ['C', 'B4', 'B1'], 'red');
    chainState = selectNode(chainState, 'A7');
    const cap1 = executeMove(chainState, 'B9').nextState;
    expect(cap1.currentTurn).toBe('red');
    const ended = endTurn(cap1);
    expect(ended.currentTurn).toBe('blue');
    expect(ended.activeMultiCaptureNodeId).toBeNull();
    expect(getRemainingCount(ended.pieces, 'blue')).toBe(2);
  });

  it('never allows capturing own pieces or jumping over own pieces', () => {
    const state = makeCustomState(['A7', 'C'], ['B1'], 'red');
    const moves = getValidMovesForNode(state, 'A7');
    expect(moves.some((m) => m.type === 'capture')).toBe(false);
    expect(moves.some((m) => m.to === 'B9')).toBe(false);
  });

  it('forbids jumping along non-collinear lines (e.g. A7 -> C -> MR)', () => {
    const state = makeCustomState(['A7'], ['C', 'B1'], 'red');
    const moves = getValidMovesForNode(state, 'A7');
    expect(moves.some((m) => m.to === 'MR')).toBe(false);
    expect(moves.some((m) => m.to === 'B8')).toBe(false);
  });

  it('detects victory immediately when a team has zero pieces remaining', () => {
    let state = makeCustomState(['A7'], ['C'], 'red');
    state = selectNode(state, 'A7');
    const { nextState } = executeMove(state, 'B9');
    expect(getRemainingCount(nextState.pieces, 'blue')).toBe(0);
    expect(nextState.winner).toBe('red');
  });

  it('switches turns properly and restores exact initial setup on restart', () => {
    let state = createInitialGameState('red');
    state = selectNode(state, 'A8');
    state = executeMove(state, 'C').nextState;
    expect(state.currentTurn).toBe('blue');
    expect(state.turnCount).toBe(2);

    const restarted = createInitialGameState('red');
    expect(restarted.currentTurn).toBe('red');
    expect(restarted.turnCount).toBe(1);
    expect(restarted.winner).toBeNull();
    expect(getRemainingCount(restarted.pieces, 'red')).toBe(9);
    expect(getRemainingCount(restarted.pieces, 'blue')).toBe(9);
    expect(getPieceAt(restarted.pieces, 'C')).toBeNull();
  });
});
