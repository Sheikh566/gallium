import * as React from 'react';
import { HTMLAttributes, ReactNode, ButtonHTMLAttributes, ElementType, LabelHTMLAttributes, ReactElement, InputHTMLAttributes, Ref } from 'react';

/** Props for a form control that submits with a native <form>. */
interface FormControlProps {
    /** Submits the value under this name. */
    name?: string;
    /** The id of a <form> elsewhere on the page that this control belongs to. */
    form?: string;
    required?: boolean;
    /** Marks the value as wrong (aria-invalid) and turns the control rust. */
    invalid?: boolean;
}
type Div = Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue' | 'children'>;
type Span = Omit<HTMLAttributes<HTMLSpanElement>, 'onChange' | 'children'>;
/**
 * A metal: one of the seven built-in alloys, or any name your tokens define with --<name>-f0 (plus optional
 * --<name>-finish, --<name>-film, --<name>-flat and --on-<name>). A name with no --<name>-f0 renders as gallium.
 */
type Alloy = 'gallium' | 'gilt' | 'copper' | 'rose' | 'obsidian' | 'bismuth' | 'pearl' | (string & {});
/**
 * Button attributes, plus the link attributes used when href is set (the Button then renders an <a>). Handlers are
 * typed for a <button>; with href they receive the <a>.
 */
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, Pick<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'target' | 'rel' | 'download' | 'hrefLang' | 'referrerPolicy'> {
    /** The label. Two or three words, verb first. */
    children: ReactNode;
    /** "liquid" renders a gallium puddle; "quiet" is a matte text button. Default "liquid". */
    variant?: 'liquid' | 'quiet';
    /** Default "md", or the provider's size. */
    size?: 'sm' | 'md' | 'lg';
    /** "circle" makes an icon button; give it aria-label. */
    shape?: 'pill' | 'rect' | 'circle';
    /** The puddle's alloy. Any built-in alloy, or one your tokens define with --<name>-f0. Default: the provider's alloy, else the scope's --alloy, else gallium. */
    alloy?: Alloy;
    /** Shows that it is working: aria-busy, a pulse in the puddle (or a Spinner), clicks blocked, still focusable. */
    loading?: boolean;
    /** Added to the accessible name while loading. Default the provider's strings.loading ("Loading"). */
    loadingText?: string;
    /** An icon before the label (20px outline, in ink). Decorative: hidden from assistive tech. */
    iconStart?: ReactNode;
    /** An icon after the label. Decorative: hidden from assistive tech. */
    iconEnd?: ReactNode;
    /** Renders an <a> with the same look. disabled then removes the href and sets aria-disabled. */
    href?: string;
}
interface ToggleProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange' | 'value' | 'type' | 'role' | 'defaultChecked' | 'name' | 'form'>, FormControlProps {
    checked?: boolean;
    defaultChecked?: boolean;
    onChange?: (next: boolean) => void;
    /** Visible label to the right of the groove. Without it, pass aria-label. */
    children?: ReactNode;
    /** Submitted under name while on. Default "on". */
    value?: string;
    readOnly?: boolean;
}
interface SegmentedOption {
    value: string;
    label: ReactNode;
    disabled?: boolean;
}
interface SegmentedProps extends Div, FormControlProps {
    options: Array<string | SegmentedOption>;
    value?: string;
    defaultValue?: string;
    onChange?: (value: string) => void;
    'aria-label': string;
    size?: 'sm' | 'md';
    disabled?: boolean;
}
/** A tick under the Slider's groove, with an optional label below it. */
interface SliderMark {
    value: number;
    label?: ReactNode;
}
/**
 * Slider props shared by one-thumb and range sliders. id, aria-label, aria-labelledby, aria-describedby, aria-invalid
 * and required go on the (first) range input; other attributes go on the outer element.
 */
