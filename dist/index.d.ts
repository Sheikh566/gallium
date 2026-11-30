// Gallium — window.Gallium. Types are documentation; every component needs React 18 on the page.
import type { ReactNode, ReactElement, ElementType, ButtonHTMLAttributes, HTMLAttributes, InputHTMLAttributes, CSSProperties } from 'react';

export type Alloy = 'gallium' | 'gilt';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** The label. Two or three words, verb first. */
  children: ReactNode;
  /** "liquid" renders a gallium puddle; "quiet" is a matte text button. Default "liquid". */
  variant?: 'liquid' | 'quiet';
  size?: 'sm' | 'md' | 'lg';
  /** "circle" makes an icon button; give it aria-label. */
  shape?: 'pill' | 'rect' | 'circle';
  alloy?: Alloy;
}

export interface ToggleProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (next: boolean) => void;
  /** Visible label to the right of the groove. Without it, pass aria-label. */
  children?: ReactNode;
  'aria-label'?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
}

export interface SegmentedOption { value: string; label: ReactNode; disabled?: boolean }
export interface SegmentedProps {
  options: Array<string | SegmentedOption>;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  'aria-label': string;
  size?: 'sm' | 'md';
  className?: string;
}

export interface SliderProps {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: ReactNode;
  /** Formats the shown value and aria-valuetext. */
  format?: (value: number) => string;
  disabled?: boolean;
  'aria-label'?: string;
  className?: string;
}

export interface PoolProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
  /** Stray droplets around the rim, 0–6. Default 3. */
  droplets?: number;
  alloy?: Alloy;
  /** Fixes the droplet layout and rim shape. */
  seed?: number;
  as?: ElementType;
}

export interface GlyphProps {
  shape: 'sparkle' | 'twinkle' | 'star' | 'burst' | 'heart' | 'petals' | 'trefoil' | 'chevron' | 'blob' | 'knot' | 'ring' | 'drop';
  /** px, default 64. Use 48 or more. */
  size?: number;
  /** Arms of a star. Default 6. */
  points?: number;
  /** Radians. */
  rotate?: number;
  alloy?: Alloy;
  seed?: number;
  /** Accessible name. Without it the glyph is decorative. */
  label?: string;
  className?: string;
  style?: CSSProperties;
}

export interface BadgeProps {
  tone?: 'neutral' | 'patina' | 'brass' | 'rust';
  children: ReactNode;
  className?: string;
}

export interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: ReactNode;
  hint?: ReactNode;
  /** Replaces the hint; turns the border and note rust. */
  error?: ReactNode;
}

export interface CheckboxProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (next: boolean) => void;
  indeterminate?: boolean;
  /** The label. Without it, pass aria-label. */
  children?: ReactNode;
  'aria-label'?: string;
  disabled?: boolean;
  name?: string;
  value?: string;
  id?: string;
  className?: string;
}

export interface RadioOption { value: string; label: ReactNode; hint?: ReactNode; disabled?: boolean }
export interface RadioGroupProps {
  options: Array<string | RadioOption>;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  'aria-label': string;
  direction?: 'column' | 'row';
  name?: string;
  className?: string;
}

export interface ProgressProps {
  /** 0 to max. Leave out for indeterminate. */
  value?: number;
  max?: number;
  label?: ReactNode;
  format?: (value: number) => string;
  alloy?: Alloy;
  'aria-label'?: string;
  className?: string;
}

export interface SpinnerProps {
  /** px, default 40. */
  size?: number;
  /** Accessible name, default "Loading". */
  label?: string;
  alloy?: Alloy;
  className?: string;
  style?: CSSProperties;
}

export interface ToastProps {
  /** One line, under about 48 characters. */
  children: ReactNode;
  /** Default true. False drains it back to a drop. */
  open?: boolean;
  /** Shows a close button. */
  onDismiss?: () => void;
  /** Called after the drain finishes: unmount here. */
  onClosed?: () => void;
  /** Usually a quiet small Button. */
  action?: ReactNode;
  alloy?: Alloy;
  className?: string;
  style?: CSSProperties;
}

export interface DialogProps {
  open: boolean;
  /** Escape or a backdrop click. Set open to false here. */
  onClose?: () => void;
  onClosed?: () => void;
  title?: ReactNode;
  'aria-label'?: string;
  children?: ReactNode;
  actions?: ReactNode;
  /** "liquid" pours open; "matte" is for longer content. */
  surface?: 'liquid' | 'matte';
  dismissible?: boolean;
  width?: string | number;
  alloy?: Alloy;
  className?: string;
}

export type MenuItem = { label: ReactNode; onSelect?: () => void; hint?: string; disabled?: boolean; tone?: 'rust' } | { separator: true };
export interface MenuProps {
  label: ReactNode;
  items: MenuItem[];
  variant?: 'liquid' | 'quiet';
  size?: 'sm' | 'md' | 'lg';
  align?: 'start' | 'end';
  'aria-label'?: string;
  className?: string;
}

export interface TooltipProps {
  /** Three to five words. */
  content: ReactNode;
  /** Exactly one focusable element. */
  children: ReactNode;
  /** ms before showing. Default 350. */
  delay?: number;
  /** Forces it shown or hidden. Leave out for hover and focus behaviour. */
  open?: boolean;
  className?: string;
}

export declare const Button: (props: ButtonProps) => ReactElement;
export declare const Toggle: (props: ToggleProps) => ReactElement;
export declare const Segmented: (props: SegmentedProps) => ReactElement;
export declare const Slider: (props: SliderProps) => ReactElement;
export declare const Pool: (props: PoolProps) => ReactElement;
export declare const Glyph: (props: GlyphProps) => ReactElement;
export declare const Badge: (props: BadgeProps) => ReactElement;
export declare const TextField: (props: TextFieldProps) => ReactElement;
export declare const Checkbox: (props: CheckboxProps) => ReactElement;
export declare const RadioGroup: (props: RadioGroupProps) => ReactElement;
export declare const Progress: (props: ProgressProps) => ReactElement;
export declare const Spinner: (props: SpinnerProps) => ReactElement;
export declare const Toast: (props: ToastProps) => ReactElement;
export declare const Dialog: (props: DialogProps) => ReactElement;
export declare const Menu: (props: MenuProps) => ReactElement;
export declare const Tooltip: (props: TooltipProps) => ReactElement;
/** Stop (false) or resume (true) the reflected room following the pointer. */
export declare function setRoomTracking(on: boolean): void;
/** True when the WebGL2 renderer is running; false means the flat fallback. */
export declare function supported(): boolean;
/** Re-reads the env-* and ground tokens after a runtime change. */
export declare function refreshTheme(): void;
