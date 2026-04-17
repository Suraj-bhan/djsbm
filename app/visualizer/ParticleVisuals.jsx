'use client';

import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { colorThemes } from './colorThemes';

export function GalaxyParticles({ analyser, isPlaying, colorTheme = 'rainbow' }) {
  const pointsRef = useRef();
  const dataArrayRef = useRef(null);
  const timeRef = useRef(0);
  const particleCount = 5000;

  useEffect(() => {
    if (analyser) dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);
  }, [analyser]);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    timeRef.current += delta;

    const positions = pointsRef.current.geometry.attributes.position.array;
    let rotationSpeed = 0.001;

    if (analyser && isPlaying && dataArrayRef.current) {
      analyser.getByteFrequencyData(dataArrayRef.current);

      // Get bass (low frequencies) for overall energy
      const bass = dataArrayRef.current.slice(0, 50).reduce((a, b) => a + b) / 50 / 255;
      rotationSpeed = 0.001 + bass * 0.05;

      for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;
        const angle = (i / particleCount) * Math.PI * 8;
        const radius = (i / particleCount) * 15;

        // Different frequency ranges for different particles
        const dataIndex = Math.floor((i / particleCount) * dataArrayRef.current.length);
        const intensity = (dataArrayRef.current[dataIndex] / 255);

        // More dramatic height changes based on audio
        const height = intensity * 8 - 2;
        const radiusOffset = intensity * 3;

        positions[i3] = Math.cos(angle + timeRef.current * (0.5 + bass)) * (radius + radiusOffset);
        positions[i3 + 1] = height * Math.sin(i * 0.1);
        positions[i3 + 2] = Math.sin(angle + timeRef.current * (0.5 + bass)) * (radius + radiusOffset);
      }
    } else {
      for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;
        const angle = (i / particleCount) * Math.PI * 8;
        const radius = (i / particleCount) * 15;

        positions[i3] = Math.cos(angle + timeRef.current * 0.3) * radius;
        positions[i3 + 1] = Math.sin(i * 0.1 + timeRef.current) * 2;
        positions[i3 + 2] = Math.sin(angle + timeRef.current * 0.3) * radius;
      }
    }

    pointsRef.current.geometry.attributes.position.needsUpdate = true;
    pointsRef.current.rotation.y += rotationSpeed;
  });

  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  const theme = colorThemes[colorTheme] || colorThemes.rainbow;

  // Helper function to convert hex color to RGB
  const hexToRgb = (hex) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16) / 255,
      g: parseInt(result[2], 16) / 255,
      b: parseInt(result[3], 16) / 255
    } : { r: 1, g: 1, b: 1 };
  };

  for (let i = 0; i < particleCount; i++) {
    const angle = (i / particleCount) * Math.PI * 8;
    const radius = (i / particleCount) * 15;
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = 0;
    positions[i * 3 + 2] = Math.sin(angle) * radius;

    // Assign colors based on position in spiral
    let colorHex;
    const t = i / particleCount;

    if (colorTheme === 'rainbow') {
      // Rainbow gradient
      const hue = t * 360;
      const h = hue / 60;
      const c = 1;
      const x = c * (1 - Math.abs((h % 2) - 1));
      let r = 0, g = 0, b = 0;

      if (h < 1) { r = c; g = x; b = 0; }
      else if (h < 2) { r = x; g = c; b = 0; }
      else if (h < 3) { r = 0; g = c; b = x; }
      else if (h < 4) { r = 0; g = x; b = c; }
      else if (h < 5) { r = x; g = 0; b = c; }
      else { r = c; g = 0; b = x; }

      colors[i * 3] = r;
      colors[i * 3 + 1] = g;
      colors[i * 3 + 2] = b;
    } else {
      if (t < 0.33) colorHex = theme.primary;
      else if (t < 0.66) colorHex = theme.secondary;
      else colorHex = theme.tertiary;

      const rgb = hexToRgb(colorHex);
      colors[i * 3] = rgb.r;
      colors[i * 3 + 1] = rgb.g;
      colors[i * 3 + 2] = rgb.b;
    }
  }

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={particleCount} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={particleCount} array={colors} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.08} vertexColors sizeAttenuation />
    </points>
  );
}

