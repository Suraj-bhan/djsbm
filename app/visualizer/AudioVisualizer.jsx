'use client';

import { useRef, useEffect, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { DNAHelix, Equalizer3D, ParticleField, Cube, Rings, Wave3D } from './AdvancedVisuals';
import { GalaxyParticles, WaveParticles, ExplodingParticles } from './ParticleVisuals';
import { Breakdancer } from './BreakdancerVisual';
import { DanceGroup } from './DanceGroup';
import { colorThemes } from './colorThemes';

function WaveformVisual({ analyser, isPlaying, colorTheme }) {
  const meshRef = useRef();
  const dataArrayRef = useRef(null);
  const timeRef = useRef(0);

  useEffect(() => {
    if (analyser) {
      dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);
    }
  }, [analyser]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    const geometry = meshRef.current.geometry;
    const positions = geometry.attributes.position.array;
    const segmentWidth = 20;

    if (analyser && isPlaying && dataArrayRef.current) {
      analyser.getByteFrequencyData(dataArrayRef.current);

      for (let i = 0; i < positions.length / 3; i++) {
        const x = i % segmentWidth;
        const dataIndex = Math.floor((x / segmentWidth) * dataArrayRef.current.length);
        const y = (dataArrayRef.current[dataIndex] / 255) * 3;
        positions[i * 3 + 1] = y;
      }
    } else {
      // Demo mode - show animated wave
      timeRef.current += delta;
      for (let i = 0; i < positions.length / 3; i++) {
        const x = i % segmentWidth;
        const z = Math.floor(i / segmentWidth);
        const y = Math.sin(x * 0.5 + timeRef.current * 2) * Math.cos(z * 0.5 + timeRef.current) * 0.5;
        positions[i * 3 + 1] = y;
      }
    }

    geometry.attributes.position.needsUpdate = true;
    geometry.computeVertexNormals();
    meshRef.current.rotation.y += 0.001;
  });

  const theme = colorThemes[colorTheme] || colorThemes.rainbow;

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 4, 0, 0]}>
      <planeGeometry args={[10, 10, 19, 19]} />
      <meshStandardMaterial
        color={theme.primary}
        emissive={theme.secondary}
        emissiveIntensity={0.5}
        wireframe
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function FrequencyBars({ analyser, isPlaying, colorTheme }) {
  const groupRef = useRef();
  const barsRef = useRef([]);
  const dataArrayRef = useRef(null);
  const timeRef = useRef(0);
  const barCount = 64;

  useEffect(() => {
    if (analyser) {
      dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);
    }
  }, [analyser]);

  useFrame((state, delta) => {
    timeRef.current += delta;

    if (analyser && isPlaying && dataArrayRef.current) {
      analyser.getByteFrequencyData(dataArrayRef.current);

      barsRef.current.forEach((bar, i) => {
        if (bar) {
          const dataIndex = Math.floor((i / barCount) * dataArrayRef.current.length);
          const height = (dataArrayRef.current[dataIndex] / 255) * 5;
          bar.scale.y = Math.max(height, 0.1);
        }
      });
    } else {
      // Demo mode - show animated bars
      barsRef.current.forEach((bar, i) => {
        if (bar) {
          const height = Math.abs(Math.sin(timeRef.current * 2 + i * 0.1)) * 3 + 0.5;
          bar.scale.y = height;
        }
      });
    }

    if (groupRef.current) {
      groupRef.current.rotation.y += 0.005;
    }
  });

  const theme = colorThemes[colorTheme] || colorThemes.rainbow;

  return (
    <group ref={groupRef}>
      {Array.from({ length: barCount }).map((_, i) => {
        const angle = (i / barCount) * Math.PI * 2;
        const radius = 5;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;

        let color = theme.primary;
        if (i < barCount / 3) color = theme.primary;
        else if (i < (barCount * 2) / 3) color = theme.secondary;
        else color = theme.tertiary;

        return (
          <mesh
            key={i}
            ref={(el) => (barsRef.current[i] = el)}
            position={[x, 0, z]}
            rotation={[0, -angle, 0]}
          >
            <boxGeometry args={[0.2, 1, 0.2]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={0.5}
            />
          </mesh>
        );
      })}
    </group>
  );
}