interface SliderBaseProps extends Omit<Div, 'aria-label'>, FormControlProps {
    min?: number;
    max?: number;
    step?: number;
    label?: ReactNode;
    /** Formats the shown value and aria-valuetext. */
    format?: (value: number) => string;
    disabled?: boolean;
    /** The name when there is no visible label (a one-thumb slider) or the group's name (a range). */
    'aria-label'?: string;
    /** Matte ticks along the groove, each with an optional label. */
    marks?: Array<number | SliderMark>;
    /** Values move only to marks: dragging lands on the nearest, arrow keys step to the next. */
    snapToMarks?: boolean;
}
interface SliderSingleProps extends SliderBaseProps {
    value?: number;
    defaultValue?: number;
    onChange?: (value: number) => void;
    /** Called once a change is committed: on release, after a key, or on the input's change event. */
    onChangeEnd?: (value: number) => void;
}
/** A range: two thumbs that cannot cross. A form submits both values under name (read them with getAll). */
interface SliderRangeProps extends SliderBaseProps {
    value?: [number, number];
    defaultValue?: [number, number];
    onChange?: (value: [number, number]) => void;
    onChangeEnd?: (value: [number, number]) => void;
    /** Names of the two thumbs. Default ["Minimum", "Maximum"]. */
    thumbLabels?: [string, string];
}
type SliderProps = SliderSingleProps | SliderRangeProps;
interface PoolProps extends HTMLAttributes<HTMLElement> {
    children: ReactNode;
    /** Stray droplets around the rim, 0–6. Default 3. */
    droplets?: number;
    /** The pool's alloy. Any built-in alloy, or one your tokens define with --<name>-f0. Default: the provider's alloy, else the scope's --alloy, else gallium. */
    alloy?: Alloy;
    /** Fixes the droplet layout and rim shape. */
    seed?: number;
    as?: ElementType;
}
interface GlyphProps extends Span {
    shape: 'sparkle' | 'twinkle' | 'star' | 'burst' | 'heart' | 'petals' | 'trefoil' | 'chevron' | 'blob' | 'knot' | 'ring' | 'drop';
    /** px, default 64. Use 48 or more. */
    size?: number;
    /** Arms of a star. Default 6. */
    points?: number;
    /** Radians. */
    rotate?: number;
    /** The glyph's alloy. Any built-in alloy, or one your tokens define with --<name>-f0. Default: the provider's alloy, else the scope's --alloy, else gallium. */
    alloy?: Alloy;
    seed?: number;
    /** Accessible name. Without it the glyph is decorative. */
    label?: string;
}
interface BadgeProps extends Span {
    tone?: 'neutral' | 'patina' | 'brass' | 'rust';
    children: ReactNode;
}
interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'prefix'> {
    label: ReactNode;
    hint?: ReactNode;
    /** Replaces the hint; turns the border and note rust. */
    error?: ReactNode;
    /** Marks it invalid without a message (error does this too). */
    invalid?: boolean;
    /** Text or an icon inside the field, before the value. */
    prefix?: ReactNode;
    /** Text or an icon inside the field, after the value (a unit, a clear button). */
    suffix?: ReactNode;
}
type TextareaAttrs = React.TextareaHTMLAttributes<HTMLTextAreaElement>;
/** A matte multi-line field. ref and every textarea attribute (rows, name, maxLength...) reach the <textarea>. */
interface TextareaProps extends TextareaAttrs {
    label: ReactNode;
    hint?: ReactNode;
    /** Replaces the hint; turns the border and note rust. */
    error?: ReactNode;
    /** Marks it invalid without a message (error does this too). */
    invalid?: boolean;
    /** Grows with its content, from rows up to maxRows, then scrolls. */
    autoResize?: boolean;
    /** The most rows autoResize grows to. Default 8. */
    maxRows?: number;
    /** Shows the character count, "12/200" with maxLength. */
    showCount?: boolean;
    /** Announced (politely) once the count nears maxLength. Default `${left} characters left`. */
    remainingText?: (left: number) => string;
}
/** A label, hint and error around any single control that has no label of its own. */
interface FieldProps extends Omit<Div, 'id'> {
    label: ReactNode;
    hint?: ReactNode;
    /** Replaces the hint; marks the control invalid. */
    error?: ReactNode;
    /** Marks the control invalid without a message. */
    invalid?: boolean;
    /** Sets required on the control and adds a rust asterisk to the label. */
    required?: boolean;
    /** Exactly one control. It receives id, aria-describedby (merged with its own), aria-invalid and required. */
    children: React.ReactElement;
    /** The control's id. Default the child's own id, or a generated one. */
    id?: string;
}
interface CheckboxProps extends Omit<LabelHTMLAttributes<HTMLLabelElement>, 'onChange' | 'form' | 'defaultChecked'>, FormControlProps {
    checked?: boolean;
    defaultChecked?: boolean;
    onChange?: (next: boolean) => void;
    indeterminate?: boolean;
    /** The label. Without it, pass aria-label. */
    children?: ReactNode;
    disabled?: boolean;
    readOnly?: boolean;
    value?: string;
}
interface RadioOption {
    value: string;
    label: ReactNode;
    hint?: ReactNode;
    disabled?: boolean;
}
interface RadioGroupProps extends Div, FormControlProps {
    options: Array<string | RadioOption>;
    value?: string;
    defaultValue?: string;
    onChange?: (value: string) => void;
    'aria-label': string;
    direction?: 'column' | 'row';
    disabled?: boolean;
}
interface ProgressProps extends Div {
    /** 0 to max. Leave out for indeterminate. */
    value?: number;
    max?: number;
    label?: ReactNode;
    format?: (value: number) => string;
    /** The bar's alloy. Any built-in alloy, or one your tokens define with --<name>-f0. Default: the provider's alloy, else the scope's --alloy, else gallium. */
    alloy?: Alloy;
}
interface SpinnerProps extends Span {
    /** px, default 40. */
    size?: number;
    /** Accessible name, default "Loading" (or the provider's strings.loading). */
    label?: string;
    /** The droplets' alloy. Any built-in alloy, or one your tokens define with --<name>-f0. Default: the provider's alloy, else the scope's --alloy, else gallium. */
    alloy?: Alloy;
}
/** Status of a toast. Success, warning and error show an oxide dot (patina, brass, rust); loading shows a Spinner. */
type ToastTone = 'neutral' | 'success' | 'warning' | 'error' | 'loading';
interface ToastProps extends Div {
    /** One line, under about 48 characters. */
    children: ReactNode;
    /** Default true. False drains it back to a drop. */
    open?: boolean;
    /** Called by the close button and when duration runs out. Set open to false here. */
    onDismiss?: () => void;
    /** Called after the drain finishes: unmount here. */
    onClosed?: () => void;
    /** Usually a quiet small Button. */
    action?: ReactNode;
    /** ms until onDismiss is called. Paused while hovered, focused or the page is hidden. Default none. */
    duration?: number;
    /** Default "neutral". "error" is an assertive alert; the others are polite status messages. */
    tone?: ToastTone;
    /** Show the close button (when onDismiss is set). Default true. */
    dismissible?: boolean;
    /** The puddle's alloy. Any built-in alloy, or one your tokens define with --<name>-f0. Default: the provider's alloy, else the scope's --alloy, else gallium. */
    alloy?: Alloy;
}
/** Options for toast(), toast.success() and the rest. */
interface ToastOptions {
    /** Reuse an id to replace that toast instead of adding one. */
    id?: string;
    tone?: ToastTone;
    /** ms. Default 5000; 8000 for errors; Infinity (stays) for loading. */
    duration?: number;
    /** One action, e.g. { label: "Undo", onClick }. Pressing it also dismisses the toast. */
    action?: {
        label: ReactNode;
        onClick: () => void;
    };
    /** Called once when the toast is dismissed (button, timeout or toast.dismiss). */
    onDismiss?: () => void;
    /** Show the close button. Default true. */
    dismissible?: boolean;
}
interface ToasterProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
    /** Corner or edge of the viewport. Default "bottom-end". */
    placement?: 'bottom-end' | 'bottom-center' | 'bottom-start' | 'top-end' | 'top-center' | 'top-start';
    /** Toasts shown at once; the rest wait their turn. Default 3. */
    max?: number;
    /** px between toasts. Default 12. */
    gap?: number;
    /** The alloy of every toast inside. Any built-in alloy, or one your tokens define with --<name>-f0. Default: the provider's alloy, else the scope's --alloy, else gallium. */
    alloy?: Alloy;
}
/** Content that may close its own modal: a node, or a function that receives close(). */
type ModalSlot = ReactNode | ((close: () => void) => ReactNode);
/** What Dialog and Drawer share: a native modal <dialog>, controlled (open) or uncontrolled (trigger, defaultOpen). */
interface ModalProps extends Omit<HTMLAttributes<HTMLDialogElement>, 'title' | 'children' | 'role' | 'onChange'> {
    /** Controls it. Leave out to let trigger and defaultOpen drive it. */
    open?: boolean;
    /** Uncontrolled starting state. */
    defaultOpen?: boolean;
    /** Called with true when the trigger asks to open, false on Escape, backdrop, close button or close(). */
    onOpenChange?: (open: boolean) => void;
    /** An element (usually a Button) that opens it on click. It gets aria-haspopup, aria-expanded and focus back after close. */
    trigger?: React.ReactElement;
    /** Escape, a backdrop click or close(). A controlled owner sets open to false here (same moment as onOpenChange(false)). */
    onClose?: () => void;
    /** Called after it has fully closed (after the drain or slide). */
    onClosed?: () => void;
    /** The heading, which also names it. Without it, pass aria-label. */
    title?: ReactNode;
    /** One sentence under the title; it describes the modal (aria-describedby). */
    description?: ReactNode;
    children?: ModalSlot;
    /** Buttons at the end. A function receives close(). */
    actions?: ModalSlot;
    /** False stops a backdrop click from closing it. */
    dismissible?: boolean;
    /** The alloy of the liquid surface (Dialog) or the edge thread (Drawer). Any built-in alloy, or one your tokens define with --<name>-f0. Default: the provider's alloy, else the scope's --alloy, else gallium. */
    alloy?: Alloy;
}
interface DialogProps extends ModalProps {
    /** "alertdialog" for urgent confirmations: the backdrop does not dismiss it (unless dismissible is true) and the content describes it. */
    role?: 'dialog' | 'alertdialog';
    /** Surface width: sm 360px, md 420px (default), lg 560px, full fills the viewport inside a safe margin. */
    size?: 'sm' | 'md' | 'lg' | 'full';
    /** "liquid" pours open; "matte" is for longer content. */
    surface?: 'liquid' | 'matte';
    /** CSS width of the surface; overrides size. */
    width?: string | number;
}
interface DrawerProps extends ModalProps {
    /** The edge it slides in from. Logical: "end" is the right in left-to-right text. Default "end". */
    side?: 'end' | 'start' | 'bottom' | 'top';
    /** Width (start, end) or height (top, bottom). Default 400px wide, or as tall as its content. */
    size?: string | number;
}
interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'children'> {
    /** info is neutral; success patina, warning brass, error rust. Default "info". */
    tone?: 'info' | 'success' | 'warning' | 'error';
    /** A few words that say what happened. Pair the colour with a word. */
    title?: ReactNode;
    /** The detail: a sentence or two. */
    children?: ReactNode;
    /** One action, usually a quiet small Button. */
    action?: ReactNode;
    /** Shows a close button. */
    onDismiss?: () => void;
    /** Default: "alert" for error and warning (announced at once), "status" otherwise. */
    role?: string;
}
interface CardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
    title?: ReactNode;
    /** Heading level of the title. Default 3. */
    headingLevel?: 2 | 3 | 4 | 5 | 6;
    description?: ReactNode;
    /** An image or illustration above the text. */
    media?: ReactNode;
    /** Buttons in the footer. They stay clickable when the card is a link. */
    actions?: ReactNode;
    children?: ReactNode;
    /** The root element. Default "section" with a title, else "div". */
    as?: ElementType;
    /** Makes the whole card a link: the title becomes an <a> whose hit area stretches over the card. */
    href?: string;
    /** Hover and press styling for a clickable card (implied by href). */
    interactive?: boolean;
    /** One small decorative gallium drop in the top corner. Keep it for the card that matters. */
    accent?: boolean;
    /** The accent drop's alloy. Any built-in alloy, or one your tokens define with --<name>-f0. Default: the provider's alloy, else the scope's --alloy, else gallium. */
    alloy?: Alloy;
}
interface MenuRowBase {
    label: ReactNode;
    /** An outline icon before the label (20px, in ink). */
    icon?: ReactNode;
    /** A shortcut, shown in mono after the label. */
    hint?: string;
    disabled?: boolean;
    /** "rust" marks a destructive action. */
    tone?: 'rust';
    onSelect?: () => void;
    /** Close the menu after choosing. Default true for actions, false for checkbox and radio items. */
    closeOnSelect?: boolean;
    /** Text matched by typeahead when label is not a string. */
    textValue?: string;
}
/** An action: role menuitem. */
interface MenuAction extends MenuRowBase {
    type?: 'action';
}
/** A checkbox (menuitemcheckbox) or radio (menuitemradio) item. Controlled: pass checked and update it in onCheckedChange. */
interface MenuCheckItem extends MenuRowBase {
    type: 'checkbox' | 'radio';
    checked?: boolean;
    /** Checkbox: called with the new state. Radio: called with true when an unchecked item is chosen. */
    onCheckedChange?: (next: boolean) => void;
}
/** An action, a checkable item, a separator, or a group label (non-interactive; names the items after it up to the next label or separator). */
type MenuItem = MenuAction | MenuCheckItem | {
    separator: true;
} | {
    group: ReactNode;
};
interface MenuProps extends Div {
    /** The default trigger Button's content. Optional when trigger is given (then aria-label names the menu). */
    label?: ReactNode;
    /** Your own trigger element (an icon Button, say), used instead of the default Button. It receives the ARIA and handlers; its own onClick and onKeyDown still run. */
    trigger?: ReactElement;
    items: MenuItem[];
    /** The default trigger's variant. Default "liquid". */
    variant?: 'liquid' | 'quiet';
    size?: 'sm' | 'md' | 'lg';
    /** Which side of the trigger the panel opens on. It flips when there is no room. Default "bottom". */
    side?: 'bottom' | 'top' | 'left' | 'right';
    /** Aligns the panel with the trigger's start or end edge. Default "start". */
    align?: 'start' | 'end';
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** The bead's alloy. Any built-in alloy, or one your tokens define with --<name>-f0. Default: the provider's alloy, else the scope's --alloy, else gallium. */
    alloy?: Alloy;
    /**
     * Renders the content of an item row (actions and checkable items) in place of the default check, icon, label and
     * hint. The row element keeps its role, keyboard handling and bead. Set textValue on items whose output is not plain
     * text, so typeahead can match them.
     */
    renderItem?: (item: MenuAction | MenuCheckItem, state: {
        active: boolean;
        checked: boolean;
    }) => ReactNode;
}
interface SelectOption {
    value: string;
    label: ReactNode;
    disabled?: boolean;
    /** Secondary text after the label. */
    hint?: ReactNode;
    /** Text matched by typeahead when label is not a string. */
    textValue?: string;
}
/** A select-only combobox: a field-like button that opens a listbox. ref reaches the button; other attributes go on the outer element. */
interface SelectProps extends Omit<Div, 'placeholder'>, FormControlProps {
    options: Array<string | SelectOption>;
    value?: string;
    defaultValue?: string;
    onChange?: (value: string) => void;
    label: ReactNode;
    hint?: ReactNode;
    /** Replaces the hint; turns the border and note rust. */
    error?: ReactNode;
    /** Shown while nothing is selected. */
    placeholder?: ReactNode;
    disabled?: boolean;
    size?: 'sm' | 'md';
    /** Which side the list opens on. It flips when there is no room. Default "bottom". */
    side?: 'bottom' | 'top';
    /** The bead's alloy. Any built-in alloy, or one your tokens define with --<name>-f0. Default: the provider's alloy, else the scope's --alloy, else gallium. */
    alloy?: Alloy;
    /**
     * Renders the content of an option row in place of the default label, hint and check mark (two-line options,
     * avatars, badges). The row keeps its role, selection state and bead. Set textValue on options whose output is not
     * plain text, so typeahead can match them.
     */
    renderOption?: (option: SelectOption, state: {
        selected: boolean;
        active: boolean;
    }) => ReactNode;
}
/** Other attributes go on the wrapper <span>, which ref reaches. */
interface TooltipProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'content' | 'children'> {
    /** Three to five words. */
    content: ReactNode;
    /** Exactly one focusable element. */
    children: ReactNode;
    /** ms of hover before showing. Default 350. Keyboard focus shows it at once, and so does hover within 500 ms of another tooltip closing. */
    delay?: number;
    /** ms before hiding after the pointer leaves. Default 0. */
    closeDelay?: number;
    /** Controls whether it shows. Leave out for hover and focus behaviour; pair with onOpenChange to follow it. */
    open?: boolean;
    /** Called when hover, focus, a press, blur or Escape asks to show or hide it. */
    onOpenChange?: (open: boolean) => void;
    /** Never shows, and the anchor loses the description. */
    disabled?: boolean;
    /** Preferred side of the anchor. Default "top". It flips when there is no room. */
    side?: 'top' | 'right' | 'bottom' | 'left';
    /** Alignment along that side. Default "center". */
    align?: 'start' | 'center' | 'end';
}
/** Other attributes go on the panel (role="dialog"), which ref reaches. */
interface PopoverProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'children' | 'onChange' | 'defaultValue'> {
    /** One focusable element, usually a Button. It gets aria-haspopup, aria-expanded and aria-controls, and toggles the panel; its own onClick and ref still work. */
    trigger: React.ReactElement;
    /** The panel content: a short form, a filter, details. */
    children?: ReactNode;
    /** A heading that names the panel. Without it, pass aria-label. */
    title?: ReactNode;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** Preferred side of the trigger. Default "bottom". It flips when there is no room. */
    side?: 'top' | 'right' | 'bottom' | 'left';
    /** Alignment along that side. Default "center". */
    align?: 'start' | 'center' | 'end';
    /** px between trigger and panel. Default 16 (room for the bead). */
    gap?: number;
    /** Shows a close button (named by the provider's strings.close). Default false. */
    showClose?: boolean;
    /** The bead's alloy. Any built-in alloy, or one your tokens define with --<name>-f0. Default: the provider's alloy, else the scope's --alloy, else gallium. */
    alloy?: Alloy;
}
interface TabItem {
    value: string;
    /** The tab's label. Two or three words. */
    label: ReactNode;
    /** The panel shown while this tab is selected. */
    content: ReactNode;
    disabled?: boolean;
}
interface ScrollAreaProps extends Div {
    children?: ReactNode;
    /**
     * When the bars show. "hover" (default): while the pointer is over the area, while it scrolls, while it is dragged
     * and while focus is inside. "scroll": while it scrolls or is dragged. "auto": whenever the content overflows.
     * "always": always, with a full-length thumb when nothing overflows.
     */
    type?: 'hover' | 'scroll' | 'auto' | 'always';
    /** Which bars to draw, and which way the area scrolls. Default "vertical". */
    scrollbars?: 'vertical' | 'horizontal' | 'both';
    /** ms the bars stay after scrolling or hovering ends. Default 600. */
    hideDelay?: number;
    /** The scrolling element, for scrollTo() and the scroll position. ref reaches the outer element. */
    viewportRef?: Ref<HTMLDivElement>;
    /** The bars' alloy. Any built-in alloy, or one your tokens define with --<name>-f0. Default: the provider's alloy, else the scope's --alloy, else gallium. */
    alloy?: Alloy;
    /** Names the scrolling area. With it (or aria-labelledby) the viewport becomes a region landmark. */
    'aria-label'?: string;
}
interface TabsProps extends Div {
    tabs: TabItem[];
    value?: string;
    /** Default: the first enabled tab. */
    defaultValue?: string;
    onChange?: (value: string) => void;
    /** "auto" (default): arrow keys select as they move. "manual": arrows move focus, Enter or Space selects. */
    activation?: 'auto' | 'manual';
    /** Names the tab list. */
    'aria-label'?: string;
    /** The id of a visible heading that names the tab list (instead of aria-label). */
    'aria-labelledby'?: string;
    size?: 'sm' | 'md';
    /** Keep every panel's content mounted (hidden) instead of rendering only the selected one. Default false. */
    keepMounted?: boolean;
    /** The thread's alloy. Any built-in alloy, or one your tokens define with --<name>-f0. Default: the provider's alloy, else the scope's --alloy, else gallium. */
    alloy?: Alloy;
}
interface ToggleGroupOption {
    value: string;
    label: ReactNode;
    disabled?: boolean;
    'aria-label'?: string;
}
interface ToggleGroupProps extends Div, Pick<FormControlProps, 'name' | 'form'> {
    options: Array<string | ToggleGroupOption>;
    /** "multiple" (default): any number pressed. "single": at most one; pressing it again releases it. */
    type?: 'multiple' | 'single';
    /** The pressed values. With type "single", an array of zero or one. */
    value?: string[];
    defaultValue?: string[];
    onChange?: (values: string[]) => void;
    'aria-label': string;
    size?: 'sm' | 'md';
    disabled?: boolean;
    /** The alloy of the pressed puddles. Any built-in alloy, or one your tokens define with --<name>-f0. Default: the provider's alloy, else the scope's --alloy, else gallium. */
    alloy?: Alloy;
}
interface AccordionItem {
    value: string;
    /** The header text. */
    title: ReactNode;
    content: ReactNode;
    disabled?: boolean;
}
interface AccordionProps extends Div {
    items: AccordionItem[];
    /** "single" (default): opening one closes the other. "multiple": each opens on its own. */
    type?: 'single' | 'multiple';
    /** With type "single": whether the open item can be closed again. Default true. */
    collapsible?: boolean;
    /** The open values. */
    value?: string[];
    defaultValue?: string[];
    onChange?: (values: string[]) => void;
    /** The heading level wrapping each header button. Default 3. */
    headingLevel?: 2 | 3 | 4 | 5 | 6;
    /** The beads' alloy. Any built-in alloy, or one your tokens define with --<name>-f0. Default: the provider's alloy, else the scope's --alloy, else gallium. */
    alloy?: Alloy;
}
/** ref and other input attributes (placeholder, autoFocus, readOnly, disabled, onBlur...) reach the <input>; className and style go on the field. */
interface NumberInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'onChange' | 'type' | 'min' | 'max' | 'step' | 'prefix' | 'size' | 'name' | 'form' | 'required' | 'inputMode' | 'role'>, FormControlProps {
    label: ReactNode;
    hint?: ReactNode;
    /** Replaces the hint; turns the border and note rust. */
    error?: ReactNode;
    /** null means empty. */
    value?: number | null;
    defaultValue?: number | null;
    /** Called when a value is committed: on blur, Enter, an arrow or page key, Home, End or a button. */
    onChange?: (value: number | null) => void;
    min?: number;
    max?: number;
    /** Arrow keys and the buttons. Default 1. */
    step?: number;
    /** Page Up and Page Down. Default 10 × step. */
    largeStep?: number;
    /** How the committed value is shown (Intl.NumberFormat options: unit, currency, percent, fraction digits). */
    format?: Intl.NumberFormatOptions;
    /** BCP 47 locale for formatting and parsing. Default: the browser's. */
    locale?: string;
    /** The + button's accessible name. Default "Increase". */
    incrementLabel?: string;
    /** The − button's accessible name. Default "Decrease". */
    decrementLabel?: string;
    /** The validation message while the text holds no valid number ("abc", "12e3"). Default the provider's strings.invalidNumber, "Enter a valid number". */
    invalidMessage?: string;
}
interface SkeletonProps extends Div {
    /** "text" (default) draws lines; "rect" a block; "circle" a disc. */
    variant?: 'text' | 'rect' | 'circle';
    /** px or any CSS length. A circle uses width (or height) for both. */
    width?: number | string;
    /** px or any CSS length. For text, the height of each line. */
    height?: number | string;
    /** Lines of text. Default 1; the last of several is shorter. */
    lines?: number;
    /** A slow matte shimmer. Default true; always off under reduced motion. */
    animate?: boolean;
}
type AvatarStatus = 'online' | 'away' | 'busy' | 'offline';
interface AvatarProps extends Span {
    src?: string;
    /** Names the person ("Ada Lovelace"). Pass "" when a name is already next to the avatar. */
    alt: string;
    /** Initials come from this (or from alt) when there is no image or it fails to load. */
    name?: string;
    /** px, or "sm" (28), "md" (40, default, or the provider's size), "lg" (56). */
    size?: number | 'sm' | 'md' | 'lg';
    shape?: 'circle' | 'rounded';
    /** A small gallium status bead, with a visually hidden word for assistive technology. */
    status?: AvatarStatus;
    /** The hidden word for the status. Default "Online", "Away", "Busy" or "Offline". */
    statusLabel?: string;
    /** Extra attributes for the <img> (loading, referrerPolicy, srcSet...). */
    imgProps?: React.ImgHTMLAttributes<HTMLImageElement>;
}
interface BreadcrumbItem {
    label: ReactNode;
    /** Renders a link. Without href, onClick renders a button. */
    href?: string;
    onClick?: (e: React.MouseEvent<HTMLElement>) => void;
}
interface BreadcrumbsProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
    /** From the root to the current page; the last item is the current page and is not a link. */
    items: BreadcrumbItem[];
    /** Above this many items, the middle collapses into an ellipsis button. Minimum 2. */
    maxItems?: number;
    /** The ellipsis button's accessible name. Default "Show N more levels". */
    expandLabel?: string;
    /** Names the landmark. Default "Breadcrumb". */
    'aria-label'?: string;
}
interface NavListItem {
    /** Matched against the NavList's value. Default: href. */
    value?: string;
    label: ReactNode;
    /** Renders a link. Without href, an item with onClick renders a button. */
    href?: string;
    /** A 20px outline icon, drawn in ink on matte. */
    icon?: ReactNode;
    /** A number or short text after the label, such as unread items. */
    count?: number | string;
    /** Read after the count by screen readers: "active" makes "13 active". */
    countLabel?: string;
    disabled?: boolean;
    onClick?: (e: React.MouseEvent<HTMLElement>) => void;
}
/** What renderLink receives for an item with an href. Spread it all onto your router's link. */
interface NavListLinkProps {
    href: string;
    className: string;
    'aria-current'?: 'page';
    'data-state': 'active' | 'inactive';
    onClick?: (e: React.MouseEvent<HTMLElement>) => void;
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => void;
    onPointerEnter: (e: React.PointerEvent<HTMLElement>) => void;
    onPointerLeave: (e: React.PointerEvent<HTMLElement>) => void;
    children: ReactNode;
}
interface NavListProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
    /** The destinations, in order. Flat: no nesting. */
    items: NavListItem[];
    /** The value of the current page's item. An item matches by value, else by href. No match: no item is current. */
    value?: string;
    /** "vertical" (default) for a sidebar or drawer; "horizontal" for a row of links or a tab bar. */
    orientation?: 'vertical' | 'horizontal';
    /** Horizontal only: "inline" (default) puts the icon beside the label; "stacked" puts it above, as equal-width tabs. */
    layout?: 'inline' | 'stacked';
    /** Names the navigation landmark, such as "Main". */
    'aria-label': string;
    /** Renders an item's link with your router's link component, for example
     *  `(item, props) => <Link to={props.href} {...props} />`. Default: a plain <a>. */
    renderLink?: (item: NavListItem, props: NavListLinkProps) => ReactElement;
    /** The bead's alloy. Any built-in alloy, or one your tokens define with --<name>-f0. Default: the provider's alloy, else the scope's --alloy, else gallium. */
    alloy?: Alloy;
}
interface PaginationProps extends Omit<HTMLAttributes<HTMLElement>, 'onChange' | 'children'> {
    /** The current page, from 1. */
    page?: number;
    defaultPage?: number;
    onChange?: (page: number) => void;
    /** Total pages. */
    count: number;
    /** Pages shown either side of the current one. Default 1. */
    siblings?: number;
    /** Pages always shown at each end. Default 1. */
    boundaries?: number;
    /** Renders links instead of buttons: returns the URL of a page. */
    href?: (page: number) => string;
    /** Default "Previous page". */
    previousLabel?: string;
    /** Default "Next page". */
    nextLabel?: string;
    /** Each page's accessible name. Default "Page N". */
    pageLabel?: (page: number) => string;
    /** Names the landmark. Default "Pagination". */
    'aria-label'?: string;
    /** The bead's alloy. Any built-in alloy, or one your tokens define with --<name>-f0. Default: the provider's alloy, else the scope's --alloy, else gallium. */
    alloy?: Alloy;
}
interface StepperStep {
    label: ReactNode;
    description?: ReactNode;
}
interface StepperProps extends Div {
    steps: StepperStep[];
    /** The current step, from 0. steps.length marks every step complete. */
    current: number;
    orientation?: 'horizontal' | 'vertical';
    /** Makes completed steps buttons that go back to them. */
    onStepClick?: (index: number) => void;
    /** Read after a completed step's label. Default "completed". */
    completedLabel?: string;
    /** The alloy of the thread and bead. Any built-in alloy, or one your tokens define with --<name>-f0. Default: the provider's alloy, else the scope's --alloy, else gallium. */
    alloy?: Alloy;
}
/** Recent frames in which the renderer did work, from Gallium.diagnostics(). */
interface GalliumFrameStats {
    /** How many recent active frames these figures cover (up to 120). */
    frames: number;
    /** Main-thread time Gallium spent per frame on springs, drawing and copying, in ms. GPU time is not included. */
    workMs: {
        mean: number;
        p95: number;
        worst: number;
    };
    /** Time between consecutive active frames, in ms: about 16.7 at 60 Hz. Null until two frames ran back to back. */
    intervalMs: {
        median: number;
        p95: number;
        worst: number;
    } | null;
    /** The most surfaces drawn in one of these frames. */
    mostSurfaces: number;
}
/** What Gallium.diagnostics() returns: the renderer's state for bug and performance reports. */
interface GalliumDiagnostics {
    /** True when the WebGL2 renderer is running, as supported() reports. */
    metal: boolean;
    /** Why the metal is off: no DOM (server), no WebGL2, a shader that failed to compile or link, a lost context, or another error. Null while it runs. */
    off: 'no-dom' | 'no-webgl2' | 'shader' | 'context-lost' | 'error' | null;
    /** The shader compiler's message when off is "shader", cut to 400 characters. */
    shaderLog: string | null;
    /** True when the browser cannot copy the WebGL canvas to a 2D canvas, so every frame is read back pixel by pixel. That path is much slower. */
    readsBack: boolean;
    /** True when WebGL2 runs on a software renderer rather than a GPU. Null when unknown or the metal is off. */
    software: boolean | null;
    /** The GPU name the browser reports for Gallium's own context. Some browsers mask it. */
    gpu: string | null;
    /** The largest texture the GPU accepts, in pixels. */
    maxTextureSize: number | null;
    /** How many times the WebGL context was lost since the page loaded. */
    contextLosses: number;
    /** Metal surfaces mounted, and how many of them are on screen. */
    surfaces: number;
    visibleSurfaces: number;
    /** The size of the shared canvas every surface is drawn into, in device pixels. */
    atlas: {
        width: number;
        height: number;
    } | null;
    /** Recent frames in which Gallium did work. Null before the first one. */
    frames: GalliumFrameStats | null;
}

