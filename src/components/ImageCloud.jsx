import React, { useMemo } from 'react';
import * as THREE from 'three';
import ImagePlane from './ImagePlane';

// ==========================================
// CONFIGURATION CONSTANTS
// ==========================================
// Total number of images to render in the 3D cloud
const NUM_IMAGES = 120; 

// Scattering volume bounds (X, Y, Z radius of the ellipsoidal cloud)
const CLOUD_BOUNDS = {
  x: 25, // horizontal spread
  y: 18, // vertical spread
  z: 25  // depth spread
};

// List of image filenames available in /public/images/
// We will cycle through these to populate the NUM_IMAGES scattered planes
const UNIQUE_IMAGES_COUNT = 20;
const IMAGE_URLS = Array.from({ length: UNIQUE_IMAGES_COUNT }, (_, i) => `/images/${i + 1}.jpg`);

export default function ImageCloud() {
  // Share a single PlaneGeometry instance among all images to maximize performance
  // Default geometry is 1x1, scale is handled individually per ImagePlane based on aspect ratio
  const sharedGeometry = useMemo(() => new THREE.PlaneGeometry(1, 1), []);

  // Pre-calculate positions, rotations and texture paths for all image planes
  const items = useMemo(() => {
    const data = [];
    
    for (let i = 0; i < NUM_IMAGES; i++) {
      // 1. Ellipsoidal distribution for an organic, cloud-like shape
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos((Math.random() * 2) - 1);
      
      // Pow of random to concentrate slightly more images towards the center
      const r = Math.pow(Math.random(), 0.7); 
      
      const x = CLOUD_BOUNDS.x * r * Math.sin(phi) * Math.cos(theta);
      const y = CLOUD_BOUNDS.y * r * Math.sin(phi) * Math.sin(theta);
      const z = CLOUD_BOUNDS.z * r * Math.cos(phi);

      // 2. Random slight rotation on all three axes (approx. ±12 degrees)
      const rx = (Math.random() - 0.5) * 0.4;
      const ry = (Math.random() - 0.5) * 0.4;
      const rz = (Math.random() - 0.5) * 0.2;

      // 3. Select image by cycling through available list
      const url = IMAGE_URLS[i % IMAGE_URLS.length];

      data.push({
        id: i,
        url,
        position: [x, y, z],
        rotation: [rx, ry, rz]
      });
    }
    
    return data;
  }, []);

  return (
    <group>
      {items.map((item) => (
        <ImagePlane
          key={item.id}
          url={item.url}
          position={item.position}
          rotation={item.rotation}
          geometry={sharedGeometry}
        />
      ))}
    </group>
  );
}
