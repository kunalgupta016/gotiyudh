import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { Team } from '../game/types';
import {
  getCharpaiTexture,
  getCourtyardTexture,
  getDarkWoodTexture,
  getMudWallTexture,
} from './proceduralTextures';

interface VillageEnvironmentProps {
  winner: Team | null;
  highQuality: boolean;
}

function BrassLantern({ position, highQuality }: { position: [number, number, number]; highQuality: boolean }) {
  const lightRef = useRef<THREE.PointLight>(null);
  const flameRef = useRef<THREE.Mesh>(null);
  const phase = useMemo(() => position[0] * 1.7 + position[2], [position]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() + phase;
    const flicker = 1 + Math.sin(t * 7.5) * 0.08 + Math.sin(t * 13.2) * 0.04;
    if (lightRef.current) {
      lightRef.current.intensity = 2.6 * flicker;
    }
    if (flameRef.current) {
      flameRef.current.scale.set(1, flicker, 1);
    }
  });

  return (
    <group position={position}>
      {/* Brass base */}
      <mesh position={[0, 0.05, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.21, 0.1, 16]} />
        <meshStandardMaterial color="#b8862d" metalness={0.82} roughness={0.28} />
      </mesh>
      {/* Glass body */}
      <mesh position={[0, 0.28, 0]}>
        <cylinderGeometry args={[0.13, 0.15, 0.36, 12]} />
        <meshStandardMaterial
          color="#ffcf70"
          emissive="#ff9d2e"
          emissiveIntensity={1.6}
          transparent
          opacity={0.78}
        />
      </mesh>
      {/* Inner flame */}
      <mesh ref={flameRef} position={[0, 0.26, 0]}>
        <coneGeometry args={[0.045, 0.14, 8]} />
        <meshBasicMaterial color="#fff3b0" />
      </mesh>
      {/* Brass cap */}
      <mesh position={[0, 0.5, 0]} castShadow>
        <coneGeometry args={[0.2, 0.14, 16]} />
        <meshStandardMaterial color="#b8862d" metalness={0.82} roughness={0.28} />
      </mesh>
      {/* Warm flickering light */}
      {highQuality && (
        <pointLight
          ref={lightRef}
          position={[0, 0.32, 0]}
          color="#ffaa44"
          intensity={2.6}
          distance={9}
          decay={2}
        />
      )}
    </group>
  );
}

function ClayPot({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.32, 0]} castShadow receiveShadow>
        <sphereGeometry args={[0.34, 18, 16]} />
        <meshStandardMaterial color="#a65232" roughness={0.85} metalness={0.02} />
      </mesh>
      <mesh position={[0, 0.62, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.12, 0.14, 16]} />
        <meshStandardMaterial color="#964628" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.7, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.16, 0.03, 8, 16]} />
        <meshStandardMaterial color="#8a3e22" roughness={0.82} />
      </mesh>
    </group>
  );
}

function Charpai({ position, rotationY = 0 }: { position: [number, number, number]; rotationY?: number }) {
  const darkWood = useMemo(() => getDarkWoodTexture(), []);
  const woven = useMemo(() => getCharpaiTexture(), []);

  const legOffsets: [number, number][] = [
    [-1.45, -0.75],
    [1.45, -0.75],
    [-1.45, 0.75],
    [1.45, 0.75],
  ];

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Wooden legs */}
      {legOffsets.map(([lx, lz], idx) => (
        <mesh key={idx} position={[lx, 0.25, lz]} castShadow receiveShadow>
          <cylinderGeometry args={[0.07, 0.055, 0.5, 10]} />
          <meshStandardMaterial map={darkWood} roughness={0.75} />
        </mesh>
      ))}
      {/* Wooden side rails */}
      <mesh position={[0, 0.52, -0.78]} castShadow>
        <boxGeometry args={[3.15, 0.1, 0.1]} />
        <meshStandardMaterial map={darkWood} roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.52, 0.78]} castShadow>
        <boxGeometry args={[3.15, 0.1, 0.1]} />
        <meshStandardMaterial map={darkWood} roughness={0.65} />
      </mesh>
      <mesh position={[-1.52, 0.52, 0]} castShadow>
        <boxGeometry args={[0.1, 0.1, 1.66]} />
        <meshStandardMaterial map={darkWood} roughness={0.65} />
      </mesh>
      <mesh position={[1.52, 0.52, 0]} castShadow>
        <boxGeometry args={[0.1, 0.1, 1.66]} />
        <meshStandardMaterial map={darkWood} roughness={0.65} />
      </mesh>
      {/* Woven jute/rope mat */}
      <mesh position={[0, 0.53, 0]} receiveShadow castShadow>
        <boxGeometry args={[2.94, 0.05, 1.46]} />
        <meshStandardMaterial map={woven} roughness={0.92} />
      </mesh>
      {/* Bolster pillow (Takiya) */}
      <mesh position={[-1.15, 0.67, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.14, 0.85, 14]} />
        <meshStandardMaterial color="#b93829" roughness={0.85} />
      </mesh>
    </group>
  );
}