type El = HTMLButtonElement | HTMLAnchorElement;
/**
 * A gallium puddle that spreads under the press, or a matte text button with variant="quiet". With href it renders an
 * <a> with the same look. ref reaches the <button> (or <a>); other attributes and handlers go on it too.
 */
declare const Button: React.ForwardRefExoticComponent<ButtonProps & React.RefAttributes<El>>;

/** A switch: a bead rolls along a groove, stretching as it goes. With name, it submits value (default "on") while on. */
declare const Toggle: React.ForwardRefExoticComponent<ToggleProps & React.RefAttributes<HTMLButtonElement>>;

/** A radio group drawn as one bead that flows between options. Arrow keys, Home and End skip disabled options. */
declare const Segmented: React.ForwardRefExoticComponent<SegmentedProps & React.RefAttributes<HTMLDivElement>>;

type SliderComponent = {
    (p: SliderSingleProps & React.RefAttributes<HTMLInputElement>): ReactElement | null;
    (p: SliderRangeProps & React.RefAttributes<HTMLInputElement>): ReactElement | null;
    displayName?: string;
};
/**
 * A bead trailing a thread of gallium, over a native range input; with a [low, high] value, two beads joined by a
 * thread, over two inputs. ref reaches the (first) input.
 */
declare const Slider: SliderComponent;

