import { BOARD_NODES, NODE_IDS } from './boardGeometry';
import {
  endTurn,
  executeMove,
  getCaptureMovesForNode,
  getOpponent,
  getPieceAt,
  getRemainingCount,
  getValidMovesForNode,
  selectNode,
} from './engine';
import type { GameState, MoveOption, NodeId, Team } from './types';

export type BotDifficulty = 'easy' | 'medium' | 'hard';

export type BotDecision =
  | { action: 'move'; from: NodeId; to: NodeId }
  | { action: 'endTurn' };

const CENTER_WEIGHTS: Partial<Record<NodeId, number>> = {
  C: 24,
  A8: 12,
  B8: 12,
  A7: 10,
  A9: 10,
  B7: 10,
  B9: 10,
  ML: 6,
  MR: 6,
  A5: 5,
  B5: 5,
};

function getAllValidMoves(state: GameState): MoveOption[] {
  if (state.winner) return [];
  if (state.activeMultiCaptureNodeId) {
    return getCaptureMovesForNode(state, state.activeMultiCaptureNodeId);
  }
  const moves: MoveOption[] = [];
  for (const id of NODE_IDS) {
    const piece = getPieceAt(state.pieces, id);
    if (piece && piece.team === state.currentTurn) {
      moves.push(...getValidMovesForNode(state, id));
    }
  }
  return moves;
}

function evaluateState(state: GameState, perspective: Team): number {
  if (state.winner === perspective) return 100000;
  if (state.winner === getOpponent(perspective)) return -100000;

  const opponent = getOpponent(perspective);
  const myCount = getRemainingCount(state.pieces, perspective);
  const oppCount = getRemainingCount(state.pieces, opponent);

  let score = (myCount - oppCount) * 220;

  for (const piece of state.pieces) {
    if (piece.captured) continue;
    const posWeight = CENTER_WEIGHTS[piece.nodeId] ?? 2;
    const forwardBonus =
      piece.team === 'red'
        ? (3 - BOARD_NODES[piece.nodeId].y) * 2
        : (3 + BOARD_NODES[piece.nodeId].y) * 2;
    const val = posWeight + forwardBonus;
    score += piece.team === perspective ? val : -val;
  }

  return score;
}

function simulateMove(state: GameState, move: MoveOption): GameState {
  const selected = state.selectedNodeId === move.from ? state : selectNode(state, move.from);
  return executeMove(selected, move.to).nextState;
}

function minimax(
  state: GameState,
  depth: number,
  alpha: number,
  beta: number,
  perspective: Team
): number {
  if (depth === 0 || state.winner !== null) {
    return evaluateState(state, perspective);
  }

  const moves = getAllValidMoves(state);
  if (moves.length === 0) {
    if (state.activeMultiCaptureNodeId) {
      return minimax(endTurn(state), depth - 1, alpha, beta, perspective);
    }
    return evaluateState(state, perspective);
  }

  // Order captures first for better pruning
  moves.sort((a, b) => (a.type === 'capture' ? -1 : 1) - (b.type === 'capture' ? -1 : 1));

  const maximizing = state.currentTurn === perspective;

  if (maximizing) {
    let best = -Infinity;
    for (const move of moves) {
      const next = simulateMove(state, move);
      // If multi-capture continues, keep same depth-1 or same turn evaluation
      const val = minimax(
        next,
        next.currentTurn === state.currentTurn ? depth : depth - 1,
        alpha,
        beta,
        perspective
      );
      best = Math.max(best, val);
      alpha = Math.max(alpha, best);
      if (beta <= alpha) break;
    }
    // Also consider ending multi-capture early if active
    if (state.activeMultiCaptureNodeId) {
      const endedVal = minimax(endTurn(state), depth - 1, alpha, beta, perspective);
      best = Math.max(best, endedVal);
    }
    return best;
  } else {
    let best = Infinity;
    for (const move of moves) {
      const next = simulateMove(state, move);
      const val = minimax(
        next,
        next.currentTurn === state.currentTurn ? depth : depth - 1,
        alpha,
        beta,
        perspective
      );
      best = Math.min(best, val);
      beta = Math.min(beta, best);
      if (beta <= alpha) break;
    }
    if (state.activeMultiCaptureNodeId) {
      const endedVal = minimax(endTurn(state), depth - 1, alpha, beta, perspective);
      best = Math.min(best, endedVal);
    }
    return best;
  }
}

export function chooseBotStep(state: GameState, difficulty: BotDifficulty): BotDecision | null {
  if (state.winner) return null;

  const moves = getAllValidMoves(state);
  if (moves.length === 0) {
    if (state.activeMultiCaptureNodeId) {
      return { action: 'endTurn' };
    }
    return null;
  }

  // EASY: mostly random, occasional capture
  if (difficulty === 'easy') {
    if (state.activeMultiCaptureNodeId && Math.random() < 0.45) {
      return { action: 'endTurn' };
    }
    const captures = moves.filter((m) => m.type === 'capture');
    if (captures.length > 0 && Math.random() < 0.4) {
      const pick = captures[Math.floor(Math.random() * captures.length)];
      return { action: 'move', from: pick.from, to: pick.to };
    }
    const pick = moves[Math.floor(Math.random() * moves.length)];
    return { action: 'move', from: pick.from, to: pick.to };
  }

  // MEDIUM: prefers captures, center control, and avoids immediate hang
  if (difficulty === 'medium') {
    let bestScore = -Infinity;
    let bestMove = moves[0];
    const botTeam = state.currentTurn;

    for (const move of moves) {
      const next = simulateMove(state, move);
      let score = evaluateState(next, botTeam);
      if (move.type === 'capture') score += 90;

      // Check if opponent can immediately capture back
      if (next.currentTurn !== botTeam && !next.winner) {
        const oppMoves = getAllValidMoves(next);
        if (oppMoves.some((m) => m.type === 'capture')) {
          score -= 110;
        }
      }

      // Slight randomness so medium isn't robotic
      score += (Math.random() - 0.5) * 14;
      if (score > bestScore) {
        bestScore = score;
        bestMove = move;
      }
    }

    return { action: 'move', from: bestMove.from, to: bestMove.to };
  }

  // HARD: Alpha-Beta Minimax (depth 4)
  const botTeam = state.currentTurn;
  let bestScore = -Infinity;
  let bestDecision: BotDecision = { action: 'move', from: moves[0].from, to: moves[0].to };

  // Order captures first
  const orderedMoves = [...moves].sort(
    (a, b) => (a.type === 'capture' ? -1 : 1) - (b.type === 'capture' ? -1 : 1)
  );

  for (const move of orderedMoves) {
    const next = simulateMove(state, move);
    const score = minimax(
      next,
      next.currentTurn === botTeam ? 4 : 3,
      -Infinity,
      Infinity,
      botTeam
    );
    if (score > bestScore) {
      bestScore = score;
      bestDecision = { action: 'move', from: move.from, to: move.to };
    }
  }

  if (state.activeMultiCaptureNodeId) {
    const endScore = minimax(endTurn(state), 3, -Infinity, Infinity, botTeam);
    if (endScore > bestScore) {
      bestDecision = { action: 'endTurn' };
    }
  }

  return bestDecision;
}
