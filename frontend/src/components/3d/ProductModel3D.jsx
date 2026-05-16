import { useRef, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, Float, Text3D, Center } from '@react-three/drei';
import * as THREE from 'three';

// ── Shoe Model ──────────────────────────────────────────
function ShoeModel({ primary, secondary, accent }) {
  const group = useRef();
  useFrame((_, delta) => {
    group.current.rotation.y += delta * 0.3;
  });

  return (
    <group ref={group} position={[0, -0.3, 0]}>
      {/* Sole */}
      <mesh position={[0, -0.4, 0]}>
        <boxGeometry args={[2.4, 0.2, 0.9]} />
        <meshStandardMaterial color={secondary} roughness={0.8} />
      </mesh>
      {/* Mid-sole cushion */}
      <mesh position={[0, -0.2, 0]}>
        <boxGeometry args={[2.2, 0.15, 0.85]} />
        <meshStandardMaterial color="#ffffff" roughness={0.5} />
      </mesh>
      {/* Upper body */}
      <mesh position={[-0.1, 0.1, 0]}>
        <sphereGeometry args={[0.7, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={primary} roughness={0.4} metalness={0.1} />
      </mesh>
      {/* Toe box */}
      <mesh position={[0.8, -0.05, 0]}>
        <sphereGeometry args={[0.42, 24, 16, 0, Math.PI]} />
        <meshStandardMaterial color={primary} roughness={0.4} metalness={0.1} />
      </mesh>
      {/* Heel */}
      <mesh position={[-0.9, 0.0, 0]}>
        <boxGeometry args={[0.45, 0.55, 0.82]} />
        <meshStandardMaterial color={primary} roughness={0.4} metalness={0.1} />
      </mesh>
      {/* Laces area */}
      {[-0.4, -0.15, 0.1, 0.35].map((x, i) => (
        <mesh key={i} position={[x, 0.35, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.8, 8]} />
          <meshStandardMaterial color={accent} roughness={0.3} />
        </mesh>
      ))}
      {/* Stripe accent */}
      <mesh position={[0.1, 0.05, 0.43]}>
        <boxGeometry args={[1.2, 0.25, 0.02]} />
        <meshStandardMaterial color={accent} roughness={0.3} metalness={0.2} />
      </mesh>
    </group>
  );
}

// ── Watch Model ──────────────────────────────────────────
function WatchModel({ primary, secondary, accent }) {
  const group = useRef();
  useFrame((_, delta) => {
    group.current.rotation.y += delta * 0.25;
  });

  return (
    <group ref={group}>
      {/* Watch case */}
      <mesh>
        <cylinderGeometry args={[0.65, 0.65, 0.18, 64]} />
        <meshStandardMaterial color={primary} roughness={0.2} metalness={0.8} />
      </mesh>
      {/* Crystal */}
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.58, 0.58, 0.04, 64]} />
        <meshStandardMaterial color="#88ccff" roughness={0} metalness={0} opacity={0.5} transparent />
      </mesh>
      {/* Dial */}
      <mesh position={[0, 0.09, 0]}>
        <cylinderGeometry args={[0.56, 0.56, 0.01, 64]} />
        <meshStandardMaterial color={secondary} roughness={0.5} />
      </mesh>
      {/* Hour markers */}
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = (i / 12) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.sin(angle) * 0.45, 0.11, Math.cos(angle) * 0.45]}>
            <boxGeometry args={[0.04, 0.015, 0.1]} />
            <meshStandardMaterial color={accent} metalness={0.9} roughness={0.1} />
          </mesh>
        );
      })}
      {/* Hour hand */}
      <mesh position={[0.12, 0.12, 0]} rotation={[0, 0, -Math.PI / 6]}>
        <boxGeometry args={[0.28, 0.015, 0.035]} />
        <meshStandardMaterial color={accent} metalness={0.9} roughness={0.1} />
      </mesh>
      {/* Minute hand */}
      <mesh position={[-0.05, 0.12, 0.1]} rotation={[0, 0, Math.PI / 3]}>
        <boxGeometry args={[0.38, 0.01, 0.025]} />
        <meshStandardMaterial color={accent} metalness={0.9} roughness={0.1} />
      </mesh>
      {/* Crown */}
      <mesh position={[0.65, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.06, 0.06, 0.2, 16]} />
        <meshStandardMaterial color={primary} roughness={0.3} metalness={0.7} />
      </mesh>
      {/* Strap top */}
      <mesh position={[0, 0, 0.82]}>
        <boxGeometry args={[0.48, 0.12, 0.9]} />
        <meshStandardMaterial color="#3a2010" roughness={0.9} />
      </mesh>
      {/* Strap bottom */}
      <mesh position={[0, 0, -0.82]}>
        <boxGeometry args={[0.48, 0.12, 0.9]} />
        <meshStandardMaterial color="#3a2010" roughness={0.9} />
      </mesh>
    </group>
  );
}