/** A hero surface: a lumpy-rimmed puddle with stray droplets that lean toward the pointer. */
declare const Pool: React.ForwardRefExoticComponent<PoolProps & React.RefAttributes<HTMLElement>>;

/** An inflated chrome shape. Decorative unless it has a label. */
declare const Glyph: React.ForwardRefExoticComponent<GlyphProps & React.RefAttributes<HTMLSpanElement>>;

/** A matte status chip with a gallium bead for its dot. */
declare const Badge: React.ForwardRefExoticComponent<BadgeProps & React.RefAttributes<HTMLSpanElement>>;

/**
 * A matte text input with a label and an optional hint or error. Typing needs a calm surface, so there is no metal.
 * ref and every input attribute (type, name, required, readOnly, autoComplete...) reach the <input>.
 */
declare const TextField: React.ForwardRefExoticComponent<TextFieldProps & React.RefAttributes<HTMLInputElement>>;

/** A native checkbox under a check mark that pours along its stroke. */
declare const Checkbox: React.ForwardRefExoticComponent<CheckboxProps & React.RefAttributes<HTMLInputElement>>;

/** Native radios in round wells, with one bead that rolls between them. */
declare const RadioGroup: React.ForwardRefExoticComponent<RadioGroupProps & React.RefAttributes<HTMLDivElement>>;