function CircularSpectrum({ analyser, isPlaying, colorTheme }) {
  const groupRef = useRef();
  const particlesRef = useRef();
  const dataArrayRef = useRef(null);
  const timeRef = useRef(0);
  const particleCount = 128;

  useEffect(() => {
    if (analyser) {
      dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);
    }
  }, [analyser]);

  useFrame((state, delta) => {
    if (!particlesRef.current) return;

    timeRef.current += delta;
    const positions = particlesRef.current.geometry.attributes.position.array;

    if (analyser && isPlaying && dataArrayRef.current) {
      analyser.getByteFrequencyData(dataArrayRef.current);

      for (let i = 0; i < particleCount; i++) {
        const angle = (i / particleCount) * Math.PI * 2;
        const dataIndex = Math.floor((i / particleCount) * dataArrayRef.current.length);
        const radius = 3 + (dataArrayRef.current[dataIndex] / 255) * 3;

        positions[i * 3] = Math.cos(angle) * radius;
        positions[i * 3 + 1] = Math.sin(angle) * radius;
        positions[i * 3 + 2] = (dataArrayRef.current[dataIndex] / 255) * 2 - 1;
      }
    } else {
      // Demo mode - show animated circular pattern
      for (let i = 0; i < particleCount; i++) {
        const angle = (i / particleCount) * Math.PI * 2;
        const radius = 3 + Math.abs(Math.sin(timeRef.current * 2 + i * 0.1)) * 2;

        positions[i * 3] = Math.cos(angle) * radius;
        positions[i * 3 + 1] = Math.sin(angle) * radius;
        positions[i * 3 + 2] = Math.sin(timeRef.current + i * 0.05) * 1.5;
      }
    }

    particlesRef.current.geometry.attributes.position.needsUpdate = true;

    if (groupRef.current) {
      groupRef.current.rotation.z += 0.005;
    }
  });

  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    const angle = (i / particleCount) * Math.PI * 2;
    positions[i * 3] = Math.cos(angle) * 3;
    positions[i * 3 + 1] = Math.sin(angle) * 3;
    positions[i * 3 + 2] = 0;
  }

  return (
    <group ref={groupRef}>
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particleCount}
            array={positions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.2}
          color={colorThemes[colorTheme]?.primary || '#ffffff'}
        />
      </points>
    </group>
  );
}

function SphereVisual({ analyser, isPlaying, colorTheme }) {
  const sphereRef = useRef();
  const dataArrayRef = useRef(null);
  const timeRef = useRef(0);

  useEffect(() => {
    if (analyser) {
      dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);
    }
  }, [analyser]);

  useFrame((state, delta) => {
    if (!sphereRef.current) return;
    timeRef.current += delta;

    const geometry = sphereRef.current.geometry;
    const positions = geometry.attributes.position.array;
    const count = positions.length / 3;

    if (analyser && isPlaying && dataArrayRef.current) {
      analyser.getByteFrequencyData(dataArrayRef.current);

      for (let i = 0; i < count; i++) {
        const dataIndex = Math.floor((i / count) * dataArrayRef.current.length);
        const scale = 1 + (dataArrayRef.current[dataIndex] / 255) * 0.5;
        const x = positions[i * 3];
        const y = positions[i * 3 + 1];
        const z = positions[i * 3 + 2];
        const length = Math.sqrt(x * x + y * y + z * z);
        positions[i * 3] = (x / length) * scale * 2;
        positions[i * 3 + 1] = (y / length) * scale * 2;
        positions[i * 3 + 2] = (z / length) * scale * 2;
      }
    } else {
      for (let i = 0; i < count; i++) {
        const scale = 1 + Math.abs(Math.sin(timeRef.current * 2 + i * 0.01)) * 0.3;
        const x = positions[i * 3];
        const y = positions[i * 3 + 1];
        const z = positions[i * 3 + 2];
        const length = Math.sqrt(x * x + y * y + z * z);
        positions[i * 3] = (x / length) * scale * 2;
        positions[i * 3 + 1] = (y / length) * scale * 2;
        positions[i * 3 + 2] = (z / length) * scale * 2;
      }
    }

    geometry.attributes.position.needsUpdate = true;
    geometry.computeVertexNormals();
    sphereRef.current.rotation.y += 0.003;
  });

  const theme = colorThemes[colorTheme] || colorThemes.rainbow;

  return (
    <mesh ref={sphereRef}>
      <sphereGeometry args={[2, 32, 32]} />
      <meshStandardMaterial color={theme.primary} emissive={theme.secondary} emissiveIntensity={0.3} wireframe />
    </mesh>
  );
}

