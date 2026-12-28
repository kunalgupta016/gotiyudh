import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { CONTINUOUS_BOARD_LINES, NODE_IDS } from '../game/boardGeometry';
import type { MoveOption, NodeId } from '../game/types';
import { BOARD_SURFACE_Y, nodeToWorldPos } from './boardScale';
import { getDarkWoodTexture, getWoodTexture } from './proceduralTextures';

interface GameBoard3DProps {
  selectedNodeId: NodeId | null;
  validMoves: MoveOption[];
  onNodeClick: (nodeId: NodeId) => void;
}

interface LineTransform {
  key: string;
  position: [number, number, number];
  length: number;
  angleY: number;
}

function ValidMoveIndicator({
  nodeId,
  moveType,
  onSelect,
}: {
  nodeId: NodeId;
  moveType: 'normal' | 'capture';
  onSelect: (id: NodeId) => void;
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);
  const [x, y, z] = nodeToWorldPos(nodeId);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const pulse = 1 + Math.sin(t * (moveType === 'capture' ? 6 : 4)) * 0.1;
    if (ringRef.current) {
      ringRef.current.scale.set(pulse, pulse, 1);
    }
    if (innerRef.current) {
      const mat = innerRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = moveType === 'capture' ? 1.2 + Math.sin(t * 6) * 0.4 : 0.9 + Math.sin(t * 4) * 0.25;
    }
  });

  const color = moveType === 'capture' ? '#f59e0b' : '#22c55e';

  return (
    <group position={[x, y + 0.015, z]}>
      {/* Outer pulsing ring */}
      <mesh
        ref={ringRef}
        rotation={[-Math.PI / 2, 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(nodeId);
        }}
      >
        <ringGeometry args={[0.21, 0.31, 32]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={1.1}
          roughness={0.2}
          transparent
          opacity={0.92}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Inner glowing disc */}
      <mesh
        ref={innerRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.004, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(nodeId);
        }}
      >
        <circleGeometry args={[moveType === 'capture' ? 0.14 : 0.11, 24]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={1.0}
          transparent
          opacity={0.65}
        />
      </mesh>

      {/* Second outer halo for captures to make them unmistakable */}
      {moveType === 'capture' && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
          <ringGeometry args={[0.34, 0.39, 32]} />
          <meshStandardMaterial
            color="#fbbf24"
            emissive="#f59e0b"
            emissiveIntensity={1.3}
            transparent
            opacity={0.75}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
}

export function GameBoard3D({ selectedNodeId, validMoves, onNodeClick }: GameBoard3DProps) {
  const woodTexture = useMemo(() => getWoodTexture(), []);
  const darkWoodTexture = useMemo(() => getDarkWoodTexture(), []);

  const lineTransforms = useMemo<LineTransform[]>(() => {
    return CONTINUOUS_BOARD_LINES.map(([a, b]) => {
      const [ax, , az] = nodeToWorldPos(a);
      const [bx, , bz] = nodeToWorldPos(b);
      const dx = bx - ax;
      const dz = bz - az;
      const length = Math.hypot(dx, dz);
      const angleY = Math.atan2(dx, dz);
      return {
        key: `${a}-${b}`,
        position: [(ax + bx) / 2, BOARD_SURFACE_Y + 0.003, (az + bz) / 2],
        length,
        angleY,
      };
    });
  }, []);

  const moveMap = useMemo(() => {
    const map = new Map<NodeId, MoveOption>();
    for (const m of validMoves) {
      map.set(m.to, m);
    }
    return map;
  }, [validMoves]);

  const cornerPositions: [number, number, number][] = [
    [-3.12, BOARD_SURFACE_Y + 0.02, -3.12],
    [3.12, BOARD_SURFACE_Y + 0.02, -3.12],
    [-3.12, BOARD_SURFACE_Y + 0.02, 3.12],
    [3.12, BOARD_SURFACE_Y + 0.02, 3.12],
  ];

  return (
    <group>
      {/* Low carved chowki / plinth base */}
      <mesh position={[0, -0.06, 0]} receiveShadow castShadow>
        <boxGeometry args={[6.95, 0.24, 6.95]} />
        <meshStandardMaterial map={darkWoodTexture} roughness={0.7} metalness={0.05} />
      </mesh>

      {/* Outer carved border frame */}
      <mesh position={[0, 0.08, 0]} receiveShadow castShadow>
        <boxGeometry args={[6.68, 0.3, 6.68]} />
        <meshStandardMaterial map={darkWoodTexture} roughness={0.55} metalness={0.08} />
      </mesh>

      {/* Main handcrafted wooden playing surface */}
      <mesh position={[0, BOARD_SURFACE_Y - 0.14, 0]} receiveShadow castShadow>
        <boxGeometry args={[6.08, 0.28, 6.08]} />
        <meshStandardMaterial map={woodTexture} roughness={0.48} metalness={0.05} />
      </mesh>

      {/* Subtle brass inlay trim around playing surface */}
      <mesh position={[0, BOARD_SURFACE_Y + 0.002, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 4]} receiveShadow>
        <ringGeometry args={[4.06, 4.12, 4]} />
        <meshStandardMaterial color="#b48a3e" metalness={0.75} roughness={0.32} />
      </mesh>

      {/* 4 Brass corner medallions on the wooden frame */}
      {cornerPositions.map((pos, i) => (
        <group key={i} position={pos}>
          <mesh castShadow>
            <cylinderGeometry args={[0.14, 0.16, 0.03, 16]} />
            <meshStandardMaterial color="#d4a24c" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.018, 0]}>
            <sphereGeometry args={[0.055, 12, 12]} />
            <meshStandardMaterial color="#f5cf78" metalness={0.9} roughness={0.2} />
          </mesh>
        </group>
      ))}

      {/* Exact engraved & brass-inlaid board lines from reference */}
      {lineTransforms.map((line) => (
        <group key={line.key} position={line.position} rotation={[0, line.angleY, 0]}>
          {/* Dark recessed channel */}
          <mesh receiveShadow>
            <boxGeometry args={[0.075, 0.008, line.length]} />
            <meshStandardMaterial color="#2a160a" roughness={0.85} />
          </mesh>
          {/* Warm brass/ivory inlay strip */}
          <mesh position={[0, 0.003, 0]}>
            <boxGeometry args={[0.026, 0.006, line.length]} />
            <meshStandardMaterial color="#d6b16a" metalness={0.55} roughness={0.35} />
          </mesh>
        </group>
      ))}

      {/* 21 Intersection placement points + touch hitboxes */}
      {NODE_IDS.map((nodeId) => {
        const [x, y, z] = nodeToWorldPos(nodeId);
        const move = moveMap.get(nodeId);
        const isSelected = selectedNodeId === nodeId;

        return (
          <group key={nodeId}>
            {/* Carved socket disc at intersection */}
            <mesh position={[x, y + 0.004, z]} receiveShadow>
              <cylinderGeometry args={[0.17, 0.18, 0.012, 24]} />
              <meshStandardMaterial color="#3b1f0e" roughness={0.7} />
            </mesh>
            {/* Brass ring around socket */}
            <mesh position={[x, y + 0.011, z]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.135, 0.17, 24]} />
              <meshStandardMaterial
                color={isSelected ? '#fde047' : '#c99b49'}
                emissive={isSelected ? '#eab308' : '#000000'}
                emissiveIntensity={isSelected ? 0.6 : 0}
                metalness={0.7}
                roughness={0.3}
              />
            </mesh>

            {/* Valid move indicator */}
            {move && (
              <ValidMoveIndicator
                nodeId={nodeId}
                moveType={move.type}
                onSelect={onNodeClick}
              />
            )}

            {/* Large invisible touch-friendly hit target */}
            <mesh
              position={[x, y + 0.12, z]}
              onClick={(e) => {
                e.stopPropagation();
                onNodeClick(nodeId);
              }}
            >
              <cylinderGeometry args={[0.41, 0.41, 0.28, 16]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
