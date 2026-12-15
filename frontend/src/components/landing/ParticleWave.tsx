import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useTheme, type Theme } from '../../context/ThemeContext';

interface ParticleWaveProps {
  density?: 'low' | 'medium' | 'high';
  className?: string;
}

interface PaletteColors {
  primary: THREE.Color;
  secondary: THREE.Color;
  highlight: THREE.Color;
  accent: THREE.Color;
}

function getThemePalette(theme: Theme): PaletteColors {
  if (theme === 'dark') {
    return {
      primary: new THREE.Color('#C78DFF'),
      secondary: new THREE.Color('#D6B5F5'),
      highlight: new THREE.Color('#FFF8FF'),
      accent: new THREE.Color('#F0A5FF'),
    };
  }
  return {
    primary: new THREE.Color('#9666BE'),
    secondary: new THREE.Color('#B993D9'),
    highlight: new THREE.Color('#E9DCEB'),
    accent: new THREE.Color('#E7C49A'),
  };
}

export function ParticleWave({ density = 'medium', className = '' }: ParticleWaveProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { theme } = useTheme();
  const themeRef = useRef<Theme>(theme);
  const [webglFailed, setWebglFailed] = useState(false);

  // Keep latest theme accessible inside animation loop & trigger colour updates
  const colorUpdateRef = useRef<((nextTheme: Theme) => void) | null>(null);

  useEffect(() => {
    themeRef.current = theme;
    if (colorUpdateRef.current) {
      colorUpdateRef.current(theme);
    }
  }, [theme]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    const cols = isMobile ? 36 : density === 'high' ? 88 : density === 'medium' ? 68 : 48;
    const rows = isMobile ? 22 : density === 'high' ? 48 : density === 'medium' ? 38 : 26;
    const count = cols * rows;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 460;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 4.2, 13.5);
    camera.lookAt(0, 0, 0);

    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const baseXZ = new Float32Array(count * 2);
    const seeds = new Float32Array(count);

    const spanX = 16;
    const spanZ = 9.5;

    let idx = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const u = c / (cols - 1) - 0.5;
        const v = r / (rows - 1) - 0.5;
        const x = u * spanX;
        const z = v * spanZ;

        baseXZ[idx * 2] = x;
        baseXZ[idx * 2 + 1] = z;
        seeds[idx] = ((c * 17 + r * 31) % 100) / 100;

        positions[idx * 3] = x;
        positions[idx * 3 + 1] = 0;
        positions[idx * 3 + 2] = z;

        // Vary particle size for depth and metallic shimmer
        sizes[idx] = 0.08 + seeds[idx] * 0.14;
        idx++;
      }
    }

    const applyColors = (activeTheme: Theme) => {
      const palette = getThemePalette(activeTheme);
      const colorAttr = geometry.getAttribute('color') as THREE.BufferAttribute | undefined;
      const tmp = new THREE.Color();

      for (let i = 0; i < count; i++) {
        const s = seeds[i];
        if (s > 0.92) {
          tmp.copy(palette.accent);
        } else if (s > 0.68) {
          tmp.copy(palette.highlight);
        } else if (s > 0.35) {
          tmp.copy(palette.secondary);
        } else {
          tmp.copy(palette.primary);
        }
        colors[i * 3] = tmp.r;
        colors[i * 3 + 1] = tmp.g;
        colors[i * 3 + 2] = tmp.b;
      }

      if (colorAttr) {
        colorAttr.needsUpdate = true;
      }
    };

    applyColors(themeRef.current);
    colorUpdateRef.current = applyColors;

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

    const material = new THREE.ShaderMaterial({
      uniforms: {
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
        uOpacity: { value: themeRef.current === 'dark' ? 0.92 : 0.86 },
      },
      vertexShader: `
        attribute float aSize;
        varying vec3 vColor;
        varying float vDepth;
        uniform float uPixelRatio;

        void main() {
          vColor = color;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vDepth = clamp((-mvPosition.z - 6.0) / 14.0, 0.0, 1.0);
          gl_PointSize = aSize * uPixelRatio * (310.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vDepth;
        uniform float uOpacity;

        void main() {
          float dist = length(gl_PointCoord - vec2(0.5));
          if (dist > 0.5) discard;
          float glow = smoothstep(0.5, 0.05, dist);
          float alpha = glow * uOpacity * (1.0 - vDepth * 0.35);
          gl_FragColor = vec4(vColor, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      vertexColors: true,
      blending: THREE.NormalBlending,
    });

    const points = new THREE.Points(geometry, material);
    points.rotation.x = -0.18;
    points.rotation.z = 0.08;
    scene.add(points);

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointer.targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 1.4;
      pointer.targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.9;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const updateWave = (elapsed: number) => {
      const posAttr = geometry.getAttribute('position') as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;

      for (let i = 0; i < count; i++) {
        const x = baseXZ[i * 2];
        const z = baseXZ[i * 2 + 1];

        const wave1 = Math.sin(x * 0.42 + elapsed * 0.95) * 0.78;
        const wave2 = Math.cos(z * 0.58 + elapsed * 0.72) * 0.52;
        const ripple = Math.sin((x + z) * 0.32 - elapsed * 1.15) * 0.36;

        arr[i * 3 + 1] = wave1 + wave2 + ripple;
      }

      posAttr.needsUpdate = true;
    };

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 1);
        const h = Math.max(entry.contentRect.height, 1);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const elapsed = clock.getElapsedTime();
      pointer.x += (pointer.targetX - pointer.x) * 0.05;
      pointer.y += (pointer.targetY - pointer.y) * 0.05;

      points.rotation.y = pointer.x * 0.14;
      points.rotation.x = -0.18 + pointer.y * 0.1;

      updateWave(elapsed);
      material.uniforms.uOpacity.value = themeRef.current === 'dark' ? 0.92 : 0.86;
      renderer.render(scene, camera);

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(animate);
      }
    };

    if (prefersReducedMotion) {
      updateWave(1.2);
      renderer.render(scene, camera);
    } else {
      rafId = window.requestAnimationFrame(animate);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      resizeObserver.disconnect();
      colorUpdateRef.current = null;
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [density]);

  if (webglFailed) {
    return (
      <div
        className={`pointer-events-none flex items-center justify-center rounded-3xl bg-gradient-to-br from-[var(--accent-soft)] via-transparent to-[var(--accent-glow)] ${className}`}
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      ref={containerRef}
      className={`pointer-events-none relative h-full w-full overflow-hidden ${className}`}
      aria-hidden="true"
    />
  );
}
