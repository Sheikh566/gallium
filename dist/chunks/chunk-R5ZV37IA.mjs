"use client";
import {
  useGallium
} from "./chunk-6BJRADJ7.mjs";

// src/components/surfaceAlloy.ts
function useSurfaceAlloy(own, ...surfaces) {
  const fallback = useGallium().alloy;
  const alloy = own || fallback;
  for (const surface of surfaces) surface.alloy = alloy;
  return alloy;
}

export {
  useSurfaceAlloy
};
//# sourceMappingURL=chunk-R5ZV37IA.mjs.map