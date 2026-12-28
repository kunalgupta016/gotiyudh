import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import type { Piece } from '../game/types';
import { BOARD_SURFACE_Y, nodeToWorldPos } from './boardScale';

interface GotiPiece3DProps {
  piece: Piece;
  isSelected: boolean;
  isCurrentTurnTeam: boolean;
  highQuality: boolean;
  onSelect: () => void;
}

// Shared LatheGeometry for all 18 gotis (consistent handcrafted traditional pawn/stone profile)
let sharedGotiGeometry: THREE.LatheGeometry | null = null;
function getSharedGotiGeometry(): THREE.LatheGeometry {
  if (sharedGotiGeometry) return sharedGotiGeometry;

  const points: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.24, 0.0),
    new THREE.Vector2(0.26, 0.03),
    new THREE.Vector2(0.25, 0.07),
    new THREE.Vector2(0.20, 0.11),
    new THREE.Vector2(0.155, 0.19),
    new THREE.Vector2(0.145, 0.25),
    new THREE.Vector2(0.175, 0.29),
    new THREE.Vector2(0.175, 0.32),
    new THREE.Vector2(0.14, 0.35),
    new THREE.Vector2(0.18, 0.41),
    new THREE.Vector2(0.17, 0.47),
    new THREE.Vector2(0.11, 0.52),
    new THREE.Vector2(0.04, 0.545),
    new THREE.Vector2(0.0, 0.55),
  ];

  sharedGotiGeometry = new THREE.LatheGeometry(points, 32);
  sharedGotiGeometry.computeVertexNormals();
  return sharedGotiGeometry;
}

function CaptureBurst({
  position,
  color,
}: {
  position: [number, number, number];
  color: string;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const startTime = useRef<number | null>(null);

  const particles = useMemo(() => {
    return Array.from({ length: 14 }, (_, i) => {
      const angle = (i / 14) * Math.PI * 2;
      const speed = 1.1 + (i % 3) * 0.45;
      return {
        vx: Math.cos(angle) * speed,
        vy: 1.6 + (i % 4) * 0.35,
        vz: Math.sin(angle) * speed,
        size: 0.04 + (i % 2) * 0.025,
      };
    });
  }, []);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    if (startTime.current === null) startTime.current = clock.getElapsedTime();
    const elapsed = clock.getElapsedTime() - startTime.current;
    const children = groupRef.current.children as THREE.Mesh[];

    children.forEach((mesh, idx) => {
      const p = particles[idx];
      if (!p) return;
      mesh.position.set(
        p.vx * elapsed,
        p.vy * elapsed - 2.6 * elapsed * elapsed,
        p.vz * elapsed
      );
      const scale = Math.max(0, 1 - elapsed * 1.45);
      mesh.scale.setScalar(scale);
    });
  });

  return (
    <group ref={groupRef} position={[position[0], position[1] + 0.25, position[2]]}>
      {particles.map((p, i) => (
        <mesh key={i}>
          <sphereGeometry args={[p.size, 8, 8]} />
          <meshStandardMaterial
            color={i % 2 === 0 ? '#fbbf24' : color}
            emissive={i % 2 === 0 ? '#f59e0b' : color}
            emissiveIntensity={1.4}
          />
        </mesh>
      ))}
    </group>
  );
}

