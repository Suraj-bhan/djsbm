'use client';

import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { colorThemes } from './colorThemes';

export function DNAHelix({ analyser, isPlaying, colorTheme = 'rainbow' }) {
  const group1 = useRef();
  const group2 = useRef();
  const spheresRef1 = useRef([]);
  const spheresRef2 = useRef([]);
  const dataArrayRef = useRef(null);
  const timeRef = useRef(0);
  const particleCount = 100;

  useEffect(() => {
    if (analyser) dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);
  }, [analyser]);

  useFrame((state, delta) => {
    timeRef.current += delta;
    let speed = 0.005;

    if (analyser && isPlaying && dataArrayRef.current) {
      analyser.getByteFrequencyData(dataArrayRef.current);

      // Get bass for rotation speed
      const bass = dataArrayRef.current.slice(0, 50).reduce((a, b) => a + b) / 50 / 255;
      speed = 0.005 + bass * 0.03;

      // Update sphere scales based on audio
      spheresRef1.current.forEach((sphere, i) => {
        if (sphere) {
          const dataIndex = Math.floor((i / particleCount) * dataArrayRef.current.length);
          const intensity = (dataArrayRef.current[dataIndex] / 255);
          const scale = 0.5 + intensity * 1.5;
          sphere.scale.set(scale, scale, scale);
        }
      });

      spheresRef2.current.forEach((sphere, i) => {
        if (sphere) {
          const dataIndex = Math.floor((i / particleCount) * dataArrayRef.current.length);
          const intensity = (dataArrayRef.current[dataIndex] / 255);
          const scale = 0.5 + intensity * 1.5;
          sphere.scale.set(scale, scale, scale);
        }
      });
    } else {
      // Demo mode - pulse
      const pulse = Math.abs(Math.sin(timeRef.current * 2));
      spheresRef1.current.forEach((sphere) => {
        if (sphere) {
          const scale = 0.5 + pulse * 0.5;
          sphere.scale.set(scale, scale, scale);
        }
      });
      spheresRef2.current.forEach((sphere) => {
        if (sphere) {
          const scale = 0.5 + pulse * 0.5;
          sphere.scale.set(scale, scale, scale);
        }
      });
    }

    if (group1.current) group1.current.rotation.y += speed;
    if (group2.current) group2.current.rotation.y += speed;
  });

  const theme = colorThemes[colorTheme] || colorThemes.rainbow;

  return (
    <>
      <group ref={group1}>
        {Array.from({ length: particleCount }).map((_, i) => {
          const t = i / particleCount;
          const angle = t * Math.PI * 4;
          const y = t * 10 - 5;
          return (
            <mesh
              key={i}
              ref={(el) => (spheresRef1.current[i] = el)}
              position={[Math.cos(angle) * 2, y, Math.sin(angle) * 2]}
            >
              <sphereGeometry args={[0.1, 8, 8]} />
              <meshStandardMaterial color={theme.primary} emissive={theme.primary} emissiveIntensity={0.5} />
            </mesh>
          );
        })}
      </group>
      <group ref={group2}>
        {Array.from({ length: particleCount }).map((_, i) => {
          const t = i / particleCount;
          const angle = t * Math.PI * 4 + Math.PI;
          const y = t * 10 - 5;
          return (
            <mesh
              key={i}
              ref={(el) => (spheresRef2.current[i] = el)}
              position={[Math.cos(angle) * 2, y, Math.sin(angle) * 2]}
            >
              <sphereGeometry args={[0.1, 8, 8]} />
              <meshStandardMaterial color={theme.secondary} emissive={theme.secondary} emissiveIntensity={0.5} />
            </mesh>
          );
        })}
      </group>
    </>
  );
}