/** A progress bar; leave out value for indeterminate. */
declare const Progress: React.ForwardRefExoticComponent<ProgressProps & React.RefAttributes<HTMLDivElement>>;

/** A loading indicator: three orbiting droplets that merge and pull apart. */
declare const Spinner: React.ForwardRefExoticComponent<SpinnerProps & React.RefAttributes<HTMLSpanElement>>;

/** A one-line status notice. open={false} drains it, then calls onClosed. Errors are assertive alerts. */
declare const Toast: React.ForwardRefExoticComponent<ToastProps & React.RefAttributes<HTMLDivElement>>;

/**
 * A native modal <dialog>. The liquid surface pours open from a drop; surface="matte" is for longer content.
 * Controlled with open, or uncontrolled with trigger and defaultOpen. ref reaches the <dialog>.
 */
declare const Dialog: React.ForwardRefExoticComponent<DialogProps & React.RefAttributes<HTMLDialogElement>>;

/**
 * A menu button. Arrow keys, Home and End skip separators, group labels and disabled items; typing jumps to an item;
 * Escape closes and refocuses the trigger. ref and other attributes reach the outer element.
 */
declare const Menu: React.ForwardRefExoticComponent<MenuProps & React.RefAttributes<HTMLDivElement>>;

/** Describes exactly one focusable child; shows on hover and keyboard focus, hides on leave, blur, a press or Escape. */
declare const Tooltip: React.ForwardRefExoticComponent<TooltipProps & React.RefAttributes<HTMLSpanElement>>;

/** A non-modal dialog anchored to its trigger. Escape, a press outside or Tab out closes it. */
declare const Popover: React.ForwardRefExoticComponent<PopoverProps & React.RefAttributes<HTMLDivElement>>;

/**
 * A select-only combobox (WAI-ARIA APG): a matte field-like button that opens a matte list, with one gallium bead under
 * the active option. Focus stays on the button; aria-activedescendant points at the active option. Typing selects
 * directly while closed, like a native select. ref reaches the button; other attributes go on the outer element.
 *
 * Forms: a visually hidden native <select> (aria-hidden, tabIndex -1) carries the value, so name/form submit it,
 * required blocks submission through the browser's own validation, autofill can set it, and when the
 * browser focuses it to report a missing value, focus moves on to the button.
 */
declare const Select: React.ForwardRefExoticComponent<SelectProps & React.RefAttributes<HTMLButtonElement>>;

type ToastUpdate = ToastOptions & {
    message?: ReactNode;
};
type Shout = (message: ReactNode, opts?: Omit<ToastOptions, 'tone'>) => string;
type Msg<T> = ReactNode | ((value: T) => ReactNode);
interface ToastFn {
    (message: ReactNode, opts?: ToastOptions): string;
    success: Shout;
    error: Shout;
    warning: Shout;
    loading: Shout;
    /** Changes a toast in place: message, tone, duration, action. */
    update: (id: string, opts: ToastUpdate) => void;
    /** Drains one toast, or every toast when id is left out. */
    dismiss: (id?: string) => void;
    /** Shows loading, then morphs the same toast into success or error. Returns the promise. */
    promise: <T>(promise: Promise<T>, msgs: {
        loading: ReactNode;
        success: Msg<T>;
        error: Msg<any>;
    }, opts?: Omit<ToastOptions, 'tone'>) => Promise<T>;
}
/** Shows a toast in the app's <Toaster> and returns its id. */
declare const toast: ToastFn;

/**
 * The fixed region that shows the toasts queued with toast(). Mount one per app, near the root. Up to max toasts show
 * at once, newest nearest the edge; the rest wait and appear as earlier ones drain away.
 *
 * While a modal Dialog or Drawer is open, the region renders inside that <dialog> (through a portal): showModal() makes
 * everything outside it inert, so a toast's action and dismiss buttons would not take clicks or focus otherwise.
 */
declare const Toaster: React.ForwardRefExoticComponent<ToasterProps & React.RefAttributes<HTMLElement>>;

/** Tabs: a tab list over one visible panel (WAI-ARIA Tabs pattern). Arrow keys, Home and End skip disabled tabs and wrap. */
declare const Tabs: React.ForwardRefExoticComponent<TabsProps & React.RefAttributes<HTMLDivElement>>;

/**
 * A scrolling area with Gallium bars over native scrolling: the wheel, touch, keys and scroll snapping stay the
 * browser's. The native bar is hidden; each Gallium bar is a bead that follows the scroll and can be dragged.
 */
declare const ScrollArea: React.ForwardRefExoticComponent<ScrollAreaProps & React.RefAttributes<HTMLDivElement>>;

/** A row of toggle buttons (aria-pressed): several pressed at once, or at most one with type "single". */
declare const ToggleGroup: React.ForwardRefExoticComponent<ToggleGroupProps & React.RefAttributes<HTMLDivElement>>;

/** Accordion: stacked headers that show and hide their sections (WAI-ARIA Accordion pattern). */
declare const Accordion: React.ForwardRefExoticComponent<AccordionProps & React.RefAttributes<HTMLDivElement>>;

/** A modal panel that slides in from an edge. Controlled with open, or uncontrolled with trigger and defaultOpen. */
declare const Drawer: React.ForwardRefExoticComponent<DrawerProps & React.RefAttributes<HTMLDialogElement>>;

/** An inline status message on a matte (or oxide-wash) panel, with a gallium bead for its status dot. ref reaches the root. */
declare const Alert: React.ForwardRefExoticComponent<AlertProps & React.RefAttributes<HTMLDivElement>>;

/**
 * A matte container: optional media, a title, a description, content and a footer of actions. With href the title is a
 * link whose hit area stretches over the whole card, while buttons in actions stay separately clickable.
 * ref reaches the root element.
 */