export function GotiPiece3D({
  piece,
  isSelected,
  isCurrentTurnTeam,
  highQuality,
  onSelect,
}: GotiPiece3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const geometry = useMemo(() => getSharedGotiGeometry(), []);

  const targetPos = useMemo(() => nodeToWorldPos(piece.nodeId), [piece.nodeId]);
  const animState = useRef({
    fromX: targetPos[0],
    fromZ: targetPos[2],
    toX: targetPos[0],
    toZ: targetPos[2],
    progress: 1,
    bounceTimer: 0,
    captureProgress: 0,
  });

  const [showBurst, setShowBurst] = useState(false);
  const [hiddenAfterCapture, setHiddenAfterCapture] = useState(false);

  // Trigger smooth move animation when nodeId changes
  useEffect(() => {
    const [nx, , nz] = nodeToWorldPos(piece.nodeId);
    const s = animState.current;
    if (s.toX !== nx || s.toZ !== nz) {
      s.fromX = groupRef.current ? groupRef.current.position.x : s.toX;
      s.fromZ = groupRef.current ? groupRef.current.position.z : s.toZ;
      s.toX = nx;
      s.toZ = nz;
      s.progress = 0;
      s.bounceTimer = 0;
    }
  }, [piece.nodeId]);

  // Trigger capture animation & particle burst when piece is captured
  useEffect(() => {
    if (piece.captured) {
      animState.current.captureProgress = 0.001;
      setShowBurst(true);
      const timer = window.setTimeout(() => {
        setShowBurst(false);
        setHiddenAfterCapture(true);
      }, 750);
      return () => clearTimeout(timer);
    } else {
      animState.current.captureProgress = 0;
      setShowBurst(false);
      setHiddenAfterCapture(false);
    }
  }, [piece.captured]);

  useFrame(({ clock }, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const s = animState.current;
    const clampedDelta = Math.min(delta, 0.05);

    // Capture animation
    if (piece.captured) {
      s.captureProgress = Math.min(1, s.captureProgress + clampedDelta * 2.6);
      const ease = 1 - s.captureProgress;
      group.position.y = BOARD_SURFACE_Y + s.captureProgress * 1.1;
      group.rotation.y += clampedDelta * 10;
      group.scale.setScalar(Math.max(0.001, ease));
      return;
    }

    // Move interpolation
    let curX = s.toX;
    let curZ = s.toZ;
    let arcY = 0;

    if (s.progress < 1) {
      s.progress = Math.min(1, s.progress + clampedDelta * 3.4);
      // Smooth cubic ease-in-out
      const t = s.progress;
      const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      curX = THREE.MathUtils.lerp(s.fromX, s.toX, ease);
      curZ = THREE.MathUtils.lerp(s.fromZ, s.toZ, ease);
      // Parabolic jump arc
      arcY = Math.sin(t * Math.PI) * 0.55;

      if (s.progress >= 1) {
        s.bounceTimer = 0.001;
      }
    } else if (s.bounceTimer > 0) {
      s.bounceTimer += clampedDelta * 5.2;
      if (s.bounceTimer >= Math.PI) {
        s.bounceTimer = 0;
      } else {
        arcY = Math.sin(s.bounceTimer) * 0.08 * (1 - s.bounceTimer / Math.PI);
      }
    }

    const hoverY = isSelected ? 0.16 + Math.sin(clock.getElapsedTime() * 4.5) * 0.035 : 0;
    group.position.set(curX, BOARD_SURFACE_Y + arcY + hoverY, curZ);
    group.scale.setScalar(isSelected ? 1.07 : 1.0);

    if (haloRef.current && isSelected) {
      haloRef.current.rotation.z = clock.getElapsedTime() * 1.5;
    }
  });

  if (hiddenAfterCapture) return null;

  const isRed = piece.team === 'red';
  const baseColor = isRed ? '#c81e1e' : '#1d4ed8';
  const emissiveColor = isRed ? '#7f1d1d' : '#1e3a8a';

  return (
    <>
      <group
        ref={groupRef}
        position={[targetPos[0], BOARD_SURFACE_Y, targetPos[2]]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        <mesh geometry={geometry} castShadow receiveShadow>
          {highQuality ? (
            <meshPhysicalMaterial
              color={baseColor}
              emissive={isSelected ? emissiveColor : '#000000'}
              emissiveIntensity={isSelected ? 0.55 : 0}
              roughness={0.18}
              metalness={0.08}
              clearcoat={0.85}
              clearcoatRoughness={0.12}
              reflectivity={0.8}
            />
          ) : (
            <meshStandardMaterial
              color={baseColor}
              emissive={isSelected ? emissiveColor : '#000000'}
              emissiveIntensity={isSelected ? 0.55 : 0}
              roughness={0.22}
              metalness={0.12}
            />
          )}
        </mesh>

        {/* Subtle golden collar accent */}
        <mesh position={[0, 0.32, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.165, 0.012, 8, 24]} />
          <meshStandardMaterial color="#e7c268" metalness={0.85} roughness={0.25} />
        </mesh>

        {/* Selection halo */}
        {isSelected && (
          <mesh ref={haloRef} position={[0, -0.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.28, 0.36, 32]} />
            <meshStandardMaterial
              color="#fde047"
              emissive="#facc15"
              emissiveIntensity={1.3}
              transparent
              opacity={0.9}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}

        {/* Subtle turn-ready ring for active team */}
        {!isSelected && isCurrentTurnTeam && !piece.captured && (
          <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.25, 0.285, 24]} />
            <meshStandardMaterial
              color={isRed ? '#fca5a5' : '#93c5fd'}
              emissive={isRed ? '#ef4444' : '#3b82f6'}
              emissiveIntensity={0.35}
              transparent
              opacity={0.45}
            />
          </mesh>
        )}
      </group>

      {showBurst && <CaptureBurst position={targetPos} color={baseColor} />}
    </>
  );
}