function AmbientDustMotes() {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(60 * 3);
    for (let i = 0; i < 60; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 16;
      arr[i * 3 + 1] = 0.5 + Math.random() * 5.5;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 16;
    }
    return arr;
  }, []);

  useFrame(({ clock }) => {
    if (!pointsRef.current) return;
    const t = clock.getElapsedTime();
    pointsRef.current.rotation.y = t * 0.02;
    pointsRef.current.position.y = Math.sin(t * 0.6) * 0.15;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#ffd584" size={0.075} transparent opacity={0.65} sizeAttenuation />
    </points>
  );
}

function VictoryCelebrationParticles({ winner }: { winner: Team }) {
  const groupRef = useRef<THREE.Group>(null);

  const particles = useMemo(() => {
    return Array.from({ length: 36 }, (_, i) => ({
      angle: (i / 36) * Math.PI * 2,
      radius: 1.5 + (i % 5) * 0.65,
      speed: 0.9 + (i % 4) * 0.35,
      offset: (i * 0.37) % (Math.PI * 2),
      color: i % 3 === 0 ? '#fbbf24' : winner === 'red' ? '#ef4444' : '#3b82f6',
    }));
  }, [winner]);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.children.forEach((child, i) => {
      const p = particles[i];
      if (!p) return;
      const y = ((t * p.speed + p.offset) % 3.8) + 0.4;
      const a = p.angle + t * 0.7;
      child.position.set(Math.cos(a) * p.radius, y, Math.sin(a) * p.radius);
      child.rotation.x = t * 2;
      child.rotation.y = t * 3;
    });
  });

  return (
    <group ref={groupRef}>
      {particles.map((p, i) => (
        <mesh key={i}>
          <octahedronGeometry args={[0.075, 0]} />
          <meshStandardMaterial color={p.color} emissive={p.color} emissiveIntensity={1.2} />
        </mesh>
      ))}
    </group>
  );
}