function SpiralVisual({ analyser, isPlaying, colorTheme }) {
  const groupRef = useRef();
  const particlesRef = useRef();
  const dataArrayRef = useRef(null);
  const timeRef = useRef(0);
  const particleCount = 200;

  useEffect(() => {
    if (analyser) {
      dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);
    }
  }, [analyser]);

  useFrame((state, delta) => {
    if (!particlesRef.current) return;
    timeRef.current += delta;

    const positions = particlesRef.current.geometry.attributes.position.array;

    if (analyser && isPlaying && dataArrayRef.current) {
      analyser.getByteFrequencyData(dataArrayRef.current);

      for (let i = 0; i < particleCount; i++) {
        const t = i / particleCount;
        const angle = t * Math.PI * 8;
        const dataIndex = Math.floor(t * dataArrayRef.current.length);
        const radius = t * 5;
        const height = (dataArrayRef.current[dataIndex] / 255) * 3;

        positions[i * 3] = Math.cos(angle) * radius;
        positions[i * 3 + 1] = t * 6 - 3;
        positions[i * 3 + 2] = Math.sin(angle) * radius + height;
      }
    } else {
      for (let i = 0; i < particleCount; i++) {
        const t = i / particleCount;
        const angle = t * Math.PI * 8 + timeRef.current;
        const radius = t * 5;
        const height = Math.sin(timeRef.current * 2 + i * 0.1) * 0.5;

        positions[i * 3] = Math.cos(angle) * radius;
        positions[i * 3 + 1] = t * 6 - 3;
        positions[i * 3 + 2] = Math.sin(angle) * radius + height;
      }
    }

    particlesRef.current.geometry.attributes.position.needsUpdate = true;

    if (groupRef.current) {
      groupRef.current.rotation.y += 0.005;
    }
  });

  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    const t = i / particleCount;
    const angle = t * Math.PI * 8;
    const radius = t * 5;
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = t * 6 - 3;
    positions[i * 3 + 2] = Math.sin(angle) * radius;
  }

  return (
    <group ref={groupRef}>
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particleCount}
            array={positions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial size={0.15} color={colorThemes[colorTheme]?.secondary || '#ffffff'} />
      </points>
    </group>
  );
}

function TunnelVisual({ analyser, isPlaying, colorTheme }) {
  const groupRef = useRef();
  const ringsRef = useRef([]);
  const dataArrayRef = useRef(null);
  const timeRef = useRef(0);
  const ringCount = 20;
  const pointsPerRing = 32;

  useEffect(() => {
    if (analyser) {
      dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);
    }
  }, [analyser]);

  useFrame((state, delta) => {
    timeRef.current += delta;

    if (analyser && isPlaying && dataArrayRef.current) {
      analyser.getByteFrequencyData(dataArrayRef.current);

      ringsRef.current.forEach((ring, i) => {
        if (ring) {
          const dataIndex = Math.floor((i / ringCount) * dataArrayRef.current.length);
          const scale = 1 + (dataArrayRef.current[dataIndex] / 255) * 0.5;
          ring.scale.set(scale, scale, 1);
        }
      });
    } else {
      ringsRef.current.forEach((ring, i) => {
        if (ring) {
          const scale = 1 + Math.abs(Math.sin(timeRef.current * 2 + i * 0.3)) * 0.3;
          ring.scale.set(scale, scale, 1);
        }
      });
    }

    if (groupRef.current) {
      groupRef.current.rotation.z += 0.003;
    }
  });

  const theme = colorThemes[colorTheme] || colorThemes.rainbow;

  return (
    <group ref={groupRef}>
      {Array.from({ length: ringCount }).map((_, i) => {
        const z = (i / ringCount) * 20 - 10;
        const color = i % 2 === 0 ? theme.primary : theme.secondary;
        return (
          <mesh key={i} ref={(el) => (ringsRef.current[i] = el)} position={[0, 0, z]}>
            <torusGeometry args={[2, 0.05, 8, pointsPerRing]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} />
          </mesh>
        );
      })}
    </group>
  );
}