export function WaveParticles({ analyser, isPlaying, colorTheme = 'rainbow' }) {
  const pointsRef = useRef();
  const dataArrayRef = useRef(null);
  const timeRef = useRef(0);
  const gridSize = 50;
  const particleCount = gridSize * gridSize;

  useEffect(() => {
    if (analyser) dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);
  }, [analyser]);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    timeRef.current += delta;

    const positions = pointsRef.current.geometry.attributes.position.array;

    if (analyser && isPlaying && dataArrayRef.current) {
      analyser.getByteFrequencyData(dataArrayRef.current);

      for (let i = 0; i < gridSize; i++) {
        for (let j = 0; j < gridSize; j++) {
          const index = i * gridSize + j;
          const i3 = index * 3;

          // Map grid position to frequency spectrum
          const dataIndex = Math.floor((i / gridSize) * dataArrayRef.current.length);
          const amplitude = (dataArrayRef.current[dataIndex] / 255);

          // More dramatic height with wave ripple effect
          const x = i - gridSize / 2;
          const z = j - gridSize / 2;
          const distance = Math.sqrt(x * x + z * z);
          const wave = Math.sin(distance * 0.3 - timeRef.current * 3);
          const height = amplitude * 8 + wave * 0.5;

          positions[i3 + 1] = height;
        }
      }
    } else {
      for (let i = 0; i < gridSize; i++) {
        for (let j = 0; j < gridSize; j++) {
          const index = i * gridSize + j;
          const i3 = index * 3;

          const x = i - gridSize / 2;
          const z = j - gridSize / 2;
          const distance = Math.sqrt(x * x + z * z);
          const height = Math.sin(distance * 0.2 - timeRef.current * 2) * 2;
          positions[i3 + 1] = height;
        }
      }
    }

    pointsRef.current.geometry.attributes.position.needsUpdate = true;
  });

  const positions = new Float32Array(particleCount * 3);
  const theme = colorThemes[colorTheme] || colorThemes.rainbow;

  for (let i = 0; i < gridSize; i++) {
    for (let j = 0; j < gridSize; j++) {
      const index = i * gridSize + j;
      positions[index * 3] = i - gridSize / 2;
      positions[index * 3 + 1] = 0;
      positions[index * 3 + 2] = j - gridSize / 2;
    }
  }

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={particleCount} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.15} color={theme.primary} />
    </points>
  );
}

export function ExplodingParticles({ analyser, isPlaying, colorTheme = 'rainbow' }) {
  const groupRef = useRef();
  const particlesRef = useRef([]);
  const dataArrayRef = useRef(null);
  const timeRef = useRef(0);
  const layers = 10;
  const particlesPerLayer = 100;

  useEffect(() => {
    if (analyser) dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);
  }, [analyser]);

  useFrame((state, delta) => {
    timeRef.current += delta;
    let rotationSpeed = 0.005;

    if (analyser && isPlaying && dataArrayRef.current) {
      analyser.getByteFrequencyData(dataArrayRef.current);

      // Get overall audio intensity for rotation
      const overall = dataArrayRef.current.reduce((a, b) => a + b) / dataArrayRef.current.length / 255;
      rotationSpeed = 0.005 + overall * 0.03;

      particlesRef.current.forEach((points, layerIndex) => {
        if (!points) return;

        const positions = points.geometry.attributes.position.array;
        const baseRadius = 2 + layerIndex * 0.5;

        // Map each layer to different frequency band
        const bandSize = Math.floor(dataArrayRef.current.length / layers);
        const startIndex = layerIndex * bandSize;
        const endIndex = Math.min(startIndex + bandSize, dataArrayRef.current.length);
        const bandData = dataArrayRef.current.slice(startIndex, endIndex);
        const intensity = (bandData.reduce((a, b) => a + b) / bandData.length) / 255;

        for (let i = 0; i < particlesPerLayer; i++) {
          const angle = (i / particlesPerLayer) * Math.PI * 2 + timeRef.current;
          const i3 = i * 3;

          // Explosive radius based on audio intensity
          const radius = baseRadius + intensity * 6;

          positions[i3] = Math.cos(angle) * radius;
          positions[i3 + 1] = Math.sin(angle) * radius;
          positions[i3 + 2] = layerIndex - layers / 2 + intensity * 2;
        }

        points.geometry.attributes.position.needsUpdate = true;
      });
    } else {
      particlesRef.current.forEach((points, layerIndex) => {
        if (!points) return;

        const positions = points.geometry.attributes.position.array;
        const baseRadius = 2 + layerIndex * 0.5;

        for (let i = 0; i < particlesPerLayer; i++) {
          const angle = (i / particlesPerLayer) * Math.PI * 2;
          const i3 = i * 3;

          const pulse = Math.abs(Math.sin(timeRef.current * 2 + layerIndex * 0.3));
          const radius = baseRadius + pulse * 1.5;

          positions[i3] = Math.cos(angle + timeRef.current) * radius;
          positions[i3 + 1] = Math.sin(angle + timeRef.current) * radius;
          positions[i3 + 2] = layerIndex - layers / 2;
        }

        points.geometry.attributes.position.needsUpdate = true;
      });
    }

    if (groupRef.current) groupRef.current.rotation.z += rotationSpeed;
  });

  const theme = colorThemes[colorTheme] || colorThemes.rainbow;

  return (
    <group ref={groupRef}>
      {Array.from({ length: layers }).map((_, layerIndex) => {
        const positions = new Float32Array(particlesPerLayer * 3);
        const baseRadius = 2 + layerIndex * 0.5;

        for (let i = 0; i < particlesPerLayer; i++) {
          const angle = (i / particlesPerLayer) * Math.PI * 2;
          positions[i * 3] = Math.cos(angle) * baseRadius;
          positions[i * 3 + 1] = Math.sin(angle) * baseRadius;
          positions[i * 3 + 2] = layerIndex - layers / 2;
        }

        const color = layerIndex % 3 === 0 ? theme.primary :
                     layerIndex % 3 === 1 ? theme.secondary : theme.tertiary;

        return (
          <points key={layerIndex} ref={(el) => (particlesRef.current[layerIndex] = el)}>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" count={particlesPerLayer} array={positions} itemSize={3} />
            </bufferGeometry>
            <pointsMaterial size={0.1} color={color} />
          </points>
        );
      })}
    </group>
  );
}