export function VillageEnvironment({ winner, highQuality }: VillageEnvironmentProps) {
  const courtyardTex = useMemo(() => getCourtyardTexture(), []);
  const mudWallTex = useMemo(() => getMudWallTexture(), []);
  const darkWoodTex = useMemo(() => getDarkWoodTexture(), []);

  return (
    <group>
      {/* Warm sunset atmosphere */}
      <color attach="background" args={['#2b1814']} />
      <fog attach="fog" args={['#2b1814', 14, 32]} />

      {/* Natural sunset lighting */}
      <hemisphereLight args={['#ffd29d', '#4a2b18', 0.85]} />
      <directionalLight
        position={[7.5, 10.5, 6.0]}
        intensity={2.15}
        color="#ffbe7b"
        castShadow
        shadow-mapSize-width={highQuality ? 2048 : 1024}
        shadow-mapSize-height={highQuality ? 2048 : 1024}
        shadow-camera-near={1}
        shadow-camera-far={28}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-bias={-0.0005}
      />
      {/* Cool twilight rim light from opposite side for depth */}
      <directionalLight position={[-6, 5, -7]} intensity={0.45} color="#8fa8ff" />

      {/* Courtyard Floor */}
      <mesh position={[0, -0.19, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[36, 36]} />
        <meshStandardMaterial map={courtyardTex} roughness={0.92} />
      </mesh>

      {/* Traditional Handwoven Rug (Dari) under the board */}
      <mesh position={[0, -0.175, 0]} receiveShadow>
        <boxGeometry args={[9.4, 0.03, 9.4]} />
        <meshStandardMaterial color="#8c2d24" roughness={0.95} />
      </mesh>
      <mesh position={[0, -0.17, 0]} receiveShadow>
        <boxGeometry args={[8.6, 0.032, 8.6]} />
        <meshStandardMaterial color="#c48a3a" roughness={0.95} />
      </mesh>
      <mesh position={[0, -0.165, 0]} receiveShadow>
        <boxGeometry args={[7.9, 0.034, 7.9]} />
        <meshStandardMaterial color="#73221b" roughness={0.95} />
      </mesh>

      {/* Back Mud-Plastered Courtyard Wall (Chaupal Veranda) */}
      <group position={[0, 2.5, -7.8]}>
        <mesh receiveShadow castShadow>
          <boxGeometry args={[22, 5.6, 0.6]} />
          <meshStandardMaterial map={mudWallTex} roughness={0.95} />
        </mesh>
        {/* Decorative white lipai dado trim along bottom of wall */}
        <mesh position={[0, -2.15, 0.31]}>
          <boxGeometry args={[22, 0.7, 0.04]} />
          <meshStandardMaterial color="#dfd3c3" roughness={0.9} />
        </mesh>

        {/* Traditional Carved Wooden Door */}
        <group position={[-2.6, -0.75, 0.32]}>
          <mesh castShadow>
            <boxGeometry args={[2.1, 3.6, 0.14]} />
            <meshStandardMaterial map={darkWoodTex} roughness={0.7} />
          </mesh>
          <mesh position={[-0.46, 0, 0.05]}>
            <boxGeometry args={[0.88, 3.3, 0.08]} />
            <meshStandardMaterial color="#4e2b15" roughness={0.65} />
          </mesh>
          <mesh position={[0.46, 0, 0.05]}>
            <boxGeometry args={[0.88, 3.3, 0.08]} />
            <meshStandardMaterial color="#4e2b15" roughness={0.65} />
          </mesh>
          {/* Brass door rings */}
          <mesh position={[-0.12, -0.1, 0.12]}>
            <torusGeometry args={[0.08, 0.018, 8, 16]} />
            <meshStandardMaterial color="#d4a24c" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh position={[0.12, -0.1, 0.12]}>
            <torusGeometry args={[0.08, 0.018, 8, 16]} />
            <meshStandardMaterial color="#d4a24c" metalness={0.85} roughness={0.25} />
          </mesh>
        </group>

        {/* Traditional Wooden Shuttered Window with warm interior glow */}
        <group position={[2.8, 0.15, 0.32]}>
          <mesh>
            <boxGeometry args={[1.7, 1.5, 0.12]} />
            <meshStandardMaterial map={darkWoodTex} roughness={0.7} />
          </mesh>
          <mesh position={[0, 0, 0.04]}>
            <planeGeometry args={[1.35, 1.15]} />
            <meshStandardMaterial color="#ffbe6b" emissive="#ff8c2b" emissiveIntensity={0.85} />
          </mesh>
          {/* Wooden window bars */}
          {[-0.35, 0, 0.35].map((bx, i) => (
            <mesh key={i} position={[bx, 0, 0.08]}>
              <cylinderGeometry args={[0.025, 0.025, 1.2, 8]} />
              <meshStandardMaterial map={darkWoodTex} roughness={0.6} />
            </mesh>
          ))}
        </group>
      </group>

      {/* Side Courtyard Wall (Left) */}
      <mesh position={[-9.5, 2.1, -1]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <boxGeometry args={[16, 4.8, 0.6]} />
        <meshStandardMaterial map={mudWallTex} roughness={0.95} />
      </mesh>

      {/* Charpai (Traditional Indian Cot) */}
      <Charpai position={[-6.2, -0.18, -3.2]} rotationY={0.35} />

      {/* Terracotta Clay Pots (Matka) */}
      <ClayPot position={[5.6, -0.18, -5.8]} scale={1.05} />
      <ClayPot position={[6.35, -0.18, -5.4]} scale={0.78} />
      <ClayPot position={[-5.4, -0.18, -6.2]} scale={0.92} />

      {/* Brass Lanterns */}
      <BrassLantern position={[-4.5, -0.18, -4.6]} highQuality={highQuality} />
      <BrassLantern position={[4.7, -0.18, -4.5]} highQuality={highQuality} />

      {/* Subtle Evening Dust Motes */}
      <AmbientDustMotes />

      {/* Victory Celebration */}
      {winner && <VictoryCelebrationParticles winner={winner} />}
    </group>
  );
}
