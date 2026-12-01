import type { Ripple } from './spring';

/**
 * One signed-distance primitive, 12 numbers: [type, x, y, a, b, c, height, meniscus, rotation, lumps, subtract, round].
 * Types: 0 rounded box, 1 capsule, 2 star, 3 heart, 4 ring, 5 blob, 6 drop, 7 ellipse, 8 vesica, 9 tapered arm.
 * A negative meniscus inflates the surface instead of giving it a flat top.
 */
export type Prim = number[];

/** What a model hands the renderer for one frame. */
export interface Scene {
  prims: Prim[];
  /** Smooth-union radius. Default 8. */
  k?: number;
  ripples?: Ripple[];
  wobble?: number;
  seed?: number;
  sag?: number;
  center?: [number, number];
  alpha?: number;
  alloy?: string;
  shadow?: number;
  /** Small parts reflect a studio floor so their rim stays legible. */
  small?: boolean;
  /** 0 to 1: how much of the real floor colour a small part lets through. */
  tint?: number;
  studio?: boolean;
  /** Ceiling brightness [daylight, night]. */
  ceiling?: [number, number];
}

/** A component's liquid: the renderer calls step() each frame and scene() to draw. */
export interface Model {
  /** CSS px drawn outside the host on every side. Default 20. */
  bleed?: number;
  /** Re-read the floor colour every frame. */
  liveFloor?: boolean;
  floorEl?: () => Element | null | undefined;
  step?: (dt: number, now: number) => boolean;
  /**
   * True while the model has a transition that must finish even off screen (a closing Toast or Dialog). Off-screen
   * surfaces are not drawn, but while this is true they keep stepping, so their close completes.
   */
  pending?: () => boolean;
  scene: (w: number, h: number, bleed: number, now: number) => Scene | null;
  onResize?: () => void;
  /** Set by useMetal while mounted: asks for a redraw (and a fresh floor colour when refloor is true). */
  wake?: ((refloor?: boolean) => void) | null;
}

export interface Item {
  host: HTMLElement & { __gaItem?: Item };
  canvas: HTMLCanvasElement;
  model: Model;
  visible?: boolean;
  dirty?: boolean;
  empty?: boolean;
  floor?: number[] | null;
  ctx?: CanvasRenderingContext2D | null;
}
