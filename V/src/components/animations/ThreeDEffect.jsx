import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useSpring } from 'react-spring';
import { useGesture } from '@use-gesture/react';

const ThreeDEffect = ({ children, rotationSpeed = 0.01 }) => {
  const meshRef = useRef();
  const [spring, set] = useSpring(() => ({
    rotation: [0, 0, 0],
    config: { mass: 1, tension: 170, friction: 26 },
  }));

  const bind = useGesture({
    onHover: ({ hovering }) => {
      if (hovering) {
        set({ rotation: [0.2, 0.2, 0] });
      } else {
        set({ rotation: [0, 0, 0] });
      }
    },
    onDrag: ({ movement: [x, y] }) => {
      set({ rotation: [y * 0.01, x * 0.01, 0] });
    },
  });

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += rotationSpeed;
    }
  });

  return (
    <mesh
      ref={meshRef}
      {...spring}
      {...bind()}
      castShadow
      receiveShadow
    >
      {children}
    </mesh>
  );
};

export default ThreeDEffect; 