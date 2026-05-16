import { useRef, useMemo, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, Float, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';

// ── SHOE — extruded side-profile silhouette ──────────────────────────────
function ShoeModel({ primary, secondary, accent }) {
  const group = useRef();

  const { upperGeo, soleGeo, tongueGeo } = useMemo(() => {
    // Upper — classic sneaker side profile
    const upper = new THREE.Shape();
    upper.moveTo(-1.05, 0.02);
    upper.lineTo(0.98, 0.02);
    upper.quadraticCurveTo(1.42, 0.02, 1.42, 0.28);
    upper.quadraticCurveTo(1.42, 0.46, 1.05, 0.46);
    upper.bezierCurveTo(0.55, 0.5, 0.05, 0.58, -0.18, 0.76);
    upper.bezierCurveTo(-0.52, 0.96, -0.92, 1.02, -1.18, 0.78);
    upper.bezierCurveTo(-1.44, 0.56, -1.34, 0.2, -1.18, 0.05);
    upper.lineTo(-1.05, 0.02);

    // Midsole — thicker, chunky
    const sole = new THREE.Shape();
    sole.moveTo(-1.22, -0.42);
    sole.lineTo(0.98, -0.42);
    sole.quadraticCurveTo(1.52, -0.42, 1.52, -0.02);
    sole.lineTo(-1.05, -0.02);
    sole.bezierCurveTo(-1.3, -0.02, -1.48, -0.18, -1.42, -0.42);
    sole.lineTo(-1.22, -0.42);

    // Tongue flap
    const tongue = new THREE.Shape();
    tongue.moveTo(-0.22, 0.46);
    tongue.lineTo(0.22, 0.46);
    tongue.quadraticCurveTo(0.24, 0.72, 0.14, 0.82);
    tongue.lineTo(-0.14, 0.82);
    tongue.quadraticCurveTo(-0.24, 0.72, -0.22, 0.46);

    const eU = { depth: 0.62, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 4 };
    const eS = { depth: 0.68, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 3 };
    const eT = { depth: 0.56, bevelEnabled: false };

    return {
      upperGeo: new THREE.ExtrudeGeometry(upper, eU),
      soleGeo: new THREE.ExtrudeGeometry(sole, eS),
      tongueGeo: new THREE.ExtrudeGeometry(tongue, eT),
    };
  }, []);

  useFrame((_, delta) => { group.current.rotation.y += delta * 0.32; });

  return (
    <group ref={group} rotation={[0.08, 0.4, 0]} position={[0, -0.22, -0.34]}>
      {/* Outsole */}
      <mesh geometry={soleGeo}>
        <meshStandardMaterial color={secondary} roughness={0.85} />
      </mesh>
      {/* Midsole white stripe */}
      <mesh position={[0.1, -0.03, -0.01]}>
        <boxGeometry args={[2.3, 0.09, 0.72]} />
        <meshStandardMaterial color="#f0f0f0" roughness={0.5} />
      </mesh>
      {/* Upper */}
      <mesh geometry={upperGeo}>
        <meshStandardMaterial color={primary} roughness={0.28} metalness={0.06} />
      </mesh>
      {/* Tongue */}
      <mesh geometry={tongueGeo} position={[0, 0, 0]}>
        <meshStandardMaterial color={primary} roughness={0.35} />
      </mesh>
      {/* Lace eyelets */}
      {[-0.5, -0.2, 0.1, 0.4].map((x, i) => (
        <mesh key={i} position={[x, 0.49, 0.32]}>
          <cylinderGeometry args={[0.035, 0.035, 0.04, 8]} />
          <meshStandardMaterial color={accent} metalness={0.7} roughness={0.2} />
        </mesh>
      ))}
      {/* Lace */}
      <mesh position={[-0.05, 0.5, 0.33]}>
        <boxGeometry args={[1.0, 0.04, 0.03]} />
        <meshStandardMaterial color="#f5f5f5" roughness={0.9} />
      </mesh>
      {/* Swoosh-style stripe */}
      <mesh position={[0.1, 0.22, 0.34]} rotation={[0, 0, -0.25]}>
        <boxGeometry args={[0.72, 0.1, 0.02]} />
        <meshStandardMaterial color={accent} roughness={0.3} metalness={0.1} />
      </mesh>
    </group>
  );
}

// ── WATCH — detailed realistic ───────────────────────────────────────────
function WatchModel({ primary, secondary, accent }) {
  const group = useRef();
  useFrame((_, delta) => { group.current.rotation.y += delta * 0.28; });

  return (
    <group ref={group}>
      {/* Main case */}
      <mesh>
        <cylinderGeometry args={[0.72, 0.68, 0.24, 64]} />
        <meshStandardMaterial color={primary} roughness={0.12} metalness={0.92} />
      </mesh>
      {/* Bezel ring */}
      <mesh position={[0, 0.12, 0]}>
        <torusGeometry args={[0.72, 0.07, 16, 64]} />
        <meshStandardMaterial color={primary} roughness={0.08} metalness={0.96} />
      </mesh>
      {/* Sapphire crystal */}
      <mesh position={[0, 0.145, 0]}>
        <cylinderGeometry args={[0.64, 0.64, 0.04, 64]} />
        <meshStandardMaterial color="#bbdeff" roughness={0.0} metalness={0.0} opacity={0.3} transparent />
      </mesh>
      {/* Dial face */}
      <mesh position={[0, 0.128, 0]}>
        <cylinderGeometry args={[0.62, 0.62, 0.008, 64]} />
        <meshStandardMaterial color={secondary} roughness={0.38} />
      </mesh>
      {/* Hour markers */}
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = (i / 12) * Math.PI * 2;
        const r = 0.5;
        const isQuarter = i % 3 === 0;
        return (
          <mesh
            key={i}
            position={[Math.sin(angle) * r, 0.138, Math.cos(angle) * r]}
            rotation={[Math.PI / 2, 0, -angle]}
          >
            <boxGeometry args={[isQuarter ? 0.055 : 0.028, isQuarter ? 0.012 : 0.008, isQuarter ? 0.12 : 0.07]} />
            <meshStandardMaterial color={accent} metalness={0.95} roughness={0.05} />
          </mesh>
        );
      })}
      {/* Hour hand */}
      <mesh position={[0.14, 0.148, 0.1]} rotation={[Math.PI / 2, 0, Math.PI / 5]}>
        <boxGeometry args={[0.055, 0.01, 0.3]} />
        <meshStandardMaterial color={accent} metalness={0.85} roughness={0.15} />
      </mesh>
      {/* Minute hand */}
      <mesh position={[-0.1, 0.15, -0.2]} rotation={[Math.PI / 2, 0, -Math.PI / 4]}>
        <boxGeometry args={[0.036, 0.008, 0.46]} />
        <meshStandardMaterial color={accent} metalness={0.85} roughness={0.15} />
      </mesh>
      {/* Second hand */}
      <mesh position={[0.08, 0.152, -0.22]} rotation={[Math.PI / 2, 0, -0.9]}>
        <boxGeometry args={[0.018, 0.006, 0.5]} />
        <meshStandardMaterial color="#ff3300" metalness={0.7} roughness={0.2} />
      </mesh>
      {/* Crown */}
      <mesh position={[0.76, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.07, 0.06, 0.22, 20]} />
        <meshStandardMaterial color={primary} roughness={0.18} metalness={0.88} />
      </mesh>
      {/* Lugs (4) */}
      {[[-0.38, 0.72], [0.38, 0.72], [-0.38, -0.72], [0.38, -0.72]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0, z]} rotation={[0, 0, 0.15 * Math.sign(x)]}>
          <boxGeometry args={[0.13, 0.18, 0.22]} />
          <meshStandardMaterial color={primary} roughness={0.15} metalness={0.9} />
        </mesh>
      ))}
      {/* Strap top */}
      <mesh position={[0, 0.0, 1.02]}>
        <boxGeometry args={[0.5, 0.11, 0.78]} />
        <meshStandardMaterial color="#22120a" roughness={0.92} />
      </mesh>
      {/* Strap bottom */}
      <mesh position={[0, 0.0, -1.02]}>
        <boxGeometry args={[0.5, 0.11, 0.78]} />
        <meshStandardMaterial color="#22120a" roughness={0.92} />
      </mesh>
      {/* Buckle */}
      <mesh position={[0, 0, -1.52]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.13, 0.024, 8, 20]} />
        <meshStandardMaterial color={primary} metalness={0.85} roughness={0.2} />
      </mesh>
    </group>
  );
}