declare const Card: React.ForwardRefExoticComponent<CardProps & React.RefAttributes<HTMLElement>>;

/**
 * A matte multi-line field with a label and an optional hint, error and character count. Like TextField, it has no
 * metal. ref and every textarea attribute (rows, name, maxLength, required, readOnly...) reach the <textarea>.
 */
declare const Textarea: React.ForwardRefExoticComponent<TextareaProps & React.RefAttributes<HTMLTextAreaElement>>;

/**
 * A label, hint and error around one control that has no label of its own: a native input or select, a Toggle, a
 * Slider, a Segmented. It clones the child with id, aria-describedby (merged with the child's own), aria-invalid and
 * required. ref reaches the wrapper; other attributes go on it too.
 */
declare const Field: React.ForwardRefExoticComponent<FieldProps & React.RefAttributes<HTMLDivElement>>;

/**
 * A matte number field following the spinbutton pattern: arrow keys step, Page Up and Page Down take a large step,
 * Home and End jump to min and max. Text is formatted with Intl.NumberFormat when it is committed (blur, Enter or a
 * step), and typed text is parsed leniently. ref and other input attributes reach the <input>.
 */
declare const NumberInput: React.ForwardRefExoticComponent<NumberInputProps & React.RefAttributes<HTMLInputElement>>;

/**
 * A matte loading placeholder. It is hidden from assistive technology: set aria-busy on the region that is loading.
 * Never metal: a page of metal placeholders would make metal the rule instead of the exception.
 */
declare const Skeleton: React.ForwardRefExoticComponent<SkeletonProps & React.RefAttributes<HTMLDivElement>>;

/** A matte portrait: the image, or initials when there is none or it fails to load. An optional status bead. */
declare const Avatar: React.ForwardRefExoticComponent<AvatarProps & React.RefAttributes<HTMLSpanElement>>;

/**
 * A matte trail of links to the current page, following the breadcrumb pattern: a navigation landmark around an ordered
 * list, the last item marked aria-current="page". With maxItems, the middle collapses into a button that expands it.
 */
declare const Breadcrumbs: React.ForwardRefExoticComponent<BreadcrumbsProps & React.RefAttributes<HTMLElement>>;

/**
 * NavList: a navigation landmark around a list of links, for a sidebar, a drawer or a tab bar. The current page's item
 * gets aria-current="page". Links keep their native behaviour (Tab order, open in a new tab); there is no roving focus.
 */
declare const NavList: React.ForwardRefExoticComponent<NavListProps & React.RefAttributes<HTMLElement>>;

/** Page navigation: previous and next, page numbers with ellipses, and a bead under the current page. */
declare const Pagination: React.ForwardRefExoticComponent<PaginationProps & React.RefAttributes<HTMLElement>>;

/** Progress through a known sequence of steps. With onStepClick, completed steps become buttons. */
declare const Stepper: React.ForwardRefExoticComponent<StepperProps & React.RefAttributes<HTMLDivElement>>;

type DataTableSortDirection = 'asc' | 'desc';
interface DataTableSort {
    key: string;
    direction: DataTableSortDirection;
}
interface DataTableColumn<T> {
    /** Unique per column; also the sort key. */
    key: string;
    header: ReactNode;
    /** A field of the row, or a function that renders the cell. Default: the field named by key. */
    accessor?: keyof T | ((row: T) => ReactNode);
    /** The value client-side sorting compares. Default: the field, or the accessor's result when it is a string or number. */
    sortValue?: (row: T) => string | number | Date | null | undefined;
    sortable?: boolean;
    align?: 'start' | 'end' | 'center';
    width?: string | number;
    /** Keeps the column at the inline start (an id, say) or end (row actions) while the table scrolls sideways. */
    pinned?: 'start' | 'end';
    /** The header's text when header is not a string: names the sort button. */
    headerLabel?: string;
}
interface DataTablePagination {
    /** The current page, from 1. */
    page: number;
    pageCount: number;
    onPageChange: (page: number) => void;
    /** Shown before the page controls, e.g. "1–20 of 312". */
    summary?: ReactNode;
}
interface DataTableVirtualize {
    /** Every row's height, px. Rows must not wrap. */
    rowHeight: number;
    /** Rows rendered above and below the visible ones. Default 6. */
    overscan?: number;
    /** The scroll area's height, px. Default 480. */
    maxHeight?: number;
}
interface DataTableProps<T> extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'onSelect'> {
    columns: Array<DataTableColumn<T>>;
    data: T[];
    /** Default: row.id, else the index. */
    getRowId?: (row: T, index: number) => string;
    /** Names the table. */
    caption?: ReactNode;
    /** Keeps the caption for assistive technology only. */
    hideCaption?: boolean;
    /** Controls the sort. null is unsorted. */
    sort?: DataTableSort | null;
    defaultSort?: DataTableSort | null;
    /** Called with the next sort as a header is pressed (ascending, descending, unsorted). The table still sorts its rows unless manualSort is set. */
    onSortChange?: (next: DataTableSort | null) => void;
    /** The data arrives sorted (server-side sorting): the table only shows the sort in its headers. Default false. */
    manualSort?: boolean;
    /** @deprecated Use manualSort. false is the same as manualSort. */
    clientSort?: boolean;
    /** Adds a checkbox to every row and a select-all checkbox to the header. */
    selectable?: boolean;
    selectedIds?: string[];
    defaultSelectedIds?: string[];
    onSelectionChange?: (ids: string[]) => void;
    /** Names a row's checkbox. Default: the provider's selectRow string ("Select row {n}", with the row id). */
    rowLabel?: (row: T, id: string) => string;
    /** Filters, search and other controls above the table. */
    toolbar?: ReactNode;
    /** Shown in the toolbar while rows are selected. */
    bulkActions?: (selectedIds: string[], clear: () => void) => ReactNode;
    /** Keeps the header row in view while the body scrolls. */
    stickyHeader?: boolean;
    /** Default: the provider's density, else "comfortable". */
    density?: 'comfortable' | 'compact';
    /** Shows skeleton rows and marks the table busy. */
    loading?: boolean;
    /** Skeleton rows while loading. Default 5. */
    loadingRows?: number;
    /** Shown when there are no rows. Default: the provider's noResults string. */
    emptyState?: ReactNode;
    pagination?: DataTablePagination;
    /** Renders only the rows in view (plus overscan), for long lists. */
    virtualize?: DataTableVirtualize;
    onRowClick?: (row: T, id: string) => void;
}
/**
 * A matte data table for dashboards on a native <table>: sortable headers (buttons inside the header cells, with
 * aria-sort), row selection with a select-all checkbox, a toolbar for filters and bulk actions, skeleton loading, an
 * empty state, pagination and built-in windowing for long lists. Sorting is client-side unless manualSort says the
 * data arrives sorted. ref and other attributes reach the outer wrapper.
 */
declare const DataTable: <T>(p: DataTableProps<T> & {
    ref?: React.Ref<HTMLDivElement>;
}) => ReactElement | null;

interface ComboboxOption {
    value: string;
    label: ReactNode;
    /** Secondary text after the label. */
    hint?: string;
    disabled?: boolean;
    /** The text filtered and shown in the input when label is not a string. */
    textValue?: string;
}
interface ComboboxProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue' | 'children' | 'placeholder'> {
    label: ReactNode;
    options: Array<ComboboxOption | string>;
    /** Picks several values, shown as tags in the field. */
    multiple?: boolean;
    /** Single mode: the selected value ('' for none). */
    value?: string;
    defaultValue?: string;
    onChange?: (value: string) => void;
    /** Multiple mode: the selected values. */
    values?: string[];
    defaultValues?: string[];
    onValuesChange?: (values: string[]) => void;
    /** Controls the text typed in the input. */
    inputValue?: string;
    onInputChange?: (query: string) => void;
    /** Which options match the query. Default: the option's text contains it. false shows every option (server-side filtering). */
    filter?: ((option: ComboboxOption, query: string) => boolean) | false;
    /** Shows a loading row in the list (while results load). */
    loading?: boolean;
    /** Shown when nothing matches. Default: the provider's noOptions string ("No matching options"). */
    emptyText?: ReactNode;
    /** Adds a button that clears the selection. */
    clearable?: boolean;
    renderOption?: (option: ComboboxOption, state: {
        selected: boolean;
        active: boolean;
    }) => ReactNode;
    name?: string;
    form?: string;
    required?: boolean;
    /** The message the browser shows when required and empty. Default: the provider's selectOption string. */
    requiredMessage?: string;
    disabled?: boolean;
    invalid?: boolean;
    hint?: ReactNode;
    /** Replaces the hint; turns the border and note rust. */
    error?: ReactNode;
    placeholder?: string;
    /** The alloy of the bead under the active option. Any built-in alloy, or one your tokens define with --<name>-f0. Default: the provider's alloy, else the scope's --alloy, else gallium. */
    alloy?: Alloy;
    /** The input's id. */
    id?: string;
    'aria-describedby'?: string;
}
/**
 * A searchable combobox (WAI-ARIA APG, list autocomplete): type to filter a matte list, arrow keys to move, Enter to
 * pick. One gallium bead sits under the active option. With multiple, picks become tags and Backspace in the empty input removes the last one. For server-side search,
 * pass filter={false} and update options (and loading) from onInputChange.
 *
 * Forms: hidden inputs carry the value (one per pick with multiple) under name; required blocks submission through the
 * browser's own validation while nothing is picked. ref reaches the input; other attributes go on the outer element.
 */
