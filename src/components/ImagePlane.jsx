import React, { useRef, useState, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';

export default function ImagePlane({ url, position, rotation, geometry }) {
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);

  // Load texture using Drei's useTexture
  const texture = useTexture(url);

  // Configure texture filtering for optimal quality and anti-aliasing
  useMemo(() => {
    if (texture) {
      texture.minFilter = THREE.LinearMipmapLinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.generateMipmaps = true;
    }
  }, [texture]);

  // Calculate aspect ratio to avoid stretching the photo
  const aspect = useMemo(() => {
    if (texture && texture.image) {
      return texture.image.width / texture.image.height;
    }
    return 1.5; // fallback standard aspect ratio
  }, [texture]);

  // Base scale calculation to maintain proper proportions
  const baseScale = useMemo(() => {
    // Base unit is roughly 1.5 on the longest side
    if (aspect > 1) {
      // Landscape: width is 1.5, height is scaled down
      return [1.5, 1.5 / aspect, 1];
    } else {
      // Portrait: height is 1.5, width is scaled down
      return [1.5 * aspect, 1.5, 1];
    }
  }, [aspect]);

  // Animation logic inside useFrame runs on the GPU/requestAnimationFrame level
  useFrame((state) => {
    if (!meshRef.current) return;

    // Hover scale effect: 1.0 normal, 1.18 when hovered
    const targetScale = hovered ? 1.18 : 1.0;
    
    // Smooth lerp scale
    meshRef.current.scale.x = THREE.MathUtils.lerp(meshRef.current.scale.x, targetScale * baseScale[0], 0.1);
    meshRef.current.scale.y = THREE.MathUtils.lerp(meshRef.current.scale.y, targetScale * baseScale[1], 0.1);
    meshRef.current.scale.z = THREE.MathUtils.lerp(meshRef.current.scale.z, targetScale, 0.1);

    // Dynamic micro-animation: gentle organic floating/swaying effect
    const time = state.clock.getElapsedTime();
    const floatOffset = Math.sin(time * 0.5 + position[0] * 0.1 + position[2] * 0.1) * 0.15;
    const rotateOffset = Math.cos(time * 0.3 + position[1] * 0.1) * 0.02;

    // Apply floating to Y position
    meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, position[1] + floatOffset, 0.05);
    
    // Apply extremely subtle swaying to rotation
    meshRef.current.rotation.y = THREE.MathUtils.lerp(meshRef.current.rotation.y, rotation[1] + rotateOffset, 0.05);
  });

  return (
    <mesh
      ref={meshRef}
      position={[position[0], position[1], position[2]]}
      rotation={[rotation[0], rotation[1], rotation[2]]}
      geometry={geometry}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={(e) => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      <meshBasicMaterial 
        map={texture} 
        side={THREE.DoubleSide} 
        transparent={true}
        toneMapped={false}
        alphaTest={0.01}
      />
    </mesh>
  );
}