// ── SHIRT — extruded T-shirt front silhouette ────────────────────────────
function ShirtModel({ primary, secondary, accent }) {
  const group = useRef();

  const { bodyGeo } = useMemo(() => {
    const s = new THREE.Shape();
    // bottom-left
    s.moveTo(-0.62, -1.02);
    s.lineTo(0.62, -1.02);      // bottom edge
    s.lineTo(0.62, 0.28);       // right side up
    // right armhole inner curve
    s.bezierCurveTo(0.62, 0.52, 0.88, 0.58, 1.06, 0.52);
    s.lineTo(1.52, 0.4);        // right sleeve outer
    s.lineTo(1.48, 0.18);       // sleeve tip
    s.lineTo(1.06, 0.28);       // sleeve inner
    s.bezierCurveTo(0.88, 0.32, 0.65, 0.18, 0.62, 0.05);
    // right shoulder to collar
    s.bezierCurveTo(0.62, -0.02, 0.52, 0.68, 0.28, 0.75);
    // crew neck curve
    s.quadraticCurveTo(0.12, 0.82, 0.0, 0.72);
    s.quadraticCurveTo(-0.12, 0.82, -0.28, 0.75);
    // left shoulder
    s.bezierCurveTo(-0.52, 0.68, -0.62, -0.02, -0.62, 0.05);
    s.bezierCurveTo(-0.65, 0.18, -0.88, 0.32, -1.06, 0.28);
    s.lineTo(-1.48, 0.18);      // left sleeve tip
    s.lineTo(-1.52, 0.4);       // left sleeve outer
    s.lineTo(-1.06, 0.52);
    s.bezierCurveTo(-0.88, 0.58, -0.62, 0.52, -0.62, 0.28);
    s.lineTo(-0.62, -1.02);

    const ext = { depth: 0.22, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3 };
    return { bodyGeo: new THREE.ExtrudeGeometry(s, ext) };
  }, []);

  useFrame((state, delta) => {
    group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.55) * 0.55;
    group.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.35) * 0.07;
  });

  return (
    <group ref={group} scale={0.88} position={[0, 0.06, -0.11]}>
      <mesh geometry={bodyGeo}>
        <meshStandardMaterial color={primary} roughness={0.78} side={THREE.DoubleSide} />
      </mesh>
      {/* Collar rib */}
      <mesh position={[0, 0.74, 0.12]}>
        <torusGeometry args={[0.22, 0.045, 10, 28, Math.PI * 1.15]} />
        <meshStandardMaterial color={secondary} roughness={0.8} />
      </mesh>
      {/* Sleeve hem left */}
      <mesh position={[-1.3, 0.29, 0.12]} rotation={[0, 0, -0.3]}>
        <boxGeometry args={[0.42, 0.06, 0.03]} />
        <meshStandardMaterial color={secondary} roughness={0.8} />
      </mesh>
      {/* Sleeve hem right */}
      <mesh position={[1.3, 0.29, 0.12]} rotation={[0, 0, 0.3]}>
        <boxGeometry args={[0.42, 0.06, 0.03]} />
        <meshStandardMaterial color={secondary} roughness={0.8} />
      </mesh>
      {/* Chest pocket */}
      <mesh position={[-0.28, 0.15, 0.13]}>
        <boxGeometry args={[0.26, 0.22, 0.025]} />
        <meshStandardMaterial color={secondary} roughness={0.75} />
      </mesh>
      {/* Buttons */}
      {[0.28, 0.0, -0.28, -0.58].map((y, i) => (
        <mesh key={i} position={[0, y, 0.14]}>
          <cylinderGeometry args={[0.038, 0.038, 0.025, 12]} />
          <meshStandardMaterial color={accent} roughness={0.35} metalness={0.4} />
        </mesh>
      ))}
    </group>
  );
}

