'use client';

import { useRef, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { colorThemes } from './colorThemes';
import * as THREE from 'three';

export function Breakdancer({ analyser, isPlaying, colorTheme = 'rainbow' }) {
  const groupRef = useRef();
  const bodyPartsRef = useRef({});
  const dataArrayRef = useRef(null);
  const timeRef = useRef(0);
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

      // Split frequency bands
      const bassData = dataArrayRef.current.slice(0, 50);
      const midData = dataArrayRef.current.slice(50, 150);
      const highData = dataArrayRef.current.slice(150, 255);

      bass = bassData.reduce((a, b) => a + b) / bassData.length / 255;
      mid = midData.reduce((a, b) => a + b) / midData.length / 255;
      high = highData.reduce((a, b) => a + b) / highData.length / 255;

      // Change move based on intensity
      if (bass > 0.7) moveStateRef.current = 1; // Headspin
      else if (mid > 0.6) moveStateRef.current = 2; // Wave
      else if (high > 0.5) moveStateRef.current = 3; // Windmill
      else moveStateRef.current = 0; // Default dance
    } else {
      bass = Math.abs(Math.sin(timeRef.current * 2)) * 0.5;
      mid = Math.abs(Math.cos(timeRef.current * 1.5)) * 0.5;
      high = Math.abs(Math.sin(timeRef.current * 3)) * 0.5;
      moveStateRef.current = Math.floor(timeRef.current) % 4;
    }

    const { head, body, leftArm, rightArm, leftLeg, rightLeg } = bodyPartsRef.current;

    // Reset body parts to default position first
    if (body) {
      body.position.y = 0.5;
      body.rotation.set(0, 0, 0);
    }
    if (head) {
      head.position.set(0, 1.5, 0);
      head.rotation.set(0, 0, 0);
    }

    // Apply different dance moves - only body parts move, figure stays in place
    // Clamp function to prevent extreme rotations
    const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

    switch (moveStateRef.current) {
      case 0: // Default bounce
        if (body) body.position.y = 0.5 + Math.sin(timeRef.current * 4) * 0.1 * (1 + bass * 0.3);
        if (head) head.position.y = 1.5 + Math.sin(timeRef.current * 4) * 0.1 * (1 + bass * 0.3);
        if (leftArm) {
          // Limit rotation to prevent clipping - arms swing outward only
          leftArm.rotation.z = clamp(Math.sin(timeRef.current * 3) * 0.6 + bass * 0.4, -0.3, 1.2);
          leftArm.rotation.x = Math.sin(timeRef.current * 2) * 0.5;
        }
        if (rightArm) {
          rightArm.rotation.z = clamp(-Math.sin(timeRef.current * 3) * 0.6 - bass * 0.4, -1.2, 0.3);
          rightArm.rotation.x = -Math.sin(timeRef.current * 2) * 0.5;
        }
        if (leftLeg) leftLeg.rotation.x = Math.sin(timeRef.current * 4) * 0.4;
        if (rightLeg) rightLeg.rotation.x = -Math.sin(timeRef.current * 4) * 0.4;
        if (head) head.rotation.y = Math.sin(timeRef.current * 2) * 0.4 * (1 + bass);
        break;

      case 1: // Arms up wave (high bass)
        if (body) body.position.y = 0.5 + bass * 0.3;
        if (head) head.position.y = 1.5 + bass * 0.3;
        if (leftArm) {
          leftArm.rotation.z = Math.PI / 3 + Math.sin(timeRef.current * 5) * 0.4;
          leftArm.rotation.x = Math.sin(timeRef.current * 4) * 0.8;
        }
        if (rightArm) {
          rightArm.rotation.z = -Math.PI / 3 + Math.cos(timeRef.current * 5) * 0.4;
          rightArm.rotation.x = Math.cos(timeRef.current * 4) * 0.8;
        }
        if (leftLeg) leftLeg.rotation.x = Math.sin(timeRef.current * 6) * 0.6;
        if (rightLeg) rightLeg.rotation.x = -Math.sin(timeRef.current * 6) * 0.6;
        if (head) head.rotation.z = Math.sin(timeRef.current * 3) * 0.3;
        break;

      case 2: // Body wave (mid frequencies)
        const wave = Math.sin(timeRef.current * 5);
        if (body) {
          body.rotation.z = wave * 0.4 * (1 + mid);
          body.position.y = 0.5 + Math.abs(wave) * 0.1;
        }
        if (head) {
          head.rotation.z = wave * 0.5 * (1 + mid);
          head.position.y = 1.5 + Math.abs(wave) * 0.1;
        }
        if (leftArm) {
          // Arms wave outward, never inward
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

      case 3: // Jumping jacks (high frequencies)
        const jump = Math.abs(Math.sin(timeRef.current * 6));
        if (body) body.position.y = 0.5 + jump * 0.5 * (1 + high * 0.5);
        if (head) head.position.y = 1.5 + jump * 0.5 * (1 + high * 0.5);
        if (leftArm) {
          // Arms spread outward during jumps
          leftArm.rotation.z = clamp(jump * Math.PI / 2.5 + high * 0.4, 0, Math.PI / 2);
          leftArm.rotation.y = jump * 0.5;
        }
        if (rightArm) {
          rightArm.rotation.z = clamp(-jump * Math.PI / 2.5 - high * 0.4, -Math.PI / 2, 0);
          rightArm.rotation.y = -jump * 0.5;
        }
        if (leftLeg) {
          leftLeg.rotation.x = Math.sin(timeRef.current * 6) * 0.8;
          leftLeg.rotation.z = -jump * 0.3;
        }
        if (rightLeg) {
          rightLeg.rotation.x = -Math.sin(timeRef.current * 6) * 0.8;
          rightLeg.rotation.z = jump * 0.3;
        }
        if (head) head.rotation.x = Math.sin(timeRef.current * 4) * 0.2;
        break;
    }
  });

  const theme = colorThemes[colorTheme] || colorThemes.rainbow;
  const scale = 2; // Make figure 2x bigger

  return (
    <group ref={groupRef} scale={[scale, scale, scale]}>
      {/* Head */}
      <mesh ref={(el) => (bodyPartsRef.current.head = el)} position={[0, 1.5, 0]}>
        <sphereGeometry args={[0.35, 16, 16]} />
        <meshStandardMaterial color={theme.primary} emissive={theme.primary} emissiveIntensity={0.5} />
      </mesh>

      {/* Body */}
      <mesh ref={(el) => (bodyPartsRef.current.body = el)} position={[0, 0.5, 0]}>
        <boxGeometry args={[0.6, 1.2, 0.35]} />
        <meshStandardMaterial color={theme.secondary} emissive={theme.secondary} emissiveIntensity={0.4} />
      </mesh>

      {/* Left Arm */}
      <group ref={(el) => (bodyPartsRef.current.leftArm = el)} position={[-0.5, 0.9, 0]}>
        <mesh position={[0, -0.35, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.7, 8]} />
          <meshStandardMaterial color={theme.tertiary} emissive={theme.tertiary} emissiveIntensity={0.3} />
        </mesh>
      </group>

      {/* Right Arm */}
      <group ref={(el) => (bodyPartsRef.current.rightArm = el)} position={[0.5, 0.9, 0]}>
        <mesh position={[0, -0.35, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.7, 8]} />
          <meshStandardMaterial color={theme.tertiary} emissive={theme.tertiary} emissiveIntensity={0.3} />
        </mesh>
      </group>

      {/* Left Leg */}
      <group ref={(el) => (bodyPartsRef.current.leftLeg = el)} position={[-0.18, -0.1, 0]}>
        <mesh position={[0, -0.45, 0]}>
          <cylinderGeometry args={[0.14, 0.14, 0.9, 8]} />
          <meshStandardMaterial color={theme.primary} emissive={theme.primary} emissiveIntensity={0.3} />
        </mesh>
      </group>

      {/* Right Leg */}
      <group ref={(el) => (bodyPartsRef.current.rightLeg = el)} position={[0.18, -0.1, 0]}>
        <mesh position={[0, -0.45, 0]}>
          <cylinderGeometry args={[0.14, 0.14, 0.9, 8]} />
          <meshStandardMaterial color={theme.primary} emissive={theme.primary} emissiveIntensity={0.3} />
        </mesh>
      </group>

      {/* Floor circle for effect */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1, 0]}>
        <circleGeometry args={[2.5, 32]} />
        <meshStandardMaterial color="#333" transparent opacity={0.3} />
      </mesh>
    </group>
  );
}