declare const Combobox: React.ForwardRefExoticComponent<ComboboxProps & React.RefAttributes<HTMLInputElement>>;

/** A range of ISO dates ("YYYY-MM-DD"); either end may be open while it is being picked. */
interface DateRange {
    start: string | null;
    end: string | null;
}
interface DatePreset {
    label: string;
    value: DateRange | string;
}
interface DateRangePickerBaseProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue' | 'children' | 'placeholder'> {
    label: ReactNode;
    /**
     * Quick picks beside the calendar. true shows the built-in ones (Today, Last 7 days, Last 30 days, This month; Today
     * and Yesterday in single mode). A preset outside min and max is disabled.
     */
    presets?: boolean | DatePreset[];
    /** Earliest and latest pickable dates, ISO. Nothing outside them is committed, and a value outside them fails form validation. */
    min?: string;
    max?: string;
    /** BCP 47 locale for month, weekday and date names. Default: the browser's. */
    locale?: string;
    /** First day of the week: 0 Sunday (default) or 1 Monday. */
    weekStartsOn?: 0 | 1;
    placeholder?: string;
    hint?: ReactNode;
    /** Replaces the hint; turns the border and note rust. */
    error?: ReactNode;
    invalid?: boolean;
    disabled?: boolean;
    required?: boolean;
    /**
     * Submits the value under this name: the ISO date in single mode; in range mode the ISO interval "start/end", plus
     * name + "Start" and name + "End".
     */
    name?: string;
    form?: string;
    /** The alloy of the beads on the picked days. Any built-in alloy, or one your tokens define with --<name>-f0. Default: the provider's alloy, else the scope's --alloy, else gallium. */
    alloy?: Alloy;
    /** The trigger's id. */
    id?: string;
}
interface DateRangePickerSingleProps extends DateRangePickerBaseProps {
    /** Picks one date. */
    mode: 'single';
    /** An ISO date ("YYYY-MM-DD"). Strings that are not real calendar dates count as empty. */
    value?: string | null;
    defaultValue?: string | null;
    /** Called with the picked ISO date, or null when cleared. */
    onChange?: (next: string | null) => void;
}
interface DateRangePickerRangeProps extends DateRangePickerBaseProps {
    /** Picks a start and an end (the default). */
    mode?: 'range';
    /** Ends that are not real calendar dates count as empty. */
    value?: DateRange | null;
    defaultValue?: DateRange | null;
    /** Called with a complete DateRange, or both ends null when cleared. */
    onChange?: (next: DateRange) => void;
}
type DateRangePickerProps = DateRangePickerSingleProps | DateRangePickerRangeProps;
/**
 * A date or date-range picker: a field-like button that opens a matte calendar (an APG date grid) with optional
 * presets. A gallium bead sits on each picked day, and the two ends of a range are joined by metal. Arrow keys move by a day or a week, Page Up and Page Down by a month (with Shift, a year), Home and End to
 * the week's ends; Enter or Space picks, Escape closes and returns focus. Values are ISO dates ("YYYY-MM-DD"), free of
 * time zones. ref reaches the trigger button; other attributes go on the outer element.
 */
declare const DateRangePicker: React.ForwardRefExoticComponent<DateRangePickerProps & React.RefAttributes<HTMLButtonElement>>;

interface CommandItem {
    id: string;
    label: string;
    description?: string;
    /** Items with the same group are listed together under its name, in the order groups first appear. */
    group?: string;
    /** Extra words that find the item. */
    keywords?: string[];
    /** A hint such as "⌘ S", shown at the end. */
    shortcut?: string;
    icon?: ReactNode;
    disabled?: boolean;
    onSelect: () => void;
}
interface CommandPaletteProps extends Omit<HTMLAttributes<HTMLDialogElement>, 'children' | 'onSelect'> {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    items: CommandItem[];
    /** Toggles it with Cmd+K or Ctrl+K anywhere on the page. Default true. */
    shortcut?: boolean;
    /** Default: the provider's searchCommands string ("Type a command or search…"). */
    placeholder?: string;
    /** Shown when nothing matches. Default: the provider's noCommands string ("No matching commands"). */
    emptyText?: ReactNode;
    /** Names the palette. Default: the provider's commandPalette string. */
    label?: string;
    /** Controls the search text. */
    query?: string;
    onQueryChange?: (q: string) => void;
    /** Which items match. Default: every word of the query appears in the label, description, keywords or group. false shows every item (server-side search). */
    filter?: ((item: CommandItem, query: string) => boolean) | false;
    footer?: ReactNode;
    /** The alloy of the bead under the active command. Any built-in alloy, or one your tokens define with --<name>-f0. Default: the provider's alloy, else the scope's --alloy, else gallium. */
    alloy?: Alloy;
}
/**
 * A command palette on a native modal <dialog>: a search input over a grouped list of commands. Cmd+K or Ctrl+K
 * toggles it; arrow keys, Home and End move the highlight, Enter runs the command and closes, Escape closes and returns
 * focus. The surface is matte, for reading and typing; one gallium bead follows the active command. ref reaches the <dialog>.
 */
declare const CommandPalette: React.ForwardRefExoticComponent<CommandPaletteProps & React.RefAttributes<HTMLDialogElement>>;

interface AppShellProps extends HTMLAttributes<HTMLDivElement> {
    /** Navigation content for the sidebar: a NavList, a brand, links. */
    sidebar?: ReactNode;
    /** Pinned to the top of the sidebar (a brand); the collapse toggle sits beside it. */
    sidebarHeader?: ReactNode;
    /** Pinned to the bottom of the sidebar (an account, settings). */
    sidebarFooter?: ReactNode;
    /** The sidebar landmark's accessible name. Default the provider's strings.sidebar, "Sidebar". */
    sidebarLabel?: string;
    /** The top bar: breadcrumbs, a search or command trigger, an account menu. */
    header?: ReactNode;
    /** A bottom tab bar shown instead of the sidebar below 768px, e.g. a stacked horizontal NavList. */
    mobileNav?: ReactNode;
    /** Shows a toggle that collapses the sidebar to a rail on wide screens. */
    collapsible?: boolean;
    collapsed?: boolean;
    defaultCollapsed?: boolean;
    onCollapsedChange?: (collapsed: boolean) => void;
    /** The collapse toggle's accessible name. Default the provider's strings.toggleSidebar, "Toggle sidebar". */
    collapseLabel?: string;
    /** The skip link's text. Default the provider's strings.skipToMain, "Skip to main content". */
    skipLabel?: string;
    /** The id of the main landmark, the skip link's target. Default 'ga-main'. */
    mainId?: string;
    /** Default 248 (px for a number). */
    sidebarWidth?: number | string;
    /** Default 68 (px for a number). */
    collapsedWidth?: number | string;
    children?: ReactNode;
}
/**
 * AppShell: the matte frame of a dashboard. A skip link, a sidebar (complementary landmark) that can collapse to a rail,
 * a sticky top bar (banner), the main landmark, and an optional bottom tab bar that replaces the sidebar on phones.
 * No metal and no WebGL: the metal belongs to the controls inside it. ref reaches the root element.
 */
declare const AppShell: React.ForwardRefExoticComponent<AppShellProps & React.RefAttributes<HTMLDivElement>>;

type StatTone = 'neutral' | 'patina' | 'brass' | 'rust';
type StatDirection = 'up' | 'down' | 'flat';
interface StatProps extends HTMLAttributes<HTMLDivElement> {
    /** What is measured; also the tile's accessible name. */
    label: ReactNode;
    /** The figure, set in tabular monospace. */
    value: ReactNode;
    /** The change, e.g. "+4.2%" or "-12 ms". Write the sign into the text: the arrow is not read. */
    delta?: ReactNode;
    /** Default 'neutral'. Colour is never the only signal: the delta's text carries the meaning. */
    deltaTone?: StatTone;
    /** Draws an arrow beside the delta (hidden from assistive technology). */
    deltaDirection?: StatDirection;
    /** Context for the delta, e.g. "vs. previous 7 days". */
    hint?: ReactNode;
    icon?: ReactNode;
    /** A slot for an inline sparkline. */
    chart?: ReactNode;
    /** Shows matte placeholders for the value, delta and hint, and sets aria-busy. */
    loading?: boolean;
    /** Default 'md'. */
    size?: 'sm' | 'md' | 'lg';
}
/**
 * Stat: a matte KPI tile with a label, a figure, an optional delta and hint, an icon and a sparkline slot. It is a group
 * named by its label, so "Throughput, group" leads into the figure. ref reaches the root element.
 */