// ── PANTS — extruded front-view silhouette ───────────────────────────────
function PantsModel({ primary, secondary, accent }) {
  const group = useRef();

  const { pantsGeo } = useMemo(() => {
    const s = new THREE.Shape();
    // waistband top-left
    s.moveTo(-0.6, 1.05);
    s.lineTo(0.6, 1.05);         // waistband top
    // right side down
    s.bezierCurveTo(0.6, 0.82, 0.57, 0.45, 0.54, 0.05);
    s.lineTo(0.52, -1.06);       // right outer leg bottom
    s.lineTo(0.1, -1.06);        // right inner leg bottom
    // crotch curve
    s.bezierCurveTo(0.08, -0.62, 0.0, -0.38, -0.08, -0.62);
    s.lineTo(-0.1, -1.06);       // left inner leg bottom
    s.lineTo(-0.52, -1.06);      // left outer leg bottom
    s.lineTo(-0.54, 0.05);
    s.bezierCurveTo(-0.57, 0.45, -0.6, 0.82, -0.6, 1.05);

    const ext = { depth: 0.2, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3 };
    return { pantsGeo: new THREE.ExtrudeGeometry(s, ext) };
  }, []);

  useFrame((state, delta) => {
    group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.52;
    group.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.06;
  });

  return (
    <group ref={group} scale={0.9} position={[0, 0, -0.1]}>
      <mesh geometry={pantsGeo}>
        <meshStandardMaterial color={primary} roughness={0.76} side={THREE.DoubleSide} />
      </mesh>
      {/* Waistband */}
      <mesh position={[0, 1.0, 0.12]}>
        <boxGeometry args={[1.22, 0.14, 0.06]} />
        <meshStandardMaterial color={secondary} roughness={0.72} />
      </mesh>
      {/* Belt loops */}
      {[-0.44, -0.14, 0.14, 0.44].map((x, i) => (
        <mesh key={i} position={[x, 0.98, 0.16]}>
          <boxGeometry args={[0.07, 0.19, 0.04]} />
          <meshStandardMaterial color={accent} roughness={0.65} />
        </mesh>
      ))}
      {/* Left leg seam */}
      <mesh position={[-0.31, -0.38, 0.12]}>
        <boxGeometry args={[0.018, 1.12, 0.012]} />
        <meshStandardMaterial color={secondary} roughness={0.8} opacity={0.55} transparent />
      </mesh>
      {/* Right leg seam */}
      <mesh position={[0.31, -0.38, 0.12]}>
        <boxGeometry args={[0.018, 1.12, 0.012]} />
        <meshStandardMaterial color={secondary} roughness={0.8} opacity={0.55} transparent />
      </mesh>
      {/* Right front pocket */}
      <mesh position={[0.4, 0.6, 0.13]}>
        <boxGeometry args={[0.22, 0.28, 0.02]} />
        <meshStandardMaterial color={secondary} roughness={0.75} opacity={0.7} transparent />
      </mesh>
      {/* Fly button */}
      <mesh position={[0, 0.82, 0.14]}>
        <cylinderGeometry args={[0.04, 0.04, 0.025, 10]} />
        <meshStandardMaterial color={accent} roughness={0.4} metalness={0.5} />
      </mesh>
    </group>
  );
}

// ── Scene wrapper ─────────────────────────────────────────────────────────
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
      <color attach="background" args={['#111111']} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[4, 8, 4]} intensity={1.4} castShadow />
      <directionalLight position={[-4, 3, -4]} intensity={0.5} color="#88aaff" />
      <pointLight position={[0, -2, 3]} intensity={0.6} color="#ffcc88" />
      <Environment preset="studio" />
      <Float speed={1.4} rotationIntensity={0.15} floatIntensity={0.35}>
        <Model primary={primary} secondary={secondary} accent={accent} />
      </Float>
      <ContactShadows position={[0, -1.8, 0]} opacity={0.45} scale={5} blur={2} far={3} />
      <OrbitControls
        enablePan={false}
        minDistance={3.2}
        maxDistance={7}
        enableDamping
        dampingFactor={0.06}
      />
    </>
  );
}

export default function ProductModel3D({ category, modelConfig, className = '' }) {
  return (
    <div className={`w-full h-full ${className}`}>
      <Canvas shadows camera={{ position: [0, 0.5, 4.5], fov: 42 }} gl={{ antialias: true }}>
        <Suspense fallback={null}>
          <Scene category={category} modelConfig={modelConfig} />
        </Suspense>
      </Canvas>
    </div>
  );
}
