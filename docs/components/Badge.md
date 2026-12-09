Badge is a small status label for lists, tables and headers.

## Usage
```jsx
<>
  <Badge>Idle</Badge>
  <Badge tone="patina">Sealed</Badge>
  <Badge tone="brass">Settling</Badge>
  <Badge tone="rust">Leak</Badge>
</>
```

## Props
- `tone`: `"neutral"` (default), `"patina"` (success), `"brass"` (warning) or `"rust"` (error).
- `children` (required): one or two words. The word carries the meaning, so colour is never the only signal.
- `ref` and other attributes go on the chip. `data-tone` repeats the tone.

## Guidelines
- Use it for status in lists, tables and headers.
- Badge does not take clicks and is not meant for counts. Use a Button for an action.

## Metal
The chip is matte. Its dot is a small gallium bead that reflects the chip's `*-wash` background, so a rust badge's bead has a rust-tinted rim. Without WebGL2 the bead is a flat `env-zenith` dot. Badge has no `alloy` prop: the bead takes the scope's `--alloy`, gallium by default.