declare const Stat: React.ForwardRefExoticComponent<StatProps & React.RefAttributes<HTMLDivElement>>;

interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
    title: ReactNode;
    description?: ReactNode;
    /** Decorative; hidden from assistive technology. */
    icon?: ReactNode;
    /** The primary call to action, e.g. a Button. */
    action?: ReactNode;
    secondaryAction?: ReactNode;
    /** Default 'neutral'. 'rust' marks an error and makes the block an alert, so it is announced when it appears. */
    tone?: 'neutral' | 'rust' | 'brass' | 'patina';
    /** Tighter spacing, for a table body or a card. */
    compact?: boolean;
    /** Default 3. */
    headingLevel?: 2 | 3 | 4;
}
/**
 * EmptyState: a matte placeholder for no data yet, no results, or a failed load with a retry. A heading, an optional
 * description and icon, and up to two actions. ref reaches the root element.
 */
declare const EmptyState: React.ForwardRefExoticComponent<EmptyStateProps & React.RefAttributes<HTMLDivElement>>;

/** The words Gallium writes itself. Translate them here. */
interface GalliumStrings {
    /** Spinner and loading Button name. Default "Loading". */
    loading: string;
    /** Toast close button. Default "Dismiss". */
    dismiss: string;
    /** Drawer, Alert and Popover close buttons. Default "Close". */
    close: string;
    /** The landmark around stacked toasts. Default "Notifications". */
    notifications: string;
    /** NumberInput steppers. Default "Increase" / "Decrease". */
    increase: string;
    decrease: string;
    /** Range Slider thumbs. Default "Minimum" / "Maximum". */
    minimum: string;
    maximum: string;
    /** Textarea counter; {n} is the number left. Default "{n} characters left". */
    charactersLeft: string;
    /** Pagination. Defaults "Pagination", "Previous page", "Next page", "Page {n}". */
    pagination: string;
    previousPage: string;
    nextPage: string;
    page: string;
    /** Breadcrumbs landmark and its collapsed-levels button. Defaults "Breadcrumb", "Show {n} more levels". */
    breadcrumb: string;
    showMore: string;
    /** Stepper: read after a finished step. Default "completed". */
    completed: string;
    /** Avatar status dots. */
    online: string;
    away: string;
    busy: string;
    offline: string;
    /** DataTable. Defaults "Select all rows", "Select row {n}" ({n} is the row id), "No results", "Loading". */
    selectAllRows: string;
    selectRow: string;
    noResults: string;
    loadingTable: string;
    /** Combobox. Defaults "Clear selection", "Remove {item}", "No matching options", "Select an option." (required and empty). */
    clearSelection: string;
    removeItem: string;
    noOptions: string;
    selectOption: string;
    /** DateRangePicker month arrows. Defaults "Previous month", "Next month". */
    previousMonth: string;
    nextMonth: string;
    /** DateRangePicker trigger placeholders. Defaults "Choose a date", "Choose a date range". */
    chooseDate: string;
    chooseDateRange: string;
    /** DateRangePicker status while a range is picked. Defaults "Choose a start date", "Choose an end date". */
    chooseStartDate: string;
    chooseEndDate: string;
    /** DateRangePicker presets: the group's name and the built-in ones. */
    datePresets: string;
    presetToday: string;
    presetYesterday: string;
    presetLast7Days: string;
    presetLast30Days: string;
    presetThisMonth: string;
    /** DateRangePicker clear button. Default "Clear". */
    clearDate: string;
    /** DateRangePicker form messages for a value outside min or max; {date} is the bound. */
    dateTooEarly: string;
    dateTooLate: string;
    /** CommandPalette. Defaults "Command palette", "Type a command or search…", "No matching commands". */
    commandPalette: string;
    searchCommands: string;
    noCommands: string;
    /** AppShell. Defaults "Skip to main content", "Sidebar", "Toggle sidebar". */
    skipToMain: string;
    sidebar: string;
    toggleSidebar: string;
    /** NumberInput, while the text is not a number. Default "Enter a valid number". */
    invalidNumber: string;
}
interface GalliumDefaults {
    /**
     * The alloy of every component inside that takes an alloy prop, when it sets none. Any built-in alloy, or one your
     * tokens define with --<name>-f0. Without it, those components and the ones with no alloy prop (Toggle, Slider,
     * Checkbox and the rest) follow the scope's --alloy, else gallium.
     */
    alloy?: Alloy;
    size?: 'sm' | 'md' | 'lg';
    strings?: Partial<GalliumStrings>;
    /**
     * "metal" (default) draws surfaces with the WebGL2 renderer; "flat" gives every surface inside its matte CSS look and
     * never starts WebGL. A nested provider can switch back, e.g. one metal call to action inside a flat page.
     */
    mode?: 'metal' | 'flat';
    /** False stops surfaces inside from redrawing as the pointer moves the reflected room. Default true. */
    roomTracking?: boolean;
    /**
     * Spacing for the components inside, read from useGallium(). Default "comfortable". When set, the provider also wraps
     * its children in a display: contents element with data-density, so the [data-density] CSS follows it.
     */
    density?: 'comfortable' | 'compact';
}
interface GalliumProviderProps extends GalliumDefaults {
    children?: ReactNode;
}
interface Resolved {
    alloy?: Alloy;
    size?: 'sm' | 'md' | 'lg';
    strings: GalliumStrings;
    mode: 'metal' | 'flat';
    roomTracking: boolean;
    density: 'comfortable' | 'compact';
}
/** Sets defaults for every Gallium component inside it. */
declare function GalliumProvider(p: GalliumProviderProps): ReactElement;
/** The nearest provider's defaults (or the built-in ones). */
declare function useGallium(): Resolved;

/** True when the WebGL2 renderer is running; false means the flat fallback. */
declare function supported(): boolean;
/** A snapshot of the renderer for bug and performance reports. It reads state Gallium already keeps; the first call may open one short-lived WebGL2 context to tell a software renderer from a GPU. */
declare function diagnostics(): GalliumDiagnostics;
/** Stop (false) or resume (true) the reflected room following the pointer. */
declare function setRoomTracking(on: boolean): void;
/** Re-reads the env-*, ground and spring-* tokens after a runtime change. */
declare function refreshTheme(): void;

export { Accordion, Alert, AppShell, Avatar, Badge, Breadcrumbs, Button, Card, Checkbox, Combobox, CommandPalette, DataTable, DateRangePicker, Dialog, Drawer, EmptyState, Field, GalliumProvider, Glyph, Menu, NavList, NumberInput, Pagination, Pool, Popover, Progress, RadioGroup, ScrollArea, Segmented, Select, Skeleton, Slider, Spinner, Stat, Stepper, Tabs, TextField, Textarea, Toast, Toaster, Toggle, ToggleGroup, Tooltip, diagnostics, refreshTheme, setRoomTracking, supported, toast, useGallium };
export type { AccordionItem, AccordionProps, AlertProps, Alloy, AppShellProps, AvatarProps, AvatarStatus, BadgeProps, BreadcrumbItem, BreadcrumbsProps, ButtonProps, CardProps, CheckboxProps, ComboboxOption, ComboboxProps, CommandItem, CommandPaletteProps, DataTableColumn, DataTablePagination, DataTableProps, DataTableSort, DataTableSortDirection, DataTableVirtualize, DatePreset, DateRange, DateRangePickerProps, DateRangePickerRangeProps, DateRangePickerSingleProps, DialogProps, DrawerProps, EmptyStateProps, FieldProps, FormControlProps, GalliumDefaults, GalliumDiagnostics, GalliumFrameStats, GalliumProviderProps, GalliumStrings, GlyphProps, MenuAction, MenuCheckItem, MenuItem, MenuProps, ModalProps, ModalSlot, NavListItem, NavListLinkProps, NavListProps, NumberInputProps, PaginationProps, PoolProps, PopoverProps, ProgressProps, RadioGroupProps, RadioOption, ScrollAreaProps, SegmentedOption, SegmentedProps, SelectOption, SelectProps, SkeletonProps, SliderBaseProps, SliderMark, SliderProps, SliderRangeProps, SliderSingleProps, SpinnerProps, StatDirection, StatProps, StatTone, StepperProps, StepperStep, TabItem, TabsProps, TextFieldProps, TextareaProps, ToastOptions, ToastProps, ToastTone, ToasterProps, ToggleGroupOption, ToggleGroupProps, ToggleProps, TooltipProps };