export function Equalizer3D({ analyser, isPlaying, colorTheme = 'rainbow' }) {
  const groupRef = useRef();
  const barsRef = useRef([]);
  const dataArrayRef = useRef(null);
  const timeRef = useRef(0);
  const barCount = 32;

  useEffect(() => {
    if (analyser) dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);
  }, [analyser]);

  useFrame((state, delta) => {
    timeRef.current += delta;

    if (analyser && isPlaying && dataArrayRef.current) {
      analyser.getByteFrequencyData(dataArrayRef.current);
      barsRef.current.forEach((bar, i) => {
        if (bar) {
          const dataIndex = Math.floor((i / barCount) * dataArrayRef.current.length);
          const height = (dataArrayRef.current[dataIndex] / 255) * 4;
          bar.scale.y = Math.max(height, 0.1);
        }
      });
    } else {
      barsRef.current.forEach((bar, i) => {
        if (bar) {
          const height = Math.abs(Math.sin(timeRef.current * 3 + i * 0.2)) * 2 + 0.5;
          bar.scale.y = height;
        }
      });
    }
  });

  const theme = colorThemes[colorTheme] || colorThemes.rainbow;

  return (
    <group ref={groupRef}>
      {Array.from({ length: barCount }).map((_, i) => {
        const x = (i - barCount / 2) * 0.4;
        let color = theme.primary;
        if (i < barCount / 3) color = theme.primary;
        else if (i < (barCount * 2) / 3) color = theme.secondary;
        else color = theme.tertiary;

        return (
          <mesh key={i} ref={(el) => (barsRef.current[i] = el)} position={[x, 0, 0]}>
            <boxGeometry args={[0.3, 1, 0.3]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.4} />
          </mesh>
        );
      })}
    </group>
  );
}

export function ParticleField({ analyser, isPlaying, colorTheme = 'rainbow' }) {
  const pointsRef = useRef();
  const dataArrayRef = useRef(null);
  const timeRef = useRef(0);
  const particleCount = 1000;

  useEffect(() => {
    if (analyser) dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);
  }, [analyser]);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    timeRef.current += delta;

    const positions = pointsRef.current.geometry.attributes.position.array;

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      const x = positions[i3];
      const y = positions[i3 + 1];
      const z = positions[i3 + 2];

      if (analyser && isPlaying && dataArrayRef.current) {
        const dataIndex = Math.floor((i / particleCount) * dataArrayRef.current.length);
        const force = (dataArrayRef.current[dataIndex] / 255) * 0.5;
        positions[i3 + 1] += Math.sin(timeRef.current + x) * force;
      } else {
        positions[i3 + 1] = y + Math.sin(timeRef.current + x + z) * 0.02;
      }
    }

    pointsRef.current.geometry.attributes.position.needsUpdate = true;
    pointsRef.current.rotation.y += 0.001;
  });

  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 20;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 20;
  }

  const theme = colorThemes[colorTheme] || colorThemes.rainbow;

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={particleCount} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.05} color={theme.primary} />
    </points>
  );
}

export function Cube({ analyser, isPlaying, colorTheme = 'rainbow' }) {
  const cubeRef = useRef();
  const dataArrayRef = useRef(null);
  const timeRef = useRef(0);

  useEffect(() => {
    if (analyser) dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);
  }, [analyser]);

  useFrame((state, delta) => {
    if (!cubeRef.current) return;
    timeRef.current += delta;

    if (analyser && isPlaying && dataArrayRef.current) {
      analyser.getByteFrequencyData(dataArrayRef.current);
      const avg = dataArrayRef.current.reduce((a, b) => a + b) / dataArrayRef.current.length;
      const scale = 1 + (avg / 255) * 2;
      cubeRef.current.scale.set(scale, scale, scale);
    } else {
      const scale = 1 + Math.abs(Math.sin(timeRef.current)) * 0.5;
      cubeRef.current.scale.set(scale, scale, scale);
    }

    cubeRef.current.rotation.x += 0.01;
    cubeRef.current.rotation.y += 0.01;
  });

  const theme = colorThemes[colorTheme] || colorThemes.rainbow;

  return (
    <mesh ref={cubeRef}>
      <boxGeometry args={[2, 2, 2]} />
      <meshStandardMaterial color={theme.primary} emissive={theme.secondary} emissiveIntensity={0.3} wireframe />
    </mesh>
  );
}