// ── Shirt Model ──────────────────────────────────────────
function ShirtModel({ primary, secondary, accent }) {
  const group = useRef();
  useFrame((_, delta) => {
    group.current.rotation.y += delta * 0.25;
  });

  return (
    <group ref={group} position={[0, -0.2, 0]}>
      {/* Body */}
      <mesh>
        <boxGeometry args={[1.2, 1.4, 0.18]} />
        <meshStandardMaterial color={primary} roughness={0.8} />
      </mesh>
      {/* Left shoulder */}
      <mesh position={[-0.75, 0.6, 0]} rotation={[0, 0, -0.25]}>
        <boxGeometry args={[0.6, 0.22, 0.16]} />
        <meshStandardMaterial color={primary} roughness={0.8} />
      </mesh>
      {/* Right shoulder */}
      <mesh position={[0.75, 0.6, 0]} rotation={[0, 0, 0.25]}>
        <boxGeometry args={[0.6, 0.22, 0.16]} />
        <meshStandardMaterial color={primary} roughness={0.8} />
      </mesh>
      {/* Left sleeve */}
      <mesh position={[-1.1, 0.1, 0]} rotation={[0, 0, -0.5]}>
        <cylinderGeometry args={[0.2, 0.18, 0.9, 16]} />
        <meshStandardMaterial color={primary} roughness={0.8} />
      </mesh>
      {/* Right sleeve */}
      <mesh position={[1.1, 0.1, 0]} rotation={[0, 0, 0.5]}>
        <cylinderGeometry args={[0.2, 0.18, 0.9, 16]} />
        <meshStandardMaterial color={primary} roughness={0.8} />
      </mesh>
      {/* Collar */}
      <mesh position={[-0.18, 0.78, 0.05]} rotation={[0, 0, -0.5]}>
        <boxGeometry args={[0.38, 0.12, 0.14]} />
        <meshStandardMaterial color={secondary} roughness={0.7} />
      </mesh>
      <mesh position={[0.18, 0.78, 0.05]} rotation={[0, 0, 0.5]}>
        <boxGeometry args={[0.38, 0.12, 0.14]} />
        <meshStandardMaterial color={secondary} roughness={0.7} />
      </mesh>
      {/* Buttons */}
      {[0.3, 0.0, -0.3, -0.6].map((y, i) => (
        <mesh key={i} position={[0, y, 0.1]}>
          <cylinderGeometry args={[0.05, 0.05, 0.04, 16]} />
          <meshStandardMaterial color={accent} roughness={0.4} metalness={0.3} />
        </mesh>
      ))}
      {/* Pocket */}
      <mesh position={[-0.35, 0.25, 0.1]}>
        <boxGeometry args={[0.28, 0.22, 0.02]} />
        <meshStandardMaterial color={secondary} roughness={0.8} />
      </mesh>
    </group>
  );
}

// ── Pants Model ──────────────────────────────────────────
function PantsModel({ primary, secondary, accent }) {
  const group = useRef();
  useFrame((_, delta) => {
    group.current.rotation.y += delta * 0.25;
  });

  return (
    <group ref={group} position={[0, 0.2, 0]}>
      {/* Waistband */}
      <mesh position={[0, 0.85, 0]}>
        <boxGeometry args={[1.0, 0.18, 0.22]} />
        <meshStandardMaterial color={secondary} roughness={0.7} />
      </mesh>
      {/* Body / crotch area */}
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[1.0, 0.55, 0.2]} />
        <meshStandardMaterial color={primary} roughness={0.7} />
      </mesh>
      {/* Left leg */}
      <mesh position={[-0.26, -0.45, 0]}>
        <boxGeometry args={[0.44, 1.1, 0.19]} />
        <meshStandardMaterial color={primary} roughness={0.7} />
      </mesh>
      {/* Right leg */}
      <mesh position={[0.26, -0.45, 0]}>
        <boxGeometry args={[0.44, 1.1, 0.19]} />
        <meshStandardMaterial color={primary} roughness={0.7} />
      </mesh>
      {/* Seam accent left */}
      <mesh position={[-0.26, -0.45, 0.11]}>
        <boxGeometry args={[0.03, 1.1, 0.01]} />
        <meshStandardMaterial color={accent} roughness={0.5} />
      </mesh>
      {/* Seam accent right */}
      <mesh position={[0.26, -0.45, 0.11]}>
        <boxGeometry args={[0.03, 1.1, 0.01]} />
        <meshStandardMaterial color={accent} roughness={0.5} />
      </mesh>
      {/* Belt loops */}
      {[-0.38, -0.13, 0.13, 0.38].map((x, i) => (
        <mesh key={i} position={[x, 0.85, 0.12]}>
          <boxGeometry args={[0.07, 0.22, 0.03]} />
          <meshStandardMaterial color={accent} roughness={0.6} />
        </mesh>
      ))}
      {/* Pocket right */}
      <mesh position={[0.38, 0.55, 0.11]}>
        <boxGeometry args={[0.2, 0.25, 0.02]} />
        <meshStandardMaterial color={secondary} roughness={0.7} />
      </mesh>
    </group>
  );
}

const modelMap = {
  shoes: ShoeModel,
  shirts: ShirtModel,
  watches: WatchModel,
  pants: PantsModel,
};

function Scene({ category, modelConfig }) {
  const Model = modelMap[category] || ShoeModel;
  const primary = modelConfig?.primaryColor || '#f97316';
  const secondary = modelConfig?.secondaryColor || '#ea580c';
  const accent = modelConfig?.accentColor || '#ffffff';

  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 8, 5]} intensity={1.2} castShadow />
      <directionalLight position={[-5, 2, -5]} intensity={0.4} color="#4488ff" />
      <pointLight position={[0, 5, 0]} intensity={0.8} color="#ff9944" />
      <Environment preset="city" />
      <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.4}>
        <Model primary={primary} secondary={secondary} accent={accent} />
      </Float>
      <OrbitControls
        enablePan={false}
        minDistance={3}
        maxDistance={8}
        autoRotate={false}
        enableDamping
        dampingFactor={0.05}
      />
    </>
  );
}

export default function ProductModel3D({ category, modelConfig, className = '' }) {
  return (
    <div className={`w-full h-full ${className}`}>
      <Canvas
        shadows
        camera={{ position: [0, 1, 4.5], fov: 45 }}
        gl={{ antialias: true }}
      >
        <Suspense fallback={null}>
          <Scene category={category} modelConfig={modelConfig} />
        </Suspense>
      </Canvas>
    </div>
  );
}
