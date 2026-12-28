import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';

interface CameraControllerProps {
  resetTrigger: number;
  isMenuBackground?: boolean;
}

export function CameraController({ resetTrigger, isMenuBackground = false }: CameraControllerProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera, size } = useThree();
  const isResetting = useRef(false);
  const targetCamPos = useRef(new THREE.Vector3(0, 7.4, 6.2));

  const { defaultPos, maxDist } = useMemo(() => {
    const aspect = size.width / Math.max(1, size.height);
    const vFovRad = (42 * Math.PI) / 180;
    const tanHalfV = Math.tan(vFovRad / 2);
    const tanHalfH = tanHalfV * aspect;

    // Board outer width is ~6.95; frame 7.8 units so all corners + margin stay inside screen
    const halfSpan = 3.95;
    const distForWidth = halfSpan / Math.max(0.12, tanHalfH);
    const distForHeight = halfSpan / tanHalfV;
    const dist = Math.max(9.6, distForWidth, distForHeight);

    return {
      defaultPos: new THREE.Vector3(0, dist * 0.76, dist * 0.64),
      maxDist: Math.max(15, dist * 1.45),
    };
  }, [size.width, size.height]);

  useEffect(() => {
    targetCamPos.current.copy(defaultPos);
    if (!isMenuBackground) {
      camera.position.copy(defaultPos);
      camera.lookAt(0, 0.2, 0);
      controlsRef.current?.update();
    }
  }, [defaultPos, camera, isMenuBackground]);

  useEffect(() => {
    if (resetTrigger > 0) {
      targetCamPos.current.copy(defaultPos);
      isResetting.current = true;
    }
  }, [resetTrigger, defaultPos]);

  useFrame(({ clock }, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (isMenuBackground) {
      const t = clock.getElapsedTime() * 0.14;
      const radius = Math.hypot(defaultPos.x, defaultPos.z);
      camera.position.set(Math.sin(t) * radius * 0.45, defaultPos.y * 0.95, Math.cos(t) * radius);
      controls.target.set(0, 0.2, 0);
      controls.update();
      return;
    }

    if (isResetting.current) {
      const step = Math.min(1, delta * 6);
      camera.position.lerp(targetCamPos.current, step);
      controls.target.lerp(new THREE.Vector3(0, 0.2, 0), step);
      controls.update();
      if (camera.position.distanceTo(targetCamPos.current) < 0.04) {
        camera.position.copy(targetCamPos.current);
        isResetting.current = false;
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={false}
      enableRotate={!isMenuBackground}
      enableZoom={!isMenuBackground}
      target={[0, 0.2, 0]}
      minPolarAngle={0.22}
      maxPolarAngle={Math.PI / 2.3}
      minDistance={5.4}
      maxDistance={maxDist}
      dampingFactor={0.08}
      enableDamping
      onStart={() => {
        isResetting.current = false;
      }}
    />
  );
}
