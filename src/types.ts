import type { ReactNode, ReactElement, ElementType, ButtonHTMLAttributes, HTMLAttributes, InputHTMLAttributes, LabelHTMLAttributes, CSSProperties, Ref } from 'react';

/** Props for a form control that submits with a native <form>. */
export interface FormControlProps {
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
export type Alloy = 'gallium' | 'gilt' | 'copper' | 'rose' | 'obsidian' | 'bismuth' | 'pearl' | (string & {});

/**
 * Button attributes, plus the link attributes used when href is set (the Button then renders an <a>). Handlers are
 * typed for a <button>; with href they receive the <a>.
 */
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>,
  Pick<import('react').AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'target' | 'rel' | 'download' | 'hrefLang' | 'referrerPolicy'> {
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

export interface ToggleProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange' | 'value' | 'type' | 'role' | 'defaultChecked' | 'name' | 'form'>, FormControlProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (next: boolean) => void;
  /** Visible label to the right of the groove. Without it, pass aria-label. */
  children?: ReactNode;
  /** Submitted under name while on. Default "on". */
  value?: string;
  readOnly?: boolean;
}

export interface SegmentedOption { value: string; label: ReactNode; disabled?: boolean }
export interface SegmentedProps extends Div, FormControlProps {
  options: Array<string | SegmentedOption>;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  'aria-label': string;
  size?: 'sm' | 'md';
  disabled?: boolean;
}

/** A tick under the Slider's groove, with an optional label below it. */
export interface SliderMark { value: number; label?: ReactNode }

/**
 * Slider props shared by one-thumb and range sliders. id, aria-label, aria-labelledby, aria-describedby, aria-invalid
 * and required go on the (first) range input; other attributes go on the outer element.
 */
export interface SliderBaseProps extends Omit<Div, 'aria-label'>, FormControlProps {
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

export interface SliderSingleProps extends SliderBaseProps {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  /** Called once a change is committed: on release, after a key, or on the input's change event. */
  onChangeEnd?: (value: number) => void;
}

/** A range: two thumbs that cannot cross. A form submits both values under name (read them with getAll). */
export interface SliderRangeProps extends SliderBaseProps {
  value?: [number, number];
  defaultValue?: [number, number];
  onChange?: (value: [number, number]) => void;
  onChangeEnd?: (value: [number, number]) => void;
  /** Names of the two thumbs. Default ["Minimum", "Maximum"]. */
  thumbLabels?: [string, string];
}

export type SliderProps = SliderSingleProps | SliderRangeProps;

export interface PoolProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
  /** Stray droplets around the rim, 0–6. Default 3. */
  droplets?: number;
  /** The pool's alloy. Any built-in alloy, or one your tokens define with --<name>-f0. Default: the provider's alloy, else the scope's --alloy, else gallium. */
  alloy?: Alloy;
  /** Fixes the droplet layout and rim shape. */
  seed?: number;
  as?: ElementType;
}

export interface GlyphProps extends Span {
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

export interface BadgeProps extends Span {
  tone?: 'neutral' | 'patina' | 'brass' | 'rust';
  children: ReactNode;
}

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'prefix'> {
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

type TextareaAttrs = import('react').TextareaHTMLAttributes<HTMLTextAreaElement>;
/** A matte multi-line field. ref and every textarea attribute (rows, name, maxLength...) reach the <textarea>. */
export interface TextareaProps extends TextareaAttrs {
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
export interface FieldProps extends Omit<Div, 'id'> {
  label: ReactNode;
  hint?: ReactNode;
  /** Replaces the hint; marks the control invalid. */
  error?: ReactNode;
  /** Marks the control invalid without a message. */
  invalid?: boolean;
  /** Sets required on the control and adds a rust asterisk to the label. */
  required?: boolean;
  /** Exactly one control. It receives id, aria-describedby (merged with its own), aria-invalid and required. */
  children: import('react').ReactElement;
  /** The control's id. Default the child's own id, or a generated one. */
  id?: string;
}

export interface CheckboxProps extends Omit<LabelHTMLAttributes<HTMLLabelElement>, 'onChange' | 'form' | 'defaultChecked'>, FormControlProps {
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

export interface RadioOption { value: string; label: ReactNode; hint?: ReactNode; disabled?: boolean }
export interface RadioGroupProps extends Div, FormControlProps {
  options: Array<string | RadioOption>;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  'aria-label': string;
  direction?: 'column' | 'row';
  disabled?: boolean;
}

export interface ProgressProps extends Div {
  /** 0 to max. Leave out for indeterminate. */
  value?: number;
  max?: number;
  label?: ReactNode;
  format?: (value: number) => string;
  /** The bar's alloy. Any built-in alloy, or one your tokens define with --<name>-f0. Default: the provider's alloy, else the scope's --alloy, else gallium. */
  alloy?: Alloy;
}

export interface SpinnerProps extends Span {
  /** px, default 40. */
  size?: number;
  /** Accessible name, default "Loading" (or the provider's strings.loading). */
  label?: string;
  /** The droplets' alloy. Any built-in alloy, or one your tokens define with --<name>-f0. Default: the provider's alloy, else the scope's --alloy, else gallium. */
  alloy?: Alloy;
}

/** Status of a toast. Success, warning and error show an oxide dot (patina, brass, rust); loading shows a Spinner. */
export type ToastTone = 'neutral' | 'success' | 'warning' | 'error' | 'loading';

export interface ToastProps extends Div {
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
export interface ToastOptions {
  /** Reuse an id to replace that toast instead of adding one. */
  id?: string;
  tone?: ToastTone;
  /** ms. Default 5000; 8000 for errors; Infinity (stays) for loading. */
  duration?: number;
  /** One action, e.g. { label: "Undo", onClick }. Pressing it also dismisses the toast. */
  action?: { label: ReactNode; onClick: () => void };
  /** Called once when the toast is dismissed (button, timeout or toast.dismiss). */
  onDismiss?: () => void;
  /** Show the close button. Default true. */
  dismissible?: boolean;
}

export interface ToasterProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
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
export type ModalSlot = ReactNode | ((close: () => void) => ReactNode);

/** What Dialog and Drawer share: a native modal <dialog>, controlled (open) or uncontrolled (trigger, defaultOpen). */
export interface ModalProps extends Omit<HTMLAttributes<HTMLDialogElement>, 'title' | 'children' | 'role' | 'onChange'> {
  /** Controls it. Leave out to let trigger and defaultOpen drive it. */
  open?: boolean;
  /** Uncontrolled starting state. */
  defaultOpen?: boolean;
  /** Called with true when the trigger asks to open, false on Escape, backdrop, close button or close(). */
  onOpenChange?: (open: boolean) => void;
  /** An element (usually a Button) that opens it on click. It gets aria-haspopup, aria-expanded and focus back after close. */
  trigger?: import('react').ReactElement;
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

export interface DialogProps extends ModalProps {
  /** "alertdialog" for urgent confirmations: the backdrop does not dismiss it (unless dismissible is true) and the content describes it. */
  role?: 'dialog' | 'alertdialog';
  /** Surface width: sm 360px, md 420px (default), lg 560px, full fills the viewport inside a safe margin. */
  size?: 'sm' | 'md' | 'lg' | 'full';
  /** "liquid" pours open; "matte" is for longer content. */
  surface?: 'liquid' | 'matte';
  /** CSS width of the surface; overrides size. */
  width?: string | number;
}

export interface DrawerProps extends ModalProps {
  /** The edge it slides in from. Logical: "end" is the right in left-to-right text. Default "end". */
  side?: 'end' | 'start' | 'bottom' | 'top';
  /** Width (start, end) or height (top, bottom). Default 400px wide, or as tall as its content. */
  size?: string | number;
}

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'children'> {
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

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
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
export interface MenuAction extends MenuRowBase { type?: 'action' }
/** A checkbox (menuitemcheckbox) or radio (menuitemradio) item. Controlled: pass checked and update it in onCheckedChange. */
export interface MenuCheckItem extends MenuRowBase {
  type: 'checkbox' | 'radio';
  checked?: boolean;
  /** Checkbox: called with the new state. Radio: called with true when an unchecked item is chosen. */
  onCheckedChange?: (next: boolean) => void;
}
/** An action, a checkable item, a separator, or a group label (non-interactive; names the items after it up to the next label or separator). */
export type MenuItem = MenuAction | MenuCheckItem | { separator: true } | { group: ReactNode };
export interface MenuProps extends Div {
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
  renderItem?: (item: MenuAction | MenuCheckItem, state: { active: boolean; checked: boolean }) => ReactNode;
}

export interface SelectOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
  /** Secondary text after the label. */
  hint?: ReactNode;
  /** Text matched by typeahead when label is not a string. */
  textValue?: string;
}
/** A select-only combobox: a field-like button that opens a listbox. ref reaches the button; other attributes go on the outer element. */
export interface SelectProps extends Omit<Div, 'placeholder'>, FormControlProps {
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
  renderOption?: (option: SelectOption, state: { selected: boolean; active: boolean }) => ReactNode;
}

/** Other attributes go on the wrapper <span>, which ref reaches. */
export interface TooltipProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'content' | 'children'> {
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
export interface PopoverProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'children' | 'onChange' | 'defaultValue'> {
  /** One focusable element, usually a Button. It gets aria-haspopup, aria-expanded and aria-controls, and toggles the panel; its own onClick and ref still work. */
  trigger: import('react').ReactElement;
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

export interface TabItem {
  value: string;
  /** The tab's label. Two or three words. */
  label: ReactNode;
  /** The panel shown while this tab is selected. */
  content: ReactNode;
  disabled?: boolean;
}
export interface ScrollAreaProps extends Div {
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

export interface TabsProps extends Div {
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

export interface ToggleGroupOption { value: string; label: ReactNode; disabled?: boolean; 'aria-label'?: string }
export interface ToggleGroupProps extends Div, Pick<FormControlProps, 'name' | 'form'> {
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

export interface AccordionItem {
  value: string;
  /** The header text. */
  title: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}
export interface AccordionProps extends Div {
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
export interface NumberInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>,
  'value' | 'defaultValue' | 'onChange' | 'type' | 'min' | 'max' | 'step' | 'prefix' | 'size' | 'name' | 'form' | 'required' | 'inputMode' | 'role'>, FormControlProps {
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

export interface SkeletonProps extends Div {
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

export type AvatarStatus = 'online' | 'away' | 'busy' | 'offline';
export interface AvatarProps extends Span {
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
  imgProps?: import('react').ImgHTMLAttributes<HTMLImageElement>;
}

export interface BreadcrumbItem {
  label: ReactNode;
  /** Renders a link. Without href, onClick renders a button. */
  href?: string;
  onClick?: (e: import('react').MouseEvent<HTMLElement>) => void;
}
export interface BreadcrumbsProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** From the root to the current page; the last item is the current page and is not a link. */
  items: BreadcrumbItem[];
  /** Above this many items, the middle collapses into an ellipsis button. Minimum 2. */
  maxItems?: number;
  /** The ellipsis button's accessible name. Default "Show N more levels". */
  expandLabel?: string;
  /** Names the landmark. Default "Breadcrumb". */
  'aria-label'?: string;
}

export interface NavListItem {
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
  onClick?: (e: import('react').MouseEvent<HTMLElement>) => void;
}

/** What renderLink receives for an item with an href. Spread it all onto your router's link. */
export interface NavListLinkProps {
  href: string;
  className: string;
  'aria-current'?: 'page';
  'data-state': 'active' | 'inactive';
  onClick?: (e: import('react').MouseEvent<HTMLElement>) => void;
  onPointerDown: (e: import('react').PointerEvent<HTMLElement>) => void;
  onPointerEnter: (e: import('react').PointerEvent<HTMLElement>) => void;
  onPointerLeave: (e: import('react').PointerEvent<HTMLElement>) => void;
  children: ReactNode;
}

export interface NavListProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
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

export interface PaginationProps extends Omit<HTMLAttributes<HTMLElement>, 'onChange' | 'children'> {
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

export interface StepperStep {
  label: ReactNode;
  description?: ReactNode;
}
export interface StepperProps extends Div {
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
export interface GalliumFrameStats {
  /** How many recent active frames these figures cover (up to 120). */
  frames: number;
  /** Main-thread time Gallium spent per frame on springs, drawing and copying, in ms. GPU time is not included. */
  workMs: { mean: number; p95: number; worst: number };
  /** Time between consecutive active frames, in ms: about 16.7 at 60 Hz. Null until two frames ran back to back. */
  intervalMs: { median: number; p95: number; worst: number } | null;
  /** The most surfaces drawn in one of these frames. */
  mostSurfaces: number;
}

/** What Gallium.diagnostics() returns: the renderer's state for bug and performance reports. */
export interface GalliumDiagnostics {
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
  atlas: { width: number; height: number } | null;
  /** Recent frames in which Gallium did work. Null before the first one. */
  frames: GalliumFrameStats | null;
}
