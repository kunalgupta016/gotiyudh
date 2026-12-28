import { Canvas } from '@react-three/fiber';
import { useMemo } from 'react';
import type { GameState, MoveOption, NodeId } from '../game/types';
import { CameraController } from './CameraController';
import { GameBoard3D } from './GameBoard3D';
import { GotiPiece3D } from './GotiPiece3D';
import { VillageEnvironment } from './VillageEnvironment';

interface GotiYudhSceneProps {
  gameState: GameState;
  validMoves: MoveOption[];
  onNodeClick: (nodeId: NodeId) => void;
  resetCameraTrigger: number;
  graphicsQuality: 'auto' | 'high' | 'medium';
  isMenuBackground?: boolean;
}

export function GotiYudhScene({
  gameState,
  validMoves,
  onNodeClick,
  resetCameraTrigger,
  graphicsQuality,
  isMenuBackground = false,
}: GotiYudhSceneProps) {
  const highQuality = useMemo(() => {
    if (graphicsQuality === 'high') return true;
    if (graphicsQuality === 'medium') return false;
    // Auto: check device pixel ratio & hardware concurrency
    const cores = typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 4 : 4;
    return cores >= 4;
  }, [graphicsQuality]);

  return (
    <div className="w-full h-full touch-none select-none">
      <Canvas
        shadows
        dpr={highQuality ? [1, 2] : [1, 1.5]}
        camera={{ fov: 42, near: 0.1, far: 60, position: [0, 7.6, 6.4] }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <VillageEnvironment winner={gameState.winner} highQuality={highQuality} />

        <GameBoard3D
          selectedNodeId={isMenuBackground ? null : gameState.selectedNodeId}
          validMoves={isMenuBackground ? [] : validMoves}
          onNodeClick={isMenuBackground ? () => {} : onNodeClick}
        />

        {gameState.pieces.map((piece) => (
          <GotiPiece3D
            key={piece.id}
            piece={piece}
            isSelected={!isMenuBackground && gameState.selectedNodeId === piece.nodeId}
            isCurrentTurnTeam={!isMenuBackground && gameState.currentTurn === piece.team}
            highQuality={highQuality}
            onSelect={() => {
              if (!isMenuBackground) {
                onNodeClick(piece.nodeId);
              }
            }}
          />
        ))}

        <CameraController
          resetTrigger={resetCameraTrigger}
          isMenuBackground={isMenuBackground}
        />
      </Canvas>
    </div>
  );
}
