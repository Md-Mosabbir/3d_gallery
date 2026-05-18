import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrthographicCamera, OrbitControls, Html, useProgress } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import ImageCloud from './ImageCloud';

// Premium glassmorphic loader overlay shown during image loading
function Loader() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div style={{
        color: '#ffffff',
        fontFamily: '"Outfit", "Inter", system-ui, sans-serif',
        fontSize: '14px',
        letterSpacing: '0.15em',
        textTransform: 'uppercase',
        background: 'rgba(10, 10, 10, 0.85)',
        padding: '16px 32px',
        borderRadius: '40px',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        backdropFilter: 'blur(12px)',
        boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '8px',
        whiteSpace: 'nowrap',
        pointerEvents: 'none',
        userSelect: 'none',
        transition: 'opacity 0.5s ease'
      }}>
        <div style={{ fontWeight: '600' }}>Loading Cloud</div>
        <div style={{ 
          fontSize: '11px', 
          color: 'rgba(255, 255, 255, 0.5)',
          fontWeight: '500' 
        }}>
          {Math.round(progress)}% Loaded
        </div>
      </div>
    </Html>
  );
}

export default function Scene() {
  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden', position: 'relative' }}>
      <Canvas
        gl={{ 
          antialias: true, 
          alpha: false, 
          powerPreference: "high-performance",
          stencil: false,
          depth: true
        }}
        style={{ width: '100%', height: '100%', background: '#0a0a0a' }}
      >
        {/* Dark theme background color */}
        <color attach="background" args={['#0a0a0a']} />
        
        {/* Subtle scene fog so distant image planes naturally fade to black */}
        <fog attach="fog" args={['#0a0a0a', 20, 65]} />

        {/* Orthographic Camera prevents perspective distortion, making the gallery feel clean and flat */}
        <OrthographicCamera
          makeDefault
          zoom={35}
          position={[25, 18, 30]} // Looking down slightly from top-right-front
          near={0.1}
          far={1000}
        />

        {/* OrbitControls let the user pan, zoom, and rotate the cloud of images */}
        <OrbitControls
          enableDamping={true}
          dampingFactor={0.06}
          minZoom={12}
          maxZoom={90}
          enablePan={true}
          enableRotate={true}
        />

        {/* Suspense suspends rendering while useTexture loads the JPGs in the background */}
        <Suspense fallback={<Loader />}>
          <ImageCloud />
        </Suspense>

        {/* Post-processing Bloom gives a soft, subtle glow to the image planes */}
        <EffectComposer disableNormalPass>
          <Bloom
            intensity={0.35}
            luminanceThreshold={0.12}
            luminanceSmoothing={0.9}
            mipmapBlur
          />
        </EffectComposer>
      </Canvas>

      {/* Floating Instructions HUD (Premium, unobtrusive micro-UI) */}
      <div style={{
        position: 'absolute',
        bottom: '24px',
        left: '50%',
        transform: 'translateX(-50%)',
        color: 'rgba(255, 255, 255, 0.4)',
        fontFamily: '"Outfit", "Inter", system-ui, sans-serif',
        fontSize: '11px',
        letterSpacing: '0.2em',
        textTransform: 'uppercase',
        pointerEvents: 'none',
        textAlign: 'center',
        userSelect: 'none',
        display: 'flex',
        flexDirection: 'column',
        gap: '4px'
      }}>
        <div>Drag to Orbit • Scroll to Zoom</div>
        <div style={{ color: 'rgba(255, 255, 255, 0.2)', fontSize: '9px' }}>Hover images to expand</div>
      </div>
    </div>
  );
}
