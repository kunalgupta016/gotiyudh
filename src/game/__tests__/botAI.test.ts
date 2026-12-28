import { describe, expect, it } from 'vitest';
import { chooseBotStep } from '../botAI';
import { createInitialGameState, getValidMovesForNode } from '../engine';
import type { GameState, NodeId, Piece } from '../types';

function makeState(redNodes: NodeId[], blueNodes: NodeId[], currentTurn: 'red' | 'blue'): GameState {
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

describe('Goti Yudh Bot AI', () => {
  it('returns a valid move for Easy, Medium, and Hard on initial board', () => {
    const state = createInitialGameState('blue');
    for (const diff of ['easy', 'medium', 'hard'] as const) {
      const decision = chooseBotStep(state, diff);
      expect(decision).not.toBeNull();
      expect(decision?.action).toBe('move');
      if (decision?.action === 'move') {
        const valid = getValidMovesForNode(state, decision.from);
        expect(valid.some((m) => m.to === decision.to)).toBe(true);
      }
    }
  });

  it('Hard and Medium bots take an immediate winning capture', () => {
    const state = makeState(['C'], ['A7'], 'blue');
    for (const diff of ['medium', 'hard'] as const) {
      const decision = chooseBotStep(state, diff);
      expect(decision).toEqual({ action: 'move', from: 'A7', to: 'B9' });
    }
  });
});