export default function AudioVisualizer({ analyser, isPlaying, visualMode, colorTheme = 'rainbow' }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  if (!mounted || typeof window === 'undefined') {
    return (
      <div style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#000',
        color: '#fff',
        fontSize: '1rem'
      }}>
        Loading...
      </div>
    );
  }

  const theme = colorThemes[colorTheme] || colorThemes.rainbow;

  return (
    <Canvas
      camera={{ position: [0, 5, 10], fov: 60 }}
      style={{ width: '100%', height: '100%', display: 'block', background: '#000' }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      dpr={typeof window !== 'undefined' ? [1, Math.min(window.devicePixelRatio, 2)] : 1}
    >
      <ambientLight intensity={theme.ambient} />
      {theme.lights.map((light, i) => (
        <pointLight key={i} position={light.position} intensity={light.intensity} color={light.color} />
      ))}

      {/* All Visualizations */}
      {visualMode === 'dancegroup' && <DanceGroup analyser={analyser} isPlaying={isPlaying} colorTheme={colorTheme} />}
      {visualMode === 'breakdancer' && <Breakdancer analyser={analyser} isPlaying={isPlaying} colorTheme={colorTheme} />}
      {visualMode === 'galaxy' && <GalaxyParticles analyser={analyser} isPlaying={isPlaying} colorTheme={colorTheme} />}
      {visualMode === 'waveparticles' && <WaveParticles analyser={analyser} isPlaying={isPlaying} colorTheme={colorTheme} />}
      {visualMode === 'exploding' && <ExplodingParticles analyser={analyser} isPlaying={isPlaying} colorTheme={colorTheme} />}
      {visualMode === 'wave3d' && <Wave3D analyser={analyser} isPlaying={isPlaying} colorTheme={colorTheme} />}
      {visualMode === 'equalizer' && <Equalizer3D analyser={analyser} isPlaying={isPlaying} colorTheme={colorTheme} />}
      {visualMode === 'bars' && <FrequencyBars analyser={analyser} isPlaying={isPlaying} colorTheme={colorTheme} />}
      {visualMode === 'particles' && <ParticleField analyser={analyser} isPlaying={isPlaying} colorTheme={colorTheme} />}
      {visualMode === 'rings' && <Rings analyser={analyser} isPlaying={isPlaying} colorTheme={colorTheme} />}
      {visualMode === 'cube' && <Cube analyser={analyser} isPlaying={isPlaying} colorTheme={colorTheme} />}
      {visualMode === 'spiral' && <SpiralVisual analyser={analyser} isPlaying={isPlaying} colorTheme={colorTheme} />}
      {visualMode === 'circular' && <CircularSpectrum analyser={analyser} isPlaying={isPlaying} colorTheme={colorTheme} />}
      {visualMode === 'dna' && <DNAHelix analyser={analyser} isPlaying={isPlaying} colorTheme={colorTheme} />}
      {visualMode === 'tunnel' && <TunnelVisual analyser={analyser} isPlaying={isPlaying} colorTheme={colorTheme} />}
      {visualMode === 'sphere' && <SphereVisual analyser={analyser} isPlaying={isPlaying} colorTheme={colorTheme} />}
      {visualMode === 'waveform' && <WaveformVisual analyser={analyser} isPlaying={isPlaying} colorTheme={colorTheme} />}

      <OrbitControls
        enableZoom={true}
        enablePan={true}
        enableRotate={true}
        enableDamping={true}
        dampingFactor={0.05}
        rotateSpeed={0.5}
        zoomSpeed={0.8}
        panSpeed={0.5}
        minDistance={5}
        maxDistance={30}
        makeDefault
      />
    </Canvas>
  );
}
