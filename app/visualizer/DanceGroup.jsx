'use client';

import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { colorThemes } from './colorThemes';
import * as THREE from 'three';

function Dancer({ position, analyser, isPlaying, colorTheme, timeOffset = 0, dancerIndex = 0 }) {
  const groupRef = useRef();
  const bodyPartsRef = useRef({});
  const dataArrayRef = useRef(null);
  const timeRef = useRef(timeOffset);
  const moveStateRef = useRef(0);

  useEffect(() => {
    if (analyser) dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);
  }, [analyser]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    timeRef.current += delta;

    const theme = colorThemes[colorTheme] || colorThemes.rainbow;
    let bass = 0, mid = 0, high = 0;

    if (analyser && isPlaying && dataArrayRef.current) {
      analyser.getByteFrequencyData(dataArrayRef.current);

      const bassData = dataArrayRef.current.slice(0, 50);
      const midData = dataArrayRef.current.slice(50, 150);
      const highData = dataArrayRef.current.slice(150, 255);

      bass = bassData.reduce((a, b) => a + b) / bassData.length / 255;
      mid = midData.reduce((a, b) => a + b) / midData.length / 255;
      high = highData.reduce((a, b) => a + b) / highData.length / 255;

      if (bass > 0.7) moveStateRef.current = 1;
      else if (mid > 0.6) moveStateRef.current = 2;
      else if (high > 0.5) moveStateRef.current = 3;
      else moveStateRef.current = 0;
    } else {
      bass = Math.abs(Math.sin(timeRef.current * 2)) * 0.5;
      mid = Math.abs(Math.cos(timeRef.current * 1.5)) * 0.5;
      high = Math.abs(Math.sin(timeRef.current * 3)) * 0.5;
      moveStateRef.current = Math.floor(timeRef.current) % 4;
    }

    const { head, body, leftArm, rightArm, leftLeg, rightLeg } = bodyPartsRef.current;

    if (body) {
      body.position.y = 0.5;
      body.rotation.set(0, 0, 0);
    }
    if (head) {
      head.position.set(0, 1.5, 0);
      head.rotation.set(0, 0, 0);
    }

    const clamp = (val, min, max) => Math.max(min, Math.min(max, val));
    const time = timeRef.current;

    switch (moveStateRef.current) {
      case 0:
        if (body) body.position.y = 0.5 + Math.sin(time * 4) * 0.1 * (1 + bass * 0.3);
        if (head) head.position.y = 1.5 + Math.sin(time * 4) * 0.1 * (1 + bass * 0.3);
        if (leftArm) {
          leftArm.rotation.z = clamp(Math.sin(time * 3) * 0.6 + bass * 0.4, -0.3, 1.2);
          leftArm.rotation.x = Math.sin(time * 2) * 0.5;
        }
        if (rightArm) {
          rightArm.rotation.z = clamp(-Math.sin(time * 3) * 0.6 - bass * 0.4, -1.2, 0.3);
          rightArm.rotation.x = -Math.sin(time * 2) * 0.5;
        }
        if (leftLeg) leftLeg.rotation.x = Math.sin(time * 4) * 0.4;
        if (rightLeg) rightLeg.rotation.x = -Math.sin(time * 4) * 0.4;
        if (head) head.rotation.y = Math.sin(time * 2) * 0.4 * (1 + bass);
        break;

      case 1:
        if (body) body.position.y = 0.5 + bass * 0.3;
        if (head) head.position.y = 1.5 + bass * 0.3;
        if (leftArm) {
          leftArm.rotation.z = Math.PI / 3 + Math.sin(time * 5) * 0.4;
          leftArm.rotation.x = Math.sin(time * 4) * 0.8;
        }
        if (rightArm) {
          rightArm.rotation.z = -Math.PI / 3 + Math.cos(time * 5) * 0.4;
          rightArm.rotation.x = Math.cos(time * 4) * 0.8;
        }
        if (leftLeg) leftLeg.rotation.x = Math.sin(time * 6) * 0.6;
        if (rightLeg) rightLeg.rotation.x = -Math.sin(time * 6) * 0.6;
        if (head) head.rotation.z = Math.sin(time * 3) * 0.3;
        break;

      case 2:
        const wave = Math.sin(time * 5);
        if (body) {
          body.rotation.z = wave * 0.4 * (1 + mid);
          body.position.y = 0.5 + Math.abs(wave) * 0.1;
        }
        if (head) {
          head.rotation.z = wave * 0.5 * (1 + mid);
          head.position.y = 1.5 + Math.abs(wave) * 0.1;
        }
        if (leftArm) {
          leftArm.rotation.z = clamp(wave * 0.8, -0.2, 1.5);
          leftArm.rotation.y = wave * 0.5;
        }
        if (rightArm) {
          rightArm.rotation.z = clamp(-wave * 0.8, -1.5, 0.2);
          rightArm.rotation.y = -wave * 0.5;
        }
        if (leftLeg) leftLeg.rotation.x = wave * 0.3;
        if (rightLeg) rightLeg.rotation.x = -wave * 0.3;
        break;

      case 3:
        const jump = Math.abs(Math.sin(time * 6));
        if (body) body.position.y = 0.5 + jump * 0.5 * (1 + high * 0.5);
        if (head) head.position.y = 1.5 + jump * 0.5 * (1 + high * 0.5);
        if (leftArm) {
          leftArm.rotation.z = clamp(jump * Math.PI / 2.5 + high * 0.4, 0, Math.PI / 2);
          leftArm.rotation.y = jump * 0.5;
        }
        if (rightArm) {
          rightArm.rotation.z = clamp(-jump * Math.PI / 2.5 - high * 0.4, -Math.PI / 2, 0);
          rightArm.rotation.y = -jump * 0.5;
        }
        if (leftLeg) {
          leftLeg.rotation.x = Math.sin(time * 6) * 0.8;
          leftLeg.rotation.z = -jump * 0.3;
        }
        if (rightLeg) {
          rightLeg.rotation.x = -Math.sin(time * 6) * 0.8;
          rightLeg.rotation.z = jump * 0.3;
        }
        if (head) head.rotation.x = Math.sin(time * 4) * 0.2;
        break;
    }
  });

  const theme = colorThemes[colorTheme] || colorThemes.rainbow;

  // Vary colors slightly for each dancer
  const colors = [theme.primary, theme.secondary, theme.tertiary];
  const bodyColor = colors[dancerIndex % 3];
  const limbColor = colors[(dancerIndex + 1) % 3];

  return (
    <group ref={groupRef} position={position}>
      {/* Head */}
      <mesh ref={(el) => (bodyPartsRef.current.head = el)} position={[0, 1.5, 0]}>
        <sphereGeometry args={[0.35, 16, 16]} />
        <meshStandardMaterial color={bodyColor} emissive={bodyColor} emissiveIntensity={0.5} />
      </mesh>

      {/* Body */}
      <mesh ref={(el) => (bodyPartsRef.current.body = el)} position={[0, 0.5, 0]}>
        <boxGeometry args={[0.6, 1.2, 0.35]} />
        <meshStandardMaterial color={bodyColor} emissive={bodyColor} emissiveIntensity={0.4} />
      </mesh>

      {/* Left Arm */}
      <group ref={(el) => (bodyPartsRef.current.leftArm = el)} position={[-0.5, 0.9, 0]}>
        <mesh position={[0, -0.35, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.7, 8]} />
          <meshStandardMaterial color={limbColor} emissive={limbColor} emissiveIntensity={0.3} />
        </mesh>
      </group>

      {/* Right Arm */}
      <group ref={(el) => (bodyPartsRef.current.rightArm = el)} position={[0.5, 0.9, 0]}>
        <mesh position={[0, -0.35, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.7, 8]} />
          <meshStandardMaterial color={limbColor} emissive={limbColor} emissiveIntensity={0.3} />
        </mesh>
      </group>

      {/* Left Leg */}
      <group ref={(el) => (bodyPartsRef.current.leftLeg = el)} position={[-0.18, -0.1, 0]}>
        <mesh position={[0, -0.45, 0]}>
          <cylinderGeometry args={[0.14, 0.14, 0.9, 8]} />
          <meshStandardMaterial color={bodyColor} emissive={bodyColor} emissiveIntensity={0.3} />
        </mesh>
      </group>

      {/* Right Leg */}
      <group ref={(el) => (bodyPartsRef.current.rightLeg = el)} position={[0.18, -0.1, 0]}>
        <mesh position={[0, -0.45, 0]}>
          <cylinderGeometry args={[0.14, 0.14, 0.9, 8]} />
          <meshStandardMaterial color={bodyColor} emissive={bodyColor} emissiveIntensity={0.3} />
        </mesh>
      </group>
    </group>
  );
}

export function DanceGroup({ analyser, isPlaying, colorTheme = 'rainbow' }) {
  // Formation: V-shape with center dancer in front
  const formations = [
    [-4, 0, 2],   // Left back
    [-2, 0, 1],   // Left front
    [0, 0, 0],    // Center front
    [2, 0, 1],    // Right front
    [4, 0, 2],    // Right back
  ];

  return (
    <group scale={[1.5, 1.5, 1.5]}>
      {formations.map((pos, index) => (
        <Dancer
          key={index}
          position={pos}
          analyser={analyser}
          isPlaying={isPlaying}
          colorTheme={colorTheme}
          timeOffset={index * 0.3}
          dancerIndex={index}
        />
      ))}

      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.5, 0]}>
        <planeGeometry args={[15, 10]} />
        <meshStandardMaterial color="#1a1a1a" transparent opacity={0.4} />
      </mesh>
    </group>
  );
}