export function Rings({ analyser, isPlaying, colorTheme = 'rainbow' }) {
  const groupRef = useRef();
  const ringsRef = useRef([]);
  const dataArrayRef = useRef(null);
  const timeRef = useRef(0);
  const ringCount = 8;

  useEffect(() => {
    if (analyser) dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);
  }, [analyser]);

  useFrame((state, delta) => {
    timeRef.current += delta;

    if (analyser && isPlaying && dataArrayRef.current) {
      analyser.getByteFrequencyData(dataArrayRef.current);
      ringsRef.current.forEach((ring, i) => {
        if (ring) {
          const dataIndex = Math.floor((i / ringCount) * dataArrayRef.current.length);
          const scale = 0.5 + (dataArrayRef.current[dataIndex] / 255) * 2;
          ring.scale.set(scale, scale, 1);
        }
      });
    } else {
      ringsRef.current.forEach((ring, i) => {
        if (ring) {
          const scale = 0.5 + Math.abs(Math.sin(timeRef.current * 2 + i * 0.5)) * 1.5;
          ring.scale.set(scale, scale, 1);
        }
      });
    }

    if (groupRef.current) groupRef.current.rotation.x += 0.005;
  });

  const theme = colorThemes[colorTheme] || colorThemes.rainbow;

  return (
    <group ref={groupRef}>
      {Array.from({ length: ringCount }).map((_, i) => {
        const color = i % 2 === 0 ? theme.primary : theme.secondary;
        return (
          <mesh key={i} ref={(el) => (ringsRef.current[i] = el)} position={[0, 0, i * 0.5 - 2]}>
            <torusGeometry args={[2, 0.1, 16, 32]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} />
          </mesh>
        );
      })}
    </group>
  );
}

export function Wave3D({ analyser, isPlaying, colorTheme = 'rainbow' }) {
  const meshRef = useRef();
  const dataArrayRef = useRef(null);
  const timeRef = useRef(0);

  useEffect(() => {
    if (analyser) dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);
  }, [analyser]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    timeRef.current += delta;

    const geometry = meshRef.current.geometry;
    const positions = geometry.attributes.position.array;
    const width = 40;
    const height = 40;

    if (analyser && isPlaying && dataArrayRef.current) {
      analyser.getByteFrequencyData(dataArrayRef.current);

      for (let i = 0; i < positions.length / 3; i++) {
        const x = i % width;
        const z = Math.floor(i / width);

        // Map position to frequency
        const dataIndex = Math.floor((x / width) * dataArrayRef.current.length);
        const amplitude = (dataArrayRef.current[dataIndex] / 255);

        // Create wave with audio data
        const wave = Math.sin(x * 0.2 + timeRef.current * 3) * Math.cos(z * 0.2 + timeRef.current * 2);
        const y = amplitude * 4 + wave * 0.3;

        positions[i * 3 + 1] = y;
      }
    } else {
      // Demo mode
      for (let i = 0; i < positions.length / 3; i++) {
        const x = i % width;
        const z = Math.floor(i / width);

        const y = Math.sin(x * 0.3 + timeRef.current * 2) * Math.cos(z * 0.3 + timeRef.current) * 1.5;
        positions[i * 3 + 1] = y;
      }
    }

    geometry.attributes.position.needsUpdate = true;
    geometry.computeVertexNormals();
  });

  const theme = colorThemes[colorTheme] || colorThemes.rainbow;

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 4, 0, 0]} position={[0, -1, 0]}>
      <planeGeometry args={[15, 15, 39, 39]} />
      <meshStandardMaterial color={theme.primary} emissive={theme.secondary} emissiveIntensity={0.4} wireframe side={THREE.DoubleSide} />
    </mesh>
  );
}
