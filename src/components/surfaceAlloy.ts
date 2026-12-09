import { useGallium } from '../provider';
import type { Model } from '../renderer/types';
import type { Alloy } from '../types';

export function useSurfaceAlloy(own: Alloy | undefined, ...surfaces: Model[]): Alloy | undefined {
  const fallback = useGallium().alloy;
  const alloy = own || fallback;
  for (const surface of surfaces) surface.alloy = alloy;
  return alloy;
}
