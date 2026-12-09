import type { Ripple } from './spring';
import type { Material, Theme } from './theme';

export type Prim = [number, number, number, number, number, number, number, number, number, number, number, number];

export interface Scene {
  prims: Prim[];
  k?: number;
  ripples?: Ripple[];
  wobble?: number;
  seed?: number;
  sag?: number;
  center?: [number, number];
  alpha?: number;
  alloy?: string;
  shadow?: number;
  small?: boolean;
  tint?: number;
  studio?: boolean;
  ceiling?: [number, number];
  /** Marks a thin indicator (a fill, thread or bead) that carries no label and is not small: on a dark ground it gets the lamp small scenes get. */
  indicator?: boolean;
}

export interface Model {
  /** The surface's explicit alloy, from a prop or the provider. A scene's own alloy wins; without either, the scope's --alloy applies. */
  alloy?: string;
  bleed?: number;
  liveFloor?: boolean;
  floorEl?: () => Element | null | undefined;
  step?: (dt: number, now: number) => boolean;
  pending?: () => boolean;
  scene: (w: number, h: number, bleed: number, now: number) => Scene;
  onResize?: () => void;
  wake?: ((refloor?: boolean) => void) | null;
}

export interface Item {
  host: HTMLElement & { __gaItem?: Item };
  canvas: HTMLCanvasElement;
  model: Model;
  visible?: boolean;
  dirty?: boolean;
  behind?: boolean;
  probing?: boolean;
  empty?: boolean;
  floor?: number[] | null;
  ctx?: CanvasRenderingContext2D | null;
  w?: number;
  h?: number;
  roomTracking?: boolean;
  themeEl?: Element | null;
  rot?: [number, number] | null;
  look?: { theme: Theme; material: Material; ceil: number; ground: number[] | null; lamp: [number, number, number] };
}
