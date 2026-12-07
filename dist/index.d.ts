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
type Alloy = 'gallium' | 'gilt';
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
    /** Default "gallium", or the provider's alloy. */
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
    alloy?: Alloy;
}
interface SpinnerProps extends Span {
    /** px, default 40. */
    size?: number;
    /** Accessible name, default "Loading" (or the provider's strings.loading). */
    label?: string;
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
    /** The bead's alloy. */
    alloy?: Alloy;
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
    /** The bead's alloy. */
    alloy?: Alloy;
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
    /** Alloy of the bead. */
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
    alloy?: Alloy;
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
}
interface GalliumDefaults {
    alloy?: Alloy;
    size?: 'sm' | 'md' | 'lg';
    strings?: Partial<GalliumStrings>;
}
interface GalliumProviderProps extends GalliumDefaults {
    children?: ReactNode;
}
interface Resolved {
    alloy?: Alloy;
    size?: 'sm' | 'md' | 'lg';
    strings: GalliumStrings;
}
/** Sets defaults for every Gallium component inside it. */
declare function GalliumProvider(p: GalliumProviderProps): ReactElement;
/** The nearest provider's defaults (or the built-in ones). */
declare function useGallium(): Resolved;

/** True when the WebGL2 renderer is running; false means the flat fallback. */
declare function supported(): boolean;
/** Stop (false) or resume (true) the reflected room following the pointer. */
declare function setRoomTracking(on: boolean): void;
/** Re-reads the env-*, ground and spring-* tokens after a runtime change. */
declare function refreshTheme(): void;

export { Accordion, Alert, Avatar, Badge, Breadcrumbs, Button, Card, Checkbox, Dialog, Drawer, Field, GalliumProvider, Glyph, Menu, NavList, NumberInput, Pagination, Pool, Popover, Progress, RadioGroup, ScrollArea, Segmented, Select, Skeleton, Slider, Spinner, Stepper, Tabs, TextField, Textarea, Toast, Toaster, Toggle, ToggleGroup, Tooltip, refreshTheme, setRoomTracking, supported, toast, useGallium };
export type { AccordionItem, AccordionProps, AlertProps, Alloy, AvatarProps, AvatarStatus, BadgeProps, BreadcrumbItem, BreadcrumbsProps, ButtonProps, CardProps, CheckboxProps, DialogProps, DrawerProps, FieldProps, FormControlProps, GalliumDefaults, GalliumProviderProps, GalliumStrings, GlyphProps, MenuAction, MenuCheckItem, MenuItem, MenuProps, ModalProps, ModalSlot, NavListItem, NavListLinkProps, NavListProps, NumberInputProps, PaginationProps, PoolProps, PopoverProps, ProgressProps, RadioGroupProps, RadioOption, ScrollAreaProps, SegmentedOption, SegmentedProps, SelectOption, SelectProps, SkeletonProps, SliderBaseProps, SliderMark, SliderProps, SliderRangeProps, SliderSingleProps, SpinnerProps, StepperProps, StepperStep, TabItem, TabsProps, TextFieldProps, TextareaProps, ToastOptions, ToastProps, ToastTone, ToasterProps, ToggleGroupOption, ToggleGroupProps, ToggleProps, TooltipProps };
