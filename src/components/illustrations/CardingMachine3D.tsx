import React, { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import * as THREE from "three";

// 3D Carding Machine (lightweight, subtle animation)
// - Rotating drums + slow belt loop
// - Uses uploaded image as a texture accent
// - Decorative only: pointer-events disabled

const Drums: React.FC = () => {
  const texture = useLoader(THREE.TextureLoader, "/lovable-uploads/7c4e89eb-8d1c-4d87-a4b4-9130278cb11c.png");
  const mainRef = useRef<THREE.Mesh>(null);
  const workerRef = useRef<THREE.Mesh>(null);
  const feedRef = useRef<THREE.Mesh>(null);

  useMemo(() => {
    if (!texture) return;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(1.1, 0.45);
    texture.anisotropy = 4;
  }, [texture]);

  useFrame((_, delta) => {
    if (mainRef.current) mainRef.current.rotation.x += delta * 0.25; // main cylinder
    if (workerRef.current) workerRef.current.rotation.x -= delta * 0.6; // worker roller
    if (feedRef.current) feedRef.current.rotation.x += delta * 0.2; // feed roller
  });

  return (
    <group>
      {/* Floor / base panel */}
      <mesh receiveShadow position={[0, -1.4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[16, 7]} />
        {/* @ts-ignore */}
        <meshStandardMaterial color="#eaf3ff" />
      </mesh>

      {/* MAIN DRUM (large) */}
      <mesh ref={mainRef} castShadow position={[0.6, 0.6, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[2.1, 2.1, 3.2, 56]} />
        {/* @ts-ignore */}
        <meshStandardMaterial map={texture} metalness={0.55} roughness={0.5} />
      </mesh>
      {/* Main drum ring accent */}
      <mesh castShadow position={[0.6, 0.6, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[2.12, 0.04, 12, 80]} />
        {/* @ts-ignore */}
        <meshStandardMaterial color="#cfd8e3" metalness={0.6} roughness={0.35} />
      </mesh>

      {/* WORKER DRUM (smaller, front-left) */}
      <mesh ref={workerRef} castShadow position={[-3.0, -0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[1.05, 1.05, 2.2, 48]} />
        {/* @ts-ignore */}
        <meshStandardMaterial map={texture} metalness={0.5} roughness={0.45} />
      </mesh>

      {/* FEED ROLLER (green, top) */}
      <mesh ref={feedRef} castShadow position={[0.2, 2.0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.38, 0.38, 2.4, 40]} />
        {/* @ts-ignore */}
        <meshStandardMaterial color="#68d391" metalness={0.15} roughness={0.6} />
      </mesh>

      {/* Shafts for drums */}
      <mesh castShadow position={[0.6, 0.6, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.09, 0.09, 4.8, 24]} />
        {/* @ts-ignore */}
        <meshStandardMaterial color="#cfd8e3" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh castShadow position={[-3.0, -0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.09, 0.09, 4.0, 24]} />
        {/* @ts-ignore */}
        <meshStandardMaterial color="#cfd8e3" metalness={0.6} roughness={0.35} />
      </mesh>

      {/* Frame rails */}
      <mesh receiveShadow position={[0, -0.9, -0.8]}>
        <boxGeometry args={[12, 0.15, 0.2]} />
        {/* @ts-ignore */}
        <meshStandardMaterial color="#dee6f2" />
      </mesh>
      <mesh receiveShadow position={[0, -0.9, 0.8]}>
        <boxGeometry args={[12, 0.15, 0.2]} />
        {/* @ts-ignore */}
        <meshStandardMaterial color="#dee6f2" />
      </mesh>
    </group>
  );
};

export const CardingMachine3D: React.FC = () => {
  return (
    <div className="h-full w-full auth-illustration-bg machine-shadow pointer-events-none" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 1.2, 9], fov: 42 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        shadows
        className="w-full h-full"
      >
        {/* Lights tuned for soft sky-blue theme */}
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 6, 8]} intensity={0.9} castShadow color={new THREE.Color(0x67b3ff)} />
        <directionalLight position={[-6, 4, -4]} intensity={0.25} />

        <Suspense fallback={null}>
          <group rotation={[0, -0.18, 0]}>
            <Drums />
          </group>
        </Suspense>

        {/* Gentle fog for depth */}
        {/* @ts-ignore */}
        <fog attach="fog" args={["#f4f8ff", 14, 22]} />
      </Canvas>
    </div>
  );
};

export default CardingMachine3D;
