'use client';

import { useEffect, useState } from 'react';

export type DeviceTier = 'desktop' | 'tablet' | 'mobile';

export interface DeviceCapabilities {
  mounted: boolean;
  tier: DeviceTier;
  webglSupported: boolean;
  reducedMotion: boolean;
  dpr: [number, number];
}

function detectWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { powerPreference: 'default' }) ||
      canvas.getContext('webgl', { powerPreference: 'default' }) ||
      canvas.getContext('experimental-webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

export function useDeviceCapabilities(): DeviceCapabilities {
  const [state, setState] = useState<DeviceCapabilities>({
    mounted: false,
    tier: 'desktop',
    webglSupported: true,
    reducedMotion: false,
    dpr: [1, 1.5],
  });

  useEffect(() => {
    const mediaReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const compute = () => {
      const width = window.innerWidth;
      const tier: DeviceTier = width < 768 ? 'mobile' : width < 1100 ? 'tablet' : 'desktop';
      const dpr: [number, number] =
        tier === 'desktop' ? [1, 1.75] : tier === 'tablet' ? [1, 1.5] : [1, 1.25];
      setState({
        mounted: true,
        tier,
        webglSupported: detectWebGL(),
        reducedMotion: mediaReduced.matches,
        dpr,
      });
    };

    compute();
    window.addEventListener('resize', compute, { passive: true });
    mediaReduced.addEventListener('change', compute);
    return () => {
      window.removeEventListener('resize', compute);
      mediaReduced.removeEventListener('change', compute);
    };
  }, []);

  return state;
}
