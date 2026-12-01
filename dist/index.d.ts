import { ReactNode, ButtonHTMLAttributes, CSSProperties, HTMLAttributes, ElementType, InputHTMLAttributes, ReactElement } from 'react';

type Alloy = 'gallium' | 'gilt';
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    /** The label. Two or three words, verb first. */
    children: ReactNode;
    /** "liquid" renders a gallium puddle; "quiet" is a matte text button. Default "liquid". */
    variant?: 'liquid' | 'quiet';
    size?: 'sm' | 'md' | 'lg';
    /** "circle" makes an icon button; give it aria-label. */
    shape?: 'pill' | 'rect' | 'circle';
    alloy?: Alloy;
}
interface ToggleProps {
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
interface SegmentedOption {
    value: string;
    label: ReactNode;
    disabled?: boolean;
}
interface SegmentedProps {
    options: Array<string | SegmentedOption>;
    value?: string;
    defaultValue?: string;
    onChange?: (value: string) => void;
    'aria-label': string;
    size?: 'sm' | 'md';
    className?: string;
}
interface SliderProps {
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
interface PoolProps extends HTMLAttributes<HTMLElement> {
    children: ReactNode;
    /** Stray droplets around the rim, 0–6. Default 3. */
    droplets?: number;
    alloy?: Alloy;
    /** Fixes the droplet layout and rim shape. */
    seed?: number;
    as?: ElementType;
}
interface GlyphProps {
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
interface BadgeProps {
    tone?: 'neutral' | 'patina' | 'brass' | 'rust';
    children: ReactNode;
    className?: string;
}
interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
    label: ReactNode;
    hint?: ReactNode;
    /** Replaces the hint; turns the border and note rust. */
    error?: ReactNode;
}
interface CheckboxProps {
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
interface RadioOption {
    value: string;
    label: ReactNode;
    hint?: ReactNode;
    disabled?: boolean;
}
interface RadioGroupProps {
    options: Array<string | RadioOption>;
    value?: string;
    defaultValue?: string;
    onChange?: (value: string) => void;
    'aria-label': string;
    direction?: 'column' | 'row';
    name?: string;
    className?: string;
}
interface ProgressProps {
    /** 0 to max. Leave out for indeterminate. */
    value?: number;
    max?: number;
    label?: ReactNode;
    format?: (value: number) => string;
    alloy?: Alloy;
    'aria-label'?: string;
    className?: string;
}
interface SpinnerProps {
    /** px, default 40. */
    size?: number;
    /** Accessible name, default "Loading". */
    label?: string;
    alloy?: Alloy;
    className?: string;
    style?: CSSProperties;
}
interface ToastProps {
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
interface DialogProps {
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
type MenuItem = {
    label: ReactNode;
    onSelect?: () => void;
    hint?: string;
    disabled?: boolean;
    tone?: 'rust';
} | {
    separator: true;
};
interface MenuProps {
    label: ReactNode;
    items: MenuItem[];
    variant?: 'liquid' | 'quiet';
    size?: 'sm' | 'md' | 'lg';
    align?: 'start' | 'end';
    'aria-label'?: string;
    className?: string;
}
interface TooltipProps {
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

/** A gallium puddle that spreads under the press, or a matte text button with variant="quiet". */
declare function Button(p: ButtonProps): ReactElement;

/** A switch: a bead rolls along a groove, stretching as it goes. */
declare function Toggle(p: ToggleProps): ReactElement;

/** A radio group drawn as one bead that flows between options. Arrow keys, Home and End skip disabled options. */
declare function Segmented(p: SegmentedProps): ReactElement;

/** A bead trailing a thread of gallium, over a native range input. */
declare function Slider(p: SliderProps): ReactElement;

/** A hero surface: a lumpy-rimmed puddle with stray droplets that lean toward the pointer. */
declare function Pool(p: PoolProps): ReactElement;

/** An inflated chrome shape. Decorative unless it has a label. */
declare function Glyph(p: GlyphProps): ReactElement;

/** A matte status chip with a gallium bead for its dot. */
declare function Badge(p: BadgeProps): ReactElement;

/** A matte text input with a label and an optional hint or error. Typing needs a calm surface, so there is no metal. */
declare function TextField(p: TextFieldProps): ReactElement;

/** A native checkbox under a check mark that pours along its stroke. */
declare function Checkbox(p: CheckboxProps): ReactElement;

/** Native radios in round wells, with one bead that rolls between them. */
declare function RadioGroup(p: RadioGroupProps): ReactElement;

/** A progress bar; leave out value for indeterminate. */
declare function Progress(p: ProgressProps): ReactElement;

/** A loading indicator: three orbiting droplets that merge and pull apart. */
declare function Spinner(p: SpinnerProps): ReactElement;

/** A one-line polite status notice. open={false} drains it, then calls onClosed. */
declare function Toast(p: ToastProps): ReactElement;

/** A native modal <dialog>. The liquid surface pours open from a drop; surface="matte" is for longer content. */
declare function Dialog(p: DialogProps): ReactElement;

/** A menu button. Arrow keys, Home and End skip separators and disabled items; Escape closes and refocuses the trigger. */
declare function Menu(p: MenuProps): ReactElement;

/** Describes exactly one focusable child; shows on hover and focus, hides on Escape. */
declare function Tooltip(p: TooltipProps): ReactElement;

/** True when the WebGL2 renderer is running; false means the flat fallback. */
declare function supported(): boolean;
/** Stop (false) or resume (true) the reflected room following the pointer. */
declare function setRoomTracking(on: boolean): void;
/** Re-reads the env-* and ground tokens after a runtime change. */
declare function refreshTheme(): void;

export { Badge, Button, Checkbox, Dialog, Glyph, Menu, Pool, Progress, RadioGroup, Segmented, Slider, Spinner, TextField, Toast, Toggle, Tooltip, refreshTheme, setRoomTracking, supported };
export type { Alloy, BadgeProps, ButtonProps, CheckboxProps, DialogProps, GlyphProps, MenuItem, MenuProps, PoolProps, ProgressProps, RadioGroupProps, RadioOption, SegmentedOption, SegmentedProps, SliderProps, SpinnerProps, TextFieldProps, ToastProps, ToggleProps, TooltipProps };
